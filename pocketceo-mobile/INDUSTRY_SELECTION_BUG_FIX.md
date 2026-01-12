# Industry Selection Card Visibility Bug Fix

## Issue Description
During the onboarding flow for industry selection, when a player made a choice (e.g., selecting "Tech company"), the next card wouldn't appear visually. However, when dragging in the middle of the screen, the card would suddenly become visible.

## Root Cause
The bug was caused by missing animation state resets when transitioning between onboarding cards. Specifically:

1. **Card Opacity Not Reset**: When a card exited via swipe, `cardOpacity` remained at value `1`. The next card tried to fade in from current value to `1` (essentially 1 → 1), resulting in no visible animation.

2. **Card Position Not Reset**: The `translateX`, `translateY`, and `rotation` values were not reset to 0 when loading the next onboarding card. This meant the new card content appeared at the old card's position (off-screen or rotated).

3. **Inconsistent with Regular Game Flow**: The regular game flow (post-onboarding) properly reset these values, but the three onboarding-specific paths did not.

## Technical Details

### Affected Code Paths
Three paths in `selectNewScenario()` function were missing proper resets:

1. **followsDecision path** (line ~474-507): When next card follows a decision
2. **Commitment-based path** (line ~520-553): When card requires specific commitments  
3. **Fallback path** (line ~557-585): Error fallback to first scenario

### The Fix
Added proper animation state resets before fading in new cards:

```typescript
// Reset card position and opacity for new card
cardOpacity.value = 0;
translateX.value = 0;
translateY.value = 0;
rotation.value = 0;

// Fade in card slightly delayed
cardOpacity.value = withDelay(300, withTiming(1, {
  duration: 400,
  easing: Easing.out(Easing.cubic),
}));
```

This ensures:
- Card starts at opacity 0 and fades to 1 (visible animation)
- Card position is centered (0, 0) with no rotation
- Consistent behavior with the rest of the game

## Why Dragging Made It Visible
When the user dragged on screen, the gesture handler would update `translateX` and `translateY`, which inadvertently "moved" the invisible card back into view. This was a symptom of the card being positioned off-screen with full opacity, rather than being centered with zero opacity.

## Testing
To verify the fix:
1. Start a new game
2. Select any option on the first industry selection card (e.g., "Tech company")
3. The next card should smoothly fade in at the center
4. Continue through the entire onboarding flow
5. All cards should transition smoothly without needing to drag to reveal them

## Files Modified
- `pocketceo-mobile/app/index.tsx`: Added animation state resets to three onboarding card transition paths

## Related Documentation
- See `ONBOARDING_FLOW_MAP.md` for complete onboarding flow structure
- Regular game flow already had proper resets (line ~612-618) which served as the reference implementation


