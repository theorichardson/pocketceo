# Implementation Plan: Characters, Narrative Threads, and Event Cards

## Overview

This plan adds three interconnected systems to deepen gameplay:
1. **Character System** - Persistent NPCs with relationships and emotions
2. **Narrative Thread System** - Multi-turn story arcs
3. **Event Card System** - Milestones and timed crisis cards

---

## Phase 1: Type Definitions & Core Data Structures

### **File: `src/engine/types.ts`** (MODIFY)

Add new types to existing file:

```typescript
// ============ CHARACTER SYSTEM ============

export type CharacterRole =
  | 'cofounder'
  | 'cto'
  | 'cfo'
  | 'head_of_product'
  | 'head_of_sales'
  | 'lead_engineer'
  | 'board_member'
  | 'investor'
  | 'mentor';

export type CharacterEmotion =
  | 'happy'        // +15 to +30 relationship
  | 'content'      // +5 to +14 relationship
  | 'neutral'      // -4 to +4 relationship
  | 'frustrated'   // -5 to -14 relationship
  | 'angry'        // -15 to -30 relationship
  | 'betrayed';    // -31 or lower relationship

export interface Character {
  id: string;                    // 'sarah_cto'
  name: string;                  // 'Sarah Chen'
  role: CharacterRole;

  // Relationship state
  relationship: number;          // -100 to 100
  emotion: CharacterEmotion;     // Derived from relationship

  // Personality traits (affect reactions)
  traits: {
    loyalty: number;             // 0-100: How forgiving they are
    ambition: number;            // 0-100: Career-driven vs company-driven
    ethics: number;              // 0-100: Principled vs pragmatic
    risk_tolerance: number;      // 0-100: Cautious vs bold
  };

  // State tracking
  isActive: boolean;             // Still at company?
  turnHired: number;             // When they joined
  turnLeft?: number;             // When they left (if applicable)

  // Interaction history
  lastInteractionTurn: number;   // Last time they had a card
  interactionCount: number;      // Total conversations
  decisionsImpactingThem: string[]; // Scenario IDs that affected them
}

export interface CharacterReaction {
  characterId: string;
  relationshipDelta: number;     // How much relationship changes
  emotionChange?: CharacterEmotion; // Override emotion if dramatic
  narrativeText: string;         // "Sarah seems disappointed in your decision"
  triggerFollowUp?: {            // Does this trigger a follow-up card?
    scenarioId: string;
    delayTurns: number;          // How many turns until it appears
  };
}

// ============ NARRATIVE THREAD SYSTEM ============

export type ThreadStatus = 'active' | 'paused' | 'completed' | 'failed';

export type ThreadType =
  | 'product_launch'
  | 'funding_round'
  | 'rivalry'
  | 'crisis'
  | 'expansion'
  | 'scandal'
  | 'partnership'
  | 'pivot';

export interface NarrativeThread {
  id: string;                    // 'product_launch_q2_2024'
  type: ThreadType;
  title: string;                 // 'Mobile App Launch'
  description: string;           // Brief summary of what's happening

  // Progress tracking
  status: ThreadStatus;
  currentStage: number;          // 0-based index into stages
  totalStages: number;           // How many stages total
  turnStarted: number;
  turnLastProgressed: number;

  // Story state
  stages: ThreadStage[];
  decisions: ThreadDecision[];   // Player choices made in this thread

  // Impact tracking
  charactersInvolved: string[];  // Character IDs
  outcomePrediction: {           // Based on choices so far
    success: number;             // 0-100 likelihood
    risks: string[];             // What could go wrong
  };

  // Completion
  isComplete: boolean;
  finalOutcome?: string;         // Narrative summary of how it ended
}

export interface ThreadStage {
  stageIndex: number;
  scenarioId: string;            // Which scenario card to show
  title: string;                 // 'Initial Planning'
  minTurnDelay: number;          // Minimum turns before this stage can appear
  maxTurnDelay: number;          // Maximum turns before forced appearance

  // Conditional appearance
  requiredDecisions?: {          // Must have made certain choices
    threadId: string;
    decisionKey: string;
    value: string;
  }[];
  requiredStats?: {              // Must meet stat thresholds
    cash?: number;
    morale?: number;
    market?: number;
  };
}

export interface ThreadDecision {
  turn: number;
  scenarioId: string;
  choice: 'A' | 'B';
  decisionKey: string;           // 'launch_scope'
  value: string;                 // 'aggressive' or 'conservative'
}

// ============ EVENT CARD SYSTEM ============

export type EventCardType = 'milestone' | 'crisis' | 'news';

export interface EventCard {
  id: string;
  type: EventCardType;

  // Display
  title: string;
  description: string;

  // Crisis-specific
  timeLimit?: number;            // Seconds to decide (crisis only)
  timeoutConsequence?: {         // What happens if time runs out
    cash: number;
    valuation: number;
    morale: number;
    market: number;
    innovation: number;
    narrativeText: string;
  };

  // Milestone-specific
  celebrationType?: 'product_launch' | 'funding' | 'press' | 'acquisition_offer';

  // Options (can be binary or custom)
  optionA: EventOption;
  optionB: EventOption;

  // Triggers
  threadId?: string;             // Associated with a narrative thread
  characterId?: string;          // Associated with a character
}

export interface EventOption {
  text: string;
  outcome: string;

  // Stat impacts
  cash: number;
  valuation: number;
  morale: number;
  market: number;
  innovation: number;

  // Character reactions
  characterReactions?: CharacterReaction[];

  // Thread impacts
  threadImpacts?: {
    threadId: string;
    progressStages?: number;     // Advance or delay thread
    changeStatus?: ThreadStatus;
  }[];

  // Custom milestone data (for quotes, etc.)
  customData?: Record<string, any>;
}

// ============ EXTEND EXISTING TYPES ============

// Extend GameState
export interface GameState {
  // ... existing properties ...

  // New properties
  characters: Character[];
  narrativeThreads: NarrativeThread[];
  pendingEventCards: PendingEventCard[]; // Scheduled events
  characterInteractionCooldowns: Map<string, number>; // characterId -> turn
}

export interface PendingEventCard {
  eventCardId: string;
  scheduledTurn: number;
  priority: number;              // Higher = shows first
  reason: string;                // Debug: why was this scheduled?
}

// Extend Scenario to optionally link to characters/threads
export interface Scenario {
  // ... existing properties ...

  // New optional properties
  characterId?: string;          // Is this a character conversation?
  threadId?: string;             // Is this part of a narrative thread?
  threadStage?: number;          // Which stage of the thread?
  isEventCard?: boolean;         // Is this an event card?
  eventCardType?: EventCardType;

  // Character reaction triggers
  characterReactions?: {         // Which characters react to this decision?
    optionA?: CharacterReaction[];
    optionB?: CharacterReaction[];
  };
}
```

