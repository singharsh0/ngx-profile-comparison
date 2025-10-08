import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, combineLatest } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { 
  ProfileComparisonInputs, 
  OrderedInterest, 
  SimilarityMatrix 
} from '../interfaces/profile.interface';
import { 
  ComponentState, 
  InterestPosition, 
  DEFAULT_SIMILARITY_THRESHOLD 
} from '../interfaces/types';
import { TextSimilarityService } from './text-similarity.service';
import { FaceDetectionService } from './face-detection.service';

export interface ProfileComparisonState {
  state: ComponentState;
  user1Interests: OrderedInterest[];
  user2Interests: OrderedInterest[];
  centerInterests: OrderedInterest[];
  user1FaceData?: any;
  user2FaceData?: any;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileComparisonService {
  private stateSubject = new BehaviorSubject<ProfileComparisonState>({
    state: ComponentState.IDLE,
    user1Interests: [],
    user2Interests: [],
    centerInterests: []
  });

  public state$ = this.stateSubject.asObservable();

  constructor(
    private textSimilarityService: TextSimilarityService,
    private faceDetectionService: FaceDetectionService
  ) {}

  processProfileComparison(inputs: ProfileComparisonInputs): Observable<ProfileComparisonState> {
    this.updateState({ state: ComponentState.LOADING });

    return combineLatest([
      this.processInterests(inputs),
      this.processFaceDetection(inputs.user1Image, inputs.user2Image)
    ]).pipe(
      map(([interestsResult, faceResult]) => {
        const state: ProfileComparisonState = {
          state: ComponentState.SUCCESS,
          user1Interests: interestsResult.user1Interests,
          user2Interests: interestsResult.user2Interests,
          centerInterests: interestsResult.centerInterests,
          user1FaceData: faceResult.user1FaceData,
          user2FaceData: faceResult.user2FaceData
        };

        this.updateState(state);
        return state;
      }),
      catchError(error => {
        const errorState: ProfileComparisonState = {
          state: ComponentState.ERROR,
          user1Interests: [],
          user2Interests: [],
          centerInterests: [],
          error: error.message || 'Failed to process profile comparison'
        };
        this.updateState(errorState);
        return of(errorState);
      })
    );
  }

  private processInterests(inputs: ProfileComparisonInputs): Observable<{
    user1Interests: OrderedInterest[];
    user2Interests: OrderedInterest[];
    centerInterests: OrderedInterest[];
  }> {
    const allInterests = [
      ...inputs.user1Interests,
      ...inputs.user2Interests,
      ...inputs.user3Interests
    ];

    return this.textSimilarityService.calculateSimilarityMatrix(allInterests).pipe(
      switchMap(similarityMatrix => {
        return this.orderInterests(
          inputs.user1Interests,
          inputs.user2Interests,
          inputs.user3Interests,
          similarityMatrix,
          inputs.similarityThreshold || DEFAULT_SIMILARITY_THRESHOLD
        );
      })
    );
  }

  private orderInterests(
    user1Interests: string[],
    user2Interests: string[],
    user3Interests: string[],
    similarityMatrix: SimilarityMatrix,
    threshold: number
  ): Observable<{
    user1Interests: OrderedInterest[];
    user2Interests: OrderedInterest[];
    centerInterests: OrderedInterest[];
  }> {
    const similarPairs = this.findSimilarPairs(user1Interests, user2Interests, similarityMatrix, threshold);
    
    const centerInterests: OrderedInterest[] = similarPairs.map(pair => {
      const preferredInterest = user2Interests.includes(pair.interest2) ? pair.interest2 : pair.interest1;
      return {
        interest: preferredInterest,
        similarityScore: pair.similarity,
        position: InterestPosition.CENTER,
        user: 'user1' as const
      };
    });

    const user1Ordered = this.orderUser1Interests(
      user1Interests,
      user2Interests,
      user3Interests,
      similarityMatrix,
      similarPairs
    );

    const user2Ordered = this.orderUser2Interests(
      user2Interests,
      user1Interests,
      user3Interests,
      similarityMatrix,
      similarPairs
    );

    return of({
      user1Interests: user1Ordered,
      user2Interests: user2Ordered,
      centerInterests
    });
  }

  private findSimilarPairs(
    interests1: string[],
    interests2: string[],
    similarityMatrix: SimilarityMatrix,
    threshold: number
  ): Array<{ interest1: string; interest2: string; similarity: number }> {
    const pairs: Array<{ interest1: string; interest2: string; similarity: number }> = [];

    interests1.forEach(interest1 => {
      interests2.forEach(interest2 => {
        const similarity = similarityMatrix[interest1]?.[interest2] || 0;
        if (similarity >= threshold) {
          pairs.push({ interest1, interest2, similarity });
        }
      });
    });

    return pairs.sort((a, b) => b.similarity - a.similarity);
  }

  private orderUser1Interests(
    user1Interests: string[],
    user2Interests: string[],
    user3Interests: string[],
    similarityMatrix: SimilarityMatrix,
    similarPairs: Array<{ interest1: string; interest2: string; similarity: number }>
  ): OrderedInterest[] {
    const uniqueInterests = user1Interests;

    return uniqueInterests.map(interest => {
      const similarityWithUser2 = this.getMaxSimilarity(interest, user2Interests, similarityMatrix);
      const similarityWithUser3 = this.getMaxSimilarity(interest, user3Interests, similarityMatrix);
      const similarityWithOwn = this.getMaxSimilarity(interest, user1Interests, similarityMatrix);

      return {
        interest,
        similarityScore: Math.max(similarityWithUser2, similarityWithUser3, similarityWithOwn),
        position: InterestPosition.LEFT,
        user: 'user1' as const
      };
    }).sort((a, b) => {
      const aUser3Similarity = this.getMaxSimilarity(a.interest, user3Interests, similarityMatrix);
      const bUser3Similarity = this.getMaxSimilarity(b.interest, user3Interests, similarityMatrix);
      
      if (aUser3Similarity !== bUser3Similarity) {
        return bUser3Similarity - aUser3Similarity;
      }

      const aOwnSimilarity = this.getMaxSimilarity(a.interest, user1Interests, similarityMatrix);
      const bOwnSimilarity = this.getMaxSimilarity(b.interest, user1Interests, similarityMatrix);
      
      if (aOwnSimilarity !== bOwnSimilarity) {
        return bOwnSimilarity - aOwnSimilarity;
      }

      const aUser2Similarity = this.getMaxSimilarity(a.interest, user2Interests, similarityMatrix);
      const bUser2Similarity = this.getMaxSimilarity(b.interest, user2Interests, similarityMatrix);
      
      return bUser2Similarity - aUser2Similarity;
    });
  }

  private orderUser2Interests(
    user2Interests: string[],
    user1Interests: string[],
    user3Interests: string[],
    similarityMatrix: SimilarityMatrix,
    similarPairs: Array<{ interest1: string; interest2: string; similarity: number }>
  ): OrderedInterest[] {
    const uniqueInterests = user2Interests;

    return uniqueInterests.map(interest => {
      const similarityWithUser1 = this.getMaxSimilarity(interest, user1Interests, similarityMatrix);
      const similarityWithUser3 = this.getMaxSimilarity(interest, user3Interests, similarityMatrix);
      const similarityWithOwn = this.getMaxSimilarity(interest, user2Interests, similarityMatrix);

      return {
        interest,
        similarityScore: Math.max(similarityWithUser1, similarityWithUser3, similarityWithOwn),
        position: InterestPosition.RIGHT,
        user: 'user2' as const
      };
    }).sort((a, b) => {
      const aUser3Similarity = this.getMaxSimilarity(a.interest, user3Interests, similarityMatrix);
      const bUser3Similarity = this.getMaxSimilarity(b.interest, user3Interests, similarityMatrix);
      
      if (aUser3Similarity !== bUser3Similarity) {
        return bUser3Similarity - aUser3Similarity;
      }

      const aOwnSimilarity = this.getMaxSimilarity(a.interest, user2Interests, similarityMatrix);
      const bOwnSimilarity = this.getMaxSimilarity(b.interest, user2Interests, similarityMatrix);
      
      if (aOwnSimilarity !== bOwnSimilarity) {
        return bOwnSimilarity - aOwnSimilarity;
      }

      const aUser1Similarity = this.getMaxSimilarity(a.interest, user1Interests, similarityMatrix);
      const bUser1Similarity = this.getMaxSimilarity(b.interest, user1Interests, similarityMatrix);
      
      return bUser1Similarity - aUser1Similarity;
    });
  }

  private getMaxSimilarity(interest: string, interests: string[], similarityMatrix: SimilarityMatrix): number {
    return Math.max(...interests.map(otherInterest => 
      similarityMatrix[interest]?.[otherInterest] || 0
    ));
  }

  private processFaceDetection(user1Image: string, user2Image: string): Observable<{
    user1FaceData?: any;
    user2FaceData?: any;
  }> {
    return combineLatest([
      this.faceDetectionService.detectFacesFromUrl(user1Image),
      this.faceDetectionService.detectFacesFromUrl(user2Image)
    ]).pipe(
      map(([user1Result, user2Result]) => ({
        user1FaceData: user1Result.success ? user1Result.data : undefined,
        user2FaceData: user2Result.success ? user2Result.data : undefined
      })),
      catchError(error => {
        return of({ user1FaceData: undefined, user2FaceData: undefined });
      })
    );
  }

  private updateState(state: Partial<ProfileComparisonState>): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, ...state });
  }

  getCurrentState(): ProfileComparisonState {
    return this.stateSubject.value;
  }

  resetState(): void {
    this.updateState({
      state: ComponentState.IDLE,
      user1Interests: [],
      user2Interests: [],
      centerInterests: [],
      user1FaceData: undefined,
      user2FaceData: undefined,
      error: undefined
    });
  }
}
