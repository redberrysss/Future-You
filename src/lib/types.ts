// ---------------------------------------------------------------------------
// FUTURE YOU — core domain model
// ---------------------------------------------------------------------------

export type Archetype =
  | "engineer"
  | "entrepreneur"
  | "researcher"
  | "creator"
  | "stable"
  | "unexpected";

/** Everything the user tells us about their current self. */
export interface Profile {
  name: string;
  age: number;
  location: string;
  education: string;
  career: string;
  skills: string[];
  interests: string[];
  goals: string[];
  projects: string[];
  desiredLifestyle: string;
  financialGoals: string;
  learnThings: string[];
  biggestUncertainty: string;
  values: string[];
  story: string;
}

export const blankProfile: Profile = {
  name: "",
  age: 24,
  location: "",
  education: "",
  career: "",
  skills: [],
  interests: [],
  goals: [],
  projects: [],
  desiredLifestyle: "",
  financialGoals: "",
  learnThings: [],
  biggestUncertainty: "",
  values: [],
  story: "",
};

export const DEMO_PROFILE: Profile = {
  name: "Alex",
  age: 24,
  location: "Kuala Lumpur",
  education: "Computer Science degree",
  career: "Junior developer at a software company",
  skills: ["JavaScript", "TypeScript", "React", "Python", "AI / LLMs"],
  interests: ["AI", "Technology", "Startups", "Building products", "Creative projects"],
  goals: ["Build products people use", "Financial independence", "Career growth"],
  projects: ["A side project: an AI tool for students"],
  desiredLifestyle: "Flexible schedule, remote, room for travel and deep work",
  financialGoals: "Financial independence within 10–15 years",
  learnThings: ["Machine learning depth", "Product design", "How companies are built"],
  biggestUncertainty: "Whether to work for others first or start building immediately",
  values: ["Autonomy", "Intellectual curiosity", "Building things", "Honesty"],
  story:
    "I am 23 and studying computer science. I love AI and building websites. I want to become financially independent and eventually build my own company, but I'm not sure whether I should work first or start building immediately.",
};

/** A raw free-text what-if query, parsed into a structured scenario theme. */
export interface WhatIfResult {
  id: string;
  theme: WhatIfTheme;
  prompt: string;
  headline: string;
  description: string;
}

export type WhatIfTheme =
  | "move-country"
  | "start-company"
  | "learn-skill"
  | "stay-at-job"
  | "move-to-research"
  | "startup-fails"
  | "quit-education"
  | "lifestyle-first"
  | "deep-specialization"
  | "general";

export interface LifeDimensions {
  career: number;
  finances: number;
  skills: number;
  projects: number;
  location: number;
  network: number;
  lifestyle: number;
  time: number;
  learning: number;
  opportunities: number;
  risk: number;
}

export type DimensionKey = keyof LifeDimensions;

export interface SnapshotIndicators {
  careerGrowth: number;
  financialStability: number;
  skillDevelopment: number;
  freeTime: number;
  risk: number;
  uncertainty: number;
}

export interface ScenarioIndicators {
  risk: number;
  freedom: number;
  stability: number;
  skillGrowth: number;
}

export interface DecisionOption {
  label: string;
  kind: DecisionKind;
  /** Short note on what this choice assumes / implies. */
  effect: string;
  /** Branch target archetype flavour used by the simulator. */
  branchTarget?: string;
}

export interface DecisionPrompt {
  intro: string;
  options: DecisionOption[];
}

export type DecisionKind =
  | "accept-job"
  | "reject-job"
  | "start-business"
  | "continue-studying"
  | "move-country"
  | "travel"
  | "side-project"
  | "learn-skill"
  | "stay"
  | "invest"
  | "quit"
  | "pivot";

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  category: "career" | "finance" | "skill" | "project" | "location" | "network" | "lifestyle" | "learning" | "risk";
  what: string;
  why: string;
  ledTo: string;
  couldChange: string;
  decision?: DecisionPrompt;
  skills: string[];
  opportunities: string[];
  /** Weight of this event in the timeline (for visuals / snapshot math). */
  weight: number;
}

export interface FutureMoment {
  id: string;
  year: number;
  text: string;
}

export interface FutureLetterSection {
  heading: string;
  body: string;
}

export interface FutureLetter {
  salutation: string;
  sections: FutureLetterSection[];
  signoff: string;
}

export interface BackwardMilestone {
  year: number;
  title: string;
  note: string;
}

export interface RealityStep {
  title: string;
  how: string;
  experiment: string;
  effort: "Low" | "Medium" | "High";
  fyi?: string;
}

export interface TimeValuePoint {
  year: number;
  career: number;
  finance: number;
  freedom: number;
  stability: number;
}

export interface Future {
  id: string;
  title: string;
  subtitle: string;
  archetype: Archetype;
  eraYear: number;
  location: string;
  role: string;
  company: string;
  narrative: string;
  indicators: ScenarioIndicators;
  snapshot: SnapshotIndicators;
  dimensions: LifeDimensions;
  timeline: TimelineEvent[];
  moments: FutureMoment[];
  letter: FutureLetter;
  backwardPlan: BackwardMilestone[];
  bridge: RealityStep[];
  curve: TimeValuePoint[];
  /** whether this future is a branch off another one */
  branch?: { parentId: string; decisionLabel: string; year: number } | null;
  /** whether this is a what-if generated scenario */
  whatIf?: { theme: WhatIfTheme; prompt: string } | null;
  color: string;
}

export interface ProfileAnalysis {
  identity: {
    name: string;
    age: number;
    location: string;
    stage: string;
  };
  skills: string[];
  interests: string[];
  goals: string[];
  constraints: string[];
  values: string[];
  uncertainties: string[];
  currentSituation: {
    headline: string;
    details: string[];
  };
  possibleDirections: string[];
}

export interface UniverseNode {
  id: string;
  kind: "current" | "future" | "branch" | "whatif";
  label: string;
  sublabel: string;
  year: number;
  x: number;
  y: number;
  futureId?: string;
  parentId?: string;
  color: string;
  archetype?: Archetype;
}

export interface UniverseEdge {
  id: string;
  from: string;
  to: string;
  year: number;
  label?: string;
  kind: "primary" | "branch";
}

export interface Universe {
  nodes: UniverseNode[];
  edges: UniverseEdge[];
}

export interface ComparisonDimension {
  key: string;
  label: string;
  leftValue: number | null;
  rightValue: number | null;
  leftLabel: string;
  rightLabel: string;
}

export interface FutureComparison {
  left: Future;
  right: Future;
  dimensions: ComparisonDimension[];
  alignedStatement: string;
}

export interface DecisionLabResult {
  query: string;
  options: DecisionLabOption[];
  upsides: string[];
  downsides: string[];
  uncertainties: string[];
  assumptions: string[];
  questions: string[];
  consequences: string[];
}

export interface DecisionLabOption {
  label: string;
  summary: string;
  risk: number;
  optionality: number;
  async: number;
}

export interface SimulationSession {
  versionId: string;
  name: string;
  createdAt: number;
  profile: Profile;
  analysis: ProfileAnalysis;
  futures: Future[]; // all futures incl branches & what-ifs
  universe: Universe;
  currentId: string | null;
  visited: string[];
  decisionHistory: { futureId: string; eventId: string; choice: string; year: number }[];
  comparisons: FutureComparison[];
}