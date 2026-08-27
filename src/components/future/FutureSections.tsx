"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GitBranch, MapPin, Sparkles, ArrowRight } from "lucide-react";
import { Section } from "@/components/future/Section";
import { Timeline } from "@/components/future/Timeline";
import { Meter, Tag, Kicker } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import type { DimensionKey, Future } from "@/lib/types";

const DIMENSION_META: Record<DimensionKey, { label: string; color: string }> = {
  career: { label: "Career", color: "#7cc3e8" },
  finances: { label: "Finances", color: "#7ecf92" },
  skills: { label: "Skills", color: "#a48bf2" },
  projects: { label: "Projects", color: "#e2b877" },
  location: { label: "Location", color: "#d48aa8" },
  network: { label: "Network", color: "#98a1b7" },
  lifestyle: { label: "Lifestyle", color: "#b9c0d1" },
  time: { label: "Time", color: "#8f9bb3" },
  learning: { label: "Learning", color: "#d47171" },
  opportunities: { label: "Opportunities", color: "#7ecf92" },
  risk: { label: "Risk", color: "#d47171" },
};

export function FutureSections({
  future,
  branches,
  onOpenDecision,
}: {
  future: Future;
  branches: Future[];
  onOpenDecision: (open: boolean) => void;
}) {
  const router = useRouter();
  const dimensionEntries = (Object.keys(future.dimensions) as DimensionKey[])
    .map((k) => ({ key: k, ...DIMENSION_META[k]!, value: Math.round(future.dimensions[k]) }));

  return (
    <div className="mx-auto max-w-4xl px-4">
      {/* THE ROAD */}
      <Section id="road" num="01" title="THE ROAD" subtitle="Every event in this version of your life, year by year. Open any of them.">
        <Timeline future={future} onDecide={(e) => { void e; onOpenDecision(true); }} />
        <p className="mt-6 flex items-center gap-2 text-[11px] text-faint">
          <GitBranch className="size-3.5" /> Events marked with a branch icon carry a decision — you can change it from there or from the action bar.
        </p>
      </Section>

      {/* WHO YOU'VE BECOME */}
      <Section id="dimensions" num="02" title="WHO YOU'VE BECOME" subtitle="How this path reshaped the different parts of your life.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {dimensionEntries.map((d, i) => (
            <motion.div
              key={d.key}
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.4 }}
              className="rounded-xl border border-line bg-panel/40 p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-medium text-ink-dim">{d.label}</span>
                <span className="tnum text-xs font-semibold" style={{ color: d.color }}>{d.value}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-abyss">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: d.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${d.value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.2, 0.7, 0.3, 1] }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* LIFE SNAPSHOT */}
      <Section id="snapshot" num="03" title="LIFE SNAPSHOT" subtitle="How the system reads your life from this version of the future.">
        <div className="grid gap-3 sm:grid-cols-2">
          <SnapshotMeter label="Career growth" value={future.snapshot.careerGrowth} color="#7cc3e8" />
          <SnapshotMeter label="Financial stability" value={future.snapshot.financialStability} color="#7ecf92" />
          <SnapshotMeter label="Skill development" value={future.snapshot.skillDevelopment} color="#a48bf2" />
          <SnapshotMeter label="Free time" value={future.snapshot.freeTime} color="#e2b877" />
          <SnapshotMeter label="Risk exposure" value={future.snapshot.risk} color="#d47171" />
          <SnapshotMeter label="Uncertainty" value={future.snapshot.uncertainty} color="#b9c0d1" />
        </div>
      </Section>

      {/* MOMENTS */}
      <Section id="moments" num="04" title="SELECTED MOMENTS" subtitle="Small, specific scenes from this version of your life.">
        <div className="grid gap-3 sm:grid-cols-2">
          {future.moments.map((m, i) => (
            <motion.blockquote
              key={m.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.45 }}
              className="rounded-xl border border-line bg-panel/40 p-5"
            >
              <p className="tnum text-[10px] uppercase tracking-[0.24em]" style={{ color: future.color }}>Moment — {m.year}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-dim">{m.text}</p>
            </motion.blockquote>
          ))}
        </div>
      </Section>

      {/* THE LETTER */}
      <Section id="letter" num="05" title="A LETTER FROM FUTURE YOU" subtitle={future.letter.salutation}>
        <div className="relative rounded-2xl border border-line bg-panel/50 p-6 sm:p-8">
          <div className="absolute -top-3 left-6 rounded-full border border-line bg-void px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-faint">
            {future.eraYear}
          </div>
          <p className="font-display text-lg font-semibold text-ink">{future.letter.salutation}</p>
          <div className="mt-4 space-y-4">
            {future.letter.sections.map((s) => (
              <div key={s.heading}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: future.color }}>{s.heading}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm italic text-mist">{future.letter.signoff}</p>
          <p className="mt-6 flex items-center gap-2 text-[11px] text-faint">
            <Sparkles className="size-3.5" /> Written by the simulator from your profile — a plausible scene, not a prophecy.
          </p>
        </div>
      </Section>

      {/* BRANCHES */}
      <Section id="branches" num="06" title="OTHER VERSIONS OF YOU" subtitle="Futures that split off from this one.">
        {branches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-panel/20 p-8 text-center">
            <Kicker>No branches yet</Kicker>
            <p className="mt-2 text-sm text-mist">
              Change a decision or run a what-if to grow the next version of you.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => onOpenDecision(true)}>
                <GitBranch className="size-3.5" /> CHANGE ONE DECISION
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {branches.map((b) => (
              <motion.button
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                onClick={() => router.push(`/future/${b.id}`)}
                className="group rounded-xl border border-line bg-panel/40 p-5 text-left transition-all hover:-translate-y-0.5"
                style={{ boxShadow: "none" }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = `0 10px 40px -24px ${b.color}`)}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
              >
                <div className="flex items-center justify-between">
                  <Tag color={b.branch?.decisionLabel ? "#e2b877" : b.whatIf ? "#7ecf92" : b.color}>
                    {b.branch ? "BRANCH" : b.whatIf ? "WHAT-IF" : "FUTURE"}
                  </Tag>
                  <ArrowRight className="size-4 text-faint transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                </div>
                <h4 className="mt-3 font-display text-lg font-semibold text-ink">{b.title}</h4>
                <p className="mt-0.5 text-xs text-mist">{b.role} · {b.eraYear}</p>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-faint">
                  <MapPin className="size-3" /> {b.location}
                </p>
              </motion.button>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function SnapshotMeter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-panel/40 px-4 py-3">
      <span className="flex-1 text-[12px] font-medium text-ink-dim">{label}</span>
      <div className="w-24">
        <Meter value={Math.round(value)} color={color} size="sm" />
      </div>
    </div>
  );
}