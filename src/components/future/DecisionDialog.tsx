"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { GitBranch, X } from "lucide-react";
import { useSession } from "@/lib/store";
import type { Future, TimelineEvent } from "@/lib/types";

export interface DecisionOutcome {
  future: Future;
  event: TimelineEvent;
  choice: string;
}

export function DecisionDialog({
  open,
  onOpenChange,
  event,
  future,
  onChoose,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  event: TimelineEvent | null;
  future: Future | null;
  onChoose: (outcome: DecisionOutcome) => void;
}) {
  const changeDecision = useSession((s) => s.changeDecision);
  if (!event || !future || !event.decision) return null;

  const choose = (choice: string) => {
    const branch = changeDecision(future.id, event.id, choice);
    if (branch) onChoose({ future: branch, event, choice });
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-50 w-[min(560px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-decision/25 bg-panel p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-decision">
                <GitBranch className="size-4" /> CHANGE ONE DECISION
              </p>
              <Dialog.Close asChild>
                <button className="rounded-md p-1 text-faint transition-colors hover:text-ink" aria-label="Close">
                  <X className="size-4" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-5 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              {event.title}
            </Dialog.Title>
            <p className="mt-1 text-sm text-mist">
              {event.year} · {future.title}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-dim">
              {event.decision.intro} These were the options at the time. Pick the one this
              simulation didn't take.
            </p>

            <div className="mt-6 space-y-2.5">
              {event.decision.options.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => choose(opt.label)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-line bg-abyss/50 px-4 py-3 text-left transition-all hover:border-decision/40 hover:bg-decision/[0.04]"
                >
                  <span className="text-base" aria-hidden>↳</span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink">{opt.label}</span>
                    <span className="mt-0.5 block text-[12px] text-mist">{opt.effect}</span>
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-faint">
              The previous simulation is not deleted — this branches it. A new version of you
              grows from here.
            </p>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}