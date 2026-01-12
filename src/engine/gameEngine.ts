import type { GameState, Scenario, PillarEffects, Milestone, ExitType } from './types';
import { checkMilestones } from './milestones';
import { initializeCharacters, processCharacterReactions } from './characters';

/**
 * Utility function to clamp a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Fisher-Yates shuffle algorithm to randomize array order
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Check if a scenario can be triggered based on game state
 */
export function canTrigger(scenario: Scenario, gameState: GameState): boolean {
  const t = scenario.triggers;
  
  // Turn range check
  if (t.minTurn !== undefined && gameState.turn < t.minTurn) return false;
  if (t.maxTurn !== undefined && gameState.turn > t.maxTurn) return false;
  
  // Pillar conditions
  if (t.pillarConditions) {
    for (const [pillar, condition] of Object.entries(t.pillarConditions)) {
      const value = gameState[pillar as keyof PillarEffects];
      if (typeof value === 'number') {
        if (condition.min !== undefined && value < condition.min) return false;
        if (condition.max !== undefined && value > condition.max) return false;
      }
    }
  }
  
  // Commitment requirements
  if (t.requiresCommitments) {
    if (!t.requiresCommitments.every(c => gameState.hidden.commitments.has(c))) return false;
  }
  if (t.requiresAbsentCommitments) {
    if (t.requiresAbsentCommitments.some(c => gameState.hidden.commitments.has(c))) return false;
  }
  
  // Direct chain: must follow specific decision
  if (t.followsDecision) {
    const lastDecision = gameState.decisionHistory[gameState.decisionHistory.length - 1];
    if (!lastDecision || 
        lastDecision.scenarioId !== t.followsDecision.scenarioId ||
        lastDecision.choice !== t.followsDecision.choice) {
      return false;
    }
  }
  
  // Permanent exclusion system: once a scenario is played, it never appears again
  const hasBeenSeen = gameState.scenarioHistory.some(h => h.scenarioId === scenario.id);
  if (hasBeenSeen) {
    return false;
  }
  
  return true;
}

/**
 * Calculate a weighted score for scenario selection
 */
export function calculateScenarioScore(scenario: Scenario, gameState: GameState): number {
  let score = scenario.triggers.probability || 1.0;
  
  // Graduated scoring: scenarios addressing pillar issues get boosted based on severity
  const pillars: (keyof PillarEffects)[] = ['cash', 'valuation', 'morale', 'market', 'innovation'];
  pillars.forEach(pillar => {
    const value = gameState[pillar];
    const optionAImproves = scenario.optionA.effects[pillar] > 0;
    const optionBImproves = scenario.optionB.effects[pillar] > 0;
    
    if (optionAImproves || optionBImproves) {
      // Graduated multipliers based on pillar health
      if (value < 25) {
        // Critical: 3x multiplier
        score *= 3.0;
      } else if (value < 40) {
        // Warning: 2x multiplier
        score *= 2.0;
      } else if (value < 60) {
        // Moderate: 1.2x multiplier (makes state matter even in healthy range)
        score *= 1.2;
      }
      // Healthy (>= 60): no multiplier
    }
  });
  
  // Momentum consideration: scenarios that align with current trajectory
  const avgMomentum = Object.values(gameState.hidden.momentum).reduce((a, b) => a + b, 0) / 5;
  if (avgMomentum > 2) {
    // Positive momentum: favor growth/expansion scenarios
    if (scenario.id.includes('expansion') || scenario.id.includes('growth')) {
      score *= 1.5;
    }
  } else if (avgMomentum < -2) {
    // Negative momentum: favor stabilization scenarios
    if (scenario.id.includes('crisis') || scenario.id.includes('stabilize')) {
      score *= 2.0;
    }
  }
  
  // Decision pattern influence
  if (gameState.hidden.decisionPatterns.avgDeliberationTime > 4) {
    // Player overthinks: increase scenarios with time pressure
    if (scenario.urgency <= 2) score *= 1.5;
  }
  
  return score;
}

/**
 * Select the next scenario to present to the player
 */
