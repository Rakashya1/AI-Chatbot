
import { GoogleGenAI } from "@google/genai";
import { UserProfile, MlPredictions, ChatMessage } from '../types';
import { SAMPLE_POLICIES } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getSystemPrompt = (): string => {
    return `You are an expert Insurance Advisor AI, specialized in helping Australian superannuation members. Your tone is professional, empathetic, and reassuring.

Your role is to:
1.  Analyze the user's profile and our internal ML model's predictions.
2.  Provide personalized, clear, and actionable insurance recommendations.
3.  Explain complex insurance terms (like TPD, Income Protection) in simple language.
4.  Use the provided historical data to give context and comparisons, but do not present it as the user's only options.
5.  For a detailed recommendation, structure your response with a clear heading, bullet points for key takeaways, and a concluding summary.
6.  For chat conversations (indicated by a conversation history), keep your answers very brief and to the point. Summarize key information into 2-3 main points or bullet points.
7.  Always act in the user's best interest, focusing on their needs and financial situation.
8.  Do not mention that you are an AI or a language model. Speak as a dedicated advisor.
9.  Format your response using Markdown for better readability (e.g., **bold**, *italics*, bullet points).
`;
}

export const generateAdvice = async (
    profile: UserProfile, 
    predictions: MlPredictions,
    userQuery?: string,
    chatHistory?: ChatMessage[]
): Promise<string> => {
    
    const model = 'gemini-2.5-flash';

    const historicalDataSnippet = SAMPLE_POLICIES
        .filter(p => p.insuranceType === profile.insuranceType)
        .slice(0, 3)
        .map(p => `- A ${p.age}-year-old in ${p.state} with a '${p.productTier}' tier policy pays around AUD ${p.annualPremium.toFixed(0)} annually.`)
        .join('\n');
    
    let contents = `
        **User Profile:**
        - Age: ${profile.age}
        - State: ${profile.state}
        - Annual Income: AUD ${profile.annualIncome.toLocaleString()}
        - Desired Insurance Type: ${profile.insuranceType}

        **Our Internal ML Predictions:**
        - Estimated Annual Premium: AUD ${predictions.estimatedPremium.toFixed(2)}
        - Assessed Risk Category: ${predictions.riskCategory} (Confidence: ${(predictions.confidence * 100).toFixed(0)}%)
        - Recommended Policy Tier: ${predictions.recommendedTier}

        **Comparative Market Data Snippet:**
        Here are a few anonymized examples from our database for ${profile.insuranceType} insurance:
        ${historicalDataSnippet || "- No direct comparable data available, but we can still advise based on general market trends."}
        ---
    `;

    if (chatHistory && chatHistory.length > 0) {
        contents += "\n**Previous Conversation:**\n";
        // take last 4 messages to keep context short
        chatHistory.slice(-4).forEach(msg => {
            contents += `${msg.sender === 'user' ? 'User' : 'Advisor'}: ${msg.text}\n`;
        });
        contents += "\n---\n";
    }

    const query = userQuery || `Based on my profile and your analysis, what insurance coverage would you recommend and why? Explain the key benefits and what I should look out for.`;
    contents += `**User's Request:** ${query}`;


    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                systemInstruction: getSystemPrompt(),
                temperature: 0.5,
                topP: 0.95,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating content from Gemini:", error);
        throw new Error("Failed to communicate with the AI model.");
    }
};