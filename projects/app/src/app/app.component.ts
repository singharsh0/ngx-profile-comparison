import { Component, OnInit } from '@angular/core';
import { ProfileComparisonComponent } from '../../../../projects/lib/src/lib/profile-comparison.component';
import { ConfigService } from '../../../../projects/lib/src/lib/services/config.service';
import { ProfileComparisonService } from '../../../../projects/lib/src/lib/services/profile-comparison.service';
import { ProfileViewEvent } from '../../../../projects/lib/src/lib/interfaces/events.interface';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProfileComparisonComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>Profile Comparison Demo</h1>
        <p>Angular Component Library Showcase</p>
      </header>

      <main class="app-main">
        <lib-profile-comparison
          [user1Interests]="user1Interests"
          [user2Interests]="user2Interests"
          [user3Interests]="user3Interests"
          [user1Image]="user1Image"
          [user2Image]="user2Image"
          [similarityThreshold]="0.8"
          (profileViewed)="onProfileViewed($event)"
        ></lib-profile-comparison>
      </main>

      <footer class="app-footer">
        <p>Built with Angular & API Ninjas</p>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .app-header {
      text-align: center;
      padding: 2rem;
      color: white;
    }

    .app-header h1 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .app-header p {
      margin: 0.5rem 0 0;
      opacity: 0.9;
      font-size: 1.1rem;
    }

    .app-main {
      flex: 1;
      padding: 2rem;
    }

    .app-footer {
      text-align: center;
      padding: 1rem;
      color: white;
      opacity: 0.8;
    }
  `]
})
export class AppComponent implements OnInit {
  user1Interests = ['Pina Coladas', 'Subway', 'Japanese', 'Gardening'];
  user2Interests = ['Pizza', 'Volleyball', 'University', 'Sushi'];
  user3Interests = ['Pina Coladas', 'Sushi', 'Travel', 'Photography'];

  user1Image = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face&auto=format&q=80';
  user2Image = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face&auto=format&q=80';

  constructor(
    private configService: ConfigService,
    private profileComparisonService: ProfileComparisonService
  ) {}

  ngOnInit(): void {
    // Validate API keys on startup
    const apiKeys = this.configService.validateApiKeys();
    if (!apiKeys.textSimilarity || !apiKeys.faceDetection) {
      console.warn('Some API keys are not configured. Please check your environment configuration.');
    }
  }

  onProfileViewed(event: ProfileViewEvent): boolean {
    const userLabel = event.userId === 'user1' ? 'User 1' : 'User 2';
    alert(`Navigating to ${userLabel}'s profile page!`);
    return true;
  }
}
