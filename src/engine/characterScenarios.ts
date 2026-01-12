import type { Scenario } from './types';

/**
 * Character conversation scenarios
 * These are brief, personal interactions with team members
 */
export const characterScenarios: Scenario[] = [
  // Alex (Co-founder) scenarios
  {
    id: 'alex_equity_concern',
    characterId: 'alex_cofounder',
    title: 'Co-founder Equity',
    description: 'Your co-founder Alex walks into your office. "We need to talk about equity. I\'ve been thinking about the split..."',
    urgency: 3,
    triggers: {
      minTurn: 5,
      maxTurn: 15,
    },
    details: {
      background: 'Your co-founder wants to renegotiate equity distribution.',
      considerations: 'Their feelings matter, but so does fairness and future fundraising.',
      tradeoff: 'Relationship vs ownership',
    },
    optionA: {
      text: 'Adjust split',
      outcome: 'Alex smiles. "Thank you for hearing me out. I won\'t forget this."',
      effects: {
        cash: -5,
        valuation: 0,
        morale: 10,
        market: 0,
        innovation: 5,
      },
    },
    optionB: {
      text: 'Keep current',
      outcome: 'Alex nods slowly. "I understand." They seem hurt but professional.',
      effects: {
        cash: 0,
        valuation: 0,
        morale: -5,
        market: 0,
        innovation: 0,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'alex_cofounder',
        relationshipDelta: 15,
        narrativeText: 'appreciates your willingness to listen and adjust',
      }],
      optionB: [{
        characterId: 'alex_cofounder',
        relationshipDelta: -10,
        narrativeText: 'feels dismissed and undervalued',
        triggerFollowUp: {
          scenarioId: 'alex_distance',
          delayTurns: 3,
        },
      }],
    },
  },
  {
    id: 'alex_distance',
    characterId: 'alex_cofounder',
    title: 'Growing Distance',
    description: 'Your co-founder Alex has been quiet lately. They finally approach: "I don\'t think we\'re aligned anymore."',
    urgency: 3,
    triggers: {
      minTurn: 8,
    },
    details: {
      background: 'Your relationship with your co-founder is deteriorating.',
      considerations: 'This could fracture your founding team and hurt company culture.',
      tradeoff: 'Pride vs partnership',
    },
    optionA: {
      text: 'Rebuild trust',
      outcome: 'You spend hours talking it through. It\'s a start. Alex looks relieved.',
      effects: {
        cash: 0,
        valuation: 0,
        morale: 5,
        market: 0,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Give space',
      outcome: 'Maybe space is what\'s needed. Or maybe it\'s the beginning of the end.',
      effects: {
        cash: 0,
        valuation: -5,
        morale: -10,
        market: 0,
        innovation: -5,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'alex_cofounder',
        relationshipDelta: 20,
        narrativeText: 'is relieved you\'re willing to work on this',
      }],
      optionB: [{
        characterId: 'alex_cofounder',
        relationshipDelta: -15,
        narrativeText: 'interprets this as you not caring',
      }],
    },
  },

  // Sarah (CTO) scenarios
  {
    id: 'sarah_security_warning',
    characterId: 'sarah_cto',
    title: 'Security Warning',
    description: 'Your CTO Sarah bursts in: "We need to fix these security vulnerabilities NOW. This is serious."',
    urgency: 2,
    competitorAction: 'Competitors launch while you deliberate',
    triggers: {
      minTurn: 4,
      maxTurn: 12,
    },
    details: {
      background: 'Your CTO found critical security issues in the product.',
      considerations: 'Fixing this will delay your launch but prevent potential disaster.',
      tradeoff: 'Speed vs security',
    },
    optionA: {
      text: 'Fix it now',
      outcome: 'Sarah looks relieved. "Thank you for taking this seriously. I\'ll get the team on it."',
      effects: {
        cash: -10,
        valuation: 0,
        morale: 5,
        market: -5,
        innovation: 10,
      },
    },
    optionB: {
      text: 'Ship first',
      outcome: 'Sarah\'s jaw clenches. "This is a mistake. Don\'t say I didn\'t warn you."',
      effects: {
        cash: 0,
        valuation: 5,
        morale: -10,
        market: 10,
        innovation: -5,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'sarah_cto',
        relationshipDelta: 20,
        narrativeText: 'respects your commitment to doing things right',
      }],
      optionB: [{
        characterId: 'sarah_cto',
        relationshipDelta: -25,
        narrativeText: 'is furious you\'re ignoring her expertise',
        triggerFollowUp: {
          scenarioId: 'sarah_breach',
          delayTurns: 4,
        },
      }],
    },
  },
  {
    id: 'sarah_breach',
    characterId: 'sarah_cto',
    title: 'Data Breach',
    description: 'Your CTO Sarah stands at your desk, arms crossed. "The breach I warned you about? It happened."',
    urgency: 1,
    competitorAction: 'Press is already writing the story',
    triggers: {
      minTurn: 8,
    },
    details: {
      background: 'You ignored security warnings. Now customer data has leaked.',
      considerations: 'This is a PR nightmare and could be existential. How you respond matters.',
      tradeoff: 'Accountability vs defensiveness',
    },
    optionA: {
      text: 'Apologize',
      outcome: 'You admit you should have listened. Sarah softens slightly. "Let\'s fix this together."',
      effects: {
        cash: -20,
        valuation: -15,
        morale: -5,
        market: -20,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Deflect',
      outcome: 'Sarah stares at you in disbelief. "Unbelievable." She walks out.',
      effects: {
        cash: -20,
        valuation: -20,
        morale: -20,
        market: -20,
        innovation: -10,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'sarah_cto',
        relationshipDelta: 15,
        narrativeText: 'appreciates your honesty and accountability',
      }],
      optionB: [{
        characterId: 'sarah_cto',
        relationshipDelta: -30,
        emotionChange: 'betrayed',
        narrativeText: 'loses all respect for you',
      }],
    },
  },

  // Marcus (CFO) scenario
  {
    id: 'marcus_burn_rate',
    characterId: 'marcus_cfo',
    title: 'Burn Rate Concerns',
    description: 'Your CFO Marcus pulls up a spreadsheet. "Our burn rate is unsustainable. We need to cut costs now."',
    urgency: 3,
    triggers: {
      minTurn: 5,
      pillarConditions: {
        cash: { max: 60 },
      },
    },
    details: {
      background: 'Your CFO is worried about runway and wants to implement cost controls.',
      considerations: 'Cuts could hurt morale and slow growth, but extend runway.',
      tradeoff: 'Growth vs survival',
    },
    optionA: {
      text: 'Make cuts',
      outcome: 'Marcus nods approvingly. "Prudent choice. We\'ll thank ourselves later."',
      effects: {
        cash: 15,
        valuation: -5,
        morale: -10,
        market: -5,
        innovation: 0,
      },
    },
    optionB: {
      text: 'Keep spending',
      outcome: 'Marcus looks worried. "I hope you\'re right about this. I really do."',
      effects: {
        cash: -5,
        valuation: 10,
        morale: 5,
        market: 5,
        innovation: 5,
      },
    },
    characterReactions: {
      optionA: [{
        characterId: 'marcus_cfo',
        relationshipDelta: 15,
        narrativeText: 'appreciates your financial discipline',
      }],
      optionB: [{
        characterId: 'marcus_cfo',
        relationshipDelta: -12,
        narrativeText: 'worries you\'re being reckless with company resources',
      }],
    },
  },
];

/**
 * Get available character scenarios that haven't been seen yet
 */
export function getAvailableCharacterScenarios(seenScenarioIds: string[]): Scenario[] {
  return characterScenarios.filter(scenario => !seenScenarioIds.includes(scenario.id));
}

/**
 * Get scenarios for a specific character
 */
export function getScenariosForCharacter(characterId: string, seenScenarioIds: string[]): Scenario[] {
  return characterScenarios.filter(
    scenario => scenario.characterId === characterId && !seenScenarioIds.includes(scenario.id)
  );
}

