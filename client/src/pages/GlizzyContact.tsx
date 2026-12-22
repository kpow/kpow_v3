import { Link } from "wouter";
import { SEO } from "@/components/global/SEO";
import { GlizzyShell } from "@/components/glizzy/GlizzyShell";
import { AskForm } from "@/components/glizzy/Overview";
import { CONTACT } from "@/content/glizzy-overview";
import "@/components/glizzy/overview.css";

// /glizzy/contact: questions, comments, kind words. The overview's form with its own topics.

export default function GlizzyContact() {
  return (
    <>
      <SEO />
      <GlizzyShell>
        <div className="contact-page">
          <header>
            <p className="eyebrow">{CONTACT.eyebrow}</p>
            <h1>{CONTACT.title}</h1>
            <p className="lead">{CONTACT.lead}</p>
            <p className="body" style={{ marginTop: 18 }}>
              {CONTACT.fixes}{" "}
              <Link href="/glizzy/help" className="link">
                {CONTACT.fixesGo}
              </Link>
            </p>
          </header>
          <div className="card ask">
            <AskForm topics={CONTACT.about} />
          </div>
        </div>
      </GlizzyShell>
    </>
  );
}
