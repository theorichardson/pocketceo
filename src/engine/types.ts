// Type definitions for the CEO Game Engine

export interface PillarEffects {
  cash: number;
  valuation: number;
  morale: number;
  market: number;
  innovation: number;
}

export interface ConsequenceChain {
  scenarioId: string; // What scenario to queue
  delay: number; // Appears in N turns
  probability: number; // 0.0-1.0 chance it actually appears
  modifyEffects?: { [key: string]: number }; // Adjust immediate effects based on state
}

// Exit types for ending the game successfully
export type ExitType = 'acquisition' | 'ipo' | 'retirement' | 'merger' | 'legendary_ceo';

export interface ScenarioOption {
  text: string;
  effects: PillarEffects;
  outcome: string; // Immediate result text
  consequences?: ConsequenceChain; // What happens later
  createsCommitment?: string;
  endsGame?: boolean; // If true, choosing this option ends the game (exit scenario)
  exitType?: ExitType; // Type of exit if endsGame is true
}

export interface ScenarioTriggers {
  minTurn?: number;
  maxTurn?: number;
  pillarConditions?: { [key: string]: { min?: number; max?: number } };
  requiresCommitments?: string[]; // e.g., ["has_vc_backing"]
  requiresAbsentCommitments?: string[]; // e.g., ["has_acquired_competitor"]
  followsDecision?: { scenarioId: string; choice: "A" | "B" }; // Direct chain
  probability?: number; // Base weight (default: 1.0)
}

// Preset details shown when swiping up (before AI analysis)
export interface ScenarioDetails {
  background: string;      // What led to this situation
  considerations: string;  // Key factors to weigh (bullet points)
  tradeoff: string;        // Core tension in 2-4 words
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  urgency: number; // Countdown timer (2-4 typical)
  competitorAction?: string; // Warning message if delayed
  repeatable?: boolean; // Can this scenario appear multiple times? (default: false)
  
  // When this scenario can appear
  triggers: ScenarioTriggers;
  
  // Preset details for expanded view
  details?: ScenarioDetails;
  
  optionA: ScenarioOption;
  optionB: ScenarioOption;
  
  // Character system integration (new)
  characterId?: string;          // Is this a character conversation?
  characterReactions?: {         // Which characters react to this decision?
    optionA?: CharacterReaction[];
    optionB?: CharacterReaction[];
  };
}

// Milestone system for tracking player achievements
export type MilestoneCategory = 'funding' | 'revenue' | 'team' | 'product' | 'market' | 'exit' | 'survival';

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achievedAtTurn: number;
  category: MilestoneCategory;
}

export interface DecisionPattern {
  avgDeliberationTime: number; // Time points spent per decision
  fastDecisions: number; // Count of decisions made without deliberation
  riskTolerance: "high" | "medium" | "low"; // Inferred from choices
}

export interface HiddenState {
  // Momentum affects future gains/losses (-5 to +5 per pillar)
  momentum: {
    cash: number;
    valuation: number;
    morale: number;
    market: number;
    innovation: number;
  };
  
  // Commitments are binary flags from past decisions
  commitments: Set<string>; // e.g., "has_vc_backing", "remote_first", "premium_pricing"
  
  // Track decision patterns for archetype emergence
  decisionPatterns: DecisionPattern;
}

export interface PendingConsequence {
  scenarioId: string;
  appearsAtTurn: number;
  probability: number;
  triggeredBy: string; // Which decision created this
}

export interface DecisionHistoryEntry {
  scenarioId: string;
  choice: "A" | "B";
  turn: number;
  deliberationCost: number;
}

export interface ScenarioHistoryEntry {
  scenarioId: string;
  turn: number;
}

export interface GameState {
  // Visible pillars
  cash: number;
  valuation: number;
  morale: number;
  market: number;
  innovation: number;
  
  // Metadata
  turn: number;
  timePoints: number;
  
  // History
  scenarioHistory: ScenarioHistoryEntry[];
  decisionHistory: DecisionHistoryEntry[];
  
  // Hidden state
  hidden: HiddenState;
  
  // Queued future scenarios
  pendingConsequences: PendingConsequence[];
  
  // Flags
  gameOver: boolean;
  victory: boolean;
  
  // Persistence & Narrative (new)
  narrativeSummary: string[];      // Rolling narrative of recent turns
  milestonesAchieved: Milestone[]; // Achieved milestones
  sessionCount: number;            // How many times player has returned
  lastPlayedAt: number;            // Timestamp for session summaries
  
  // Exit state (new)
  exitType?: ExitType;             // How the game ended (if successful exit)
  
  // Character system (new)
  characters: Character[];
}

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
