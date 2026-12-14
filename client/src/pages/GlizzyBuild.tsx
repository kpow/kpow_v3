import { SEO } from "@/components/global/SEO";
import { GlizzyShell } from "@/components/glizzy/GlizzyShell";

// Glizzy build. Design: docs/comps/glizzy-section/.

export default function GlizzyBuild() {
  return (
    <>
      <SEO />
      <GlizzyShell>
        <p className="lead">build</p>
      </GlizzyShell>
    </>
  );
}
