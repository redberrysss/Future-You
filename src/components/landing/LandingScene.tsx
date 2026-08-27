"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Play, X, Sparkles } from "lucide-react";
import { Starfield } from "@/components/fx/Starfield";
import { HumanFigure } from "@/components/fx/HumanFigure";
import { Button } from "@/components/ui/button";
import { Meter, Tag } from "@/components/ui/primitives";
import { useSession } from "@/lib/store";
import { demoSession } from "@/lib/engine";
import { DEMO_PROFILE } from "@/lib/types";
import type { Future } from "@/lib/types";

const PATH_COLORS: Record<string, string> = {
  engineer: "#7cc3e8",
  entrepreneur: "#e2b877",
  researcher: "#a48bf2",
  creator: "#7ecf92",
  stable: "#98a1b7",
  unexpected: "#d48aa8",
};

const PATH_DIRS: { key: string; name: string; probT: string }[] = [
  { key: "entrepreneur", name: "THE ENTREPRENEUR", probT: "A company you built" },
  { key: "creator", name: "THE CREATOR", probT: "Work that is yours" },
  { key: "researcher", name: "THE RESEARCHER", probT: "Depth as a career" },
  { key: "engineer", name: "THE ENGINEER", probT: "Craft that compounds" },
  { key: "unexpected", name: "THE UNEXPECTED PATH", probT: "A combination you didn't consider" },
];

interface Ray {
  key: string;
  probT: string;
  angle: number; // degrees, 0 = up
  len: number;
}

const RAYS: Ray[] = [
  { key: "entrepreneur", probT: "A company you built", angle: -62, len: 430 },
  { key: "creator", probT: "Work that is yours", angle: -28, len: 460 },
  { key: "researcher", probT: "Depth as a career", angle: 20, len: 440 },
  { key: "engineer", probT: "Craft that compounds", angle: 58, len: 420 },
  { key: "unexpected", probT: "A combination you didn't consider", angle: 92, len: 470 },
];

