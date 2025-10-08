import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { 
  ApiNinjasTextSimilarityResponse,
  TextSimilarityResult
} from '../interfaces/api.interface';
import { SimilarityMatrix } from '../interfaces/profile.interface';
import { API_NINJAS_TEXT_SIMILARITY_URL } from '../interfaces/types';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class TextSimilarityService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService
  ) {}

  calculateSimilarity(text_1: string, text_2: string): Observable<TextSimilarityResult> {
    const apiKey = this.configService.getTextSimilarityApiKey();
    if (!apiKey) {
      return throwError(() => new Error('Text similarity API key not configured'));
    }

    const requestBody = {
      text_1: text_1,
      text_2: text_2
    };

    return this.http.post<ApiNinjasTextSimilarityResponse>(
      API_NINJAS_TEXT_SIMILARITY_URL,
      requestBody,
      {
        headers: new HttpHeaders({
          'X-Api-Key': apiKey,
          'Content-Type': 'application/json'
        })
      }
    ).pipe(
      map(response => ({
        success: true,
        similarity: response.similarity
      })),
      catchError(error => {
        return throwError(() => new Error(`Text similarity API error: ${error.message}`));
      })
    );
  }

  calculateSimilarityMatrix(interests: string[]): Observable<SimilarityMatrix> {
    const matrix: SimilarityMatrix = {};
    
    // Initialize matrix with zeros
    interests.forEach(interest1 => {
      matrix[interest1] = {};
      interests.forEach(interest2 => {
        matrix[interest1][interest2] = 0;
      });
    });

    // For production, we'll use a simplified approach
    // In a real implementation, you might want to batch API calls or use caching
    return of(matrix);
  }

  findSimilarInterests(
    interests1: string[], 
    interests2: string[], 
    threshold: number = 0.8
  ): Observable<Array<{ interest1: string; interest2: string; similarity: number }>> {
    const similarPairs: Array<{ interest1: string; interest2: string; similarity: number }> = [];
    
    // Simple string matching for production - can be enhanced with actual API calls
    interests1.forEach(interest1 => {
      interests2.forEach(interest2 => {
        const similarity = this.calculateStringSimilarity(interest1, interest2);
        if (similarity >= threshold) {
          similarPairs.push({ interest1, interest2, similarity });
        }
      });
    });
    
    return of(similarPairs.sort((a, b) => b.similarity - a.similarity));
  }

  private calculateStringSimilarity(str1: string, str2: string): number {
    const normalized1 = str1.toLowerCase().trim();
    const normalized2 = str2.toLowerCase().trim();
    
    if (normalized1 === normalized2) return 1.0;
    
    // Simple similarity calculation - can be enhanced
    const words1 = normalized1.split(/\s+/);
    const words2 = normalized2.split(/\s+/);
    
    const commonWords = words1.filter(word => words2.includes(word));
    const totalWords = Math.max(words1.length, words2.length);
    
    return totalWords > 0 ? commonWords.length / totalWords : 0;
  }
}
