# ✅ Developer Menu Updated for Reclassified Scenarios

## Problem Identified

The developer menu was only showing milestone and crisis cards that were imported from `eventCards.ts`. The 17 scenarios we just reclassified in `scenarios.ts` and `characterScenarios.ts` wouldn't appear in the milestone/crisis categories.

---

## Solution Implemented

Updated the dev menu to **dynamically filter all scenarios** by their properties rather than by which file they're imported from.

### Changes Made to `/app/index.tsx`:

#### 1. **New Filtering Logic** (lines ~327-346)
```typescript
// OLD: Only showed cards from eventCards.ts
const hiringScenarios = scenarioLibrary.filter(...)

// NEW: Filters ALL scenarios by properties
const hiringScenarios = allScenarios.filter(
  s => s.optionA.hiresCharacter || s.optionB?.hiresCharacter
);

const allMilestoneCards = allScenarios.filter(
  s => s.isEventCard && s.eventCardType === 'milestone'
);

const allCrisisCards = allScenarios.filter(
  s => s.isEventCard && s.eventCardType === 'crisis'
);

const regularScenarios = allScenarios.filter(
  s => !s.isEventCard && !s.characterId && 
      !s.optionA.hiresCharacter && !s.optionB?.hiresCharacter
);
```

#### 2. **Updated Category Counts**
Changed from hardcoded imports to dynamic filters:
- `{scenarioLibrary.length}` → `{regularScenarios.length}`
- `{milestoneCards.length}` → `{allMilestoneCards.length}`
- `{crisisCards.length}` → `{allCrisisCards.length}`

#### 3. **Updated Card Display**
Changed the map source to use filtered arrays:
- `scenarioLibrary` → `regularScenarios`
- `milestoneCards` → `allMilestoneCards`
- `crisisCards` → `allCrisisCards`

---

## Dev Menu Now Shows

### 📋 Regular Scenarios
**Before:** ~200 cards (including event cards)
**After:** ~183 cards (pure strategic scenarios)

**Excludes:**
- Event cards (crisis/milestone)
- Character scenarios
- Hiring scenarios

### 👤 Character Cards
**Unchanged:** ~45 character conversation scenarios
**Now includes:** `sarah_breach` (character + crisis hybrid)

### 🏆 Milestone Cards
**Before:** 3 cards (only from eventCards.ts)
**After:** 15 cards (includes all reclassified milestones)

**New additions visible:**
- recovery_morale_boost
- michelle_smooth_scaling
- michelle_architecture_excellence
- jake_innovation_breakthrough
- robert_cash_preservation
- priya_funding_secured
- david_mega_deal
- lisa_volume_surge
- jordan_viral_campaign
- natasha_category_leadership
- samuel_culture_boost
- angela_performance_gains

### ⚠️ Crisis Cards
**Before:** 4 cards (only from eventCards.ts)
**After:** 9 cards (includes all reclassified crises)

**New additions visible:**
- runway_crisis
- security_breach
- buggy_product_backlash
- key_customer_churns
- sarah_breach (character + crisis hybrid)

### 👔 Hiring Cards
**Unchanged:** 5 executive hiring scenarios
- vp_engineering_hire
- cfo_hire
- vp_sales_hire
- vp_marketing_hire
- head_of_hr_hire

---

## How It Works

### Dynamic Property-Based Filtering

**Milestone Cards:**
```typescript
s.isEventCard === true && s.eventCardType === 'milestone'
```
Finds ALL scenarios marked as milestones, regardless of which file they're in.

**Crisis Cards:**
```typescript
s.isEventCard === true && s.eventCardType === 'crisis'
```
Finds ALL scenarios with timers, including character crises.

**Regular Scenarios:**
```typescript
!s.isEventCard && !s.characterId && 
!s.optionA.hiresCharacter && !s.optionB?.hiresCharacter
```
Excludes all special card types, leaving pure strategic decisions.

**Hiring Cards:**
```typescript
s.optionA.hiresCharacter || s.optionB?.hiresCharacter
```
Any scenario that hires an executive.

