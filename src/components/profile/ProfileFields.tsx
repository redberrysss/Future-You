"use client";

import React, { useState } from "react";
import { X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function TagInput({
  values,
  onChange,
  placeholder,
  suggestions,
  accent = "#7cc3e8",
  max = 18,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
  suggestions?: string[];
  accent?: string;
  max?: number;
}) {
  const [draft, setDraft] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const add = (raw: string) => {
    const v = raw.trim().replace(/\s+/g, " ");
    if (!v || values.length >= max || values.some((x) => x.toLowerCase() === v.toLowerCase())) return;
    onChange([...values, v]);
    setDraft("");
  };

  const remove = (idx: number) => onChange(values.filter((_, i) => i !== idx));

  const filtered = (suggestions ?? []).filter(
    (s) => !values.some((x) => x.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="w-full">
      <div
        className="flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-lg border border-line bg-abyss/60 px-2.5 py-2 focus-within:border-future/50"
        role="group"
      >
        {values.map((v, i) => (
          <span
            key={v + i}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] text-ink"
            style={{ backgroundColor: `${accent}18`, boxShadow: `inset 0 0 0 1px ${accent}33` }}
          >
            {v}
            <button
              onClick={() => remove(i)}
              className="rounded-sm text-faint transition-colors hover:text-risk"
              aria-label={`Remove ${v}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && values.length) {
              onChange(values.slice(0, -1));
            } else if (e.key === "Escape") {
              setShowSuggestions(false);
            }
          }}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onFocus={() => setShowSuggestions(true)}
          placeholder={values.length ? "" : placeholder}
          className="min-w-28 flex-1 bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none"
          aria-label={placeholder}
        />
      </div>
      <div className="relative">
        {showSuggestions && filtered.length > 0 && (
          <div className="absolute left-0 right-0 z-20 mt-1.5 rounded-lg border border-line bg-raised/95 p-2 shadow-2xl backdrop-blur-md">
            <p className="px-1 pb-1 text-[10px] uppercase tracking-[0.2em] text-faint">Suggestions — press to add</p>
            <div className="flex flex-wrap gap-1.5">
              {filtered.slice(0, 12).map((s) => (
                <button
                  key={s}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    add(s);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[12px] text-mist transition-colors hover:border-future/50 hover:text-ink"
                >
                  <Plus className="size-3" /> {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 flex items-baseline gap-2">
        <span className="text-[13px] font-medium text-ink-dim">{label}</span>
        {hint && <span className="text-[11px] text-faint">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-lg border border-line bg-abyss/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-faint transition-colors focus:border-future/50 focus:outline-none";

export const textareaClass =
  "w-full rounded-lg border border-line bg-abyss/60 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-faint transition-colors focus:border-future/50 focus:outline-none";