import { Suspense } from "react";
import { Nav } from "@/components/layout/Nav";
import { BridgeBuilder } from "@/components/plan/BridgeBuilder";

export default function PlanRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-void" />}>
      <Nav />
      <BridgeBuilder />
    </Suspense>
  );
}