function polar(r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

export function LandingScene() {
  const router = useRouter();
  const loadDemo = useSession((s) => s.loadDemo);
  const session = useSession((s) => s.session);
  const [preview, setPreview] = useState<Future | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const demoFutures = useMemo(() => {
    const s = session ?? demoSession(DEMO_PROFILE);
    return s.futures;
  }, [session]);

  const futureOf = (key: string) => demoFutures.find((f) => f.archetype === key) ?? demoFutures[0];

  const launchDemo = () => {
    loadDemo();
    router.push("/signature?mode=demo");
  };

  const enterPreview = () => {
    if (!preview) return;
    if (!session) loadDemo();
    // wait for rehydrated store just-in-case; navigate in next tick
    setTimeout(() => router.push(`/future/${preview.id}`), 60);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-void">
      <Starfield density={1} seed={11} className="opacity-70" />
      <div className="radial-sky absolute inset-0" aria-hidden />

      {/* hero copy */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col items-center px-5 pt-28">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.8 }}
          className="text-[11px] font-medium uppercase tracking-[0.34em] text-mist"
        >
          A future scenario exploration platform
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease: [0.2, 0.7, 0.3, 1] }}
          className="mt-6 max-w-4xl text-center font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-6xl md:text-[74px]"
        >
          MEET THE VERSIONS
          <br />
          <span className="text-glow text-future">OF YOU</span> THAT
          <br />
          DON'T EXIST YET.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-6 max-w-xl text-center text-[15px] leading-relaxed text-mist"
        >
          Explore possible paths, decisions, opportunities and challenges — before
          you decide what comes next.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.8 }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button size="lg" onClick={() => router.push("/create")} className="w-56">
            CREATE MY FUTURE
            <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="glass" onClick={launchDemo} className="w-56">
            <Play className="size-3.5" />
            EXPLORE DEMO
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="mt-6 text-[11px] text-faint"
        >
          Simulations &amp; possibilities — not predictions.
        </motion.p>
      </div>

      {/* THE SCENE — human figure + future paths */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 1.4, ease: [0.2, 0.7, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 z-[5]"
        aria-hidden
      >
        <svg viewBox="0 0 1000 760" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          {/* receding path lines */}
          <g>
            {RAYS.map((ray) => {
              const c = PATH_COLORS[ray.key];
              const isHot = hover === ray.key;
              const start = polar(34, ray.angle);
              const end = polar(ray.len, ray.angle);
              const ctrl = polar(ray.len * 0.55, ray.angle + 26);
              return (
                <g key={ray.key} className={isHot ? "cursor-pointer" : ""}>
                  <path
                    d={`M${500 + start.x} ${340 + start.y} Q ${500 + ctrl.x} ${340 + ctrl.y} ${500 + end.x} ${340 + end.y}`}
                    stroke={c}
                    strokeWidth={isHot ? 2.2 : 1.3}
                    strokeLinecap="round"
                    opacity={isHot ? 0.95 : 0.28}
                    fill="none"
                    className="path-dash"
                    style={{ filter: isHot ? `drop-shadow(0 0 6px ${c})` : "none", transition: "opacity .3s, stroke-width .3s" }}
                  />
                </g>
              );
            })}
          </g>
          {/* figure centered */}
          <g style={{ filter: "drop-shadow(0 0 30px rgba(228,233,244,0.10))" }}>
            <HumanFigure size={250} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" animate />
          </g>
        </svg>
      </motion.div>

      {/* hover labels for future paths */}
      <div className="pointer-events-none absolute inset-0 z-[8] hidden lg:block" aria-hidden>
        {RAYS.map((ray) => {
          const future = futureOf(ray.key);
          const c = PATH_COLORS[ray.key];
          const p = polar(ray.len * 0.72, ray.angle + 6);
          return (
            <button
              key={ray.key}
              onClick={() => setPreview(future)}
              onMouseEnter={() => setHover(ray.key)}
              onMouseLeave={() => setHover(null)}
              className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: `${50 + p.x / 10}%`, top: `${40 + p.y / 10}%` }}
              aria-label={`Preview ${ray.key}`}
            >
              <span
                className="text-[10px] font-semibold tracking-[0.24em] transition-all duration-300"
                style={{ color: c, opacity: hover === ray.key ? 1 : 0.45 }}
              >
                {PATH_DIRS.find((p) => p.key === ray.key)?.name}
              </span>
              {hover === ray.key && (
                <motion.span
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1 max-w-[150px] text-center text-[11px] text-mist"
                >
                  {future.role} · {future.eraYear}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      {/* future preview panel */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.3, 1] }}
            className="fixed inset-x-4 bottom-6 z-40 mx-auto max-w-lg sm:inset-x-auto sm:right-8 sm:bottom-8"
            role="dialog"
            aria-label="Future preview"
          >
            <div
              className="relative overflow-hidden rounded-2xl border border-line bg-panel/90 p-6 backdrop-blur-xl"
              style={{ boxShadow: `0 0 60px -20px ${preview.color}`, borderColor: `${preview.color}44` }}
            >
              <button
                onClick={() => setPreview(null)}
                className="absolute right-4 top-4 rounded-md p-1 text-faint transition-colors hover:text-ink"
                aria-label="Close preview"
              >
                <X className="size-4" />
              </button>
              <div className="flex items-center gap-2">
                <Tag color={preview.color}>
                  {preview.whatIf ? "SIMULATED SCENARIO" : "POSSIBLE FUTURE"}
                </Tag>
                <Tag>{preview.eraYear}</Tag>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{preview.title}</h3>
              <p className="mt-1 text-sm text-mist">
                {preview.role} — {preview.eraYear} · {preview.location}
              </p>
              <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-ink-dim">{preview.narrative}</p>
              <div className="mt-4 space-y-1.5">
                <Meter value={preview.indicators.risk} color="#d47171" label="Risk" size="sm" />
                <Meter value={preview.indicators.freedom} color={preview.color} label="Freedom" size="sm" />
              </div>
              <div className="mt-5 flex items-center gap-3">
                <Button className="flex-1" onClick={enterPreview}>
                  ENTER THIS PATH <ArrowRight className="size-4" />
                </Button>
                <Button variant="glass" onClick={() => { setPreview(null); launchDemo(); }}>
                  <Sparkles className="size-4" /> FULL UNIVERSE
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 text-[10px] tracking-[0.3em] text-faint">
        HOVER A PATH · CLICK TO PREVIEW
      </p>
    </main>
  );
}