"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "@carbon/icons-react";
import CaseOverlay from "@/components/personal/CaseOverlay";
import type { Cover, From } from "@/components/personal/CaseOverlay";
import type { Detail } from "@/components/personal/ui";

// The work, shown. Every picture is a studio shot (Again is a photo with its logo), rendered with Blender from Practice/portfolio-shots.
// One wide opener, then two uneven columns that travel at different speeds. Point at a picture and the real thing takes its place: the
// website scrolls by, the app's screens slide past, the film plays. Press it and it flies up into its case study.
export type Work = { key: string; title: string; note: string; detail?: Detail; half?: boolean };

const H = "/projects/home/";
const LIVE = "/projects/live/";

function Pic({ src, alt, w, h, className, eager }: { src: string; alt: string; w: number; h: number; className?: string; eager?: boolean }) {
  return <Image src={src} alt={alt} width={w} height={h} className={className} unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />;
}

type Tile = { shot: string; alt: string; tall?: boolean; cover?: string; live?: { page: string } | { screens: string[] } | { film: string } };
const TILES: Record<string, Tile> = {
  BookedEZ: { shot: "bookedez-tall", tall: true, cover: "bookedez", alt: "Two phones showing BookedEZ: the requests to play an event, and the artist ready to book", live: { screens: ["bookedez-post-event", "bookedez-pending-requests", "bookedez-artist-details"] } },
  "DLP Africa": { shot: "dlp-africa-half", cover: "dlp-africa", alt: "The DLP Africa website: the home page on a laptop, two product pages on phones", live: { page: "dlp-africa" } },
  "The Initial": { shot: "the-initial", alt: "The Initial's landing page on a laptop and a phone", live: { page: "the-initial" } },
  Leadopo: { shot: "leadopo-tall", tall: true, cover: "leadopo", alt: "Leadopo's home page on two phones, one in English and one in Czech", live: { page: "leadopo" } },
  Again: { shot: "again", alt: "The Again wordmark painted in red on a gym wall, above a row of kettlebells", live: { film: "https://again-website.samuel-cb7.workers.dev/film/again.mp4" } },
  Triadra: { shot: "triadra", alt: "The Triadra concept website on a laptop: Security reviews, answered", live: { page: "triadra" } },
  Duefold: { shot: "duefold", alt: "The Duefold concept website on a laptop: Get paid on time, never chase an invoice again", live: { page: "duefold" } },
};
const coverOf = (title: string): Cover => {
  const t = TILES[title];
  return t ? { src: `${H}${t.cover ?? t.shot}.webp`, alt: t.alt } : { src: `${H}baton-editor.webp`, alt: "Baton's editor on a laptop" };
};

// The real thing, wiped up over the studio shot while the mouse is on it, or on a phone while it is in the middle of the screen.
// Nothing is fetched before that.
function Live({ live, on }: { live: NonNullable<Tile["live"]>; on: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (on) v.play().catch(() => {}); else v.pause();
  }, [on]);
  const done = () => setReady(true);
  return (
    <div className="fw-live" data-on={on && ready} aria-hidden="true">
      {"film" in live && <video ref={video} src={live.film} muted loop playsInline preload="auto" onPlaying={done} />}
      {"page" in live && <Image className="fw-page" src={`${LIVE}${live.page}.webp`} alt="" width={1000} height={4700} unoptimized loading="eager" onLoad={done} />}
      {"screens" in live && <div className="fw-screens">{live.screens.map((s) => <Image key={s} src={`${LIVE}${s}.webp`} alt="" width={560} height={1335} unoptimized loading="eager" onLoad={done} />)}</div>}
    </div>
  );
}

function Shot({ tile, half, held }: { tile: Tile; half?: boolean; held: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [on, setOn] = useState(false);
  const [asked, setAsked] = useState(false);
  const enter = (e: React.PointerEvent) => { if (e.pointerType === "mouse" && !reduced) { setAsked(true); setOn(true); } };
  // No mouse on a phone: the picture crossing the middle of the screen is the one that comes alive, after a moment to see the shot itself
  useEffect(() => {
    const el = ref.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || reduced || saving || !window.matchMedia("(hover: none)").matches) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e.isIntersecting) t = setTimeout(() => { setAsked(true); setOn(true); }, 650); else setOn(false);
    }, { rootMargin: "-50% 0px -49% 0px" });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [reduced]);
  const [w, h] = tile.tall ? [1080, 1350] : half ? [1360, 1020] : [1880, 1116];
  return (
    <div ref={ref} className={`fw-pic${tile.tall ? " fw-tall" : ""}`} onPointerEnter={enter} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOn(false); }}>
      <Pic src={`${H}${tile.shot}.webp`} alt={tile.alt} w={w} h={h} />
      {asked && tile.live && <Live live={tile.live} on={on && !held} />}
    </div>
  );
}