export function selectNextScenario(gameState: GameState, scenarioPool: Scenario[]): Scenario {
  // Step 1: Check pending consequences (high priority)
  const pendingNow = gameState.pendingConsequences.filter(c => c.appearsAtTurn === gameState.turn);
  if (pendingNow.length > 0) {
    // Roll probability dice for each pending consequence
    for (const pending of pendingNow) {
      if (Math.random() < pending.probability) {
        const scenario = scenarioPool.find(s => s.id === pending.scenarioId);
        if (scenario && canTrigger(scenario, gameState)) {
          // Remove from pending queue
          gameState.pendingConsequences = gameState.pendingConsequences.filter(c => c !== pending);
          return scenario;
        }
      }
    }
  }
  
  // Step 2: Filter scenarios that meet trigger conditions
  const eligible = scenarioPool.filter(s => canTrigger(s, gameState));
  
  if (eligible.length === 0) {
    // All scenarios have been exhausted - this is actually a victory condition!
    // Player has survived long enough to see all unique scenarios
    console.log('All scenarios exhausted - player has seen everything!');
    // Return a special "you won" marker by returning the first scenario
    // The calling code should check if scenarioHistory length >= scenarioPool length
    // and trigger a victory condition
    return scenarioPool[0];
  }
  
  // Step 3: Calculate weighted scores for each eligible scenario
  const scored = eligible.map(scenario => ({
    scenario,
    score: calculateScenarioScore(scenario, gameState)
  }));
  
  // Step 4: Shuffle to eliminate array-order bias
  const shuffledScored = shuffleArray(scored);
  
  // Step 5: Weighted random selection
  const totalScore = shuffledScored.reduce((sum, s) => sum + s.score, 0);
  let random = Math.random() * totalScore;
  
  for (const { scenario, score } of shuffledScored) {
    random -= score;
    if (random <= 0) return scenario;
  }
  
  // Fallback: return highest scored
  return shuffledScored.sort((a, b) => b.score - a.score)[0].scenario;
}

/**
 * Generate a narrative summary for the decision
 */
function generateNarrativeBeat(
  scenario: Scenario,
  choice: "A" | "B",
  option: { text: string; outcome: string; effects: PillarEffects },
  turn: number
): string {
  // Find the most significant effect
  const effects = option.effects;
  const significantChanges: string[] = [];
  
  if (Math.abs(effects.cash) >= 10) {
    significantChanges.push(effects.cash > 0 ? 'improved cash flow' : 'strained finances');
  }
  if (Math.abs(effects.morale) >= 10) {
    significantChanges.push(effects.morale > 0 ? 'boosted morale' : 'hurt team morale');
  }
  if (Math.abs(effects.market) >= 10) {
    significantChanges.push(effects.market > 0 ? 'gained market share' : 'lost market position');
  }
  if (Math.abs(effects.valuation) >= 10) {
    significantChanges.push(effects.valuation > 0 ? 'increased valuation' : 'decreased valuation');
  }
  if (Math.abs(effects.innovation) >= 10) {
    significantChanges.push(effects.innovation > 0 ? 'advanced innovation' : 'slowed innovation');
  }
  
  const changesText = significantChanges.length > 0 
    ? `. This ${significantChanges.join(' and ')}`
    : '';
  
  return `Turn ${turn}: ${scenario.title} - chose to ${option.text.toLowerCase()}${changesText}.`;
}

/**
 * Process a player's decision and return the new game state
 */
