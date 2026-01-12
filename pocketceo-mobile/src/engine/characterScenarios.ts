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
    isEventCard: true,
    eventCardType: 'crisis',
    timeLimit: 10,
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

  // === HIRED EXECUTIVE INTERACTION SCENARIOS ===
  // Direct conversations with executives you hired

  // Michelle Park (Process VP Eng) interactions
  {
    id: 'michelle_rewrite_proposal',
    characterId: 'michelle_park_vp_eng',
    title: "Michelle's Rewrite Proposal",
    description: "Your VP Engineering wants to spend Q3 rewriting the authentication system from scratch.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_vp_eng_process'],
      minTurn: 8,
    },
    details: {
      background: "Michelle scheduled a 1:1 to propose rewriting your auth system. She shows you a detailed technical debt analysis and argues current code won't scale. It's 3 months of work with zero new features.",
      considerations: "• Rewrites often take longer than planned\n• Technical debt is real but rarely fatal\n• Trust in your hire's judgment vs your instinct",
      tradeoff: "Trust the expert vs. maintain velocity."
    },
    optionA: {
      text: "Approve the rewrite",
      outcome: "Michelle's team begins the rewrite. Feature velocity drops to zero. She's energized by your trust.",
      effects: { cash: 0, valuation: -5, morale: 5, market: -10, innovation: 10 },
    },
    optionB: {
      text: "Push back, iterate instead",
      outcome: "Michelle reluctantly agrees to incremental improvements. You sense she's frustrated.",
      effects: { cash: 0, valuation: 5, morale: -5, market: 5, innovation: -5 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'michelle_park_vp_eng',
        relationshipDelta: 20,
        narrativeText: "is energized—you trusted her technical expertise"
      }],
      optionB: [{
        characterId: 'michelle_park_vp_eng',
        relationshipDelta: -10,
        narrativeText: "feels you don't trust her judgment on technical matters"
      }]
    }
  },

  {
    id: 'michelle_hiring_philosophy',
    characterId: 'michelle_park_vp_eng',
    title: "Hiring Philosophy Conflict",
    description: "Michelle wants to pass on a strong candidate because they don't have Big Tech experience.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_vp_eng_process'],
      minTurn: 11,
    },
    details: {
      background: "You've been interviewing candidates for senior engineer. Michelle wants to reject someone you really like because 'they lack Big Tech pedigree.' The candidate is brilliant but only worked at startups.",
      considerations: "• Michelle's hiring bar built Google-quality teams\n• But startups need scrappy builders too\n• Your culture is being defined",
      tradeoff: "Trust her judgment vs. hire the candidate."
    },
    optionA: {
      text: "Trust Michelle's bar",
      outcome: "Candidate rejected. Michelle feels validated. You wonder if you'll ever hire.",
      effects: { cash: 0, valuation: 5, morale: -5, market: 0, innovation: -5 },
    },
    optionB: {
      text: "Override and hire them",
      outcome: "You make the offer. Michelle's concerned about setting precedent.",
      effects: { cash: -10, valuation: 0, morale: 10, market: 0, innovation: 10 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'michelle_park_vp_eng',
        relationshipDelta: 12,
        narrativeText: "appreciates that you respect her hiring standards"
      }],
      optionB: [{
        characterId: 'michelle_park_vp_eng',
        relationshipDelta: -15,
        narrativeText: "worries you'll undermine her hiring bar regularly"
      }]
    }
  },

  // Jake Morrison (Velocity VP Eng) interactions
  {
    id: 'jake_weekend_push',
    characterId: 'jake_morrison_vp_eng',
    title: "Weekend Launch Push",
    description: "Jake wants the team to work this weekend to hit a launch deadline. Major customer depending on it.",
    urgency: 2,
    triggers: {
      requiresCommitments: ['hired_vp_eng_velocity'],
      minTurn: 9,
    },
    details: {
      background: "A major prospect will sign if you ship a feature by Monday. Jake wants everyone in this weekend. The team is already tired from last sprint. This could close a $500K deal.",
      considerations: "• Startup life sometimes requires sacrifice\n• But burnout is real and cumulative\n• Jake's culture is being tested",
      tradeoff: "Push for the deal vs. protect the team."
    },
    optionA: {
      text: "Support the weekend push",
      outcome: "Feature ships Monday. Deal closes. Three engineers burn out and start interviewing.",
      effects: { cash: 10, valuation: 10, morale: -15, market: 15, innovation: 5 },
    },
    optionB: {
      text: "Push back deadline",
      outcome: "Jake reluctantly tells customer it's 2 weeks. Deal risks falling through.",
      effects: { cash: 0, valuation: -5, morale: 10, market: -10, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'jake_morrison_vp_eng',
        relationshipDelta: 15,
        narrativeText: "appreciates that you'll do what it takes to win"
      }],
      optionB: [{
        characterId: 'jake_morrison_vp_eng',
        relationshipDelta: -12,
        narrativeText: "thinks you're losing your competitive fire"
      }]
    }
  },

  {
    id: 'jake_testing_shortcuts',
    characterId: 'jake_morrison_vp_eng',
    title: "Testing Infrastructure Debate",
    description: "Jake wants to skip building test infrastructure. 'We'll move faster without it.'",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_vp_eng_velocity'],
      minTurn: 7,
    },
    details: {
      background: "Engineers want to invest 2 sprints building automated testing. Jake argues it's premature—'We're still figuring out product-market fit. Tests will slow us down.' He's not wrong but...",
      considerations: "• Testing prevents future disasters\n• But early-stage startups need speed\n• This decision echoes for years",
      tradeoff: "Invest in quality vs. move faster."
    },
    optionA: {
      text: "Support Jake's approach",
      outcome: "No testing infrastructure. Velocity stays high. Tech debt accumulates.",
      effects: { cash: 0, valuation: 5, morale: 5, market: 10, innovation: 10 },
    },
    optionB: {
      text: "Mandate testing",
      outcome: "Team builds test infrastructure. Jake thinks you're becoming risk-averse.",
      effects: { cash: 0, valuation: 0, morale: -5, market: -5, innovation: 5 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'jake_morrison_vp_eng',
        relationshipDelta: 12,
        narrativeText: "feels you understand startup speed requirements"
      }],
      optionB: [{
        characterId: 'jake_morrison_vp_eng',
        relationshipDelta: -10,
        narrativeText: "worries you're losing sight of speed-to-market"
      }]
    }
  },

  // Robert Chen (Conservative CFO) interactions
  {
    id: 'robert_headcount_freeze',
    characterId: 'robert_chen_cfo',
    title: "Headcount Freeze Proposal",
    description: "Robert proposes a hiring freeze to extend runway. Department heads will revolt.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_cfo_conservative'],
      minTurn: 6,
    },
    details: {
      background: "Robert scheduled an urgent meeting. He wants to freeze all hiring for 6 months to extend runway from 12 to 18 months. 'We need more cushion before the next round.' Your VPs have open reqs they're counting on.",
      considerations: "• Financial prudence prevents disaster\n• But growth requires investment\n• This will impact team morale",
      tradeoff: "Extend runway vs. invest in growth."
    },
    optionA: {
      text: "Approve hiring freeze",
      outcome: "Hiring stops. VPs furious. Runway extends. Competitors keep hiring.",
      effects: { cash: 10, valuation: -5, morale: -15, market: -10, innovation: -10 },
    },
    optionB: {
      text: "Reject the freeze",
      outcome: "Hiring continues. Robert warns about runway risk. Burn stays high.",
      effects: { cash: -10, valuation: 10, morale: 5, market: 10, innovation: 5 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'robert_chen_cfo',
        relationshipDelta: 18,
        narrativeText: "is relieved you're taking financial prudence seriously"
      }],
      optionB: [{
        characterId: 'robert_chen_cfo',
        relationshipDelta: -15,
        narrativeText: "worries you don't understand the financial risks"
      }]
    }
  },

  // Priya Sharma (Growth CFO) interactions
  {
    id: 'priya_growth_acceleration',
    characterId: 'priya_sharma_cfo',
    title: "Aggressive Growth Plan",
    description: "Priya wants to triple spend next quarter to capture market opportunity. Huge bet.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_cfo_growth'],
      minTurn: 6,
    },
    details: {
      background: "Priya has a plan to triple marketing and sales spend next quarter. 'The market window is open for 6 months. After that, competitors catch up.' She's asking for $3M in additional burn to seize the moment.",
      considerations: "• Market windows close fast\n• Aggressive growth can create category winners\n• But you could also burn through runway",
      tradeoff: "Bet big on growth vs. stay disciplined."
    },
    optionA: {
      text: "Approve the plan",
      outcome: "Priya executes aggressively. Market share grows fast. Runway shrinks to 8 months.",
      effects: { cash: -20, valuation: 20, morale: 10, market: 25, innovation: 5 },
    },
    optionB: {
      text: "Scale back the plan",
      outcome: "Priya disappointed but develops 50% version. Growth slower but safer.",
      effects: { cash: -10, valuation: 10, morale: 0, market: 10, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'priya_sharma_cfo',
        relationshipDelta: 20,
        narrativeText: "is energized—you're playing to win, not just survive"
      }],
      optionB: [{
        characterId: 'priya_sharma_cfo',
        relationshipDelta: -12,
        narrativeText: "thinks you're not thinking big enough"
      }]
    }
  },

  // David Kumar (Enterprise VP Sales) interactions
  {
    id: 'david_sales_process',
    characterId: 'david_kumar_vp_sales',
    title: "Enterprise Sales Process",
    description: "David wants to implement formal MEDDIC sales methodology. Will slow down deals short-term.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_vp_sales_enterprise'],
      minTurn: 5,
    },
    details: {
      background: "David wants to train the team on MEDDIC (enterprise sales methodology). It's 2 weeks of training and will slow deals for a quarter as team adjusts. But he insists it's essential for enterprise.",
      considerations: "• Enterprise sales requires discipline\n• But training costs time and money\n• David knows this world better than you",
      tradeoff: "Invest in process vs. keep selling."
    },
    optionA: {
      text: "Approve MEDDIC training",
      outcome: "Team trains for 2 weeks. Q3 pipeline drops. Q4 closes improve 40%.",
      effects: { cash: -10, valuation: 5, morale: 0, market: -10, innovation: 0 },
    },
    optionB: {
      text: "Keep current process",
      outcome: "Team keeps selling their way. David worries about deal quality.",
      effects: { cash: 5, valuation: 0, morale: 5, market: 5, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'david_kumar_vp_sales',
        relationshipDelta: 15,
        narrativeText: "appreciates your trust in enterprise best practices"
      }],
      optionB: [{
        characterId: 'david_kumar_vp_sales',
        relationshipDelta: -12,
        narrativeText: "worries you don't understand enterprise sales"
      }]
    }
  },

  // Lisa Rodriguez (SMB VP Sales) interactions
  {
    id: 'lisa_pricing_experiment',
    characterId: 'lisa_rodriguez_vp_sales',
    title: "Aggressive Pricing Test",
    description: "Lisa wants to test 50% discount for first 3 months. Could unlock volume or train bad habits.",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_vp_sales_smb'],
      minTurn: 6,
    },
    details: {
      background: "Lisa proposes testing aggressive introductory pricing: 50% off for 3 months. 'SMB customers need to see value before they'll pay full price. We can raise it later.' Your CFO is skeptical about customers accepting price increases.",
      considerations: "• Discounting can unlock volume fast\n• But also trains customers to expect low prices\n• Hard to raise prices later",
      tradeoff: "Test aggressive pricing vs. hold the line."
    },
    optionA: {
      text: "Approve the test",
      outcome: "Signups triple. Conversion to paid uncertain. You're training a discount culture.",
      effects: { cash: -5, valuation: 5, morale: 10, market: 20, innovation: 0 },
    },
    optionB: {
      text: "Hold pricing steady",
      outcome: "Lisa frustrated but respects the decision. Growth stays steady.",
      effects: { cash: 5, valuation: 5, morale: -5, market: 5, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'lisa_rodriguez_vp_sales',
        relationshipDelta: 12,
        narrativeText: "is excited to experiment and optimize for volume"
      }],
      optionB: [{
        characterId: 'lisa_rodriguez_vp_sales',
        relationshipDelta: -8,
        narrativeText: "thinks you're not willing to experiment enough"
      }]
    }
  },

  // Samuel Okonkwo (People-First HR) interactions
  {
    id: 'samuel_unlimited_pto',
    characterId: 'samuel_okonkwo_hr',
    title: "Unlimited PTO Proposal",
    description: "Samuel wants to implement unlimited PTO policy. 'Trust-based culture attracts the best people.'",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_hr_people_first'],
      minTurn: 6,
    },
    details: {
      background: "Samuel proposes unlimited PTO. Research shows people actually take less time off under these policies, but he believes it signals trust. Some managers worry about abuse and coverage gaps.",
      considerations: "• Trust-based policies build culture\n• But can create ambiguity and abuse\n• Hard to reverse once implemented",
      tradeoff: "Trust-based flexibility vs. clear structure."
    },
    optionA: {
      text: "Implement unlimited PTO",
      outcome: "Policy launches. Culture scores rise. Some managers struggle with coverage.",
      effects: { cash: 0, valuation: 0, morale: 15, market: 0, innovation: 5 },
    },
    optionB: {
      text: "Keep structured PTO",
      outcome: "Samuel disappointed but develops generous structured policy instead.",
      effects: { cash: 0, valuation: 5, morale: 0, market: 5, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'samuel_okonkwo_hr',
        relationshipDelta: 15,
        narrativeText: "is thrilled you're building a truly trust-based culture"
      }],
      optionB: [{
        characterId: 'samuel_okonkwo_hr',
        relationshipDelta: -10,
        narrativeText: "wishes you had more faith in the team"
      }]
    }
  },

  // Angela Zhao (Performance HR) interactions
  {
    id: 'angela_stack_ranking',
    characterId: 'angela_zhao_hr',
    title: "Stack Ranking Proposal",
    description: "Angela wants to implement stack ranking. 'Bottom 10% should be managed out every year.'",
    urgency: 3,
    triggers: {
      requiresCommitments: ['hired_hr_performance'],
      minTurn: 7,
    },
    details: {
      background: "Angela proposes Amazon-style stack ranking: force managers to rate 10% of team as 'does not meet expectations' annually. 'It maintains the quality bar.' Critics call it toxic.",
      considerations: "• Forced rankings maintain performance bar\n• But can destroy collaboration and morale\n• Amazon does it; Netflix doesn't",
      tradeoff: "Forced performance bar vs. collaborative culture."
    },
    optionA: {
      text: "Implement stack ranking",
      outcome: "System launches. Performance improves. Collaboration tanks. People scared.",
      effects: { cash: 0, valuation: 15, morale: -20, market: 10, innovation: -10 },
    },
    optionB: {
      text: "Use softer approach",
      outcome: "Angela implements performance reviews without forced rankings.",
      effects: { cash: 0, valuation: 10, morale: 5, market: 5, innovation: 0 },
    },
    characterReactions: {
      optionA: [{
        characterId: 'angela_zhao_hr',
        relationshipDelta: 18,
        narrativeText: "is energized—you're serious about building a high-performance culture"
      }],
      optionB: [{
        characterId: 'angela_zhao_hr',
        relationshipDelta: -12,
        narrativeText: "thinks you're not willing to make hard decisions on performance"
      }]
    }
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