const BATON = [
  { label: "Click the text", src: `${H}baton-editor.webp`, alt: "Baton's editor with a live healthcare website open and a panel that says Click anything to edit" },
  { label: "Change it", src: `${H}baton-text.webp`, alt: "The headline changing on the page as a new one is typed in Baton's side panel" },
  { label: "Check it on a phone", src: `${H}baton-phone.webp`, alt: "The same page previewed at phone width in Baton before publishing" },
];

function BatonScene() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.5 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false); // once a visitor picks a step, it is theirs
  useEffect(() => {
    if (!seen || held || reduced) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % BATON.length), 3200);
    return () => clearTimeout(t);
  }, [seen, held, reduced, step]);
  return (
    <div ref={ref} className="fw-baton">
      <div className="fw-pic">
        {BATON.map((b, i) => (
          <div key={b.src} className="fw-baton-shot" data-on={i === step} aria-hidden={i !== step}>
            <Pic src={b.src} alt={b.alt} w={1880} h={1116} eager={i === 0} />
          </div>
        ))}
      </div>
      <div className="fw-steps" role="group" aria-label="Steps of an edit in Baton">
        {BATON.map((b, i) => (
          <button key={b.label} type="button" aria-pressed={i === step} onClick={() => { setHeld(true); setStep(i); }}>{b.label}</button>
        ))}
      </div>
    </div>
  );
}

// Two columns; the right one drifts against the scroll, so the pictures slide past each other
function Columns({ children }: { children: [ReactNode, ReactNode] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.4 }), [0, 1], reduced ? [0, 0] : [90, -90]);
  return (
    <div ref={ref} className="fw-cols">
      <div className="fw-col">{children[0]}</div>
      <motion.div className="fw-col fw-col-b" style={{ y }}>{children[1]}</motion.div>
    </div>
  );
}

const CSS = `
  .fw { margin-top: 64px; scroll-margin-top: 90px; }
  /* the pictures run wider than the text: evenly on tablets, and out to the edge of the top bar once the contents list sits on the left */
  @media (min-width: 800px) { .fw { margin-inline: calc(-1 * min(110px, 50vw - 390px)); } }
  @media (min-width: 1180px) { .fw { margin-left: 0; margin-right: calc(-1 * min(216px, 50vw - 390px)); } }
  .fw-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding-bottom: 40px; }
  .fw-col-b { padding-top: 104px; }
  .fw-item { padding-bottom: 56px; min-width: 0; }
  .fw-head { max-width: 720px; margin: 8px 0 20px; font-family: var(--font-inter); font-size: 16px; line-height: 1.6; letter-spacing: -0.15px; color: var(--fg-secondary); }

  .fw-cap { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 20px; align-items: baseline; width: 100%; margin-top: 14px; padding: 0; border: 0; background: none; text-align: left; font-family: var(--font-inter); font-size: 15px; line-height: 1.45; letter-spacing: -0.15px !important; text-transform: none !important; color: var(--fg); cursor: pointer; }
  .fw-cap b { font-weight: 500; font-size: 17px; }
  .fw-cap span { grid-column: 1 / -1; color: var(--fg-secondary); }
  .fw-cap i { font-style: normal; font-size: 14px; color: var(--accent-purple); display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
  .fw-cap i svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .fw-item:hover .fw-cap i svg { transform: translate(2px, -2px); }

  .fw-pic { position: relative; overflow: hidden; border-radius: 6px; aspect-ratio: 1880 / 1116; background: #d3ccc2; cursor: pointer; }
  .fw-pic > img, .fw-baton-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .fw-cols .fw-pic { aspect-ratio: 4 / 3; }
  .fw-cols .fw-tall { aspect-ratio: 4 / 5; }

  .fw-live { position: absolute; inset: 0; overflow: hidden; container-type: size; background: #0e0e10; clip-path: inset(100% 0 0 0); transition: clip-path 0.6s cubic-bezier(0.65, 0, 0.15, 1); }
  .fw-live[data-on="true"] { clip-path: inset(0); }
  .fw-live video { width: 100%; height: 100%; object-fit: cover; }
  .fw-page { position: absolute; left: 0; top: 0; width: 100%; height: auto; transition: transform 0s 0.6s; }
  .fw-live[data-on="true"] .fw-page { transform: translateY(calc(-100% + 100cqh)); transition: transform 14s 0.7s cubic-bezier(0.35, 0, 0.65, 1); }
  .fw-screens { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 3%; width: 128%; left: -14%; rotate: -8deg; align-items: start; }
  .fw-screens img { width: 100%; height: auto; border-radius: 14px; transition: transform 0s 0.6s; }
  .fw-screens img:nth-child(1) { transform: translateY(-16%); }
  .fw-screens img:nth-child(2) { transform: translateY(24%); }
  .fw-screens img:nth-child(3) { transform: translateY(4%); }
  .fw-live[data-on="true"] .fw-screens img { transition: transform 7s cubic-bezier(0.22, 0.6, 0.36, 1); }
  .fw-live[data-on="true"] .fw-screens img:nth-child(1) { transform: translateY(12%); }
  .fw-live[data-on="true"] .fw-screens img:nth-child(2) { transform: translateY(-2%); }
  .fw-live[data-on="true"] .fw-screens img:nth-child(3) { transform: translateY(26%); }

  .fw-baton .fw-pic { background: #1c1c1f; }
  .fw-baton-shot { position: absolute; inset: 0; opacity: 0; transition: opacity 0.6s ease; }
  .fw-baton-shot[data-on="true"] { opacity: 1; }
  .fw-steps { display: flex; gap: clamp(14px, 3vw, 28px); padding-top: 14px; }
  .fw-steps button { padding: 6px 0; border: 0; background: none; cursor: pointer; font-family: var(--font-inter); font-weight: 500; font-size: 15px; letter-spacing: -0.1px !important; text-transform: none !important; line-height: 1.3; color: var(--fg-secondary); transition: color 0.3s ease; }
  .fw-steps button[aria-pressed="true"], .fw-steps button:hover { color: var(--fg); }
  .fw-steps button[aria-pressed="true"] { text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1.5px; }

  /* phones: one column, in the order of the list */
  @media (max-width: 640px) {
    .fw { margin-top: 48px; }
    .fw-cols { display: flex; flex-direction: column; gap: 0; padding-bottom: 0; }
    .fw-col { display: contents; }
    .fw-item { order: var(--n); padding-bottom: 40px; }
    .fw-steps { gap: 16px; padding-top: 10px; }
    .fw-steps button { font-size: 14px; padding: 8px 0; }
  }
`;

