import type { GameState, Scenario, PillarEffects, Milestone, ExitType, Character } from './types';
import { checkMilestones } from './milestones';
import { initializeCharacters, processCharacterReactions, CHARACTER_DEFINITIONS } from './characters';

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
  const nc = gameState.hidden.narrativeContext;
  
  // ========== ONBOARDING & INDUSTRY CHECKS (priority) ==========
  
  // During onboarding: only show onboarding scenarios
  if (!gameState.industrySelection) {
    return scenario.isOnboardingScenario === true;
  }
  
  // After onboarding: never show onboarding scenarios
  if (scenario.isOnboardingScenario) {
    return false;
  }
  
  // Industry compatibility check
  // If scenario has industryTags, check if player's industry is in the list
  // If no industryTags, scenario is universal (compatible with all industries)
  if (scenario.industryTags && scenario.industryTags.length > 0) {
    if (!scenario.industryTags.includes(gameState.industrySelection.industry)) {
      return false;
    }
  }
  
  // ========== STANDARD TRIGGER CHECKS ==========
  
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
  if (hasBeenSeen && !scenario.repeatable) {
    return false;
  }
  
  // ========== NARRATIVE CONSISTENCY CHECKS ==========
  
  // 1. Executive Hiring Exclusivity
  if (scenario.id === 'vp_engineering_hire' && nc.hiredRoles.has('vp_engineering')) return false;
  if (scenario.id === 'cfo_hire' && nc.hiredRoles.has('cfo')) return false;
  if (scenario.id === 'vp_sales_hire' && nc.hiredRoles.has('vp_sales')) return false;
  if (scenario.id === 'vp_marketing_hire' && nc.hiredRoles.has('vp_marketing')) return false;
  if (scenario.id === 'head_of_hr_hire' && nc.hiredRoles.has('head_of_hr')) return false;
  
  // 2. Funding Philosophy Consistency
  if (nc.fundingPhilosophy === 'independent' && scenario.id === 'desperate_vc_terms') {
    // If player committed to independence, reduce chance but don't block entirely
    // (handled in scoring instead)
  }
  
  // 3. Product Strategy Consistency
  if (nc.productStrategy === 'excellence' && scenario.id === 'second_product_line') {
    // Product excellence conflicts with multi-product fragmentation
    // Reduce probability significantly (handled in scoring)
  }
  
  // 4. Theme Repetition Prevention
  // Don't show the same thematic scenario within 5 turns unless it's marked repeatable
  if (scenario.id.includes('burnout') && nc.addressedThemes.has('burnout')) {
    const lastBurnout = gameState.scenarioHistory.findIndex(h => h.scenarioId.includes('burnout'));
    if (lastBurnout >= 0 && gameState.turn - gameState.scenarioHistory[lastBurnout].turn < 5) {
      return false;
    }
  }
  if (scenario.id.includes('profitability') && nc.addressedThemes.has('profitability')) {
    const lastProfit = gameState.scenarioHistory.findIndex(h => h.scenarioId.includes('profitability'));
    if (lastProfit >= 0 && gameState.turn - gameState.scenarioHistory[lastProfit].turn < 8) {
      return false;
    }
  }
  
  // 5. Repeatable Scenario Limits
  if (scenario.repeatable && hasBeenSeen) {
    const count = nc.repeatableScenarioCounts.get(scenario.id) || 0;
    if (count >= 3) return false; // Max 3 times for any repeatable scenario
    
    // Ensure gap between repeats
    const lastAppearance = gameState.scenarioHistory.reverse().find(h => h.scenarioId === scenario.id);
    if (lastAppearance && gameState.turn - lastAppearance.turn < 3) {
      return false;
    }
  }
  
  // 6. Character Relationship Context
  if (scenario.characterId) {
    const character = gameState.characters.find(c => c.id === scenario.characterId);
    if (!character || !character.isActive) return false;
    
    // Don't show character scenarios if relationship is extremely damaged AND
    // the scenario doesn't acknowledge the relationship state
    // (This should be handled by having variant scenarios, but for now we just reduce probability)
  }
  
  // 7. Executive Override Tracking
  // If we've overridden an exec's decision multiple times, don't celebrate their approach
  if (scenario.id.includes('_smooth_') || scenario.id.includes('_excellence') || scenario.id.includes('_gains')) {
    // These are "success" consequence scenarios
    const relatedExec = scenario.id.split('_')[0]; // e.g., 'michelle', 'jake', 'robert'
    const overrides = nc.executiveOverrides.get(relatedExec) || [];
    if (overrides.length >= 2) {
      // If we've overridden them 2+ times, don't show success scenarios
      return false;
    }
  }
  
  return true;
}

