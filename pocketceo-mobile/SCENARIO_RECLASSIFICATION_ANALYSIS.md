# Scenario Reclassification Analysis

## Criteria for Each Category

### Crisis Cards (Timer-Based)
**Requirements:**
- Urgency: 1 (most urgent)
- Time-sensitive decision with immediate consequences
- Competitive/external pressure that can't wait
- Clear "bad outcome" if delayed
- Should make player's heart race

### Milestone Cards (Celebration)
**Requirements:**
- Positive achievement worth celebrating
- Marks significant progress
- One option (acknowledge) or two celebration choices
- Should feel like a win
- Creates positive momentum

### Hiring Cards
**Requirements:**
- Literally hiring an executive
- Uses `hiresCharacter` property
- Two candidates to choose between (or hire vs don't hire)
- Shapes team composition
- Already properly tagged in codebase

---

## Current Crisis Cards ✅ (Already Correct)
All in `eventCards.ts`:
1. `crisis_server_outage` - 10 second timer
2. `crisis_competitor_launch` - 10 second timer
3. `crisis_key_employee_offer` - 10 second timer
4. `crisis_funding_drying_up` - 10 second timer

---

## Current Hiring Cards ✅ (Already Correct)
All in `scenarios.ts` with `hiresCharacter` property:
1. `vp_engineering_hire` - Michelle vs Jake
2. `cfo_hire` - Robert vs Priya
3. `vp_sales_hire` - David vs Lisa
4. `vp_marketing_hire` - Jordan vs Natasha
5. `head_of_hr_hire` - Samuel vs Angela

---

## Current Milestone Cards ✅ (Already Correct)
All in `eventCards.ts`:
1. `milestone_first_revenue` - First sale celebration
2. `milestone_team_10` - Hit 10 employees
3. `milestone_press_coverage` - TechCrunch feature

---

## ⚠️ SCENARIOS THAT SHOULD BE CRISIS CARDS

### 1. `runway_crisis` ✅ **SHOULD BE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- 3 months runway left = URGENT
- "Bankruptcy looming" competitor action
- Time-sensitive: Every day counts
- Clear disaster if delayed

**Recommendation:** Convert to crisis card with 15 second timer

---

### 2. `security_breach` ✅ **SHOULD BE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- Potential data breach = URGENT
- "Customer trust at stake"
- Every minute matters for disclosure
- Competitive pressure to act fast

**Recommendation:** Convert to crisis card with 10 second timer

---

### 3. `board_conflict` ⚠️ **MAYBE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- "Board exploring CEO replacements" = URGENT
- Threaten to replace you = time pressure
- Need immediate response

**Why Not:** Board politics can involve deliberation
**Recommendation:** Keep as normal urgency:1, but consider crisis variant

---

### 4. `buggy_product_backlash` ✅ **SHOULD BE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- "Negative reviews trending" = URGENT
- Social media moves FAST
- Every hour customers see bad reviews
- Needs immediate response

**Recommendation:** Convert to crisis card with 12 second timer

---

### 5. `mass_attrition` ⚠️ **MAYBE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- "Key team members resign" = time-sensitive
- Need to counter-offer before they accept elsewhere
- Knowledge walking out the door

**Why Not:** Resignation conversations can be thoughtful
**Recommendation:** Keep as urgency:1, but it's borderline

---

### 6. `key_customer_churns` ✅ **SHOULD BE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- 25% of revenue leaving = URGENT
- "Revenue hit imminent"
- Small window to save the relationship
- Competitors circling

**Recommendation:** Convert to crisis card with 15 second timer

---

### 7. `whistleblower_complaint` ⚠️ **MAYBE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- "PR crisis brewing"
- Media asking for comment = time pressure
- Team watching closely

**Why Not:** Investigations require careful thought
**Recommendation:** Keep as urgency:1 (too sensitive for timer)

---

### 8. `executive_misconduct` ⚠️ **MAYBE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- "VP accused of inappropriate behavior"
- Multiple complaints = immediate action needed
- Team watching how you respond

**Why Not:** HR issues require due process
**Recommendation:** Keep as urgency:1 (too serious for timer pressure)

---

### 9. `key_customer_bankruptcy` ⚠️ **MAYBE CRISIS**
**Current:** Normal scenario, urgency: 1
**Why Crisis:**
- $500K receivable at risk
- Quick action might recover some money

**Why Not:** Bankruptcy proceedings are slow anyway
**Recommendation:** Keep as urgency:1

---

### 10. `sarah_breach` (Character Scenario) ✅ **SHOULD BE CRISIS**
**Current:** Character scenario, urgency: 1
**Why Crisis:**
- "Press is already writing the story"
- Data breach = time-critical
- Every minute = more damage

**Recommendation:** Convert to crisis card with 10 second timer
**Note:** Would need to preserve character reaction mechanics

---

## 🎉 SCENARIOS THAT SHOULD BE MILESTONES

### 1. `recovery_morale_boost` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Team Reinvigorated" = positive achievement
- Follows successful rest period
- Celebrating renewed energy
- Positive momentum

**Recommendation:** Convert to milestone card (team_milestone type)

---

### 2. `michelle_smooth_scaling` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Flawless Team Growth" = achievement
- "15 engineers hired with zero drama"
- Celebrating excellent hiring
- Pure positive

**Recommendation:** Convert to milestone card (team_milestone type)

---

### 3. `michelle_architecture_excellence` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Technical Excellence Award"
- Industry recognition
- TechCrunch feature
- Pure achievement celebration

**Recommendation:** Convert to milestone card (press type)

---

### 4. `jake_innovation_breakthrough` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Market-First Feature Launch"
- "Customers blown away"
- Beat competitors by 4 months
- Pure positive achievement

**Recommendation:** Convert to milestone card (product_launch type)

---

### 5. `robert_cash_preservation` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Cash Runway Extended"
- "Board impressed"
- Celebrating financial discipline
- Positive achievement

**Recommendation:** Convert to milestone card (funding type)

---

### 6. `priya_funding_secured` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Oversubscribed Funding Round"
- "$30M Series B at 3x valuation"
- Multiple term sheets = major win
- Pure celebration

**Recommendation:** Convert to milestone card (funding type)

---

### 7. `david_mega_deal` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Enterprise Whale Landed"
- "$3M ARR deal with Fortune 100"
- Validates enterprise strategy
- Major achievement

**Recommendation:** Convert to milestone card (acquisition_offer type)

---

### 8. `lisa_volume_surge` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "SMB Customer Explosion"
- "200 customers this quarter"
- Revenue growing 15% monthly
- Clear achievement

**Recommendation:** Convert to milestone card (team_milestone type)

---

### 9. `jordan_viral_campaign` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Viral Marketing Campaign"
- "10K signups in a week"
- "Brand awareness spikes 300%"
- Breakout moment

**Recommendation:** Convert to milestone card (press type)

---

### 10. `natasha_category_leadership` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Category Leadership Established"
- "Gartner Leaders quadrant"
- "Forrester: future of the category"
- Major industry recognition

**Recommendation:** Convert to milestone card (press type)

---

### 11. `samuel_culture_boost` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Culture Renaissance"
- "92% satisfaction"
- "Glassdoor reviews glowing"
- Pure positive achievement

**Recommendation:** Convert to milestone card (team_milestone type)

---

### 12. `angela_performance_gains` ✅ **SHOULD BE MILESTONE**
**Current:** Normal scenario, urgency: 4
**Why Milestone:**
- "Performance Culture Delivers"
- "OKR completion rate 85%"
- "Board impressed"
- Results-based achievement

**Recommendation:** Convert to milestone card (team_milestone type)

---

## Summary of Recommendations

### Convert to CRISIS CARDS (Timer-Based):
1. ✅ `runway_crisis` - 15 second timer
2. ✅ `security_breach` - 10 second timer
3. ✅ `buggy_product_backlash` - 12 second timer
4. ✅ `key_customer_churns` - 15 second timer
5. ✅ `sarah_breach` (character) - 10 second timer

**Total:** 5 new crisis cards

### Convert to MILESTONE CARDS (Celebrations):
1. ✅ `recovery_morale_boost` - team_milestone
2. ✅ `michelle_smooth_scaling` - team_milestone
3. ✅ `michelle_architecture_excellence` - press
4. ✅ `jake_innovation_breakthrough` - product_launch
5. ✅ `robert_cash_preservation` - funding
6. ✅ `priya_funding_secured` - funding
7. ✅ `david_mega_deal` - acquisition_offer
8. ✅ `lisa_volume_surge` - team_milestone
9. ✅ `jordan_viral_campaign` - press
10. ✅ `natasha_category_leadership` - press
11. ✅ `samuel_culture_boost` - team_milestone
12. ✅ `angela_performance_gains` - team_milestone

**Total:** 12 new milestone cards

### Keep as Normal (Urgency 1, but not crisis):
- `board_conflict` - Board politics requires deliberation
- `mass_attrition` - Resignation discussions need care
- `whistleblower_complaint` - Too sensitive for timer
- `executive_misconduct` - HR requires due process
- `key_customer_bankruptcy` - Legal process is slow anyway

---

## Implementation Notes

### For Crisis Cards:
```typescript
isEventCard: true,
eventCardType: 'crisis',
timeLimit: 10, // seconds
competitorAction: "Existing text",
// Keep all other properties the same
```

### For Milestone Cards:
```typescript
isEventCard: true,
eventCardType: 'milestone',
celebrationType: 'team_milestone' | 'press' | 'product_launch' | 'funding' | 'acquisition_offer',
// optionB becomes optional for pure celebrations
// Or keep both options for "how to celebrate" choices
```

### Character Crisis Cards:
- Need to preserve `characterId` and `characterReactions`
- Can be both crisis AND character scenario
- Example: `sarah_breach` should keep Sarah's reactions while adding timer

---

## Impact on Gameplay

### Crisis Cards Addition:
- **+5 high-stakes scenarios** that force quick thinking
- Creates more variety in urgency levels
- Rewards players who think fast under pressure
- Makes certain disasters feel more intense

### Milestone Cards Addition:
- **+12 celebration moments** that feel rewarding
- Breaks up the constant problem-solving
- Highlights executive success stories
- Creates positive emotional beats in the journey

### Overall Balance:
- Currently: 4 crisis cards (all generic)
- After: 9 crisis cards (5 story-specific)
- Currently: 3 milestone cards (all generic)
- After: 15 milestone cards (12 story-specific)
- Better emotional pacing throughout game


