"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "@carbon/icons-react";
import { Columns, Pic, Shot, TILE_CSS, shotSrc } from "@/components/WorkTiles";
import type { Tile } from "@/components/WorkTiles";
import CaseOverlay from "@/components/personal/CaseOverlay";
import type { Cover, From } from "@/components/personal/CaseOverlay";
import type { Detail } from "@/components/personal/ui";

// The work, shown. Every picture is a device in a room (Oyevane, Again, Unmown, Before Rain and Butterside are photos with their logos), rendered with Blender from Practice/portfolio-shots.
// The other room picture of each pair closes its case study (`rooms` in caseStudyData.ts).
// One wide opener, then two uneven columns that travel at different speeds. Point at a picture and the real thing takes its place: the
// website scrolls by, the app's screens slide past, the film plays. Press it and it flies up into its case study.
export type Work = { key: string; title: string; note: string; detail?: Detail; half?: boolean };

const H = "/projects/home/";
const R = "/projects/rooms/";

const TILES: Record<string, Tile> = {
  BookedEZ: { shot: `${R}bookedez-seat.webp`, alt: "The Pending requests screen of BookedEZ on a phone, left on a red theatre seat", live: { screens: ["bookedez-post-event", "bookedez-pending-requests", "bookedez-artist-details"] } },
  "DLP Africa": { shot: `${R}dlp-table.webp`, alt: "The DLP Africa home page on a laptop, with a phone beside it, on a round wooden table next to a teal sofa", live: { page: "dlp-africa" } },
  "The Initial": { shot: `${R}initial-desk.webp`, alt: "The Initial's home page on a laptop and a phone, on a dark wooden desk with a lamp on", live: { page: "the-initial" } },
  Leadopo: { shot: `${R}leadopo-chair.webp`, alt: "Leadopo's home page on a laptop, resting on a blue velvet armchair", live: { page: "leadopo" } },
  Oyevane: { shot: "oyevane", alt: "A woman in a blue patterned gele and a cobalt coat leaning out of a yellow Lagos bus, with the Oyevane wordmark across the picture", live: { film: "/projects/oyevane/tile.mp4" } },
  Again: { shot: "again", alt: "The Again wordmark painted in red on a gym wall, above a row of kettlebells", live: { film: "https://again-website.samuel-cb7.workers.dev/film/again.mp4" } },
  Unmown: { shot: "unmown", alt: "A yellow and white van with the Unmown wordmark on its side, parked in open country", live: { film: "/projects/unmown/film.mp4" } },
  "Before Rain": { shot: "before-rain", cover: "before-rain-wide", alt: "A green van with the Before Rain logo and the words Fixed in March, Dry in June, parked by a brick building", live: { film: "/projects/before-rain/tile.mp4" } },
  Butterside: { shot: "butterside", cover: "butterside-wide", alt: "A yellow billboard that says Some days land butter side down, with the Butterside toast symbol", live: { film: "/projects/butterside/tile.mp4" } },
  Triadra: { shot: `${R}triadra-stone.webp`, alt: "The Triadra concept website on a laptop, on a block of marble", live: { page: "triadra" } },
  Duefold: { shot: `${R}duefold-table.webp`, alt: "The Duefold concept website on a laptop, on a kitchen table beside two unpaid invoices", live: { page: "duefold" } },
};
// The open story is a step of its own in the browser's history. The page stays where the story leaves it, not where the browser remembers it.
function stepIn() {
  window.history.scrollRestoration = "manual";
  window.history.pushState({ ...window.history.state }, "");
}
const coverOf = (title: string): Cover => {
  const t = TILES[title];
  return t ? { src: shotSrc(t.cover ?? t.shot), alt: t.alt } : { src: `${H}baton-editor.webp`, alt: "Baton's editor on a laptop" };
};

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

const CSS = `
  .fw { margin-top: 64px; scroll-margin-top: 90px; }
  /* the pictures run wider than the text: evenly on tablets, and out to the edge of the top bar once the contents list sits on the left */
  @media (min-width: 800px) { .fw { margin-inline: calc(-1 * min(110px, 50vw - 390px)); } }
  @media (min-width: 1180px) { .fw { margin-left: 0; margin-right: calc(-1 * min(216px, 50vw - 390px)); } }
  .fw-head { max-width: 720px; margin: 8px 0 20px; font-family: var(--font-inter); font-size: 16px; line-height: 1.6; letter-spacing: -0.15px; color: var(--fg-secondary); }

  .fw-quote { max-width: 720px; margin: 24px 0 88px; padding: 0; }
  .fw-quote p { font-family: var(--font-poppins); font-weight: 400; font-size: clamp(24px, 3.1vw, 34px); line-height: 1.25; letter-spacing: -0.03em; color: var(--fg); text-wrap: balance; }
  .fw-quote footer { margin-top: 16px; font-family: var(--font-inter); font-size: 15px; color: var(--fg-secondary); }

  .fw-baton .fw-pic { background: #1c1c1f; }
  .fw-baton-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .fw-baton-shot { position: absolute; inset: 0; opacity: 0; transition: opacity 0.6s ease; }
  .fw-baton-shot[data-on="true"] { opacity: 1; }
  .fw-steps { display: flex; gap: clamp(14px, 3vw, 28px); padding-top: 14px; }
  .fw-steps button { padding: 6px 0; border: 0; background: none; cursor: pointer; font-family: var(--font-inter); font-weight: 500; font-size: 15px; letter-spacing: -0.1px !important; text-transform: none !important; line-height: 1.3; color: var(--fg-secondary); transition: color 0.3s ease; }
  .fw-steps button[aria-pressed="true"], .fw-steps button:hover { color: var(--fg); }
  .fw-steps button[aria-pressed="true"] { text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1.5px; }

  @media (max-width: 640px) {
    .fw { margin-top: 48px; }
    .fw-quote { margin: 8px 0 56px; }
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
    stepIn();
    setOpen({ i: all.indexOf(w), from: r && img && !reduced ? { left: r.left, top: r.top, width: r.width, height: r.height, src: new URL(img.src).pathname } : null });
  };

  const item = (w: Work) => {
    const tile = TILES[w.title];
    return (
      <motion.article key={w.key} data-work={w.key} className="fw-item" style={{ "--n": all.indexOf(w) } as React.CSSProperties}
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
      <style>{TILE_CSS + CSS}</style>
      {set(client)}
      <blockquote className="fw-quote">
        <p>&ldquo;Samuel built my consultancy&rsquo;s landing page, and I&rsquo;ve found 5+ new clients through it.&rdquo;</p>
        <footer>Johnno Van Den Brink, The Initial Agency</footer>
      </blockquote>
      <p className="fw-head">Seven brands I made on my own brief, each one starting with the logo. Concepts, not client work.</p>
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
