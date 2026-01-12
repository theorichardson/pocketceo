import type { Character, CharacterRole, CharacterEmotion, CharacterReaction, GameState } from './types';

/**
 * Core character roster
 */
export const CHARACTER_DEFINITIONS: Omit<Character, 'relationship' | 'emotion' | 'isActive' | 'lastInteractionTurn' | 'interactionCount' | 'decisionsImpactingThem'>[] = [
  // Onboarding assistant (special character for industry selection)
  {
    id: 'assistant_onboarding',
    name: 'Alex',
    role: 'assistant',
    traits: {
      loyalty: 100,
      ambition: 50,
      ethics: 100,
      risk_tolerance: 50,
    },
    turnHired: -999, // Never hired in regular game
  },
  {
    id: 'alex_cofounder',
    name: 'Alex Rivera',
    role: 'cofounder',
    traits: {
      loyalty: 90,
      ambition: 70,
      ethics: 85,
      risk_tolerance: 60,
    },
    turnHired: 0,
  },
  {
    id: 'sarah_cto',
    name: 'Sarah Chen',
    role: 'cto',
    traits: {
      loyalty: 70,
      ambition: 80,
      ethics: 90,
      risk_tolerance: 40,
    },
    turnHired: 0,
  },
  {
    id: 'marcus_cfo',
    name: 'Marcus Thompson',
    role: 'cfo',
    traits: {
      loyalty: 60,
      ambition: 85,
      ethics: 60,
      risk_tolerance: 30,
    },
    turnHired: 3,
  },
  // VP Engineering candidates (hirable)
  {
    id: 'michelle_park_vp_eng',
    name: 'Dr. Michelle Park',
    role: 'vp_engineering',
    traits: {
      loyalty: 80,
      ambition: 65,
      ethics: 95,
      risk_tolerance: 25, // Low = prefers process & safety
    },
    turnHired: -1, // Set when hired
  },
  {
    id: 'jake_morrison_vp_eng',
    name: 'Jake Morrison',
    role: 'vp_engineering',
    traits: {
      loyalty: 70,
      ambition: 85,
      ethics: 75,
      risk_tolerance: 80, // High = moves fast, takes risks
    },
    turnHired: -1,
  },
  // CFO candidates (hirable)
  {
    id: 'robert_chen_cfo',
    name: 'Robert Chen',
    role: 'cfo',
    traits: {
      loyalty: 75,
      ambition: 90,
      ethics: 70,
      risk_tolerance: 35, // Conservative financially
    },
    turnHired: -1,
  },
  {
    id: 'priya_sharma_cfo',
    name: 'Priya Sharma',
    role: 'cfo',
    traits: {
      loyalty: 85,
      ambition: 70,
      ethics: 90,
      risk_tolerance: 65, // More aggressive growth mindset
    },
    turnHired: -1,
  },
  // VP Sales candidates (hirable)
  {
    id: 'david_kumar_vp_sales',
    name: 'David Kumar',
    role: 'vp_sales',
    traits: {
      loyalty: 65,
      ambition: 95,
      ethics: 65,
      risk_tolerance: 70, // Aggressive enterprise hunter
    },
    turnHired: -1,
  },
  {
    id: 'lisa_rodriguez_vp_sales',
    name: 'Lisa Rodriguez',
    role: 'vp_sales',
    traits: {
      loyalty: 80,
      ambition: 75,
      ethics: 85,
      risk_tolerance: 55, // SMB volume player
    },
    turnHired: -1,
  },
  // VP Marketing candidates (hirable)
  {
    id: 'jordan_taylor_vp_marketing',
    name: 'Jordan Taylor',
    role: 'vp_marketing',
    traits: {
      loyalty: 70,
      ambition: 85,
      ethics: 75,
      risk_tolerance: 80, // Performance marketing, data-driven
    },
    turnHired: -1,
  },
  {
    id: 'natasha_williams_vp_marketing',
    name: 'Natasha Williams',
    role: 'vp_marketing',
    traits: {
      loyalty: 85,
      ambition: 70,
      ethics: 90,
      risk_tolerance: 40, // Brand building, long-term focus
    },
    turnHired: -1,
  },
  // Head of HR candidates (hirable)
  {
    id: 'samuel_okonkwo_hr',
    name: 'Samuel Okonkwo',
    role: 'head_of_hr',
    traits: {
      loyalty: 90,
      ambition: 60,
      ethics: 95,
      risk_tolerance: 30, // People-first, empathy-driven
    },
    turnHired: -1,
  },
  {
    id: 'angela_zhao_hr',
    name: 'Angela Zhao',
    role: 'head_of_hr',
    traits: {
      loyalty: 75,
      ambition: 80,
      ethics: 70,
      risk_tolerance: 60, // Performance-driven, scale-focused
    },
    turnHired: -1,
  },
];

