"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, Rocket, PenLine, Tags, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, TagInput, inputClass } from "@/components/profile/ProfileFields";
import { useSession } from "@/lib/store";
import { blankProfile, DEMO_PROFILE } from "@/lib/types";
import type { Profile } from "@/lib/types";

const SKILL_SUGGESTIONS = [
  "Python", "TypeScript", "React", "AI / LLMs", "Machine learning", "Data analysis",
  "Product design", "Writing", "Web development", "Cloud", "UI design", "No-code",
  "Public speaking", "Sales", "Photography", "Finance", "Teaching", "3D / Design",
];

const INTEREST_SUGGESTIONS = [
  "AI", "Technology", "Startups", "Building products", "Creative projects", "Research",
  "Writing", "Teaching", "Finance", "Design", "Travel", "Games", "Health", "Community",
];

const GOAL_SUGGESTIONS = [
  "Financial independence", "Build a company", "Career growth", "Deep expertise",
  "Make something used daily", "Location freedom", "Teach and share", "Security",
];

const VALUE_SUGGESTIONS = [
  "Autonomy", "Curiosity", "Honesty", "Family", "Adventure", "Stability", "Impact",
  "Health", "Learning", "Creativity", "Independence", "Connection",
];

const LEARN_SUGGESTIONS = [
  "Machine learning", "Product design", "Founding basics", "Public writing",
  "Advanced coding", "Design", "Markets", "Systems thinking",
];

interface StepProps {
  profile: Profile;
  set: (patch: Partial<Profile>) => void;
}

