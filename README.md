# ngx-profile-comparison

A production-ready Angular component library that visually compares two user profiles by highlighting their similarities and differences using AI-powered text similarity and face detection.

## Features

- **Visual Profile Comparison**: Three-column layout showing user interests with shared interests in the center
- **Text Similarity Analysis**: Uses API Ninjas Text Similarity API to calculate interest similarities
- **Face Detection & Alignment**: Detects faces in profile images and aligns them eye-to-eye
- **Interactive UI**: Horizontal dragging for overflow content with touch support
- **Responsive Design**: Mobile-first design with modern glassmorphism effects
- **TypeScript Support**: Fully typed with strict TypeScript interfaces
- **Production Ready**: Environment-based configuration with proper error handling
- **Simplified API**: Clean, easy-to-use component interface

## Installation

```bash
npm install ngx-profile-comparison
```

## Quick Setup

### 1. Environment Configuration

Copy the example environment file and add your API keys:

```bash
cp projects/app/src/environments/environment.ts.example projects/app/src/environments/environment.ts
```

**environment.ts (Development)**
```typescript
export const environment = {
  production: false,
  apiKeys: {
    textSimilarity: 'YOUR_TEXT_SIMILARITY_API_KEY',
    faceDetection: 'YOUR_FACE_DETECTION_API_KEY'
  }
};
```

**environment.prod.ts (Production)**
```typescript
export const environment = {
  production: true,
  apiKeys: {
    textSimilarity: process.env['TEXT_SIMILARITY_API_KEY'] || '',
    faceDetection: process.env['FACE_DETECTION_API_KEY'] || ''
  }
};
```

### 2. Get API Keys

Get your API keys from [API Ninjas](https://api-ninjas.com/):
- Text Similarity API: `https://api.api-ninjas.com/v1/textsimilarity`
- Face Detection API: `https://api.api-ninjas.com/v1/facedetect`

### 3. Import Component

```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ProfileComparisonComponent } from 'ngx-profile-comparison';

@NgModule({
  imports: [
    BrowserModule,
    HttpClientModule,
    ProfileComparisonComponent
  ],
  // ...
})
export class AppModule { }
```

## Usage

### Basic Usage

```typescript
import { Component } from '@angular/core';
import { ProfileViewEvent } from 'ngx-profile-comparison';

@Component({
  selector: 'app-profile-demo',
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
export class ProfileDemoComponent {
  user1Interests = ['Sushi', 'Travel', 'Photography'];
  user2Interests = ['Sushi', 'Cooking', 'Gardening'];
  user3Interests = ['Travel', 'Photography', 'Music'];

  user1Image = 'https://example.com/user1.jpg';
  user2Image = 'https://example.com/user2.jpg';

  onProfileViewed(event: ProfileViewEvent): void {
    console.log('Profile viewed:', event);
  }
}
```

### Input Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `user1Interests` | `string[]` | `[]` | Array of interests for User 1 (left column) |
| `user2Interests` | `string[]` | `[]` | Array of interests for User 2 (right column) |
| `user3Interests` | `string[]` | `[]` | Array of interests for User 3 (influences ordering) |
| `user1Image` | `string` | `''` | Image URL for User 1 |
| `user2Image` | `string` | `''` | Image URL for User 2 |
| `similarityThreshold` | `number` | `0.8` | Threshold for combining similar interests |

### Output Events

| Event | Type | Description |
|-------|------|-------------|
| `profileViewed` | `ProfileViewEvent` | Emitted when "View Profile" button is clicked |

## Architecture

### Core Services

- **ProfileComparisonService**: Orchestrates the comparison logic and state management
- **TextSimilarityService**: Handles text similarity calculations and API calls
- **FaceDetectionService**: Manages face detection and alignment algorithms
- **ConfigService**: Manages API configuration and environment validation

### Key Features

1. **Smart Interest Ordering**:
   - User 3's interests influence vertical ordering
   - Similar interests are grouped together
   - Cross-user similarities determine center placement

2. **Face Alignment**:
   - Detects faces using API Ninjas Face Detection
   - Calculates eye positions for alignment
   - Applies transforms for eye-to-eye positioning

3. **Error Handling**:
   - Graceful fallbacks for API failures
   - User-friendly error states
   - Production-ready error boundaries

4. **Performance Optimized**:
   - Efficient similarity calculations
   - Minimal API calls
   - Responsive UI updates

## Development

### Prerequisites

- Node.js 18+
- Angular 17+
- API Ninjas account

### Setup

```bash
git clone https://github.com/your-username/ngx-profile-comparison.git
cd ngx-profile-comparison
npm install
```

### Environment Setup

1. Copy `projects/app/src/environments/environment.ts.example` to `environment.ts`
2. Add your API keys to the environment file
3. Never commit API keys to version control

### Running the Demo

```bash
ng serve app --port 4201
```

Visit `http://localhost:4201` to see the component in action.

### Building the Library

```bash
ng build lib
```

### Testing

```bash
ng test lib
```

## API Integration

### Text Similarity API

The component uses API Ninjas Text Similarity API to calculate similarity scores between interests. This enables intelligent grouping and ordering of interests based on semantic similarity.

**API Endpoint**: `https://api.api-ninjas.com/v1/textsimilarity`

### Face Detection API

Face detection is performed using API Ninjas Face Detection API, which returns bounding box coordinates. The component uses these coordinates to align faces eye-to-eye for a more natural comparison view.

**API Endpoint**: `https://api.api-ninjas.com/v1/facedetect`

## Styling

The component uses modern CSS features including:
- CSS Grid and Flexbox for responsive layout
- Glassmorphism effects with backdrop-filter
- CSS custom properties for theming
- Mobile-first responsive design
- Touch-friendly interactions

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Production Deployment

### Environment Variables

For production deployment, set these environment variables:

```bash
TEXT_SIMILARITY_API_KEY=your_text_similarity_api_key
FACE_DETECTION_API_KEY=your_face_detection_api_key
```

### Build for Production

```bash
ng build app --configuration production
```

### Docker Deployment

```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:lib
RUN npm run build:app -- --configuration production

FROM nginx:alpine
COPY --from=builder /app/dist/app/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) file for details

## Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the demo application

## Changelog

### v1.1.0 (Production Ready)
- ✅ Moved API keys to environment configuration
- ✅ Removed test/mock code and simplified structure
- ✅ Improved error handling and validation
- ✅ Enhanced documentation and setup instructions
- ✅ Optimized performance and reduced complexity
- ✅ Added production deployment guide

### v1.0.0
- Initial release with core profile comparison functionality
- API integration with API Ninjas
- Responsive design with touch support
- TypeScript support
