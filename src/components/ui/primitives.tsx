"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Tag({ children, color, className }: { children: React.ReactNode; color?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-mist",
        className
      )}
    >
      {color && (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      )}
      {children}
    </span>
  );
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[11px] font-semibold uppercase tracking-[0.28em] text-mist", className)}>
      {children}
    </p>
  );
}

/** A restrained 0-100 simulation-dimension bar. */
export function Meter({
  value,
  color,
  label,
  limit = 100,
  className,
  size = "md",
}: {
  value: number;
  color?: string;
  label?: string;
  limit?: number;
  className?: string;
  size?: "sm" | "md";
}) {
  const v = Math.max(0, Math.min(limit, value));
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {label && <span className="w-32 shrink-0 text-xs text-mist">{label}</span>}
      <div className={cn("flex flex-1 items-center gap-1", size === "sm" ? "h-1.5" : "h-2.5")} aria-hidden>
        {Array.from({ length: 10 }).map((_, i) => {
          const thresh = ((i + 1) / 10) * limit;
          const on = v >= thresh;
          return (
            <span
              key={i}
              className="h-full w-full rounded-[2px] transition-colors"
              style={{
                backgroundColor: on ? color ?? "#7cc3e8" : "rgba(236,242,255,0.07)",
                boxShadow: on ? `0 0 8px ${(color ?? "#7cc3e8")}55` : "none",
              }}
            />
          );
        })}
      </div>
      <span className="tnum w-9 text-right text-xs text-ink-dim">{v}</span>
    </div>
  );
}

export function Panel({ children, className, glow }: { children: React.ReactNode; className?: string; glow?: string }) {
  return (
    <div
      className={cn("relative rounded-xl border border-line bg-panel/80 backdrop-blur-sm", className)}
      style={glow ? { boxShadow: `0 0 40px -18px ${glow}` } : undefined}
    >
      {children}
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-future", className)}
      role="status"
      aria-label="Loading"
    />
  );
}