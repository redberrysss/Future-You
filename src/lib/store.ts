"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  DecisionLabResult,
  Future,
  FutureComparison,
  Profile,
  ProfileAnalysis,
  SimulationSession,
} from "./types";
import {
  analyzeProfile,
  applyDecision,
  buildUniverse,
  compareFutures,
  demoSession,
  rootFuturesFor,
  runWhatIf,
  runDecisionLab,
} from "./engine";
import { blankProfile, DEMO_PROFILE } from "./types";
import { uid } from "./utils";

export type SessionStatus = "idle" | "building" | "analyzing" | "ready";

interface SessionState {
  session: SimulationSession | null;
  status: SessionStatus;
  comparison: FutureComparison | null;
  lab: DecisionLabResult | null;

  buildProfile: (profile: Profile) => void;
  loadDemo: () => void;
  analyze: (profile: Profile) => Promise<void>;
  commitAnalysis: (analysis: ProfileAnalysis) => void;
  regenerate: () => void;
  setCurrent: (futureId: string | null) => void;
  enterFuture: (futureId: string) => void;
  visit: (futureId: string) => void;
  deleteFuture: (futureId: string) => void;
  changeDecision: (futureId: string, eventId: string, choice: string) => Future | null | undefined;
  runWhatIf: (futureId: string, prompt: string) => Future | null;
  compare: (leftId: string, rightId: string) => FutureComparison;
  runLab: (query: string) => DecisionLabResult;
  saveVersionAs: (name: string) => void;
  reset: () => void;
}

function freshSession(profile: Profile, name: string): SimulationSession {
  const { analysis, futures, universe } = demoSession(profile);
  return {
    versionId: uid("ver"),
    name,
    createdAt: Date.now(),
    profile,
    analysis,
    futures,
    universe,
    currentId: null,
    visited: [],
    decisionHistory: [],
    comparisons: [],
  };
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      status: "idle",
      comparison: null,
      lab: null,

      buildProfile(profile) {
        set({ session: freshSession(profile, "Draft"), status: "ready" });
      },

      loadDemo() {
        set({ session: freshSession(DEMO_PROFILE, "Demo — Alex"), status: "ready" });
      },

      async analyze(profile) {
        set({ status: "analyzing" });
        // Cinematic pace for the analysis moment; the deterministic engine is
        // synchronous by design, so we add a small staged delay for drama.
        await new Promise((r) => setTimeout(r, 900));
        set({ session: freshSession(profile, "Current You"), status: "ready" });
      },

      commitAnalysis(analysis) {
        const s = get().session;
        if (!s) return;
        const futures = rootFuturesFor(s.profile, analysis);
        const universe = buildUniverse(futures);
        set({
          session: { ...s, analysis, futures, universe, currentId: null, decisionHistory: [] },
          comparison: null,
        });
      },

      regenerate() {
        const s = get().session;
        if (!s) return;
        const analysis = analyzeProfile(s.profile);
        const futures = rootFuturesFor(s.profile, analysis);
        const universe = buildUniverse(futures);
        set({
          session: {
            ...s,
            analysis,
            futures,
            universe,
            currentId: null,
            decisionHistory: [],
          },
          comparison: null,
        });
      },

      setCurrent(futureId) {
        const s = get().session;
        if (!s) return;
        set({
          session: {
            ...s,
            currentId: futureId,
            visited: futureId && !s.visited.includes(futureId) ? [...s.visited, futureId] : s.visited,
          },
        });
      },

      enterFuture(futureId) {
        get().visit(futureId);
      },

      visit(futureId) {
        const s = get().session;
        if (!s) return;
        set({
          session: {
            ...s,
            currentId: futureId,
            visited: futureId && !s.visited.includes(futureId) ? [...s.visited, futureId] : s.visited,
          },
        });
      },

      deleteFuture(futureId) {
        const s = get().session;
        if (!s) return;
        const futures = s.futures.filter((f) => f.id !== futureId);
        const universe = buildUniverse(futures);
        set({
          session: {
            ...s,
            futures,
            universe,
            currentId: s.currentId === futureId ? null : s.currentId,
            visited: s.visited.filter((v) => v !== futureId),
          },
        });
      },

      changeDecision(futureId, eventId, choice) {
        const s = get().session;
        if (!s) return;
        const future = s.futures.find((f) => f.id === futureId);
        if (!future) return null;
        const branch = applyDecision({ future, eventId, choiceLabel: choice, profile: s.profile, analysis: s.analysis });
        const futures = [...s.futures, branch];
        const universe = buildUniverse(futures);
        set({
          session: {
            ...s,
            futures,
            universe,
            decisionHistory: [...s.decisionHistory, { futureId, eventId, choice, year: future.timeline.find((e) => e.id === eventId)?.year ?? new Date().getFullYear() }],
          },
        });
        return branch;
      },

      runWhatIf(futureId, prompt) {
        const s = get().session;
        if (!s) return null;
        const future = s.futures.find((f) => f.id === futureId) ?? s.futures[0];
        if (!future) return null;
        const branch = runWhatIf({ future, prompt, profile: s.profile, analysis: s.analysis });
        const futures = [...s.futures, branch];
        const universe = buildUniverse(futures);
        set({
          session: {
            ...s,
            futures,
            universe,
            decisionHistory: [...s.decisionHistory, { futureId: future.id, eventId: "what-if", choice: prompt, year: new Date().getFullYear() }],
          },
        });
        return branch;
      },

      compare(leftId, rightId) {
        const s = get().session;
        const sf = s?.futures ?? [];
        const left = sf.find((f) => f.id === leftId);
        const right = sf.find((f) => f.id === rightId);
        if (!left || !right) throw new Error("comparison requires two futures");
        const comp = compareFutures(left, right);
        set({
          comparison: comp,
          session: s
            ? { ...s, comparisons: [...s.comparisons.filter((c) => c.left.id !== leftId || c.right.id !== rightId), comp] }
            : null,
        });
        return comp;
      },

      runLab(query) {
        const result = runDecisionLab({ query, name: get().session?.profile.name || "you" });
        set({ lab: result });
        return result;
      },

      saveVersionAs(name) {
        const s = get().session;
        if (!s) return;
        set({
          session: {
            ...s,
            versionId: uid("ver"),
            name,
            createdAt: Date.now(),
          },
        });
      },

      reset() {
        set({ session: null, status: "idle", comparison: null, lab: null });
      },
    }),
    {
      name: "future-you:session",
      partialize: (s) => ({ session: s.session, status: s.status }),
    }
  )
);

export function profileForEdit(session: SimulationSession | null): Profile {
  return session ? { ...blankProfile, ...session.profile } : { ...blankProfile };
}