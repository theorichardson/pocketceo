// Type definitions for the CEO Game Engine

// ============ INDUSTRY SELECTION SYSTEM ============

export type IndustryType = 'tech_startup' | 'ecommerce' | 'media_company' | 'manufacturing';

export interface IndustrySelection {
  industry: IndustryType;
  product: string; // e.g., "A dating app for the elderly"
}

// ============ CORE GAME TYPES ============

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
  hiresCharacter?: string; // Character ID that gets hired if this option is chosen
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
  
  // Event card integration (new)
  isEventCard?: boolean;         // Is this an event card?
  eventCardType?: EventCardType; // Type of event card
  timeLimit?: number;            // Seconds to decide (crisis cards)
  celebrationType?: string;      // Type of celebration (milestone cards)
  
  // Industry selection integration (new)
  isOnboardingScenario?: boolean; // Is this part of the industry selection flow?
  industryTags?: IndustryType[];  // Which industries is this scenario compatible with?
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
  
  // Narrative context tracking for consistency (NEW)
  narrativeContext: {
    fundingPhilosophy?: 'independent' | 'vc_backed' | 'growth_aggressive'; // Track funding stance
    productStrategy?: 'excellence' | 'growth' | 'platform' | 'multi_product'; // Track product focus
    cultureType?: 'people_first' | 'performance' | 'balanced'; // Track culture approach
    growthStage?: 'early' | 'scaling' | 'mature'; // Track company maturity
    addressedThemes: Set<string>; // Track themes already addressed: 'burnout', 'profitability', etc.
    repeatableScenarioCounts: Map<string, number>; // Count how many times repeatable scenarios appeared
    executiveOverrides: Map<string, string[]>; // Track when we override exec decisions: characterId -> [scenarioIds]
    hiredRoles: Set<string>; // Track which executive roles are filled: 'vp_engineering', 'cfo', etc.
  };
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
  
  // Event card system (new)
  pendingEventCards: PendingEventCard[]; // Scheduled events
  
  // Industry selection (new)
  industrySelection?: IndustrySelection; // Selected industry and product
  
  // Current UI state (for save/resume)
  currentScenarioId?: string;          // The scenario currently being displayed
  currentScenarioShownAt?: number;     // Timestamp when scenario was first shown (for crisis timers)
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
  | 'mentor'
  | 'vp_engineering'
  | 'vp_sales'
  | 'vp_marketing'
  | 'head_of_hr'
  | 'assistant'; // Onboarding assistant character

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
    effects: PillarEffects;
    narrativeText: string;
  };

  // Milestone-specific
  celebrationType?: 'product_launch' | 'funding' | 'press' | 'acquisition_offer' | 'team_milestone';

  // Triggers
  triggers: ScenarioTriggers;
  
  // Options (can be binary or just acknowledgment for milestones)
  optionA: ScenarioOption;
  optionB?: ScenarioOption;      // Optional for milestone cards (just acknowledge)

  // Character reactions
  characterReactions?: {
    optionA?: CharacterReaction[];
    optionB?: CharacterReaction[];
  };
}

export interface PendingEventCard {
  eventCardId: string;
  scheduledTurn: number;
  priority: number;              // Higher = shows first
  reason: string;                // Debug: why was this scheduled?
}

