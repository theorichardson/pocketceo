# Save/Resume Feature Audit Report

**Date:** January 12, 2026  
**Issue:** Scenario changes when resuming from saved game

---

## Problem Summary

When the app times out or is closed mid-scenario and the player hits "Resume", they see a **different scenario** than what was on screen before. This creates a jarring and inconsistent experience.

---

## Root Cause Analysis

### The Bug

The current save system has a critical oversight:

1. **What IS saved:** The game saves the complete `GameState` which includes:
   - All pillar values (cash, valuation, morale, market, innovation)
   - Turn number and time points
   - Decision history and scenario history
   - Commitments, momentum, narrative context
   - Characters and their relationships
   - Pending consequences and event cards

2. **What is NOT saved:** 
   - **The currently displayed scenario ID** (`currentScenario` in the React state)
   - The current crisis timer state
   - The "think/discuss/simulate" panel content

### The Flow That Causes The Bug

#### Normal Decision Flow:
```
1. Player sees Scenario A
2. Player makes decision
3. processDecision() updates gameState (turn++, adds to history)
4. saveGameState(newState) saves to AsyncStorage [TURN N+1, no current scenario]
5. selectNewScenario() picks Scenario B
6. Scenario B is shown (but only stored in React state, not persisted)
```

#### Resume Flow:
```
1. loadGameState() loads from AsyncStorage [TURN N+1, no current scenario info]
2. handleContinueGame() is called
3. Line 935: selectNextScenario(updatedState, allScenarios) 
   → Picks a NEW random scenario based on current game state
4. Player sees Scenario C (not Scenario B that was on screen!)
```

### Code Evidence

**File:** `/Users/theorichardson/pocketceo/pocketceo-mobile/app/index.tsx`

**Line 731** - After processing decision:
```typescript
saveGameState(newState); // Saves state but NOT the next scenario
```

**Line 935** - On resume:
```typescript
const scenario = selectNextScenario(updatedState, allScenarios);
// This picks a NEW scenario, not the one that was displayed
```

**File:** `/Users/theorichardson/pocketceo/pocketceo-mobile/src/engine/types.ts`

The `GameState` type does not include:
- `currentScenarioId?: string`
- `currentScenarioTimestamp?: number`

---

## Impact Assessment

### Severity: HIGH

This bug affects:
1. **Narrative continuity**: Players lose context mid-decision
2. **Strategic planning**: Players can't deliberate and return later
3. **Crisis scenarios**: Timed decisions become impossible to complete if interrupted
4. **User trust**: Feels like the game is "cheating" or broken

### When It Occurs

- App timeout during deliberation
- Manual app close/background
- Device sleep/interruption
- Hot reload during development
- Any navigation away from game screen

---

## Technical Details

### Current Save Points

The game currently calls `saveGameState()` in these locations:

1. **Line 463** - Legendary CEO victory
2. **Line 731** - After processing any decision
3. **Line 815** - After competitor timeout penalty
4. **Line 822** - After game over from timeout
5. **Line 871** - After resetting game
6. **Line 901, 922, 930** - In handleContinueGame (onboarding)
7. **Line 940** - In handleContinueGame (post-onboarding)

### The Missing Piece

None of these save calls include information about:
- What scenario is currently displayed
- When the scenario was first shown
- Crisis timer state (for time-limited scenarios)

---

## Proposed Solution

### 1. Extend GameState Type

Add to `GameState`:
```typescript
currentScenarioId?: string;      // ID of scenario currently shown
currentScenarioShownAt?: number; // Timestamp when scenario was first displayed
```

### 2. Update Persistence Layer

Modify `serializeGameState` and `deserializeGameState` to handle new fields.

### 3. Update Scenario Selection

Modify `selectNewScenario` to:
- Set `currentScenarioId` in state before saving
- On resume, check if `currentScenarioId` exists
- If yes, restore that scenario
- If no, select new scenario (backward compatibility)

### 4. Update All Save Calls

Ensure every `saveGameState()` call includes the current scenario info.

### 5. Handle Edge Cases

- Scenario no longer valid (e.g., triggers changed)
- Corrupted scenario ID
- Crisis timer restoration
- Onboarding chain restoration

---

## Alternative Solutions Considered

### Option A: Don't save mid-scenario
- PRO: Simpler implementation
- CON: Bad UX, players lose progress frequently

### Option B: Save entire scenario object
- PRO: Complete restoration
- CON: Large save size, version compatibility issues

### Option C: Save scenario ID only (RECOMMENDED)
- PRO: Small size, can validate on restore
- CON: Need to handle missing scenarios gracefully

---

## Testing Checklist

After implementing fix:

- [ ] Resume shows same scenario as before timeout
- [ ] Crisis timer resumes correctly
- [ ] Onboarding chain remains intact
- [ ] Post-onboarding scenarios restore properly
- [ ] Character scenarios restore with relationship state
- [ ] Pending consequences aren't lost
- [ ] Invalid scenario IDs fail gracefully
- [ ] Old saves without currentScenarioId work (backward compatibility)
- [ ] Multiple rapid saves don't corrupt state
- [ ] Dev menu scenario forcing works with saves

---

## Additional Observations

### Related Issues Found

1. **Crisis Timer State**: The crisis timer (`isCrisisActive`, `crisisTimeLimit`) is also not persisted, so timed decisions can't be resumed properly.

2. **AI Panel Content**: "Think", "Discuss", and "Simulate" panel content is lost on resume. This is probably acceptable (regenerating is fine) but worth noting.

3. **Competitor Countdown**: The countdown timer is also not saved, though this is less critical since it's just visual.

### Code Quality Notes

The existing save/load system is well-structured:
- ✅ Proper serialization of Sets and Maps
- ✅ Version checking for save compatibility
- ✅ Error handling and fallbacks
- ✅ Clear separation of concerns
- ❌ Missing current UI state persistence

---

## Recommendations

### Immediate Actions

1. **Fix the core bug**: Add `currentScenarioId` to saves
2. **Add crisis timer persistence**: Save `isCrisisActive` and time remaining
3. **Test thoroughly**: Especially onboarding and character scenarios

### Future Improvements

1. **Save validation**: Verify scenario still meets trigger conditions on restore
2. **Save debugging**: Add dev menu option to inspect save contents
3. **Auto-save indicator**: Show when game is saving
4. **Cloud saves**: Consider backup to prevent data loss

### Development Process

1. **Hot reload safety**: During development, hot reload causes this issue frequently. Consider adding a "last scenario ID" debug display.

2. **Testing workflow**: Add a "force timeout" button in dev menu to test resume flow quickly.

---

## Conclusion

The save/resume bug is caused by **incomplete state persistence**. The game saves decision history but not current UI state. The fix is straightforward: add `currentScenarioId` to `GameState` and update the resume logic to restore it.

**Estimated fix time:** 30-45 minutes  
**Risk level:** Low (well-isolated change)  
**Priority:** High (affects core gameplay UX)

