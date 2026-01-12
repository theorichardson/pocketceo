/**
 * Milestone system for Micro Management
 * Tracks player achievements and enables exit opportunities
 */

import type { GameState, Milestone, MilestoneCategory } from './types';

export interface MilestoneDefinition {
  id: string;
  title: string;
  description: string;
  category: MilestoneCategory;
  check: (gameState: GameState) => boolean;
}

/**
 * All available milestones in the game
 */
export const MILESTONE_DEFINITIONS: MilestoneDefinition[] = [
  // === SURVIVAL MILESTONES ===
  {
    id: 'survived_10',
    title: 'First Quarter',
    description: 'Survived 10 turns as CEO',
    category: 'survival',
    check: (gs) => {
      // Only count turns AFTER industry selection (exclude onboarding cards)
      if (!gs.industrySelection) return false;
      
      // Count how many non-onboarding scenarios were played
      const postOnboardingTurns = gs.scenarioHistory.filter(
        h => !h.scenarioId.startsWith('onboarding_')
      ).length;
      
      return postOnboardingTurns >= 10;
    },
  },
  {
    id: 'survived_25',
    title: 'Seasoned Leader',
    description: 'Survived 25 turns as CEO',
    category: 'survival',
    check: (gs) => {
      if (!gs.industrySelection) return false;
      const postOnboardingTurns = gs.scenarioHistory.filter(
        h => !h.scenarioId.startsWith('onboarding_')
      ).length;
      return postOnboardingTurns >= 25;
    },
  },
  {
    id: 'survived_50',
    title: 'Veteran CEO',
    description: 'Survived 50 turns as CEO',
    category: 'survival',
    check: (gs) => {
      if (!gs.industrySelection) return false;
      const postOnboardingTurns = gs.scenarioHistory.filter(
        h => !h.scenarioId.startsWith('onboarding_')
      ).length;
      return postOnboardingTurns >= 50;
    },
  },
  {
    id: 'survived_100',
    title: 'Industry Legend',
    description: 'Survived 100 turns as CEO',
    category: 'survival',
    check: (gs) => {
      if (!gs.industrySelection) return false;
      const postOnboardingTurns = gs.scenarioHistory.filter(
        h => !h.scenarioId.startsWith('onboarding_')
      ).length;
      return postOnboardingTurns >= 100;
    },
  },

  // === FUNDING MILESTONES ===
  {
    id: 'seed_round',
    title: 'Seed Funded',
    description: 'Secured VC backing early',
    category: 'funding',
    check: (gs) => gs.hidden.commitments.has('has_vc_backing') && gs.turn < 8,
  },
  {
    id: 'series_a',
    title: 'Series A',
    description: 'Reached Series A valuation ($10M+)',
    category: 'funding',
    check: (gs) => gs.valuation >= 60 && gs.cash >= 55,
  },
  {
    id: 'series_b',
    title: 'Series B',
    description: 'Reached Series B valuation ($50M+)',
    category: 'funding',
    check: (gs) => gs.valuation >= 75 && gs.cash >= 65,
  },
  {
    id: 'series_c',
    title: 'Series C',
    description: 'Reached Series C valuation ($100M+)',
    category: 'funding',
    check: (gs) => gs.valuation >= 85 && gs.market >= 70,
  },

  // === BUSINESS MILESTONES ===
  {
    id: 'profitable',
    title: 'Profitable',
    description: 'Achieved profitability',
    category: 'revenue',
    check: (gs) => gs.cash >= 70 && gs.market >= 55,
  },
  {
    id: 'cash_machine',
    title: 'Cash Machine',
    description: 'Exceptional cash reserves',
    category: 'revenue',
    check: (gs) => gs.cash >= 85,
  },

  // === MARKET MILESTONES ===
  {
    id: 'market_presence',
    title: 'Market Presence',
    description: 'Established strong market position',
    category: 'market',
    check: (gs) => gs.market >= 65,
  },
  {
    id: 'market_leader',
    title: 'Market Leader',
    description: 'Dominated the market',
    category: 'market',
    check: (gs) => gs.market >= 80 && gs.valuation >= 70,
  },
  {
    id: 'unicorn',
    title: 'Unicorn',
    description: 'Reached $1B+ valuation',
    category: 'market',
    check: (gs) => gs.valuation >= 90,
  },

  // === TEAM MILESTONES ===
  {
    id: 'happy_team',
    title: 'Happy Team',
    description: 'Maintained excellent morale',
    category: 'team',
    check: (gs) => gs.morale >= 75,
  },
  {
    id: 'culture_champion',
    title: 'Culture Champion',
    description: 'Built an exceptional company culture',
    category: 'team',
    check: (gs) => gs.morale >= 85 && gs.turn >= 15,
  },

  // === PRODUCT MILESTONES ===
  {
    id: 'innovator',
    title: 'Innovator',
    description: 'Drove significant innovation',
    category: 'product',
    check: (gs) => gs.innovation >= 70,
  },
  {
    id: 'tech_leader',
    title: 'Tech Leader',
    description: 'Became a technology leader',
    category: 'product',
    check: (gs) => gs.innovation >= 85 && gs.valuation >= 70,
  },

  // === EXIT ELIGIBILITY ===
  {
    id: 'exit_eligible',
    title: 'Exit Ready',
    description: 'Qualified for exit opportunities',
    category: 'exit',
    check: (gs) => gs.turn >= 20 && gs.valuation >= 70 && gs.market >= 60,
  },
  {
    id: 'premium_exit',
    title: 'Premium Exit Ready',
    description: 'Qualified for premium exit opportunities',
    category: 'exit',
    check: (gs) => gs.turn >= 35 && gs.valuation >= 85 && gs.market >= 75 && gs.cash >= 70,
  },
  {
    id: 'retirement_eligible',
    title: 'Retirement Ready',
    description: 'Built a legacy worthy of retirement',
    category: 'exit',
    check: (gs) => gs.turn >= 50 && gs.valuation >= 75 && gs.morale >= 65 && gs.market >= 65,
  },
];

