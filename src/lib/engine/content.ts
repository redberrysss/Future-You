import type {
  Archetype,
  DecisionKind,
  DimensionKey,
  LifeDimensions,
  ScenarioIndicators,
  SnapshotIndicators,
} from "../types";

// ---------------------------------------------------------------------------
// Archetype content — deterministic templates that adapt to the user's profile.
// All text is generated content within a simulation; never a prediction.
// ---------------------------------------------------------------------------

export interface PhaseDecisionOption {
  label: string;
  kind: DecisionKind;
  effect: string;
  branchTarget: string;
}

export interface PhaseDef {
  at: number; // year offset from the future's start year
  title: string;
  category: string;
  what: string;
  why: string;
  ledTo: string;
  couldChange: string;
  skills: string[];
  opportunities: string[];
  decision?: {
    intro: string;
    options: PhaseDecisionOption[];
  };
}

export interface MomentDef {
  at: number;
  text: string;
}

export interface LetterSectionDef {
  heading: string;
  body: string;
}

export interface BridgeStepDef {
  title: string;
  how: string;
  experiment: string;
  effort: "Low" | "Medium" | "High";
}

export interface BackwardDef {
  at: number;
  title: string;
  note: string;
}

export interface CurvePoint {
  at: number;
  career: number;
  finance: number;
  freedom: number;
  stability: number;
}

export interface ArchetypeContent {
  id: Archetype;
  title: string;
  subtitle: string;
  eraRole: string;
  eraCompany: string;
  eraLocation: string;
  narrative: string;
  moments: MomentDef[];
  letterSections: LetterSectionDef[];
  letterSalutation: string;
  letterSignoff: string;
  bridgeSteps: BridgeStepDef[];
  backward: BackwardDef[];
  indicators: ScenarioIndicators;
  snapshot: SnapshotIndicators;
  dimensions: LifeDimensions;
  curve: CurvePoint[];
  phases: PhaseDef[];
  unexpected?: { note: string };
}

// ---------------------------------------------------------------------------

export const ARCHETYPE_META: Record<
  Archetype,
  { label: string; color: string; epithet: string }
> = {
  engineer: { label: "The Engineer", color: "#7cc3e8", epithet: "Experienced builder" },
  entrepreneur: { label: "The Entrepreneur", color: "#e2b877", epithet: "Founder" },
  researcher: { label: "The Researcher", color: "#a48bf2", epithet: "Deep technical explorer" },
  creator: { label: "The Creator", color: "#7ecf92", epithet: "Maker with an audience" },
  stable: { label: "The Stable Path", color: "#98a1b7", epithet: "Depth + calm" },
  unexpected: { label: "The Unexpected Path", color: "#d48aa8", epithet: "The path you didn't consider" },
};

const E = (title: string, category: string, what: string, why: string, ledTo: string, couldChange: string, skills: string[], opportunities: string[], decision?: PhaseDef["decision"]): PhaseDef => ({
  at: -1,
  title,
  category,
  what,
  why,
  ledTo,
  couldChange,
  skills,
  opportunities,
  decision,
});

// ---------------------------------------------------------------------------
// ENGINEER
// ---------------------------------------------------------------------------

