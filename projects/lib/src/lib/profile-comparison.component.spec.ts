import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProfileComparisonComponent } from './profile-comparison.component';
import { ProfileComparisonService } from './services/profile-comparison.service';
import { FaceDetectionService } from './services/face-detection.service';
import { TextSimilarityService } from './services/text-similarity.service';
import { I18nService } from './services/i18n.service';
import { ComponentState, UserId } from './interfaces/types';

describe('ProfileComparisonComponent', () => {
  let component: ProfileComparisonComponent;
  let fixture: ComponentFixture<ProfileComparisonComponent>;
  let profileComparisonService: ProfileComparisonService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileComparisonComponent, HttpClientTestingModule],
      providers: [
        ProfileComparisonService,
        FaceDetectionService,
        TextSimilarityService,
        I18nService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComparisonComponent);
    component = fixture.componentInstance;
    profileComparisonService = TestBed.inject(ProfileComparisonService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.user1Interests).toEqual([]);
    expect(component.user2Interests).toEqual([]);
    expect(component.user3Interests).toEqual([]);
    expect(component.user1Image).toBe('');
    expect(component.user2Image).toBe('');
    expect(component.similarityThreshold).toBe(0.8);
  });

  it('should emit profile viewed event', () => {
    spyOn(component.profileViewed, 'emit');

    component.onViewProfile(UserId.USER1);

    expect(component.profileViewed.emit).toHaveBeenCalledWith({
      userId: UserId.USER1,
      timestamp: jasmine.any(Date),
      source: 'button'
    });
  });

  it('should track interests correctly', () => {
    const interest = {
      interest: 'Test Interest',
      similarityScore: 0.8,
      position: 'left' as const,
      user: 'user1' as const
    };

    const result = component.trackByInterest(0, interest);
    expect(result).toBe('user1-Test Interest');
  });

  it('should show loading state', () => {
    // Set the state directly
    component.state.state = ComponentState.LOADING;
    fixture.detectChanges();

    expect(component.isLoading).toBe(true);
    expect(component.hasError).toBe(false);
  });

  it('should show error state', () => {
    // Set the state directly
    component.state.state = ComponentState.ERROR;
    component.state.error = 'Test error';
    fixture.detectChanges();

    expect(component.isLoading).toBe(false);
    expect(component.hasError).toBe(true);
    expect(component.errorMessage).toBe('Test error');
  });

  it('should process profile comparison on init', () => {
    spyOn(profileComparisonService, 'processProfileComparison').and.returnValue({
      subscribe: () => {}
    } as any);

    component.user1Interests = ['Interest 1'];
    component.user2Interests = ['Interest 2'];
    component.user3Interests = ['Interest 3'];
    component.user1Image = 'image1.jpg';
    component.user2Image = 'image2.jpg';

    component.ngOnInit();

    expect(profileComparisonService.processProfileComparison).toHaveBeenCalledWith({
      user1Interests: ['Interest 1'],
      user2Interests: ['Interest 2'],
      user3Interests: ['Interest 3'],
      user1Image: 'image1.jpg',
      user2Image: 'image2.jpg',
      similarityThreshold: 0.8
    });
  });

  it('should retry processing on error', () => {
    spyOn(profileComparisonService, 'resetState');
    spyOn(profileComparisonService, 'processProfileComparison').and.returnValue({
      subscribe: () => {}
    } as any);

    component.retry();

    expect(profileComparisonService.resetState).toHaveBeenCalled();
    expect(profileComparisonService.processProfileComparison).toHaveBeenCalled();
  });
}); 