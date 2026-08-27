"use client";

import React, { startTransition, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Node {
  x: number;
  y: number;
  depth: number;
  children: Node[];
  segStart: { x: number; y: number };
  year?: number;
}

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  depth: number;
}

const MAX_DEPTH = 5;

function buildTree(seed: number): { segs: Seg[]; nodes: Node[] } {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const segs: Seg[] = [];
  const nodes: Node[] = [];

  const spawn = (x: number, y: number, angle: number, len: number, depth: number, segStart: { x: number; y: number }): Node => {
    const nx = x + Math.cos(angle) * len;
    const ny = y + Math.sin(angle) * len;
    segs.push({ x1: x, y1: y, x2: nx, y2: ny, depth });
    const node: Node = { x: nx, y: ny, depth, segStart, children: [] };
    nodes.push(node);
    if (depth < MAX_DEPTH) {
      const children = 1 + (depth >= 3 ? Math.floor(rnd() * 3) : 0);
      const spread = 0.55 - depth * 0.06;
      for (let i = 0; i < children; i++) {
        const childAngle = angle + (i === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * spread * (0.5 + rnd() * 0.5));
        const childLen = len * (0.72 + rnd() * 0.14);
        node.children.push(spawn(nx, ny, childAngle, childLen, depth + 1, { x: nx, y: ny }));
      }
    }
    return node;
  };

  spawn(0, 0, -Math.PI / 2, 150, 0, { x: 0, y: 0 });
  return { segs, nodes };
}

const YEAR_MARKS = [2027, 2029, 2031, 2034, 2036];

export function SignatureScene({ mode = "demo" }: { mode?: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const focusId = search?.get("focus") ?? undefined;
  const [phase, setPhase] = useState(0);
  const [reduced, setReduced] = useState(false);

  const { segs, nodes } = useMemo(() => buildTree(42), []);
  const maxDepth = useMemo(() => Math.max(...nodes.map((n) => n.depth)), [nodes]);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startTransition(() => setReduced(isReduced));
    if (isReduced) {
      startTransition(() => setPhase(9));
      return;
    }
    const steps = [2000, 2000, 1600, 1600, 1800, 2000, 2600, 2000];
    const timers = steps.map((ms, i) => setTimeout(() => setPhase(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const revealedDepth = Math.min(
    maxDepth,
    [0, 0, 0, 0, 0, 1, 2, 3, maxDepth][Math.min(phase, 8)]
  );

  const go = () => {
    const dest = focusId ? `/future/${focusId}` : mode === "signature" ? "/create" : "/universe";
    router.push(dest);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#02030a]">
      {/* deep space vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px 700px at 50% 42%, rgba(124,195,232,0.07), transparent 60%), radial-gradient(900px 900px at 50% 50%, rgba(0,0,0,0), transparent 70%)",
        }}
        aria-hidden
      />

      {/* THE TREE */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox="-420 -470 840 940"
          className="h-[88vh] max-w-[100vw]"
          initial={{ scale: 1, opacity: 0 }}
          animate={{
            scale: phase >= 6 ? 0.62 : 1,
            opacity: 1,
            x: phase >= 6 ? -40 : 0,
            y: phase >= 6 ? -60 : 0,
          }}
          transition={{ duration: 2.2, ease: [0.2, 0.7, 0.3, 1] }}
          aria-hidden
        >
          <g>
            {segs.map((seg, i) => {
              const reveal = phase >= 6 ? seg.depth <= maxDepth : seg.depth <= revealedDepth;
              if (!reveal) return null;
              return (
                <motion.line
                  key={i}
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke={seg.depth >= 3 ? "#7cc3e8" : seg.depth >= 4 ? "#e2b877" : "#e4e9f4"}
                  strokeWidth={Math.max(0.6, 2 - seg.depth * 0.28)}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.85 }}
                  transition={{ duration: 0.8, delay: seg.depth * 0.35, ease: "easeOut" }}
                />
              );
            })}
          </g>
          {/* year markers along the main spine */}
          {phase >= 1 &&
            [0, 1, 2, 3, 4].map((y) => {
              const spineNode = nodes.find((n) => n.depth === 0);
              if (!spineNode) return null;
              const p = spineNode;
              return (
                <motion.g
                  key={y}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: phase >= y + 1 ? 1 : 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <circle cx={p.x} cy={p.y} r={2.5} fill="#e4e9f4" opacity={0.9} />
                  <text x={p.x + 10} y={p.y - 6} fill="#98a1b7" fontSize="12" fontFamily="ui-monospace, monospace">
                    {YEAR_MARKS[y]}
                  </text>
                </motion.g>
              );
            })}
          {/* distant dots revealed on zoom-out */}
          <g opacity={phase >= 7 ? 0.5 : 0} className="transition-opacity duration-1000">
            {Array.from({ length: 90 }).map((_, i) => {
              const a = (i / 90) * Math.PI * 2;
              const r = 420 + (i % 7) * 30;
              return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r - 80} r={i % 5 === 0 ? 1.4 : 0.7} fill="#b9c0d1" />;
            })}
          </g>
        </motion.svg>
      </div>

      {/* CENTER LABEL */}
      <AnimatedText
        show={phase >= 0}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-[11px] font-semibold tracking-[0.3em] text-mist">
            A SINGLE POINT
          </span>
          <span className="font-display text-xl font-semibold tracking-[0.18em] text-ink">
            CURRENT YOU
          </span>
        </div>
      </AnimatedText>

      {/* FINALE */}
      {(phase >= 7 || reduced) && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.2, 0.7, 0.3, 1] }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-7 px-6 text-center"
        >
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="max-w-3xl font-display text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-6xl"
          >
            YOUR FUTURE IS
            <br />
            <span className="text-glow text-future">NOT ONE PATH.</span>
          </motion.h2>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }}>
            <Button size="lg" onClick={go} className="w-56">
              EXPLORE <ArrowRight className="size-4" />
            </Button>
          </motion.div>
          <p className="max-w-sm text-xs text-faint">
            Every branch is a version of you that might exist.{mode === "demo" ? " You're in the demo universe." : ""}
          </p>
        </motion.div>
      )}

      {/* skip */}
      {phase < 7 && !reduced && (
        <button
          onClick={() => setPhase(8)}
          className="absolute bottom-6 right-6 z-20 rounded-full border border-line px-4 py-1.5 text-[11px] tracking-widest text-faint transition-colors hover:text-ink"
        >
          SKIP
        </button>
      )}
    </main>
  );
}

export function AnimatedText({ children, className, show }: { children: React.ReactNode; className?: string; show?: boolean }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.8 }}
    >
      {children}
    </motion.div>
  );
}

