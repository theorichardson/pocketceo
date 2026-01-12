# PocketCEO Mobile - Troubleshooting Guide

## Issues Resolved During Setup

### 1. Missing `babel-preset-expo`

**Error:**
```
Cannot find module 'babel-preset-expo'
```

**Solution:**
```bash
npm install babel-preset-expo --save-dev --legacy-peer-deps
```

**Fix Applied:**
Updated `babel.config.js` to use correct preset format:
```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "nativewind/babel",
      "react-native-reanimated/plugin",
    ],
  };
};
```

### 2. Missing `react-native-worklets`

**Error:**
```
Cannot find module 'react-native-worklets/plugin'
```

**Root Cause:**
- `react-native-reanimated@4.1.6` requires peer dependency `react-native-worklets@>=0.5.0`
- Initially installed `react-native-worklets-core` which is a different package
- Expo SDK 54 expects specific version `react-native-worklets@0.5.1`

**Solution:**
```bash
npm install react-native-worklets@0.5.1 --legacy-peer-deps
```

### 3. Package Version Compatibility

**Final Working Versions:**
- `expo`: ~54.0.30
- `react-native-reanimated`: ~4.1.1 (Expo-managed)
- `react-native-worklets`: 0.5.1 (matches Expo SDK 54)
- `react-native-gesture-handler`: ~2.28.0
- `expo-router`: ~6.0.21
- `nativewind`: ^4.2.1

## Common Commands

### Clear Cache and Restart
```bash
cd pocketceo-mobile
rm -rf node_modules/.cache .expo
npx expo start --clear
```

### Kill All Expo/Metro Processes
```bash
pkill -f "expo"
pkill -f "metro"
```

### Reinstall Dependencies
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## Development Workflow

1. **Start Backend Server** (in separate terminal):
```bash
cd ../server
npm start
```

2. **Start Expo Dev Server**:
```bash
cd pocketceo-mobile
npm start
```

3. **Launch App**:
- Press `i` for iOS Simulator
- Press `a` for Android emulator
- Scan QR code for physical device (requires Expo Go)

## Testing on Physical Device

Update API URL in `src/services/api.ts`:

```typescript
const API_URL = __DEV__ 
  ? 'http://192.168.1.XXX:3001'  // Your Mac's local IP
  : 'https://your-production-server.com';
```

Find your local IP:
```bash
ipconfig getifaddr en0
```

## Known Issues

### Peer Dependency Warnings
Use `--legacy-peer-deps` flag when installing packages due to React 19.1.0 vs 19.2.3 minor version differences.

### Metro Bundler Port Conflicts
If port 8081 is in use:
```bash
kill $(lsof -ti:8081)
```

Or let Expo use a different port:
```bash
npx expo start --port 8082
```

## Building for Production

See main README.md for EAS Build and TestFlight submission instructions.



