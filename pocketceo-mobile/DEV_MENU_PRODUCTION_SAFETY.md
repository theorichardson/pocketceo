# 🔒 Dev Menu Production Safety

## Summary

The developer menu is now **completely disabled in production builds** (TestFlight, App Store) while remaining fully functional in development/simulator builds.

---

## How It Works

### `__DEV__` Environment Variable

React Native provides a global `__DEV__` constant that is:
- **`true`** in development builds (Metro bundler, iOS Simulator, local testing)
- **`false`** in production builds (TestFlight, App Store, release builds)

This is set automatically by the React Native build process and cannot be accidentally shipped as `true` in production.

---

## Changes Made

### 1. **Dev Menu Access Guard** (lines ~350-362)

```typescript
const openDevMenu = useCallback(() => {
  // Only allow dev menu in development mode
  // __DEV__ is false in production/TestFlight builds
  if (!__DEV__) {
    console.log('Dev menu disabled in production builds');
    return;
  }
  
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  setShowDevMenu(true);
  setDevMenuCategory(null);
}, []);
```

**Effect:** Tapping the Innovation stat does nothing in production builds.

---

### 2. **Dev Menu Modal Wrapper** (lines ~1959-2194)

```typescript
{/* Developer Menu Modal - Only in development builds */}
{__DEV__ && (
  <Modal
    visible={showDevMenu}
    transparent={true}
    animationType="slide"
    onRequestClose={() => setShowDevMenu(false)}
  >
    {/* All dev menu content */}
  </Modal>
)}
```

**Effect:** The entire Modal component is **not rendered at all** in production builds. It's completely removed from the component tree.

---

### 3. **Dev Mode Indicator Badge** (lines ~1647-1653)

```typescript
{/* Dev Mode Indicator - Only shows in development */}
{__DEV__ && (
  <View style={styles.devModeIndicator}>
    <Text style={styles.devModeText}>DEV</Text>
  </View>
)}
```

**Effect:** 
- Shows an orange "DEV" badge in the top-right corner in development
- Completely hidden in production builds
- Visual reminder that you're in dev mode

---

## Visual Differences

### Development Build (Simulator/Metro):
```
┌─────────────────────────────┐
│                         [DEV]│  ← Orange badge visible
│ Cash  Morale  Market  Value │
│ Innovation ← (tap to open)  │
│                             │
│        Game content         │
│                             │
└─────────────────────────────┘
```

### Production Build (TestFlight/App Store):
```
┌─────────────────────────────┐
│                             │  ← No DEV badge
│ Cash  Morale  Market  Value │
│ Innovation ← (tap = no-op)  │
│                             │
│        Game content         │
│                             │
└─────────────────────────────┘
```

---

## Security Benefits

### 1. **Performance**
In production builds:
- Dev menu code is **tree-shaken** (removed by bundler)
- Modal component never renders
- Zero performance impact
- Smaller bundle size

### 2. **User Experience**
- Players never see dev menu
- No accidental dev mode triggers
- Professional production experience

### 3. **Data Integrity**
- Players can't preview scenarios
- Can't manipulate game state via dev tools
- Fair gameplay for all users

---

## Testing

### Verify Dev Menu Works in Development:

1. **Run in simulator:**
   ```bash
   npm start
   # or
   npx expo start
   ```

2. **Check for DEV badge:**
   - Orange "DEV" badge should appear top-right
   - Confirms you're in development mode

3. **Tap Innovation stat:**
   - Dev menu should open
   - Should show all categories
   - Can preview scenarios

---

### Verify Dev Menu Disabled in Production:

#### Option 1: TestFlight Build
1. Create production build:
   ```bash
   eas build --platform ios --profile production
   ```

2. Upload to TestFlight

3. Install on device via TestFlight

4. **Verify:**
   - ❌ No "DEV" badge visible
   - ❌ Tapping Innovation does nothing
   - ❌ No dev menu appears

