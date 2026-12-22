"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ChevronDown } from "@carbon/icons-react";
import { DetailView } from "@/components/personal/ui";
import type { Detail } from "@/components/personal/ui";

// The work, shown. Every picture is a studio shot: the project's real screens on real devices, on one of two sets, dark graphite or
// sunlit stone. Rendered with Blender from Practice/portfolio-shots. The words underneath say what it was and what it did.
export type Work = { key: string; title: string; note: string; detail?: Detail; half?: boolean };

const H = "/projects/home/";

function Pic({ src, alt, w, h, className, eager }: { src: string; alt: string; w: number; h: number; className?: string; eager?: boolean }) {
  return <Image src={src} alt={alt} width={w} height={h} className={className} unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />;
}

// The shot settles as it scrolls into view, a slow push of the camera
function Shot({ src, alt, half }: { src: string; alt: string; half?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.5 }), [0, 1], reduced ? [1, 1] : [1.05, 1]);
  return (
    <div ref={ref} className="fw-pic">
      <motion.div style={{ scale }}><Pic src={`${H}${src}.webp`} alt={alt} w={half ? 1360 : 1880} h={half ? 1020 : 1116} /></motion.div>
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

const SCENES: Record<string, () => ReactNode> = {
  Baton: BatonScene,
  BookedEZ: () => <Shot src="bookedez" alt="Three phones showing a BookedEZ booking: an event is posted, artists ask to play, one is ready to book" />,
  "DLP Africa": () => <Shot src="dlp-africa" alt="The DLP Africa website: the home page on a laptop, two product pages on phones" />,
  "The Initial": () => <Shot half src="the-initial" alt="The Initial's landing page on a laptop and a phone" />,
  Leadopo: () => <Shot half src="leadopo" alt="Leadopo's home page on two laptops, one in English and one in Czech" />,
  Triadra: () => <Shot half src="triadra" alt="The Triadra concept website on a laptop: Security reviews, answered" />,
  Duefold: () => <Shot half src="duefold" alt="The Duefold concept website on a laptop: Get paid on time, never chase an invoice again" />,
};

const CSS = `
  .fw { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; margin-top: 64px; scroll-margin-top: 90px; }
  /* the pictures run wider than the text: evenly on tablets, and out to the edge of the top bar once the contents list sits on the left */
  @media (min-width: 800px) { .fw { margin-inline: calc(-1 * min(110px, 50vw - 390px)); } }
  @media (min-width: 1180px) { .fw { margin-left: 0; margin-right: calc(-1 * min(216px, 50vw - 390px)); } }
  .fw-item { grid-column: 1 / -1; order: var(--od); padding-bottom: 56px; min-width: 0; }
  .fw-half { grid-column: span 1; }
  .fw-item[data-open="true"] { padding-bottom: 20px; }
  .fw-open { grid-column: 1 / -1; order: calc(var(--od) + 1); max-width: 720px; overflow: hidden; }
  .fw-open-half { order: var(--odd); }
  .fw-open > div { padding-bottom: 56px; }
  .fw-head { grid-column: 1 / -1; order: var(--od); max-width: 720px; margin: 8px 0 20px; font-family: var(--font-inter); font-size: 16px; line-height: 1.6; letter-spacing: -0.15px; color: var(--fg-secondary); }

  .fw-cap { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 20px; align-items: baseline; width: 100%; margin-top: 14px; padding: 0; border: 0; background: none; text-align: left; font-family: var(--font-inter); font-size: 16px; line-height: 1.45; letter-spacing: -0.15px; color: var(--fg); }
  button.fw-cap { cursor: pointer; }
  .fw-cap b { font-weight: 500; }
  .fw-cap span { color: var(--fg-secondary); }
  .fw-cap i { font-style: normal; font-size: 14px; color: var(--accent-purple); display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .fw-cap i svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .fw-cap[aria-expanded="true"] i svg { transform: rotate(180deg); }
  .fw-cap .fw-note { grid-column: 1 / -1; }

  .fw-pic { position: relative; overflow: hidden; border-radius: 6px; aspect-ratio: 1880 / 1116; background: #d3ccc2; }
  .fw-pic img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .fw-pic > div { height: 100%; }
  .fw-half .fw-pic { aspect-ratio: 4 / 3; }

  .fw-baton .fw-pic { background: #1c1c1f; }
  .fw-baton-shot { position: absolute; inset: 0; opacity: 0; transition: opacity 0.6s ease; }
  .fw-baton-shot[data-on="true"] { opacity: 1; }
  .fw-steps { display: flex; gap: clamp(14px, 3vw, 28px); padding-top: 14px; }
  .fw-steps button { padding: 6px 0; border: 0; background: none; cursor: pointer; font-family: var(--font-inter); font-weight: 500; font-size: 15px; letter-spacing: -0.1px !important; text-transform: none !important; line-height: 1.3; color: var(--fg-secondary); transition: color 0.3s ease; }
  .fw-steps button[aria-pressed="true"], .fw-steps button:hover { color: var(--fg); }
  .fw-steps button[aria-pressed="true"] { text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1.5px; }

  @media (max-width: 640px) {
    .fw { margin-top: 48px; }
    .fw-item, .fw-half { grid-column: 1 / -1; order: var(--om); padding-bottom: 40px; }
    .fw-open, .fw-open-half { order: calc(var(--om) + 1); }
    .fw-open > div { padding-bottom: 40px; }
    .fw-head { order: var(--om); }
    .fw-cap { font-size: 15px; }
    .fw-steps { gap: 16px; padding-top: 10px; }
    .fw-steps button { font-size: 14px; padding: 8px 0; }
  }
`;

export default function FeaturedWork({ client, concepts }: { client: Work[]; concepts: Work[] }) {
  const [open, setOpen] = useState<string | null>(null);

  // Two halves share a line on wide screens, so an opened story goes under the pair; on phones it goes under its own picture.
  const place = (list: Work[], base: number) => list.map((w, i) => {
    const at = base + i * 10;
    const second = !!w.half && list.slice(0, i).filter((x) => x.half).length % 2 === 1;
    const od = w.half ? (second ? at - 10 : at) : at;
    const Scene = SCENES[w.title];
    const isOpen = open === w.key;
    const id = `work-${w.key.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    const caption = (
      <>
        <b>{w.title}</b>
        {w.detail ? <i>{isOpen ? "Close" : "Case study"} <ChevronDown size={14} /></i> : null}
        <span className="fw-note">{w.note}</span>
      </>
    );
    return [
      <motion.article key={w.key} className={`fw-item${w.half ? " fw-half" : ""}`} data-open={isOpen} style={{ "--om": at, "--od": od } as React.CSSProperties}
        initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -6% 0px" }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
        {Scene && <Scene />}
        {w.detail
          ? <button type="button" className="fw-cap" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : w.key)}>{caption}</button>
          : <p className="fw-cap">{caption}</p>}
      </motion.article>,
      <AnimatePresence key={`${w.key}-detail`} initial={false}>
        {isOpen && w.detail && (
          <motion.div id={id} className={`fw-open${w.half ? " fw-open-half" : ""}`} style={{ "--om": at, "--od": od, "--odd": od + 5 } as React.CSSProperties}
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ height: { type: "spring", stiffness: 260, damping: 34 }, opacity: { duration: 0.25 } }}>
            <div><DetailView detail={w.detail} /></div>
          </motion.div>
        )}
      </AnimatePresence>,
    ];
  });

  return (
    <section id="work" className="fw" aria-label="Work">
      <style>{CSS}</style>
      {place(client, 10)}
      <p className="fw-head" style={{ "--om": 200, "--od": 200 } as React.CSSProperties}>
        Two brands I made on my own brief, from the logo to the finished website. Concepts, not client work.
      </p>
      {place(concepts, 210)}
    </section>
  );
}
