import type {
  Archetype,
  Future,
  FutureLetter,
  FutureMoment,
  Profile,
  ProfileAnalysis,
  RealityStep,
  ScenarioIndicators,
  TimelineEvent,
} from "../types";
import { clamp, interpolate, pick, seededHash, seededPick, todayYear, uid } from "../utils";
import { ARCHETYPES, ARCHETYPE_META, type ArchetypeContent, type CurvePoint } from "./content";

const START_YEAR = () => todayYear();

export interface BranchOptions {
  parentId: string;
  eventId: string;
  decisionLabel: string;
  year: number;
  target: Archetype;
  baseEvents: TimelineEvent[];
}

export interface BuildOptions {
  id?: string;
  branch?: BranchOptions;
  whatIf?: Future["whatIf"];
  override?: Partial<Future>;
}

interface Vars {
  [k: string]: string;
}

function buildVars(profile: Profile, analysis: ProfileAnalysis, combo: { a: string; b: string }): Vars {
  const firstName = analysis.identity.name.split(/\s+/)[0] || "you";
  const skills = analysis.skills;
  const interests = analysis.interests;
  const goals = analysis.goals;
  const seed = analysis.identity.name + analysis.currentSituation.headline;
  const n = 5 + Math.floor(seededHash(seed) % 20);
  return {
    name: analysis.identity.name,
    firstName,
    age: String(analysis.identity.age),
    era: String(START_YEAR() + 10),
    city: analysis.identity.location === "unknown location" ? "your home city" : analysis.identity.location,
    n: String(n),
    skill0: seededPick(skills.length ? skills : ["building things"], seed),
    skill1: pick(skills.length ? skills : ["learning quickly"], 1),
    interest0: seededPick(interests.length ? interests : ["creating"], seed + "i"),
    goal0: seededPick(goals.length ? goals : ["growth"], seed + "g"),
    comboA: combo.a,
    comboB: combo.b,
  };
}

function unexpectedCombo(analysis: ProfileAnalysis): { a: string; b: string } {
  const all = analysis.interests.concat(analysis.skills).join(" ").toLowerCase();
  let a = "technology";
  if (/ai|machine|ml|data|neural|llm/i.test(all)) a = "AI";
  const candidates: Array<[string, RegExp]> = [
    ["education", /educat|teach|learn/i],
    ["creative work", /creative|design|art|video|write|music/i],
    ["health", /health|fitness|wellbeing|mental/i],
    ["finance", /finance|money|invest/i],
    ["community", /community|people|social/i],
    ["games", /game|gaming/i],
    ["travel", /travel|explore/i],
  ];
  const match = candidates.find(([, re]) => re.test(all));
  const b = match ? match[0] : "the unexpected";
  return { a, b };
}

function eventFromPhase(content: ArchetypeContent, phase: ArchetypeContent["phases"][number], startYear: number, vars: Vars): TimelineEvent {
  const year = startYear + phase.at;
  return {
    id: `${content.id}-evt-${phase.at}-${seededHash(String(year)).toString(36)}`,
    year,
    title: interpolate(phase.title, vars),
    category: phase.category as TimelineEvent["category"],
    what: interpolate(phase.what, vars),
    why: interpolate(phase.why, vars),
    ledTo: interpolate(phase.ledTo, vars),
    couldChange: interpolate(phase.couldChange, vars),
    decision: phase.decision
      ? {
          intro: interpolate(phase.decision.intro, vars),
          options: phase.decision.options.map((o) => ({
            label: interpolate(o.label, vars),
            kind: o.kind,
            effect: interpolate(o.effect, vars),
            branchTarget: o.branchTarget,
          })),
        }
      : undefined,
    skills: phase.skills.map((s) => interpolate(s, vars)),
    opportunities: phase.opportunities.map((o) => interpolate(o, vars)),
    weight: 2 + Math.min(8, phase.at),
  };
}

/** All events for an archetype arc that fall strictly after `minYear`. */
function arcEvents(archetype: Archetype, startYear: number, vars: Vars, minYear: number): TimelineEvent[] {
  const content = ARCHETYPES[archetype];
  const n = content.phases.length;
  return content.phases
    .map((p, i) => ({ p, at: Math.round((i / Math.max(1, n - 1)) * 10) }))
    .filter(({ at }) => startYear + at > minYear)
    .map(({ p, at }) => eventFromPhase(content, { ...p, at }, startYear, vars));
}

function buildMoments(content: ArchetypeContent, startYear: number, vars: Vars): FutureMoment[] {
  return content.moments.map((m, i) => ({
    id: `${content.id}-mom-${i}`,
    year: startYear + m.at,
    text: interpolate(m.text, vars),
  }));
}

