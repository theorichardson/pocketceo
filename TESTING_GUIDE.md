# Character System - Quick Visual Reference

## Character Bar Location

```
┌─────────────────────────────────────────────┐
│  CEO                        Quarter 5    ⏱ 3 │
├─────────────────────────────────────────────┤
│  💵    📈    👥    🎯    💡                  │
│ Cash  Value Morale Market Ideas             │
├─────────────────────────────────────────────┤
│                                             │
│  😊      😐      😕                         │
│  ████    ███▓    ██▒▒                       │
│  Alex    Sarah   Marcus                     │
│   Co     CTO     CFO                        │
│                                             │
└─────────────────────────────────────────────┘
```

## Emotion Progression Examples

### Positive Relationship Journey
```
😐 (0)  →  🙂 (+10)  →  😊 (+20)
Neutral     Content      Happy

"Start"     "They appreciate    "Strong ally,
            your decision"       loyal supporter"
```

### Negative Relationship Journey
```
😐 (0)  →  😕 (-10)  →  😠 (-20)  →  😡 (-35)
Neutral     Frustrated    Angry       Betrayed

"Start"     "Disappointed"  "Very upset"   "Considering
                                            leaving"
```

## Character Traits Impact

### Sarah Chen (CTO) - High Ethics
```
┌─────────────────────────────────────────┐
│ "Security Warning" Scenario             │
├─────────────────────────────────────────┤
│ A: Fix it now     →  Sarah 😊 (+20)    │
│    (Respects your commitment)           │
│                                         │
│ B: Ship first     →  Sarah 😠 (-25)    │
│    (Furious about ignored expertise)    │
│    Triggers: "Data Breach" in 4 turns   │
└─────────────────────────────────────────┘
```

### Alex Rivera (Co-founder) - High Loyalty
```
┌─────────────────────────────────────────┐
│ "Co-founder Equity" Scenario            │
├─────────────────────────────────────────┤
│ A: Adjust split   →  Alex 😊 (+15)     │
│    (Appreciates being heard)            │
│                                         │
│ B: Keep current   →  Alex 😕 (-10)     │
│    (Feels undervalued)                  │
│    Triggers: "Growing Distance" in 3    │
└─────────────────────────────────────────┘
```

### Marcus Thompson (CFO) - High Ambition
```
┌─────────────────────────────────────────┐
│ "Burn Rate Concerns" Scenario           │
│ (Triggered when cash < 60)              │
├─────────────────────────────────────────┤
│ A: Make cuts      →  Marcus 😊 (+15)   │
│    (Financial discipline)               │
│                                         │
│ B: Keep spending  →  Marcus 😕 (-12)   │
│    (Worries about recklessness)         │
└─────────────────────────────────────────┘
```

## Follow-up Chain Example

### The Security Disaster Chain
```
Turn 6:  Sarah's "Security Warning"
         ↓ (You choose: Ship first)
         Sarah: 😐 → 😠 (-25)
         
Turn 10: Sarah's "Data Breach" (triggered)
         ↓ (You choose: Deflect blame)
         Sarah: 😠 → 😡 (-30 more)
         
Result:  Sarah at -55 relationship
         Emotion: BETRAYED 😡
         Risk: 40% chance of departure
```

## Real Gameplay Flow

```
Turn 1-4:   No character scenarios yet
            Characters at neutral 😐

Turn 5:     "Co-founder Equity" appears
            ┌─ Adjust split: Alex 😊
            └─ Keep current: Alex 😕
               └─→ Triggers "Growing Distance"

Turn 6-8:   Regular scenarios

Turn 8:     "Growing Distance" appears
            ┌─ Rebuild trust: Alex 😊 (+20)
            │  Relationship repaired!
            │
            └─ Give space: Alex 😠 (-15)
               Could lead to resignation

Turn 10+:   Continue building/damaging
            relationships through choices
```

## Testing Quick Start

1. **Start game** - See 3 neutral faces below stats
2. **Make 5-8 decisions** - Regular scenarios
3. **Character scenario appears** - Look for character names in title
4. **Choose an option** - Watch the face change!
5. **Check console** - See relationship change logged
6. **Wait for follow-up** - Some choices trigger more scenarios

## What You Should See

✅ **3 circular avatars** with emoji faces  
✅ **Fill bars** that show relationship (higher = better)  
✅ **Colors** that match emotion (green = happy, red = angry)  
✅ **Name + role** under each character  
✅ **Smooth transitions** when relationships change  

## Common Test Patterns

### Pattern 1: Ignore Warnings
```
Scenario: Sarah's Security Warning
Action: Choose "Ship first" (B)
Result: Sarah 😠 angry (-25)
Wait: 4 turns
Scenario: Data Breach (automatic)
Action: Choose "Deflect" (B)
Result: Sarah 😡 betrayed (-55 total)
```

### Pattern 2: Relationship Repair
```
Scenario: Alex's Equity Concern
Action: Choose "Keep current" (B)
Result: Alex 😕 frustrated (-10)
Wait: 3 turns
Scenario: Growing Distance (automatic)
Action: Choose "Rebuild trust" (A)
Result: Alex 😊 happy (+10 net)
```

### Pattern 3: Building Trust
```
Scenario: Any character scenario
Action: Choose option aligned with their traits
Result: Positive emotion change
Effect: More stable company, better morale
```

---

Game is running at: **http://localhost:5173/**

Open it now and start testing! 🎮


