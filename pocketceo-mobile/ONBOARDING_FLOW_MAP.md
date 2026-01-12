# Industry Selection - Decision Flow Map

## Overview
The onboarding uses a branching conversation tree where each decision creates a commitment, and the next scenario uses `followsDecision` to chain based on the player's choice.

---

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ START: onboarding_step1_industry                            │
│ "Are we a tech company or sell physical products?"         │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
    [Tech company]      [Physical products]
        │                   │
        ▼                   ▼
┌───────────────────┐  ┌──────────────────────┐
│ Step 2a           │  │ Step 2b              │
│ Tech Type         │  │ E-commerce Check     │
│ "Software or      │  │ "So we're an         │
│  Media?"          │  │  e-commerce brand?"  │
└────┬──────┬───────┘  └──────┬───────┬───────┘
     │      │                 │       │
  [SW]   [Media]           [Yes]   [No, tech/media]
     │      │                 │       │
     │      │                 │       └──────┐
     │      │                 │              │
     ▼      ▼                 ▼              ▼
┌─────┐  ┌──────┐      ┌──────────┐   ┌──────────┐
│Tech │  │Media │      │E-commerce│   │ RESTART  │
│Conf │  │Conf  │      │Conf      │   │ (back to │
│"We're│  │"We're│      │"We're an │   │  Step 1) │
│a tech│  │a     │      │e-commerce│   └──────────┘
│start-│  │media │      │brand!"   │
│up!"  │  │co!"  │      └────┬─────┘
└──┬───┘  └───┬──┘           │
   │          │              │
   │          │              │
[Yes] [No] [Yes] [No]    [Yes] [No]
   │    │    │    │         │    │
   │    └────┼────┼─────────┼────┴─→ RESTART
   │         │    │         │
   ▼         ▼    ▼         ▼
┌─────┐   ┌─────┐      ┌─────────┐
│Tech │   │Media│      │E-commerce│
│Prod │   │Prod │      │Product   │
│Select   │Select      │Select    │
└──┬──┘   └──┬──┘      └────┬─────┘
   │         │              │
   ├─[Dating App]           ├─[Mushroom Drinks]
   │         │              │
   ├─[Pet Instagram]        ├─[Bee Venom Cream]
   │         │              │
   │         ├─[Fish Docs]  │
   │         │              │
   │         └─[Pet Stream] │
   │                        │
   ▼                        ▼
┌─────────────────────────────┐
│ Final Confirmations         │
│ (6 scenarios - one per      │
│  industry/product combo)    │
│ "We're a [INDUSTRY] making  │
│  [PRODUCT]. Ready to start?"│
└──────────┬──────────────────┘
           │
      [Yes] │ [No]
           │   │
           │   └──→ RESTART
           │
           ▼
    ┌──────────────┐
    │ GAME START   │
    │ (Regular     │
    │  scenarios)  │
    └──────────────┘
```

---

## Key Mechanisms

### 1. Commitments as Breadcrumbs
Each choice creates a commitment that tracks the player's path:

```
Step 1 → Tech:       'onboarding_tech_path'
Step 1 → Physical:   'onboarding_physical_path'

Step 2a → Software:  'onboarding_industry_tech_startup'
Step 2a → Media:     'onboarding_industry_media_company'
Step 2b → Yes:       'onboarding_industry_ecommerce'

Confirmation → Yes:  'onboarding_confirmed_[industry]'

Products:
  'onboarding_product_dating_app_elderly'
  'onboarding_product_instagram_pets'
  'onboarding_product_mushroom_drinks'
  'onboarding_product_bee_venom_cream'
  'onboarding_product_fish_documentaries'
  'onboarding_product_pet_streaming'

Final → Yes:         'onboarding_complete'
```

### 2. Chaining with followsDecision
Each scenario specifies which previous decision it follows:

```typescript
// Example: Step 2a only appears after choosing "Tech" in Step 1
{
  id: 'onboarding_step2a_tech_type',
  triggers: {
    followsDecision: { 
      scenarioId: 'onboarding_step1_industry', 
      choice: 'A' 
    }
  }
}
```

### 3. Completion Detection
When the final confirmation is accepted:
- Commitment: `onboarding_complete` is set
- Game engine detects this in `processDecision()`
- Extracts industry from commitments (e.g., `onboarding_industry_tech_startup`)
- Extracts product from commitments (e.g., `onboarding_product_dating_app_elderly`)
- Sets `gameState.industrySelection = { industry, product }`
- Clears all onboarding commitments except `onboarding_complete`
- Next turn shows regular scenarios filtered by industry

### 4. Restart Mechanism
Any "No, that's not right" option:
- Creates commitment: `onboarding_restart`
- Clears all onboarding-related commitments
- Triggers the restart scenario (which is identical to Step 1)

---

## Scenario Count by Path

### Path to Tech Startup
1. Step 1 (tech choice)
2. Step 2a (software choice)
3. Tech Confirmation (yes)
4. Tech Product Selection (2 options)
5. Final Confirmation (specific to product)
**Total: 5 steps**

### Path to E-commerce
1. Step 1 (physical choice)
2. Step 2b (yes, e-commerce)
3. E-commerce Confirmation (yes)
4. E-commerce Product Selection (2 options)
5. Final Confirmation (specific to product)
**Total: 5 steps**

### Path to Media Company
1. Step 1 (tech choice)
2. Step 2a (media choice)
3. Media Confirmation (yes)
4. Media Product Selection (2 options)
5. Final Confirmation (specific to product)
**Total: 5 steps**

---

## All 17 Scenarios

1. `onboarding_step1_industry` - Initial choice
2. `onboarding_step2a_tech_type` - Tech branch
3. `onboarding_step2b_physical_type` - Physical branch
4. `onboarding_confirm_tech` - Tech confirmation
5. `onboarding_confirm_ecommerce` - E-commerce confirmation
6. `onboarding_confirm_media` - Media confirmation
7. `onboarding_product_tech` - Tech product selection
8. `onboarding_product_ecommerce` - E-commerce product selection
9. `onboarding_product_media` - Media product selection
10-15. `onboarding_final_[industry]_[product]` - 6 final confirmations
16. `onboarding_restart` - Restart scenario

---

## Example Playthrough: Tech Startup → Pet Instagram

```
Turn 0: "Are we tech or physical?"
  → Choose: Tech company
  → Commitment: onboarding_tech_path

Turn 1: "Software or media content?"
  → Choose: Software
  → Commitment: onboarding_industry_tech_startup

Turn 2: "We're a tech startup!"
  → Choose: Yes, that's correct
  → Commitment: onboarding_confirmed_tech_startup

Turn 3: "Is our product..."
  → Choose: Instagram for pet photos only
  → Commitment: onboarding_product_instagram_pets

Turn 4: "We're a tech startup making Instagram for pet photos. Ready?"
  → Choose: Yes, let's go
  → Commitment: onboarding_complete
  → Game sets: industrySelection = { 
      industry: 'tech_startup', 
      product: 'Instagram for pet photos only' 
    }

Turn 5: Regular scenario begins (filtered to tech_startup scenarios)
```

---

## UI Behavior During Onboarding

**Active while onboarding:**
- ✅ Left/right swipe (normal decision making)
- ✅ Card animations
- ✅ Stats display (greyed out at 40% opacity)

**Disabled while onboarding:**
- ❌ Swipe up gesture (no "Think" panel)
- ❌ Discuss/Simulate buttons
- ❌ Timer/urgency countdown
- ❌ Time points cost

**After onboarding completes:**
- All features re-enabled
- Terminology mapping applied to scenario text
- Scenarios filtered by `industryTags`


