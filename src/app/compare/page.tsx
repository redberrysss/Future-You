import { Suspense } from "react";
import { Nav } from "@/components/layout/Nav";
import { ComparePanel } from "@/components/compare/ComparePanel";

export default function CompareRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-void" />}>
      <Nav />
      <ComparePanel />
    </Suspense>
  );
}