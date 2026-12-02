import { Suspense } from "react";
import { AuditApp } from "@/components/AuditApp";

export default function Home() {
  return (
    <>
      {/* Animated background: moving grid + drifting green light, faded out towards the edges. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 animate-grid-pan [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_30%,transparent_75%)]" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand/[0.13] blur-[120px]" />
        <div className="absolute -left-32 top-24 h-80 w-80 animate-drift rounded-full bg-brand/[0.10] blur-[100px]" />
        <div className="absolute -right-24 top-72 h-96 w-96 animate-drift-slow rounded-full bg-brand-dark/[0.12] blur-[110px]" />
      </div>
      {/* useSearchParams (for ?url=) requires a Suspense boundary in the App Router. */}
      <Suspense fallback={null}>
        <AuditApp />
      </Suspense>
    </>
  );
}
