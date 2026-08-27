import { Suspense } from "react";
import { SignatureScene } from "@/components/signature/SignatureScene";

export default function SignaturePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#02030a]" />}>
      <SignatureScene />
    </Suspense>
  );
}