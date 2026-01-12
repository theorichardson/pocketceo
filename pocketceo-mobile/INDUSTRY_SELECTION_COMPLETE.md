# Industry Selection Feature - Implementation Complete

## Overview
Successfully implemented a conversational industry selection system where players choose their industry (tech startup, e-commerce, or media company) and product through a branching dialogue flow with an assistant character named Alex.

## Implementation Summary

### Phase 1: Core Type System ✅
**File: `src/engine/types.ts`**
- Added `IndustryType` type: `'tech_startup' | 'ecommerce' | 'media_company'`
- Added `IndustrySelection` interface with `industry` and `product` fields
- Added `industryTags?: IndustryType[]` to `Scenario` interface
- Added `isOnboardingScenario?: boolean` flag to `Scenario` interface
- Added `industrySelection?: IndustrySelection` to `GameState` interface
- Added `'assistant'` to `CharacterRole` type

### Phase 2: Assistant Character ✅
**File: `src/engine/characters.ts`**
- Created Alex (assistant_onboarding) character
- Role: assistant
- Name: "Alex"
- Personality: Helpful but slightly uncertain ("first day jitters")
- Special character that only appears during onboarding (turnHired: -999)

### Phase 3: Onboarding Scenario Tree ✅
**File: `src/engine/onboardingScenarios.ts` (NEW)**
- Created 17 onboarding scenarios (not 8, expanded for all product combinations)
- Step 1: Tech vs Physical Products
- Step 2a: Software vs Media Content (tech path)
- Step 2b: E-commerce confirmation with escape route (physical path)
- 3 Confirmation scenarios (tech, ecommerce, media)
- 3 Product selection scenarios (one per industry)
- 6 Final confirmation scenarios (one per industry/product combination)
- 1 Restart scenario
- All scenarios have `urgency: 99` (no timer pressure)
- All scenarios have `characterId: 'assistant_onboarding'`
- Uses `followsDecision` to chain properly

### Phase 4: Product Definitions ✅
**File: `src/engine/products.ts` (NEW)**
- Defined products for all three industries:
  - **Tech Startup**: Dating app for elderly, Instagram for pet photos
  - **E-commerce**: Mushroom energy drinks, Bee venom foot cream
  - **Media Company**: Fish documentaries, Streaming service for pets
- Helper functions: `getProductById()`, `getProductsForIndustry()`

### Phase 5: Terminology Mapping System ✅
**File: `src/engine/industryMapping.ts` (NEW)**
- Created terminology maps for each industry
- Key term swaps:
  - **Tech**: Standard startup terms (CTO, user, product)
  - **Media**: Creative Director, viewer, content, premiere
  - **E-commerce**: Head of Operations, customer, inventory, shipping
- Function: `applyIndustryTerminology(text, industry)`
- Used to adapt scenario text to industry context

### Phase 6: Scenario Tagging ✅
**File: `src/engine/scenarios.ts`**
- Added `onboardingScenarios` import
- Updated `allScenarios` to include onboarding scenarios (prepended to list)
- Tagged first 3 scenarios with universal `industryTags` as examples
- Note: Most scenarios work universally and don't need explicit tags (treated as universal by game engine)

### Phase 7: Game Engine Updates ✅
**File: `src/engine/gameEngine.ts`**

**`canTrigger()` updates:**
- During onboarding: only show onboarding scenarios
- After onboarding: never show onboarding scenarios
- Industry compatibility check: if scenario has `industryTags`, verify player's industry matches
- Scenarios without `industryTags` are universal (work for all industries)

**`processDecision()` updates:**
- Detects when onboarding is complete (commitment: `onboarding_complete`)
- Extracts industry and product from commitments
- Sets `gameState.industrySelection` when complete
- Handles onboarding restart by clearing all onboarding commitments

**`createInitialGameState()` updates:**
- Initializes with `industrySelection: undefined` (triggers onboarding)

### Phase 8: Persistence Updates ✅
**File: `src/engine/persistence.ts`**
- Incremented `SAVE_VERSION` to 3
- `industrySelection` is automatically serialized (already in GameState)
- Added backwards compatibility: old saves without `industrySelection` will trigger onboarding on next play