---

## Phase 2: Character System Implementation

### **File: `src/engine/characters.ts`** (CREATE)

Character definitions and management:

```typescript
import type { Character, CharacterRole, CharacterEmotion, CharacterReaction, GameState } from './types';

/**
 * Core character roster
 */
export const CHARACTER_DEFINITIONS: Omit<Character, 'relationship' | 'emotion' | 'isActive' | 'lastInteractionTurn' | 'interactionCount' | 'decisionsImpactingThem'>[] = [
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
  {
    id: 'priya_product',
    name: 'Priya Sharma',
    role: 'head_of_product',
    traits: {
      loyalty: 80,
      ambition: 75,
      ethics: 80,
      risk_tolerance: 70,
    },
    turnHired: 5,
  },
  {
    id: 'david_investor',
    name: 'David Katz',
    role: 'investor',
    traits: {
      loyalty: 40,
      ambition: 95,
      ethics: 50,
      risk_tolerance: 80,
    },
    turnHired: 10,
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
  if (relationship >= 30) return 'happy';
  if (relationship >= 15) return 'content';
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
```

---

## Phase 3: Narrative Thread System

### **File: `src/engine/narrativeThreads.ts`** (CREATE)

Thread definitions and progression logic - see full implementation in codebase.

---

## Phase 4: Event Card System

### **File: `src/engine/eventCards.ts`** (CREATE)

Milestone and crisis cards - see full implementation in codebase.

---

## Phase 5: Integration with Game Engine

### **File: `src/engine/gameEngine.ts`** (MODIFY)

Update existing game engine to incorporate new systems - integrate character reactions, thread progression, and event card scheduling.

---

## Phase 6: UI Components

### Character Relationship Bar
Visual representation of character relationships with emotion colors.

### Narrative Thread Progress
Progress bars for active story arcs.

### Crisis Timer
Animated countdown timer with color transitions (green → yellow → red).

---

## Implementation Order

### **Sprint 1: Character System Foundation**
1. Add types to `types.ts`
2. Create `characters.ts` with core logic
3. Create `characterScenarios.ts` with 2-3 character conversation cards
4. Integrate into `gameEngine.ts`
5. Build `CharacterRelationshipBar` component
6. Test character reactions and relationship changes

### **Sprint 2: Narrative Threads**
1. Create `narrativeThreads.ts` with thread logic
2. Define 2-3 thread templates (product launch, funding, rival)
3. Create thread-linked scenarios in scenario library
4. Integrate thread progression into game engine
5. Build `NarrativeThreadProgress` component
6. Test multi-turn story arcs

### **Sprint 3: Event Cards & Crisis System**
1. Create `eventCards.ts`
2. Build 3-5 milestone cards
3. Build 3-5 crisis cards
4. Implement `CrisisTimer` component
5. Add timeout consequence handling
6. Integrate event scheduling into game engine
7. Test crisis pressure and milestone celebrations

### **Sprint 4: Polish & Integration**
1. Add character/thread visibility UI
2. Create character departure scenarios
3. Add thread completion celebrations
4. Balance relationship deltas
5. Test full gameplay loop with all systems
6. Mobile implementations for all components
