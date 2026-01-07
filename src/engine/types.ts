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
export type ExitType = 'acquisition' | 'ipo' | 'retirement' | 'merger';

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
}

