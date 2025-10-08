import { Injectable } from '@angular/core';
import { environment } from '../../../../app/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private textSimilarityApiKey: string = environment.apiKeys.textSimilarity;
  private faceDetectionApiKey: string = environment.apiKeys.faceDetection;

  getTextSimilarityApiKey(): string {
    if (!this.textSimilarityApiKey || this.textSimilarityApiKey === 'YOUR_TEXT_SIMILARITY_API_KEY_HERE') {
      console.warn('Text similarity API key not configured. Please add your API key to environment.ts');
      return '';
    }
    return this.textSimilarityApiKey;
  }

  getFaceDetectionApiKey(): string {
    if (!this.faceDetectionApiKey || this.faceDetectionApiKey === 'YOUR_FACE_DETECTION_API_KEY_HERE') {
      console.warn('Face detection API key not configured. Please add your API key to environment.ts');
      return '';
    }
    return this.faceDetectionApiKey;
  }

  setApiKeys(textSimilarityKey: string, faceDetectionKey: string): void {
    this.textSimilarityApiKey = textSimilarityKey;
    this.faceDetectionApiKey = faceDetectionKey;
  }

  isProduction(): boolean {
    return environment.production;
  }

  validateApiKeys(): { textSimilarity: boolean; faceDetection: boolean } {
    return {
      textSimilarity: !!this.getTextSimilarityApiKey(),
      faceDetection: !!this.getFaceDetectionApiKey()
    };
  }
} 