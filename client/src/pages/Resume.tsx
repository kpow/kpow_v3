import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { SEO } from "@/components/global/SEO";
import { ContactDialog } from "@/components/ContactDialog";
import { RESUME, type Job, type Block } from "@/content/resume";
import "@/components/resume/resume.css";

// The old VisualCV layout, rebuilt: sidebar on the left, experience on the right.
// The same page prints to the PDF (scripts/resume-pdf.mjs); `.r-web` bits stay off paper.

/** Private PDF only: the phone comes in on the URL, never from the bundle. */
function phoneFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search).get("phone");
  return p && /^[\d .()+-]{7,20}$/.test(p) ? p : null;
}

function BlockView({ b }: { b: Block }) {
  return (
    <div className="r-block">
      {b.head && <h5>{b.head}</h5>}
      {b.lede && <p className="r-lede">{b.lede}</p>}
      {b.paragraphs?.map((p) => <p key={p}>{p}</p>)}
      {b.bullets && (
        <ul>
          {b.bullets.map((x) => (
            <li key={x.text}>
              {x.text}
              {x.sub && (
                <ul>
                  {x.sub.map((s) => <li key={s}>{s}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function JobView({ job }: { job: Job }) {
  return (
    <article className="r-job">
      {job.roles.map((role, i) => (
        <div key={role.title} className="r-role">
          <div className="r-jobhead">
            {i === 0 ? <h3>{job.company}</h3> : <span />}
            <span className="r-dates">{role.dates}</span>
          </div>
          <h4>{role.title}</h4>
          {i === 0 && job.about && <p className="r-about">{job.about}</p>}
          {role.blocks.map((b, j) => <BlockView key={j} b={b} />)}
        </div>
      ))}
    </article>
  );
}

export default function Resume() {
  const [open, setOpen] = useState(false);
  const phone = phoneFromUrl();

  return (
    <>
      <SEO />
      <Helmet>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet" />
      </Helmet>

      <div className="resume">
        <div className="r-actions r-web">
          <a className="r-btn" href={RESUME.pdf} download>Download PDF</a>
          <ContactDialog />
        </div>

        <div className="r-grid">
          <aside className="r-side">
            <img className="r-photo" src={RESUME.photo} alt="Kevin Power" />
            <h1>{RESUME.name}</h1>
            <hr />
            <h2>{RESUME.headline}</h2>
            <p className="r-contact">
              {RESUME.location}
              {phone && <><br />{phone}</>}
              <br />
              <a href={`mailto:${RESUME.email}`}>{RESUME.email}</a>
              <br />
              <a href={`https://${RESUME.site}`}>{RESUME.site}</a>
            </p>
            <hr />

            <h3>Key Skills</h3>
            <ul className="r-skills">
              {RESUME.keySkills.map((s) => <li key={s}>{s}</li>)}
            </ul>

            <h3>Technical Skills</h3>
            <ul className="r-tech">
              {RESUME.techSkills.map((s) => (
                <li key={s.label}><b>{s.label}</b>: {s.text}</li>
              ))}
            </ul>

            <h3>Other Interests</h3>
            <p className="r-interests">{RESUME.interests}</p>
          </aside>

          <div className="r-main">
            <section>
              <h2>Summary</h2>
              {RESUME.summary.map((p) => <p key={p}>{p}</p>)}
            </section>

            <img className="r-work r-web" src="/kpow_about.jpg" alt="Kevin at a table working with two teammates" />

            <section>
              <h2>Work Experience</h2>
              {RESUME.jobs.map((j) => <JobView key={j.company} job={j} />)}
              <div className="r-block">
                <h5>Earlier</h5>
                <p>{RESUME.earlier}</p>
              </div>
            </section>

            <section className="r-projects">
              <h2>Projects</h2>
              <p className="r-about">{RESUME.projectsNote}</p>
              {RESUME.projects.map((p) => (
                <div key={p.name} className="r-project">
                  <h5>{p.href ? <a href={p.href}>{p.name}</a> : p.name}</h5>
                  <p>{p.text}</p>
                </div>
              ))}
            </section>

            <section className="r-conf-short">
              <h2>Conferences</h2>
              <p>{RESUME.conferencesShort}</p>
            </section>

            <div className="r-web r-more">
              <button className="r-btn r-btn-ghost" onClick={() => setOpen(!open)} aria-expanded={open}>
                {open ? "Hide older jobs" : "Older jobs and every conference"}
              </button>
              {open && (
                <>
                  <section>
                    <h2>Earlier Work</h2>
                    {RESUME.earlierJobs.map((j) => <JobView key={j.company} job={j} />)}
                  </section>
                  <section>
                    <h2>All the Conferences</h2>
                    {RESUME.conferences.map(([name, where]) => (
                      <p key={name} className="r-conf"><b>{name}</b> - {where}</p>
                    ))}
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