function StepIntro({ profile, set }: StepProps) {
  return (
    <div className="w-full">
      <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
        BUILD YOUR CURRENT SELF
      </h2>
      {profile.name && (
        <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-future">seed: {profile.name}</p>
      )}
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">
        Before we can explore where you could go, tell us where you are now. This is the seed
        of every future we simulate — so take your time. There are no right answers, only a
        more detailed you.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {[
          ["01", "Tell your story", "One honest paragraph about where you are."],
          ["02", "Map the signals", "Skills, interests, goals, values."],
          ["03", "Name the uncertainty", "The question you keep circling."],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-xl border border-line bg-panel/50 p-4">
            <span className="tnum text-[11px] text-faint">{n}</span>
            <p className="mt-2 text-sm font-medium text-ink">{t}</p>
            <p className="mt-1 text-xs leading-relaxed text-mist">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between">
        <p className="text-[11px] text-faint">Starts with a story — not a form.</p>
        <div className="flex gap-3">
          <Button variant="glass" size="sm" onClick={() => set({ ...DEMO_PROFILE })}>
            <Sparkles className="size-3.5" /> USE ALEX'S DEMO
          </Button>
        </div>
      </div>
    </div>
  );
}

function StepIdentity({ profile, set }: StepProps) {
  return (
    <div className="w-full">
      <StepHeading n="01" title="Who are you, today?" sub="The basics that anchor every simulation." />
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input
            className={inputClass}
            value={profile.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Your name"
            autoFocus
          />
        </Field>
        <Field label="Age">
          <input
            type="number"
            min={14}
            max={90}
            className={inputClass}
            value={profile.age || ""}
            onChange={(e) => set({ age: Number(e.target.value) || 0 })}
            placeholder="e.g. 24"
            aria-label="Age"
          />
        </Field>
        <Field label="Location" className="sm:col-span-2">
          <input
            className={inputClass}
            value={profile.location}
            onChange={(e) => set({ location: e.target.value })}
            placeholder="City / country — where does this version of you live?"
          />
        </Field>
      </div>
    </div>
  );
}

function StepStory({ profile, set }: StepProps) {
  return (
    <div className="w-full">
      <StepHeading
        n="02"
        title="TELL US YOUR STORY"
        sub="Write naturally. The simulation weaves this into every future."
      />
      <div className="mt-6">
        <Field label="Your story" hint="the most important field — there's no length requirement">
          <textarea
            className="min-h-[260px] w-full resize-y rounded-xl border border-line bg-abyss/60 px-5 py-4 text-[15px] leading-relaxed text-ink placeholder:text-faint transition-colors focus:border-future/50 focus:outline-none"
            value={profile.story}
            onChange={(e) => set({ story: e.target.value })}
            placeholder={`I am currently...\n\nFor example: "I am 23 and studying computer science. I love AI and building websites. I want to become financially independent and eventually build my own company, but I'm not sure whether I should work first or start building immediately."`}
            autoFocus
          />
        </Field>
        <div className="mt-3 flex items-center gap-2 text-[11px] text-faint">
          <PenLine className="size-3.5" />
          Include what you do, what you love, and what you're unsure about.
        </div>
      </div>
    </div>
  );
}

function StepSignals({ profile, set }: StepProps) {
  return (
    <div className="w-full">
      <StepHeading
        n="03"
        title="Map the signals"
        sub="What you're made of — tagged for the simulation engine."
      />
      <div className="mt-6 grid gap-6">
        <Field label="Skills" hint="what you can actually do">
          <TagInput values={profile.skills} onChange={(v) => set({ skills: v })} placeholder="Type a skill and press Enter" suggestions={SKILL_SUGGESTIONS} />
        </Field>
        <Field label="Interests" hint="what pulls your attention">
          <TagInput values={profile.interests} onChange={(v) => set({ interests: v })} placeholder="Add an interest" suggestions={INTEREST_SUGGESTIONS} accent="#e2b877" />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Goals" hint="what you're aiming at">
            <TagInput values={profile.goals} onChange={(v) => set({ goals: v })} placeholder="Add a goal" suggestions={GOAL_SUGGESTIONS} accent="#7ecf92" />
          </Field>
          <Field label="What you want to learn">
            <TagInput values={profile.learnThings} onChange={(v) => set({ learnThings: v })} placeholder="Add something to learn" suggestions={LEARN_SUGGESTIONS} accent="#a48bf2" />
          </Field>
        </div>
        <Field label="Important values" hint="what you won't trade away">
          <TagInput values={profile.values} onChange={(v) => set({ values: v })} placeholder="Add a value" suggestions={VALUE_SUGGESTIONS} accent="#d47171" />
        </Field>
      </div>
    </div>
  );
}

function StepContext({ profile, set }: StepProps) {
  return (
    <div className="w-full">
      <StepHeading
        n="04"
        title="The deeper context"
        sub="Constraints and preferences the futures must respect."
      />
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Education">
          <input className={inputClass} value={profile.education} onChange={(e) => set({ education: e.target.value })} placeholder="Degree, bootcamp, self-taught…" />
        </Field>
        <Field label="Current career / role">
          <input className={inputClass} value={profile.career} onChange={(e) => set({ career: e.target.value })} placeholder="e.g. Junior developer" />
        </Field>
        <Field label="Current projects" className="sm:col-span-2">
          <input className={inputClass} value={profile.projects.join(", ")} onChange={(e) => set({ projects: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="Side projects, work projects, anything in motion" />
        </Field>
        <Field label="Desired lifestyle">
          <input className={inputClass} value={profile.desiredLifestyle} onChange={(e) => set({ desiredLifestyle: e.target.value })} placeholder="Remote, travel, deep work, calm…" />
        </Field>
        <Field label="Financial goals">
          <input className={inputClass} value={profile.financialGoals} onChange={(e) => set({ financialGoals: e.target.value })} placeholder="What does money need to do for you?" />
        </Field>
        <Field label="Your biggest uncertainty" className="sm:col-span-2">
          <input className={inputClass} value={profile.biggestUncertainty} onChange={(e) => set({ biggestUncertainty: e.target.value })} placeholder="The question you keep coming back to" />
        </Field>
      </div>
    </div>
  );
}

function StepHeading({ n, title, sub }: { n: string; title: string; sub: string }) {
  return (
    <>
      <p className="tnum text-[11px] font-medium tracking-[0.24em] text-faint">STEP {n}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-2 text-sm text-mist">{sub}</p>
    </>
  );
}

const STEPS = [
  { id: "intro", label: "Intro", icon: Compass },
  { id: "identity", label: "Identity", icon: Rocket },
  { id: "story", label: "Story", icon: PenLine },
  { id: "signals", label: "Signals", icon: Tags },
  { id: "context", label: "Context", icon: Sparkles },
];

export function ProfileBuilder() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({ ...blankProfile });
  const [step, setStep] = useState(0);
  const analyze = useSession((s) => s.analyze);

  const patch = (p: Partial<Profile>) => setProfile((prev) => ({ ...prev, ...p }));

  const next = async () => {
    if (step === STEPS.length - 1) {
      await analyze(profile);
      router.push("/confirm");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const CurrentStep = [
    StepIntro,
    StepIdentity,
    StepStory,
    StepSignals,
    StepContext,
  ][step];

  const canNext =
    step !== 0 &&
    (step === 1 ? profile.name.trim().length > 0 && profile.age >= 14 : true);

  return (
    <main className="relative min-h-screen overflow-hidden bg-void">
      <div className="radial-sky absolute inset-0" aria-hidden />
      <div className="relative z-10 mx-auto max-w-3xl px-5 pb-24 pt-28">
        {/* progress rail */}
        <div className="mb-10 flex items-center gap-1.5">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = i === step;
            const done = i < step;
            return (
              <div key={s.id} className="flex flex-1 flex-col gap-1.5">
                <div
                  className="flex h-1 rounded-full transition-all duration-500"
                  style={{ backgroundColor: done ? "#7cc3e8" : active ? "#e4e9f4" : "rgba(236,242,255,0.08)" }}
                />
                <span
                  className={`flex items-center gap-1.5 text-[10px] uppercase tracking-widest transition-colors ${
                    active ? "text-ink" : done ? "text-mist" : "text-faint"
                  }`}
                >
                  <Icon className="size-3" /> {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.3, 1] }}
          >
            <CurrentStep profile={profile} set={patch} />
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between">
          <Button variant="ghost" onClick={back} disabled={step === 0}>
            <ArrowLeft className="size-4" /> BACK
          </Button>
          {step === STEPS.length - 1 ? (
            <Button size="lg" onClick={next} disabled={!canNext}>
              ANALYZE MY PROFILE <Sparkles className="size-4" />
            </Button>
          ) : (
            <Button size="lg" onClick={next}>
              CONTINUE <ArrowRight className="size-4" />
            </Button>
          )}
        </div>

        <p className="mt-8 text-center text-[11px] leading-relaxed text-faint">
          Everything you share is held in this browser session and used only to build your
          simulated futures.
        </p>
      </div>
    </main>
  );
}