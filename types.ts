export interface UserProfile {
  name: string;
  age: number;
  state: string;
  insuranceType: string;
  annualIncome: number;
}

export interface MlPredictions {
  estimatedPremium: number;
  riskCategory: 'Low' | 'Medium' | 'High';
  riskScore: number;
  recommendedTier: 'Basic' | 'Standard' | 'Premium';
  confidence: number;
}

export interface Recommendation {
  profile: UserProfile;
  predictions: MlPredictions;
  advice: string;
}

export interface Policy {
  policyNumber: string;
  customerName: string;
  age: number;
  state: string;
  insuranceType: string;
  annualPremium: number;
  claimAmount: number;
  claimStatus: 'Approved' | 'Pending' | 'Rejected' | 'No Claim';
  productTier: 'Basic' | 'Standard' | 'Premium';
  riskScore: number;
}

export enum Tab {
  RECOMMENDATION = 'recommendation',
  CHAT = 'chat',
}

export interface ChatMessage {
    sender: 'user' | 'bot';
    text: string;
}