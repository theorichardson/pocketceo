import type { Scenario } from './types';

/**
 * Event Cards: Milestone celebrations and crisis decisions
 */

// ============ MILESTONE CARDS ============
// These celebrate player achievements with single-option acknowledgment

export const milestoneCards: Scenario[] = [
  {
    id: 'milestone_first_revenue',
    isEventCard: true,
    eventCardType: 'milestone',
    celebrationType: 'product_launch',
    title: 'First Revenue!',
    description: 'You just made your first sale! The team is celebrating. This is what you\'ve been working towards.',
    urgency: 1,
    triggers: {
      minTurn: 3,
      pillarConditions: {
        cash: { min: 55 },
      },
    },
    optionA: {
      text: 'Celebrate with team',
      outcome: 'You gather everyone for a toast. This is just the beginning.',
      effects: {
        cash: 5,
        valuation: 5,
        morale: 15,
        market: 5,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Keep pushing',
      outcome: 'One sale is good, but you need momentum. Back to work.',
      effects: {
        cash: 0,
        valuation: 0,
        morale: 5,
        market: 10,
        innovation: 5,
      },
    },
  },
  {
    id: 'milestone_team_10',
    isEventCard: true,
    eventCardType: 'milestone',
    celebrationType: 'team_milestone',
    title: 'Team of 10',
    description: 'You just hired your 10th employee. You\'re no longer a tiny startup - you\'re a real company now.',
    urgency: 1,
    triggers: {
      minTurn: 8,
      pillarConditions: {
        morale: { min: 60 },
        cash: { min: 50 },
      },
    },
    optionA: {
      text: 'Host team dinner',
      outcome: 'Everyone bonds over dinner. The team feels like family.',
      effects: {
        cash: -5,
        valuation: 0,
        morale: 20,
        market: 0,
        innovation: 5,
      },
    },
    optionB: {
      text: 'Send thank-you note',
      outcome: 'A heartfelt message goes a long way. They appreciate it.',
      effects: {
        cash: 0,
        valuation: 0,
        morale: 10,
        market: 0,
        innovation: 0,
      },
    },
  },
  {
    id: 'milestone_press_coverage',
    isEventCard: true,
    eventCardType: 'milestone',
    celebrationType: 'press',
    title: 'TechCrunch Feature',
    description: 'TechCrunch just published a feature about your company. Traffic is spiking!',
    urgency: 1,
    triggers: {
      minTurn: 10,
      pillarConditions: {
        market: { min: 65 },
        valuation: { min: 60 },
      },
    },
    optionA: {
      text: 'Capitalize on buzz',
      outcome: 'You launch a marketing campaign while attention is high.',
      effects: {
        cash: -10,
        valuation: 15,
        morale: 10,
        market: 20,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Stay focused',
      outcome: 'PR is nice, but product matters more. Back to building.',
      effects: {
        cash: 0,
        valuation: 5,
        morale: 5,
        market: 10,
        innovation: 10,
      },
    },
  },
];

// ============ CRISIS CARDS ============
// These require quick decisions under time pressure

export const crisisCards: Scenario[] = [
  {
    id: 'crisis_server_outage',
    isEventCard: true,
    eventCardType: 'crisis',
    timeLimit: 10,  // 10 seconds to decide
    title: 'Server Outage',
    description: 'Your servers just crashed. Customers are locked out. Every second counts.',
    urgency: 1,
    competitorAction: 'Competitors gaining your customers',
    triggers: {
      minTurn: 5,
      pillarConditions: {
        market: { min: 45 },
      },
    },
    optionA: {
      text: 'Emergency rollback',
      outcome: 'You revert to the old version. Stable but slow. Customers are back.',
      effects: {
        cash: -15,
        valuation: -5,
        morale: -10,
        market: -10,
        innovation: -5,
      },
    },
    optionB: {
      text: 'Fix forward fast',
      outcome: 'You push a hotfix. Risky but keeps momentum. It works!',
      effects: {
        cash: -20,
        valuation: 0,
        morale: 5,
        market: -5,
        innovation: 10,
      },
    },
  },
  {
    id: 'crisis_competitor_launch',
    isEventCard: true,
    eventCardType: 'crisis',
    timeLimit: 10,  // 10 seconds to decide
    title: 'Competitor Launches',
    description: 'Your biggest rival just announced a product identical to yours. They\'re well-funded. What do you do?',
    urgency: 1,
    competitorAction: 'They\'re stealing market share now',
    triggers: {
      minTurn: 8,
      pillarConditions: {
        market: { min: 50 },
        valuation: { min: 45 },
      },
    },
    optionA: {
      text: 'Cut prices aggressively',
      outcome: 'You slash prices to undercut them. Risky for margins.',
      effects: {
        cash: -10,
        valuation: -10,
        morale: -5,
        market: 15,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Double down on quality',
      outcome: 'You focus on being better, not cheaper. The long game.',
      effects: {
        cash: -15,
        valuation: 5,
        morale: 10,
        market: 5,
        innovation: 15,
      },
    },
  },
  {
    id: 'crisis_key_employee_offer',
    isEventCard: true,
    eventCardType: 'crisis',
    timeLimit: 10,  // 10 seconds to decide
    title: 'Key Employee Poached',
    description: 'Your top engineer just got a huge offer from Google. They\'re asking you to match it or they walk.',
    urgency: 1,
    competitorAction: 'They\'re considering the offer seriously',
    triggers: {
      minTurn: 6,
      pillarConditions: {
        morale: { min: 40 },
        cash: { min: 35 },
      },
    },
    optionA: {
      text: 'Match the offer',
      outcome: 'You match it. Expensive, but they stay. Worth it?',
      effects: {
        cash: -20,
        valuation: 0,
        morale: 15,
        market: 0,
        innovation: 10,
      },
    },
    optionB: {
      text: 'Let them go',
      outcome: 'You wish them well. Others are worried now.',
      effects: {
        cash: 0,
        valuation: -5,
        morale: -15,
        market: 0,
        innovation: -15,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'sarah_cto',
        relationshipDelta: 15,
        narrativeText: 'appreciates you fighting to keep the team together',
      }],
      optionB: [{
        characterId: 'sarah_cto',
        relationshipDelta: -20,
        narrativeText: 'is disappointed you didn\'t fight harder',
      }],
    },
  },
  {
    id: 'crisis_funding_drying_up',
    isEventCard: true,
    eventCardType: 'crisis',
    timeLimit: 10,  // 10 seconds to decide
    title: 'Cash Crunch',
    description: 'You\'re burning through cash faster than expected. You have 2 months runway. Act now.',
    urgency: 1,
    competitorAction: 'Runway is decreasing daily',
    triggers: {
      minTurn: 10,
      pillarConditions: {
        cash: { max: 40 },
      },
    },
    optionA: {
      text: 'Emergency fundraise',
      outcome: 'You scramble for investors. Desperate terms, but you survive.',
      effects: {
        cash: 25,
        valuation: -15,
        morale: -10,
        market: 0,
        innovation: -5,
      },
    },
    optionB: {
      text: 'Lay off 30% of staff',
      outcome: 'Painful cuts extend runway. Morale tanks. Survivors worried.',
      effects: {
        cash: 15,
        valuation: -10,
        morale: -25,
        market: -10,
        innovation: -10,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'marcus_cfo',
        relationshipDelta: 10,
        narrativeText: 'respects your willingness to dilute rather than cut people',
      }],
      optionB: [{
        characterId: 'marcus_cfo',
        relationshipDelta: -15,
        narrativeText: 'thinks the layoffs were too harsh',
      }],
    },
  },
];

/**
 * Get all event cards
 */
export const allEventCards: Scenario[] = [...milestoneCards, ...crisisCards];

/**
 * Schedule milestone cards based on achievements
 */
export function checkForMilestoneCards(
  turn: number,
  cash: number,
  valuation: number,
  morale: number,
  market: number,
  innovation: number,
  seenCardIds: string[]
): Scenario | null {
  const eligibleCards = milestoneCards.filter(card => {
    // Already seen
    if (seenCardIds.includes(card.id)) return false;
    
    // Check triggers
    if (card.triggers.minTurn && turn < card.triggers.minTurn) return false;
    
    if (card.triggers.pillarConditions) {
      const conditions = card.triggers.pillarConditions;
      if (conditions.cash?.min && cash < conditions.cash.min) return false;
      if (conditions.valuation?.min && valuation < conditions.valuation.min) return false;
      if (conditions.morale?.min && morale < conditions.morale.min) return false;
      if (conditions.market?.min && market < conditions.market.min) return false;
      if (conditions.innovation?.min && innovation < conditions.innovation.min) return false;
    }
    
    return true;
  });
  
  // Return highest priority eligible card
  return eligibleCards.length > 0 ? eligibleCards[0] : null;
}

/**
 * Randomly trigger crisis cards based on game state
 */
export function checkForCrisisCards(
  turn: number,
  cash: number,
  valuation: number,
  morale: number,
  market: number,
  innovation: number,
  seenCardIds: string[]
): Scenario | null {
  // TESTING: Force a crisis on turn 3 if none have been seen yet
  const hasSeenAnyCrisis = seenCardIds.some(id => id.startsWith('crisis_'));
  if (turn === 3 && !hasSeenAnyCrisis) {
    // Force the server outage crisis (easiest to trigger)
    const serverCrisis = crisisCards.find(c => c.id === 'crisis_server_outage');
    if (serverCrisis) return serverCrisis;
  }
  
  // Crisis cards have a low random chance each turn
  const CRISIS_BASE_CHANCE = 0.15; // 15% chance per turn
  
  if (Math.random() > CRISIS_BASE_CHANCE) return null;
  
  const eligibleCards = crisisCards.filter(card => {
    // Already seen
    if (seenCardIds.includes(card.id)) return false;
    
    // Check triggers
    if (card.triggers.minTurn && turn < card.triggers.minTurn) return false;
    
    if (card.triggers.pillarConditions) {
      const conditions = card.triggers.pillarConditions;
      if (conditions.cash?.min && cash < conditions.cash.min) return false;
      if (conditions.cash?.max && cash > conditions.cash.max) return false;
      if (conditions.valuation?.min && valuation < conditions.valuation.min) return false;
      if (conditions.morale?.min && morale < conditions.morale.min) return false;
      if (conditions.market?.min && market < conditions.market.min) return false;
    }
    
    return true;
  });
  
  // Return random eligible crisis
  return eligibleCards.length > 0 
    ? eligibleCards[Math.floor(Math.random() * eligibleCards.length)]
    : null;
}