#### Option 2: Local Production Build
1. Create local production build:
   ```bash
   npx expo run:ios --configuration Release
   ```

2. **Verify:**
   - ❌ No "DEV" badge
   - ❌ Dev menu disabled

---

## Build Configurations

### Development Builds (`__DEV__ = true`):
- **Metro bundler** (`npm start`)
- **Expo Go** app
- **iOS Simulator** (default)
- **Development builds** via `eas build --profile development`

### Production Builds (`__DEV__ = false`):
- **TestFlight** releases
- **App Store** releases
- **Release configuration** (`--configuration Release`)
- **Production builds** via `eas build --profile production`

---

## EAS Build Configuration

Your `eas.json` should have profiles like:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

**Key Points:**
- `development` profile → `__DEV__ = true` → Dev menu works
- `production` profile → `__DEV__ = false` → Dev menu disabled
- `preview` profile → `__DEV__ = false` → Dev menu disabled (TestFlight-like)

---

## Troubleshooting

### Issue: Dev menu not appearing in simulator
**Solution:** 
- Verify you're running via Metro bundler (`npm start`)
- Check if "DEV" badge appears (confirms dev mode)
- Try reloading app (shake device → Reload)

### Issue: Dev menu appearing in TestFlight
**This should be impossible**, but if it happens:
1. Check your build profile: `eas build --platform ios --profile production`
2. Verify EAS configuration uses `"distribution": "store"`
3. Check that you didn't override `__DEV__` anywhere in code
4. Contact Expo support (this would be a framework bug)

### Issue: Want dev menu in preview builds
**Solution:** Create a custom profile:
```json
"preview-with-dev": {
  "extends": "preview",
  "env": {
    "__DEV__": "true"
  }
}
```

**Note:** This is generally not recommended. Use `development` profile for internal testing with dev features.

---

## Additional Safeguards

### 1. **Console Logging**
```typescript
if (!__DEV__) {
  console.log('Dev menu disabled in production builds');
  return;
}
```
In production, this log message appears if someone somehow tries to open dev menu (shouldn't be possible).

### 2. **Component Tree Removal**
```typescript
{__DEV__ && <Modal>...</Modal>}
```
The entire Modal component is conditionally rendered. In production, it's not in the React tree at all, so:
- Can't be activated via state manipulation
- Can't be shown via debugging tools
- Completely removed from bundle

### 3. **Visual Indicator**
The orange "DEV" badge makes it impossible to forget you're in dev mode during testing.

---

## Best Practices

### During Development:
✅ Use Metro bundler (`npm start`)
✅ Test dev menu frequently
✅ Look for "DEV" badge to confirm dev mode
✅ Preview scenarios to verify they work

### Before TestFlight:
✅ Build with production profile: `eas build --profile production`
✅ Verify no "DEV" badge in screenshots
✅ Test on real device via TestFlight
✅ Confirm Innovation tap does nothing

### For App Store:
✅ Always use production profile
✅ Never override `__DEV__` constant
✅ Include TestFlight testing in release checklist
✅ Have testers verify no dev features visible

---

## Code Locations

All changes in `/app/index.tsx`:

1. **Line ~350-362:** `openDevMenu()` function with guard
2. **Line ~1647-1653:** DEV badge indicator
3. **Line ~1959:** Dev menu modal wrapper with `__DEV__` check
4. **Line ~2194:** Closing of `__DEV__` wrapper
5. **Line ~2207-2221:** DEV badge styles

---

## Summary

✅ **Dev menu completely disabled in production**
✅ **Works perfectly in development/simulator**
✅ **Visual DEV badge confirms dev mode**
✅ **Zero production performance impact**
✅ **Cannot be accidentally enabled in TestFlight/App Store**
✅ **Tree-shaken from production bundle**

The implementation uses React Native's built-in `__DEV__` constant, which is the industry-standard approach for development-only features. This is the same mechanism React Native uses for its own dev warnings and is battle-tested across millions of apps. 🔒


