import type { Scenario } from './types';

/**
 * Industry Selection Onboarding Scenarios
 * 
 * Simplified Flow: 
 * Step 0 (Intro) → Step 1 → Step 2 (industry type) → Product Selection → Final Confirmation → Game Start
 * 
 * The assistant character (Alex) guides the player through selecting their industry and product
 * with a slightly uncertain, friendly tone ("first day jitters").
 */

export const onboardingScenarios: Scenario[] = [
  // ============ STEP 0a: ALEX INTRODUCTION - PART 1 ============
  {
    id: 'onboarding_step0a_intro',
    title: 'Welcome',
    description: "Oh my god...\n\nYou must be the new CEO!",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresAbsentCommitments: ['onboarding_intro_step0_complete'],
    },
    optionA: {
      text: 'Yes, that\'s me',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "You nod confidently.",
      createsCommitment: 'onboarding_intro_step0_complete',
    },
    optionB: {
      text: 'You\'re damn right I am',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "You assert yourself with confidence.",
      createsCommitment: 'onboarding_intro_step0_complete',
    },
  },

  // ============ STEP 0b: ALEX INTRODUCTION - PART 2 ============
  {
    id: 'onboarding_step0b_intro',
    title: 'Welcome',
    description: "It's my first day too you know...\n\nI'm super nervous",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresCommitments: ['onboarding_intro_step0_complete'],
      requiresAbsentCommitments: ['onboarding_intro_step1_complete'],
    },
    optionA: {
      text: 'Who are you again?',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "You make a quizzical look.",
      createsCommitment: 'onboarding_intro_step1_complete',
    },
    optionB: {
      text: 'Ahem, nice to meet you...',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Who is this person?",
      createsCommitment: 'onboarding_intro_step1_complete',
    },
  },

  // ============ STEP 0c: ALEX INTRODUCTION - PART 3 ============
  {
    id: 'onboarding_step0c_alex_intro',
    title: 'Your Assistant',
    description: "Oops, I'm getting ahead of myself.\n\nI'm Alex, I'll be your assistant!",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresCommitments: ['onboarding_intro_step1_complete'],
      requiresAbsentCommitments: ['onboarding_intro_step2_complete'],
    },
    optionA: {
      text: 'Now we\'re getting somewhere',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Alex looks sheepish.",
      createsCommitment: 'onboarding_intro_step2_complete',
    },
    optionB: {
      text: 'Everything okay, Alex?',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Alex takes a deep breath.",
      createsCommitment: 'onboarding_intro_step2_complete',
    },
  },

  // ============ STEP 1: INITIAL INDUSTRY SELECTION ============
  {
    id: 'onboarding_step1_industry',
    title: 'Getting Started',
    description: "You see, I applied to so many jobs I lost track...\n\nAre we a tech company or do we sell physical products?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresCommitments: ['onboarding_intro_step2_complete'],
      requiresAbsentCommitments: ['onboarding_tech_path', 'onboarding_physical_path'],
    },
    optionA: {
      text: 'Tech company',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Right, tech company...",
      createsCommitment: 'onboarding_tech_path',
    },
    optionB: {
      text: 'Physical products',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Physical products, got it...",
      createsCommitment: 'onboarding_physical_path',
    },
  },

  // ============ STEP 2a: TECH PATH - Software vs Media ============
  {
    id: 'onboarding_step2a_tech_type',
    title: 'Tech Company Type',
    description: "Ah yes!\n\nRemind me, are we a software company, or a media company?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step1_industry', choice: 'A' },
    },
    optionA: {
      text: 'Software company',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Software company, perfect...",
      createsCommitment: 'onboarding_industry_tech_startup',
    },
    optionB: {
      text: 'Media company',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Media company, that makes sense...",
      createsCommitment: 'onboarding_industry_media_company',
    },
  },

  // ============ STEP 2b: PHYSICAL PATH - E-commerce vs Manufacturing ============
  {
    id: 'onboarding_step2b_physical_type',
    title: 'Physical Products',
    description: "Right!\n\nAre we an e-commerce brand or a manufacturing company?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step1_industry', choice: 'B' },
    },
    optionA: {
      text: 'E-commerce brand',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "E-commerce brand, got it!",
      createsCommitment: 'onboarding_industry_ecommerce',
    },
    optionB: {
      text: 'Manufacturing company',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Manufacturing company, makes sense...",
      createsCommitment: 'onboarding_industry_manufacturing',
    },
  },

  // ============ PRODUCT SELECTION: TECH STARTUP ============
  {
    id: 'onboarding_product_tech',
    title: 'Our Product',
    description: "What's our product again?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step2a_tech_type', choice: 'A' },
    },
    optionA: {
      text: 'A dating app for the elderly',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Dating app for the elderly! Yes!",
      createsCommitment: 'onboarding_product_dating_app_elderly',
    },
    optionB: {
      text: 'Instagram for pet photos only',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Instagram for pet photos! Of course!",
      createsCommitment: 'onboarding_product_instagram_pets',
    },
  },

  // ============ PRODUCT SELECTION: MEDIA COMPANY ============
  {
    id: 'onboarding_product_media',
    title: 'Our Content',
    description: "What's our product again?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step2a_tech_type', choice: 'B' },
    },
    optionA: {
      text: 'Documentaries about fish',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Fish documentaries! Yes!",
      createsCommitment: 'onboarding_product_fish_documentaries',
    },
    optionB: {
      text: 'A streaming service for pets',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Streaming for pets! Exactly!",
      createsCommitment: 'onboarding_product_pet_streaming',
    },
  },

  // ============ PRODUCT SELECTION: E-COMMERCE ============
  {
    id: 'onboarding_product_ecommerce',
    title: 'Our Product',
    description: "What's our product again?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step2b_physical_type', choice: 'A' },
    },
    optionA: {
      text: 'Mushroom-based energy drinks',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Mushroom energy drinks! Right!",
      createsCommitment: 'onboarding_product_mushroom_drinks',
    },
    optionB: {
      text: 'Bee venom foot cream',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Bee venom foot cream! That's it!",
      createsCommitment: 'onboarding_product_bee_venom_cream',
    },
  },

  // ============ PRODUCT SELECTION: MANUFACTURING ============
  {
    id: 'onboarding_product_manufacturing',
    title: 'Our Product',
    description: "What's our product again?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_step2b_physical_type', choice: 'B' },
    },
    optionA: {
      text: 'Smart toilet seats',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Smart toilet seats! Of course!",
      createsCommitment: 'onboarding_product_smart_toilet_seats',
    },
    optionB: {
      text: 'Sustainable rubber gloves',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sustainable rubber gloves! Yes!",
      createsCommitment: 'onboarding_product_sustainable_rubber_gloves',
    },
  },

  // ============ FINAL CONFIRMATION: TECH + DATING APP ============
  {
    id: 'onboarding_final_tech_dating',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a software company making a dating app for the elderly. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_tech', choice: 'A' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: TECH + PET INSTAGRAM ============
  {
    id: 'onboarding_final_tech_pets',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a software company making Instagram for pet photos only. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_tech', choice: 'B' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: MEDIA + FISH DOCS ============
  {
    id: 'onboarding_final_media_fish',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a media company making documentaries about fish. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_media', choice: 'A' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: MEDIA + PET STREAMING ============
  {
    id: 'onboarding_final_media_pets',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a media company making a streaming service for pets. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_media', choice: 'B' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: ECOMMERCE + MUSHROOM DRINKS ============
  {
    id: 'onboarding_final_ecommerce_mushroom',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're an e-commerce brand selling mushroom-based energy drinks. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_ecommerce', choice: 'A' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: ECOMMERCE + BEE VENOM CREAM ============
  {
    id: 'onboarding_final_ecommerce_bee',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're an e-commerce brand selling bee venom foot cream. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_ecommerce', choice: 'B' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: MANUFACTURING + SMART TOILET SEATS ============
  {
    id: 'onboarding_final_manufacturing_toilet',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a manufacturing company making smart toilet seats. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_manufacturing', choice: 'A' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CONFIRMATION: MANUFACTURING + RUBBER GLOVES ============
  {
    id: 'onboarding_final_manufacturing_gloves',
    title: 'Ready to Start?',
    description: "I remember!\n\nWe're a manufacturing company making sustainable rubber gloves. Ready to get started?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      followsDecision: { scenarioId: 'onboarding_product_manufacturing', choice: 'B' },
    },
    optionA: {
      text: "Yes, let's go",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Great! Let's build something amazing.",
      createsCommitment: 'onboarding_confirmed',
    },
    optionB: {
      text: "No, that's not right",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Sorry about that, let me try again...",
      createsCommitment: 'onboarding_restart',
    },
  },

  // ============ FINAL CARD: GETTING STARTED ============
  {
    id: 'onboarding_final_getting_started',
    title: 'Getting Started',
    description: "I hear this place has been a bit of a mess lately.\n\nBest of luck!",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresCommitments: ['onboarding_confirmed'],
      requiresAbsentCommitments: ['onboarding_complete'],
    },
    optionA: {
      text: "I've got my work cut out for me",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Time to roll up your sleeves and get to work!",
      createsCommitment: 'onboarding_complete',
    },
    optionB: {
      text: 'Here goes nothing',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "You take a deep breath and step into the CEO role.",
      createsCommitment: 'onboarding_complete',
    },
  },

  // ============ RESTART SCENARIO ============
  {
    id: 'onboarding_restart',
    title: 'Starting Over',
    description: "Sorry about that, let me try again.\n\nAre we a tech company or do we sell physical products?",
    urgency: 99,
    isOnboardingScenario: true,
    characterId: 'assistant_onboarding',
    triggers: {
      minTurn: 0,
      probability: 1.0,
      requiresCommitments: ['onboarding_restart'],
    },
    optionA: {
      text: 'Tech company',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Right, tech company...",
      createsCommitment: 'onboarding_tech_path',
    },
    optionB: {
      text: 'Physical products',
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Physical products, got it...",
      createsCommitment: 'onboarding_physical_path',
    },
  },
];
