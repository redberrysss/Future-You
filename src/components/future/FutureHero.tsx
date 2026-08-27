"use client";

import { motion } from "framer-motion";
import { ArrowLeft, GitBranch, Sparkles } from "lucide-react";
import { Tag } from "@/components/ui/primitives";
import type { Future } from "@/lib/types";

export function FutureHero({ future, age, onBack }: { future: Future; age: number; onBack: () => void }) {
  const arc = future.branch ? "DECISION BRANCH" : future.whatIf ? "SIMULATED SCENARIO" : "POSSIBLE FUTURE";
  const currentYear = new Date().getFullYear();
  const futureAge = age + Math.max(0, future.eraYear - currentYear);
  return (
    <header className="relative overflow-hidden border-b border-line/60">
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(900px 480px at 20% 0%, ${future.color}14, transparent 65%)` }} />
      <div className="relative mx-auto max-w-4xl px-4 pb-12 pt-8 sm:pt-12">
        <button onClick={onBack} className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-faint transition-colors hover:text-ink">
          <ArrowLeft className="size-3.5" /> Back to the universe
        </button>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.3, 1] }}>
          <div className="flex flex-wrap items-center gap-2">
            <Tag color={future.color}>{arc}</Tag>
            <Tag>{future.eraYear}</Tag>
            <Tag>{future.company}</Tag>
          </div>

          <h1 className="mt-5 font-display text-[9vw] font-bold leading-none tracking-tight text-ink sm:text-6xl lg:text-7xl">
            {future.title}
          </h1>
          <p className="mt-3 text-sm font-medium uppercase tracking-[0.2em] text-mist sm:text-base">
            Age {futureAge} · {future.role} · {future.location}
          </p>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-dim sm:text-[15px]">{future.narrative}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Tag>{future.role}</Tag>
            <Tag>{future.location}</Tag>
            {future.whatIf?.theme && <Tag color="#7ecf92">theme: {future.whatIf.theme}</Tag>}
            {future.branch?.decisionLabel && (
              <Tag color="#e2b877"><GitBranch className="size-3" /> {future.branch.decisionLabel}</Tag>
            )}
          </div>

          <p className="mt-6 flex items-center gap-2 text-[11px] text-faint">
            <Sparkles className="size-3.5" /> A simulated scenario — generated from your profile, not a prediction.
          </p>
        </motion.div>
      </div>
    </header>
  );
}