export const ENGINEER: ArchetypeContent = {
  id: "engineer",
  title: "The Engineer",
  subtitle: "A compounding career of building systems people depend on",
  eraRole: "Principal Engineer",
  eraCompany: "A product company you helped shape",
  eraLocation: "{city}",
  narrative:
    "You choose depth. Instead of chasing every launch, you invest years in one craft. By {era} you are the person teams trust with hard problems — your reputation built one shipped project at a time. The path is stable in different ways: your value compounds, your life stays yours, and the options keep arriving.",
  moments: [
    { at: 1, text: "The first time code you wrote ships to real users, and it works." },
    { at: 3, text: "A colleague asks you to explain a system — and the whole room goes quiet." },
    { at: 5, text: "You turn down a flashy offer because your current work is too good to leave." },
    { at: 8, text: "You realize your name is now its own kind of credential." },
    { at: 10, text: "A junior engineer tells you they chose this team because of something you built." },
  ],
  letterSections: [
    {
      heading: "On the slow burn",
      body:
        "I know the version of you right now is wondering if you should be moving faster. Slow turned out to be the fastest thing I did. Year two felt invisible. Year five, people started noticing. By the end, the compounding was loud.",
    },
    {
      heading: "On the hard days",
      body:
        "There were weeks I wanted to throw the whole career away. I would tell that version of me: keep the faith in the craft, not in the outcome. The craft pays you back in ways the outcome never could.",
    },
    {
      heading: "What I'd keep",
      body:
        "A few big bets on skills, a respect for fundamentals, and the habit of finishing things. If I had any advice — build in public a little. It was the only marketing I ever needed.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— You, {era}",
  bridgeSteps: [
    {
      title: "Pick a domain and go deep",
      how: "Choose one technical area that interests you and commit to real depth in it for 6–12 months. Build projects in it, read the source, write about it.",
      experiment: "Ship one small, real project in that domain within 60 days — not a tutorial, something you actually use.",
      effort: "Medium",
    },
    {
      title: "Ship in public",
      how: "Document what you build: notes, commits, small posts. This builds the reputational compound that a career of depth relies on.",
      experiment: "Publish one short write-up of your most recent project this week. Share it somewhere a future employer or collaborator could see.",
      effort: "Low",
    },
    {
      title: "Find a hard problem",
      how: "Look for the messy real problem in your team or community that nobody wants to touch, and volunteer to understand it.",
      experiment: "Write down one painful problem you see at work this week, then sketch how you would begin solving it.",
      effort: "Medium",
    },
    {
      title: "Make your work visible",
      how: "Keep a simple record of your impact: what you built, what broke, what improved. One line per week is enough to compound by the end of the year.",
      experiment: "Start the log today with the last three wins where you had real impact.",
      effort: "Low",
    },
  ],
  backward: [
    { at: 10, title: "Principal Engineer — the work speaks for itself", note: "Deep reputation, shipped systems." },
    { at: 8, title: "Leading system architecture", note: "Ownership of a critical system." },
    { at: 6, title: "Senior Engineering role", note: "Trusted with hard problems." },
    { at: 4, title: "Depth in one domain", note: "Recognizable expertise." },
    { at: 2, title: "A body of shipped work", note: "Projects + public evidence." },
    { at: 0, title: "Choose depth, start building in public", note: "The first commit counts." },
  ],
  indicators: { risk: 28, freedom: 58, stability: 82, skillGrowth: 88 },
  snapshot: { careerGrowth: 88, financialStability: 78, skillDevelopment: 92, freeTime: 55, risk: 28, uncertainty: 34 },
  dimensions: {
    career: 88, finances: 78, skills: 92, projects: 70, location: 45, network: 62,
    lifestyle: 68, time: 58, learning: 85, opportunities: 78, risk: 28,
  },
  curve: [
    { at: 0, career: 30, finance: 30, freedom: 60, stability: 60 },
    { at: 2, career: 48, finance: 45, freedom: 58, stability: 68 },
    { at: 5, career: 68, finance: 62, freedom: 56, stability: 78 },
    { at: 8, career: 82, finance: 74, freedom: 58, stability: 82 },
    { at: 10, career: 88, finance: 78, freedom: 58, stability: 82 },
  ],
  phases: [
    E("First serious project", "project", "You commit to one real project — not a tutorial, something you actually want to exist.",
      "It stops theory and starts a track record.", "It becomes your calling card for the next step.",
      "If you had chosen the bigger company, the project would have competed with your evenings.",
      ["The craft of finishing things"], ["Portfolio", "Visibility"], {
      intro: "Your first fork in the road.",
      options: [
        { label: "Take the focused junior role", kind: "accept-job", effect: "Structured learning, slower discovery, a salary.", branchTarget: "stable" },
        { label: "Keep building the project", kind: "side-project", effect: "Less income, faster honing of the craft, a body of work.", branchTarget: "entrepreneur" },
        { label: "Go deep, stay where you are", kind: "stay", effect: "Compounding in place, lower risk.", branchTarget: "engineer" },
      ],
    }),
    E("First professional challenge", "career", "A real production problem lands on your desk — and nobody hands you the answer.",
      "It separates 'knows tutorials' from 'has solved before'.", "It earns you trust and bigger problems.",
      "Avoiding it would have quietly capped your growth.", ["Debugging under pressure", "System thinking"],
      ["A mentor's attention", "Visibility"], {
      intro: "How you approach this shapes the next few years.",
      options: [
        { label: "Take the deep role", kind: "accept-job", effect: "You go broader and harder, faster.", branchTarget: "engineer" },
        { label: "Move toward the startup scene", kind: "start-business", effect: "You start sampling chaos earlier.", branchTarget: "entrepreneur" },
        { label: "Stay and deepen here", kind: "stay", effect: "You compound where you are.", branchTarget: "stable" },
      ],
    }),
    E("Mastery begins", "skill", "You stop collecting the next shiny framework and master the ones you use.",
      "Depth, not breadth, becomes your edge.", "Colleagues start routing hard problems to you.",
      "Chasing novelty instead would have kept you average.", ["Deep practice", "Focus"], ["Speaking invitations", "Internal leadership"],
      {
        intro: "A tempting offer appears.",
        options: [
          { label: "Join the research path", kind: "continue-studying", effect: "More theory, deeper questions.", branchTarget: "researcher" },
          { label: "Stay on the build path", kind: "stay", effect: "More shipped systems, more trust.", branchTarget: "engineer" },
          { label: "Teach what you know", kind: "side-project", effect: "Audience + income diversification.", branchTarget: "creator" },
        ],
      }),
    E("Leading a system", "career", "You own an entire system now — its reliability, its evolution, its future.",
      "Ownership changes how you think; you become custodial.", "It's the first real sign of 'senior'.",
      "Refusing ownership would have kept you comfortably junior.", ["Architecture", "Reliability engineering"], ["Leadership offers", "Architecture roles"],
      {
        intro: "You're offered a choice about where this leads.",
        options: [
          { label: "Founding-engineer at a startup", kind: "start-business", effect: "Equity, chaos, huge learning.", branchTarget: "entrepreneur" },
          { label: "Deepen into architecture", kind: "stay", effect: "The engineering path compounds.", branchTarget: "engineer" },
        ],
      }),
    E("A fork: security or speed", "career", "You have enough reputation now that opportunities start choosing you.",
      "This is the season where decisions compound hardest.", "Whichever you pick, your floor rises.",
      "Taking a job purely for money here would have traded freedom.", ["Selection discipline", "Negotiation"], ["Founding offers", "Remote roles"],
      {
        intro: "The make-or-break fork.",
        options: [
          { label: "Launch your own thing", kind: "start-business", effect: "Full risk, full upside, full ownership.", branchTarget: "entrepreneur" },
          { label: "Stay the deep course", kind: "stay", effect: "Continued steadiness, continued growth.", branchTarget: "engineer" },
          { label: "Build an audience around the craft", kind: "side-project", effect: "Independence beyond one employer.", branchTarget: "creator" },
        ],
      }),
    E("The depth pays in public", "career", "Your track record starts producing opportunities without you asking.",
      "Reputation becomes a working asset.", "You get picky — and it's a privilege.", 
      "Undervaluing yourself now would have cost a decade.", ["Positioning", "Public work"], ["Speaking", "Writing", "High-value teams"],
      {
        intro: "A big decision about leverage arrives.",
        options: [
          { label: "Take the principal-style role", kind: "accept-job", effect: "Stability plus influence.", branchTarget: "stable" },
          { label: "Keep the builder path", kind: "stay", effect: "Compounding continues.", branchTarget: "engineer" },
        ],
      }),
    E("Building the machine, not just the code", "career", "You start designing the environment around you: who you work with, what you allow.",
      "Craft alone stops scaling; context scales.", "Your work and life start aligning.",
      "Staying reactive would have capped the ceiling.", ["Team building", "Judgment"], ["C-level trust", "Board exposure"],
      {
        intro: "The system offers you a different track.",
        options: [
          { label: "Go independent / consult", kind: "travel", effect: "Freedom, variable income.", branchTarget: "creator" },
          { label: "Continue deepening", kind: "stay", effect: "The engineer's path continues.", branchTarget: "engineer" },
        ],
      }),
    E("The line between craft and venture blurs", "skill", "Someone wants your expertise as a co-founder. The offer is real this time.",
      "Ten years of depth make you valuable to start with.", "You could stay safe — or take the leap.",
      "Waiting for the 'perfect' moment might have meant never leaping.", ["Strategic thinking", "Risk assessment"], ["Co-founder offers", "Equity options"],
      {
        intro: "This is either your final architect step or your first founder step.",
        options: [
          { label: "Found the company", kind: "start-business", effect: "The entrepreneur's path from a position of strength.", branchTarget: "entrepreneur" },
          { label: "Stay the course", kind: "stay", effect: "Depth and stability continue.", branchTarget: "engineer" },
        ],
      }),
    E("Principal Engineer", "career", "You are now the person people call when it has to work.",
      "A decade of depth becomes a permanent asset.", "Your name is its own credential.",
      "Chasing titles would have been a distraction from the actual work.", ["Mentorship", "Leadership"], ["Advisory", "Teaching"],
      { intro: "Stability or more adventure?", options: [
        { label: "Stay at the peak of the craft", kind: "stay", effect: "Comfortable, respected, excellent.", branchTarget: "engineer" },
        { label: "Take one more big swing", kind: "pivot", effect: "Risk, but a new mountain.", branchTarget: "entrepreneur" },
      ] }),
    E("The Engineer — {era}", "career", "You look back at a career shaped by depth, patience and shipped work.",
      "The compounding theory quietly became true.", "You are exactly as useful as you hoped — and calmer than you expected.",
      "Nothing to change; the path chose itself.", ["Wisdom", "Calm"], ["Legacy projects", "Advising"],
      { intro: "The loop closes here.", options: [
        { label: "This is your future", kind: "stay", effect: "The engineer's arc, complete.", branchTarget: "engineer" },
      ] }),
  ],
};

// ---------------------------------------------------------------------------
// ENTREPRENEUR
// ---------------------------------------------------------------------------

export const ENTREPRENEUR: ArchetypeContent = {
  id: "entrepreneur",
  title: "The Entrepreneur",
  subtitle: "Turning a restless idea into a company people use",
  eraRole: "Founder",
  eraCompany: "A {n}-person company you started",
  eraLocation: "{city}",
  narrative:
    "You don't wait for permission. You start small, experiment constantly, and let the market teach you. By {era} you run a company you built from nothing — and you carry the scars and the skills that came with it. Not every bet hit. Enough of them did.",
  moments: [
    { at: 1, text: "The first stranger — a real stranger — pays for what you built." },
    { at: 2, text: "You almost quit, then one user emails to say your product changed their week." },
    { at: 4, text: "Your team outgrows your apartment. You notice, because you schedule a meeting in the kitchen and there's nowhere to sit." },
    { at: 7, text: "A founder you admire asks your opinion on something — and listens." },
    { at: 10, text: "You interview a candidate who says they joined your industry because of your company's story." },
  ],
  letterSections: [
    {
      heading: "On the leap",
      body:
        "I wrote this from the other side of a decision you're still staring at. The leap was not a single moment — it was a thousand small ones. Most of them didn't look brave. They looked like: same salary, fewer guarantees, more learning.",
    },
    {
      heading: "On failure",
      body:
        "I failed in public, more times than I counted. The failure was never the bill. The bill was the months where I confused 'failing' with 'being failed'.",
    },
    {
      heading: "On the {era} version of you",
      body:
        "This version of you has traded certainty for a life that is fully your own. Some days I'd trade it back. Most days I wouldn't.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— The {era} you",
  bridgeSteps: [
    {
      title: "Find a real problem",
      how: "Talk to people in a niche you know. Ask what annoys them daily, what they'd pay to fix, what they already pay for.",
      experiment: "Interview 5 people this week about one pain point. Write down what you hear — not what you expected.",
      effort: "Medium",
    },
    {
      title: "Sell the problem before the product",
      how: "Describe a solution and check whether anyone reaches for their wallet. Pre-selling is the cheapest market research.",
      experiment: "Post a description of a hypothetical fix in a community where the pain lives. Count the replies that offer money.",
      effort: "Low",
    },
    {
      title: "Build a messy MVP",
      how: "Build the smallest thing that solves the pain for one person. Ugly is fine. Useful is not negotiable.",
      experiment: "Ship a manual, partly-automated version of your idea to a real user within 2 weeks.",
      effort: "High",
    },
    {
      title: "Charge real money early",
      how: "Put a price on it. Free users tell you it's 'nice'. Paying users tell you it's needed.",
      experiment: "Get one person to pay for the MVP — any amount — this month.",
      effort: "Medium",
    },
    {
      title: "Decide on the vehicle",
      how: "Run the numbers on freelance, agency, product, and employment income. Start with whatever preserves the longest runway to experiment.",
      experiment: "Write the income experiment map: what earns, what builds optionality, what costs you.",
      effort: "Low",
    },
  ],
  backward: [
    { at: 10, title: "Established company", note: "The company you built from nothing." },
    { at: 8, title: "Growth and a real team", note: "You lead people now." },
    { at: 6, title: "Product-market fit", note: "Users stay because it works." },
    { at: 4, title: "First revenue engine", note: "A repeatable way money comes in." },
    { at: 2, title: "First customers", note: "People who pay for the first version." },
    { at: 1, title: "Side project / MVP", note: "The smallest real thing." },
    { at: 0, title: "Pick a problem", note: "Start where today you are." },
  ],
  indicators: { risk: 82, freedom: 92, stability: 32, skillGrowth: 78 },
  snapshot: { careerGrowth: 80, financialStability: 30, skillDevelopment: 82, freeTime: 35, risk: 85, uncertainty: 82 },
  dimensions: {
    career: 82, finances: 34, skills: 80, projects: 92, location: 52, network: 74,
    lifestyle: 52, time: 30, learning: 84, opportunities: 92, risk: 84,
  },
  curve: [
    { at: 0, career: 25, finance: 20, freedom: 40, stability: 25 },
    { at: 2, career: 40, finance: 28, freedom: 48, stability: 28 },
    { at: 4, career: 62, finance: 45, freedom: 70, stability: 42 },
    { at: 6, career: 78, finance: 55, freedom: 82, stability: 55 },
    { at: 8, career: 85, finance: 70, freedom: 88, stability: 62 },
    { at: 10, career: 86, finance: 76, freedom: 90, stability: 66 },
  ],
  phases: [
    E("The first idea", "project", "You notice an annoying, recurring problem nobody is treating seriously.",
      "Problems are the raw material of companies.", "It plants a seed you keep returning to.",
      "Ignoring it would have been the easiest — and most expensive — option.",
      ["Pattern recognition"], ["A niche to explore"], {
      intro: "Your first real choice.",
      options: [
        { label: "Build it on the side", kind: "side-project", effect: "Keep income, learn speed.", branchTarget: "entrepreneur" },
        { label: "Take the solid job first", kind: "accept-job", effect: "Safety, savings, slower start.", branchTarget: "stable" },
        { label: "Study the problem deeply", kind: "continue-studying", effect: "Understanding, delayed action.", branchTarget: "researcher" },
      ],
    }),
    E("A side project, quietly real", "project", "You spend your nights on a rough version — and a real stranger uses it.",
      "First validation beats any business plan.", "You now have evidence, not just an opinion.",
      "Waiting to 'be ready' would have delayed everything.",
      ["Rapid prototyping", "Listening to users"], ["Early adopters", "Feedback loops"], {
      intro: "The project needs a decision.",
      options: [
        { label: "Give it serious hours", kind: "side-project", effect: "It becomes a real possibility.", branchTarget: "entrepreneur" },
        { label: "Keep it a hobby", kind: "stay", effect: "Zero risk, zero moat.", branchTarget: "stable" },
        { label: "Sell the process, not just the tool", kind: "side-project", effect: "Layer content onto the build.", branchTarget: "creator" },
      ],
    }),
    E("First customers", "project", "Someone — not your mom — pays money for what you built.",
      "Money is the market saying yes.", "The first revenue changes how you see yourself.",
      "Free distribution would have flattered you without sustaining you.",
      ["Pricing", "Distribution"], ["Revenue", "Referrals"], {
      intro: "The salary question appears.",
      options: [
        { label: "Keep the job, run it nights", kind: "stay", effect: "Safe, tiring, slower.", branchTarget: "stable" },
        { label: "Go part-time / freelance to fund it", kind: "accept-job", effect: "Runway for the experiment.", branchTarget: "entrepreneur" },
        { label: "Quit and go full-time", kind: "start-business", effect: "All-in. Maximum learning.", branchTarget: "entrepreneur" },
      ],
    }),
    E("The startup experiment", "career", "You structure it like a bet: a budget, a timeline, a definition of failure.",
      "Experiments beat hopes for clarity.", "Failure and success both become learnable.",
      "Unstructured effort would have burned you without a lesson.",
      ["Experimentation", "Lean methods"], ["Founders", "Mentors"], {
      intro: "What shape does the bet take?",
      options: [
        { label: "Bootstrap and stay lean", kind: "start-business", effect: "Slow, yours, sustainable.", branchTarget: "entrepreneur" },
        { label: "Seek funding / a co-founder", kind: "pivot", effect: "Faster, diluted, higher stakes.", branchTarget: "unexpected" },
        { label: "Treat it as a 6-month experiment", kind: "stay", effect: "Bound the downside.", branchTarget: "stable" },
      ],
    }),
    E("A real signal", "project", "Either it grows, or it clearly won't — you find out which.",
      "Decisive data ends the fantasy loop.", "You either double down or redeploy.",
      "Ignoring the signal is the entrepreneur's oldest mistake.",
      ["Metrics", "Honest analysis"], ["Clear direction"], {
      intro: "The signal forces your hand.",
      options: [
        { label: "Double down", kind: "start-business", effect: "More risk, more upside.", branchTarget: "entrepreneur" },
        { label: "Pivot toward a steadier model", kind: "pivot", effect: "Consulting or services for cash.", branchTarget: "creator" },
        { label: "Rejoin employment, keep the side project", kind: "accept-job", effect: "Reset and rebuild slowly.", branchTarget: "stable" },
      ],
    }),
    E("Co-founder, or going it alone", "career", "You weigh building solo versus finding someone who balances your gaps.",
      "Team multiplies energy — and complexity.", "Either way, the company gets real.",
      "Settling for the wrong partner would have cost years.",
      ["Hiring", "Partnership"], ["The missing co-founder skill"], {
      intro: "Structure decision.",
      options: [
        { label: "Stay solo and mean", kind: "stay", effect: "All yours, slower.", branchTarget: "entrepreneur" },
        { label: "Bring in a co-founder / first hire", kind: "pivot", effect: "Faster, shared.", branchTarget: "unexpected" },
      ],
    }),
    E("Product-market fit (or the honest close)", "project", "Users stick around because it fixes something real — retention, not downloads.",
      "Fit is the inflection where effort becomes momentum.", "The company starts to run itself.",
      "Chasing growth before fit would have been the classic trap.",
      ["Retention", "Roadmapping"], ["Scale questions"], {
      intro: "The growth fork.",
      options: [
        { label: "Raise and grow fast", kind: "invest", effect: "Scale, board, pressure.", branchTarget: "unexpected" },
        { label: "Grow slowly and profitably", kind: "stay", effect: "Freedom, control, patience.", branchTarget: "entrepreneur" },
      ],
    }),
    E("The company expands", "career", "You hire people who are smarter than you in their lanes.",
      "The shift from builder to leader is the second founding.", "The company now outlives any single day.",
      "Hiring for comfort instead of capability would have capped it.",
      ["Leadership", "Delegation"], ["A management team"], {
      intro: "The identity decision.",
      options: [
        { label: "Stay the product's soul", kind: "pivot", effect: "Building stays central.", branchTarget: "engineer" },
        { label: "Become the company's leader", kind: "stay", effect: "The founder's arc completes.", branchTarget: "entrepreneur" },
      ],
    }),
    E("Maturity", "career", "Systems, mentors, and a real role structure replace the chaos of year one.",
      "Chaos is how it starts; systems are how it lasts.", "You begin to plan in years.",
      "Romanticizing chaos would have stalled the company.",
      ["Organizational thinking", "Culture"], ["Acquisition interest"], {
      intro: "A strategic bend in the road.",
      options: [
        { label: "Keep building the company", kind: "stay", effect: "The founder's arc deepens.", branchTarget: "entrepreneur" },
        { label: "Return to deep craft ownership", kind: "pivot", effect: "Trade leadership for building.", branchTarget: "engineer" },
      ],
    }),
    E("The Entrepreneur — {era}", "career", "You run a company that employs people, serves customers, and started with a hunch.",
      "The hunch became a machine.", "You are freer and more accountable than you could have explained at 24.",
      "Every big mistake taught something the school version of you could never have guessed.",
      ["Resilience", "Perspective"], ["Legacy", "Second acts"], {
      intro: "The loop closes.",
      options: [
        { label: "This is your future", kind: "stay", effect: "The entrepreneur's arc, complete.", branchTarget: "entrepreneur" },
      ],
    }),
  ],
};

// ---------------------------------------------------------------------------
// RESEARCHER
// ---------------------------------------------------------------------------

export const RESEARCHER: ArchetypeContent = {
  id: "researcher",
  title: "The Researcher",
  subtitle: "Going as deep as a question can take you",
  eraRole: "Research lead",
  eraCompany: "A lab or applied research group",
  eraLocation: "{city}",
  narrative:
    "You choose questions over answers. Instead of racing to ship, you build a depth no one else has — reading, experimenting, failing in ways that compound. By {era} your skill at understanding hard things is itself the career.",
  moments: [
    { at: 2, text: "A result you found finally works — after the 40th attempt." },
    { at: 4, text: "A stranger cites your work in a paper you didn't know existed." },
    { at: 6, text: "You present and the silence after is the good kind." },
    { at: 8, text: "A student asks a question that teaches you something new." },
    { at: 10, text: "You realize the field has quietly started orbiting questions you cared about in 2026." },
  ],
  letterSections: [
    {
      heading: "On the loneliness of depth",
      body:
        "Deep work is lonely, and I want to tell you it's supposed to be. The months of literature, the failed experiments, the paragraphs that go nowhere — this is the price of knowing something the world doesn't know yet.",
    },
    {
      heading: "On the slow answers",
      body:
        "You asked me whether it was worth being the slowest person in the room, the one still reading while everyone else shipped. It was. The compounding is real — it just pays in a currency measured in years.",
    },
    {
      heading: "On what became of the hustle",
      body:
        "Your restlessness found a home here, in questions. The curiosity you were afraid was a distraction turned out to be the entire point.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— You, {era}",
  bridgeSteps: [
    {
      title: "Define a question, not a topic",
      how: "Narrow what fascinates you into one falsifiable question you could spend years on.",
      experiment: "Write the question. Rewrite it until you could explain it to a stranger in two sentences.",
      effort: "Low",
    },
    {
      title: "Open the literature properly",
      how: "Survey the last 5 years of work on your question. Find the open problems at the edges.",
      experiment: "Collect 20 papers. Highlight the sentence in each that names an open problem.",
      effort: "Medium",
    },
    {
      title: "Replicate something small",
      how: "Reproduce a published result — the fastest way into a field's tacit knowledge.",
      experiment: "Pick the smallest reproducible result and recreate it this quarter.",
      effort: "High",
    },
    {
      title: "Find the humans",
      how: "Labs, reading groups and conference discords are where norms and questions live.",
      experiment: "Attend one event or read one group's seminar recordings this month.",
      effort: "Low",
    },
  ],
  backward: [
    { at: 10, title: "Research lead — the field knows your name", note: "A recognized body of work." },
    { at: 7, title: "Leading a research thread", note: "Ownership of a question." },
    { at: 5, title: "Advanced degree / lab role", note: "Structured depth." },
    { at: 3, title: "First results & citations", note: "Evidence you can go deep." },
    { at: 1, title: "Literature + replication", note: "Enter the field properly." },
    { at: 0, title: "Pick the question", note: "Start where today you are." },
  ],
  indicators: { risk: 38, freedom: 68, stability: 58, skillGrowth: 82 },
  snapshot: { careerGrowth: 68, financialStability: 52, skillDevelopment: 90, freeTime: 60, risk: 38, uncertainty: 62 },
  dimensions: {
    career: 68, finances: 50, skills: 90, projects: 68, location: 55, network: 58,
    lifestyle: 64, time: 60, learning: 95, opportunities: 62, risk: 38,
  },
  curve: [
    { at: 0, career: 20, finance: 24, freedom: 40, stability: 30 },
    { at: 3, career: 38, finance: 36, freedom: 52, stability: 46 },
    { at: 6, career: 56, finance: 46, freedom: 62, stability: 56 },
    { at: 10, career: 70, finance: 54, freedom: 66, stability: 60 },
  ],
  phases: [
    E("Choose the question", "learning", "You stop trying to cover everything. One genuinely hard question becomes your work.",
      "Depth comes from narrowing, not broadening.", "You now have a compass for reading and building.",
      "The broad 'everything' path would have kept you shallow.",
      ["Focused reading", "Question framing"], ["A field to enter"], {
      intro: "Your first fork.",
      options: [
        { label: "Enter an advanced program", kind: "continue-studying", effect: "Structure, credibility, debt.", branchTarget: "researcher" },
        { label: "Study independently while working", kind: "stay", effect: "Slow, free, no debt.", branchTarget: "stable" },
        { label: "Learn by building on the frontier", kind: "side-project", effect: "Applied depth.", branchTarget: "engineer" },
      ],
    }),
    E("The first deep dive", "learning", "You read a full research area — a hundred papers, a note system, a growing obsession.",
      "Mastery of context is the hidden 80% of research.", "You can now have real opinions in the field.",
      "Skipping the survey would have built on sand.",
      ["Literature mapping", "Notetaking at scale"], ["Research community"], {
      intro: "Where does the dive happen?",
      options: [
        { label: "In a lab / university", kind: "continue-studying", effect: "Guidance, pressure, peers.", branchTarget: "researcher" },
        { label: "In an applied team", kind: "stay", effect: "Real constraints, fast feedback.", branchTarget: "engineer" },
      ],
    }),
    E("A first result", "project", "You get a small original result — modest, but yours.",
      "First results break the 'too hard for me' barrier.", "You belong now; the evidence says so.",
      "Abandoning at the first failure was the real risk.",
      ["Experimental design", "Patience"], ["A first presentation"], {
      intro: "A temptation to fold deep work into products.",
      options: [
        { label: "Keep the pure research track", kind: "continue-studying", effect: "Depth compounds.", branchTarget: "researcher" },
        { label: "Apply the result commercially", kind: "start-business", effect: "A company from the depth.", branchTarget: "entrepreneur" },
        { label: "Teach it as content", kind: "side-project", effect: "Audience from expertise.", branchTarget: "creator" },
      ],
    }),
    E("A community appears", "network", "You find the small group of people who care about the same question.",
      "Research is social, despite the stereotype.", "Feedback sharpens your instinct enormously.",
      "Isolating would have been the slow death of the work.",
      ["Collaboration", "Communication"], ["Peer review", "Mentors"], {
      intro: "Where do you place yourself?",
      options: [
        { label: "Stay in academia", kind: "continue-studying", effect: "Prestige, pressure, tenure track.", branchTarget: "researcher" },
        { label: "Go to an industry lab", kind: "accept-job", effect: "Resources, less publishing.", branchTarget: "engineer" },
      ],
    }),
    E("Depth compounds", "skill", "Your combination of fundamentals and niche clarity is now rare.",
      "Few people know both what you know and why it matters.", "Offers arrive — papers, talks, projects.",
      "Refusing to specialise would have kept you interchangeable.",
      ["Deep specialization", "Translation"], ["Invitations", "Opportunities"], {
      intro: "The road forks again.",
      options: [
        { label: "Lead a stream of research", kind: "continue-studying", effect: "The research arc continues.", branchTarget: "researcher" },
        { label: "Spin the depth into a product", kind: "start-business", effect: "Founder with unusual depth.", branchTarget: "entrepreneur" },
      ],
    }),
    E("A position of depth", "career", "Someone pays you mainly to understand hard things and push them forward.",
      "The bet you placed at the start is paying.", "Your role is now 'the person who knows'.",
      "Chasing breadth elsewhere would have discarded the moat.",
      ["Research leadership", "Mentorship"], ["Own research thread"], {
      intro: "Where does the position live?",
      options: [
        { label: "An industry research group", kind: "accept-job", effect: "Impact, resources, freedom.", branchTarget: "engineer" },
        { label: "Academia", kind: "continue-studying", effect: "Independence, teaching, pressure.", branchTarget: "researcher" },
        { label: "Start a lab / company around the work", kind: "start-business", effect: "Maximum control, maximum risk.", branchTarget: "entrepreneur" },
      ],
    }),
    E("Leading a thread", "career", "You own a direction: the question, the team, the long arc of results.",
      "Leading a thread is the researcher's version of leadership.", "Your students and peers rise with you.",
      "Hoarding the work instead of sharing it would have slowed everything.",
      ["Team science", "Grant craft"], ["Students", "Research funding"], {
      intro: "A strategic decision.",
      options: [
        { label: "Keep the deep research arc", kind: "continue-studying", effect: "Discovery first.", branchTarget: "researcher" },
        { label: "Bend toward applied impact", kind: "pivot", effect: "Products and adoption.", branchTarget: "engineer" },
      ],
    }),
    E("A recognized name", "network", "You present, get cited, get argued with — publicly, respectfully.",
      "Reputation in research is a slow, earned asset.", "Your questions now attract collaborators.",
      "Chasing citation games would have hollowed the work.",
      ["Scholarship", "Generosity"], ["Collaborations", "Keynotes"], {
      intro: "Public or pure?",
      options: [
        { label: "Write and teach publicly", kind: "side-project", effect: "Audience + income safety.", branchTarget: "creator" },
        { label: "Stay inside the walls", kind: "continue-studying", effect: "Focus, less visibility.", branchTarget: "researcher" },
      ],
    }),
    E("Research lead", "career", "You run a group or lab. Your job is now enabling others' depth at scale.",
      "The deepest leverage is building the next set of people.", "You are the person you needed ten years ago.",
      "Keeping your hands off the code was the hard but right move.",
      ["Leadership", "Architecture of teams"], ["Legacy projects"], {
      intro: "The final fork.",
      options: [
        { label: "Deepen the leadership role", kind: "stay", effect: "The arc completes.", branchTarget: "researcher" },
        { label: "Found a venture from the research", kind: "start-business", effect: "Take the depth to market.", branchTarget: "entrepreneur" },
      ],
    }),
    E("The Researcher — {era}", "career", "You are trusted with the hardest questions, and you kept asking them.",
      "The patience was the strategy all along.", "You are exactly as deep as you dared to be.",
      "Nothing feels like a missed detour.",
      ["Wisdom", "Curiosity, intact"], ["The next question"], {
      intro: "The loop closes.",
      options: [
        { label: "This is your future", kind: "stay", effect: "The researcher's arc, complete.", branchTarget: "researcher" },
      ],
    }),
  ],
};

// ---------------------------------------------------------------------------
// CREATOR
// ---------------------------------------------------------------------------

export const CREATOR: ArchetypeContent = {
  id: "creator",
  title: "The Creator",
  subtitle: "Building in public, teaching as you go, owning your audience",
  eraRole: "Independent maker",
  eraCompany: "A small studio you run with collaborators",
  eraLocation: "{city}",
  narrative:
    "You combine craft with a voice. Instead of interviewing for one audience's approval, you build your own: small products, honest writing, work in public. By {era} your income comes from many places — and from being yourself.",
  moments: [
    { at: 1, text: "One stranger shares your work and 40 more appear." },
    { at: 3, text: "Your first paid customer found you, not the other way around." },
    { at: 5, text: "You refuse a 'safe' offer because your own thing is finally real." },
    { at: 8, text: "A collaborator you admire slides into your inbox — wanting to work with you." },
    { at: 10, text: "Someone tells you your work got them to start their own thing." },
  ],
  letterSections: [
    {
      heading: "On being the product",
      body:
        "I used to think putting yourself into the work was a weakness. It's the only supply that doesn't run out. The version of you who wins here is the honest one — polish the work, not the persona.",
    },
    {
      heading: "On the feast and famine",
      body:
        "Some months are loud, some are silent. I built a rhythm that survived both. The trick wasn't discipline — it was building for people, not for metrics.",
    },
    {
      heading: "On ownership",
      body:
        "Platforms change, algorithms forget. But the audience you built directly, one person at a time — that's the asset. You were right to want it.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— You, {era}",
  bridgeSteps: [
    {
      title: "Choose a lane that's honest",
      how: "Pick the intersection of what you're good at, what you like, and what you can talk about for years.",
      experiment: "Write the two-sentence description of your lane. Show it to one friend who'll be honest.",
      effort: "Low",
    },
    {
      title: "Build in public",
      how: "Document the build as it happens. Weekly notes, screenshots, honest numbers.",
      experiment: "Publish one 'week in the build' post — no selling, just process.",
      effort: "Low",
    },
    {
      title: "Make something small and paid",
      how: "A guide, a tool, a template — under one hundred dollars, real value, clearly yours.",
      experiment: "Ship one paid thing this quarter to at least one person who isn't a friend.",
      effort: "High",
    },
    {
      title: "Diversify the income streams",
      how: "Product + teaching + writing/coaching. When one is quiet, another carries the year.",
      experiment: "Map the three streams you'll start. Begin the easiest one this month.",
      effort: "Medium",
    },
  ],
  backward: [
    { at: 10, title: "An independent studio", note: "A living made many ways." },
    { at: 7, title: "A real audience + income mix", note: "The moat is direct connection." },
    { at: 5, title: "Making a steady independent income", note: "Products + teaching + writing." },
    { at: 3, title: "First paying audience", note: "People who value your work." },
    { at: 1, title: "Building in public", note: "Evidence and voice." },
    { at: 0, title: "Pick the lane", note: "Start where today you are." },
  ],
  indicators: { risk: 62, freedom: 82, stability: 42, skillGrowth: 74 },
  snapshot: { careerGrowth: 62, financialStability: 40, skillDevelopment: 80, freeTime: 58, risk: 62, uncertainty: 68 },
  dimensions: {
    career: 62, finances: 42, skills: 78, projects: 86, location: 70, network: 68,
    lifestyle: 70, time: 50, learning: 80, opportunities: 74, risk: 60,
  },
  curve: [
    { at: 0, career: 20, finance: 16, freedom: 45, stability: 20 },
    { at: 2, career: 32, finance: 26, freedom: 55, stability: 30 },
    { at: 5, career: 50, finance: 46, freedom: 72, stability: 46 },
    { at: 8, career: 60, finance: 58, freedom: 82, stability: 58 },
    { at: 10, career: 66, finance: 62, freedom: 84, stability: 58 },
  ],
  phases: [
    E("Build in public", "project", "You decide the build itself is content — notes, sketches, raw progress.",
      "Public process becomes both marketing and accountability.", "A small audience starts following the work.",
      "Waiting for a finished masterpiece would have meant zero visibility.",
      ["Process documentation", "Writing"], ["A first audience"], {
      intro: "Your first fork.",
      options: [
        { label: "Keep the day job, build nights", kind: "stay", effect: "Safety, slower audience.", branchTarget: "stable" },
        { label: "Make building your main work", kind: "start-business", effect: "Speed, exposure to uncertainty.", branchTarget: "creator" },
      ],
    }),
    E("A first audience", "network", "A post catches. Strangers follow the build, not the persona.",
      "An audience is the creator's only durable asset.", "Your next launches start with an existing crowd.",
      "Chasing algorithms instead of people would have hollowed it.",
      ["Communicating simply", "Consistency"], ["Direct connection"], {
      intro: "The attention is here — what now?",
      options: [
        { label: "Keep sharing the raw build", kind: "stay", effect: "Slowly yours, authentic.", branchTarget: "creator" },
        { label: "Turn it into a startup", kind: "start-business", effect: "Audience as a launchpad.", branchTarget: "entrepreneur" },
      ],
    }),
    E("First paid thing", "project", "You create something small and real enough that someone pays for it.",
      "The first dollar that isn't a salary rewires you.", "You now have a business-shaped feedback loop.",
      "Giving everything away for free would have starved the loop.",
      ["Pricing", "Delivering value"], ["Product-market fit"], {
      intro: "The income question.",
      options: [
        { label: "Layer in teaching/coaching", kind: "side-project", effect: "Steadier cash, more reach.", branchTarget: "creator" },
        { label: "Double down on the product", kind: "start-business", effect: "A company emerges.", branchTarget: "entrepreneur" },
        { label: "Keep a stable role, create on top", kind: "accept-job", effect: "Peace, slower compounding.", branchTarget: "stable" },
      ],
    }),
    E("A style of your own", "skill", "People start recognizing your work before they see your name.",
      "Voice is the differentiated asset no one can copy.", "Opportunity finds you; you stop hunting.",
      "Copying what works elsewhere would have dissolved the moat.",
      ["Craft", "Voice"], ["Collaboration offers"], {
      intro: "Leverage decision.",
      options: [
        { label: "Stay independent", kind: "stay", effect: "Sovereignty, variable income.", branchTarget: "creator" },
        { label: "Take a creative director-type role", kind: "accept-job", effect: "Stability, less ownership.", branchTarget: "stable" },
      ],
    }),
    E("A small studio forms", "network", "You invite collaborators; the solo act becomes a small ensemble.",
      "Team lifts both quality and consistency.", "You're now a founder with a creative edge.",
      "Hoarding the work solo forever would have capped scale.",
      ["Curating collaborators", "Delegation"], ["A brand beyond you"], {
      intro: "Scale or soul?",
      options: [
        { label: "Rebuild it as a real company", kind: "start-business", effect: "Growth, overhead, bigger game.", branchTarget: "entrepreneur" },
        { label: "Stay artistically small", kind: "stay", effect: "Fully yours, fully free.", branchTarget: "creator" },
      ],
    }),
    E("Sustainable independence", "project", "The income mix — product, teaching, writing — holds across a quiet season.",
      "Diversified income is the creator's pension.", "You finally relax about the feast/famine cycle.",
      "Depending on one platform would have been the fragility.",
      ["Systems", "Diversification"], ["Long projects"], {
      intro: "A strategic bend.",
      options: [
        { label: "Go after a bigger product", kind: "start-business", effect: "More ambition, more risk.", branchTarget: "entrepreneur" },
        { label: "Protect the calm and quality", kind: "stay", effect: "The creator's arc deepens.", branchTarget: "creator" },
      ],
    }),
    E("Thought leadership", "career", "Your craft work earns a second, quieter credential: people learn from how you work.",
      "Teaching compounds reputation differently than shipping.", "The studio starts attracting depth.",
      "Valuing output over understanding would have been the shallow end.",
      ["Teaching", "Depth"], ["Advisory roles"], {
      intro: "The depth fork.",
      options: [
        { label: "Bend toward research-grade depth", kind: "continue-studying", effect: "Uniqueness compounds.", branchTarget: "researcher" },
        { label: "Keep the maker's momentum", kind: "stay", effect: "The creator's path continues.", branchTarget: "creator" },
      ],
    }),
    E("A recognized name", "network", "The lane you picked in year one is now a small known world — with you at its center.",
      "Narrow + true beats wide + forgettable.", "You choose collaborators now.",
      "Broadening too early would have diluted the brand.",
      ["Reputation", "Generosity"], ["Cross-field projects"], {
      intro: "Public or product?",
      options: [
        { label: "Keep building, keep teaching", kind: "stay", effect: "The arc completes.", branchTarget: "creator" },
        { label: "Convert the audience into a venture", kind: "start-business", effect: "Founder path with a ready market.", branchTarget: "entrepreneur" },
      ],
    }),
    E("The Creator — {era}", "career", "Your work sustains you, teaches people, and is unmistakably yours.",
      "You built a career that is your voice amplified.", "The independence you wanted is now normal life.",
      "The choice to be visible — not just good — was everything.",
      ["Poise", "Gratitude"], ["Legacy work"], {
      intro: "The loop closes.",
      options: [
        { label: "This is your future", kind: "stay", effect: "The creator's arc, complete.", branchTarget: "creator" },
      ],
    }),
  ],
};

// ---------------------------------------------------------------------------
// STABLE
// ---------------------------------------------------------------------------

export const STABLE: ArchetypeContent = {
  id: "stable",
  title: "The Stable Path",
  subtitle: "Predictable income, steady growth, and a life that stays yours",
  eraRole: "Senior professional",
  eraCompany: "A company you've grown with for years",
  eraLocation: "{city}",
  narrative:
    "You choose momentum with guardrails. Instead of maximum upside, you optimize for a life that compounds quietly: a good salary, a growing skill base, time for the people and hobbies that matter. By {era} it's not dramatic — it's durable, and durable turns out to be the point.",
  moments: [
    { at: 2, text: "You stop dreading Mondays. Not excited — just no longer dreading." },
    { at: 4, text: "Your savings reach the number that used to feel like a fiction." },
    { at: 6, text: "A younger colleague asks how you stay so calm. 'Systems,' you say, and mean it." },
    { at: 8, text: "You take a sabbatical month and the company asks when you'll be back." },
    { at: 10, text: "You realize the life you have is the one most people said they wanted." },
  ],
  letterSections: [
    {
      heading: "On the unflashy win",
      body:
        "Nobody claps for compound interest or a good night's sleep, so let me clap for you. The unflashy choice was the right one, and ten years of it looks like freedom, not boredom.",
    },
    {
      heading: "On the itch",
      body:
        "Yes, sometimes you wonder about the startup you didn't build. It's okay. That wondering is the price of a life that's actually yours, and you can afford it now.",
    },
    {
      heading: "What I'd keep",
      body:
        "The discipline of saving, the luxury of sleeping, the habit of staying curious in the lanes that grow you. You were brave to choose this — it was never the easy option, whatever people said.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— You, {era}",
  bridgeSteps: [
    {
      title: "Build the savings floor",
      how: "Automate saving before spending. A floor of runway makes every other choice calmer.",
      experiment: "Set an automatic transfer for payday this week — even a small one.",
      effort: "Low",
    },
    {
      title: "Pick a growing lane and stay",
      how: "Choose a skill with a long half-life and invest in it at work, not just after hours.",
      experiment: "Ask for — or begin — one stretch project in that lane this month.",
      effort: "Medium",
    },
    {
      title: "Make your skills visible",
      how: "Document your impact and let leadership see it. Stability compounds fastest when you're recognized.",
      experiment: "Write a one-page 'what I own' brief and share it with your manager.",
      effort: "Low",
    },
    {
      title: "Protect your non-work life",
      how: "Boundaries aren't a luxury, they're the thing that makes the decade sustainable.",
      experiment: "Pick one non-negotiable weekly anchor (people, hobby, rest) and defend it for 4 weeks.",
      effort: "Medium",
    },
  ],
  backward: [
    { at: 10, title: "Senior, calm, solvent", note: "A life that compounds quietly." },
    { at: 8, title: "Depth + trust at work", note: "You're the steady one." },
    { at: 5, title: "Senior track + savings floor", note: "Momentum with guardrails." },
    { at: 3, title: "A recognized skill lane", note: "Visible, growing, valued." },
    { at: 1, title: "Stretch work + savings habit", note: "The foundations." },
    { at: 0, title: "Choose momentum with guardrails", note: "Start where today you are." },
  ],
  indicators: { risk: 18, freedom: 42, stability: 90, skillGrowth: 62 },
  snapshot: { careerGrowth: 60, financialStability: 86, skillDevelopment: 64, freeTime: 66, risk: 16, uncertainty: 22 },
  dimensions: {
    career: 62, finances: 86, skills: 62, projects: 42, location: 40, network: 56,
    lifestyle: 78, time: 68, learning: 58, opportunities: 50, risk: 16,
  },
  curve: [
    { at: 0, career: 30, finance: 36, freedom: 42, stability: 70 },
    { at: 3, career: 44, finance: 54, freedom: 44, stability: 80 },
    { at: 6, career: 56, finance: 68, freedom: 46, stability: 86 },
    { at: 10, career: 64, finance: 82, freedom: 48, stability: 90 },
  ],
  phases: [
    E("Steady ground", "career", "You take the solid role with the learning curve and the reasonable salary.",
      "A floor under you makes risk elsewhere affordable.", "Your nights are yours again.",
      "Chasing the flashier offer would have traded peace for optics.",
      ["Work ethic", "Professionalism"], ["A supportive environment"], {
      intro: "Your first fork.",
      options: [
        { label: "Grow inside the stable role", kind: "stay", effect: "Compounds quietly.", branchTarget: "stable" },
        { label: "Use the stability to fund a side build", kind: "side-project", effect: "Safety + exploration.", branchTarget: "creator" },
        { label: "Invest the stability into skills", kind: "learn-skill", effect: "Safer growth, more options.", branchTarget: "engineer" },
      ],
    }),
    E("A dependable reputation", "career", "You've become the person work falls to when it must not break.",
      "Reliability is its own quiet career.", "Trust accrues into opportunities.",
      "Saying yes to everything would have quietly burned you out.",
      ["Follow-through", "Calm under load"], ["Internal sponsors"], {
      intro: "A better offer appears.",
      options: [
        { label: "Stay and deepen", kind: "stay", effect: "Compounding recognition.", branchTarget: "stable" },
        { label: "Take the bigger title elsewhere", kind: "accept-job", effect: "A step up, a reset.", branchTarget: "engineer" },
      ],
    }),
    E("The savings floor", "finance", "Your automatic saving crosses the threshold that changes how you sleep.",
      "A nest egg is freedom, purchased in advance.", "You can now say no professionally — politely.",
      "Lifestyle inflation would have quietly eaten the escape hatch.",
      ["Financial discipline", "Long-term thinking"], ["Down payment", "Options"], {
      intro: "More income, more choices — where does it go?",
      options: [
        { label: "Keep compounding in place", kind: "stay", effect: "The stable arc continues.", branchTarget: "stable" },
        { label: "Buy time for a building project", kind: "side-project", effect: "Use calm to create.", branchTarget: "creator" },
      ],
    }),
    E("Depth in a lane", "skill", "You deliberately grow one skill at work until it becomes your lane.",
      "Specializing beats spreading thin, even on the stable path.", "Your market value rises without a job change.",
      "Doing 'any task well' forever would have made you replaceable.",
      ["Focused growth", "Consistency"], ["Seniority", "Choice roles"], {
      intro: "Comfort is rising — do you push?",
      options: [
        { label: "Push for senior responsibility", kind: "stay", effect: "Growth within safety.", branchTarget: "engineer" },
        { label: "Protect the balance", kind: "stay", effect: "The stable arc continues.", branchTarget: "stable" },
      ],
    }),
    E("Life anchors", "lifestyle", "You build the life infrastructure: home, routine, people, health.",
      "Environment shapes everything downstream.", "Life stops being a side quest.",
      "Optimizing work and ignoring life would have recalculated badly.",
      ["Prioritization", "Routines"], ["Deep relationships"], {
      intro: "A career bend or a life anchor?",
      options: [
        { label: "Invest in the anchor", kind: "stay", effect: "Life compounds.", branchTarget: "stable" },
        { label: "Add a meaningful side project", kind: "side-project", effect: "A creative counterweight.", branchTarget: "creator" },
      ],
    }),
    E("The calm professional", "career", "Colleagues lean on your judgment. Stress bounces off you because most of it isn't yours.",
      "Calm is a skill others pay for.", "You're promoted for it in the quietest way.",
      "Absorbing others' panic would have been the one real error.",
      ["Judgment", "Mentorship"], ["Leadership lane"], {
      intro: "The management question.",
      options: [
        { label: "Move toward leading people", kind: "accept-job", effect: "More influence, more weight.", branchTarget: "engineer" },
        { label: "Stay an excellent individual", kind: "stay", effect: "Deep craft, deep calm.", branchTarget: "stable" },
      ],
    }),
    E("Mentor", "network", "You sponsor two junior colleagues. Their wins start showing up in your life.",
      "Teaching is the highest-fidelity way to learn.", "Your reputation becomes partly secondhand — and that's great.",
      "Keeping knowledge private would have capped your ceiling.",
      ["Teaching", "Sponsorship"], ["Deferred loyalty", "Referrals"], {
      intro: "Freedom accumulates.",
      options: [
        { label: "Buy back time (freelance/part-time)", kind: "travel", effect: "More life, less income.", branchTarget: "creator" },
        { label: "Keep the full role", kind: "stay", effect: "Maximum income, steady.", branchTarget: "stable" },
      ],
    }),
    E("Senior and choosy", "career", "Your position is stable not because you're hiding, but because you're good.",
      "Durability becomes visible as seniority.", "You choose assignments now; they choose you less.",
      "Remembering to stay slightly discomfortable was what kept this from stagnating.",
      ["Strategic calm", "Influence"], ["Board-level view"], {
      intro: "The decade's inflection.",
      options: [
        { label: "Take the senior leadership step", kind: "accept-job", effect: "The arc completes.", branchTarget: "engineer" },
        { label: "Begin the soft retirement build", kind: "stay", effect: "Calm income, quiet life.", branchTarget: "stable" },
      ],
    }),
    E("The Stable Path — {era}", "career", "You run the numbers one night and realize the quiet path won.",
      "Compound interest, compound trust, compound calm.", "You are precisely as free as you hoped to be.",
      "Nothing you'd rewrite — it held.",
      ["Wisdom", "Gratitude"], ["A gentle next act"], {
      intro: "The loop closes.",
      options: [
        { label: "This is your future", kind: "stay", effect: "The stable arc, complete.", branchTarget: "stable" },
      ],
    }),
  ],
};

// ---------------------------------------------------------------------------
// The Unexpected path is assembled at runtime from the profile's interests.
// This is a base template the engine fills in with the discovered combination.
// ---------------------------------------------------------------------------

export const UNEXPECTED: ArchetypeContent = {
  id: "unexpected",
  title: "The Unexpected Path",
  subtitle: "A combination you didn't consider becomes your edge",
  eraRole: "Founder / leader at the intersection",
  eraCompany: "A venture at the crossroads of {comboA} and {comboB}",
  eraLocation: "{city}",
  narrative:
    "You didn't plan this path — you noticed an odd combination in your own interests and followed it. Where most people see one career, you found a gap where two fields don't talk to each other. By {era} that gap is your territory, and being the person who crossed it is the whole point.",
  moments: [
    { at: 1, text: "You tell someone your idea weaves together things that 'don't usually go' — and they pause." },
    { at: 3, text: "The first person who 'gets it' isn't in any field you expected." },
    { at: 5, text: "A stranger calls your approach obvious. It is — now that someone did it." },
    { at: 8, text: "Two different industries claim you as one of theirs." },
    { at: 10, text: "You realize the detour was the whole map." },
  ],
  letterSections: [
    {
      heading: "On following the odd hunch",
      body: "You will spend years half-explaining yourself. I know. Keep going. The moment the two worlds click in public is worth every awkward explanation.",
    },
    {
      heading: "On the combination",
      body: "People copy either {comboA} or {comboB}—almost nobody copies the intersection. That's the moat you didn't have to build.",
    },
    {
      heading: "On being first in a niche",
      body: "You were never the best at any single thing, and it turned out that was the assignment. The niche you occupy is yours because you had the nerve to invent it.",
    },
  ],
  letterSalutation: "Hey.",
  letterSignoff: "— You, {era}",
  bridgeSteps: [
    {
      title: "Find your odd combination",
      how: "List your top skills and interests. Look for the pairing nobody else seems to notice.",
      experiment: "Write the three least-obvious pairings. Research each for a day. Feel for the one that makes your brain light up.",
      effort: "Low",
    },
    {
      title: "Test the gap",
      how: "Interview people from both worlds. Does anyone feel the missing bridge? Would they use it?",
      experiment: "Talk to 3 people on each side of the gap this month.",
      effort: "Medium",
    },
    {
      title: "Build the bridge",
      how: "Make the smallest artifact that connects the two worlds — an explainer, a tool, a community.",
      experiment: "Ship the first bridge artifact — even a one-pager or a video — in the next 6 weeks.",
      effort: "High",
    },
    {
      title: "Own the niche deliberately",
      how: "As the niche forms, move from 'the one who found it' to 'the one who structures it'.",
      experiment: "Write the 'state of the intersection' post. Be the one who frames the map.",
      effort: "Medium",
    },
  ],
  backward: [
    { at: 10, title: "The intersection is yours", note: "A niche you invented and own." },
    { at: 7, title: "Two fields cite you", note: "The bridge is real." },
    { at: 5, title: "The niche solidifies", note: "Someone labels the space." },
    { at: 3, title: "First bridge artifact", note: "The gap, crossed." },
    { at: 1, title: "Hunt the odd combination", note: "Hours of questions." },
    { at: 0, title: "Notice the gap", note: "Start where today you are." },
  ],
  indicators: { risk: 72, freedom: 78, stability: 38, skillGrowth: 84 },
  snapshot: { careerGrowth: 74, financialStability: 36, skillDevelopment: 86, freeTime: 52, risk: 72, uncertainty: 76 },
  dimensions: {
    career: 74, finances: 38, skills: 86, projects: 82, location: 60, network: 66,
    lifestyle: 60, time: 48, learning: 88, opportunities: 84, risk: 70,
  },
  curve: [
    { at: 0, career: 18, finance: 18, freedom: 42, stability: 24 },
    { at: 2, career: 32, finance: 26, freedom: 52, stability: 32 },
    { at: 5, career: 54, finance: 44, freedom: 68, stability: 44 },
    { at: 8, career: 70, finance: 58, freedom: 78, stability: 54 },
    { at: 10, career: 78, finance: 66, freedom: 80, stability: 58 },
  ],
  phases: [
    E("The odd hunch", "project", "You notice a combination in your own interests that nobody you know is acting on.",
      "Unconventional combinations are the last open territory.", "It becomes your private compass.",
      "Dismissing it as a daydream would have kept you conventionally stuck.",
      ["Divergent thinking", "Synthesis"], ["A gap nobody sees"], {
      intro: "Your first fork.",
      options: [
        { label: "Follow the hunch part-time", kind: "side-project", effect: "Safe, slow exploration.", branchTarget: "unexpected" },
        { label: "Take the expected job", kind: "accept-job", effect: "Safety, normalcy, conventional growth.", branchTarget: "stable" },
        { label: "Study the intersection deeply", kind: "continue-studying", effect: "Depth in both worlds.", branchTarget: "researcher" },
      ],
    }),
    E("Talking to both worlds", "network", "You interview people on each side of your gap. The bridge you imagine keeps coming up.",
      "Validation outside your echo chamber is rare gold.", "The hunch starts to have a shape.",
      "Never asking anyone would have kept it a fantasy.",
      ["Active listening", "Cross-field translation"], ["Early allies"], {
      intro: "The shape is forming.",
      options: [
        { label: "Prototype the bridge", kind: "side-project", effect: "Make it real, cheaply.", branchTarget: "unexpected" },
        { label: "Keep researching", kind: "continue-studying", effect: "Understand before building.", branchTarget: "researcher" },
      ],
    }),
    E("A first bridge", "project", "You make the smallest artifact that connects the two worlds.",
      "Artifacts beat assertions.", "People from both fields start poking at it.",
      "Waiting for a perfect product would have kept the bridge unbuilt.",
      ["Prototyping", "Storytelling"], ["A name for the niche"], {
      intro: "The artifact gets attention.",
      options: [
        { label: "Give it real weight (a company)", kind: "start-business", effect: "Swing at the niche.", branchTarget: "entrepreneur" },
        { label: "Keep it as a practice/brand", kind: "stay", effect: "Independent, flexible.", branchTarget: "creator" },
      ],
    }),
    E("The cool phase", "career", "A sad, realistic dip: the niche is small before it's big. You fund it with other work.",
      "Knowing the dip is coming is half the survival.", "You learn to run a marathon budget.",
      "Abandoning at the dip — the classic moment — would have zeroed everything.",
      ["Patience", "Lean budgeting"], ["Day-one believers"], {
      intro: "The dip decides who stays.",
      options: [
        { label: "Fund it with side work", kind: "accept-job", effect: "Runway + energy drain.", branchTarget: "creator" },
        { label: "Fund it with savings and go hard", kind: "start-business", effect: "Speed + risk.", branchTarget: "entrepreneur" },
      ],
    }),
    E("The niche clicks", "network", "A second field discovers your bridge and suddenly both worlds are citing you.",
      "Cross-field reach is how small niches get loud.", "You have the words for what you're doing now.",
      "Staying inside one field's expectation would have capped the weird win.",
      ["Framing", "Community building"], ["Cross-industry deals"], {
      intro: "Leverage arrives.",
      options: [
        { label: "Structure it as a venture", kind: "start-business", effect: "The founder arc at the intersection.", branchTarget: "entrepreneur" },
        { label: "Keep your hands on the artifact", kind: "stay", effect: "Craft independence.", branchTarget: "creator" },
      ],
    }),
    E("The moat is the intersection", "skill", "Competitors copy one half or the other — never the junction. You deepen the junction.",
      "An intersection is nearly impossible to commoditize.", "Your niche becomes your reputation.",
      "Adding generic breadth would have diluted the edge.",
      ["Niche strategy", "Expertise journalism"], ["First-mover premium"], {
      intro: "Scale the junction.",
      options: [
        { label: "Build the platform for the niche", kind: "start-business", effect: "Own the plumbing.", branchTarget: "entrepreneur" },
        { label: "Build the standards / teach", kind: "side-project", effect: "Influence + income.", branchTarget: "creator" },
      ],
    }),
    E("Two fields claim you", "career", "Your odd path is now legible: two industries point at you as 'theirs'.",
      "Being claimed by two fields is a strange, useful authority.", "The weird path was the map after all.",
      "Apologizing for the detour would have been the only real mistake.",
      ["Cross-domain authority", "Ambidexterity"], ["Board seats", "Keynotes"], {
      intro: "A direction decision.",
      options: [
        { label: "Keep leading the intersection", kind: "stay", effect: "The unexpected arc deepens.", branchTarget: "unexpected" },
        { label: "Row hard into deep research", kind: "continue-studying", effect: "Add depth to the reach.", branchTarget: "researcher" },
      ],
    }),
    E("Recognition in the niche", "network", "Your name becomes a label for the space you opened.",
      "First-in-niche is a moat that improves with time.", "You're now the person the two worlds connect through.",
      "Using the position to gatekeep would have shrunk it.",
      ["Institutional building", "Mentorship"], ["A growing community"], {
      intro: "A scaling choice.",
      options: [
        { label: "Turn it into an institution/company", kind: "start-business", effect: "The arc completes.", branchTarget: "entrepreneur" },
        { label: "Remain the independent authority", kind: "stay", effect: "Freedom + craft.", branchTarget: "creator" },
      ],
    }),
    E("The Unexpected Path — {era}", "career", "You built a career in the only open territory left: the space between.",
      "The combination wasn't a detour — it was the destination.", "Being 'hard to categorize' turned out to be the strongest category.",
      "Nothing gets rewritten. It was never supposed to be a straight line.",
      ["Integrity", "Wonder"], ["The next gap"], {
      intro: "The loop closes.",
      options: [
        { label: "This is your future", kind: "stay", effect: "The unexpected arc, complete.", branchTarget: "unexpected" },
      ],
    }),
  ],
  unexpected: { note: "Deterministically discovered from the user's profile combination." },
};

// ---------------------------------------------------------------------------

export const ARCHETYPES: Record<Archetype, ArchetypeContent> = {
  engineer: ENGINEER,
  entrepreneur: ENTREPRENEUR,
  researcher: RESEARCHER,
  creator: CREATOR,
  stable: STABLE,
  unexpected: UNEXPECTED,
};

// variety of phase categories used for event colouring
export const CATEGORY_ORDER: string[] = [
  "project", "career", "skill", "network", "lifestyle", "finance", "learning", "risk",
];

/** dimension order used in the Life Dimensions panel */
export const DIMENSION_KEYS: DimensionKey[] = [
  "career", "finances", "skills", "projects", "location", "network", "lifestyle",
  "time", "learning", "opportunities", "risk",
];