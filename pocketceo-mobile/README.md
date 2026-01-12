# Micro Management Mobile

A React Native mobile app built with Expo for the Micro Management game.

## 🚀 Quick Start

### Development

```bash
# Install dependencies (if needed)
npm install

# Start the development server
npm start

# Or with cache clear
npx expo start --clear
```

Then:
- **iOS Simulator**: Press `i` in the terminal
- **Physical iOS Device**: Scan the QR code with the Camera app (requires Expo Go)
- **Android**: Press `a` in the terminal

### Running the Backend

The mobile app needs the Express server running to use AI features:

```bash
# In a separate terminal, from the main pocketceo directory
cd ../server
npm install
npm start
```

For physical device testing, update the API URL in `src/services/api.ts`:
```typescript
const API_URL = __DEV__ 
  ? 'http://YOUR_LOCAL_IP:3001'  // e.g., 'http://192.168.1.100:3001'
  : 'https://your-production-server.com';
```

Find your local IP:
```bash
# macOS
ipconfig getifaddr en0
```

## 📱 Building for TestFlight

### Prerequisites

1. **Apple Developer Account** ($99/year)
2. **EAS CLI**: `npm install -g eas-cli`
3. **Expo Account**: `eas login`

### First-Time Setup

```bash
# Configure EAS for your project
eas build:configure

# Update eas.json with your Apple ID and App Store Connect App ID
```

### Build & Submit

```bash
# Build for TestFlight (preview profile)
npm run build:ios:preview
# or
eas build --platform ios --profile preview

# Submit to TestFlight
npm run submit:ios
# or
eas submit --platform ios
```

### App Store Connect Setup

1. Create a new app in [App Store Connect](https://appstoreconnect.apple.com)
2. Get the App ID and add it to `eas.json`
3. Configure your bundle identifier in `app.json`

## 📁 Project Structure

```
pocketceo-mobile/
├── app/                      # Expo Router screens
│   ├── _layout.tsx           # Root layout with providers
│   └── index.tsx             # Main game screen
├── src/
│   ├── components/           # UI components
│   │   ├── StatBar.tsx       # Animated stat display
│   │   ├── GameCard.tsx      # Swipeable scenario card
│   │   ├── DecisionButtons.tsx
│   │   ├── DeliberationButtons.tsx
│   │   ├── DeliberationPanel.tsx
│   │   └── GameOverScreen.tsx
│   ├── engine/               # Game logic (shared with web)
│   │   ├── types.ts
│   │   ├── gameEngine.ts
│   │   └── scenarios.ts
│   ├── hooks/
│   │   └── useGameState.ts   # Game state management
│   └── services/
│       └── api.ts            # API calls
├── app.json                  # Expo config
├── eas.json                  # EAS Build config
├── babel.config.js           # Babel + Reanimated
├── metro.config.js           # Metro + NativeWind
├── tailwind.config.js        # Tailwind config
└── global.css                # Tailwind imports
```

## 🎮 Features

- **Swipe to Decide**: Swipe left for Option A, right for Option B
- **AI Deliberation**: Research, Simulate, and consult your Team
- **Haptic Feedback**: Native haptics on decisions
- **Dark Mode**: Beautiful dark UI optimized for mobile
- **Offline Game Engine**: Core gameplay works offline

## 🛠 Tech Stack

- **Expo SDK 54** - Latest Expo features
- **Expo Router** - File-based routing
- **React Native Gesture Handler** - Native swipe gestures
- **React Native Reanimated** - 60fps animations
- **NativeWind** - Tailwind CSS for React Native
- **Lucide Icons** - Beautiful icons

## 🔧 Troubleshooting

### Metro bundler issues
```bash
npx expo start --clear
```

### NativeWind not working
Make sure you have:
1. `babel.config.js` with nativewind preset
2. `metro.config.js` with withNativeWind
3. `global.css` imported in `_layout.tsx`

### Gesture handler not working
Wrap your root component with `GestureHandlerRootView` (already done in `_layout.tsx`)

## 📝 License

Private - All rights reserved


