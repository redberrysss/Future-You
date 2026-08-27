"use client";

import React from "react";

export function Section({
  id,
  num,
  title,
  subtitle,
  children,
}: {
  id: string;
  num: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 py-14 first:pt-10 sm:py-16">
      <div className="mb-7 flex items-baseline gap-3">
        <span className="tnum text-[11px] font-semibold tracking-[0.2em] text-future">{num}</span>
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-[13px] text-mist">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}