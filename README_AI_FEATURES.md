# AI Features - Streaming Concise Briefings ✅

## Overview

All three action buttons now provide **AI-generated, streaming, concise briefings** using the Anthropic Claude API.

## Features

### 1. Learn More (1 time point) 🧠
**What it does:** Provides strategic context for the decision

**Format:**
- **Context** - One sentence on what's really at stake
- **Key Risk** - One sentence on the main danger
- **Core Tradeoff** - One sentence on the fundamental tension

**Example:**
```
**Context**
We're losing critical technical knowledge right when our innovation (65) is our strongest competitive edge.

**Key Risk**
Let them walk and six months of architecture decisions walk with them.

**Core Tradeoff**
Fiscal discipline vs. institutional memory - you can't rebuild tribal knowledge.
```

### 2. Simulate (3 time points) ⚡
**What it does:** Projects 3-turn outcomes for each path

**Format:**
- Path A projection (T0 → T3 with brief events)
- Path B projection (T0 → T3 with brief events)
- Indecision projection (what happens if you delay)
- Final metrics for each path

**Example:**
```
**Match offer**
T0: $400K comp set. Precedent established.
T1: Two other seniors request raises.
T2: Burn rate up 18%.
T3: Talent retained, runway shortened → Cash 35, Innovation 65

**Let them go**
T0: Budget holds. Architect departs.
T1: Three projects blocked on tribal knowledge.
T2: Junior promoted, learning curve steep.
T3: Innovation gaps emerge → Cash 55, Innovation 40

**Indecision**
T1: Architect already interviewing competitors.
T2: Offer expires, relationship sours.
T3: Left bitter, bad-mouths company → Cash 50, Morale 35
```

### 3. Team Input (2 time points) 💬
**What it does:** Consults CFO, CTO, and COO for their takes

**Format:**
- CFO perspective (cash/runway focus) → Stance
- CTO perspective (tech/innovation focus) → Stance
- COO perspective (execution/market focus) → Stance

**Stances:** A (Option A), B (Option B), or Split (torn between both)

**Example:**
```
**CFO** → B: Cash at 50 means we can't afford $400K+ comp bands yet.

**CTO** → A: Lose this architect, we lose 18 months of system design decisions.

**COO** → Split: Need the knowledge but can't let everyone negotiate up.
```

## User Experience

### Streaming in Real-Time
- Text appears **as it's generated** (not all at once)
- Feels immediate and engaging
- Can start reading before generation completes
- Typical response time: 2-4 seconds total

### Ultra-Concise
- **Learn More:** ~50-60 words
- **Simulate:** ~100-120 words
- **Team Input:** ~40-50 words

Compare to typical business memo: 300-500 words

### Loading States
All buttons show:
- Disabled state while loading
- "Loading..." text
- Animated spinner in the content area
- Smooth transition to streamed content

## Technical Details

### Backend
- Server: Express on port 3001
- API: Anthropic Claude Sonnet 4
- Max tokens: 800 per request
- Stream format: Server-Sent Events (SSE)
- Endpoint: `POST /api/deliberate`

### Frontend
- Fetch API with ReadableStream
- Real-time text accumulation
- Markdown-formatted display
- Responsive loading states

### Costs
- Learn More: ~200-300 tokens (~$0.001)
- Simulate: ~300-500 tokens (~$0.002)
- Team Input: ~200-300 tokens (~$0.001)

Approximate cost per game: **$0.01 - 0.03** (10-30 decisions with AI assists)

## Gameplay Integration

### Time Point System
- Learn More: 1pt (quick insight)
- Simulate: 3pt (expensive but thorough)
- Team Input: 2pt (middle ground)

Starting time points: **3**

### Strategic Use
- **Under pressure?** Use Learn More for quick context
- **Critical decision?** Burn all 3 points on Simulate
- **Team divided?** Use Team Input to see perspectives
- **Out of time?** Make the call without AI help

### Competitor Countdown
Each scenario has urgency (0-4 turns). Deliberate too long and:
- Competitors act first
- Market window closes
- Team morale suffers

AI buttons cost time but give information - classic risk/reward tradeoff!

## Example Session Flow

1. **Scenario appears:** "Key Engineer Gets Google Offer"
2. **Click "Learn More"** (1pt spent, 2pt remaining)
   - Context streams in: "Retention vs. precedent..."
   - Read while it generates
3. **Click "Team Input"** (2pt spent, 0pt remaining)
   - CFO: "Can't afford comp inflation"
   - CTO: "Critical knowledge at risk"
   - COO: "Set bad precedent"
4. **Make decision:** Choose Option A (Match offer)
5. **Outcome:** Engineer stays, but now everyone wants raises
6. **Next scenario appears** with 3 fresh time points

## Prompt Examples

### Learn More Prompt Structure
```
Brief strategic analysis for CEO. Keep it concise - like a 30-second briefing.

SCENARIO: [title and description]
COMPANY STATE: Cash X, Morale Y, Market Z...

Provide a crisp 3-part briefing:
**Context** (1 sentence) - What's really at stake
**Key Risk** (1 sentence) - Main danger to watch for  
**Core Tradeoff** (1 sentence) - Fundamental tension

Keep it punchy. No fluff.
```

### Simulate Prompt Structure
```
Brief 3-turn projection for CEO. Format as a quick briefing.

Format as 3 crisp sections:
**[Option A]**
T0-T3: [outcomes]

**[Option B]**
T0-T3: [outcomes]

**Indecision**
T1-T3: [degradation]

Keep each line under 8 words. Show how paths diverge.
```

### Team Input Prompt Structure
```
Quick team huddle. 3 advisors, 1 sentence each. They often disagree.

Format exactly like this:
**CFO** → [A/B/Split]: [One sentence about cash/ROI]
**CTO** → [A/B/Split]: [One sentence about tech/innovation]
**COO** → [A/B/Split]: [One sentence about execution/market]

Make them disagree when priorities conflict.
```

## Benefits

### For Players
- ✅ Get strategic insights without breaking flow
- ✅ See AI "thinking" in real-time (streaming)
- ✅ Quick to read (concise briefings)
- ✅ Multiple perspectives (Learn/Simulate/Team)
- ✅ Time pressure creates interesting tradeoffs

### For Gameplay
- ✅ Adds strategic depth without complexity
- ✅ Makes AI feel like a tool, not an oracle
- ✅ Time cost creates meaningful decisions
- ✅ Different buttons for different situations
- ✅ Scales with game state (references your metrics)

### For Development
- ✅ Easy to maintain (simple prompts)
- ✅ Low cost per request (~$0.001-0.002)
- ✅ Streaming feels premium
- ✅ Consistent patterns across all three
- ✅ Graceful fallbacks on errors

## Future Enhancements (Optional)

- [ ] Cache recent AI responses (reduce API calls)
- [ ] Add "Regenerate" button for alternative takes
- [ ] Show token usage / cost tracking
- [ ] Save AI insights to decision history
- [ ] Add "AI Advisor" character with personality
- [ ] Adaptive prompts based on player style
- [ ] Difficulty modes (verbose vs. terse AI)

---

**Status:** ✅ Fully Implemented & Tested
**Last Updated:** January 6, 2026