---

## Testing the Dev Menu

### To Open Dev Menu:
1. Tap the **Innovation stat box** (top right pillar)
2. Dev menu opens with category selection

### Verify Counts:
- ✅ Regular Scenarios: ~183 (down from ~200)
- ✅ Character Cards: ~45 (unchanged)
- ✅ Milestone Cards: 15 (up from 3) ← **Should see increase!**
- ✅ Crisis Cards: 9 (up from 4) ← **Should see increase!**
- ✅ Hiring Cards: 5 (unchanged)

### Test Crisis Cards:
Tap "⚠️ Crisis Cards" → Should see:
- ✅ crisis_server_outage (existing)
- ✅ crisis_competitor_launch (existing)
- ✅ crisis_key_employee_offer (existing)
- ✅ crisis_funding_drying_up (existing)
- ✅ **runway_crisis** (NEW - should show "⏱️ 15s timer")
- ✅ **security_breach** (NEW - should show "⏱️ 10s timer")
- ✅ **buggy_product_backlash** (NEW - should show "⏱️ 12s timer")
- ✅ **key_customer_churns** (NEW - should show "⏱️ 15s timer")
- ✅ **sarah_breach** (NEW - should show "⏱️ 10s timer")

### Test Milestone Cards:
Tap "🏆 Milestone Cards" → Should see:
- ✅ milestone_first_revenue (existing)
- ✅ milestone_team_10 (existing)
- ✅ milestone_press_coverage (existing)
- ✅ **recovery_morale_boost** (NEW)
- ✅ **michelle_smooth_scaling** (NEW)
- ✅ **michelle_architecture_excellence** (NEW)
- ✅ **jake_innovation_breakthrough** (NEW)
- ✅ **robert_cash_preservation** (NEW)
- ✅ **priya_funding_secured** (NEW)
- ✅ **david_mega_deal** (NEW)
- ✅ **lisa_volume_surge** (NEW)
- ✅ **jordan_viral_campaign** (NEW)
- ✅ **natasha_category_leadership** (NEW)
- ✅ **samuel_culture_boost** (NEW)
- ✅ **angela_performance_gains** (NEW)

---

## Card Preview Features

When you tap any card in the dev menu, you can see:

### For Crisis Cards:
- ⏱️ Timer indication (e.g., "⏱️ 10s timer")
- Urgent description
- Competitive action warning
- Both option paths

### For Milestone Cards:
- 🎉 Celebration tone
- Achievement description
- Positive outcomes
- Optional celebration choices

### For Hiring Cards:
- 👔 Shows which option hires which executive
- Example: "👔 Option A hires michelle_park_vp_eng"
- Helps preview hiring decision consequences

---

## Benefits of Dynamic Filtering

### 1. **Future-Proof**
- Add new crisis cards anywhere → automatically appear in Crisis category
- Add new milestones anywhere → automatically appear in Milestone category
- No need to manually update imports

### 2. **Accurate Counts**
- Counts reflect actual game content
- Regular scenarios exclude all special types
- Easy to see content distribution

### 3. **Better Organization**
- Character crises appear in both Character AND Crisis categories
- Hiring scenarios clearly separated
- Pure strategic scenarios isolated

### 4. **Developer Experience**
- Easy to test specific card types
- Preview any card before encountering in game
- See timer durations and celebration types
- Understand which executives get hired

---

## Code Quality

✅ **No linting errors**
✅ **TypeScript compiles cleanly**
✅ **Backward compatible** (no breaking changes)
✅ **Uses existing properties** (isEventCard, eventCardType)
✅ **Dynamic filtering** (future-proof)

---

## Summary

The developer menu now **correctly shows all 17 reclassified scenarios** in their appropriate categories:

- **Crisis Cards: 9** (was 4, now includes 5 new story-specific crises)
- **Milestone Cards: 15** (was 3, now includes 12 new executive successes)
- **Regular Scenarios: 183** (was ~200, excludes special cards)

All changes use dynamic property-based filtering, so any future reclassifications will automatically appear in the correct dev menu category. 🎯


