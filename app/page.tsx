import { Suspense } from "react";
import { AuditApp } from "@/components/AuditApp";

export default function Home() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(224,184,0,0.14),transparent_60%)]"
      />
      {/* useSearchParams (for ?url=) requires a Suspense boundary in the App Router. */}
      <Suspense fallback={null}>
        <AuditApp />
      </Suspense>
    </>
  );
}
