"use client";

import React, { startTransition, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Sparkles, ChevronDown, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag, Divider } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { Future, TimelineEvent } from "@/lib/types";

const CATEGORY_COLOR: Record<string, string> = {
  career: "#7cc3e8",
  finance: "#7ecf92",
  skill: "#a48bf2",
  project: "#e2b877",
  location: "#d48aa8",
  network: "#98a1b7",
  lifestyle: "#b9c0d1",
  learning: "#d47171",
  risk: "#d47171",
};

export function Timeline({
  future,
  onDecide,
  compact,
}: {
  future: Future;
  onDecide?: (event: TimelineEvent) => void;
  compact?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    // auto-open the most recent event with a decision if compact mode used in onboarding
    if (compact) {
      const firstDecision = future.timeline.find((e) => e.decision);
      startTransition(() => { if (firstDecision) setOpenId(firstDecision.id); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [future.id, compact]);

  const groups = groupByYear(future.timeline);

  const toggle = (id: string) => setOpenId((cur) => (cur === id ? null : id));

  return (
    <div className="relative">
      {/* spine */}
      <div className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-future/40 via-line to-transparent sm:left-1/2" aria-hidden />
      <div className="space-y-6">
        {groups.map((g) => {
          const { year, events } = g;
          return (
          <div key={year} className="relative">
            <div className="flex">
              {/* year rail */}
              <div className="z-10 flex w-7 shrink-0 items-center justify-start sm:w-1/2 sm:justify-end sm:pr-10">
                <span className="tnum rounded-md border border-line bg-abyss px-2 py-0.5 text-xs font-semibold text-ink-dim">
                  {year}
                </span>
              </div>
              {/* events */}
              <div className="ml-8 flex-1 sm:ml-10">
                {events.map((event, idx) => (
                  <div key={event.id} className={cn("relative", idx > 0 && "mt-4")}>
                    <span
                      className="absolute -left-[31px] top-4 h-2.5 w-2.5 rounded-full border sm:hidden"
                      style={{ backgroundColor: "#0b0e17", borderColor: CATEGORY_COLOR[event.category] }}
                      aria-hidden
                    />
                    <EventCard
                      event={event}
                      open={openId === event.id}
                      onToggle={() => toggle(event.id)}
                      onDecide={onDecide}
                      accent={CATEGORY_COLOR[event.category]}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          );
        })}
      </div>
      {!future.timeline.length && (
        <p className="py-8 text-center text-sm text-faint">No timeline events for this scenario.</p>
      )}
    </div>
  );
}

function groupByYear(events: TimelineEvent[]) {
  const map = new Map<number, TimelineEvent[]>();
  for (const e of events) {
    if (!map.has(e.year)) map.set(e.year, []);
    map.get(e.year)!.push(e);
  }
  return [...map.entries()].map(([year, es]) => ({ year, events: es }));
}

function EventCard({
  event,
  open,
  onToggle,
  onDecide,
  accent,
}: {
  event: TimelineEvent;
  open: boolean;
  onToggle: () => void;
  onDecide?: (event: TimelineEvent) => void;
  accent: string;
}) {
  const isDecision = !!event.decision;
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border transition-all duration-300",
        open ? "bg-panel/90" : "bg-panel/40 hover:bg-panel/70",
        isDecision ? "border-decision/30" : "border-line"
      )}
      style={open ? { boxShadow: `0 0 40px -22px ${isDecision ? "#e2b877" : accent}` } : undefined}
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
            {event.category}
          </span>
          {isDecision && <GitBranch className="size-3.5 text-decision" />}
        </div>
        <span className="flex-1 text-sm font-medium text-ink-dim transition-colors group-hover:text-ink sm:text-[15px]">
          {event.title}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-faint transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.3, 1] }}
            className="overflow-hidden"
          >
            <Divider />
            <div className="px-4 py-4">
              <DetailRow label="WHAT HAPPENED">{event.what}</DetailRow>
              <DetailRow label="WHY IT MATTERS">{event.why}</DetailRow>
              <DetailRow label="WHAT LED TO IT">{event.ledTo}</DetailRow>
              <DetailRow label="WHAT COULD HAVE CHANGED IT">{event.couldChange}</DetailRow>

              {event.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-faint">SKILLS</span>
                  {event.skills.map((s) => <Tag key={s}>{s}</Tag>)}
                </div>
              )}
              {event.opportunities.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-faint">OPPORTUNITIES</span>
                  {event.opportunities.map((s) => <Tag key={s} color="#7ecf92">{s}</Tag>)}
                </div>
              )}

              {isDecision && (
                <div className="mt-4 rounded-lg border border-decision/25 bg-decision/[0.05] p-3">
                  <p className="flex items-center gap-2 text-xs font-medium text-decision">
                    <Sparkles className="size-3.5" /> DECISION POINT — {event.decision?.intro}
                  </p>
                  <p className="mt-1 text-[11px] text-faint">
                    Choosing a different option creates a new branch. The original future is kept.
                  </p>
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <Button
                      variant="decision"
                      size="sm"
                      className="w-full sm:flex-1"
                      onClick={() => onDecide?.(event)}
                    >
                      CHANGE ONE DECISION
                    </Button>
                  </div>
                </div>
              )}

              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-faint">
                <BookOpen className="size-3" /> Simulated scenario — generated content, not a prediction.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="mb-2.5">
      <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-faint">{label}</p>
      <p className="text-[13px] leading-relaxed text-ink-dim">{children}</p>
    </div>
  );
}