/**
 * Initialize characters for a new game
 */
export function initializeCharacters(turn: number): Character[] {
  return CHARACTER_DEFINITIONS
    .filter(char => char.turnHired <= turn)
    .map(char => ({
      ...char,
      relationship: 0,
      emotion: 'neutral' as CharacterEmotion,
      isActive: true,
      lastInteractionTurn: -10,
      interactionCount: 0,
      decisionsImpactingThem: [],
    }));
}

/**
 * Get character emotion based on relationship value
 */
export function getEmotionFromRelationship(relationship: number): CharacterEmotion {
  if (relationship >= 15) return 'happy';
  if (relationship >= 5) return 'content';
  if (relationship >= -4) return 'neutral';
  if (relationship >= -14) return 'frustrated';
  if (relationship >= -30) return 'angry';
  return 'betrayed';
}

/**
 * Update character relationship and emotion
 */
export function updateCharacterRelationship(
  character: Character,
  delta: number,
  reason: string
): Character {
  const newRelationship = Math.max(-100, Math.min(100, character.relationship + delta));
  const newEmotion = getEmotionFromRelationship(newRelationship);

  console.log(`[Character] ${character.name}: ${character.relationship} -> ${newRelationship} (${reason})`);

  return {
    ...character,
    relationship: newRelationship,
    emotion: newEmotion,
  };
}

/**
 * Process character reactions to a decision
 */
export function processCharacterReactions(
  gameState: GameState,
  reactions: CharacterReaction[]
): {
  updatedCharacters: Character[];
  narrativeFeedback: string[];
  triggeredFollowUps: Array<{ scenarioId: string; turn: number }>;
} {
  const updatedCharacters = [...gameState.characters];
  const narrativeFeedback: string[] = [];
  const triggeredFollowUps: Array<{ scenarioId: string; turn: number }> = [];

  reactions.forEach(reaction => {
    const charIndex = updatedCharacters.findIndex(c => c.id === reaction.characterId);
    if (charIndex === -1) return;

    const character = updatedCharacters[charIndex];

    // Update relationship
    const updated = updateCharacterRelationship(
      character,
      reaction.relationshipDelta,
      reaction.narrativeText
    );

    // Override emotion if dramatic moment
    if (reaction.emotionChange) {
      updated.emotion = reaction.emotionChange;
    }

    updatedCharacters[charIndex] = updated;
    narrativeFeedback.push(`${character.name}: ${reaction.narrativeText}`);

    // Schedule follow-up interaction if triggered
    if (reaction.triggerFollowUp) {
      triggeredFollowUps.push({
        scenarioId: reaction.triggerFollowUp.scenarioId,
        turn: gameState.turn + reaction.triggerFollowUp.delayTurns,
      });
    }
  });

  return { updatedCharacters, narrativeFeedback, triggeredFollowUps };
}

/**
 * Check if character is due for an interaction
 */
export function isCharacterDueForInteraction(
  character: Character,
  currentTurn: number,
  minTurnsSinceLastInteraction: number = 5
): boolean {
  if (!character.isActive) return false;

  const turnsSinceInteraction = currentTurn - character.lastInteractionTurn;

  // More frequent interactions if relationship is extreme
  if (Math.abs(character.relationship) > 40) {
    minTurnsSinceLastInteraction = 3;
  }

  return turnsSinceInteraction >= minTurnsSinceLastInteraction;
}

/**
 * Get character for next interaction (priority based)
 */
export function selectCharacterForInteraction(
  gameState: GameState
): Character | null {
  const eligibleCharacters = gameState.characters.filter(char =>
    isCharacterDueForInteraction(char, gameState.turn)
  );

  if (eligibleCharacters.length === 0) return null;

  // Priority: extreme relationships first, then least recently interacted
  return eligibleCharacters.sort((a, b) => {
    const aUrgency = Math.abs(a.relationship);
    const bUrgency = Math.abs(b.relationship);

    if (aUrgency !== bUrgency) return bUrgency - aUrgency;
    return a.lastInteractionTurn - b.lastInteractionTurn;
  })[0];
}

/**
 * Check if character should leave the company
 */
export function checkCharacterDeparture(character: Character): {
  shouldLeave: boolean;
  reason: string;
} {
  // Very low relationship + low loyalty = departure risk
  if (character.relationship < -40 && character.traits.loyalty < 60) {
    return {
      shouldLeave: true,
      reason: `${character.name} can't work with you anymore.`,
    };
  }

  // Betrayed emotion = immediate departure risk
  if (character.emotion === 'betrayed') {
    return {
      shouldLeave: Math.random() < 0.4, // 40% chance
      reason: `${character.name} feels betrayed and is considering leaving.`,
    };
  }

  return { shouldLeave: false, reason: '' };
}