/**
 * Calculate a weighted score for scenario selection
 */
export function calculateScenarioScore(scenario: Scenario, gameState: GameState): number {
  let score = scenario.triggers.probability || 1.0;
  const nc = gameState.hidden.narrativeContext;
  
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
  
  // ========== NARRATIVE CONSISTENCY ADJUSTMENTS ==========
  
  // 1. Product Strategy Alignment
  if (nc.productStrategy === 'excellence' && scenario.id === 'second_product_line') {
    score *= 0.3; // Heavily reduce but don't eliminate
  }
  if (nc.productStrategy === 'multi_product' && scenario.id.includes('focus')) {
    score *= 0.5; // Reduce scenarios about focus if already multi-product
  }
  
  // 2. Funding Philosophy Alignment
  if (nc.fundingPhilosophy === 'independent' && scenario.id === 'desperate_vc_terms') {
    score *= 0.4; // This creates narrative whiplash, reduce heavily
  }
  if (nc.fundingPhilosophy === 'vc_backed' && scenario.id.includes('bootstrap')) {
    score *= 0.2; // Already VC backed, bootstrap scenarios don't fit
  }
  
  // 3. Escalating Severity for Repeatable Scenarios
  if (scenario.repeatable) {
    const count = nc.repeatableScenarioCounts.get(scenario.id) || 0;
    if (count === 1) score *= 1.3; // Second time is worse
    if (count === 2) score *= 1.6; // Third time is critical
  }
  
  // 4. Character Relationship Context
  if (scenario.characterId) {
    const character = gameState.characters.find(c => c.id === scenario.characterId);
    if (character) {
      // Reduce probability if relationship is very damaged
      if (character.relationship < -20) {
        score *= 0.5;
      } else if (character.relationship > 30) {
        score *= 1.2; // Boost positive relationship scenarios
      }
    }
  }
  
  // 5. Growth Stage Alignment
  if (nc.growthStage === 'mature' && scenario.id.includes('initial_') || scenario.id.includes('first_')) {
    score *= 0.1; // Early-stage scenarios don't fit late-stage companies
  }
  
  // 6. Remote/Office Consistency
  if (gameState.hidden.commitments.has('remote_first')) {
    if (scenario.id === 'office_expansion') {
      score *= 0.3; // Still possible (satellite offices) but reduced
    }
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
      decisionPatterns: { ...gameState.hidden.decisionPatterns },
      narrativeContext: {
        ...gameState.hidden.narrativeContext,
        addressedThemes: new Set(gameState.hidden.narrativeContext.addressedThemes),
        repeatableScenarioCounts: new Map(gameState.hidden.narrativeContext.repeatableScenarioCounts),
        executiveOverrides: new Map(gameState.hidden.narrativeContext.executiveOverrides),
        hiredRoles: new Set(gameState.hidden.narrativeContext.hiredRoles),
      }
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
    
    // ========== ONBOARDING: Set Industry Selection ==========
    // Check if onboarding is complete
    if (option.createsCommitment === 'onboarding_complete') {
      // Determine industry and product from commitments
      let industry: 'tech_startup' | 'ecommerce' | 'media_company' | 'manufacturing' | undefined;
      let productId: string | undefined;
      let productName: string | undefined;
      
      // Determine industry
      if (newState.hidden.commitments.has('onboarding_industry_tech_startup')) {
        industry = 'tech_startup';
      } else if (newState.hidden.commitments.has('onboarding_industry_ecommerce')) {
        industry = 'ecommerce';
      } else if (newState.hidden.commitments.has('onboarding_industry_media_company')) {
        industry = 'media_company';
      } else if (newState.hidden.commitments.has('onboarding_industry_manufacturing')) {
        industry = 'manufacturing';
      }
      
      // Determine product
      if (newState.hidden.commitments.has('onboarding_product_dating_app_elderly')) {
        productId = 'dating_app_elderly';
        productName = 'a dating app for the elderly';
      } else if (newState.hidden.commitments.has('onboarding_product_instagram_pets')) {
        productId = 'instagram_pets';
        productName = 'Instagram for pet photos only';
      } else if (newState.hidden.commitments.has('onboarding_product_mushroom_drinks')) {
        productId = 'mushroom_drinks';
        productName = 'mushroom-based energy drinks';
      } else if (newState.hidden.commitments.has('onboarding_product_bee_venom_cream')) {
        productId = 'bee_venom_cream';
        productName = 'bee venom foot cream';
      } else if (newState.hidden.commitments.has('onboarding_product_fish_documentaries')) {
        productId = 'fish_documentaries';
        productName = 'documentaries about fish';
      } else if (newState.hidden.commitments.has('onboarding_product_pet_streaming')) {
        productId = 'pet_streaming';
        productName = 'a streaming service for pets';
      } else if (newState.hidden.commitments.has('onboarding_product_smart_toilet_seats')) {
        productId = 'smart_toilet_seats';
        productName = 'smart toilet seats';
      } else if (newState.hidden.commitments.has('onboarding_product_sustainable_rubber_gloves')) {
        productId = 'sustainable_rubber_gloves';
        productName = 'sustainable rubber gloves';
      }
      
      // Set industry selection in game state
      if (industry && productId && productName) {
        newState.industrySelection = {
          industry,
          product: productName,
        };
        
        console.log(`[Onboarding] Industry selection complete: ${industry} - ${productName}`);
        
        // Clean up onboarding commitments (keep only the complete flag)
        const onboardingCommitments = Array.from(newState.hidden.commitments)
          .filter(c => c.startsWith('onboarding_'));
        onboardingCommitments.forEach(c => {
          if (c !== 'onboarding_complete') {
            newState.hidden.commitments.delete(c);
          }
        });
      }
    }
    
    // ========== ONBOARDING: Handle Restart ==========
    // If player chose to restart onboarding, clear all onboarding-related commitments
    if (option.createsCommitment === 'onboarding_restart') {
      const onboardingCommitments = Array.from(newState.hidden.commitments)
        .filter(c => c.startsWith('onboarding_'));
      onboardingCommitments.forEach(c => newState.hidden.commitments.delete(c));
      
      // Re-add the restart flag
      newState.hidden.commitments.add('onboarding_restart');
    }
  }
  
  // 3a. Handle hiring decisions - add character to active roster
  if (option.hiresCharacter) {
    const characterDef = CHARACTER_DEFINITIONS.find(c => c.id === option.hiresCharacter);
    
    if (characterDef) {
      // Check if character is already hired (shouldn't happen but safety check)
      const alreadyHired = newState.characters.some(c => c.id === characterDef.id);
      
      if (!alreadyHired) {
        // Create the hired character with neutral starting relationship
        const hiredCharacter: Character = {
          ...characterDef,
          relationship: 50, // Start at neutral
          emotion: 'neutral',
          isActive: true,
          turnHired: newState.turn,
          lastInteractionTurn: newState.turn,
          interactionCount: 0,
          decisionsImpactingThem: [scenario.id],
        };
        
        newState.characters.push(hiredCharacter);
        
        // Add narrative beat about the hire
        newState.narrativeSummary.push(
          `Turn ${newState.turn}: Hired ${hiredCharacter.name} as ${hiredCharacter.role.replace('_', ' ')}`
        );
        
        console.log(`[Hiring] Added ${hiredCharacter.name} (${hiredCharacter.id}) to active characters`);
      }
    } else {
      console.warn(`[Hiring] Character definition not found for: ${option.hiresCharacter}`);
    }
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
  
  // 6b. Update Narrative Context Tracking
  const nc = newState.hidden.narrativeContext;
  
  // Track funding philosophy
  if (scenario.id === 'vc_funding_initial') {
    nc.fundingPhilosophy = choice === 'A' ? 'vc_backed' : 'independent';
  } else if (scenario.id === 'desperate_vc_terms' && choice === 'A') {
    nc.fundingPhilosophy = 'growth_aggressive';
  }
  
  // Track product strategy
  if (scenario.id === 'initial_strategy') {
    nc.productStrategy = choice === 'A' ? 'excellence' : 'growth';
  } else if (scenario.id === 'platform_or_product' && choice === 'A') {
    nc.productStrategy = 'platform';
  } else if (scenario.id === 'second_product_line' && choice === 'A') {
    nc.productStrategy = 'multi_product';
  }
  
  // Track culture type
  if (scenario.id === 'head_of_hr_hire') {
    nc.cultureType = choice === 'A' ? 'people_first' : 'performance';
  } else if (scenario.id === 'samuel_culture_boost' || scenario.id === 'samuel_underperformance_issue') {
    nc.cultureType = 'people_first';
  } else if (scenario.id === 'angela_performance_gains' || scenario.id === 'angela_culture_concerns') {
    nc.cultureType = 'performance';
  }
  
  // Track growth stage based on turn
  if (newState.turn < 10) {
    nc.growthStage = 'early';
  } else if (newState.turn < 25) {
    nc.growthStage = 'scaling';
  } else {
    nc.growthStage = 'mature';
  }
  
  // Track addressed themes
  if (scenario.id.includes('burnout') || scenario.id.includes('work_life')) {
    nc.addressedThemes.add('burnout');
  }
  if (scenario.id.includes('profitability') || scenario.id.includes('runway')) {
    nc.addressedThemes.add('profitability');
  }
  if (scenario.id.includes('culture') || scenario.id.includes('morale')) {
    nc.addressedThemes.add('culture');
  }
  
  // Track repeatable scenario counts
  if (scenario.repeatable) {
    const currentCount = nc.repeatableScenarioCounts.get(scenario.id) || 0;
    nc.repeatableScenarioCounts.set(scenario.id, currentCount + 1);
  }
  
  // Track executive overrides
  // Check if this is an override scenario (player rejected exec's advice)
  if (scenario.id === 'michelle_rfc_slowdown' && choice === 'B') {
    const overrides = nc.executiveOverrides.get('michelle') || [];
    nc.executiveOverrides.set('michelle', [...overrides, scenario.id]);
  } else if (scenario.id === 'jake_testing_shortcuts' && choice === 'B') {
    const overrides = nc.executiveOverrides.get('jake') || [];
    nc.executiveOverrides.set('jake', [...overrides, scenario.id]);
  } else if (scenario.id === 'robert_deal_blocked' && choice === 'B') {
    const overrides = nc.executiveOverrides.get('robert') || [];
    nc.executiveOverrides.set('robert', [...overrides, scenario.id]);
  } else if (scenario.id === 'robert_headcount_freeze' && choice === 'B') {
    const overrides = nc.executiveOverrides.get('robert') || [];
    nc.executiveOverrides.set('robert', [...overrides, scenario.id]);
  } else if (scenario.id === 'priya_burn_spike' && choice === 'A') {
    // Actually supporting Priya's aggressive approach
    const overrides = nc.executiveOverrides.get('priya') || [];
    if (overrides.length > 0) {
      // Remove an override if we're now supporting her
      nc.executiveOverrides.set('priya', overrides.slice(0, -1));
    }
  }
  
  // Track hired executive roles
  if (scenario.id === 'vp_engineering_hire') {
    nc.hiredRoles.add('vp_engineering');
  } else if (scenario.id === 'cfo_hire') {
    nc.hiredRoles.add('cfo');
  } else if (scenario.id === 'vp_sales_hire') {
    nc.hiredRoles.add('vp_sales');
  } else if (scenario.id === 'vp_marketing_hire') {
    nc.hiredRoles.add('vp_marketing');
  } else if (scenario.id === 'head_of_hr_hire') {
    nc.hiredRoles.add('head_of_hr');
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
      },
      narrativeContext: {
        addressedThemes: new Set<string>(),
        repeatableScenarioCounts: new Map<string, number>(),
        executiveOverrides: new Map<string, string[]>(),
        hiredRoles: new Set<string>(),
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
    
    // Event card system
    pendingEventCards: [],
    
    // Industry selection (set during onboarding)
    industrySelection: undefined,
  };
}

