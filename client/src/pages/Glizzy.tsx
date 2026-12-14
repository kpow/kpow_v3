import { SEO } from "@/components/global/SEO";
import { GlizzyShell } from "@/components/glizzy/GlizzyShell";

// Glizzy overview. Design: docs/comps/glizzy-section/.

export default function Glizzy() {
  return (
    <>
      <SEO />
      <GlizzyShell>
        <p className="lead">overview</p>
      </GlizzyShell>
    </>
  );
}
