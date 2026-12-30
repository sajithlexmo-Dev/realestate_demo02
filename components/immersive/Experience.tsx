"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createScene, type SceneHandle } from "./scene";
import "./immersive.css";

const CHAPTERS = [
  { t: 0.02, label: "Arrival", note: "Stillwater House — Lake Bled" },
  { t: 0.21, label: "Services", note: "Written in the pool" },
  { t: 0.345, label: "The house", note: "Engraved in stone" },
  { t: 0.53, label: "Listings", note: "Etched in glass" },
  { t: 0.63, label: "Process", note: "Inlaid in the oak floor" },
  { t: 0.775, label: "Voices", note: "Framed on the wall" },
  { t: 0.83, label: "Contact", note: "On the desk screen" },
  { t: 0.97, label: "Dusk", note: "Aurelia Estates" },
];

function TextVersion({ id }: { id?: string }) {
  const [sent, setSent] = useState(false);
  return (
    <article className="text-version" id={id}>
      <p className="tv-brand">Aurelia Estates</p>
      <h1>Stillwater House, Lake Bled</h1>
      <p>
        Aurelia is a private estate practice founded in 1998. We sell sixteen homes a year — lakeside,
        hillside and forest houses, restored by hand and handed over quietly. No portals, no auctions,
        no shouting.
      </p>
      <h2>Services</h2>
      <ul>
        <li><strong>Acquisition</strong> — off-market searches held to sixteen mandates a year.</li>
        <li><strong>Architecture</strong> — in-house architects for restoration and new lake houses.</li>
        <li><strong>Interiors</strong> — joinery, stone and light finished by named craftspeople.</li>
        <li><strong>Stewardship</strong> — year-round care of house, grounds and water after the sale.</li>
      </ul>
      <h2>This season</h2>
      <ul>
        <li>Stillwater House — Lake Bled — €4,850,000 · 6 beds · private shore · pool pavilion</li>
        <li>Allegra Villa — Tuscany — €3,900,000 · 5 beds · vineyard · restored stone</li>
        <li>The Boathouse — Comporta — €2,750,000 · 4 beds · dune track · tidal pool</li>
      </ul>
      <p>Viewings are by private appointment only, Thursday to Sunday.</p>
      <h2>How we work</h2>
      <ol>
        <li>Walk the land — we walk every site in every season before we list it.</li>
        <li>Shape the brief — one couple, one architect, one written promise on price and date.</li>
        <li>Build, restore, refine — weekly photographs, never a surprise invoice.</li>
        <li>Receive the keys — including the house book: every tradesperson&apos;s number, every valve, every tree.</li>
      </ol>
      <h2>Results</h2>
      <p>214 homes placed since 1998 · 94% of sales agreed within 60 days · €612M in completed sales · 3 offices: Lake Bled, Florence, Comporta.</p>
      <h2>Kind words</h2>
      <blockquote>“They found us a house we had not yet imagined living in.” — M. Kovac, Stillwater House (sold 2025)</blockquote>
      <blockquote>“Every number honest. Every promise kept, to the week.” — The Allegra family (settled 2024)</blockquote>
      <h2>Contact</h2>
      <p>
        Lake Bled Office, Cesta svobode 12, 4260 Bled · stay@aurelia.estate · +386 4 555 0140
      </p>
      {sent ? (
        <p role="status">Thank you — we reply within one working day.</p>
      ) : (
        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          aria-label="Request a private viewing"
        >
          <label>Name <input name="name" required autoComplete="name" /></label>
          <label>Email <input name="email" type="email" required autoComplete="email" /></label>
          <label>Which home?{" "}
            <select name="home" defaultValue="Stillwater House">
              <option>Stillwater House</option><option>Allegra Villa</option><option>The Boathouse</option><option>Something not yet listed</option>
            </select>
          </label>
          <label>Message <textarea name="message" rows={4} /></label>
          <button type="submit">Request a private viewing</button>
        </form>
      )}
      <footer>
        <p>© 2026 Aurelia Estates d.d. · Lake Bled Office, Cesta svobode 12 · Privacy · Terms · Licence SI-1998-0417</p>
      </footer>
    </article>
  );
}

