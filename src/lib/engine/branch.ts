import type { Archetype, Future, Profile, ProfileAnalysis, TimelineEvent, WhatIfTheme } from "../types";
import { clamp, interpolate, seededHash } from "../utils";
import { buildFuture } from "./futures";
import { ARCHETYPE_META } from "./content";
import { uid } from "../utils";

// ---------------------------------------------------------------------------
// Decision branching — CHANGE ONE DECISION
// ---------------------------------------------------------------------------

export interface DecisionRequest {
  future: Future;
  eventId: string;
  choiceLabel: string;
  profile: Profile;
  analysis: ProfileAnalysis;
}

export function applyDecision(req: DecisionRequest): Future {
  const { future, eventId, choiceLabel, profile, analysis } = req;
  const event = future.timeline.find((e) => e.id === eventId);
  if (!event) throw new Error("event not found");
  const option = event.decision?.options.find((o) => o.label === choiceLabel);
  const targetRaw = option?.branchTarget ?? "unexpected";
  const target = (Object.keys(ARCHETYPE_META).includes(targetRaw) ? targetRaw : "unexpected") as Archetype;

  const year = event.year;
  const branchFuture = buildFuture(target, profile, analysis, {
    id: `br-${seededHash(eventId + choiceLabel + Date.now().toString()).toString(36)}`,
    branch: {
      parentId: future.id,
      eventId,
      decisionLabel: choiceLabel,
      year,
      target,
      baseEvents: future.timeline,
    },
  });
  // carry the selected event's decision context through for the UI
  return branchFuture;
}

// ---------------------------------------------------------------------------
// WHAT IF — free-text counterfactual
// ---------------------------------------------------------------------------

export interface WhatIfRequest {
  future: Future;
  prompt: string;
  profile: Profile;
  analysis: ProfileAnalysis;
}

export interface ThemeSpec {
  theme: WhatIfTheme;
  targetArchetype: Archetype;
  headline: (base: string) => string;
  narrative: (base: string, p: string) => string;
  indicators?: Partial<Future["indicators"]>;
  extraEvents: (year: number, p: string) => TimelineEvent[];
  location?: string;
  role?: string;
  company?: string;
}

const YEAR = () => new Date().getFullYear();

