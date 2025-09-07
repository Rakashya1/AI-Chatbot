import { UserProfile, MlPredictions } from '../types';
import { SAMPLE_POLICIES } from '../constants';

/**
 * Simulates the output of a trained ML model by deriving insights from the sample dataset.
 * This function uses a data-driven approach to generate realistic predictions.
 */
export const getPredictions = (profile: UserProfile): MlPredictions => {
  // --- 1. Estimated Premium Calculation ---
  // Filter for similar policies (same type, state, and age group +/- 5 years)
  const similarPolicies = SAMPLE_POLICIES.filter(p => 
    p.insuranceType === profile.insuranceType &&
    p.state === profile.state &&
    p.age >= profile.age - 5 &&
    p.age <= profile.age + 5
  );

  let estimatedPremium: number;
  if (similarPolicies.length > 0) {
    // Calculate average premium from the filtered set
    const avgPremium = similarPolicies.reduce((acc, p) => acc + p.annualPremium, 0) / similarPolicies.length;
    estimatedPremium = avgPremium;
  } else {
    // Fallback: Use a more general average if no close matches are found
    const typePolicies = SAMPLE_POLICIES.filter(p => p.insuranceType === profile.insuranceType);
    if (typePolicies.length > 0) {
        const avgPremium = typePolicies.reduce((acc, p) => acc + p.annualPremium, 0) / typePolicies.length;
        estimatedPremium = avgPremium;
    } else {
        // Broadest fallback
        estimatedPremium = 1200 + (profile.age - 30) * 20;
    }
  }

  // Adjust premium based on income
  estimatedPremium += profile.annualIncome * 0.005;


  // --- 2. Risk Score Calculation ---
  let riskScore = 0.5; // Start with a baseline medium risk
  // Age factor: Higher risk for very young or older individuals
  if (profile.age < 25) riskScore += 0.15;
  if (profile.age > 60) riskScore += 0.25;
  // Income factor: Higher income can sometimes correlate with lower risk (better health, etc.)
  if (profile.annualIncome > 150000) riskScore -= 0.1;
  // Insurance type factor
  const typeRiskFactors: { [key: string]: number } = {
    'Motor': 0.1,
    'Car': 0.1,
    'Travel': 0.05,
    'Health': 0.05,
    'Life': -0.05,
    'Home': -0.1,
    'Income Protection': 0.1,
    'TPD': 0.05
  };
  riskScore += typeRiskFactors[profile.insuranceType] || 0;

  riskScore = Math.max(0.1, Math.min(0.99, riskScore)); // Clamp score between 0.1 and 0.99

  let riskCategory: 'Low' | 'Medium' | 'High' = 'Medium';
  if (riskScore < 0.4) {
    riskCategory = 'Low';
  } else if (riskScore > 0.7) {
    riskCategory = 'High';
  }

  // --- 3. Tier Recommendation ---
  let recommendedTier: 'Basic' | 'Standard' | 'Premium' = 'Standard';
  if (profile.annualIncome > 120000 || riskScore > 0.75) {
    recommendedTier = 'Premium';
  } else if (profile.annualIncome < 60000 && riskScore < 0.45) {
    recommendedTier = 'Basic';
  }
  
  // Adjust premium slightly based on recommended tier
   switch (recommendedTier) {
    case 'Premium':
      estimatedPremium *= 1.25;
      break;
    case 'Basic':
      estimatedPremium *= 0.8;
      break;
    default:
      break;
  }


  const confidence = 0.85 + Math.random() * 0.1; // Simulated confidence score

  return {
    estimatedPremium: parseFloat(estimatedPremium.toFixed(2)),
    riskCategory,
    riskScore: parseFloat(riskScore.toFixed(2)),
    recommendedTier,
    confidence: parseFloat(confidence.toFixed(2)),
  };
};