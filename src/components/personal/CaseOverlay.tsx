"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion } from "framer-motion";
import { Close } from "@carbon/icons-react";
import { DetailView } from "@/components/personal/ui";
import type { Work } from "@/components/personal/FeaturedWork";

// A case study, full screen. The picture that was pressed flies up to become the cover, the story reads beside its title, and the next
// project waits at the end. Esc, Close and the browser's back button all leave it.
export type From = { left: number; top: number; width: number; height: number; src: string };
export type Cover = { src: string; alt: string };

const FLY = 720;

export default function CaseOverlay({ work, cover, from, next, nextCover, onClose, onNext }: {
  work: Work; cover: Cover; from: From | null; next: Work; nextCover: Cover; onClose: () => void; onNext: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const [flying, setFlying] = useState(!!from);

  // the flight, from the pressed picture to the cover
  useLayoutEffect(() => {
    const f = flyer.current, h = hero.current;
    if (!from || !f || !h) return;
    const to = h.getBoundingClientRect();
    const px = (r: { left: number; top: number; width: number; height: number }) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const ease = "cubic-bezier(0.65, 0, 0.15, 1)";
    const move = f.animate([px(from), px(to)], { duration: FLY, easing: ease, fill: "both" });
    f.lastElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FLY * 0.6, easing: "ease", fill: "both" });
    move.onfinish = () => setFlying(false);
    return () => move.cancel();
  }, [from]);

  // hold the page still and out of reach while the story is open
  useEffect(() => {
    const body = document.body;
    const back = document.activeElement as HTMLElement | null;
    const prev = body.style.overflow;
    const others = [...body.children].filter((el) => el !== panel.current && !el.hasAttribute("inert") && !["SCRIPT", "STYLE"].includes(el.tagName));
    body.style.overflow = "hidden";
    others.forEach((el) => el.setAttribute("inert", ""));
    panel.current?.focus({ preventScroll: true });
    return () => {
      body.style.overflow = prev;
      others.forEach((el) => el.removeAttribute("inert"));
      back?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => { panel.current?.scrollTo({ top: 0, behavior: "instant" }); }, [work.key]);

  return createPortal(
    <motion.div ref={panel} className="co" tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${work.title} case study`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: "easeOut" }}>
      <style>{CSS}</style>
      <div className="co-bar">
        <span>{work.title}</span>
        <button type="button" onClick={onClose}>Close <Close size={20} /></button>
      </div>
      <div className="co-in">
        <div ref={hero} className="co-hero" style={{ visibility: flying ? "hidden" : "visible" }}>
          <Image key={cover.src} src={cover.src} alt={cover.alt} fill unoptimized loading="eager" />
        </div>
        <motion.div key={work.key} className="co-story" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: from ? 0.4 : 0.1, ease: [0.22, 1, 0.36, 1] }}>
          <header><h2>{work.title}</h2><p>{work.note}</p></header>
          <div>{work.detail && <DetailView detail={work.detail} />}</div>
        </motion.div>
        {work.detail?.rooms && (
          <div className="co-rooms">
            {work.detail.rooms.map((r) => <Image key={r.src} src={r.src} alt={r.alt} width={r.width} height={r.height} unoptimized loading="lazy" />)}
          </div>
        )}
      </div>
      <button type="button" className="co-next" onClick={onNext}>
        <span className="co-next-t"><em>Next</em><b>{next.title}</b></span>
        <span className="co-next-pic"><Image src={nextCover.src} alt="" fill unoptimized /></span>
      </button>
      {flying && from && (
        <div ref={flyer} className="co-fly" aria-hidden="true" style={{ left: from.left, top: from.top, width: from.width, height: from.height }}>
          <Image src={from.src} alt="" fill unoptimized loading="eager" />
          <Image src={cover.src} alt="" fill unoptimized loading="eager" />
        </div>
      )}
    </motion.div>,
    document.body,
  );
}

const CSS = `
  .co { position: fixed; inset: 0; z-index: 9000; overflow-y: auto; overscroll-behavior: contain; background: var(--bg); color: var(--fg); outline: none; }
  .co-bar { position: sticky; top: 0; z-index: 3; display: flex; align-items: center; justify-content: space-between; height: 60px; padding: 0 max(24px, calc((100vw - 1200px) / 2 + 24px)); background: var(--bg); font-family: var(--font-inter); font-weight: 500; font-size: 15px; letter-spacing: -0.15px; }
  .co-bar button { display: inline-flex; align-items: center; gap: 6px; padding: 12px 0; border: 0; background: none; cursor: pointer; font: inherit; letter-spacing: inherit !important; text-transform: none !important; color: var(--fg); }
  .co-in { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
  .co-hero { position: relative; aspect-ratio: 1880 / 1116; max-height: calc(100vh - 150px); width: 100%; overflow: hidden; border-radius: 6px; }
  .co-hero img, .co-fly img, .co-next-pic img { object-fit: cover; }
  .co-fly { position: fixed; z-index: 4; overflow: hidden; border-radius: 6px; }
  .co-story { display: grid; grid-template-columns: minmax(0, 0.72fr) minmax(0, 1fr); gap: 32px 72px; padding: 56px 0 120px; align-items: start; }
  .co-story header { position: sticky; top: 104px; }
  .co-story h2 { margin: 0; font-family: var(--font-poppins); font-weight: 400; font-size: clamp(40px, 5.4vw, 72px); line-height: 1.02; letter-spacing: -0.045em !important; text-transform: none; color: var(--fg); }
  .co-story header p { margin: 18px 0 0; max-width: 34ch; font-family: var(--font-inter); font-size: 16px; line-height: 1.6; letter-spacing: -0.15px; color: var(--fg-secondary); }
  .co-story:has(+ .co-rooms) { padding-bottom: 72px; }
  .co-rooms { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding-bottom: 120px; }
  .co-rooms img { display: block; width: 100%; height: auto; border-radius: 6px; }
  @media (min-width: 641px) { .co-rooms img:only-child { grid-column: 1 / -1; aspect-ratio: 16 / 9; object-fit: cover; } }
  .co-next { position: relative; display: grid; grid-template-columns: minmax(0, 0.72fr) minmax(0, 1fr); gap: 72px; align-items: end; width: 100%; height: min(46vh, 420px); overflow: hidden; padding: 0 max(24px, calc((100vw - 1200px) / 2 + 24px)); border: 0; background: #17171a; color: #fff; text-align: left; cursor: pointer; letter-spacing: 0 !important; text-transform: none !important; }
  .co-next-t { align-self: center; display: grid; gap: 6px; }
  .co-next em { font-style: normal; font-family: var(--font-inter); font-weight: 400; font-size: 15px; color: rgba(255, 255, 255, 0.72); }
  .co-next b { font-family: var(--font-poppins); font-weight: 400; font-size: clamp(36px, 5.4vw, 72px); line-height: 1.02; letter-spacing: -0.045em; }
  .co-next-pic { position: relative; display: block; height: 84%; overflow: hidden; border-radius: 6px 6px 0 0; transform: translateY(14%); transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
  .co-next:hover .co-next-pic, .co-next:focus-visible .co-next-pic { transform: translateY(0); }
  @media (max-width: 799px) {
    .co-bar, .co-in { padding-inline: 20px; }
    .co-story { grid-template-columns: minmax(0, 1fr); padding: 32px 0 72px; }
    .co-story header { position: static; }
    .co-story:has(+ .co-rooms) { padding-bottom: 40px; }
    .co-rooms { padding-bottom: 72px; }
    .co-hero { aspect-ratio: 4 / 3; }
    .co-next { grid-template-columns: minmax(0, 1fr); gap: 20px; height: auto; padding: 36px 20px 0; }
    .co-next-pic { height: 200px; transform: none; }
  }
  @media (max-width: 640px) { .co-rooms { grid-template-columns: minmax(0, 1fr); } }
  @media (prefers-reduced-motion: reduce) { .co-next-pic { transition: none; } }
`;
