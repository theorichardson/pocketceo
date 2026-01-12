# Industry Selection Resume Bug Fix

## Issue
When the app went to sleep during the industry selection (onboarding) flow, clicking "Continue" would not properly restore the player to where they left off in the onboarding sequence.

## Root Cause
The `handleContinueGame` function was calling `selectNextScenario(updatedState, allScenarios)` which always selected from the regular game scenarios, ignoring the onboarding flow entirely. This caused the app to skip onboarding and jump into the regular game, or fail to select an appropriate scenario.

The onboarding scenarios form a decision chain where each choice leads deterministically to the next scenario. This chain is tracked via:
- `triggers.followsDecision` - links scenarios based on previous choices
- `triggers.requiresCommitments` / `requiresAbsentCommitments` - alternative triggers based on state
- Game state `industrySelection` - undefined during onboarding, set upon completion

## Solution
Modified `handleContinueGame` to check if `industrySelection` is undefined (indicating onboarding is in progress). When in onboarding mode:

1. **Check last decision**: Find the next onboarding scenario that follows the last decision made
2. **Check commitments**: If no follow-up scenario exists, look for commitment-based triggers
3. **Fallback**: Start from the first onboarding scenario if no match is found

This mirrors the logic already present in `selectNewScenario` for handling onboarding scenarios after each decision.

## Changes Made
- **File**: `pocketceo-mobile/app/index.tsx`
- **Function**: `handleContinueGame` (lines ~870-940)

### Before
```typescript
const handleContinueGame = useCallback(() => {
  setShowStartupDialog(false);
  
  const updatedState = {
    ...gameState,
    sessionCount: gameState.sessionCount + 1,
    lastPlayedAt: Date.now(),
  };
  setGameState(updatedState);
  
  // Continue - select next scenario
  const scenario = selectNextScenario(updatedState, allScenarios);
  setCurrentScenario(scenario);
  setCompetitorCountdown(scenario.urgency);
  
  saveGameState(updatedState);
}, [gameState]);
```

### After
```typescript
const handleContinueGame = useCallback(() => {
  setShowStartupDialog(false);
  
  const updatedState = {
    ...gameState,
    sessionCount: gameState.sessionCount + 1,
    lastPlayedAt: Date.now(),
  };
  setGameState(updatedState);
  
  // Check if we're in onboarding (industry selection not yet complete)
  if (!updatedState.industrySelection) {
    // During onboarding, restore the correct onboarding scenario
    const lastDecision = updatedState.decisionHistory[updatedState.decisionHistory.length - 1];
    
    if (lastDecision) {
      // Find next scenario that follows the last decision
      const nextScenario = onboardingScenarios.find(s => 
        s.triggers.followsDecision?.scenarioId === lastDecision.scenarioId &&
        s.triggers.followsDecision?.choice === lastDecision.choice
      );
      
      if (nextScenario) {
        setCurrentScenario(nextScenario);
        setCompetitorCountdown(nextScenario.urgency);
        saveGameState(updatedState);
        return;
      }
    }
    
    // If no followsDecision match, check for commitment-based triggers
    const commitmentBasedScenario = onboardingScenarios.find(s => {
      const hasRequiredCommitments = s.triggers.requiresCommitments 
        ? s.triggers.requiresCommitments.every(c => updatedState.hidden.commitments.has(c))
        : true;
      
      const hasAbsentCommitments = s.triggers.requiresAbsentCommitments
        ? s.triggers.requiresAbsentCommitments.every(c => !updatedState.hidden.commitments.has(c))
        : true;
      
      return hasRequiredCommitments && hasAbsentCommitments;
    });
    
    if (commitmentBasedScenario) {
      setCurrentScenario(commitmentBasedScenario);
      setCompetitorCountdown(commitmentBasedScenario.urgency);
      saveGameState(updatedState);
      return;
    }
    
    // Fallback: start from the beginning of onboarding
    const firstScenario = onboardingScenarios[0];
    setCurrentScenario(firstScenario);
    setCompetitorCountdown(firstScenario.urgency);
    saveGameState(updatedState);
    return;
  }
  
  // Post-onboarding: select next regular scenario
  const scenario = selectNextScenario(updatedState, allScenarios);
  setCurrentScenario(scenario);
  setCompetitorCountdown(scenario.urgency);
  
  saveGameState(updatedState);
}, [gameState]);
```

## Testing
To verify this fix:

1. Start a new game
2. Progress through 2-3 onboarding scenarios
3. Force close the app or put it in background for a few minutes
4. Reopen the app and tap "Continue"
5. Verify you're returned to the correct next step in the onboarding flow
6. Complete onboarding
7. Repeat steps 3-4 to ensure post-onboarding resume still works correctly

## Related Files
- `/pocketceo-mobile/src/engine/onboardingScenarios.ts` - Defines the onboarding scenario chain
- `/pocketceo-mobile/src/engine/persistence.ts` - Handles game state save/load
- `/pocketceo-mobile/app/index.tsx` - Main game screen with state management

