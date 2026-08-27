"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Pencil, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kicker, Tag } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";
import type { ProfileAnalysis } from "@/lib/types";

interface EditableGroupProps {
  title: string;
  values: string[];
  onChange: (v: string[]) => void;
}

function EditableGroup({ title, values, onChange }: EditableGroupProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<number, string>>({});

  const setAt = (i: number, v: string) => {
    const next = values.slice();
    next[i] = v;
    onChange(next);
  };
  const add = () => onChange([...values, "New item"]);
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  if (!values.length) return null;

  return (
    <div className="rounded-xl border border-line bg-panel/40 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-mist">{title}</h3>
        <button
          onClick={() => setEditing(!editing)}
          className="inline-flex items-center gap-1 text-[11px] text-faint transition-colors hover:text-ink"
        >
          {editing ? <Check className="size-3" /> : <Pencil className="size-3" />}
          {editing ? "DONE" : "EDIT"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((v, i) =>
          editing ? (
            <span key={i} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-abyss px-2 py-1">
              <input
                value={draft[i] ?? v}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, [i]: e.target.value }));
                  setAt(i, e.target.value);
                }}
                className="w-32 bg-transparent text-xs text-ink focus:outline-none"
                aria-label={`Edit ${title} item`}
              />
              <button onClick={() => remove(i)} className="text-faint hover:text-risk" aria-label="Remove">
                ×
              </button>
            </span>
          ) : (
            <Tag key={i} color="#7cc3e833">{v}</Tag>
          )
        )}
        {editing && (
          <button
            onClick={add}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-line px-2 text-[11px] text-faint hover:text-ink"
          >
            <Plus className="size-3" /> ADD
          </button>
        )}
      </div>
    </div>
  );
}

export function ProfileConfirmation() {
  const router = useRouter();
  const session = useSession((s) => s.session);
  const commitAnalysis = useSession((s) => s.commitAnalysis);
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(() =>
    session ? structuredClone(session.analysis) : null
  );

  if (!analysis) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-void">
        <Button onClick={() => router.push("/create")}>BUILD YOUR CURRENT SELF</Button>
      </main>
    );
  }

  const patchAnalysis = (p: Partial<ProfileAnalysis>) =>
    setAnalysis((a) => (a ? { ...a, ...(p as ProfileAnalysis) } : a));

  const generate = () => {
    if (!analysis) return;
    commitAnalysis(analysis);
    router.push("/universe");
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-void">
      <div className="radial-sky absolute inset-0" aria-hidden />
      <div className="relative z-10 mx-auto max-w-3xl px-5 pb-24 pt-28">
        <div className="flex items-center justify-between">
          <Kicker>Step 05 · Profile analysis</Kicker>
          <Tag>AI-understood · editable</Tag>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl"
        >
          THIS IS HOW WE<br />
          <span className="text-future">UNDERSTAND YOU</span>
        </motion.h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
          The simulation engine distilled your profile into these signals. Correct anything that
          feels wrong — every future branches from here.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 space-y-4"
        >
          <EditableGroup title="Technical skills" values={analysis.skills} onChange={(v) => patchAnalysis({ skills: v })} />
          <EditableGroup title="Interests" values={analysis.interests} onChange={(v) => patchAnalysis({ interests: v })} />
          <EditableGroup title="Goals" values={analysis.goals} onChange={(v) => patchAnalysis({ goals: v })} />
          <EditableGroup title="Values" values={analysis.values} onChange={(v) => patchAnalysis({ values: v })} />
          <EditableGroup title="Uncertainties" values={analysis.uncertainties} onChange={(v) => patchAnalysis({ uncertainties: v })} />
          <EditableGroup title="Possible directions" values={analysis.possibleDirections} onChange={(v) => patchAnalysis({ possibleDirections: v })} />
        </motion.div>

        <div className="mt-9 flex flex-col items-center gap-4">
          <Button size="xl" onClick={generate} disabled={!analysis}>
            GENERATE MY FUTURES <ArrowRight className="size-5" />
          </Button>
          <p className="text-[11px] text-faint">Six meaningfully different scenarios · not predictions</p>
        </div>
      </div>
    </main>
  );
}