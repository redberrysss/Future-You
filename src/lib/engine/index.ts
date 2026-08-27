import type {
  DecisionLabResult,
  Future,
  FutureComparison,
  Profile,
  ProfileAnalysis,
  Universe,
} from "../types";
import { safeParse } from "../schemas";
import { analyzeProfile } from "./profile";
import { buildFuture, rootFuturesFor } from "./futures";
import { applyDecision, runWhatIf, type DecisionRequest, type WhatIfRequest } from "./branch";
import { buildUniverse } from "./universe";
import { compareFutures } from "./compare";
import { runDecisionLab, type DecisionLabRequest } from "./lab";

export {
  analyzeProfile,
  buildFuture,
  rootFuturesFor,
  applyDecision,
  runWhatIf,
  buildUniverse,
  compareFutures,
  runDecisionLab,
  safeParse,
};

export type {
  DecisionRequest,
  WhatIfRequest,
  DecisionLabRequest,
  Profile,
  ProfileAnalysis,
  Future,
  Universe,
  FutureComparison,
  DecisionLabResult,
};

/** Convenience: full deterministic pipeline for demo sessions. */
export function demoSession(profile: Profile) {
  const analysis = analyzeProfile(profile);
  const futures = rootFuturesFor(profile, analysis);
  const universe = buildUniverse(futures);
  return { profile, analysis, futures, universe };
}