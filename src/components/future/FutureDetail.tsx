"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight, GitBranch, Scale, Sparkles, Route as RouteIcon, Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FutureHero } from "@/components/future/FutureHero";
import { FutureSections } from "@/components/future/FutureSections";
import { DecisionDialog, type DecisionOutcome } from "@/components/future/DecisionDialog";
import { WhatIfDialog } from "@/components/future/WhatIfDialog";
import { useSession } from "@/lib/store";
import type { Future } from "@/lib/types";

export function FutureDetail({ fromId }: { fromId: string }) {
  const router = useRouter();
  const session = useSession((s) => s.session);
  const loadDemo = useSession((s) => s.loadDemo);
  const visit = useSession((s) => s.visit);

  const future = useMemo(
    () => session?.futures.find((f) => f.id === fromId) ?? null,
    [session, fromId]
  );

  const branches = useMemo(() => {
    if (!session || !future) return [] as Future[];
    const unode = session.universe.nodes.find((n) => n.futureId === future.id);
    if (!unode) return session.futures.filter((f) => f.branch?.parentId === future.id || (f.whatIf && f.id !== future.id));
    const edgeIds = session.universe.edges.filter((e) => e.from === unode.id).map((e) => e.to);
    return edgeIds
      .map((nid) => {
        const n = session.universe.nodes.find((x) => x.id === nid);
        return n?.futureId ? session.futures.find((f) => f.id === n.futureId) : undefined;
      })
      .filter((f): f is Future => !!f);
  }, [session, future]);

  const [showDecision, setShowDecision] = useState(false);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [branchNote, setBranchNote] = useState<DecisionOutcome | null>(null);

  useEffect(() => {
    if (!session) {
      loadDemo();
      return;
    }
    if (future) visit(future.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session === null]);

  if (!future || !session) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-void">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-future" role="status" aria-label="Loading" />
        <p className="text-[11px] tracking-[0.3em] text-faint">ENTERING FUTURE</p>
      </div>
    );
  }

  const latestDecision = [...future.timeline].reverse().find((e) => e.decision);

  return (
    <main className="bg-void text-ink">
      <FutureHero future={future} age={session.profile.age} onBack={() => router.push("/universe")} />

      {/* sticky action bar */}
      <div className="sticky top-0 z-30 border-b border-line bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="sm" onClick={() => setShowDecision(true)}>
            <GitBranch className="size-3.5" /> CHANGE ONE DECISION
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowWhatIf(true)}>
            <Sparkles className="size-3.5" /> WHAT IF...?
          </Button>
          <Button variant="ghost" size="sm" onClick={() => router.push(`/compare?focus=${future.id}`)}>
            <Scale className="size-3.5" /> COMPARE
          </Button>
          <div className="ml-auto">
            <Button variant="ghost" size="sm" onClick={() => router.push(`/plan?focus=${future.id}`)}>
              BUILD THE BRIDGE <RouteIcon className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* branch created notice */}
      {branchNote && (
        <div className="mx-auto max-w-4xl px-4 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border p-5"
            style={{ borderColor: `${branchNote.future.color}44`, background: `linear-gradient(${branchNote.future.color}10, transparent)` }}
          >
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-decision">
              <GitBranch className="size-4" /> NEW BRANCH CREATED
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold text-ink">{branchNote.future.title}</h3>
            <p className="mt-1 text-[13px] text-ink-dim">
              You chose <span className="font-medium text-ink">{branchNote.choice}</span> at
              "{branchNote.event.title}" — a new version of you emerges on {branchNote.future.eraYear}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => { router.push(`/future/${branchNote.future.id}`); setBranchNote(null); }}>
                ENTER THE NEW FUTURE <ArrowRight className="size-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setBranchNote(null)}>STAY HERE</Button>
            </div>
          </motion.div>
        </div>
      )}

      <FutureSections future={future} branches={branches} onOpenDecision={setShowDecision} />

      <DecisionDialog
        open={showDecision && !!latestDecision}
        onOpenChange={setShowDecision}
        event={latestDecision ?? null}
        future={future}
        onChoose={(outcome) => {
          setShowDecision(false);
          setBranchNote(outcome);
        }}
      />

      <WhatIfDialog
        open={showWhatIf}
        onOpenChange={setShowWhatIf}
        onCreated={(f) => router.push(`/future/${f.id}`)}
      />

      {/* footer nav */}
      <div className="border-t border-line/60">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-12 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-faint">This is one version of you — not the only one.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="ghost" onClick={() => router.push("/universe")}>
              <Map className="size-4" /> BACK TO THE UNIVERSE
            </Button>
            <Button variant="ghost" onClick={() => router.push(`/compare?focus=${future.id}`)}>
              <Scale className="size-4" /> COMPARE AGAINST OTHERS
            </Button>
            <Button variant="ghost" onClick={() => router.push(`/plan?focus=${future.id}`)}>
              <RouteIcon className="size-4" /> WORK BACKWARDS FROM HERE
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}