
// Type definitions and enums

export enum UserId {
  USER1 = 'user1',
  USER2 = 'user2',
  USER3 = 'user3'
}

export enum ComponentState {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error'
}

export enum InterestPosition {
  LEFT = 'left',
  CENTER = 'center',
  RIGHT = 'right'
}

export const DEFAULT_SIMILARITY_THRESHOLD = 0.8;

export const API_NINJAS_TEXT_SIMILARITY_URL = 'https://api.api-ninjas.com/v1/textsimilarity';
export const API_NINJAS_FACE_DETECT_URL = 'https://api.api-ninjas.com/v1/facedetect';
