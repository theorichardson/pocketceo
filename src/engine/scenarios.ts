import type { Scenario } from './types';
import { characterScenarios } from './characterScenarios';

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
    details: {
      background: "After months of demos, you've landed a mid-sized enterprise on a two-year contract. Your customer success team wants to over-deliver, while sales sees this as the case study that could unlock ten more deals.",
      considerations: "• Happy customers become references and advocates\n• Sales momentum compounds fast\n• Early reputation sticks—good or bad",
      tradeoff: "Customer depth vs. sales velocity."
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
    details: {
      background: "You have runway for exactly one senior hire this quarter. Your CTO argues technical debt is crushing velocity, while your sales lead shows a pipeline of deals stalling at negotiation.",
      considerations: "• Engineers build what you sell, salespeople sell what you build\n• Product velocity unlocks future deals, but deals fund product\n• Strengthening one area exposes weakness in the other",
      tradeoff: "Building capability vs. selling capacity."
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
    details: {
      background: "Your advisory board met last week and reached consensus: you're spreading too thin. They want you to commit to a single strategic pillar—product excellence, market dominance, or technical innovation—for the next 18 months.",
      considerations: "• Quality builds loyalty but limits speed\n• Market share requires aggressive spending\n• Companies that try everything become nothing",
      tradeoff: "Excellence vs. expansion vs. innovation."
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
    details: {
      background: "A Sequoia partner has put a term sheet on the table: $50M at a $200M pre-money valuation, with two board seats and aggressive growth targets. Your runway is 14 months and competitors are raising aggressively.",
      considerations: "• VC money buys speed but costs autonomy and control\n• Board pressure will reshape your culture\n• There's no going back once you take the money",
      tradeoff: "Speed and capital vs. independence."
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
    details: {
      background: "The quarterly board meeting didn't go well—your growth is 'solid' but they expected 'explosive.' They've mandated tripling the team in six months to hit revised targets, but your HR lead says onboarding capacity is maxed.",
      considerations: "• Rapid hiring often dilutes culture and leads to bad hires\n• Missing board targets damages credibility and future funding\n• Onboarding capacity is a real constraint",
      tradeoff: "Hiring speed vs. team quality."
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
    details: {
      background: "Your team has doubled in six months. The 'old guard' has started eating lunch separately, and two early employees have mentioned they're 'exploring options.' Engineering managers are caught between both camps.",
      considerations: "• Early employees carry institutional knowledge that's hard to replace\n• Culture work is expensive and slow but preserves what made you special\n• Problems compound silently until they explode",
      tradeoff: "Cultural integration vs. execution velocity."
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
    details: {
      background: "You've missed targets two quarters in a row. The lead investor called an emergency board meeting and explicitly mentioned 'leadership changes' as an option. Your board is divided—some support you, others want 'adult supervision.'",
      considerations: "• Founder-CEO transitions often kill the company soul\n• Capitulating saves your job short-term but sets bad precedent\n• Board relationships are hard to repair once broken",
      tradeoff: "Capitulation vs. standing firm."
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
    details: {
      background: "TechCrunch broke the news this morning: your direct competitor raised $100M from Andreessen Horowitz. They're already posting job ads targeting your best engineers, and customers are asking about your funding status.",
      considerations: "• Emergency fundraising means significantly worse terms\n• Funded competitors can outspend you on talent and marketing\n• Staying lean forces efficiency but limits firepower",
      tradeoff: "Emergency capital vs. bootstrapped independence."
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
    details: {
      background: "After 47 investor meetings, only one firm is willing to write a check. Their terms are harsh: 40% equity, 2x liquidation preference, anti-dilution ratchets. Your lawyer calls them 'aggressive but not predatory.' You have four months of runway.",
      considerations: "• Bad terms still provide capital for survival\n• Harsh preferences can wipe out founders even in success\n• The alternative is layoffs and praying for profitability",
      tradeoff: "Punitive terms vs. bankruptcy risk."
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
    details: {
      background: "Your flagship feature is 80% ready—engineering says two more weeks for polish. Marketing has intel that your competitor launches in five days, and QA has flagged 14 known issues.",
      considerations: "• Being first matters—customers stick with initial solutions\n• But early bad reviews can tank momentum permanently\n• Quality matters more than speed, usually",
      tradeoff: "First-mover advantage vs. quality reputation."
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
    details: {
      background: "A viral Twitter thread documenting your product's bugs has 2,000 retweets. Your support queue has 500+ tickets, the team is demoralized, and the press is asking for comment.",
      considerations: "• How you respond matters as much as fixing bugs\n• Emergency sprints burn out your team\n• Some customers will leave regardless of response",
      tradeoff: "Emergency response vs. sustainable fixes."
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
    details: {
      background: "Your competitor launched while you were polishing. Their feature isn't better, but they got there first. Three of your pipeline deals just went cold, and sales is frustrated.",
      considerations: "• Second place in enterprise software is often no place\n• Price wars are a race to the bottom\n• Sometimes the best response is differentiation on the next thing",
      tradeoff: "Matching features vs. finding new angle."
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
    details: {
      background: "You've been grinding for months but growth is stuck. Your CTO has been prototyping a new direction that's showing promise in early tests, while your sales VP believes the current approach just needs more time.",
      considerations: "• Most pivots fail, but persisting with something broken is worse\n• Pivots confuse customers and team alignment\n• Data helps but sometimes you have to trust your gut",
      tradeoff: "Major pivot vs. persistent execution."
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
    details: {
      background: "Your HR manager pulled you aside with concerning data: 60% of the team logged more than 60 hours last week, and sick days are up 200%. HR is proposing mandatory time off.",
      considerations: "• Burnout accumulates silently until people break\n• Recovery takes much longer than prevention\n• Exhausted employees make mistakes, get sick, and quit",
      tradeoff: "Pushing through vs. forcing rest."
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
    details: {
      background: "Four resignation letters landed on your desk this week: your best engineer, your product lead, and two senior devs. They're citing burnout and going to competitors offering better work-life balance.",
      considerations: "• Counter-offers set expensive precedents and rarely work long-term\n• Institutional knowledge is walking out the door\n• Once key people leave, attrition cascades",
      tradeoff: "Counter-offering vs. fresh recruiting."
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
    details: {
      background: "The forced break worked. People came back with fresh perspectives, and three new product ideas emerged from a casual brainstorm. The team is energized and grateful.",
      considerations: "• This energy won't last forever—how you channel it matters\n• Sustainable pace preserves the feeling long-term\n• A well-timed sprint could capitalize on momentum",
      tradeoff: "Sustaining energy vs. capitalizing on momentum."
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
    details: {
      background: "Sarah, your lead architect, got a Google offer at $400K total comp plus equity. She loves the company but has a family to consider. She built 60% of your core infrastructure.",
      considerations: "• Losing her would set engineering back six months minimum\n• But matching sets an expensive precedent across the team\n• Counter-offers delay the inevitable more often than not",
      tradeoff: "Retention cost vs. precedent risk."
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
    details: {
      background: "Your board reviewed workforce demographics and raised concerns—the team is 80% similar backgrounds. They want a formal D&I program, but some hiring managers worry about slower processes.",
      considerations: "• Diverse teams outperform on innovation metrics\n• Real programs require investment and patience\n• Half-measures often backfire worse than doing nothing",
      tradeoff: "Diversity investment vs. hiring speed."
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
    details: {
      background: "A Fortune 500 company reached out through your lead investor. After due diligence, they've offered $80M for full acquisition. Your co-founder is intrigued, and the board is split.",
      considerations: "• An exit now locks in returns but caps upside\n• Most acquisitions fail to retain founding teams long-term\n• Independence means more risk but the journey continues",
      tradeoff: "Acquisition exit vs. independent building."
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
    details: {
      background: "Your competitor just slashed prices by 40%. Three deals in your pipeline paused to 'evaluate options,' and sales is panicking. Finance warns about margin destruction.",
      considerations: "• Price wars tend to destroy value for everyone\n• Matching prices compresses margins across all customers\n• Premium positioning filters for quality buyers anyway",
      tradeoff: "Market share volume vs. healthy margins."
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
    details: {
      background: "The question has been simmering for months. Half the team relocated expecting to stay remote, while the other half is frustrated by Zoom fatigue. Both camps have dug in.",
      considerations: "• Full remote opens global talent pools but challenges culture\n• Office returns drive collaboration but will lose remote talent\n• The decision will cause turnover either way",
      tradeoff: "Talent access vs. in-person cohesion."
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
    details: {
      background: "Your COO is proposing formal change management—code review gates, approval workflows, documentation requirements. Engineering is resisting, saying bureaucracy kills startups.",
      considerations: "• You're at the size where startup chaos becomes dangerous\n• But corporate process kills the speed that makes startups competitive\n• Recent incidents caused by rushed changes demand response",
      tradeoff: "Process controls vs. startup velocity."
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
    details: {
      background: "Your security team flagged suspicious activity showing potential unauthorized access to customer data. The extent is unclear. Legal wants to wait for full assessment; security recommends immediate disclosure.",
      considerations: "• Data breaches can end companies—response matters more than the breach\n• Full disclosure builds long-term trust but causes immediate pain\n• The cover-up is always worse than the crime",
      tradeoff: "Immediate transparency vs. complete assessment first."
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
    details: {
      background: "The disagreements have been building for months. Last night's board meeting devolved into a shouting match between you and your co-founder about fundamental direction. The team senses the tension.",
      considerations: "• Co-founder breakups are like divorces—expensive, painful, public\n• Buyouts are clean but costly; power struggles are destructive\n• Sometimes the best partnerships need to end for both to thrive",
      tradeoff: "Working relationship vs. clean separation."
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
    details: {
      background: "Your CFO just walked out of a board meeting white-faced. At current burn, you have 90 days before checks start bouncing. The board wants to see drastic action. Employees don't know yet, but rumors are spreading.",
      considerations: "• Layoffs extend runway but devastate morale and capability\n• Sales blitzes might work but feel desperate and rarely succeed\n• No good options here, only least bad",
      tradeoff: "Deep layoffs vs. all-out sales push."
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
    details: {
      background: "European inbound leads are up 300% this quarter. Your sales team keeps losing deals because of timezone issues and lack of local presence. Your COO is proposing opening a London office.",
      considerations: "• International expansion is expensive and adds significant complexity\n• Local presence converts deals but fragments operations\n• Most companies either expand too early or wait too long",
      tradeoff: "International expansion vs. home market dominance."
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
    details: {
      background: "Your London and SF teams are struggling to synchronize. Meetings are getting missed, decisions are delayed, and both sides feel out of the loop. Middle managers are exhausted from bridging the gap.",
      considerations: "• Async processes require documentation discipline but enable flexibility\n• Overlapping hours are easier but sacrifice work-life balance\n• How you solve this shapes culture for years",
      tradeoff: "Async processes vs. overlapping work hours."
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
    details: {
      background: "Your largest customer called to say they're not renewing—they represent 25% of ARR. The VP who championed your product got laid off, and the new VP prefers your competitor. Sales is panicking.",
      considerations: "• Customer concentration risk just materialized\n• Building requested features might save this deal but bends roadmap\n• Lost deals often weren't good fits anyway",
      tradeoff: "Bending to retain vs. letting them go."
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
    details: {
      background: "Your CTO just presented an alarming technical assessment. Years of 'move fast' shortcuts have compounded—simple features now take weeks. Engineers are frustrated and embarrassed.",
      considerations: "• Technical debt is invisible until it isn't—you've hit the breaking point\n• Refactoring pauses customer-facing work completely\n• Building on a shaky foundation will only make things worse",
      tradeoff: "Refactoring pause vs. shipping on broken foundation."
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
    details: {
      background: "Your customer advisory board met yesterday. The feedback was harsh: 'Where are the features you promised?' Three members mentioned competitor evaluations. You've been heads-down on technical improvements customers can't see.",
      considerations: "• Invisible improvements don't count to customers\n• Rushing features repeats past mistakes\n• Communication matters as much as actual delivery",
      tradeoff: "Quality improvements vs. urgent shipping."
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
    details: {
      background: "A Fortune 500 company approached about a 'strategic partnership.' After initial conversations, they want to integrate your product into their ecosystem. Their BD team is enthusiastic, but your product team worries about being sucked into their roadmap.",
      considerations: "• Big company partnerships can make or break startups\n• Distribution through an enterprise giant could 10x your reach\n• But you become dependent on their priorities and timelines",
      tradeoff: "Distribution scale vs. product control."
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
    details: {
      background: "Your enterprise partner just sent a list of 'required' features for their Q4 launch. Half aren't on your roadmap, and they've implied the partnership is at risk. Engineering estimates three months of work for features only one customer needs.",
      considerations: "• This is the tax you pay for enterprise partnerships—they have leverage\n• Custom features for one partner can alienate your broader market\n• But losing this partnership is expensive and embarrassing",
      tradeoff: "Custom development vs. losing partnership."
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
    details: {
      background: "A TechCrunch reporter reached out for a feature story. They want to do a deep dive, but they need 'real numbers'—ARR, growth rate, churn. Marketing is ecstatic about the exposure; finance worries about revealing competitive intelligence.",
      considerations: "• Press coverage can supercharge recruiting and sales\n• But once your numbers are public, competitors and customers see them\n• Transparency builds trust but sets expectations",
      tradeoff: "Press visibility vs. competitive privacy."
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
    details: {
      background: "As you've grown, compensation philosophy has become contentious. Early employees want equity upside; newer hires want cash for mortgages. HR is trying to build a consistent framework, but you can't afford to maximize both.",
      considerations: "• Equity-heavy attracts missionaries but loses mercenaries\n• Cash-heavy attracts experience but increases burn significantly\n• Your philosophy signals what kind of company you are",
      tradeoff: "Equity upside vs. cash stability."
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
    details: {
      background: "Your CTO has a vision: turn your product into a platform with APIs and a developer ecosystem. It would fundamentally change your business model. Engineering loves the challenge; sales worries about complexity.",
      considerations: "• Platforms can become incredibly valuable through ecosystem effects\n• But most platform plays fail—it's a multi-year bet\n• Product focus ships faster and shows returns sooner",
      tradeoff: "Platform ecosystem vs. focused product."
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
  },

  // === MID-GAME GROWTH SCENARIOS (NEW) ===
  
  {
    id: "vp_engineering_hire",
    title: "VP Engineering Search",
    description: "Growing team needs a VP of Engineering. Two candidates: ex-FAANG manager or technical co-founder from failed startup.",
    urgency: 3,
    details: {
      background: "Your engineering team has grown to 25 people and needs experienced leadership. Two strong candidates: an ex-FAANG manager with proven process skills, or a technical co-founder from a failed startup.",
      considerations: "• FAANG experience brings process and scale but risks bureaucracy\n• Startup veteran brings scrappiness and speed but lacks scale experience  \n• Cultural fit will determine success either way",
      tradeoff: "Process expertise vs. startup scrappiness."
    },
    triggers: {
      minTurn: 10,
      pillarConditions: { valuation: { min: 55 } },
      probability: 1.2
    },
    optionA: {
      text: "Hire ex-FAANG manager",
      effects: { cash: -15, valuation: 10, morale: -5, market: 5, innovation: -5 },
      outcome: "Process improves. Some engineers feel stifled by new bureaucracy."
    },
    optionB: {
      text: "Hire startup veteran",
      effects: { cash: -10, valuation: 5, morale: 10, market: -5, innovation: 10 },
      outcome: "Team energized. Board questions lack of big company experience."
    }
  },

  {
    id: "second_product_line",
    title: "Second Product Opportunity",
    description: "Customers keep asking for a complementary product. Could double TAM or fragment focus.",
    urgency: 4,
    details: {
      background: "Multiple enterprise customers have requested a related product that doesn't exist in the market. Your core product is stable but growth is slowing. This could reignite momentum or fragment focus completely.",
      considerations: "• Most second products fail to gain traction\n• But the untapped market opportunity appears real\n• Split focus often dilutes execution on the core product",
      tradeoff: "Core focus vs. product expansion."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { market: { min: 55 }, innovation: { min: 50 } },
      probability: 1.0
    },
    optionA: {
      text: "Build second product",
      effects: { cash: -20, valuation: 10, morale: 5, market: -10, innovation: 15 },
      outcome: "Team excited about new challenge. Core product velocity slows.",
      createsCommitment: "multi_product"
    },
    optionB: {
      text: "Double down on core",
      effects: { cash: 5, valuation: 5, morale: -5, market: 10, innovation: 5 },
      outcome: "Focused execution. Opportunity may pass."
    }
  },

  {
    id: "sales_channel_expansion",
    title: "Channel Partner Proposal",
    description: "Major reseller wants to sell your product to their customer base. 40% revenue share required.",
    urgency: 3,
    details: {
      background: "A major IT reseller approached you about distributing your product to their 5,000-customer base. Their network could triple your pipeline overnight, but they want 40% of every deal and will own the customer relationships.",
      considerations: "• Channel partnerships can 3x your reach virtually overnight\n• But they reduce margins significantly and create indirect relationships\n• Support complexity increases with another layer",
      tradeoff: "Distribution reach vs. margin control."
    },
    triggers: {
      minTurn: 10,
      pillarConditions: { market: { min: 50 }, valuation: { min: 50 } },
      probability: 1.1
    },
    optionA: {
      text: "Partner with reseller",
      effects: { cash: -5, valuation: 10, morale: 0, market: 20, innovation: -5 },
      outcome: "Massive distribution. Lower margins and less customer control.",
      createsCommitment: "channel_partner"
    },
    optionB: {
      text: "Stay direct-sales only",
      effects: { cash: 0, valuation: 0, morale: 5, market: 5, innovation: 5 },
      outcome: "Full control maintained. Growth remains linear."
    }
  },

  {
    id: "enterprise_upmarket",
    title: "Enterprise Opportunity",
    description: "Fortune 100 company interested, but they need SOC 2, on-prem deployment, and dedicated support.",
    urgency: 3,
    details: {
      background: "A Fortune 100 company is evaluating your product, but they need SOC 2 compliance, on-premise deployment option, and dedicated support. It's a $2M deal—your largest by far—but engineering estimates six months of work.",
      considerations: "• Enterprise logos unlock more enterprise deals in the future\n• But their requirements will reshape your roadmap\n• Revenue concentration on one customer creates risk",
      tradeoff: "Enterprise logo vs. product focus."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { valuation: { min: 55 } },
      probability: 1.0
    },
    optionA: {
      text: "Go enterprise",
      effects: { cash: -15, valuation: 15, morale: -10, market: 15, innovation: -10 },
      outcome: "Big logo acquired. Product roadmap now enterprise-focused.",
      createsCommitment: "enterprise_focus"
    },
    optionB: {
      text: "Stay mid-market",
      effects: { cash: 5, valuation: 0, morale: 10, market: -5, innovation: 10 },
      outcome: "Team relief. Competitor might get the logo."
    }
  },

  {
    id: "competitive_feature_race",
    title: "Feature Arms Race",
    description: "Competitor launched 3 features you were planning. Ship fast or differentiate?",
    urgency: 2,
    details: {
      background: "Your competitor's product update announcement included three features that were on your next quarter's roadmap. Customers are emailing to ask about your response. Sales reports that two deals have gone cold.",
      considerations: "• Feature parity is often table stakes to compete\n• But openly copying competitors signals weakness\n• Differentiation requires conviction and time",
      tradeoff: "Matching features vs. differentiating strategy."
    },
    triggers: {
      minTurn: 8,
      pillarConditions: { market: { max: 55 } },
      probability: 1.3
    },
    optionA: {
      text: "Rush to feature parity",
      effects: { cash: -10, valuation: 0, morale: -15, market: 15, innovation: -10 },
      outcome: "Features shipped fast. Tech debt accumulated. Morale hit."
    },
    optionB: {
      text: "Focus on differentiation",
      effects: { cash: -5, valuation: 5, morale: 5, market: -10, innovation: 15 },
      outcome: "Unique positioning. Some customers still leave for feature parity."
    }
  },

  {
    id: "customer_success_investment",
    title: "Customer Success Team",
    description: "Churn is creeping up. VP Revenue wants dedicated customer success team. Big investment.",
    urgency: 3,
    details: {
      background: "Monthly churn has crept from 2% to 4% over three months. Your VP Revenue is proposing a dedicated customer success team—five hires at $500K annually. Support is overwhelmed and can't give customers proactive attention.",
      considerations: "• Acquiring new customers costs 5x more than retaining existing ones\n• Customer success teams are expensive investments\n• For SaaS companies, rising churn is an existential threat",
      tradeoff: "Retention investment vs. new growth."
    },
    triggers: {
      minTurn: 10,
      pillarConditions: { market: { max: 55 } },
      probability: 1.2
    },
    optionA: {
      text: "Build CS team",
      effects: { cash: -15, valuation: 5, morale: 5, market: 10, innovation: 0 },
      outcome: "Retention improving. Burn rate up significantly."
    },
    optionB: {
      text: "Double down on sales",
      effects: { cash: -10, valuation: 5, morale: -5, market: 5, innovation: 0 },
      outcome: "New logos coming in. Leaky bucket continues."
    }
  },

  {
    id: "office_expansion",
    title: "HQ Upgrade Decision",
    description: "Team outgrowing current space. Expensive new HQ vs hub-and-spoke model with smaller offices.",
    urgency: 4,
    details: {
      background: "Your office is at 150% capacity with people working from couches and conference rooms. Real estate is proposing two options: a beautiful new downtown HQ with a 5-year lease, or distributed hub-and-spoke offices across the city.",
      considerations: "• Impressive headquarters help with recruiting and client meetings\n• But long-term leases lock in fixed costs and reduce flexibility\n• This decision is a bet on the future of work",
      tradeoff: "Impressive presence vs. financial flexibility."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { valuation: { min: 60 } },
      requiresAbsentCommitments: ["remote_first"],
      probability: 0.9
    },
    optionA: {
      text: "Lease impressive new HQ",
      effects: { cash: -20, valuation: 5, morale: 10, market: 5, innovation: 0 },
      outcome: "Beautiful new space. Significant fixed cost commitment."
    },
    optionB: {
      text: "Multiple small offices",
      effects: { cash: -10, valuation: 0, morale: 5, market: 0, innovation: 5 },
      outcome: "Flexible setup. Culture harder to maintain across locations."
    }
  },

  {
    id: "engineering_reorg",
    title: "Engineering Restructure",
    description: "CTO proposes major reorg: pods vs squads vs traditional teams. Each has strong advocates.",
    urgency: 3,
    details: {
      background: "Your engineering team has grown to 40 people and coordination is becoming a bottleneck. Your CTO wants a full restructure from traditional teams to autonomous pods. It will be disruptive but could unlock velocity.",
      considerations: "• Reorganizations are painful and slow down work temporarily\n• But organizational debt kills velocity over time\n• Structures that worked at 15 people fail at 40",
      tradeoff: "Disruptive reorg vs. structural drift."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { valuation: { min: 60 }, innovation: { min: 45 } },
      probability: 1.0
    },
    optionA: {
      text: "Full reorg to pods",
      effects: { cash: -5, valuation: 5, morale: -10, market: -5, innovation: 10 },
      outcome: "New structure in place. Painful transition period ahead."
    },
    optionB: {
      text: "Incremental changes",
      effects: { cash: 0, valuation: 0, morale: 5, market: 5, innovation: -5 },
      outcome: "Less disruption. Structural issues remain."
    }
  },

  {
    id: "ai_feature_investment",
    title: "AI/ML Investment",
    description: "Everyone's adding AI. Your team could build ML features but it would delay core roadmap by 6 months.",
    urgency: 3,
    details: {
      background: "Every competitor just announced AI features. Three customers have asked when you're adding ML capabilities. Your data science lead thinks it's feasible but would require six months and delay the core roadmap.",
      considerations: "• AI could be fundamental technology or passing hype\n• Building in-house is expensive and requires new talent\n• But waiting risks falling behind if this is a real shift",
      tradeoff: "AI investment vs. core focus."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { innovation: { min: 50 } },
      probability: 1.1
    },
    optionA: {
      text: "All-in on AI features",
      effects: { cash: -20, valuation: 15, morale: 5, market: -5, innovation: 20 },
      outcome: "AI team forming. Core roadmap delayed significantly."
    },
    optionB: {
      text: "Wait and see approach",
      effects: { cash: 5, valuation: -5, morale: -5, market: 5, innovation: -10 },
      outcome: "Resources preserved. Risk of falling behind if AI is real."
    }
  },

  {
    id: "competitor_acquisition_target",
    title: "Acquire Competitor?",
    description: "Struggling competitor available for acquisition. Could consolidate market or become expensive distraction.",
    urgency: 3,
    details: {
      background: "Your struggling competitor is for sale—they have 20% market share but burned through their funding. Investment bankers are quietly shopping them. Acquiring them could consolidate the market or become a massive distraction.",
      considerations: "• Most acquisitions fail to deliver promised value\n• But market consolidation is inherently valuable\n• Integration is always harder and more expensive than expected",
      tradeoff: "Acquisition growth vs. organic focus."
    },
    triggers: {
      minTurn: 18,
      pillarConditions: { cash: { min: 60 }, valuation: { min: 65 } },
      probability: 0.8
    },
    optionA: {
      text: "Acquire competitor",
      effects: { cash: -25, valuation: 15, morale: -10, market: 20, innovation: -5 },
      outcome: "Acquisition complete. Massive integration work ahead.",
      createsCommitment: "made_acquisition"
    },
    optionB: {
      text: "Let them fail",
      effects: { cash: 5, valuation: 5, morale: 5, market: 10, innovation: 5 },
      outcome: "They went bankrupt. Their customers looking for alternatives."
    }
  },

  {
    id: "board_expansion",
    title: "Board Expansion",
    description: "Investors want to add their operating partner to the board. Another oversight voice.",
    urgency: 4,
    details: {
      background: "Your lead investor just proposed adding their operating partner to the board. They frame it as 'bringing in someone who's scaled companies before,' but it's another voice in the room and harder to get unanimous decisions.",
      considerations: "• Operating partners can bring valuable experience\n• But more board seats mean more opinions and potential gridlock\n• Board members are nearly impossible to remove once added",
      tradeoff: "Experienced help vs. decision control."
    },
    triggers: {
      minTurn: 10,
      requiresCommitments: ["has_vc_backing"],
      probability: 1.0
    },
    optionA: {
      text: "Accept new board member",
      effects: { cash: 0, valuation: 5, morale: -5, market: 0, innovation: 0 },
      outcome: "Operating partner joins. More help available but more reporting too."
    },
    optionB: {
      text: "Push back",
      effects: { cash: 0, valuation: -5, morale: 5, market: 0, innovation: 5 },
      outcome: "Maintained board composition. Investor relationship slightly strained."
    }
  },

  {
    id: "data_privacy_regulation",
    title: "Privacy Compliance",
    description: "New data privacy laws require significant product changes. Compliance is expensive but violations are worse.",
    urgency: 2,
    details: {
      background: "New data privacy regulations are expanding to your jurisdiction. Legal says compliance will take four months of engineering time. Violating the law risks six-figure fines and reputational damage, but delaying the roadmap costs deals.",
      considerations: "• Non-compliance risks significant fines and reputation damage\n• But compliance work delays customer-facing features by months\n• Early compliance can become a differentiator",
      tradeoff: "Compliance priority vs. shipping features."
    },
    triggers: {
      minTurn: 10,
      probability: 1.0
    },
    optionA: {
      text: "Comprehensive compliance overhaul",
      effects: { cash: -15, valuation: 5, morale: -5, market: 5, innovation: -10 },
      outcome: "Fully compliant. Engineering tied up for months."
    },
    optionB: {
      text: "Minimum viable compliance",
      effects: { cash: -5, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Basic compliance achieved. May need more work later."
    }
  },

  {
    id: "freemium_model",
    title: "Freemium Debate",
    description: "Growth is slowing. Marketing wants to launch freemium tier to boost top of funnel.",
    urgency: 3,
    details: {
      background: "Growth has slowed to 10% MoM. Your marketing VP wants to launch a freemium tier to boost top-of-funnel signups. All your competitors offer a free version, but you've stayed premium-only.",
      considerations: "• Freemium can explode top-of-funnel numbers\n• But it creates support burden without immediate revenue\n• Risks cannibalizing paid conversions and hard to reverse",
      tradeoff: "Signup volume vs. lead quality."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { market: { max: 55 } },
      probability: 1.0
    },
    optionA: {
      text: "Launch freemium tier",
      effects: { cash: -10, valuation: 10, morale: 0, market: 15, innovation: -5 },
      outcome: "Signups exploding. Conversion and support costs to be determined."
    },
    optionB: {
      text: "Stay premium-only",
      effects: { cash: 5, valuation: 0, morale: 5, market: -5, innovation: 5 },
      outcome: "Higher quality leads. Smaller total addressable market."
    }
  },

  {
    id: "key_account_manager",
    title: "Strategic Account Investment",
    description: "Top 5 accounts want dedicated account managers. Expensive but might prevent churn.",
    urgency: 3,
    details: {
      background: "Your top five accounts—representing 40% of ARR—have been asking for dedicated account managers. They feel neglected compared to enterprise customers at competitors. It's expensive retention insurance.",
      considerations: "• Losing a top account costs far more than hiring an account manager\n• White-glove service doesn't scale but neither does losing your best customers\n• Creates a two-tier service model across your base",
      tradeoff: "Strategic investment vs. scalable operations."
    },
    triggers: {
      minTurn: 14,
      pillarConditions: { market: { min: 55 } },
      probability: 1.0
    },
    optionA: {
      text: "Hire dedicated AMs",
      effects: { cash: -15, valuation: 5, morale: 5, market: 10, innovation: 0 },
      outcome: "Key accounts feel valued. Significant ongoing cost commitment."
    },
    optionB: {
      text: "Improve self-service instead",
      effects: { cash: -10, valuation: 0, morale: 0, market: -5, innovation: 10 },
      outcome: "Product improvements help everyone. Key accounts still feel second-class."
    }
  },

  {
    id: "influencer_marketing",
    title: "Influencer Partnership",
    description: "Industry thought leader offers exclusive partnership. High cost but massive reach.",
    urgency: 3,
    details: {
      background: "A tech industry thought leader with 500K followers has offered an exclusive partnership for $200K annually. They'd promote your product regularly, but B2B influencer marketing is unproven and their reputation becomes tied to yours.",
      considerations: "• Influencer marketing is largely unproven in B2B\n• Massive reach potential but conversion rates unknown\n• The relationship could be a game-changer or expensive mistake",
      tradeoff: "Brand reach vs. ROI certainty."
    },
    triggers: {
      minTurn: 8,
      pillarConditions: { market: { min: 40 } },
      probability: 0.9
    },
    optionA: {
      text: "Partner with influencer",
      effects: { cash: -15, valuation: 5, morale: 5, market: 15, innovation: 0 },
      outcome: "Social media exploding. Brand awareness up. ROI unclear."
    },
    optionB: {
      text: "Focus on traditional marketing",
      effects: { cash: -5, valuation: 0, morale: 0, market: 5, innovation: 0 },
      outcome: "Steady marketing performance. Opportunity may not come again."
    }
  },

  {
    id: "api_monetization",
    title: "API Monetization",
    description: "Developers love your free API. Product team wants to monetize it. Community might revolt.",
    urgency: 3,
    details: {
      background: "Over 10,000 developers are using your free API, and some have built profitable businesses on top of it. Finance calculates API costs at $50K monthly. Product wants to monetize; engineering worries about community backlash.",
      considerations: "• The free API drove significant organic growth\n• But it's a growing cost center with no revenue\n• Developer trust is incredibly hard to rebuild once broken",
      tradeoff: "API revenue vs. community goodwill."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { innovation: { min: 55 } },
      probability: 0.9
    },
    optionA: {
      text: "Introduce paid tiers",
      effects: { cash: 10, valuation: 5, morale: -5, market: -10, innovation: 5 },
      outcome: "New revenue stream. Some developers left. Community sentiment down."
    },
    optionB: {
      text: "Keep API free",
      effects: { cash: -5, valuation: 0, morale: 5, market: 10, innovation: 5 },
      outcome: "Developer community thrives. Revenue opportunity unexplored."
    }
  },

  {
    id: "executive_coach",
    title: "CEO Development",
    description: "Board suggests you get an executive coach. Sign of support or vote of no confidence?",
    urgency: 4,
    details: {
      background: "At the last board meeting, your lead investor suggested you work with an executive coach—framed as an investment in your development. The tone was supportive but you're unsure if this signals confidence or concern.",
      considerations: "• Many successful CEOs use coaches and it's a sign of self-awareness\n• But the team might interpret it as the board losing confidence\n• How you frame it matters as much as the decision itself",
      tradeoff: "Personal growth vs. leadership optics."
    },
    triggers: {
      minTurn: 10,
      requiresCommitments: ["has_vc_backing"],
      probability: 0.8
    },
    optionA: {
      text: "Engage executive coach",
      effects: { cash: -5, valuation: 5, morale: 5, market: 0, innovation: 0 },
      outcome: "Learning new leadership skills. Board relationship stronger."
    },
    optionB: {
      text: "Decline politely",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Independence maintained. Board slightly disappointed."
    }
  },

  {
    id: "technical_interview_process",
    title: "Hiring Process Overhaul",
    description: "Engineering struggling to close candidates. Current 6-round process may be too intense.",
    urgency: 3,
    details: {
      background: "Your offer acceptance rate has dropped from 80% to 50% over six months. Candidates are citing your six-round interview process as 'too intense' when they decline. Competition for talent is fierce.",
      considerations: "• A rigorous process maintains quality bar but loses candidates\n• Streamlining improves acceptance rates but risks bad hires\n• Speed matters to candidates evaluating multiple offers",
      tradeoff: "Hiring bar vs. candidate speed."
    },
    triggers: {
      minTurn: 10,
      pillarConditions: { morale: { max: 55 } },
      probability: 1.0
    },
    optionA: {
      text: "Streamline to 3 rounds",
      effects: { cash: 0, valuation: 0, morale: 10, market: 5, innovation: -5 },
      outcome: "Offer acceptance up. Some concern about candidate quality."
    },
    optionB: {
      text: "Keep rigorous process",
      effects: { cash: -5, valuation: 5, morale: -5, market: -5, innovation: 5 },
      outcome: "High quality hires. Losing candidates to faster-moving competitors."
    }
  },

  {
    id: "customer_advisory_board",
    title: "Customer Advisory Board",
    description: "VP Product wants to create a formal customer advisory board. Time investment vs insight value.",
    urgency: 4,
    details: {
      background: "Your VP Product wants to formalize a customer advisory board with quarterly meetings and direct input into roadmap planning. It would provide valuable insights but also requires significant time investment and expectation management.",
      considerations: "• Customer-driven roadmaps can be powerful when done right\n• But customers know their problems, not necessarily the solutions\n• Managing expectations and feedback takes significant work",
      tradeoff: "Customer input vs. feature bloat."
    },
    triggers: {
      minTurn: 12,
      pillarConditions: { market: { min: 50 } },
      probability: 0.9
    },
    optionA: {
      text: "Create advisory board",
      effects: { cash: -5, valuation: 5, morale: 5, market: 10, innovation: 5 },
      outcome: "Direct customer insights flowing. Managing expectations is work."
    },
    optionB: {
      text: "Continue informal feedback",
      effects: { cash: 0, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Status quo maintained. Missing structured feedback opportunity."
    }
  },

  {
    id: "brand_refresh",
    title: "Brand Refresh Initiative",
    description: "Marketing wants complete rebrand. Current brand feels dated but has recognition.",
    urgency: 4,
    details: {
      background: "Your brand is five years old and marketing believes it feels dated. They're proposing a complete rebrand—new logo, new colors, new messaging. It's a $300K investment and carries real risk of confusing the market.",
      considerations: "• Brand perception drives trust and recognition\n• Good rebrands refresh, bad ones destroy existing equity\n• Short-term confusion is real but identity is permanent",
      tradeoff: "Fresh identity vs. familiar recognition."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { valuation: { min: 55 } },
      probability: 0.8
    },
    optionA: {
      text: "Full rebrand",
      effects: { cash: -15, valuation: 5, morale: 5, market: 5, innovation: 5 },
      outcome: "Fresh brand identity. Short-term confusion, long-term opportunity."
    },
    optionB: {
      text: "Minor refresh only",
      effects: { cash: -5, valuation: 0, morale: 0, market: 0, innovation: 0 },
      outcome: "Subtle updates. Not the transformation marketing wanted."
    }
  },

  // === LATE-GAME MATURITY SCENARIOS ===

  {
    id: "profitability_pressure",
    title: "Path to Profitability",
    description: "Investors pushing for profitability timeline. Growth vs margins debate intensifies.",
    urgency: 3,
    details: {
      background: "The macro environment has shifted. Your board wants a clear path to profitability within 18 months. Growth-at-all-costs is out; efficient growth is the new mantra. This will require cuts.",
      considerations: "• Profitability proves your business model works\n• But premature cost-cutting can stunt growth momentum\n• Board patience has clear limits now",
      tradeoff: "Aggressive cuts vs. continued investment."
    },
    triggers: {
      minTurn: 25,
      pillarConditions: { valuation: { min: 65 } },
      probability: 1.2
    },
    optionA: {
      text: "Aggressive cost cuts",
      effects: { cash: 20, valuation: 5, morale: -20, market: -10, innovation: -10 },
      outcome: "Runway extended significantly. Team morale hit hard."
    },
    optionB: {
      text: "Gradual efficiency",
      effects: { cash: 5, valuation: 0, morale: -5, market: 0, innovation: 0 },
      outcome: "Slow progress toward profitability. Board patience tested."
    }
  },

  {
    id: "cfo_departure",
    title: "CFO Resigns",
    description: "Your CFO is leaving for a CEO role. Need to replace a key executive quickly.",
    urgency: 2,
    details: {
      background: "Your CFO just accepted a CEO role at another startup. She's leaving in six weeks. You have a strong VP Finance who could be promoted, or you could conduct an external search that will take months.",
      considerations: "• Executive departures create uncertainty across the org\n• Internal promotion is fast and shows career growth but risky\n• External searches take 4-6 months but bring fresh perspective",
      tradeoff: "Quick promotion vs. experienced external hire."
    },
    triggers: {
      minTurn: 20,
      pillarConditions: { valuation: { min: 60 } },
      probability: 0.8
    },
    optionA: {
      text: "Promote VP Finance",
      effects: { cash: 0, valuation: -5, morale: 10, market: 0, innovation: 0 },
      outcome: "Internal promotion shows growth path. Learning curve ahead."
    },
    optionB: {
      text: "External CFO search",
      effects: { cash: -10, valuation: 5, morale: -5, market: 0, innovation: 0 },
      outcome: "Experienced CFO hired. Takes months to ramp. Culture fit TBD."
    }
  },

  {
    id: "activist_investor",
    title: "Activist Investor",
    description: "Investor pushing for board shake-up and strategic changes. Fight or accommodate?",
    urgency: 2,
    details: {
      background: "A minority investor has gone activist, publicly demanding a board shake-up and strategic changes. They've sent a letter to all shareholders. Fighting will be expensive and distracting; accommodating costs you control.",
      considerations: "• Activist investors are massively distracting to operations\n• But they're sometimes right about needed changes\n• How you respond signals strength or weakness to other investors",
      tradeoff: "Public fight vs. negotiated compromise."
    },
    triggers: {
      minTurn: 25,
      requiresCommitments: ["has_vc_backing"],
      pillarConditions: { valuation: { max: 55 } },
      probability: 0.7
    },
    optionA: {
      text: "Negotiate with activist",
      effects: { cash: -5, valuation: 5, morale: -10, market: 0, innovation: 0 },
      outcome: "Compromise reached. Some changes made. Activist quieted."
    },
    optionB: {
      text: "Fight the campaign",
      effects: { cash: -15, valuation: -10, morale: 5, market: -5, innovation: -5 },
      outcome: "Long battle ahead. Team rallied but distracted."
    }
  },

  {
    id: "market_downturn",
    title: "Economic Recession",
    description: "Economy entering recession. Customers cutting budgets. Survival mode or investment mode?",
    urgency: 2,
    details: {
      background: "The economy is entering a recession. Customer budgets are freezing, and three deals just got pushed to next quarter. Your CFO is recommending defense; your sales VP says this is the time to gain share.",
      considerations: "• Recessions kill weak companies but create opportunities for strong ones\n• Conservative approach preserves cash and extends runway\n• Aggressive investing can capture share while competitors retreat",
      tradeoff: "Capital preservation vs. market offensive."
    },
    triggers: {
      minTurn: 20,
      probability: 0.6
    },
    optionA: {
      text: "Batten down hatches",
      effects: { cash: 15, valuation: -10, morale: -10, market: -5, innovation: -10 },
      outcome: "Cash preserved. Market position weakened. Team reduced."
    },
    optionB: {
      text: "Double down during downturn",
      effects: { cash: -20, valuation: 10, morale: 10, market: 15, innovation: 10 },
      outcome: "Hiring competitors' talent. Taking market share. High risk if recession deepens."
    }
  },

  {
    id: "patent_troll",
    title: "Patent Litigation",
    description: "Non-practicing entity suing for patent infringement. Settle or fight?",
    urgency: 2,
    details: {
      background: "A non-practicing entity is suing you for patent infringement with vague claims about 'cloud-based data processing.' Legal says it's a shakedown but fighting could cost more than settling.",
      considerations: "• Patent trolls prey on busy companies hoping for quick settlements\n• Settling encourages more lawsuits; fighting is expensive and uncertain\n• Either choice sets a precedent",
      tradeoff: "Settlement cost vs. litigation expense."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { valuation: { min: 55 } },
      probability: 0.6
    },
    optionA: {
      text: "Settle quickly",
      effects: { cash: -15, valuation: 0, morale: -5, market: 0, innovation: 0 },
      outcome: "Case resolved. Signal sent that you'll pay."
    },
    optionB: {
      text: "Fight in court",
      effects: { cash: -25, valuation: 5, morale: 0, market: 5, innovation: 5 },
      outcome: "Long legal battle. Precedent being set either way."
    }
  },

  {
    id: "whistleblower_complaint",
    title: "Employee Complaint",
    description: "Employee filed complaint about workplace culture. PR crisis brewing.",
    urgency: 1,
    details: {
      background: "An employee filed a formal complaint about workplace culture issues. It's starting to leak internally, and your PR team is worried about it going public. The whole team is watching how you respond.",
      considerations: "• Your response will define the culture going forward\n• Defensive postures often backfire but admitting problems risks liability\n• Legal and ethical imperatives may conflict here",
      tradeoff: "Transparent investigation vs. quiet resolution."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { morale: { max: 45 } },
      probability: 0.8
    },
    optionA: {
      text: "Full transparent investigation",
      effects: { cash: -10, valuation: -5, morale: 5, market: -5, innovation: 0 },
      outcome: "Investigation complete. Changes made. Trust slowly rebuilding."
    },
    optionB: {
      text: "Quiet resolution",
      effects: { cash: -5, valuation: 0, morale: -10, market: 0, innovation: 0 },
      outcome: "Matter settled. Underlying issues remain. Risk of recurrence."
    }
  },

  {
    id: "key_customer_bankruptcy",
    title: "Customer Bankruptcy",
    description: "Your second-largest customer just filed for bankruptcy. $500K receivable at risk.",
    urgency: 1,
    details: {
      background: "Your second-largest customer—representing 15% of ARR—just filed for Chapter 11 bankruptcy. You have $500K in outstanding invoices and legal says recovery is uncertain.",
      considerations: "• Customer concentration risk has materialized\n• Aggressive collection through bankruptcy court is slow and expensive\n• You might recover partial payment or nothing at all",
      tradeoff: "Aggressive pursuit vs. writing off."
    },
    triggers: {
      minTurn: 15,
      probability: 0.5
    },
    optionA: {
      text: "Pursue aggressive collection",
      effects: { cash: -5, valuation: -5, morale: -5, market: -5, innovation: 0 },
      outcome: "Legal fees mounting. Partial recovery possible."
    },
    optionB: {
      text: "Write off and move on",
      effects: { cash: -15, valuation: -10, morale: 0, market: -10, innovation: 0 },
      outcome: "Loss taken. Focused on diversifying customer base."
    }
  },

  {
    id: "technology_disruption",
    title: "Disruptive Technology",
    description: "New technology threatens to make your approach obsolete. Adapt or double down?",
    urgency: 2,
    details: {
      background: "A new technology stack is gaining traction in your space. It could make your current approach look outdated, or it could be another overhyped trend. Customers are starting to ask about it.",
      considerations: "• Technology disruptions are overhyped until suddenly they're not\n• Early adoption can leapfrog competition but is expensive\n• Late movers often get left behind permanently",
      tradeoff: "Adapting early vs. optimizing current approach."
    },
    triggers: {
      minTurn: 20,
      pillarConditions: { innovation: { max: 50 } },
      probability: 0.8
    },
    optionA: {
      text: "Pivot to new technology",
      effects: { cash: -20, valuation: 10, morale: 5, market: -15, innovation: 25 },
      outcome: "Major technical shift underway. Existing customers confused."
    },
    optionB: {
      text: "Optimize current approach",
      effects: { cash: -5, valuation: -5, morale: -5, market: 10, innovation: -10 },
      outcome: "Short-term stability. Long-term risk if disruption is real."
    }
  },

  // === RELATIONSHIP & CULTURE SCENARIOS ===

  {
    id: "ceo_burnout",
    title: "Personal Burnout",
    description: "You're exhausted. Doctor recommends stepping back. Company needs you but so does your health.",
    urgency: 2,
    details: {
      background: "You're running on fumes. Your doctor pulled you aside after your annual physical with concerns about stress markers and blood pressure. The company needs you, but your health is sending warning signals.",
      considerations: "• CEO burnout is real and often kills companies slowly\n• Self-care enables long-term leadership effectiveness\n• Stepping back feels like abandoning the team when they need you",
      tradeoff: "Personal health vs. company momentum."
    },
    triggers: {
      minTurn: 25,
      pillarConditions: { morale: { max: 50 } },
      probability: 0.7
    },
    optionA: {
      text: "Take sabbatical",
      effects: { cash: 0, valuation: -5, morale: 5, market: -5, innovation: 0 },
      outcome: "Returned refreshed. COO handled things. Perspective gained."
    },
    optionB: {
      text: "Push through",
      effects: { cash: 0, valuation: 5, morale: -15, market: 5, innovation: -10 },
      outcome: "Still standing. Health issues worsening. Team feeling the pressure."
    }
  },

  {
    id: "work_life_culture",
    title: "Work-Life Balance Crisis",
    description: "Team working unsustainable hours. Culture becoming toxic. Family complaints rising.",
    urgency: 2,
    repeatable: true,
    details: {
      background: "What started as startup hustle has become chronic overwork. The culture is getting toxic, and HR is fielding complaints from employees' families. People look exhausted in meetings.",
      considerations: "• Overwork drove early success but now causes attrition\n• Rest and boundaries enable long-term creativity and sustainability\n• But competitors aren't slowing down",
      tradeoff: "Pushing through vs. enforcing rest."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { morale: { max: 40 } },
      probability: 1.5
    },
    optionA: {
      text: "Enforce boundaries",
      effects: { cash: 0, valuation: -5, morale: 15, market: -5, innovation: 5 },
      outcome: "Sustainable pace established. Some productivity concerns."
    },
    optionB: {
      text: "One more sprint",
      effects: { cash: 5, valuation: 5, morale: -20, market: 5, innovation: -5 },
      outcome: "Sprint completed. More people burned out and leaving."
    }
  },

  {
    id: "founder_divorce",
    title: "Personal Crisis",
    description: "Going through divorce. Personal life affecting work. Team noticing. Board concerned.",
    urgency: 3,
    details: {
      background: "You're going through a difficult divorce. It's affecting your focus in meetings, and the team has noticed. Your board chair pulled you aside to 'check in' after you missed a key call.",
      considerations: "• Personal and professional life are deeply intertwined for founders\n• Transparency can build trust but vulnerability has risks\n• The team is watching how you handle adversity",
      tradeoff: "Transparency with team vs. maintaining boundaries."
    },
    triggers: {
      minTurn: 20,
      probability: 0.4
    },
    optionA: {
      text: "Be transparent with team",
      effects: { cash: 0, valuation: 0, morale: 5, market: -5, innovation: 0 },
      outcome: "Team supportive. Some investors worried. Space to heal."
    },
    optionB: {
      text: "Keep personal private",
      effects: { cash: 0, valuation: 0, morale: -5, market: 0, innovation: 0 },
      outcome: "Boundaries maintained. Team sensing something. Isolation."
    }
  },

  {
    id: "cofounder_equity_dispute",
    title: "Equity Dispute",
    description: "Early employee claiming they deserve more equity. Threatening lawsuit if not resolved.",
    urgency: 2,
    details: {
      background: "An early employee claims you promised them additional equity that was never documented. They're threatening a lawsuit. Your memory of the conversation is different, but their contributions were significant.",
      considerations: "• Early-stage promises are often vague and poorly documented\n• A legal win might be a cultural loss with the team\n• Settlements set precedents for future disputes",
      tradeoff: "Legal defense vs. cultural preservation."
    },
    triggers: {
      minTurn: 12,
      probability: 0.6
    },
    optionA: {
      text: "Generous settlement",
      effects: { cash: -10, valuation: 0, morale: 5, market: 0, innovation: 0 },
      outcome: "Dispute resolved. Some grumbling about precedent. Culture preserved."
    },
    optionB: {
      text: "Fight the claim",
      effects: { cash: -5, valuation: 0, morale: -10, market: 0, innovation: 0 },
      outcome: "Legal battle underway. Other early employees nervous. Trust damaged."
    }
  },

  {
    id: "executive_misconduct",
    title: "Executive Misconduct",
    description: "VP accused of inappropriate behavior. Multiple complaints. Need to act.",
    urgency: 1,
    details: {
      background: "Your VP of Sales—a top performer who's delivered 40% of revenue—has three credible complaints about inappropriate behavior. HR says the claims are serious. The sales team is split on what should happen.",
      considerations: "• Toxic high performers poison culture even when they deliver\n• Your response will permanently define company values\n• The entire team is watching how you handle this",
      tradeoff: "Company values vs. short-term performance."
    },
    triggers: {
      minTurn: 10,
      pillarConditions: { morale: { max: 50 } },
      probability: 0.6
    },
    optionA: {
      text: "Terminate immediately",
      effects: { cash: -10, valuation: 0, morale: 10, market: -5, innovation: -10 },
      outcome: "Strong message sent. Key projects at risk. Trust restored."
    },
    optionB: {
      text: "Investigation and coaching",
      effects: { cash: -5, valuation: 0, morale: -15, market: 0, innovation: 0 },
      outcome: "Second chance given. Team skeptical. Victims feel unheard."
    }
  },

  // === EXIT OPPORTUNITY SCENARIOS ===

  {
    id: "acquisition_offer_major",
    title: "Strategic Acquisition",
    description: "Tech giant offers $500M to acquire your company. Life-changing exit or continue building?",
    urgency: 4,
    details: {
      background: "A tech giant has offered $500M to acquire your company. The money would be life-changing for you and the team. But you started this to build something lasting, and the mission isn't complete.",
      considerations: "• This is most founders' dream exit scenario\n• The money is genuinely life-changing for everyone\n• But the mission isn't finished and integration often fails",
      tradeoff: "Life-changing exit vs. continuing the mission."
    },
    triggers: {
      minTurn: 25,
      pillarConditions: { valuation: { min: 75 }, market: { min: 65 } },
      probability: 0.15
    },
    optionA: {
      text: "Accept acquisition",
      effects: { cash: 30, valuation: 25, morale: 0, market: 10, innovation: -10 },
      outcome: "Acquisition complete. New chapter begins under new ownership.",
      endsGame: true,
      exitType: "acquisition"
    },
    optionB: {
      text: "Decline and continue",
      effects: { cash: 0, valuation: 10, morale: 15, market: 5, innovation: 10 },
      outcome: "Independence preserved. Team energized. Stakes are higher now."
    }
  },

  {
    id: "ipo_opportunity",
    title: "IPO Window",
    description: "Investment bankers say the IPO window is open. Public or stay private?",
    urgency: 4,
    details: {
      background: "Investment bankers are calling—the IPO window is wide open and your metrics are strong. Going public would bring massive capital and credibility, but also quarterly earnings pressure and intense scrutiny.",
      considerations: "• IPO is a major milestone bringing capital and legitimacy\n• But public markets demand quarterly performance and transparency\n• Market windows can close suddenly and unpredictably",
      tradeoff: "Public markets vs. private flexibility."
    },
    triggers: {
      minTurn: 35,
      pillarConditions: { valuation: { min: 85 }, market: { min: 75 }, cash: { min: 65 } },
      probability: 0.12
    },
    optionA: {
      text: "Pursue IPO",
      effects: { cash: 25, valuation: 20, morale: 5, market: 15, innovation: -5 },
      outcome: "IPO successful! You're now a public company CEO.",
      endsGame: true,
      exitType: "ipo"
    },
    optionB: {
      text: "Stay private longer",
      effects: { cash: 5, valuation: 5, morale: 5, market: 0, innovation: 10 },
      outcome: "Window passed. Team relieved or disappointed. More time to build."
    }
  },

  {
    id: "merger_proposal",
    title: "Merger of Equals",
    description: "Competitor proposes merger of equals. Combined company would dominate the market.",
    urgency: 4,
    details: {
      background: "Your main competitor has proposed a 'merger of equals.' Combined, you'd control 60% of the market. The scale would be powerful, but mergers-of-equals are notoriously difficult and someone usually ends up subordinate.",
      considerations: "• Mergers of equals rarely stay equal for long\n• Combined scale creates market dominance but execution risk is high\n• Culture clashes are almost guaranteed in mergers",
      tradeoff: "Market dominance vs. independent competition."
    },
    triggers: {
      minTurn: 30,
      pillarConditions: { valuation: { min: 70 }, market: { min: 70 } },
      probability: 0.1
    },
    optionA: {
      text: "Merge companies",
      effects: { cash: 10, valuation: 20, morale: -15, market: 25, innovation: -10 },
      outcome: "Merger complete. Massive integration ahead. Market dominant.",
      endsGame: true,
      exitType: "merger"
    },
    optionB: {
      text: "Remain independent",
      effects: { cash: 0, valuation: 5, morale: 10, market: -5, innovation: 5 },
      outcome: "Competition continues. May have created an enemy."
    }
  },

  {
    id: "retirement_opportunity",
    title: "Time to Step Down?",
    description: "You've built something great. Maybe it's time to let someone else lead while you enjoy the fruits.",
    urgency: 5,
    details: {
      background: "You've been at this for years. The company is thriving, your wealth is secured, and your family keeps asking when you'll slow down. A strong executive team could run things without you.",
      considerations: "• Knowing when to step aside is a form of wisdom\n• Fresh leadership might take the company even further\n• But letting go of your creation is incredibly difficult",
      tradeoff: "Retirement and family vs. continuing to build."
    },
    triggers: {
      minTurn: 50,
      pillarConditions: { valuation: { min: 70 }, morale: { min: 60 }, market: { min: 60 } },
      probability: 0.2
    },
    optionA: {
      text: "Retire as CEO",
      effects: { cash: 15, valuation: 5, morale: 0, market: 0, innovation: 0 },
      outcome: "You've done it. Time for the next chapter of life.",
      endsGame: true,
      exitType: "retirement"
    },
    optionB: {
      text: "Keep building",
      effects: { cash: 0, valuation: 5, morale: 5, market: 5, innovation: 5 },
      outcome: "The journey continues. Still more to accomplish."
    }
  },

  {
    id: "acquihire_offer",
    title: "Acqui-hire Offer",
    description: "Things aren't going well. Big company offers to acqui-hire the team. Graceful exit or fight on?",
    urgency: 2,
    details: {
      background: "The business isn't working. A major tech company has offered to acquire the team—not the product. Your engineers would get great jobs; the product would be shut down. It's a soft landing.",
      considerations: "• Acqui-hires save teams but kill products and dreams\n• This might be the best outcome available given the circumstances\n• But it might also be giving up right before a breakthrough",
      tradeoff: "Graceful exit vs. fighting on."
    },
    triggers: {
      minTurn: 15,
      pillarConditions: { 
        valuation: { max: 35 },
        morale: { min: 50 }
      },
      probability: 0.5
    },
    optionA: {
      text: "Accept acqui-hire",
      effects: { cash: 10, valuation: -10, morale: 0, market: -10, innovation: -5 },
      outcome: "Team lands safely. Product shut down. Chapter closed.",
      endsGame: true,
      exitType: "acquisition"
    },
    optionB: {
      text: "Fight to survive",
      effects: { cash: -10, valuation: 5, morale: 10, market: 5, innovation: 10 },
      outcome: "Team rallied for another push. This is the crucible moment."
    }
  }
];

// Combine base scenarios with character scenarios
export const allScenarios: Scenario[] = [...scenarioLibrary, ...characterScenarios];

