# Profile Comparison Component Demo

This guide demonstrates how to use the completed NGX Profile Comparison Component with all its integrated features.

## 🚀 Quick Start

### 1. Basic Setup

```typescript
import { Component } from '@angular/core';
import { ProfileComparisonComponent, ProfileViewEvent } from 'ngx-profile-comparison';

@Component({
  selector: 'app-demo',
  template: `
    <lib-profile-comparison
      [user1Interests]="user1Interests"
      [user2Interests]="user2Interests"
      [user3Interests]="user3Interests"
      [user1Image]="user1Image"
      [user2Image]="user2Image"
      [similarityThreshold]="0.8"
      (profileViewed)="onProfileViewed($event)"
    ></lib-profile-comparison>
  `
})
export class DemoComponent {
  // Sample data matching the specification
  user1Interests = [
    'Pina Coladas',
    'Subway', 
    'Japanese',
    'Gardening',
    'Baseball',
    'Motocross',
    'Bears',
    'MMA',
    'Biology',
    'Masters Degree',
    'and Rec Show',
    'Tron'
  ];

  user2Interests = [
    'Pizza',
    'Volleyball',
    'University',
    'Albany, NY',
    'Sushi',
    'Cooking',
    'Travel',
    'Photography'
  ];

  user3Interests = [
    'Pina Coladas',  // This will push Pina Coladas to top of User 1's list
    'Sushi',         // This will influence Sushi positioning
    'Travel',        // This will influence Travel positioning
    'Photography',   // This will influence Photography positioning
    'Cooking',       // This will influence Cooking positioning
    'University'     // This will influence University positioning
  ];

  user1Image = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face';
  user2Image = 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face';

  onProfileViewed(event: ProfileViewEvent): boolean {
    console.log('Profile viewed:', event);
    alert(`Navigating to ${event.userId === 'user1' ? 'User 1' : 'User 2'}'s profile!`);
    return true; // This boolean can trigger route navigation
  }
}
```

## 🔧 API Configuration

### Enable Real API Mode

```typescript
import { ConfigService } from 'ngx-profile-comparison';

export class DemoComponent {
  constructor(private configService: ConfigService) {
    // Enable API mode with your API Ninjas keys
    this.configService.setApiKeys(
      'your-text-similarity-api-key',
      'your-face-detection-api-key'
    );
    this.configService.setMockMode(false);
  }
}
```

### Mock Mode (Default)

```typescript
constructor(private configService: ConfigService) {
  // Use mock mode for development (default)
  this.configService.setMockMode(true);
}
```

## 🎯 Feature Demonstrations

### 1. Text Similarity API Integration

The component automatically:
- Creates a similarity matrix between all interests from three users
- Orders interests based on similarity scores
- Groups similar interests in the center section
- Falls back gracefully if API fails

**Example Output:**
```
User 1: [Pina Coladas*, Japanese, Gardening, Baseball, ...]
Center:  [Sushi, Travel, Photography, Cooking, University]
User 2:  [Pizza, Volleyball, Albany, NY, ...]

* Pina Coladas appears at top because User 3 also has it
```

### 2. Face Detection API Integration

The component:
- Detects faces in both user images
- Calculates eye positions for alignment
- Applies transforms to align faces eye-to-eye
- Shows aligned faces in the background

**API Response Example:**
```json
[
  {
    "x": 72,
    "y": 69,
    "width": 209,
    "height": 209
  }
]
```

### 3. Swiper.js Horizontal Dragging

Users can:
- Drag horizontally to see all interests
- Use touch gestures on mobile devices
- See visual drag indicators
- Experience smooth scrolling animations

### 4. Boolean Output System

When "View Profile" is clicked:
- Emits `ProfileViewEvent` with user ID and timestamp
- Returns boolean value for navigation
- Can trigger route changes in parent app

**Event Example:**
```typescript
{
  userId: 'user1',
  timestamp: new Date(),
  source: 'button'
}
```

## 📱 Responsive Behavior

### Desktop View
- Three-column layout
- Full feature set
- Horizontal dragging enabled
- Face alignment visible

### Tablet View
- Optimized spacing
- Touch-friendly interactions
- Responsive face positioning

### Mobile View
- Single-column layout
- Enhanced touch support
- Simplified navigation
- Optimized for small screens

## 🎨 Visual Features

### Similarity Highlighting
- Interests with similarity ≥ 0.8 are highlighted
- Purple glow effect on high-similarity items
- Visual grouping of related interests

### Face Alignment
- Background faces are automatically aligned
- Eye-to-eye positioning for optimal comparison
- Smooth transform animations

### Modern UI Elements
- Glassmorphism effects
- Gradient backgrounds
- Smooth animations
- Professional typography

## 🔄 Error Handling

### API Failures
- Graceful fallback to mock mode
- User-friendly error messages
- Retry functionality
- Loading states during API calls

### Network Issues
- Automatic retry mechanisms
- Offline-friendly mock responses
- Progressive enhancement

## 🧪 Testing the Features

### 1. Test Text Similarity
```typescript
// Add similar interests to see grouping
user1Interests = ['Sushi', 'Japanese Food', 'Asian Cuisine'];
user2Interests = ['Sushi', 'Japanese', 'Asian'];
// These should group together in the center
```

### 2. Test Face Detection
```typescript
// Use images with clear faces
user1Image = 'https://example.com/clear-face-1.jpg';
user2Image = 'https://example.com/clear-face-2.jpg';
// Faces should align automatically
```

### 3. Test Horizontal Dragging
- Add many interests to see overflow
- Drag horizontally to view all content
- Test on mobile devices for touch gestures

### 4. Test Boolean Output
```typescript
onProfileViewed(event: ProfileViewEvent): boolean {
  console.log('Navigation triggered:', event);
  // Return true to simulate successful navigation
  return true;
}
```

## 🚀 Production Deployment

### Environment Setup
```typescript
// environment.prod.ts
export const environment = {
  production: true,
  textSimilarityApiKey: 'your-production-key',
  faceDetectionApiKey: 'your-production-key'
};
```

### Build Commands
```bash
# Build for production
npm run build:lib:prod
npm run build app --configuration production
```

## 📊 Performance Monitoring

### API Usage Tracking
```typescript
// Monitor API calls
this.configService.getApiConfig().subscribe(config => {
  console.log('API Configuration:', config);
});
```

### Error Monitoring
```typescript
// Track errors for monitoring
onProfileViewed(event: ProfileViewEvent): boolean {
  try {
    // Handle navigation
    return true;
  } catch (error) {
    console.error('Navigation error:', error);
    return false;
  }
}
```

---

**The component is now fully functional with all requested features implemented!** 