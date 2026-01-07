import type { Scenario } from './types';

/**
 * Curated scenario library with consequence chains
 * 
 * Consequence Chains:
 * 1. VC Funding Path: vc_funding_initial → board_demands_hiring → culture_dilution_crisis/board_conflict
 *                     OR → competitor_war_chest → desperate_vc_terms
 * 2. Product Quality Path: product_launch_decision → buggy_product_backlash/competitor_overtakes
 * 3. Team Health Path: employee_burnout → mass_attrition/recovery_morale_boost
 */

export const scenarioLibrary: Scenario[] = [
  // === EARLY GAME SCENARIOS ===
  {
    id: "first_customer_win",
    title: "First Major Customer Win",
    description: "You just closed your first significant customer! Team is celebrating. Now you need to decide how to leverage this momentum.",
    urgency: 4,
    triggers: {
      minTurn: 0,
      probability: 1.5
    },
    optionA: {
      text: "Focus on customer success",
      effects: { cash: 5, valuation: 5, morale: 10, market: 10, innovation: -5 },
      outcome: "Customer thrilled. Reference secured. Product development slows."
    },
    optionB: {
      text: "Use as proof point for sales",
      effects: { cash: 10, valuation: 10, morale: 0, market: 15, innovation: -10 },
      outcome: "Sales pipeline growing. Customer feels neglected."
    }
  },
  
  {
    id: "team_formation",
    title: "First Key Hire Decision",
    description: "You have budget for one critical hire. Sales leader wants a closer, CTO wants a senior engineer, you need both.",
    urgency: 3,
    triggers: {
      minTurn: 0,
      probability: 1.5
    },
    optionA: {
      text: "Hire senior engineer",
      effects: { cash: -10, valuation: 5, morale: 10, market: -5, innovation: 15 },
      outcome: "Product velocity increases. Sales struggles continue."
    },
    optionB: {
      text: "Hire sales closer",
      effects: { cash: 5, valuation: 10, morale: -5, market: 15, innovation: -10 },
      outcome: "Revenue accelerating. Technical debt accumulating."
    }
  },
  
  {
    id: "initial_strategy",
    title: "Strategic Focus Decision",
    description: "Advisors pushing you to pick a lane: product excellence, market dominance, or technical innovation. Can't do all three.",
    urgency: 3,
    triggers: {
      minTurn: 1,
      probability: 1.3
    },
    optionA: {
      text: "Product excellence focus",
      effects: { cash: -5, valuation: 5, morale: 10, market: 5, innovation: 10 },
      outcome: "Quality-first culture established. Slower growth.",
      createsCommitment: "product_excellence"
    },
    optionB: {
      text: "Market dominance focus",
      effects: { cash: 5, valuation: 10, morale: -5, market: 15, innovation: -5 },
      outcome: "Aggressive growth trajectory. Quality concerns emerge.",
      createsCommitment: "growth_first"
    }
  },
  
  // === FUNDING SCENARIOS ===
  {
    id: "vc_funding_initial",
    title: "Investor Meeting",
    description: "Major VC wants to invest $50M, but demands 2 board seats and aggressive growth targets.",
    urgency: 4,
    competitorAction: "Rival just closed $40M Series B",
    triggers: {
      minTurn: 2,
      pillarConditions: { cash: { max: 50 } },
      probability: 2.0
    },
    optionA: {
      text: "Take the money",
      effects: { cash: 15, valuation: 10, morale: -5, market: 5, innovation: 5 },
      outcome: "Cash secured. Board pressure begins.",
      createsCommitment: "has_vc_backing",
      consequences: {
        scenarioId: "board_demands_hiring",
        delay: 3,
        probability: 0.8
      }
    },
    optionB: {
      text: "Stay independent",
      effects: { cash: -5, valuation: 5, morale: 10, market: 0, innovation: -5 },
      outcome: "Team values autonomy. Growth slows.",
      createsCommitment: "bootstrapped",
      consequences: {
        scenarioId: "competitor_war_chest",
        delay: 4,
        probability: 0.6
      }
    }
  },
  
  {
    id: "board_demands_hiring",
    title: "Board Pressure: Aggressive Hiring",
    description: "Your board demands you triple the team in 6 months to hit growth targets.",
    urgency: 2,
    competitorAction: "Competitors scaling rapidly",
    triggers: {
      requiresCommitments: ["has_vc_backing"],
      followsDecision: { scenarioId: "vc_funding_initial", choice: "A" }
    },
    optionA: {
      text: "Hire aggressively",
      effects: { cash: -15, valuation: 10, morale: -10, market: 10, innovation: 5 },
      outcome: "Rapid hiring. Culture strain visible.",
      consequences: {
        scenarioId: "culture_dilution_crisis",
        delay: 2,
        probability: 0.7
      }
    },
    optionB: {
      text: "Push back on board",
      effects: { cash: -5, valuation: -10, morale: 5, market: 0, innovation: 0 },
      outcome: "Maintained pace. Board tension grows.",
      consequences: {
        scenarioId: "board_conflict",
        delay: 3,
        probability: 0.9
      }
    }
  },
  
  {
    id: "culture_dilution_crisis",
    title: "Culture Breakdown",
    description: "Original team members complain new hires don't share company values. Cliques forming.",
    urgency: 2,
    triggers: {
      requiresCommitments: ["has_vc_backing"]
    },
    optionA: {
      text: "Intensive culture onboarding",
      effects: { cash: -10, valuation: 0, morale: 10, market: -5, innovation: 5 },
      outcome: "Slow integration. Short-term friction."
    },
    optionB: {
      text: "Let teams self-organize",
      effects: { cash: 0, valuation: 5, morale: -10, market: 5, innovation: -5 },
      outcome: "Fast execution. Cultural fragmentation."
    }
  },
  
  {
    id: "board_conflict",
    title: "Board Showdown",
    description: "Lead investor threatens to replace you if targets aren't met next quarter.",
    urgency: 1,
    competitorAction: "Board exploring CEO replacements",
    triggers: {
      requiresCommitments: ["has_vc_backing"]
    },
    optionA: {
      text: "Commit to aggressive targets",
      effects: { cash: 5, valuation: -5, morale: -15, market: 10, innovation: -10 },
      outcome: "Bought time. Team under pressure."
    },
    optionB: {
      text: "Stand your ground",
      effects: { cash: -10, valuation: -15, morale: 10, market: -5, innovation: 5 },
      outcome: "Maintained vision. Board relationship strained."
    }
  },
  
  {
    id: "competitor_war_chest",
    title: "Competitor Raises Mega-Round",
    description: "Your competitor just raised $100M and is hiring aggressively from top companies.",
    urgency: 3,
    competitorAction: "Competitor launching aggressive expansion",
    triggers: {
      requiresAbsentCommitments: ["has_vc_backing"],
      pillarConditions: { market: { max: 60 } }
    },
    optionA: {
      text: "Seek emergency funding",
      effects: { cash: 10, valuation: 5, morale: -5, market: 0, innovation: 0 },
      outcome: "Fundraise initiated. Desperation visible.",
      createsCommitment: "fundraising_mode",
      consequences: {
        scenarioId: "desperate_vc_terms",
        delay: 2,
        probability: 0.8
      }
    },
    optionB: {
      text: "Compete on differentiation",
      effects: { cash: -10, valuation: 0, morale: 5, market: -10, innovation: 10 },
      outcome: "Doubled down on product uniqueness."
    }
  },
  
  {
    id: "desperate_vc_terms",
    title: "Harsh VC Terms",
    description: "Only interested VC offers $20M at brutal terms: 40% equity, liquidation preferences, ratchets.",
    urgency: 2,
    competitorAction: "Runway running out",
    triggers: {
      requiresCommitments: ["fundraising_mode"]
    },
    optionA: {
      text: "Accept harsh terms",
      effects: { cash: 20, valuation: -15, morale: -10, market: 5, innovation: 0 },
      outcome: "Runway extended. Founder control diluted.",
      createsCommitment: "harsh_vc_terms"
    },
    optionB: {
      text: "Refuse and cut costs",
      effects: { cash: -15, valuation: 0, morale: -15, market: -10, innovation: -5 },
      outcome: "Tough layoffs. Betting on profitability."
    }
  },
  
  // === PRODUCT SCENARIOS ===
  {
    id: "product_launch_decision",
    title: "Product Launch Timing",
    description: "Your new feature is 80% ready. Marketing wants to launch now to beat competitors.",
    urgency: 3,
    competitorAction: "Competitor launching similar feature next week",
    triggers: {
      minTurn: 1,
      probability: 1.5
    },
    optionA: {
      text: "Launch now",
      effects: { cash: 10, valuation: 5, morale: -10, market: 15, innovation: -5 },
      outcome: "First to market! Early bugs reported.",
      consequences: {
        scenarioId: "buggy_product_backlash",
        delay: 2,
        probability: 0.65
      }
    },
    optionB: {
      text: "Delay for quality",
      effects: { cash: -5, valuation: 0, morale: 10, market: -10, innovation: 5 },
      outcome: "Team supported. Window narrowing.",
      consequences: {
        scenarioId: "competitor_overtakes",
        delay: 2,
        probability: 0.5
      }
    }
  },
  
  {
    id: "buggy_product_backlash",
    title: "Customer Complaints Surge",
    description: "Social media flooded with complaints about bugs. Support team overwhelmed.",
    urgency: 1,
    competitorAction: "Negative reviews trending",
    repeatable: true,
    triggers: {
      probability: 1.0
    },
    optionA: {
      text: "Emergency bug fix sprint",
      effects: { cash: -10, valuation: -5, morale: -10, market: 5, innovation: -5 },
      outcome: "All hands fixing bugs. Roadmap delayed."
    },
    optionB: {
      text: "Slow methodical fixes",
      effects: { cash: -5, valuation: -10, morale: 0, market: -15, innovation: 0 },
      outcome: "Quality fixes. Market share bleeding."
    }
  },
  
  {
    id: "competitor_overtakes",
    title: "Competitor Captures Market",
    description: "Competitor's feature launched flawlessly. They're signing your target customers.",
    urgency: 2,
    competitorAction: "Competitor signing major deals",
    triggers: {
      probability: 1.0
    },
    optionA: {
      text: "Price war",
      effects: { cash: -15, valuation: -10, morale: -5, market: 10, innovation: -5 },
      outcome: "Aggressive discounts win deals. Margins crushed."
    },
    optionB: {
      text: "Focus on enterprise features",
      effects: { cash: -10, valuation: 5, morale: 5, market: -5, innovation: 10 },
      outcome: "Pivoting upmarket. Long sales cycles ahead."
    }
  },
  
  {
    id: "pivot_or_persist",
    title: "Product-Market Fit Doubts",
    description: "Sales are flat. CTO proposes major pivot, Sales wants to persist with current approach.",
    urgency: 3,
    triggers: {
      minTurn: 4,
      pillarConditions: { market: { max: 45 } },
      probability: 1.5
    },
    optionA: {
      text: "Major product pivot",
      effects: { cash: -15, valuation: -10, morale: 10, market: -10, innovation: 20 },
      outcome: "Team energized. Customers confused."
    },
    optionB: {
      text: "Double down on sales",
      effects: { cash: -10, valuation: 0, morale: -10, market: 10, innovation: -10 },
      outcome: "Aggressive outbound. Grinding it out."
    }
  },
  
  // === TALENT SCENARIOS ===
  {
    id: "employee_burnout",
    title: "Team Burnout Warning",
    description: "HR reports team exhausted. Multiple people working 70+ hour weeks. Proposing mandatory time off.",
    urgency: 2,
    competitorAction: "Attrition risk increasing",
    repeatable: true,
    triggers: {
      pillarConditions: { morale: { max: 40 } },
      probability: 2.0
    },
    optionA: {
      text: "Mandatory vacation + 4-day weeks",
      effects: { cash: -10, valuation: -5, morale: 20, market: -5, innovation: 5 },
      outcome: "Relief palpable. Velocity drops initially.",
      consequences: {
        scenarioId: "recovery_morale_boost",
        delay: 3,
        probability: 0.7
      }
    },
    optionB: {
      text: "Push through for deadline",
      effects: { cash: 5, valuation: 5, morale: -20, market: 5, innovation: -10 },
      outcome: "Targets met. Resentment and exhaustion grow.",
      consequences: {
        scenarioId: "mass_attrition",
        delay: 2,
        probability: 0.75
      }
    }
  },
  
  {
    id: "mass_attrition",
    title: "Key Team Members Resign",
    description: "Three senior engineers and your head of product just gave notice. Citing burnout.",
    urgency: 1,
    repeatable: true,
    triggers: {
      probability: 1.0
    },
    optionA: {
      text: "Counter-offer packages",
      effects: { cash: -20, valuation: -5, morale: 5, market: -10, innovation: -10 },
      outcome: "Retained 2 of 4. Expensive precedent set."
    },
    optionB: {
      text: "Let them go, hire fresh",
      effects: { cash: -10, valuation: -15, morale: -15, market: -15, innovation: -15 },
      outcome: "Knowledge walked out. Rebuilding from scratch."
    }
  },
  
  {
    id: "recovery_morale_boost",
    title: "Team Reinvigorated",
    description: "After rest period, team returns with renewed energy and creative ideas.",
    urgency: 4,
    triggers: {
      probability: 1.0
    },
    optionA: {
      text: "Maintain sustainable pace",
      effects: { cash: 0, valuation: 5, morale: 10, market: 5, innovation: 10 },
      outcome: "Healthy momentum. Culture of sustainability."
    },
    optionB: {
      text: "Capitalize with sprint",
      effects: { cash: 5, valuation: 10, morale: -5, market: 10, innovation: 5 },
      outcome: "Fast progress. Risk repeating burnout cycle."
    }
  },
  
  {
    id: "top_engineer_resignation",
    title: "Lead Engineer Gets Google Offer",
    description: "Your lead architect got a Google offer at $400K + equity. She'll stay if you match.",
    urgency: 2,
    competitorAction: "Talent war heating up",
    triggers: {
      minTurn: 3,
      probability: 1.2
    },
    optionA: {
      text: "Match the offer",
      effects: { cash: -10, valuation: 0, morale: 15, market: 5, innovation: 10 },
      outcome: "Talent retained. Comp band stretched."
    },
    optionB: {
      text: "Let her go",
      effects: { cash: 5, valuation: -10, morale: -15, market: -5, innovation: -15 },
      outcome: "Budget maintained. Critical knowledge lost."
    }
  },
  
  {
    id: "diversity_initiative",
    title: "Diversity & Inclusion Push",
    description: "Board pressuring for diversity hiring. Current team is 80% homogeneous.",
    urgency: 3,
    triggers: {
      minTurn: 5,
      requiresCommitments: ["has_vc_backing"]
    },
    optionA: {
      text: "Structured D&I program",
      effects: { cash: -10, valuation: 5, morale: 10, market: 0, innovation: 10 },
      outcome: "Broader perspectives. Hiring slower initially."
    },
    optionB: {
      text: "Hire best available",
      effects: { cash: 0, valuation: 0, morale: -5, market: 5, innovation: -5 },
      outcome: "Faster hiring. Homogeneity persists."
    }
  },
  
  // === COMPETITION SCENARIOS ===
  {
    id: "acquisition_offer",
    title: "Acquisition Approach",
    description: "Industry giant offers $80M to acquire your company. Board split on decision.",
    urgency: 3,
    competitorAction: "Offer expires in 30 days",
    triggers: {
      minTurn: 8,
      pillarConditions: { valuation: { min: 50 } }
    },
    optionA: {
      text: "Accept acquisition",
      effects: { cash: 30, valuation: 20, morale: -10, market: 10, innovation: -15 },
      outcome: "Liquidity event! Autonomy lost."
    },
    optionB: {
      text: "Decline and stay independent",
      effects: { cash: -5, valuation: 10, morale: 15, market: -5, innovation: 10 },
      outcome: "Team rallies. Now a direct competitor."
    }
  },
  
  {
    id: "pricing_strategy",
    title: "Pricing Pressure",
    description: "Competitor dropped prices 40%. Your sales team says we must match or lose deals.",
    urgency: 2,
    competitorAction: "Price war underway",
    triggers: {
      minTurn: 4,
      pillarConditions: { market: { max: 55 } }
    },
    optionA: {
      text: "Match competitor pricing",
      effects: { cash: -15, valuation: -5, morale: -5, market: 15, innovation: 0 },
      outcome: "Won deals. Margins compressed."
    },
    optionB: {
      text: "Hold premium position",
      effects: { cash: -5, valuation: 5, morale: 5, market: -10, innovation: 5 },
      outcome: "Lost price-sensitive deals. Enterprise focus."
    }
  },
  
  // === OPERATIONS SCENARIOS ===
  {
    id: "remote_vs_office",
    title: "Office vs Remote Debate",
    description: "Team split: half wants full remote, half wants office culture. Decision will create winners/losers.",
    urgency: 3,
    triggers: {
      minTurn: 3,
      probability: 1.0
    },
    optionA: {
      text: "Full remote",
      effects: { cash: 10, valuation: 5, morale: 5, market: 0, innovation: 5 },
      outcome: "Broader talent pool. Collaboration challenges.",
      createsCommitment: "remote_first"
    },
    optionB: {
      text: "Return to office",
      effects: { cash: -15, valuation: 0, morale: -10, market: 5, innovation: -5 },
      outcome: "Culture-building easier. Lost remote talent."
    }
  },
  
  {
    id: "process_vs_speed",
    title: "Process Bureaucracy Growing",
    description: "COO wants formal processes. Engineers complain it's slowing them down.",
    urgency: 3,
    triggers: {
      minTurn: 6,
      pillarConditions: { valuation: { min: 45 } }
    },
    optionA: {
      text: "Implement formal processes",
      effects: { cash: -5, valuation: 5, morale: -10, market: 0, innovation: -10 },
      outcome: "Fewer mistakes. Velocity drops."
    },
    optionB: {
      text: "Keep moving fast",
      effects: { cash: 5, valuation: 5, morale: 10, market: 10, innovation: 5 },
      outcome: "High velocity. Technical debt accumulating."
    }
  },
  
  // === CRISIS SCENARIOS ===
  {
    id: "security_breach",
    title: "Security Incident",
    description: "Potential data breach detected. Could be nothing or could be catastrophic.",
    urgency: 1,
    competitorAction: "Customer trust at stake",
    repeatable: true,
    triggers: {
      minTurn: 5,
      probability: 0.8
    },
    optionA: {
      text: "Full disclosure + audit",
      effects: { cash: -20, valuation: -15, morale: -10, market: -10, innovation: -5 },
      outcome: "Transparency appreciated. Expensive recovery."
    },
    optionB: {
      text: "Quiet fix if minor",
      effects: { cash: -5, valuation: -5, morale: -5, market: 0, innovation: 0 },
      outcome: "Cost contained. Risk if it leaks."
    }
  },
  
  {
    id: "founder_conflict",
    title: "Co-Founder Tension",
    description: "Your co-founder wants to take company in fundamentally different direction. Impasse reached.",
    urgency: 2,
    triggers: {
      minTurn: 7,
      pillarConditions: { morale: { max: 45 } }
    },
    optionA: {
      text: "Negotiate buyout",
      effects: { cash: -25, valuation: -10, morale: -15, market: -5, innovation: 0 },
      outcome: "Clean break. Expensive and public."
    },
    optionB: {
      text: "Force decision vote",
      effects: { cash: 0, valuation: -15, morale: -20, market: -10, innovation: -10 },
      outcome: "Authority established. Team divided."
    }
  },
  
  {
    id: "runway_crisis",
    title: "Cash Runway Critical",
    description: "CFO reports 3 months of runway left at current burn. Need drastic action.",
    urgency: 1,
    competitorAction: "Bankruptcy looming",
    repeatable: true,
    triggers: {
      pillarConditions: { cash: { max: 25 } },
      probability: 3.0
    },
    optionA: {
      text: "Emergency layoffs (30%)",
      effects: { cash: 15, valuation: -20, morale: -25, market: -15, innovation: -15 },
      outcome: "Runway extended. Skeleton crew remains."
    },
    optionB: {
      text: "All-out sales blitz",
      effects: { cash: -10, valuation: -10, morale: -15, market: 15, innovation: -20 },
      outcome: "Desperation selling. Make or break."
    }
  },
  
  // === EXPANSION SCENARIOS (25-30 range) ===
  {
    id: "international_expansion",
    title: "International Market Opportunity",
    description: "Strong demand from European market. COO proposes opening London office.",
    urgency: 3,
    triggers: {
      minTurn: 6,
      pillarConditions: { valuation: { min: 55 }, market: { min: 50 } },
      probability: 1.2
    },
    optionA: {
      text: "Open European office",
      effects: { cash: -20, valuation: 10, morale: 5, market: 15, innovation: 5 },
      outcome: "Global expansion begins. Complexity increases.",
      createsCommitment: "international_presence",
      consequences: {
        scenarioId: "timezone_coordination_issues",
        delay: 3,
        probability: 0.6
      }
    },
    optionB: {
      text: "Stay focused on home market",
      effects: { cash: 5, valuation: 0, morale: -5, market: -5, innovation: 5 },
      outcome: "Deep market penetration. International opportunity passes."
    }
  },
  
  {
    id: "timezone_coordination_issues",
    title: "Distributed Team Friction",
    description: "London and SF teams struggling to coordinate. Missing meetings, delayed decisions.",
    urgency: 2,
    triggers: {
      requiresCommitments: ["international_presence"]
    },
    optionA: {
      text: "Invest in async processes",
      effects: { cash: -10, valuation: 5, morale: 10, market: 0, innovation: 5 },
      outcome: "Documentation culture improves. Slower initially."
    },
    optionB: {
      text: "Require overlapping hours",
      effects: { cash: 0, valuation: 0, morale: -15, market: 5, innovation: -5 },
      outcome: "Coordination easier. Work-life balance suffers."
    }
  },
  
  {
    id: "key_customer_churns",
    title: "Top Customer Leaving",
    description: "Your biggest customer (25% of revenue) is churning. They cite product gaps.",
    urgency: 1,
    competitorAction: "Revenue hit imminent",
    triggers: {
      minTurn: 5,
      pillarConditions: { market: { max: 50 } },
      probability: 1.3
    },
    optionA: {
      text: "Build requested features",
      effects: { cash: -15, valuation: -10, morale: -10, market: 10, innovation: -15 },
      outcome: "Customer saved. Product roadmap derailed."
    },
    optionB: {
      text: "Let them go, stay focused",
      effects: { cash: -20, valuation: -10, morale: 5, market: -10, innovation: 10 },
      outcome: "Revenue hit. Product vision intact."
    }
  },
  
  {
    id: "technical_debt_crisis",
    title: "Technical Debt Explosion",
    description: "CTO warns codebase becoming unmaintainable. New features taking 3x longer.",
    urgency: 2,
    triggers: {
      minTurn: 6,
      pillarConditions: { innovation: { max: 45 } },
      probability: 1.8
    },
    optionA: {
      text: "Major refactoring sprint",
      effects: { cash: -10, valuation: -5, morale: 10, market: -15, innovation: 20 },
      outcome: "Clean architecture. Customer features paused.",
      consequences: {
        scenarioId: "customer_impatience",
        delay: 2,
        probability: 0.7
      }
    },
    optionB: {
      text: "Keep shipping features",
      effects: { cash: 0, valuation: 5, morale: -15, market: 5, innovation: -15 },
      outcome: "Momentum maintained. Engineers frustrated."
    }
  },
  
  {
    id: "customer_impatience",
    title: "Customers Demand Roadmap",
    description: "Customer advisory board upset about feature delays. Threatening to evaluate alternatives.",
    urgency: 2,
    triggers: {
      probability: 1.0
    },
    optionA: {
      text: "Rush new features",
      effects: { cash: 5, valuation: 0, morale: -10, market: 10, innovation: -10 },
      outcome: "Customers appeased. Quality concerns return."
    },
    optionB: {
      text: "Communicate long-term vision",
      effects: { cash: -5, valuation: 5, morale: 5, market: -5, innovation: 5 },
      outcome: "Some stay, some leave. Vision clarity."
    }
  },
  
  {
    id: "partnership_opportunity",
    title: "Strategic Partnership Offer",
    description: "Fortune 500 company wants partnership. Could be distribution channel or strategic trap.",
    urgency: 3,
    triggers: {
      minTurn: 7,
      pillarConditions: { valuation: { min: 50 } },
      probability: 1.0
    },
    optionA: {
      text: "Pursue partnership",
      effects: { cash: -10, valuation: 15, morale: 5, market: 15, innovation: -10 },
      outcome: "Major distribution. Some independence lost.",
      createsCommitment: "enterprise_partner",
      consequences: {
        scenarioId: "partner_demands_features",
        delay: 4,
        probability: 0.75
      }
    },
    optionB: {
      text: "Stay independent",
      effects: { cash: 0, valuation: 0, morale: 10, market: -10, innovation: 10 },
      outcome: "Full control maintained. Slower growth."
    }
  },
  
  {
    id: "partner_demands_features",
    title: "Partner Makes Demands",
    description: "Enterprise partner demands custom features for their deployment. Threatens to pull out.",
    urgency: 2,
    triggers: {
      requiresCommitments: ["enterprise_partner"]
    },
    optionA: {
      text: "Build custom features",
      effects: { cash: 10, valuation: 5, morale: -15, market: 10, innovation: -15 },
      outcome: "Partnership deepens. Product becomes enterprise-only."
    },
    optionB: {
      text: "Offer workarounds",
      effects: { cash: -10, valuation: -10, morale: 5, market: -5, innovation: 5 },
      outcome: "Partnership weakens. Product stays general."
    }
  },
  
  {
    id: "media_breakthrough",
    title: "Press Coverage Opportunity",
    description: "TechCrunch wants to feature you, but only if you share sensitive metrics publicly.",
    urgency: 3,
    triggers: {
      minTurn: 5,
      pillarConditions: { market: { min: 40 } },
      probability: 0.9
    },
    optionA: {
      text: "Share metrics publicly",
      effects: { cash: 5, valuation: 10, morale: -5, market: 20, innovation: 0 },
      outcome: "Major visibility. Competitors see your numbers."
    },
    optionB: {
      text: "Decline feature",
      effects: { cash: 0, valuation: 0, morale: 5, market: -10, innovation: 5 },
      outcome: "Privacy maintained. Growth opportunity missed."
    }
  },
  
  {
    id: "compensation_philosophy",
    title: "Compensation Structure Debate",
    description: "Team split: some want higher salaries, others want more equity. Can't please everyone.",
    urgency: 3,
    triggers: {
      minTurn: 4,
      probability: 1.1
    },
    optionA: {
      text: "Equity-heavy compensation",
      effects: { cash: 10, valuation: 5, morale: -5, market: 0, innovation: 5 },
      outcome: "Runway preserved. Cash-motivated talent leaves.",
      createsCommitment: "equity_heavy"
    },
    optionB: {
      text: "Market-rate salaries",
      effects: { cash: -15, valuation: 0, morale: 10, market: 5, innovation: 5 },
      outcome: "Talent retained. Burn rate increases."
    }
  },
  
  {
    id: "platform_or_product",
    title: "Platform vs Product Strategy",
    description: "CTO wants to build a platform for developers. CEO wants focused product. Fundamentally different visions.",
    urgency: 3,
    triggers: {
      minTurn: 6,
      pillarConditions: { innovation: { min: 50 } },
      probability: 1.0
    },
    optionA: {
      text: "Build developer platform",
      effects: { cash: -15, valuation: 15, morale: 5, market: -10, innovation: 20 },
      outcome: "Ecosystem potential. Years to payoff."
    },
    optionB: {
      text: "Stay product-focused",
      effects: { cash: 5, valuation: 5, morale: -10, market: 10, innovation: -10 },
      outcome: "Clear value prop. Limited extensibility."
    }
  }
];

