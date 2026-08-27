import { Suspense } from "react";
import { UniversePage } from "@/components/universe/UniversePage";

export default function UniverseRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-void" />}>
      <UniversePage />
    </Suspense>
  );
}