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
    details: {
      background: "First major customer signed. Team celebrating. Now the question: nurture this win or leverage it for growth?",
      considerations: "• Happy customers become references and advocates\n• Case studies unlock sales pipeline\n• Attention is zero-sum: customer success vs new deals\n• Early reputation sticks—good or bad",
      tradeoff: "Depth vs. velocity."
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
      background: "Budget for one senior hire. CTO wants engineer. Sales wants closer. Both are bottlenecks.",
      considerations: "• Engineers build what you sell\n• Salespeople sell what you build\n• Product velocity unlocks future deals\n• Closed deals fund future product\n• One choice starves the other",
      tradeoff: "Build vs. sell."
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
      background: "Advisors pushing you to pick a lane. Product excellence, market capture, or technical innovation. Can't do all three.",
      considerations: "• Quality builds loyalty but slows growth\n• Market share requires aggressive spending\n• Innovation creates moats but takes time\n• Companies that spread thin become nothing\n• Focus compounds, distraction kills",
      tradeoff: "Excellence vs. expansion."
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
      background: "Top-tier VC term sheet on the table. Big check, board seats, growth targets. Competitors are raising.",
      considerations: "• VC funding buys speed, costs autonomy\n• Board pressure reshapes culture\n• Funded competitors usually win\n• Independence preserves what makes you special\n• No going back once you take the money",
      tradeoff: "Fuel vs. freedom."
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
      background: "Board demands aggressive hiring to hit growth targets. Triple the team in six months.",
      considerations: "• Rapid hiring dilutes culture\n• Wrong hires are expensive and hard to undo\n• Board expectations shape future funding\n• Onboarding capacity is real\n• Missing targets damages credibility",
      tradeoff: "Speed vs. quality."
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
      background: "Rapid hiring created cliques. Old guard vs new hires. Culture fragmenting.",
      considerations: "• Early employees carry institutional knowledge\n• Culture work is expensive and slow\n• Self-organization risks permanent split\n• Problems compound silently until explosion\n• Attrition of key people is hard to reverse",
      tradeoff: "Integration vs. velocity."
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
      background: "Lead investor threatening to replace you. Missed targets two quarters running. Board divided.",
      considerations: "• Founder-CEO changes often kill company soul\n• But missing targets damages everyone\n• Capitulation sets precedent for more demands\n• Resistance risks losing your job\n• Board relationships hard to repair once broken",
      tradeoff: "Pride vs. pragmatism."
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
      background: "Competitor just raised massive round. Recruiting your team. Customers asking questions.",
      considerations: "• Emergency fundraising gets worse terms\n• Funded competitors can outspend you\n• Lean approach forces efficiency advantage\n• Team retention harder when outbid\n• Windows for funding close fast",
      tradeoff: "Capital vs. independence."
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
      background: "Only interested VC offers brutal terms. Running out of runway. Accept or cut deep.",
      considerations: "• Bad terms beat bankruptcy\n• Harsh preferences can wipe out founders\n• Cost cuts destroy momentum\n• Desperation is visible and contagious\n• Some companies never recover from bad deals",
      tradeoff: "Survival vs. fairness."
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
      background: "Feature 80% ready. Competitor launches in days. Ship now or polish first?",
      considerations: "• First-mover advantage is real\n• Bad launches create lasting reputation damage\n• Bugs compound faster than features\n• Customers rarely forgive poor first impressions\n• Windows close fast in competitive markets",
      tradeoff: "Speed vs. quality."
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
      background: "Product bugs went viral. Support overwhelmed. Press asking for comment. Crisis mode.",
      considerations: "• Response speed signals priorities\n• Emergency sprints burn teams\n• Slow fixes bleed customers\n• Public mea culpas can build or destroy trust\n• Some customers leave regardless",
      tradeoff: "Speed vs. sustainability."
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
      background: "Competitor shipped first. Feature parity lost. Deals stalling. Need new angle fast.",
      considerations: "• Second place rarely wins in enterprise\n• Price wars destroy margins\n• Upmarket moves take time\n• Differentiation requires conviction\n• Copying signals weakness",
      tradeoff: "Match vs. differentiate."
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
      background: "Growth flat. CTO proposes pivot. Sales wants to persist. Team divided.",
      considerations: "• Most pivots fail\n• But persistence with broken model is worse\n• Pivots confuse customers and team\n• Market timing matters more than execution\n• Data helps but doesn't decide",
      tradeoff: "Pivot vs. persist."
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
      background: "Team working unsustainable hours. Exhaustion visible. HR warning of attrition risk.",
      considerations: "• Burnout accumulates silently until explosion\n• Recovery takes 3x longer than prevention\n• Exhausted people make expensive mistakes\n• Rest improves creativity and output\n• Short-term velocity vs long-term capacity",
      tradeoff: "Push vs. preserve."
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
      background: "Multiple senior resignations. Citing burnout. Remaining team shaken. Crisis compounding.",
      considerations: "• Counter-offers rarely retain long-term\n• Institutional knowledge walks out the door\n• Attrition cascades—others follow\n• Hiring replacements takes months\n• Precedents are expensive",
      tradeoff: "Pay vs. rebuild."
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
      background: "Team returned from rest energized. Fresh ideas flowing. Window of opportunity.",
      considerations: "• Energy is temporary—use it wisely\n• Sustainable pace builds long-term capacity\n• Sprints capitalize but risk repeat burnout\n• Culture forms from repeated choices\n• Gratitude is a leadership asset",
      tradeoff: "Sustain vs. capitalize."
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
      background: "Lead engineer has big tech offer. Critical to infrastructure. Wants to stay if you match.",
      considerations: "• Counter-offers often delay inevitable departure\n• Key technical leaders are irreplaceable short-term\n• Matching sets expensive precedent\n• Losing them sets projects back months\n• Market rates create budget pressure",
      tradeoff: "Retain vs. precedent."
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
      background: "Board pushing diversity initiative. Current team homogeneous. Formal program or status quo?",
      considerations: "• Diverse teams outperform on innovation\n• Real programs require investment and patience\n• Half-measures often backfire\n• Hiring speed vs intentional building\n• Signals company values",
      tradeoff: "Inclusion vs. speed."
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
      background: "Major company acquisition offer. Board split. Life-changing money vs continued building.",
      considerations: "• Exits lock returns, cap upside\n• Acquisitions rarely retain founders long-term\n• Independence requires more risk and runway\n• Integration often fails\n• Board dynamics shift post-offer",
      tradeoff: "Exit vs. build."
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
      background: "Competitor slashed prices. Deals pausing. Sales wants to match. Finance warns of margin death.",
      considerations: "• Price wars destroy value for everyone\n• Matching compresses all customer margins\n• Premium positioning filters for quality buyers\n• Lost deals often weren't good deals anyway\n• Race to bottom rarely has winners",
      tradeoff: "Volume vs. margin."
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
      background: "Team split on remote vs office. Both camps dug in. Decision will create winners and losers.",
      considerations: "• Remote opens global talent pool\n• Office enables spontaneous collaboration\n• Hybrid satisfies nobody\n• Decision will cause attrition\n• Defines company identity long-term",
      tradeoff: "Access vs. cohesion."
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
      background: "COO wants formal processes. Engineers resist bureaucracy. At awkward scaling inflection.",
      considerations: "• Zero process creates dangerous chaos\n• Too much process kills startup speed\n• Right balance shifts as you scale\n• Recent incidents demand response\n• Velocity is competitive advantage",
      tradeoff: "Control vs. speed."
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
      background: "Potential data breach detected. Extent unclear. Next 72 hours critical.",
      considerations: "• Cover-ups are always worse than crimes\n• Full disclosure builds trust, causes pain\n• Legal wants assessment complete first\n• Customers never forgive secrecy\n• Breaches can end companies",
      tradeoff: "Transparency vs. assessment."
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
      background: "Co-founder conflict at breaking point. Team sensing tension. Vision fundamentally misaligned.",
      considerations: "• Co-founder divorces are expensive and public\n• Buyouts are clean but costly\n• Power struggles destroy companies\n• Team needs stable leadership\n• Sometimes partnerships must end",
      tradeoff: "Partnership vs. progress."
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
      background: "90 days of runway left. Board demands drastic action. Company survival at stake.",
      considerations: "• Layoffs extend runway, destroy capability\n• Desperate sales efforts rarely work\n• Team morale impacts everything\n• Rumors spread fast and poison culture\n• No good options, only least bad",
      tradeoff: "Cut vs. sprint."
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
      background: "Strong European demand. Losing deals to timezone gaps. Expansion vs focus decision.",
      considerations: "• International expansion is expensive and complex\n• Timing windows open and close\n• Local presence converts deals\n• Complexity compounds with distance\n• Home market depth vs global breadth",
      tradeoff: "Expand vs. dominate."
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
      background: "Distributed teams struggling with coordination. Meetings missed. Both sides frustrated.",
      considerations: "• Async work requires documentation discipline\n• Overlapping hours sacrifice work-life balance\n• Neither side should feel second-class\n• Culture forms from these choices\n• Scale requires intentional process",
      tradeoff: "Async vs. overlap."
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
      background: "Largest customer churning. 25% of revenue at risk. Champion gone, new buyer prefers competitor.",
      considerations: "• Customer concentration creates fragility\n• Feature requests bend roadmap\n• Lost deals often weren't good fits anyway\n• Short-term pain vs strategic clarity\n• Chasing bad fits wastes resources",
      tradeoff: "Retain vs. focus."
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
      background: "Technical debt crisis. Simple features taking weeks. CTO wants full stop to refactor.",
      considerations: "• Tech debt compounds like interest\n• Breaking point is expensive to cross\n• Refactoring pauses customer features\n• Building on broken foundation costs more later\n• Engineering morale suffers either way",
      tradeoff: "Fix vs. ship."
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
      background: "Customers demanding roadmap delivery. Frustrated by delays. Evaluating alternatives.",
      considerations: "• Invisible improvements don't count to customers\n• Rushing creates new problems\n• Customer patience has limits\n• Communication matters as much as delivery\n• Lost customers rarely return",
      tradeoff: "Quality vs. urgency."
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
      background: "Major company wants strategic partnership. Distribution potential huge. Strings attached.",
      considerations: "• Enterprise partnerships promise scale\n• But create dependency on their priorities\n• Integration work diverts resources\n• Channel conflict can emerge\n• Exit opportunities may increase or decrease",
      tradeoff: "Scale vs. control."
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
      background: "Partner demanding custom features. Threatens to exit. Engineering estimates months of one-off work.",
      considerations: "• Custom features alienate broader market\n• Losing partnership is expensive and public\n• Leverage dynamics favor large partners\n• One-off work creates maintenance burden\n• Product vision vs revenue reality",
      tradeoff: "Bend vs. lose."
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
      background: "Major press wants feature story. Requires sharing sensitive metrics publicly.",
      considerations: "• Press supercharges recruiting and sales\n• But exposes numbers to competitors\n• Transparency builds trust\n• Sets public expectations you must meet\n• Hard to walk back once public",
      tradeoff: "Visibility vs. privacy."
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
      background: "Team split on compensation: equity vs cash. Can't maximize both. Philosophy shapes culture.",
      considerations: "• Equity attracts believers, loses mercenaries\n• Cash attracts experience, increases burn\n• Philosophy signals company type\n• Consistency matters for fairness\n• Market rates create pressure",
      tradeoff: "Upside vs. stability."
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
      background: "CTO wants platform strategy. APIs, developer ecosystem. Multi-year bet, uncertain payoff.",
      considerations: "• Platforms create powerful network effects\n• But most platform plays fail\n• Requires years before payoff\n• Product focus ships faster\n• Ecosystem lock-in is valuable",
      tradeoff: "Platform vs. product."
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
      background: "Engineering team outgrown current leadership. VP needed. ex-FAANG or startup veteran?",
      considerations: "• FAANG brings process, risks bureaucracy\n• Startup vet brings scrappiness, lacks scale experience\n• Team stretched thin needs help now\n• Board credibility matters for funding\n• Cultural fit determines success",
      tradeoff: "Process vs. speed."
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
      background: "Customers requesting complementary product. Could double TAM or fragment focus.",
      considerations: "• Most second products fail\n• But untapped market opportunity is real\n• Split focus dilutes core product\n• Upsell potential increases deal size\n• Timing windows matter",
      tradeoff: "Focus vs. expand."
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
      background: "Major reseller wants to sell your product. Massive reach, but 40% revenue share required.",
      considerations: "• Channel partners accelerate growth\n• But reduce margins and control\n• Support burden increases\n• Customer relationships indirect\n• Pipeline can 3x overnight",
      tradeoff: "Reach vs. margin."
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
      background: "Fortune 100 wants in. Needs SOC 2, on-prem, dedicated support. Massive deal, massive work.",
      considerations: "• Enterprise logos unlock more enterprise\n• But requirements reshape product\n• Six months of engineering time\n• Revenue concentration creates risk\n• One customer shouldn't drive roadmap",
      tradeoff: "Logo vs. focus."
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
      background: "Competitor shipped your roadmap features first. Customers asking questions. Deals stalling.",
      considerations: "• Feature parity is table stakes\n• But copying signals weakness\n• Differentiation requires conviction\n• Rush jobs create tech debt\n• Market timing matters",
      tradeoff: "Parity vs. differentiate."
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
      background: "Churn creeping up. Retention dropping. Need dedicated customer success team.",
      considerations: "• Acquiring costs 5x more than retaining\n• CS teams are expensive\n• Churn is death spiral for SaaS\n• Support overwhelmed, needs help\n• Investment pays back long-term",
      tradeoff: "Invest vs. grow."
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
      background: "Office at 150% capacity. New HQ or distributed model? Long-term bet on work's future.",
      considerations: "• Nice offices aid recruiting\n• But 5-year leases lock you in\n• Remote-first is winning talent war\n• In-person culture creates bonds\n• Real estate bets hard to reverse",
      tradeoff: "Presence vs. flexibility."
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
      background: "Engineering at 40 people. Coordination bottleneck. CTO proposes full reorg.",
      considerations: "• Reorgs are painful and disruptive\n• But structure debt kills velocity\n• What worked at 15 fails at 40\n• Pods vs squads vs traditional teams\n• Culture shifts with structure",
      tradeoff: "Disrupt vs. drift."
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
      background: "Everyone adding AI. Customers asking. Delay roadmap 6 months or skip it?",
      considerations: "• AI is either fundamental or hype\n• Building in-house is expensive\n• Buying creates integration complexity\n• Waiting risks falling behind\n• Core roadmap delays cost deals",
      tradeoff: "Trend vs. focus."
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
      background: "Struggling competitor for sale. 20% market share. Consolidation or distraction?",
      considerations: "• Most acquisitions fail to deliver\n• But market consolidation is valuable\n• Integration is hard and expensive\n• Culture clashes common\n• Eliminating competition has worth",
      tradeoff: "Buy vs. let fail."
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
      background: "Investor pushing to add operating partner to board. More help or more oversight?",
      considerations: "• More board seats mean more opinions\n• Operating partners bring experience\n• But dynamics are delicate\n• New voices can help or gridlock\n• Hard to remove once added",
      tradeoff: "Help vs. control."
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
      background: "New privacy laws expanding. Compliance expensive. Violations worse. Engineering time trade-off.",
      considerations: "• Non-compliance risks fines and reputation\n• Compliance delays roadmap months\n• Early compliance can differentiate\n• Legal requirements keep expanding\n• Cost of waiting compounds",
      tradeoff: "Comply vs. ship."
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
      background: "Growth slowing. Marketing wants freemium tier. Competitors all offer free.",
      considerations: "• Freemium explodes top-of-funnel\n• But creates support burden without revenue\n• Risks cannibalizing paid conversions\n• Some products work free, others don't\n• Hard to reverse once launched",
      tradeoff: "Volume vs. quality."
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
      background: "Top accounts feel neglected. Want dedicated managers. Expensive retention insurance.",
      considerations: "• Losing top account costs more than hiring\n• White-glove doesn't scale\n• But neither does losing best customers\n• Creates two-tier service model\n• Retention ROI hard to measure",
      tradeoff: "Invest vs. scale."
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
      background: "Tech influencer with massive reach wants exclusive partnership. High cost, uncertain ROI.",
      considerations: "• Influencer marketing unproven for B2B\n• Their reputation becomes yours\n• Massive reach, but conversion unknown\n• Relationships unpredictable\n• Could be game-changer or waste",
      tradeoff: "Reach vs. ROI."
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
      background: "10K developers using free API. Some building businesses on it. Monetize or keep free?",
      considerations: "• Free API drove organic growth\n• But it's a cost center\n• Developer trust hard to rebuild\n• Monetization might cause revolt\n• Giving away value forever unsustainable",
      tradeoff: "Revenue vs. goodwill."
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
      background: "Board suggests executive coach. Investment in you or vote of no confidence?",
      considerations: "• Many successful CEOs have coaches\n• Self-improvement is strength\n• But optics matter in leadership\n• Team might interpret as weakness\n• Board signal could go either way",
      tradeoff: "Growth vs. optics."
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
      background: "Offer acceptance rate dropped 80% to 50%. Six-round process too intense?",
      considerations: "• Competition for talent is fierce\n• Easier process risks bad hires\n• Hard process loses good candidates\n• Bar matters for culture\n• Speed matters for candidates",
      tradeoff: "Bar vs. speed."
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
      background: "VP Product wants formal customer advisory board. Time investment vs insight value.",
      considerations: "• Customer-driven roadmaps can be powerful\n• Or lead to feature bloat\n• Customers know problems, not solutions\n• Managing expectations is work\n• Direct feedback channels are valuable",
      tradeoff: "Input vs. bloat."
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
      background: "5-year-old brand feels dated. Marketing wants complete rebrand. Expensive and risky.",
      considerations: "• Brand perception matters\n• Good brands evolve naturally\n• Bad rebrands destroy equity\n• Timing is everything\n• Confusion is temporary, identity is permanent",
      tradeoff: "Fresh vs. familiar."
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
      background: "Investors pushing profitability timeline. Growth-at-all-costs era ending. Cuts required.",
      considerations: "• Profitability proves business model\n• But premature optimization stunts growth\n• Cuts demoralize team\n• Board patience has limits\n• Efficient growth is new mantra",
      tradeoff: "Cut vs. invest."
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
      background: "CFO leaving for CEO role elsewhere. Key executive departure. Promote or recruit?",
      considerations: "• Executive departures create uncertainty\n• External search takes 6 months\n• Internal promotion is faster but risky\n• Institutional knowledge leaving\n• Fresh perspective has value",
      tradeoff: "Speed vs. experience."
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
      background: "Activist investor pushing for board shake-up. Publicly demanding changes. Fight or fold?",
      considerations: "• Activists are distracting\n• But sometimes right about changes\n• Fighting is expensive\n• Accommodating costs control\n• Other investors watching",
      tradeoff: "Fight vs. compromise."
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
      background: "Economy entering recession. Budgets freezing. Survival mode or investment mode?",
      considerations: "• Recessions kill weak companies\n• But create opportunities for strong ones\n• Conservative preserves capital\n• Aggressive gains share while others retreat\n• Downturn timing uncertain",
      tradeoff: "Preserve vs. attack."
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
      background: "Patent troll lawsuit. Vague claims. Settle quickly or fight in court?",
      considerations: "• Trolls prey on busy companies\n• Settling encourages more suits\n• Fighting is expensive and uncertain\n• Sets precedent either way\n• Distraction costs hard to measure",
      tradeoff: "Pay vs. fight."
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
      background: "Employee complaint about culture. PR crisis brewing. Investigate or defend?",
      considerations: "• Response defines culture going forward\n• Defensive responses often backfire\n• But so does admitting problems\n• Team watching how you handle this\n• Legal and ethical imperatives conflict",
      tradeoff: "Truth vs. defense."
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
      background: "Major customer bankrupt. 15% of revenue at risk. Outstanding invoices unpaid.",
      considerations: "• Customer concentration risk realized\n• Aggressive collection uncertain\n• Legal fees mount quickly\n• May recover partial or nothing\n• Diversification needed urgently",
      tradeoff: "Chase vs. move on."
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
      background: "New technology threatening your approach. Could be overhyped or game-changing.",
      considerations: "• Disruptions are overhyped until they're not\n• Early adoption can leapfrog competition\n• Late movers get stranded\n• Customer base might not care yet\n• Pivot costs are massive",
      tradeoff: "Adapt vs. optimize."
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
      background: "Exhausted. Doctor says step back. Health warning signs mounting. Company needs you.",
      considerations: "• CEO burnout kills companies\n• Self-care enables long-term leadership\n• Stepping back feels like failure\n• But continuing risks everything\n• Timing of absence matters",
      tradeoff: "Health vs. momentum."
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
      background: "Startup hustle became chronic overwork. Culture toxic. Families complaining.",
      considerations: "• Overwork drove early success\n• Now causing attrition\n• Rest enables creativity\n• But competitors aren't resting\n• Unsustainable pace catches up",
      tradeoff: "Push vs. rest."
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
      background: "Personal crisis affecting work. Team noticing distraction. Board watching.",
      considerations: "• Personal and professional intertwined\n• Transparency builds trust\n• But boundaries matter\n• Team watching how you handle this\n• Vulnerability can strengthen or weaken",
      tradeoff: "Share vs. shield."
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
      background: "Early employee claims undocumented equity promises. Threatening lawsuit.",
      considerations: "• Early promises often vague\n• Memory differs\n• Legal win might be cultural loss\n• Settlement sets precedent\n• Trust hard to rebuild",
      tradeoff: "Legal vs. cultural."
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
      background: "Top performer VP has multiple credible complaints. Toxic but effective.",
      considerations: "• Toxic high performers poison culture\n• Values matter\n• But so does delivery\n• Response defines culture\n• Team watching closely",
      tradeoff: "Values vs. performance."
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
      background: "Tech giant offers $500M acquisition. Life-changing money. Dream exit or premature?",
      considerations: "• Most founders' dream exit\n• Money is life-changing\n• But mission isn't complete\n• Team fate uncertain\n• Journey could continue",
      tradeoff: "Exit vs. build."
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
      background: "IPO window open. Metrics strong. Public or stay private longer?",
      considerations: "• Going public is milestone\n• But scrutiny is intense\n• Capital and credibility valuable\n• New challenges emerge\n• Timing windows close fast",
      tradeoff: "Public vs. private."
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
      background: "Competitor proposes merger. Combined 60% market share. Market dominance.",
      considerations: "• Mergers of equals rarely equal\n• Combined scale is powerful\n• But execution risk is high\n• Culture clashes common\n• Someone usually loses control",
      tradeoff: "Merge vs. compete."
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
      background: "Years of building complete. Wealth secured. Time to step down or keep going?",
      considerations: "• Knowing when to stop is wisdom\n• Fresh leadership might elevate further\n• Or might change everything\n• Letting go is hard\n• Family wants time",
      tradeoff: "Retire vs. continue."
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
      background: "Business struggling. Big tech wants team, not product. Graceful exit or fight on?",
      considerations: "• Acqui-hires save teams, kill products\n• Might be best outcome possible\n• Or giving up too early\n• Pride vs pragmatism\n• Mission worth fighting for?",
      tradeoff: "Exit vs. fight."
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

