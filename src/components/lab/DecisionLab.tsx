"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FlaskConical, Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag, Kicker, Divider } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";

export function DecisionLab() {
  const runLab = useSession((s) => s.runLab);
  const lab = useSession((s) => s.lab);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);

  const run = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim() || busy) return;
    setBusy(true);
    window.setTimeout(() => {
      runLab(query.trim());
      setBusy(false);
    }, 900);
  };

  return (
    <main className="min-h-screen bg-void pb-24 text-ink">
      <header className="relative overflow-hidden border-b border-line/60">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(900px_420px_at_60%_0%,rgba(226,184,119,0.08),transparent_65%)]" />
        <div className="relative mx-auto max-w-3xl px-4 pt-14 pb-10">
          <Kicker className="text-decision">Decision Lab</Kicker>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            THE DECISION LAB
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-dim">
            Not a yes/no oracle — a pressure test. Describe a real fork in your road and the lab
            maps what each side buys and costs, what it bets on, and what would need to be true.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <form onSubmit={run}>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={3}
            placeholder="e.g. take this job or keep working on my own thing?"
            className="w-full resize-none rounded-xl border border-line bg-panel/60 px-4 py-3 text-sm text-ink placeholder:text-faint focus:border-decision/60 focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-faint">Deterministic local analysis — nothing leaves your browser.</p>
            <Button type="submit" variant="decision" disabled={busy || !query.trim()}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <FlaskConical className="size-4" />}
              RUN THE EXPERIMENT
            </Button>
          </div>
        </form>

        {lab && (
          <motion.div
            key={lab.query}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-10"
          >
            <div className="rounded-2xl border border-line bg-panel/50 p-6">
              <Kicker className="text-decision">Question under test</Kicker>
              <p className="mt-2 font-display text-xl font-semibold text-ink sm:text-2xl">"{lab.query}"</p>
            </div>

            {/* options */}
            <div className="mt-6 space-y-3">
              {lab.options.map((o, i) => (
                <motion.div
                  key={o.label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl border border-line bg-panel/40 p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-ink">{o.label}</h3>
                    <div className="flex items-center gap-2">
                      <Tag color="#d47171">risk {Math.round(o.risk)}</Tag>
                      <Tag color="#7ecf92">optionality {Math.round(o.optionality)}</Tag>
                      <Tag color="#7cc3e8">async {Math.round(o.async)}</Tag>
                    </div>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-dim">{o.summary}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <ListBlock title="UPSIDES IF IT WORKS" items={lab.upsides} tone="#7ecf92" />
              <ListBlock title="DOWNSIDES IF IT FAILS" items={lab.downsides} tone="#d47171" />
              <ListBlock title="WHAT IT ASSUMES" items={lab.assumptions} tone="#a48bf2" />
              <ListBlock title="WHAT WOULD NEED TO BE TRUE" items={lab.questions} tone="#7cc3e8" />
            </div>

            <Divider className="my-8" />

            <div className="rounded-xl border border-decision/25 bg-decision/[0.04] p-6">
              <Kicker className="text-decision">How much does this actually change the year after?</Kicker>
              <ul className="mt-3 space-y-2">
                {lab.consequences.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-dim">
                    <Wand2 className="mt-0.5 size-3.5 shrink-0 text-decision" aria-hidden /> {c}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] text-faint">
                Simulated analysis for thinking through a choice — not financial, career or life advice.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}

function ListBlock({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel/40 p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: tone }}>{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-[13px] text-faint">—</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((it) => (
            <li key={it} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-dim">
              <span className="mt-[7px] size-1 shrink-0 rounded-full" style={{ backgroundColor: tone }} /> {it}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}