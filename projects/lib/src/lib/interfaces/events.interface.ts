// Event interfaces for component interactions

export interface ProfileViewEvent {
  userId: string;
  timestamp: Date;
  source: 'button' | 'card' | 'image';
}

export interface InterestClickEvent {
  interest: string;
  userId: string;
  position: 'left' | 'center' | 'right';
  timestamp: Date;
}

export interface SwipeEvent {
  direction: 'left' | 'right';
  currentIndex: number;
  totalItems: number;
  timestamp: Date;
}

export interface ComponentStateEvent {
  type: 'loading' | 'error' | 'success' | 'idle';
  message?: string;
  timestamp: Date;
}

export interface ApiErrorEvent {
  service: 'textSimilarity' | 'faceDetection';
  error: string;
  timestamp: Date;
  retryable: boolean;
}