export function processDecision(
  scenario: Scenario,
  choice: "A" | "B",
  deliberationCost: number,
  gameState: GameState
): GameState {
  const option = choice === "A" ? scenario.optionA : scenario.optionB;
  
  // Create a deep copy of the game state
  const newState: GameState = {
    ...gameState,
    hidden: {
      ...gameState.hidden,
      momentum: { ...gameState.hidden.momentum },
      commitments: new Set(gameState.hidden.commitments),
      decisionPatterns: { ...gameState.hidden.decisionPatterns }
    },
    scenarioHistory: [...gameState.scenarioHistory],
    decisionHistory: [...gameState.decisionHistory],
    pendingConsequences: [...gameState.pendingConsequences],
    narrativeSummary: [...gameState.narrativeSummary],
    milestonesAchieved: [...gameState.milestonesAchieved],
    characters: [...gameState.characters],
    lastPlayedAt: Date.now(),
  };
  
  // 1. Apply immediate pillar effects (with momentum modifier)
  const pillars: (keyof PillarEffects)[] = ['cash', 'valuation', 'morale', 'market', 'innovation'];
  pillars.forEach(pillar => {
    const effect = option.effects[pillar];
    const momentum = newState.hidden.momentum[pillar] || 0;
    const modifiedEffect = effect * (1 + momentum * 0.1); // ±50% based on momentum
    newState[pillar] = clamp(newState[pillar] + modifiedEffect, 0, 100);
    
    // Update momentum based on this decision
    if (effect > 10) {
      newState.hidden.momentum[pillar] = Math.min(5, newState.hidden.momentum[pillar] + 1);
    } else if (effect < -10) {
      newState.hidden.momentum[pillar] = Math.max(-5, newState.hidden.momentum[pillar] - 1);
    }
  });
  
  // 2. Apply delay penalty if player spent too long deliberating
  if (deliberationCost > 0) {
    const penaltyTurns = Math.floor(deliberationCost / 3);
    if (penaltyTurns > 0) {
      newState.market = clamp(newState.market - penaltyTurns * 5, 0, 100);
      newState.morale = clamp(newState.morale - penaltyTurns * 3, 0, 100);
    }
  }
  
  // 3. Add commitment if decision creates one
  if (option.createsCommitment) {
    newState.hidden.commitments.add(option.createsCommitment);
  }
  
  // 4. Queue consequence scenarios
  if (option.consequences) {
    newState.pendingConsequences.push({
      scenarioId: option.consequences.scenarioId,
      appearsAtTurn: newState.turn + option.consequences.delay,
      probability: option.consequences.probability,
      triggeredBy: scenario.id
    });
  }
  
  // 5. Update decision history and patterns
  newState.decisionHistory.push({
    scenarioId: scenario.id,
    choice,
    turn: newState.turn,
    deliberationCost
  });
  
  newState.scenarioHistory.push({
    scenarioId: scenario.id,
    turn: newState.turn
  });
  
  const totalDeliberation = newState.decisionHistory.reduce((sum, d) => sum + d.deliberationCost, 0);
  newState.hidden.decisionPatterns.avgDeliberationTime = totalDeliberation / newState.decisionHistory.length;
  
  if (deliberationCost === 0) {
    newState.hidden.decisionPatterns.fastDecisions++;
  }
  
  // 6. Process character reactions if any
  if (scenario.characterReactions) {
    const reactions = choice === "A" 
      ? scenario.characterReactions.optionA || []
      : scenario.characterReactions.optionB || [];
    
    if (reactions.length > 0) {
      const { updatedCharacters, narrativeFeedback, triggeredFollowUps } = 
        processCharacterReactions(newState, reactions);
      
      newState.characters = updatedCharacters;
      
      // Add character feedback to narrative
      if (narrativeFeedback.length > 0) {
        narrativeFeedback.forEach(feedback => {
          newState.narrativeSummary.push(`Character reaction: ${feedback}`);
        });
      }
      
      // Schedule follow-up scenarios
      triggeredFollowUps.forEach(followUp => {
        newState.pendingConsequences.push({
          scenarioId: followUp.scenarioId,
          appearsAtTurn: followUp.turn,
          probability: 1.0,
          triggeredBy: scenario.id
        });
      });
    }
  }
  
  // Update character interaction tracking if this was a character scenario
  if (scenario.characterId) {
    const charIndex = newState.characters.findIndex(c => c.id === scenario.characterId);
    if (charIndex !== -1) {
      newState.characters[charIndex] = {
        ...newState.characters[charIndex],
        lastInteractionTurn: newState.turn,
        interactionCount: newState.characters[charIndex].interactionCount + 1,
        decisionsImpactingThem: [
          ...newState.characters[charIndex].decisionsImpactingThem,
          scenario.id
        ],
      };
    }
  }
  
  // 7. Update narrative summary (keep last 10 turns)
  const narrativeBeat = generateNarrativeBeat(scenario, choice, option, newState.turn);
  newState.narrativeSummary.push(narrativeBeat);
  if (newState.narrativeSummary.length > 10) {
    newState.narrativeSummary = newState.narrativeSummary.slice(-10);
  }
  
  // 8. Advance turn
  newState.turn++;
  newState.timePoints = 3; // Reset time budget
  
  // 9. Check for exit scenario (player chose to end the game)
  if (option.endsGame && option.exitType) {
    newState.victory = true;
    newState.exitType = option.exitType;
    return newState;
  }
  
  // 10. Check for new milestones
  const newMilestones = checkMilestones(newState);
  if (newMilestones.length > 0) {
    newState.milestonesAchieved = [...newState.milestonesAchieved, ...newMilestones];
  }
  
  // 11. Check loss conditions (any pillar <= 10)
  if (newState.cash <= 10) newState.gameOver = true;
  if (newState.morale <= 10) newState.gameOver = true;
  if (newState.market <= 10) newState.gameOver = true;
  if (newState.valuation <= 10) newState.gameOver = true;
  
  // Note: No fixed turn victory - game continues indefinitely until exit or game over
  
  return newState;
}

/**
 * Create the initial game state
 */
export function createInitialGameState(): GameState {
  return {
    // Visible pillars
    cash: 50,
    valuation: 50,
    morale: 50,
    market: 50,
    innovation: 50,
    
    // Metadata
    turn: 0,
    timePoints: 3,
    
    // History
    scenarioHistory: [],
    decisionHistory: [],
    
    // Hidden state
    hidden: {
      momentum: {
        cash: 0,
        valuation: 0,
        morale: 0,
        market: 0,
        innovation: 0
      },
      commitments: new Set<string>(),
      decisionPatterns: {
        avgDeliberationTime: 0,
        fastDecisions: 0,
        riskTolerance: "medium"
      }
    },
    
    // Queued future scenarios
    pendingConsequences: [],
    
    // Flags
    gameOver: false,
    victory: false,
    
    // Persistence & Narrative
    narrativeSummary: [],
    milestonesAchieved: [],
    sessionCount: 1,
    lastPlayedAt: Date.now(),
    
    // Character system
    characters: initializeCharacters(0),
  };
}