function buildLetter(content: ArchetypeContent, vars: Vars): FutureLetter {
  return {
    salutation: content.letterSalutation,
    sections: content.letterSections.map((s) => ({
      heading: interpolate(s.heading, vars),
      body: interpolate(s.body, vars).replace(/\s*\n+\s*/g, " ").replace(/\s+/g, " "),
    })),
    signoff: interpolate(content.letterSignoff, vars),
  };
}

function buildBackward(content: ArchetypeContent, startYear: number, vars: Vars) {
  return [...content.backward]
    .sort((a, b) => b.at - a.at)
    .map((b) => ({
      year: startYear + b.at,
      title: interpolate(b.title, vars),
      note: interpolate(b.note, vars),
    }));
}

function buildBridge(content: ArchetypeContent, vars: Vars): RealityStep[] {
  return content.bridgeSteps.map((b, i) => ({
    title: interpolate(b.title, vars),
    how: interpolate(b.how, vars),
    experiment: interpolate(b.experiment, vars),
    effort: b.effort,
    fyi: i === 0 ? "A possible next step — not a guarantee." : undefined,
  }));
}

function buildCurve(content: ArchetypeContent, startYear: number): Future["curve"] {
  const points = [...content.curve].sort((a, b) => a.at - b.at);
  const out: Future["curve"] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = points[i + 1];
    out.push({ year: startYear + p.at, career: p.career, finance: p.finance, freedom: p.freedom, stability: p.stability });
    if (next) {
      const steps = Math.max(0, next.at - p.at - 1);
      for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        out.push({
          year: startYear + p.at + s,
          career: lerp(p.career, next.career, t),
          finance: lerp(p.finance, next.finance, t),
          freedom: lerp(p.freedom, next.freedom, t),
          stability: lerp(p.stability, next.stability, t),
        });
      }
    }
  }
  return out;
}

function lerp(a: number, b: number, t: number) {
  return Math.round(clamp(a + (b - a) * t));
}

interface Adjust {
  indicators?: Partial<ScenarioIndicators>;
  freeTimeDelta?: number;
  riskDelta?: number;
  uncertaintyDelta?: number;
}

function personalAdjust(analysis: ProfileAnalysis): Adjust {
  const all = analysis.interests.concat(analysis.values, analysis.goals).join(" ").toLowerCase();
  const adjust: Adjust = {};
  const digs: Partial<Record<keyof ScenarioIndicators, number>> = {};
  const add = (k: keyof ScenarioIndicators, v: number) => {
    digs[k] = (digs[k] ?? 0) + v;
  };
  if (/risk|adventur|bold|hustle|startup|launch/i.test(all)) {
    add("risk", 10);
    add("freedom", 6);
    add("stability", -8);
  }
  if (/stable|safe|family|predict|security|calm/i.test(all)) {
    add("risk", -8);
    add("stability", 8);
  }
  if (/free|autonomy|travel|remote|flex|independ/i.test(all)) add("freedom", 10);
  if (/learn|curious|grow|master/i.test(all)) add("skillGrowth", 8);
  if (Object.keys(digs).length) {
    adjust.indicators = digs;
    adjust.freeTimeDelta = Math.round(45 - ((digs.freedom ?? 0) + 50) + 12);
    adjust.riskDelta = digs.risk ?? 0;
    adjust.uncertaintyDelta = Math.round((digs.risk ?? 0) / 2 - 5);
  }
  return adjust;
}