/**
 * Check for newly achieved milestones
 * Returns array of milestones achieved this turn (not previously achieved)
 */
export function checkMilestones(gameState: GameState): Milestone[] {
  const newMilestones: Milestone[] = [];
  const achievedIds = new Set(gameState.milestonesAchieved.map(m => m.id));
  
  for (const def of MILESTONE_DEFINITIONS) {
    // Skip if already achieved
    if (achievedIds.has(def.id)) continue;
    
    // Check if milestone condition is met
    if (def.check(gameState)) {
      newMilestones.push({
        id: def.id,
        title: def.title,
        description: def.description,
        achievedAtTurn: gameState.turn,
        category: def.category,
      });
    }
  }
  
  return newMilestones;
}

/**
 * Check if player is eligible for exit scenarios
 */
export function isExitEligible(gameState: GameState): boolean {
  // Must have played at least 20 turns
  if (gameState.turn < 20) return false;
  
  // Check average pillar performance
  const avgPillars = (
    gameState.cash + 
    gameState.valuation + 
    gameState.morale + 
    gameState.market + 
    gameState.innovation
  ) / 5;
  
  return avgPillars >= 65;
}

/**
 * Determine if an exit scenario should be offered
 * Based on performance and chance
 */
export function shouldOfferExitScenario(gameState: GameState): boolean {
  if (!isExitEligible(gameState)) return false;
  
  const avgPillars = (
    gameState.cash + 
    gameState.valuation + 
    gameState.morale + 
    gameState.market + 
    gameState.innovation
  ) / 5;
  
  // Very high performance after turn 40 - 25% chance
  if (avgPillars >= 80 && gameState.turn >= 40) {
    return Math.random() < 0.25;
  }
  
  // High performance - 12% chance
  if (avgPillars >= 70) {
    return Math.random() < 0.12;
  }
  
  // Moderate performance after turn 30 - 8% chance
  if (avgPillars >= 65 && gameState.turn >= 30) {
    return Math.random() < 0.08;
  }
  
  return false;
}

/**
 * Get the appropriate exit scenario type based on game state
 */
export function getExitScenarioType(gameState: GameState): 'acquisition' | 'ipo' | 'retirement' | 'merger' {
  // Veteran CEOs with balanced success get retirement option
  if (gameState.turn >= 50 && gameState.morale >= 65) {
    return Math.random() < 0.4 ? 'retirement' : 'acquisition';
  }
  
  // Very high valuation - IPO is possible
  if (gameState.valuation >= 85 && gameState.market >= 75) {
    return Math.random() < 0.5 ? 'ipo' : 'acquisition';
  }
  
  // Market leaders might get merger offers
  if (gameState.market >= 80) {
    return Math.random() < 0.3 ? 'merger' : 'acquisition';
  }
  
  // Default to acquisition
  return 'acquisition';
}

/**
 * Get milestone progress as a percentage (for UI display)
 */
export function getMilestoneProgress(gameState: GameState): {
  total: number;
  achieved: number;
  percentage: number;
} {
  const total = MILESTONE_DEFINITIONS.length;
  const achieved = gameState.milestonesAchieved.length;
  const percentage = Math.round((achieved / total) * 100);
  
  return { total, achieved, percentage };
}


