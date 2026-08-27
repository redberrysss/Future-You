"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Star {
  x: number;
  y: number;
  r: number;
  depth: number;
  tw: number;
  phase: number;
}

/**
 * Deterministic, affordable particle/starfield backdrop. Static seed so it's
 * identical on every visit; depth layers give subtle parallax on pointer move.
 * Respects prefers-reduced-motion (renders a static field).
 */
export function Starfield({ className, density = 1, seed = 7 }: { className?: string; density?: number; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useRef(false);
  const dims = useRef({ w: 0, h: 0 });

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let stars: Star[] = [];
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const build = () => {
      const w = (dims.current.w = window.innerWidth);
      const h = (dims.current.h = window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(240, Math.floor((w * h) / 9000));
      stars = seededStars(count * density, seed);
    };

    const onMove = (e: MouseEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    const onResize = () => build();

    const draw = (t: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.02;
      mouse.y += (mouse.ty - mouse.y) * 0.02;
      const { w, h } = dims.current;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const px = s.x + (mouse.x - w / 2) * s.depth * 0.01;
        const py = s.y + (mouse.y - h / 2) * s.depth * 0.01;
        const alpha = reduced.current
          ? 0.5
          : 0.32 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.tw + s.phase));
        const col = s.depth > 0.8 ? `rgba(160,196,232,${alpha})` : `rgba(216,226,245,${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        if (s.depth > 0.85) {
          ctx.beginPath();
          ctx.arc(px, py, s.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(124,195,232,${alpha * 0.14})`;
          ctx.fill();
        }
      }
      if (!reduced.current) raf = requestAnimationFrame(draw);
    };

    build();
    if (reduced.current) {
      draw(0);
    } else {
      raf = requestAnimationFrame(draw);
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, [density, seed]);

  return (
    <canvas
      ref={ref}
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden
    />
  );
}

function seededStars(count: number, seed: number): Star[] {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: Star[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: rnd() * (window.innerWidth + 200) - 100,
      y: rnd() * (window.innerHeight + 200) - 100,
      r: 0.4 + rnd() * (i % 7 === 0 ? 1.6 : 0.9),
      depth: 0.35 + rnd() * 0.65,
      tw: 1 + rnd() * 3,
      phase: rnd() * Math.PI * 2,
    });
  }
  return out;
}

export { seededStars };