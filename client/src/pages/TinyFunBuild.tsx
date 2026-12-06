import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/global/SEO";
import { TinyFunShell } from "@/components/tinyfun/TinyFunShell";
import { Eyebrow } from "@/components/vizbot/bits";
import { mountGuide } from "@/components/tinyfun/m1-guide";
import { useAuth } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";
import "@/components/tinyfun/m1-guide.css";

// kpow.xyz/tinyfun/build: the M1 module-carrier build guide and per-unit
// progress. Everyone can follow along; only the approved admin can tick steps,
// enter meter readings and write notes (server/routes/build-progress-routes.ts).

export default function TinyFunBuild() {
  const { user, isLoading } = useAuth();
  const canEdit = !!user?.approved;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoading || !ref.current) return;
    return mountGuide(ref.current, {
      canEdit,
      onAuthLost: () => queryClient.invalidateQueries({ queryKey: ["/api/user"] }),
    });
  }, [canEdit, isLoading]);

  return (
    <>
      <SEO />
      <TinyFunShell>
        <section className="border-b border-gray-200 pb-6 md:pb-8">
          <Eyebrow>build · tinyfun M1</Eyebrow>
          <h1 className="mb-3.5 font-slackey text-[34px] font-normal leading-[1.08] md:text-[46px]">Building the M1.</h1>
          <p className="max-w-[60ch] text-base leading-relaxed text-gray-700 md:text-[17px]">
            The bench traveller for the M1 module carrier, the first tinyfun PCB: every step, every meter reading, and
            how far each unit has got. The drawing fills in as parts go on.
          </p>
          {!isLoading && (
            <p className="mt-3 text-sm text-gray-500">
              {canEdit ? (
                "You're logged in: ticks, readings and notes save as you go."
              ) : (
                <>
                  View only.{" "}
                  <Link href="/auth" className="underline">
                    Log in
                  </Link>{" "}
                  to edit.
                </>
              )}
            </p>
          )}
        </section>
        <div ref={ref} className="m1g mt-2" />
      </TinyFunShell>
    </>
  );
}