export function buildFuture(
  archetype: Archetype,
  profile: Profile,
  analysis: ProfileAnalysis,
  opts: BuildOptions = {}
): Future {
  const content = ARCHETYPES[archetype];
  const combo = unexpectedCombo(analysis);
  const vars = buildVars(profile, analysis, combo);
  const startYear = START_YEAR();
  const eraYear = startYear + 10;
  const adjust = personalAdjust(analysis);

  // timeline assembly
  let timeline: TimelineEvent[];
  let branch: Future["branch"] = null;

  if (opts.branch) {
    const base = opts.branch.baseEvents ?? [];
    if (base.length) {
      // keep events up to the decision year (inclusive)
      timeline = base.filter((e) => e.year <= opts.branch!.year);
      const junction: TimelineEvent = {
        id: `decision-${opts.branch.eventId}-${uid("br")}`,
        year: opts.branch.year,
        title: `Decision: ${opts.branch.decisionLabel}`,
        category: "lifestyle",
        what: `You chose to ${opts.branch.decisionLabel.toLowerCase()} at a moment when both roads were open.`,
        why: "This single choice rerouted the simulation.",
        ledTo: "Everything after this year follows from this new assumption.",
        couldChange: "A timeline is a simulation — the decision still belongs to you.",
        decision: undefined,
        skills: [],
        opportunities: ["A new branch of the future"],
        weight: 9,
      };
      timeline.push(junction);
    } else {
      timeline = [];
    }
    const target = opts.branch.target;
    const cont = arcEvents(target, startYear, vars, opts.branch.year);
    timeline = timeline.concat(cont).sort((a, b) => a.year - b.year);
    branch = {
      parentId: opts.branch.parentId,
      decisionLabel: opts.branch.decisionLabel,
      year: opts.branch.year,
    };
  } else {
    timeline = arcEvents(archetype, startYear, vars, startYear - 1);
  }

  const narrative = interpolate(content.narrative, vars);
  const id =
    opts.id ??
    (branch
      ? `${archetype}-br-${seededHash(opts.branch!.eventId + opts.branch!.decisionLabel).toString(36)}`
      : `${archetype}-${seededHash(analysis.identity.name + String(analysis.identity.age)).toString(36)}`);

  const finalYear = Math.max(...timeline.map((e) => e.year), eraYear);

  const ind = content.indicators;
  const indKey = (k: keyof ScenarioIndicators) => clamp(ind[k] + (adjust.indicators?.[k] ?? 0));
  const snapshot = content.snapshot;
  const dims = { ...content.dimensions, risk: clamp(content.dimensions.risk + (adjust.riskDelta ?? 0)) };

  const base: Future = {
    id,
    title: content.title,
    subtitle: interpolate(content.subtitle, vars),
    archetype: archetype,
    eraYear: finalYear,
    location: interpolate(content.eraLocation, vars),
    role: interpolate(content.eraRole, vars),
    company: interpolate(content.eraCompany, vars),
    narrative,
    indicators: {
      risk: indKey("risk"),
      freedom: indKey("freedom"),
      stability: indKey("stability"),
      skillGrowth: indKey("skillGrowth"),
    },
    snapshot: {
      careerGrowth: clamp(snapshot.careerGrowth + (adjust.riskDelta ?? 0) / 3),
      financialStability: clamp(snapshot.financialStability),
      skillDevelopment: clamp(snapshot.skillDevelopment + (adjust.riskDelta ?? 0) / 4),
      freeTime: clamp(snapshot.freeTime + (adjust.freeTimeDelta ?? 0)),
      risk: clamp(snapshot.risk + (adjust.riskDelta ?? 0)),
      uncertainty: clamp(snapshot.uncertainty + (adjust.uncertaintyDelta ?? 0)),
    },
    dimensions: dims,
    timeline,
    moments: buildMoments(content, startYear, vars),
    letter: buildLetter(content, vars),
    backwardPlan: buildBackward(content, startYear, vars),
    bridge: buildBridge(content, vars),
    curve: buildCurve(content, startYear),
    branch,
    whatIf: opts.whatIf ?? null,
    color: opts.override?.color ?? ARCHETYPE_META[archetype].color,
  };

  if (opts.override) {
    Object.assign(base, opts.override, { id });
  }
  return base;
}

export function rootFuturesFor(profile: Profile, analysis: ProfileAnalysis): Future[] {
  const all = analysis.interests.concat(analysis.values, analysis.goals).join(" ").toLowerCase();
  const archetypes: Archetype[] = [];
  // Always include the demo's canonical six; order by profile affinity.
  const stableBias = /stable|safe|security|calm|predict/i.test(all);
  const freedomBias = /free|autonomy|independ|own|startup|launch/i.test(all);
  const depthBias = /research|deep|study|science|understand/i.test(all);
  const creativeBias = /creative|design|write|audience|teach|video/i.test(all);
  const rank: [Archetype, number][] = [
    ["engineer", (freedomBias ? 2 : 1) + (depthBias ? 1 : 0) + (creativeBias ? -1 : 0) + 2],
    ["entrepreneur", (freedomBias ? 3 : 0) + 2],
    ["researcher", (depthBias ? 3 : 1) + (creativeBias ? 1 : 0)],
    ["creator", (creativeBias ? 3 : 1) + (freedomBias ? 1 : 0)],
    ["stable", (stableBias ? 3 : 1) - (freedomBias ? 1 : 0)],
    ["unexpected", 2],
  ];
  rank.sort((a, b) => b[1] - a[1]);
  for (const [archetype] of rank) {
    const future = buildFuture(archetype, profile, analysis);
    if (future.timeline.length >= 4) archetypes.push(archetype);
  }
  return archetypes.map((a) => buildFuture(a, profile, analysis));
}

// re-exported for convenience in other modules
export { START_YEAR, buildVars, unexpectedCombo };
export type { Vars, CurvePoint };