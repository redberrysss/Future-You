import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function clamp(v: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatYear(y: number) {
  return String(y);
}

export function todayYear() {
  return new Date().getFullYear();
}

export function decadeYear(currentAge: number, age: number) {
  return todayYear() + (age - currentAge);
}

export function pick<T>(arr: T[], i: number): T {
  return arr[Math.abs(i) % arr.length];
}

export function seededHash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededPick<T>(arr: T[], seed: string): T {
  if (arr.length === 0) throw new Error("cannot pick from empty array");
  return arr[seededHash(seed) % arr.length];
}

export function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}