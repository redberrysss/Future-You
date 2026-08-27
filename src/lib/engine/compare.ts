import type { ComparisonDimension, Future, FutureComparison } from "../types";
import { ARCHETYPE_META } from "./content";

/**
 * Comparison engine. Pure, deterministic, neutral. Never declares a "winner" —
 * it reports which scenario appears more aligned with the selected priorities.
 */
export function compareFutures(left: Future, right: Future): FutureComparison {
  const row = (
    key: string,
    label: string,
    leftValue: number | null,
    rightValue: number | null,
    leftLabel: string,
    rightLabel: string
  ): ComparisonDimension => ({ key, label, leftValue, rightValue, leftLabel, rightLabel });

  const l = left;
  const r = right;

  const dimensions: ComparisonDimension[] = [
    row("career", "Career trajectory", norm(l.dimensions.career), norm(r.dimensions.career), l.role, r.role),
    row("skill", "Skill development", norm(l.indicators.skillGrowth), norm(r.indicators.skillGrowth), skillLevel(l), skillLevel(r)),
    row("finance", "Financial stability", l.dimensions.finances, r.dimensions.finances, finLabel(l), finLabel(r)),
    row("lifestyle", "Lifestyle assumptions", norm(l.dimensions.lifestyle), norm(r.dimensions.lifestyle), timeLabel(l), timeLabel(r)),
    row("time", "Time investment", timeScore(l), timeScore(r), timeLabel(l), timeLabel(r)),
    row("risk", "Risk exposure", norm(l.indicators.risk), norm(r.indicators.risk), riskLabel(l.indicators.risk), riskLabel(r.indicators.risk)),
    row("opportunity", "Open opportunities", norm(l.dimensions.opportunities), norm(r.dimensions.opportunities), oppLabel(l), oppLabel(r)),
    row("change", "Required changes", norm(l.snapshot.uncertainty), norm(r.snapshot.uncertainty), changeLabel(l), changeLabel(r)),
    row("uncertainty", "Major uncertainties", norm(l.snapshot.uncertainty), norm(r.snapshot.uncertainty), uncLabel(l.snapshot.uncertainty), uncLabel(r.snapshot.uncertainty)),
  ];

  return {
    left: l,
    right: r,
    dimensions,
    alignedStatement: alignedStatement(l, r),
  };
}

function norm(v: number) {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function skillLevel(f: Future) {
  const v = f.indicators.skillGrowth;
  return v >= 80 ? "Rapid growth" : v >= 55 ? "Steady growth" : "Moderate growth";
}
function finLabel(f: Future) {
  const v = f.dimensions.finances;
  return v >= 70 ? "High stability" : v >= 40 ? "Moderate" : "Volatile";
}
function timeScore(f: Future) {
  return Math.round(f.dimensions.time);
}
function timeLabel(f: Future) {
  return f.dimensions.time >= 60 ? "High commitment" : f.dimensions.time >= 40 ? "Balanced" : "Lighter";
}
function riskLabel(v: number) {
  return v >= 70 ? "High exposure" : v >= 45 ? "Moderate exposure" : "Low exposure";
}
function oppLabel(f: Future) {
  return f.dimensions.opportunities >= 80 ? "Broad, compounding" : f.dimensions.opportunities >= 55 ? "Growing" : "Limited";
}
function changeLabel(f: Future) {
  return f.dimensions.lifestyle >= 70 ? "Life reshaping" : "Incremental";
}
function uncLabel(v: number) {
  return v >= 60 ? "High" : v >= 38 ? "Moderate" : "Low";
}

function alignedStatement(l: Future, r: Future): string {
  const t = (f: Future) => ({
    safe: f.indicators.stability >= f.indicators.freedom && f.indicators.risk < 45,
    free: f.indicators.freedom >= 68,
    growth: f.indicators.skillGrowth >= 78,
    builder: f.dimensions.projects >= 72,
  });
  const a = t(l);
  const b = t(r);
  const report: string[] = [];
  for (const key of ["safe", "free", "growth", "builder"] as const) {
    if (a[key] !== b[key]) {
      report.push(
        key === "safe" ? "stability-first" : key === "free" ? "freedom-first" : key === "growth" ? "skill-growth" : "building-things"
      );
      break;
    }
  }
  if (report.length === 0) {
    return "These two scenarios share a similar shape on several dimensions. The differences live in the details of the timeline.";
  }
  const label = report[0];
  return `This scenario appears more aligned with the ${label} priorities implied by the current profile.`;
}

export function archetypeName(f: Future) {
  return ARCHETYPE_META[f.archetype].label;
}