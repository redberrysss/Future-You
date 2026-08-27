"use client";

import React, { startTransition, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Route as RouteIcon, Hammer, Lightbulb, Map, Scale, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag, Kicker, Meter, Divider } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";

export function BridgeBuilder() {
  const router = useRouter();
  const search = useSearchParams();
  const session = useSession((s) => s.session);
  const loadDemo = useSession((s) => s.loadDemo);

  const focus = search.get("focus");
  const futures = session?.futures ?? [];
  const [chosenId, setChosenId] = useState<string>("");

  useEffect(() => {
    if (!session) { startTransition(() => loadDemo()); return; }
    startTransition(() => {
      setChosenId((cur) => cur || focus || session.currentId || futures[0]?.id || "");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session === null]);

  const future = futures.find((f) => f.id === chosenId) ?? null;

  const commitment = useMemo(() => {
    if (!future) return 0;
    const avg =
      (future.snapshot.skillDevelopment + (100 - future.snapshot.risk) + future.indicators.stability) / 3;
    return Math.round(avg);
  }, [future]);

  return (
    <main className="min-h-screen bg-void pb-24 text-ink">
      <header className="relative overflow-hidden border-b border-line/60">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(900px_420px_at_40%_0%,rgba(126,207,146,0.08),transparent_65%)]" />
        <div className="relative mx-auto max-w-3xl px-4 pt-14 pb-10">
          <Kicker className="text-opportunity">Build the bridge</Kicker>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            WALK IT BACKWARDS
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-dim">
            A future isn't arrived at by wishing. Pick one and we work backwards from {future?.eraYear ?? "then"}
            to a plan you can start this week.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10">
        {/* choose future */}
        <div className="flex flex-wrap gap-2">
          {futures.map((f) => (
            <button
              key={f.id}
              onClick={() => setChosenId(f.id)}
              className="rounded-full border px-3.5 py-1.5 text-[12px] transition-all"
              style={{
                borderColor: chosenId === f.id ? `${f.color}88` : "var(--line)",
                color: chosenId === f.id ? f.color : "var(--mist)",
                background: chosenId === f.id ? `${f.color}12` : "transparent",
              }}
            >
              {f.eraYear} — {f.title}
            </button>
          ))}
        </div>

        {future && (
          <motion.div key={future.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            {/* backward plan */}
            <div className="mt-12">
              <div className="mb-6 flex items-center gap-2">
                <RouteIcon className="size-4" style={{ color: future.color }} />
                <h2 className="font-display text-2xl font-semibold text-ink">WORK BACKWARDS</h2>
              </div>
              <p className="mb-6 text-[13px] text-mist">
                Starting from {future.eraYear}, each milestone must be true for the next one to exist.
                This is the reverse of a goal list — a dependency chain.
              </p>
              <div className="relative space-y-9 pl-6">
                <div className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-transparent via-line to-transparent" aria-hidden />
                {[...future.backwardPlan].reverse().map((m, i) => {
                  const lead = future.backwardPlan.findIndex((x) => x.year === m.year);
                  const isFirst = i === 0;
                  return (
                    <div key={`${m.year}-${i}`} className="relative">
                      <span className="absolute -left-6 top-1.5 h-2 w-2 rounded-full border" style={{ borderColor: future.color, backgroundColor: isFirst ? future.color : "var(--abyss)" }} aria-hidden />
                      <div className="flex items-baseline gap-3">
                        <span className="tnum font-semibold" style={{ color: isFirst ? future.color : "var(--ink-dim)" }}>{m.year}</span>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-faint">
                          {lead === future.backwardPlan.length - 1 ? "THE DESTINATION" : "HAD TO ALREADY BE TRUE"}
                        </span>
                      </div>
                      <p className="mt-1 text-lg font-medium text-ink">{m.title}</p>
                      <p className="mt-0.5 text-[13px] text-ink-dim">{m.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <Divider className="my-12" />

            {/* bridge to reality */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Hammer className="size-4 text-opportunity" />
                <h2 className="font-display text-2xl font-semibold text-ink">BRIDGE TO REALITY</h2>
              </div>
              <p className="mb-6 text-[13px] text-mist">
                The loop from today to that first milestone — tests, not resolutions. Effort is
                deliberately small so the bridge is walkable.
              </p>

              <div className="space-y-3">
                {future.bridge.map((step, i) => (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-xl border border-line bg-panel/40 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="tnum font-display text-sm font-semibold text-future">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: "#7ecf92" }}>
                          WEEK {i + 1}–{Math.min(i + 1, 12)}
                        </span>
                      </div>
                      <Tag color={step.effort === "High" ? "#d47171" : step.effort === "Medium" ? "#e2b877" : "#7ecf92"}>
                        {step.effort.toUpperCase()} EFFORT
                      </Tag>
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-ink">{step.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">{step.how}</p>
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-opportunity/20 bg-opportunity/[0.05] px-3 py-2.5">
                      <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-opportunity" aria-hidden />
                      <p className="text-[12px] leading-relaxed text-ink-dim">
                        <span className="font-semibold text-opportunity">EXPERIMENT: </span>{step.experiment}
                      </p>
                    </div>
                    {step.fyi && <p className="mt-2 text-[11px] italic text-faint">{step.fyi}</p>}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* final recap */}
            <Divider className="my-12" />

            <div className="rounded-2xl border border-line bg-panel/50 p-6 sm:p-8">
              <Kicker className="text-opportunity">The bridge is a test, not a promise</Kicker>
              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-sm text-ink-dim">Willingness gap to {future.title}</p>
                <div className="w-40">
                  <Meter value={commitment} color={future.color} size="sm" />
                </div>
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                {future.title} —{commitment >= 60 ? " worth building toward." : " a direction worth revisiting."}
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-dim">
                You explored {session?.futures.length} possible versions of you. You've compared
                futures and pressure-tested decisions. None of them are destiny — including this one.
                The bridge just means: the first step is cheap enough to try.
              </p>
              <p className="mt-4 text-[11px] text-faint">
                Generated scenario and starter plan — not career, financial, or investment advice.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    useSession.getState().saveVersionAs(`Planning ${future.title}`);
                    router.push("/universe");
                  }}
                >
                  SAVE THIS SESSION <Check className="size-4" />
                </Button>
                <Button variant="ghost" onClick={() => router.push(`/compare?focus=${future.id}`)}>
                  <Scale className="size-4" /> COMPARE AGAIN
                </Button>
                <Button variant="ghost" onClick={() => router.push("/future/" + future.id)}>
                  <Map className="size-4" /> REVISIT {future.title.toUpperCase()}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}