### Phase 9: UI Updates ✅
**File: `app/index.tsx`**

**Onboarding Detection:**
- Added `isOnboarding` computed value: `!gameState.industrySelection`
- Added `isOnboardingScenario` check: `currentScenario?.isOnboardingScenario`

**Visual Changes During Onboarding:**
- Stats header: greyed out at 40% opacity
- Swipe up hint: hidden
- Upward swipe gesture: disabled
- Timer/urgency: hidden automatically (urgency: 99 doesn't trigger timer)
- Standard left/right card swipe: works normally

**Terminology Mapping:**
- Applied `applyIndustryTerminology()` to scenario descriptions
- Applied to outcome/result text
- Only applies when `gameState.industrySelection` is set (after onboarding)

**Dev Menu Integration:**
- Filter onboarding scenarios from regular scenario list
- Added `onboarding` category to dev menu
- Added industry selection display in game state section
- All onboarding scenarios browsable in dev menu

## Flow Structure

### Onboarding Conversation Tree
```
Start
  ↓
Step 1: Tech vs Physical Products
  ↓                    ↓
Tech Path          Physical Path
  ↓                    ↓
Software vs Media   E-commerce?
  ↓         ↓          ↓
Tech    Media     E-commerce
Confirm Confirm   Confirm
  ↓         ↓          ↓
Product  Product  Product
Select   Select   Select
  ↓         ↓          ↓
Final    Final    Final
Confirm  Confirm  Confirm
  ↓         ↓          ↓
     GAME START
```

### Restart Mechanism
- Any confirmation step offers "No, that's not right" option
- Selecting this clears all onboarding commitments
- Sets `onboarding_restart` commitment
- Returns to Step 1 with "Sorry about that, let me try again..."

## Technical Notes

### Universal Scenarios
- 90%+ of existing scenarios work across all industries
- Main differentiation comes from terminology mapping, not content filtering
- Future expansion can add industry-specific scenarios by tagging them

### Onboarding vs Regular Game
- Onboarding scenarios have no timer pressure (urgency: 99)
- Onboarding scenarios don't affect stats (all effects: 0)
- Onboarding uses commitments to track progress through the flow
- Once `onboarding_complete` is set, industry selection is finalized

### Backwards Compatibility
- Old saved games (v2) automatically trigger onboarding on load
- Save version bumped to v3 to track industrySelection support

## Files Created
1. `src/engine/onboardingScenarios.ts` - 17 onboarding scenarios
2. `src/engine/products.ts` - Product definitions
3. `src/engine/industryMapping.ts` - Terminology system

## Files Modified
1. `src/engine/types.ts` - Industry types and interfaces
2. `src/engine/characters.ts` - Alex assistant character
3. `src/engine/gameEngine.ts` - Industry filtering and onboarding logic
4. `src/engine/scenarios.ts` - Added onboarding scenarios to pool
5. `src/engine/persistence.ts` - Save version v3
6. `app/index.tsx` - UI updates for onboarding mode

## Testing Checklist
- [ ] Start new game - onboarding flow starts automatically
- [ ] Complete onboarding - each industry path works
- [ ] Verify stats are greyed out during onboarding
- [ ] Verify swipe up is disabled during onboarding
- [ ] Verify restart flow works from any confirmation step
- [ ] Verify terminology mapping applies after onboarding
- [ ] Verify scenarios are filtered by industry after onboarding
- [ ] Verify dev menu shows industry selection
- [ ] Verify dev menu shows all onboarding scenarios
- [ ] Verify saved games persist industry selection
- [ ] Verify old saves trigger onboarding

## Future Enhancements
1. Add more industry-specific scenarios (currently universal)
2. Add product-specific flavor text to existing scenarios
3. Expand terminology mapping with more terms
4. Add industry-specific character names/roles
5. Add industry-specific milestones

## Summary
The industry selection feature is fully implemented and integrated into the game. Players now select their industry and product through a conversational flow before the main game begins, and the game adapts terminology and available scenarios based on their choice.


