import { 
  Component, 
  Input, 
  Output, 
  EventEmitter, 
  OnInit, 
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ViewChild,
  ElementRef,
  AfterViewInit,
  ChangeDetectorRef
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { 
  ProfileComparisonInputs, 
  OrderedInterest,
  ProfileComparisonOutput 
} from "./interfaces/profile.interface";
import { ProfileComparisonService, ProfileComparisonState } from "./services/profile-comparison.service";
import { FaceDetectionService } from "./services/face-detection.service";
import { 
  DEFAULT_SIMILARITY_THRESHOLD,
  ComponentState,
  UserId,
  InterestPosition
} from "./interfaces/types";
import { ProfileViewEvent } from "./interfaces/events.interface";
import { Subscription } from "rxjs";

@Component({
  selector: "lib-profile-comparison",
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile-comparison.component.html',
  styleUrls: ['./profile-comparison.component.css']
})
export class ProfileComparisonComponent implements OnInit, OnDestroy, AfterViewInit, OnChanges {
  @Input() user1Interests: string[] = [];
  @Input() user2Interests: string[] = [];
  @Input() user3Interests: string[] = [];
  @Input() user1Image: string = '';
  @Input() user2Image: string = '';
  @Input() similarityThreshold: number = DEFAULT_SIMILARITY_THRESHOLD;

  @Output() profileViewed = new EventEmitter<ProfileViewEvent>();

  @ViewChild('scrollContainer') scrollContainerRef!: ElementRef;

  UserId = UserId;
  ComponentState = ComponentState;

  state: ProfileComparisonState = {
    state: ComponentState.IDLE,
    user1Interests: [],
    user2Interests: [],
    centerInterests: []
  };

  user1FaceTransform = '';
  user2FaceTransform = '';

  private subscription = new Subscription();

  constructor(
    private profileComparisonService: ProfileComparisonService,
    private faceDetectionService: FaceDetectionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.profileComparisonService.state$.subscribe(state => {
        this.state = state;
        this.updateFaceTransforms();
        this.cdr.detectChanges();
      })
    );

    this.processProfileComparison();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['user1Interests'] || changes['user2Interests'] || 
        changes['user3Interests'] || changes['user1Image'] ||
        changes['user2Image'] || changes['similarityThreshold']) {
      this.processProfileComparison();
    }
  }

  ngAfterViewInit(): void {
    this.initializeHorizontalScroll();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get isLoading(): boolean {
    return this.state.state === ComponentState.LOADING;
  }

  get hasError(): boolean {
    return this.state.state === ComponentState.ERROR;
  }

  get errorMessage(): string {
    return this.state.error || 'An error occurred while processing profiles';
  }

  private processProfileComparison(): void {
    const inputs: ProfileComparisonInputs = {
      user1Interests: this.user1Interests,
      user2Interests: this.user2Interests,
      user3Interests: this.user3Interests,
      user1Image: this.user1Image,
      user2Image: this.user2Image,
      similarityThreshold: this.similarityThreshold
    };

    this.subscription.add(
      this.profileComparisonService.processProfileComparison(inputs).subscribe()
    );
  }

  private initializeHorizontalScroll(): void {
    setTimeout(() => {
      try {
        const scrollElement = this.scrollContainerRef?.nativeElement;
        if (scrollElement) {
          let isScrolling = false;
          let startX: number;
          let scrollLeft: number;

          scrollElement.addEventListener('touchstart', (e: TouchEvent) => {
            isScrolling = true;
            startX = e.touches[0].pageX - scrollElement.offsetLeft;
            scrollLeft = scrollElement.scrollLeft;
          });

          scrollElement.addEventListener('touchmove', (e: TouchEvent) => {
            if (!isScrolling) return;
            e.preventDefault();
            const x = e.touches[0].pageX - scrollElement.offsetLeft;
            const walk = (x - startX) * 2;
            scrollElement.scrollLeft = scrollLeft - walk;
          });
          
          scrollElement.addEventListener('touchend', () => {
            isScrolling = false;
          });
        }
      } catch (error) {
        console.warn('Error initializing horizontal scroll:', error);
      }
    }, 100);
  }

  onUser1ImageLoad(): void {
    if (this.state.user1FaceData) {
      this.user1FaceTransform = this.calculateFaceTransform(this.state.user1FaceData);
    }
  }

  onUser2ImageLoad(): void {
    if (this.state.user2FaceData) {
      this.user2FaceTransform = this.calculateFaceTransform(this.state.user2FaceData);
    }
  }

  private calculateFaceTransform(faceData: any): string {
    const alignment = this.faceDetectionService.calculateFaceAlignment(faceData, 200, 200);
    return `translate(${alignment.x}px, ${alignment.y}px) scale(${alignment.scale})`;
  }

  private updateFaceTransforms(): void {
    if (this.state.user1FaceData) {
      this.user1FaceTransform = this.calculateFaceTransform(this.state.user1FaceData);
    }
    if (this.state.user2FaceData) {
      this.user2FaceTransform = this.calculateFaceTransform(this.state.user2FaceData);
    }
  }

  onViewProfile(userId: UserId): void {
    const event: ProfileViewEvent = {
      userId,
      timestamp: new Date(),
      source: 'button'
    };

    this.profileViewed.emit(event);
  }

  retry(): void {
    this.profileComparisonService.resetState();
    this.processProfileComparison();
  }

  trackByInterest(index: number, interest: OrderedInterest): string {
    return `${interest.user}-${interest.interest}`;
  }
}
