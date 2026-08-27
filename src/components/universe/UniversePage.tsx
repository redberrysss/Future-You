"use client";

import { useSearchParams } from "next/navigation";
import { FutureUniverse } from "@/components/universe/FutureUniverse";
import { Nav } from "@/components/layout/Nav";

export function UniversePage() {
  const search = useSearchParams();
  const focus = search.get("focus") ?? undefined;
  return (
    <div className="min-h-screen bg-void">
      <Nav />
      <FutureUniverse initialFocus={focus} />
    </div>
  );
}