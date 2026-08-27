"use client";

import React, { startTransition, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Scale, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag, Kicker, Divider } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Future } from "@/lib/types";

export function ComparePanel() {
  const router = useRouter();
  const search = useSearchParams();
  const session = useSession((s) => s.session);
  const loadDemo = useSession((s) => s.loadDemo);
  const compare = useSession((s) => s.compare);
  const comparison = useSession((s) => s.comparison);

  const futures = session?.futures ?? [];
  const focus = search.get("focus");
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");

  useEffect(() => {
    if (!session) { startTransition(() => loadDemo()); return; }
    if (!leftId && !rightId) {
      const focusFuture = focus ? futures.find((f) => f.id === focus) : undefined;
      const others = futures.filter((f) => f.id !== (focusFuture?.id ?? ""));
      startTransition(() => {
        setLeftId(focusFuture?.id ?? futures[0]?.id ?? "");
        setRightId(others[0]?.id ?? futures[1]?.id ?? "");
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session === null]);

  useEffect(() => {
    if (leftId && rightId && leftId !== rightId) {
      startTransition(() => {
        try { compare(leftId, rightId); } catch { /* ignore invalid pair */ }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leftId, rightId]);

  const left = futures.find((f) => f.id === leftId) ?? null;
  const right = futures.find((f) => f.id === rightId) ?? null;

  return (
    <main className="min-h-screen bg-void pb-24 text-ink">
      <header className="relative overflow-hidden border-b border-line/60">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(900px_420px_at_30%_0%,rgba(124,195,232,0.08),transparent_65%)]" />
        <div className="relative mx-auto max-w-5xl px-4 pt-14 pb-10">
          <Kicker>Compare</Kicker>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            SIDE BY SIDE
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-dim">
            Two possible versions of you, measured on the same axes. No "better" — only different
            lives with different prices.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10">
        {/* selectors */}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <FutureSelect label="FUTURE A" value={leftId} onChange={setLeftId} futures={futures} excludeId={rightId} color={left?.color ?? "#7cc3e8"} />
          <div className="hidden justify-center pb-4 text-faint sm:flex" aria-hidden><Scale className="size-5" /></div>
          <FutureSelect label="FUTURE B" value={rightId} onChange={setRightId} futures={futures} excludeId={leftId} color={right?.color ?? "#7ecf92"} />
        </div>

        {comparison ? (
          <div className="mt-10">
            {/* dimensions */}
            <div className="space-y-3">
              {comparison.dimensions.map((d, i) => {
                const lv = d.leftValue ?? 0;
                const rv = d.rightValue ?? 0;
                const max = Math.max(lv, rv, 1);
                const winner = lv > rv ? "left" : rv > lv ? "right" : "tie";
                return (
                  <motion.div
                    key={d.key}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.03 }}
                    className={cn(
                      "rounded-xl border border-line bg-panel/40 p-4",
                      winner === "left" && "border-future/25",
                      winner === "right" && "border-opportunity/25"
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-dim">{d.label}</p>
                      {winner === "tie" && <Tag>EVEN</Tag>}
                    </div>
                    <div className="space-y-2">
                      <CompareBar label={d.leftLabel} value={lv} max={max} color={comparison.left.color} align="right" />
                      <CompareBar label={d.rightLabel} value={rv} max={max} color={comparison.right.color} align="left" />
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* aligned statement */}
            <div className="mt-10 rounded-2xl border border-line bg-panel/50 p-6 sm:p-8">
              <Kicker>What both paths agree on</Kicker>
              <p className="mt-3 font-display text-xl leading-relaxed text-ink sm:text-2xl">
                {comparison.alignedStatement}
              </p>
            </div>

            <Divider className="my-10" />

            {/* final call */}
            <div className="text-center">
              <Kicker>The choice is yours, and it's simulated</Kicker>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-dim">
                Neither of these is your destiny. Each path is built from the assumptions it makes.
                Pick the one worth testing in real life — then walk it backwards into a plan.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Button variant="ghost" onClick={() => router.push("/universe")}>
                  <ArrowLeft className="size-4" /> BACK TO THE UNIVERSE
                </Button>
                <Button
                  onClick={() => { const p = comparison.left; router.push(`/plan?focus=${p.id}`); }}
                >
                  PLAN FUTURE A <ArrowRight className="size-4" />
                </Button>
                <Button
                  onClick={() => { const p = comparison.right; router.push(`/plan?focus=${p.id}`); }}
                >
                  PLAN FUTURE B <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-faint">Pick two futures to compare.</p>
        )}
      </div>
    </main>
  );
}

function FutureSelect({
  label,
  value,
  onChange,
  futures,
  excludeId,
  color,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
  futures: Future[];
  excludeId: string;
  color: string;
}) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color }}>{label}</p>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none rounded-xl border border-line bg-panel/60 px-4 py-3 text-sm font-medium text-ink focus:border-future/60 focus:outline-none"
        style={{ borderColor: `${color}44` }}
      >
        {futures
          .filter((f) => f.id !== excludeId || f.id === value)
          .map((f) => (
            <option key={f.id} value={f.id} className="bg-panel text-ink">
              {f.eraYear} — {f.title}
            </option>
          ))}
      </select>
    </div>
  );
}

function CompareBar({ label, value, max, color, align }: { label: string; value: number; max: number; color: string; align: "left" | "right" }) {
  const pct = Math.max(4, (value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="tnum w-16 shrink-0 text-xs text-mist" style={{ textAlign: align === "right" ? "right" : "left" }}>
        {Math.round(value)}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-abyss">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color, marginLeft: align === "right" ? "auto" : undefined }}
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.3, 1] }}
        />
      </div>
      <span className="flex-1 truncate text-[11px] text-ink-dim">{label}</span>
    </div>
  );
}