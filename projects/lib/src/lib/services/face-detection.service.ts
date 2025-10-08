import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { 
  ApiNinjasFaceDetectRequest,
  ApiNinjasFaceDetectResponse,
  FaceDetectionResult,
  FaceDetectionData
} from '../interfaces/api.interface';
import { API_NINJAS_FACE_DETECT_URL } from '../interfaces/types';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class FaceDetectionService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService
  ) {}

  detectFacesFromUrl(imageUrl: string): Observable<FaceDetectionResult> {
    const apiKey = this.configService.getFaceDetectionApiKey();
    if (!apiKey) {
      return throwError(() => new Error('Face detection API key not configured'));
    }

    return this.convertImageUrlToBase64(imageUrl).pipe(
      switchMap(base64Image => {
        const formData = new FormData();
        formData.append('image', this.base64ToBlob(base64Image), 'image.jpg');

        return this.http.post<ApiNinjasFaceDetectResponse[]>(
          API_NINJAS_FACE_DETECT_URL,
          formData,
          {
            headers: new HttpHeaders({
              'X-Api-Key': apiKey
            })
          }
        ).pipe(
          map(response => {
            if (response && response.length > 0) {
              const faceData = response[0];
              return {
                success: true,
                data: {
                  boundingBox: {
                    x: faceData.x,
                    y: faceData.y,
                    width: faceData.width,
                    height: faceData.height
                  },
                  confidence: 1.0
                }
              };
            } else {
              return {
                success: false,
                error: 'No faces detected'
              };
            }
          }),
          catchError(error => {
            return throwError(() => new Error(`Face detection API error: ${error.message}`));
          })
        );
      }),
      catchError(error => {
        return throwError(() => new Error(`Image conversion error: ${error.message}`));
      })
    );
  }

  detectFacesFromBase64(base64Image: string): Observable<FaceDetectionResult> {
    const apiKey = this.configService.getFaceDetectionApiKey();
    if (!apiKey) {
      return throwError(() => new Error('Face detection API key not configured'));
    }

    const request: ApiNinjasFaceDetectRequest = {
      image: base64Image
    };

    return this.http.post<ApiNinjasFaceDetectResponse[]>(
      API_NINJAS_FACE_DETECT_URL,
      request,
      {
        headers: new HttpHeaders({
          'X-Api-Key': apiKey,
          'Content-Type': 'application/json'
        })
      }
    ).pipe(
      map(response => {
        if (response && response.length > 0) {
          const faceData = response[0];
          return {
            success: true,
            data: {
              boundingBox: {
                x: faceData.x,
                y: faceData.y,
                width: faceData.width,
                height: faceData.height
              },
              confidence: 1.0
            }
          };
        } else {
          return {
            success: false,
            error: 'No faces detected'
          };
        }
      }),
      catchError(error => {
        return throwError(() => new Error(`Face detection API error: ${error.message}`));
      })
    );
  }

  calculateFaceAlignment(faceData: FaceDetectionData, targetWidth: number, targetHeight: number): {
    x: number;
    y: number;
    scale: number;
  } {
    if (!faceData || !faceData.boundingBox) {
      return { x: 0, y: 0, scale: 1 };
    }

    const { x, y, width, height } = faceData.boundingBox;
    
    const eyeY = y + height / 3;
    const leftEyeX = x + width / 4;
    const rightEyeX = x + (width * 3) / 4;
    
    const eyeCenterX = (leftEyeX + rightEyeX) / 2;
    const eyeCenterY = eyeY;
    
    const targetCenterX = targetWidth / 2;
    const targetCenterY = targetHeight / 2;
    
    const translateX = targetCenterX - eyeCenterX;
    const translateY = targetCenterY - eyeCenterY;
    
    const faceSize = Math.max(width, height);
    const targetSize = Math.min(targetWidth, targetHeight) * 0.8;
    const scale = targetSize / faceSize;
    
    const normalizedScale = Math.min(scale, 1.5);
    
    return {
      x: translateX,
      y: translateY,
      scale: normalizedScale
    };
  }

  private convertImageUrlToBase64(imageUrl: string): Observable<string> {
    return new Observable(observer => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          observer.error('Could not get canvas context');
          return;
        }
        
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        try {
          const dataURL = canvas.toDataURL('image/jpeg', 0.8);
          const base64 = dataURL.split(',')[1];
          observer.next(base64);
          observer.complete();
        } catch (error) {
          observer.error('Failed to convert image to base64');
        }
      };
      
      img.onerror = () => {
        observer.error('Failed to load image');
      };
      
      img.src = imageUrl;
    });
  }

  private base64ToBlob(base64: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: 'image/jpeg' });
  }
}
