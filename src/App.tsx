import { useCallback, useEffect, useRef, useState } from "react";
import { animate } from "motion";
import { Intro } from "./components/Intro";
import { GlyphField } from "./components/GlyphField";
import { ProjectPlate } from "./components/ProjectPlate";
import { EMAIL, LINKS, PROJECTS, TOOLS } from "./content";

type Phase = "intro" | "leaving" | "main";

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function App() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("intro");
  const entered = useRef(false);
  const siteRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const started = phase !== "intro";

  const enter = useCallback(() => {
    if (entered.current) return;
    entered.current = true;
    setPhase("leaving");
    window.setTimeout(() => setPhase("main"), reduced ? 260 : 700);
  }, [reduced]);

  // One orchestrated entrance when the intro opens up.
  useEffect(() => {
    if (!started) return;
    const root = siteRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-enter]"));
    if (reduced) {
      els.forEach((el) =>
        animate(el, { opacity: [0, 1] }, { duration: 0.22, delay: 0 }),
      );
      return;
    }
    els.forEach((el, i) =>
      animate(
        el,
        { opacity: [0, 1], y: [22, 0] },
        { type: "spring", bounce: 0, duration: 0.62, delay: 0.06 + i * 0.055 },
      ),
    );
  }, [started, reduced]);

  useEffect(() => {
    if (phase === "main") mainRef.current?.focus({ preventScroll: true });
  }, [phase]);

  return (
    <>
      {phase !== "main" && (
        <Intro leaving={phase === "leaving"} reduced={reduced} onEnter={enter} />
      )}

      <div
        ref={siteRef}
        className="site"
        data-started={started ? "true" : "false"}
        inert={!started}
      >
        <header className="site-header">
          <a className="brand" href="#top" aria-label="Genesis, back to top">
            GENESIS
          </a>
          <nav className="nav" aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#toolchain">Toolchain</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <main ref={mainRef} id="top" tabIndex={-1}>
          <section className="hero" aria-labelledby="hero-title">
            <GlyphField reduced={reduced} />
            <div className="hero__inner">
              <div className="hero__copy">
                <p className="hero__lede" data-enter>
                  <span className="marker" aria-hidden="true" />
                  Genesis, developer under the Quadton name
                </p>
                <h1 id="hero-title" className="hero__title" data-enter>
                  I build desktop tools that respect the people using them.
                  <span className="cursor" aria-hidden="true" />
                </h1>
                <p className="hero__body" data-enter>
                  Rust, TypeScript, Python and applied AI. Task managers, game
                  libraries, AI assistants: real apps that sit on your desktop
                  and do their job.
                </p>
              </div>

              <aside className="hero__terminal" aria-hidden="true" data-enter>
                <pre className="terminal">
                  <span className="t-dim">~ $ </span>whoami{"\n"}
                  <span className="t-mist">genesis</span>
                  {"\n"}
                  <span className="t-dim">~ $ </span>ls ~/quadton{"\n"}
                  <span className="t-yellow">doctor</span>{"  "}
                  <span className="t-blue">nexora</span>
                  {"  "}
                  <span className="t-green">nova</span>
                  {"\n"}
                  <span className="t-dim">~ $ </span>
                  <span className="cursor" />
                </pre>
              </aside>
            </div>
          </section>

          <section className="work" id="work" aria-labelledby="work-title">
            <div className="wrap">
              <header className="section-head" data-enter>
                <h2 id="work-title">What I&apos;ve built</h2>
                <p>
                  Three desktop projects, built end to end: the core, the
                  interface, the cloud side and the releases.
                </p>
              </header>
              <div className="plates">
                {PROJECTS.map((project, i) => (
                  <ProjectPlate key={project.id} project={project} index={i} />
                ))}
              </div>
            </div>
          </section>

          <section
            className="toolchain band-mint"
            id="toolchain"
            aria-labelledby="toolchain-title"
          >
            <div className="wrap">
              <header className="section-head" data-enter>
                <h2 id="toolchain-title">What I build with</h2>
                <p>Tools I use to ship, and where they show up in my work.</p>
              </header>
              <ul className="tools">
                {TOOLS.map((tool) => (
                  <li className="tool-row" key={tool.name} data-enter>
                    <span className="tool-row__name">{tool.name}</span>
                    <span className="tool-row__note">{tool.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="contact" id="contact" aria-labelledby="contact-title">
            <div className="wrap">
              <header className="section-head" data-enter>
                <h2 id="contact-title">Find the work</h2>
                <p>
                  Public projects, releases and the Quadton organization live on
                  GitHub.
                </p>
              </header>
              <div className="contact__actions" data-enter>
                <a
                  className="btn btn--pink"
                  href={LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub: genesis26s
                </a>
                <a
                  className="btn btn--ghost"
                  href={LINKS.org}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Quadton org
                </a>
              </div>
              <p className="contact__email" data-enter>
                <span className="contact__label">email</span>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <span className="contact__note">
                  placeholder, Genesis fills this in at src/content.ts
                </span>
              </p>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="wrap site-footer__inner">
            <span className="site-footer__name">Genesis</span>
            <span>2027</span>
          </div>
        </footer>
      </div>
    </>
  );
}
