import React, { useState, useCallback, useEffect } from 'react';
import { Tab, UserProfile, Recommendation, ChatMessage, Policy } from './types';
import { TABS } from './constants';
import { generateAdvice } from './services/geminiService';
import { getPredictions } from './services/predictionService';
import TabButton from './components/TabButton';
import UserProfileForm from './components/UserProfileForm';
import ChatWindow from './components/ChatWindow';
import RecommendationDisplay from './components/RecommendationDisplay';
import LoginPage from './components/LoginPage';
import { BotIcon } from './components/icons/BotIcon';
import ThemeToggle from './components/ThemeToggle';
import { LogoutIcon } from './components/icons/LogoutIcon';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.RECOMMENDATION);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Alex',
    age: 35,
    state: 'NSW',
    insuranceType: 'Life',
    annualIncome: 75000,
  });
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Hello! I am your AI Insurance Advisor. How can I help you today? You can start by getting a quick recommendation or ask me a question.',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const handleProfileChange = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
  }, []);

  const handleGetRecommendation = useCallback(async (profile: UserProfile) => {
    setIsLoading(true);
    setError(null);
    setRecommendation(null);
    setSelectedPolicy(null);
    try {
      const predictions = getPredictions(profile);
      const advice = await generateAdvice(profile, predictions);
      setRecommendation({
        profile,
        predictions,
        advice,
      });
    } catch (err) {
      console.error(err);
      setError('Failed to get recommendation. Please check the API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string) => {
    const userMessage: ChatMessage = { sender: 'user', text: message };
    setChatHistory(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);
    
    try {
      const predictions = getPredictions(userProfile);
      const fullContextMessage = `Based on my profile (Name: ${userProfile.name}, Age: ${userProfile.age}, State: ${userProfile.state}, Income: AUD ${userProfile.annualIncome}, Desired Insurance: ${userProfile.insuranceType}), and your internal ML predictions, please answer the following question: ${message}`;
      const advice = await generateAdvice(userProfile, predictions, fullContextMessage, chatHistory);
      const botMessage: ChatMessage = { sender: 'bot', text: advice };
      setChatHistory(prev => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = { sender: 'bot', text: 'Sorry, I encountered an error. Please try again.' };
      setChatHistory(prev => [...prev, errorMessage]);
      setError('Failed to get response. Please check the API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [userProfile, chatHistory]);

  const handlePolicySelect = (policy: Policy | null) => {
    setSelectedPolicy(policy);
  };

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }


  const renderContent = () => {
    switch (activeTab) {
      case Tab.CHAT:
        return (
          <div className="flex flex-col md:flex-row gap-8 h-full">
            <div className="md:w-1/3">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Profile</h3>
              <UserProfileForm
                profile={userProfile}
                onProfileChange={handleProfileChange}
                onSubmit={() => {}} 
                isLoading={false}
                hideSubmit={true}
              />
            </div>
            <div className="md:w-2/3 h-[calc(100vh-20rem)] flex flex-col">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">AI Chat Assistant</h3>
              <ChatWindow
                history={chatHistory}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
              />
            </div>
          </div>
        );
      case Tab.RECOMMENDATION:
      default:
        return (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Profile</h3>
              <UserProfileForm
                profile={userProfile}
                onProfileChange={handleProfileChange}
                onSubmit={handleGetRecommendation}
                isLoading={isLoading}
              />
            </div>
            <div className="md:w-2/3">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">AI Recommendations</h3>
              <RecommendationDisplay
                recommendation={recommendation}
                isLoading={isLoading}
                error={error}
                onPolicySelect={handlePolicySelect}
                selectedPolicy={selectedPolicy}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-200 transition-colors duration-300">
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              <BotIcon className="h-10 w-10 text-blue-600" />
              <div className="ml-3">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">AI Insurance Advisor</h1>
                {userProfile.name && <p className="text-sm text-gray-500 dark:text-gray-400">Welcome, {userProfile.name}!</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
                <nav className="hidden md:flex space-x-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                {TABS.map(tab => (
                    <TabButton
                    key={tab.id}
                    label={tab.label}
                    isActive={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    />
                ))}
                </nav>
                <ThemeToggle theme={theme} setTheme={setTheme} />
                <button
                    onClick={handleLogout}
                    className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
                    aria-label="Logout"
                >
                    <LogoutIcon className="h-6 w-6" />
                </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="md:hidden mb-4">
            <select
                className="w-full p-2 border rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as Tab)}
            >
                {TABS.map(tab => (
                    <option key={tab.id} value={tab.id}>{tab.label}</option>
                ))}
            </select>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
          {renderContent()}
        </div>
      </main>
      <footer className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
        <p>Disclaimer: This AI advisor provides general information only. Consult with a licensed financial advisor for personal advice.</p>
        <p>&copy; {new Date().getFullYear()} AI Insurance Advisor. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;