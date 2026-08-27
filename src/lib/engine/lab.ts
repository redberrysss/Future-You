import type { DecisionLabResult } from "../types";
import { seededHash } from "../utils";

// ---------------------------------------------------------------------------
// DECISION LAB — deterministic counterfactual analysis.
// Never recommends a choice; it structures the differences.
// ---------------------------------------------------------------------------

export interface DecisionLabRequest {
  query: string;
  name?: string;
}

function splitOptions(raw: string): [string, string] {
  const q = raw.replace(/^i don'?t know whether i should\s*/i, "").replace(/\.$/, "").trim();
  const separators = [/\sor\s/i, /\sversus\s/i, / vs\.?\s/i, /\s+vs\s+/i, /,?\s*\bov\.?\B/];
  for (const sep of separators) {
    const idx = q.search(sep);
    if (idx > 0) {
      const a = q.slice(0, idx).trim();
      const b = q.slice(idx).replace(sep, "").trim();
      if (a && b) return [a, b];
    }
  }
  if (/take this job/.test(q) && /startup|company|build/.test(q)) return ["take the job", "continue building on your own"];
  return [q, "the alternative path"];
}

function clean(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/\s+/g, " ").trim();
}

export function runDecisionLab(req: DecisionLabRequest): DecisionLabResult {
  const { query } = req;
  const [a, b] = splitOptions(query);
  const A = clean(a);
  const B = clean(b);
  const name = req.name?.split(/\s+/)[0] || "you";
  const seed = `${A}:${B}`;

  const stableRisk = 30 + (seededHash(seed) % 20);
  const optionARisk = stableRisk + ((seededHash(seed + "a") % 20) - 10);
  const optionBRisk = stableRisk + ((seededHash(seed + "b") % 20) - 10);
  const oa = clampNum(optionARisk);
  const ob = clampNum(optionBRisk);

  return {
    query,
    options: [
      {
        label: A,
        summary: `Choosing ${A.toLowerCase()} means concentrating energy on ${a.toLowerCase()}: one clear vector, one set of constraints, one scoreboard.`,
        risk: oa,
        optionality: clampNum(100 - oa + 10),
        async: clampNum(oa > 50 ? 45 : 70),
      },
      {
        label: B,
        summary: `Choosing ${B.toLowerCase()} keeps a different door open — the trade-off is focus, and the upside is range.`,
        risk: ob,
        optionality: clampNum(100 - ob + 10),
        async: clampNum(ob > 50 ? 45 : 70),
      },
    ],
    upsides: [
      `${A} creates a clearer, easier-to-optimize for target: ${a.toLowerCase()} becomes measurable.`,
      `${B} protects optionality — ${b.toLowerCase()} can be revisited with more information later.`,
      `Either way, the act of deciding unblocks energy that currently leaks into looping.`,
    ],
    downsides: [
      `${A} closes the ${b.toLowerCase()} door — at least for the season where it matters most.`,
      `${B} can quietly become 'never decided' unless you set a review date for it.`,
      `Both options carry a cost you can't fully see yet: the information you only get by traveling down that road.`,
    ],
    uncertainties: [
      `Whether ${a.toLowerCase()} compounds faster than ${b.toLowerCase()} in the next two years is unknown; the two curves cross at different points.`,
      `How your energy and constraints change once you actually choose — the experience itself is the data.`,
    ],
    assumptions: [
      `This analysis assumes you're choosing between two viable paths, not between one viable and one fantasy one.`,
      `It assumes your current constraints (money, location, responsibilities) stay broadly where they are.`,
    ],
    questions: [
      `If you chose ${A.toLowerCase()} and it went badly in 12 months, what would you lose that you can't rebuild?`,
      `If you chose ${B.toLowerCase()}, what specific evidence would let you switch cleanly — and when would you check it?`,
      `Which option would you choose if nobody knew about it?`,
      `What does ${name} actually want the next two years to feel like, not look like?`,
    ],
    consequences: [
      `Short term: ${A.toLowerCase()} tends to feel clearer; ${b.toLowerCase()} tends to feel wider. Both are real sensations, not verdicts.`,
      `Medium term: the resume, network and skills you accumulate diverge meaningfully by year three.`,
      `Long term: this fork is less decisive than it feels — many people stitch ${a.toLowerCase()} and ${b.toLowerCase()} together sequentially.`,
    ],
  };
}

function clampNum(v: number) {
  return Math.max(8, Math.min(95, Math.round(v)));
}