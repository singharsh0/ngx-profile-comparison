import { FaceDetectionData } from './api.interface';

export interface UserProfile {
  id: string;
  name: string;
  imageUrl: string;
  interests: string[];
  faceData?: FaceDetectionData;
}

export interface InterestSimilarity {
  interest1: string;
  interest2: string;
  similarity: number;
}

export interface SimilarityMatrix {
  [key: string]: {
    [key: string]: number;
  };
}

export interface ProfileComparisonConfig {
  enableFaceDetection: boolean;
  enableSimilarityAnalysis: boolean;
  similarityThreshold: number;
  maxInterestsToShow: number;
}

// New interfaces for the component inputs
export interface ProfileComparisonInputs {
  user1Interests: string[];
  user2Interests: string[];
  user3Interests: string[];
  user1Image: string;
  user2Image: string;
  similarityThreshold?: number;
}

export interface OrderedInterest {
  interest: string;
  similarityScore: number;
  position: 'left' | 'center' | 'right';
  user: 'user1' | 'user2';
}

export interface ProfileComparisonOutput {
  type: 'viewProfile';
  userId: string;
  timestamp: Date;
}