export function parseTheme(prompt: string): ThemeSpec {
  const p = prompt.toLowerCase();
  const country = extractCountry(prompt);
  const skill = extractSkill(prompt);

  if (/(move|relocate|emigrat|immigrat|abroad|overseas|japan|canada|europe|country|city)/.test(p)) {
    return {
      theme: "move-country",
      targetArchetype: "creator",
      headline: (b) => `The ${b} — relocated`,
      narrative: (b) =>
        `This is a branch of ${b} built around the assumption you move (${country}). The location changes first — everything else follows: network, cost of living, market, energy. Simulated scenario assuming relocation.`,
      indicators: { freedom: 16, risk: 12, stability: -14 },
      extraEvents: (y) => [
        {
          id: `wi-move-${uid("wi")}`,
          year: y + 1,
          title: `The move to ${country}`,
          category: "location",
          what: `You relocate to ${country} and rebuild your context from scratch.`,
          why: "A new environment changes which opportunities are physically possible.",
          ledTo: "New network, new market, and a re-examination of who you are.",
          couldChange: "Choosing a different country — or staying — changes this branch entirely.",
          decision: undefined,
          skills: ["Adaptability", "Relearning from zero"],
          opportunities: ["A different market", "Fresh network"],
          weight: 9,
        },
      ],
      location: country,
      role: "Building from a new base",
      company: "A career rebuilt in a new country",
    };
  }

  if (/(start |build |launch |found |create )(a |my |own |the )?(company|business|startup|venture|agency)/.test(p) || /entrepreneur/.test(p)) {
    return {
      theme: "start-company",
      targetArchetype: "entrepreneur",
      headline: (b) => `The ${b} — founder now`,
      narrative: (b) =>
        `A branch of ${b} where you choose the founder path earlier than the baseline: "${prompt}". The sequence of 'someday' compresses into 'this year'. Simulated scenario.`,
      indicators: { risk: 14, freedom: 10, stability: -12 },
      extraEvents: (y) => [
        {
          id: `wi-co-${uid("wi")}`,
          year: y,
          title: "The launch decision",
          category: "project",
          what: "You commit to building your own thing now, not later.",
          why: "An earlier start changes the compounding timeline.",
          ledTo: "A founder path with fewer years of runway savings.",
          couldChange: "Shipping it while keeping income would have been the safer branch.",
          decision: undefined,
          skills: ["Product thinking", "Sales"],
          opportunities: ["Full ownership", "A head start"],
          weight: 9,
        },
      ],
      role: "Founder",
      company: "A company you started early",
    };
  }

  if (/(spend|dedicate|learn|invest|study).*(year|time|month).*(learn|ai|ml|machine|skill|code|design)/.test(p) || /spend two years learning/.test(p)) {
    const s = skill;
    return {
      theme: "learn-skill",
      targetArchetype: "engineer",
      headline: (b) => `The ${b} — deep in ${s}`,
      narrative: (b) =>
        `A branch of ${b} where you deliberately build a deep skill layer (${s}) before racing forward. A slower, denser start that later pays compound interest. Simulated scenario.`,
      indicators: { skillGrowth: 14, risk: 4, stability: 4 },
      extraEvents: (y) => [
        {
          id: `wi-sk-${uid("wi")}`,
          year: y,
          title: `The ${s} immersion`,
          category: "learning",
          what: `You commit focused years to depth in ${s}.`,
          why: "Skills compound; early depth changes the whole tree.",
          ledTo: "A much stronger position to build anything you later choose.",
          couldChange: "Learning by doing a project instead of studying would be the alternative branch.",
          decision: undefined,
          skills: [s, "Deep practice"],
          opportunities: ["Rare combinations", "Expert-level credibility"],
          weight: 9,
        },
      ],
      role: "Deep specialist in " + s,
      company: "Expertise-led work in " + s,
    };
  }

  if (/(stay|remain|keep).*(job|work|role|position|company)/.test(p)) {
    return {
      theme: "stay-at-job",
      targetArchetype: "stable",
      headline: (b) => `The ${b} — staying put`,
      narrative: (b) =>
        `A branch of ${b} where you choose continuity: stay in the current role and let momentum compound in place. Lower variance, steadier accumulation. Simulated scenario.`,
      indicators: { risk: -12, stability: 12, freedom: -6 },
      extraEvents: (y) => [
        {
          id: `wi-st-${uid("wi")}`,
          year: y + 1,
          title: "The deliberate stay",
          category: "career",
          what: "You decide continuity is a strategy, not a default, and optimize inside it.",
          why: "Compounding in place is how the stable path wins.",
          ledTo: "Seniority, savings, and optionality purchased with patience.",
          couldChange: "The restless branch always existed; this one simply didn't take it.",
          decision: undefined,
          skills: ["Patience", "Negotiating in place"],
          opportunities: ["Uncompressed savings", "Deep institutional trust"],
          weight: 8,
        },
      ],
      role: "Senior professional, steady arc",
      company: "The company you grew with",
    };
  }

  if (/(research|phd|academia|academic|lab|scientist|scholar)/.test(p) && !/research myself/.test(p)) {
    return {
      theme: "move-to-research",
      targetArchetype: "researcher",
      headline: (b) => `The ${b} — into research`,
      narrative: (b) =>
        `A branch of ${b} where questions take priority over shipping: you move toward research, deeper study and systematic understanding. Simulated scenario.`,
      indicators: { risk: 8, skillGrowth: 10, stability: -4 },
      extraEvents: (y) => [
        {
          id: `wi-rs-${uid("wi")}`,
          year: y + 1,
          title: "The turn toward research",
          category: "learning",
          what: "You commit to a research-shaped path: literature, experiments, rigor over speed.",
          why: "Different time-horizon, different set of bets.",
          ledTo: "Deep expertise and a field that knows your name.",
          couldChange: "Keeping half a foot in building would have been the hybrid branch.",
          decision: undefined,
          skills: ["Rigorous thinking", "Experiment design"],
          opportunities: ["A rare depth", "Research community"],
          weight: 9,
        },
      ],
      role: "Research lead",
      company: "A lab or applied research group",
    };
  }

  if (/(fail|crash|bankrupt|goes wrong|doesn't work|backfire)/.test(p)) {
    return {
      theme: "startup-fails",
      targetArchetype: "unexpected",
      headline: (b) => `The ${b} — after the fall`,
      narrative: (b) =>
        `A branch of ${b} where an early bet fails — the startup, the big risk, the gamble. This scenario explores what comes AFTER the failure: the reset, the skills kept, the longer second act. Simulated scenario — not a prediction.`,
      indicators: { risk: 10, stability: -16, freedom: -8 },
      extraEvents: (y) => [
        {
          id: `wi-fa-${uid("wi")}`,
          year: y + 1,
          title: "The setback",
          category: "risk",
          what: "The big bet collapses. Savings, months, and certainty are lost.",
          why: "High-variance paths have high-variance outcomes.",
          ledTo: "A rebuild from a starker, more honest position.",
          couldChange: "Failing smaller and earlier would have contained this branch.",
          decision: undefined,
          skills: ["Resilience", "Honest post-mortems"],
          opportunities: ["A cleaner start", "Hard-won judgment"],
          weight: 9,
        },
      ],
      role: "Rebuilder",
      company: "A second act built on the lessons",
    };
  }

  if (/(quit|drop|leave|stop).*(university|degree|school|education)/.test(p) || /stop university/.test(p)) {
    return {
      theme: "quit-education",
      targetArchetype: "entrepreneur",
      headline: (b) => `The ${b} — off the academic track`,
      narrative: (b) =>
        `A branch of ${b} where you leave formal education early and bet on building. Faster start, fewer credentials, different safety net. Simulated scenario.`,
      indicators: { risk: 14, freedom: 6, stability: -16 },
      extraEvents: (y) => [
        {
          id: `wi-qe-${uid("wi")}`,
          year: y,
          title: "Walking out of the lecture hall",
          category: "lifestyle",
          what: "You redirect tuition-year energy into building and learning in the open.",
          why: "Removes the credential path, accelerates the practice path.",
          ledTo: "A steeper learning curve with fewer signposts.",
          couldChange: "Completing the degree while building would hedge the branch.",
          decision: undefined,
          skills: ["Self-direction", "Learning in public"],
          opportunities: ["Extra years", "Full focus"],
          weight: 9,
        },
      ],
      role: "Builder without the credential ladder",
      company: "A path built from practice",
    };
  }

  if (/(lifestyle|balance|famili|peace|calm|slow|minimal|health)/.test(p)) {
    return {
      theme: "lifestyle-first",
      targetArchetype: "stable",
      headline: (b) => `The ${b} — designed for life`,
      narrative: (b) =>
        `A branch of ${b} where lifestyle is the primary design constraint: income exists to buy time, calm and health — not the other way around. Simulated scenario.`,
      indicators: { risk: -10, freedom: 8, stability: 8 },
      extraEvents: (y) => [
        {
          id: `wi-lf-${uid("wi")}`,
          year: y + 1,
          title: "Designing for the life first",
          category: "lifestyle",
          what: "You reverse the equation: decide the life, then fit work to it.",
          why: "Environment and time-shape determine everything downstream.",
          ledTo: "A career chosen for its ceiling AND its floor.",
          couldChange: "Prioritizing income first is the mirror branch.",
          decision: undefined,
          skills: ["Boundaries", "Prioritizing life"],
          opportunities: ["Sustained energy", "Deeper relationships"],
          weight: 8,
        },
      ],
      role: "Professional with life as the metric",
      company: "Work that fits the life",
    };
  }

  if (/(speciali|expert|deep|depth|one thing|nich)/.test(p)) {
    return {
      theme: "deep-specialization",
      targetArchetype: "researcher",
      headline: (b) => `The ${b} — one thing, deep`,
      narrative: (b) =>
        `A branch of ${b} where you narrow hard and go very deep in one area, accepting that breadth is traded away for rarity. Simulated scenario.`,
      indicators: { skillGrowth: 14, risk: 2, freedom: -4 },
      extraEvents: (y) => [
        {
          id: `wi-ds-${uid("wi")}`,
          year: y,
          title: "The one-thing decision",
          category: "learning",
          what: "You pick the one lane most likely to reward ten years of depth.",
          why: "Rarity is created by focus.",
          ledTo: "A non-replaceable position by the end of the decade.",
          couldChange: "Keeping a second lane was the hedge you declined.",
          decision: undefined,
          skills: ["Deep practice", "Saying no"],
          opportunities: ["Expert premium", "Defensive moat"],
          weight: 9,
        },
      ],
      role: "Specialist with a rare depth",
      company: "The field built around your expertise",
    };
  }

  // general fallback
  return {
    theme: "general",
    targetArchetype: "unexpected",
    headline: (b) => `The ${b} — reimagined`,
    narrative: (b) =>
      `A branch of ${b} following the assumption: "${prompt}". This scenario rewires the baseline trajectory around that change and lets the consequences play out. Simulated scenario.`,
    indicators: { freedom: 4, risk: 4 },
    extraEvents: (y, p) => [
      {
        id: `wi-ge-${uid("wi")}`,
        year: y,
        title: "The change starts here",
        category: "lifestyle",
        what: `You introduce a new premise to the simulation: "${p.trim()}" — and the timeline re-branches from here.`,
        why: "A single changed assumption produces a different entire future.",
        ledTo: "A new branch you can now explore and compare.",
        couldChange: "Every alternative assumption is another possible branch.",
        decision: undefined,
        skills: ["Imagination of counterfactuals"],
        opportunities: ["A possible version of you"],
        weight: 9,
      },
    ],
    role: "Exploring the counterfactual",
    company: "A timeline under new assumptions",
  };
}

const KNOWN_COUNTRIES = [
  "Japan", "Canada", "Australia", "Germany", "Netherlands", "Singapore", "United Kingdom",
  "UK", "United States", "USA", "Spain", "Portugal", "Sweden", "Norway", "Finland", "New Zealand",
  "France", "Italy", "Switzerland", "Ireland", "South Korea", "Taiwan", "Vietnam", "Thailand",
  "Bali", "UAE", "Dubai", "Mexico", "Brazil", "Argentina", "Denmark", "Belgium",
];
function extractCountry(prompt: string): string {
  const hit = KNOWN_COUNTRIES.find((c) => new RegExp(c, "i").test(prompt));
  return hit || "a new country";
}

const KNOWN_SKILLS = [
  "AI", "machine learning", "deep learning", "design", "writing", "product design",
  "data science", "system design", "math", "3D", "VR", "selling", "marketing",
  "Clojure", "Rust", "Go", "Python", "TypeScript", "video production", "public speaking",
];
function extractSkill(prompt: string): string {
  const hit = KNOWN_SKILLS.find((s) => new RegExp(`\\b${s}\\b`, "i").test(prompt));
  return hit || "the new skill";
}

export function runWhatIf(req: WhatIfRequest): Future {
  const { future, prompt, profile, analysis } = req;
  const spec = parseTheme(prompt);
  const year = YEAR();

  const base = buildFuture(spec.targetArchetype, profile, analysis, {
    id: `wi-${seededHash(prompt + Date.now().toString()).toString(36)}`,
    whatIf: { theme: spec.theme, prompt },
  });

  const events = base.timeline;
  const extras = spec.extraEvents(year, prompt);
  // splice extras in by year, replacing the base first event if it lands on the same year
  for (const ev of extras) {
    const sameYear = events.findIndex((e) => e.year === ev.year);
    if (sameYear >= 0) events.splice(sameYear, 1);
  }
  events.push(...extras);
  events.sort((a, b) => a.year - b.year);

  const title = spec.headline(base.title.replace(/^The /, ""));

  return {
    ...base,
    title,
    narrative: spec.narrative(base.title.replace(/^The /, ""), prompt),
    timeline: events,
    location: spec.location ?? base.location,
    role: spec.role ?? base.role,
    company: spec.company ?? base.company,
    indicators: {
      risk: clamp(base.indicators.risk + (spec.indicators?.risk ?? 0)),
      freedom: clamp(base.indicators.freedom + (spec.indicators?.freedom ?? 0)),
      stability: clamp(base.indicators.stability + (spec.indicators?.stability ?? 0)),
      skillGrowth: clamp(base.indicators.skillGrowth + (spec.indicators?.skillGrowth ?? 0)),
    },
    branch: { parentId: future.id, decisionLabel: prompt, year },
    whatIf: { theme: spec.theme, prompt },
  };
}

export function whatIfHeadline(spec: ThemeSpec, baseTitle: string) {
  void interpolate;
  return spec.headline(baseTitle);
}