export default function Experience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [progress, setProgress] = useState(0);
  const [loadP, setLoadP] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduced] = useState(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [showText, setShowText] = useState(false);
  const [chapter, setChapter] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const jumpTo = useCallback((t: number) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: max * t, behavior: reduced ? "auto" : "smooth" });
  }, [reduced]);

  useEffect(() => {
    if (reduced) { setFailed(true); setReady(true); return; }
    let raf = 0; let disposed = false;
    const smooth = { t: 0 };
    (async () => {
      try {
        const handle = await createScene(canvasRef.current!, (p) => { if (!disposed) setLoadP(p); });
        if (disposed) { handle.dispose(); return; }
        handleRef.current = handle;
        setReady(true);
        let last = performance.now();
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          const dt = Math.min(0.05, (now - last) / 1000); last = now;
          const max = document.documentElement.scrollHeight - innerHeight;
          const target = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
          smooth.t += (target - smooth.t) * Math.min(1, dt * 3.2);
          const p = pointer.current;
          p.x += (p.tx - p.x) * Math.min(1, dt * 3); p.y += (p.ty - p.y) * Math.min(1, dt * 3);
          handle.update(smooth.t, p.x, p.y, dt);
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        console.warn("3D experience unavailable — showing text version", e);
        if (!disposed) { setFailed(true); setReady(true); }
      }
    })();
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const t = max > 0 ? scrollY / max : 0;
      setProgress(t);
      let idx = 0; CHAPTERS.forEach((c, i) => { if (t >= c.t - 0.015) idx = i; });
      setChapter(idx);
    };
    const onPointer = (e: PointerEvent) => { pointer.current.tx = (e.clientX / innerWidth) * 2 - 1; pointer.current.ty = (e.clientY / innerHeight) * 2 - 1; };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onPointer, { passive: true });
    onScroll();
    // Deep-link a chapter: /?at=0.63 (also used for headless verification captures)
    const at = Number(new URLSearchParams(location.search).get("at"));
    if (at > 0 && at < 1) {
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollTo({ top: max * at, behavior: "instant" as ScrollBehavior });
      smooth.t = at; onScroll();
    }
    return () => { disposed = true; cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("pointermove", onPointer); handleRef.current?.dispose(); };
  }, [reduced]);

  useEffect(() => {
    const d = dialogRef.current; if (!d) return;
    if (showText && !d.open) d.showModal();
    if (!showText && d.open) d.close();
  }, [showText]);

  if (reduced || failed) {
    return (
      <main className="fallback">
        <a className="skip-link" href="#text-version">Skip to the story as text</a>
        <TextVersion id="text-version" />
      </main>
    );
  }

  return (
    <main className="film">
      <a className="skip-link" href="#text-version-link" onClick={(e) => { e.preventDefault(); setShowText(true); }}>Skip to the story as text</a>
      <canvas ref={canvasRef} className="film-canvas" aria-hidden="true" />
      <div className="film-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />

      <header className="film-nav">
        <button className="wordmark" onClick={() => jumpTo(0)} aria-label="Aurelia Estates — back to the arrival">AURELIA</button>
        <nav aria-label="Chapters of the film">
          {CHAPTERS.slice(0, 4).map((c, i) => (
            <button key={c.label} onClick={() => jumpTo(c.t)} aria-current={chapter === i ? "true" : undefined}>{c.label}</button>
          ))}
          <button className="nav-text" onClick={() => setShowText(true)}>Read as text</button>
        </nav>
      </header>

      <nav className="chapter-dots" aria-label="Film chapters">
        {CHAPTERS.map((c, i) => (
          <button key={c.label} onClick={() => jumpTo(c.t)} aria-current={chapter === i ? "true" : undefined} aria-label={`${c.label} — ${c.note}`}>
            <span className="dot-label">{c.label}</span><span className="dot" />
          </button>
        ))}
      </nav>

      <p className="chapter-caption" aria-live="polite">
        <span className="cap-label">{CHAPTERS[chapter].label}</span>
        <span className="cap-note">{CHAPTERS[chapter].note}</span>
      </p>

      <div className={`film-loading${ready ? " done" : ""}`} aria-hidden={ready}>
        <p className="load-mark">AURELIA</p>
        <p className="load-sub">Stillwater House is taking shape…</p>
        <div className="load-bar"><span style={{ width: `${Math.round(loadP * 100)}%` }} /></div>
      </div>

      <p className="scroll-hint" aria-hidden="true">Scroll to travel<span /></p>

      <div className="sr-only" aria-label="Full text of the film">
        <TextVersion />
      </div>

      <dialog ref={dialogRef} className="text-dialog" onClose={() => setShowText(false)} aria-label="Stillwater House — the story as text">
        <button className="dialog-close" onClick={() => setShowText(false)} aria-label="Close text version">Close ×</button>
        <span id="text-version-link" />
        <TextVersion />
      </dialog>
    </main>
  );
}