export default function FeaturedWork({ client, concepts }: { client: Work[]; concepts: Work[] }) {
  const all = [...client, ...concepts];
  const [open, setOpen] = useState<{ i: number; from: From | null } | null>(null);
  const reduced = useReducedMotion();

  // The open story is one step in the browser's history, so "back" closes it instead of leaving the site
  useEffect(() => {
    const onPop = () => setOpen(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const close = useCallback(() => window.history.back(), []);

  const show = (w: Work, el: Element) => {
    const pic = el.closest(".fw-item")?.querySelector(".fw-pic");
    const img = pic?.querySelector<HTMLImageElement>('[data-on="true"] > img') ?? pic?.querySelector("img");
    const r = pic?.getBoundingClientRect();
    window.history.pushState({ ...window.history.state }, "");
    setOpen({ i: all.indexOf(w), from: r && img && !reduced ? { left: r.left, top: r.top, width: r.width, height: r.height, src: new URL(img.src).pathname } : null });
  };

  const item = (w: Work) => {
    const tile = TILES[w.title];
    return (
      <motion.article key={w.key} className="fw-item" style={{ "--n": all.indexOf(w) } as React.CSSProperties}
        onClick={(e) => { const t = e.target as Element; if (t.closest(".fw-pic, .fw-cap")) show(w, t); }}
        initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -6% 0px" }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
        {tile ? <Shot tile={tile} half={w.half} held={!!open} /> : <BatonScene />}
        <button type="button" className="fw-cap" aria-haspopup="dialog"><b>{w.title}</b><i>Case study <ArrowUpRight size={16} /></i><span>{w.note}</span></button>
      </motion.article>
    );
  };
  // odd ones left, even ones right
  const set = (list: Work[]) => {
    const pairs = list.filter((w) => w.half);
    return (
      <>
        {list.filter((w) => !w.half).map(item)}
        <Columns>{[pairs.filter((_, i) => i % 2 === 0).map(item), pairs.filter((_, i) => i % 2 === 1).map(item)]}</Columns>
      </>
    );
  };

  const work = open && all[open.i];
  const next = open && all[(open.i + 1) % all.length];
  return (
    <section id="work" className="fw" aria-label="Work">
      <style>{CSS}</style>
      {set(client)}
      <p className="fw-head">Three brands I made on my own brief, from the logo to the finished website. Concepts, not client work.</p>
      {set(concepts)}
      <AnimatePresence>
        {open && work && next && (
          <CaseOverlay key="case" work={work} cover={coverOf(work.title)} from={open.from} next={next} nextCover={coverOf(next.title)}
            onClose={close} onNext={() => setOpen({ i: (open.i + 1) % all.length, from: null })} />
        )}
      </AnimatePresence>
    </section>
  );
}
