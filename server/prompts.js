/**
 * Prompt templates for AI-powered deliberation system
 */

export function buildLearnMorePrompt(scenario, gameState) {
  const recentDecisions = gameState.recentDecisions || [];
  const recentContext = recentDecisions.length > 0
    ? recentDecisions.map(d => `Q${d.turn}: ${d.scenario} → ${d.choice}`).join(', ')
    : 'None';

  return `Brief strategic analysis for CEO. Keep it concise - like a 30-second briefing.

SCENARIO: ${scenario.title}
${scenario.description}

COMPANY STATE: Cash ${gameState.cash}, Valuation ${gameState.valuation}, Morale ${gameState.morale}, Market ${gameState.market}, Innovation ${gameState.innovation}

Provide a crisp 3-part briefing:

**Context** (1 sentence)
What's really at stake here. One clear insight.

**Key Risk** (1 sentence)
The main danger to watch for.

**Core Tradeoff** (1 sentence)
The fundamental tension: X vs Y.

Keep it punchy. No fluff. Like you're briefing a CEO between meetings.`;
}

export function buildSimulatePathsPrompt(scenario, gameState) {
  return `Brief 3-turn projection for CEO. Format as a quick briefing.

SCENARIO: ${scenario.title}
Current: Cash ${gameState.cash}, Morale ${gameState.morale}, Market ${gameState.market}

Option A: ${scenario.optionA.text} (${JSON.stringify(scenario.optionA.effects)})
Option B: ${scenario.optionB.text} (${JSON.stringify(scenario.optionB.effects)})

Format as 3 crisp sections:

**${scenario.optionA.text}**
T0: [immediate outcome]
T1: [consequence]
T2: [consequence]
T3: [end state] → Final metrics in brief

**${scenario.optionB.text}**
T0: [immediate outcome]
T1: [consequence]
T2: [consequence]
T3: [end state] → Final metrics in brief

**Indecision**
T1: Team waiting
T2: [opportunity cost]
T3: [competitor action] → Final metrics in brief

Keep each line under 8 words. Specific events only. Show how paths diverge.`;
}

export function buildConsultTeamPrompt(scenario, gameState) {
  return `Quick team huddle. 3 advisors, 1 sentence each. They often disagree.

SCENARIO: ${scenario.title}
Current: Cash ${gameState.cash}, Morale ${gameState.morale}, Market ${gameState.market}

Option A: ${scenario.optionA.text}
Option B: ${scenario.optionB.text}

Format exactly like this:

**CFO** → [A/B/Split]: [One punchy sentence about cash/runway/ROI]

**CTO** → [A/B/Split]: [One punchy sentence about tech/innovation/team]

**COO** → [A/B/Split]: [One punchy sentence about execution/market/speed]

Make them disagree when priorities conflict. One sentence max per advisor. Be specific to the numbers.`;
}

