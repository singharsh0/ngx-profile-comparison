// API Interfaces for external services

export interface ApiNinjasTextSimilarityRequest {
  text_1: string;
  text_2: string;
}

export interface ApiNinjasTextSimilarityResponse {
  similarity: number;
}

export interface ApiNinjasFaceDetectRequest {
  image_url?: string;
  image?: string; // base64 encoded image
}

export interface ApiNinjasFaceDetectResponse {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ApiNinjasErrorResponse {
  error: string;
  message: string;
}

// Generic API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
}

// Service-specific result types
export interface TextSimilarityResult {
  success: boolean;
  similarity?: number;
  error?: string;
}

export interface FaceDetectionResult {
  success: boolean;
  data?: FaceDetectionData;
  error?: string;
}

export interface FaceDetectionData {
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
  landmarks?: {
    leftEye: { x: number; y: number };
    rightEye: { x: number; y: number };
    nose: { x: number; y: number };
    leftMouth: { x: number; y: number };
    rightMouth: { x: number; y: number };
  };
}
