"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Sparkles, X, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";
import type { Future } from "@/lib/types";

export function WhatIfDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: (future: Future) => void;
}) {
  const router = useRouter();
  const session = useSession((s) => s.session);
  const runWhatIf = useSession((s) => s.runWhatIf);
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [created, setCreated] = React.useState<Future | null>(null);

  const reset = () => {
    setValue("");
    setBusy(false);
    setCreated(null);
  };

  const run = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!value.trim()) return;
    setBusy(true);
    window.setTimeout(() => {
      const base = session?.futures ?? [];
      const currentId = session?.currentId ?? "";
      const seedId =
        (currentId && base.some((f) => f.id === currentId) ? currentId : base[0]?.id) ?? "";
      const branch = runWhatIf(seedId, value.trim());
      if (branch) {
        setCreated(branch);
        onCreated(branch);
      }
      setBusy(false);
    }, 700);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-50 w-[min(560px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-panel p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-future">
                <Sparkles className="size-4" /> WHAT IF...?
              </p>
              <Dialog.Close asChild>
                <button className="rounded-md p-1 text-faint transition-colors hover:text-ink" aria-label="Close">
                  <X className="size-4" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-5 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              Rewrite a variable.
            </Dialog.Title>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-dim">
              Change one assumption in your current version of the future — "what if I moved to
              another country?" "what if I started a company?" — and the simulation rebuilds from there.
            </p>

            {!created ? (
              <>
                <form onSubmit={run} className="mt-6">
                  <textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    rows={3}
                    placeholder="What if I…?"
                    className="w-full resize-none rounded-xl border border-line bg-abyss/60 px-4 py-3 text-sm text-ink placeholder:text-faint focus:border-future/60 focus:outline-none"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setValue(s)}
                        className="rounded-full border border-line px-3 py-1 text-[11px] text-mist transition-colors hover:border-future/50 hover:text-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <Button type="submit" className="mt-5 w-full" disabled={busy || !value.trim()}>
                    {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                    SIMULATE THIS VERSION
                  </Button>
                </form>
                <p className="mt-3 text-[11px] leading-relaxed text-faint">
                  Still a simulated scenario — no real-world prediction. This creates a new branch,
                  keeping the current one intact.
                </p>
              </>
            ) : (
              <div className="mt-6 rounded-2xl border p-5" style={{ borderColor: `${created.color}44`, background: `linear-gradient(${created.color}0d, transparent)` }}>
                <div className="flex flex-wrap items-center gap-2">
                  <Tag color={created.color}>SIMULATED SCENARIO</Tag>
                  <Tag>{created.eraYear}</Tag>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{created.title}</h3>
                <p className="mt-1 text-xs text-mist">{created.role} · {created.location}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-dim">{created.narrative}</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Button onClick={() => router.push(`/future/${created.id}`)} className="sm:flex-1">
                    ENTER THIS SCENARIO <ArrowRight className="size-4" />
                  </Button>
                  <Button variant="ghost" onClick={() => onOpenChange(false)}>BACK TO CURRENT</Button>
                </div>
              </div>
            )}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const SUGGESTIONS = [
  "What if I moved to another country?",
  "What if I started a company next year?",
  "What if I kept my safe job and invested instead?",
  "What if I changed careers entirely?",
];