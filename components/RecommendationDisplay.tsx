import React from 'react';
import { Recommendation, Policy } from '../types';
import { SAMPLE_POLICIES } from '../constants';
import PremiumComparisonChart from './charts/PremiumComparisonChart';
import RiskAnalysisChart from './charts/RiskAnalysisChart';
import { BotIcon } from './icons/BotIcon';
import { LoadingSpinnerIcon } from './icons/LoadingSpinnerIcon';

interface RecommendationDisplayProps {
  recommendation: Recommendation | null;
  isLoading: boolean;
  error: string | null;
  onPolicySelect: (policy: Policy | null) => void;
  selectedPolicy: Policy | null;
}

const PolicyComparison: React.FC<{ recommendation: Recommendation }> = ({ recommendation }) => {
  const { profile, predictions } = recommendation;
  
  const relevantPolicies = SAMPLE_POLICIES.filter(p => p.insuranceType === profile.insuranceType);
  
  const marketAvgPremium = relevantPolicies.length > 0 
    ? relevantPolicies.reduce((acc, p) => acc + p.annualPremium, 0) / relevantPolicies.length 
    : 0;
    
  const marketAvgRisk = relevantPolicies.length > 0 
    ? relevantPolicies.reduce((acc, p) => acc + p.riskScore, 0) / relevantPolicies.length 
    : 0;

  const tierCounts = relevantPolicies.reduce((acc, p) => {
    acc[p.productTier] = (acc[p.productTier] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const marketTier = Object.keys(tierCounts).length > 0 
    ? Object.entries(tierCounts).sort((a, b) => b[1] - a[1])[0][0] 
    : 'N/A';

  const comparisonData = [
    { feature: 'Product Tier', userValue: predictions.recommendedTier, marketValue: `${marketTier} (Most Common)` },
    { feature: 'Annual Premium (AUD)', userValue: `$${predictions.estimatedPremium.toFixed(2)}`, marketValue: marketAvgPremium > 0 ? `~$${marketAvgPremium.toFixed(2)}` : 'N/A' },
    { feature: 'Risk Score', userValue: predictions.riskScore.toFixed(2), marketValue: marketAvgRisk > 0 ? `~${marketAvgRisk.toFixed(2)}` : 'N/A' },
  ];

  return (
     <div>
        <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">How Your Recommendation Compares</h4>
        <div className="overflow-x-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Feature</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Your Recommended Policy</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Market Average for {profile.insuranceType}</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {comparisonData.map((row, index) => (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">{row.feature}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 dark:text-blue-400 font-semibold">{row.userValue}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{row.marketValue}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  )
}


const RecommendationDisplay: React.FC<RecommendationDisplayProps> = ({ recommendation, isLoading, error, onPolicySelect, selectedPolicy }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-gray-200 dark:border-gray-700 rounded-lg h-full">
        <LoadingSpinnerIcon className="animate-spin h-10 w-10 text-blue-600" />
        <p className="mt-4 text-lg font-medium text-gray-700 dark:text-gray-300">Generating your personalized advice...</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">This may take a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 border border-red-300 bg-red-50 dark:bg-red-900/20 rounded-lg text-center">
        <h3 className="text-lg font-semibold text-red-800 dark:text-red-300">An Error Occurred</h3>
        <p className="text-red-600 dark:text-red-400 mt-2">{error}</p>
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-gray-200 dark:border-gray-700 rounded-lg text-center">
        <BotIcon className="h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Ready for your recommendation?</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Fill out your profile on the left and click "Get Recommendation" to see your personalized insurance advice.</p>
      </div>
    );
  }

  const { predictions, advice } = recommendation;

  return (
    <div className="space-y-8">
      {selectedPolicy && (
         <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => onPolicySelect(null)}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-100">Policy Details</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Similar policy from our database.</p>
                 <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Policy Holder:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.customerName}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Age:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.age}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">State:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.state}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Insurance Type:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.insuranceType}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Annual Premium:</span> <span className="font-mono text-green-700 dark:text-green-400">${selectedPolicy.annualPremium.toFixed(2)}</span></div>
                     <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Product Tier:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.productTier}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-gray-600 dark:text-gray-300">Risk Score:</span> <span className="text-gray-800 dark:text-gray-200">{selectedPolicy.riskScore.toFixed(2)}</span></div>
                </div>
                <button onClick={() => onPolicySelect(null)} className="mt-6 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Close</button>
            </div>
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-xl">
        <h4 className="text-lg font-bold text-blue-900 dark:text-blue-200 mb-3">Your Personalized Advice</h4>
        <div
          className="prose prose-sm dark:prose-invert max-w-none text-blue-800 dark:text-blue-200"
          dangerouslySetInnerHTML={{ __html: advice.replace(/\n/g, '<br />').replace(/\* \b/g, '&bull; ').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Premium</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">${predictions.estimatedPremium.toFixed(2)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">per annum</p>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Risk Category</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{predictions.riskCategory}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{predictions.confidence * 100}% confidence</p>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Recommended Tier</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{predictions.recommendedTier}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">based on your profile</p>
        </div>
      </div>
      
      <div>
        <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Visual Analytics</h4>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border dark:border-gray-700">
                <h5 className="font-semibold text-center mb-2 text-gray-800 dark:text-gray-200">Premium vs. Age (Click dots for details)</h5>
                <PremiumComparisonChart 
                    data={SAMPLE_POLICIES.filter(p => p.insuranceType === recommendation.profile.insuranceType)} 
                    userAge={recommendation.profile.age} 
                    userPremium={predictions.estimatedPremium}
                    onDataClick={onPolicySelect}
                />
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border dark:border-gray-700">
                <h5 className="font-semibold text-center mb-2 text-gray-800 dark:text-gray-200">Risk Score Distribution</h5>
                <RiskAnalysisChart 
                    data={SAMPLE_POLICIES} 
                    userRisk={predictions.riskScore}
                />
            </div>
        </div>
      </div>
      
      <PolicyComparison recommendation={recommendation} />

    </div>
  );
};

export default RecommendationDisplay;