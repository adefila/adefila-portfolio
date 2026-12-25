"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { animate, motion, usePresence, useReducedMotion } from "framer-motion";
import { Close } from "@carbon/icons-react";
import { DetailView } from "@/components/personal/ui";
import { Screens } from "@/components/personal/Screens";
import type { Work } from "@/components/personal/FeaturedWork";
import { GLIDE, between, boxOf, holdPage, part, screenBox } from "@/components/personal/glide";
import type { Box } from "@/components/personal/glide";

// A case study, full screen. It opens as a window that grows out of the picture that was pressed, while the picture flies up to become the
// cover; closing folds it back into that project's picture, wherever it is on the page by then. The next project waits at the end, and its
// picture flies up the same way. Esc, Close and the browser's back button all leave it.
export type From = Box & { src: string };
export type Cover = { src: string; alt: string };

const OPEN = 0.95;
const CLOSE = 0.85;
const CORNER = 6;

const tileOf = (key: string) => document.querySelector<HTMLElement>(`[data-work="${key}"] .fw-pic`);
const showing = (b: Box) => Math.min(b.top + b.height, window.innerHeight) - Math.max(b.top, 60);
const bringIn = (el: HTMLElement | null) => { if (el && showing(boxOf(el)) < 120) el.scrollIntoView({ block: "center", behavior: "instant" }); };

export default function CaseOverlay({ work, cover, from, next, nextCover, onClose, onNext }: {
  work: Work; cover: Cover; from: From | null; next: Work; nextCover: Cover; onClose: () => void; onNext: () => void;
}) {
  const [present, leave] = usePresence();
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const old = useRef<HTMLDivElement>(null);
  const nextPic = useRef<HTMLSpanElement>(null);
  const start = useRef<{ pic: Box; page?: Node; scrolled?: number } | null>(from && { pic: from });
  const now = useRef<{ win: Box; pic: Box; shade: number } | null>(null); // where a flight has got to, so closing can take over from the middle of one
  const [flight, setFlight] = useState<"open" | "next" | null>(from ? "open" : null);
  const kind = present ? flight : "close";

  // a new story starts at its top, and the page behind waits at that project's picture
  useLayoutEffect(() => {
    panel.current?.scrollTo({ top: 0, behavior: "instant" });
    bringIn(tileOf(work.key));
  }, [work.key]);

  useLayoutEffect(() => {
    const p = panel.current, f = flyer.current, h = hero.current, v = veil.current;
    if (!kind || !p || !h || !v) return;
    if (reduced || !f) {
      if (kind === "close") { const c = animate(p, { opacity: 0 }, { duration: 0.2, onComplete: () => leave?.() }); return () => c.stop(); }
      return;
    }
    const second = f.lastElementChild as HTMLImageElement;
    const draw = (win: Box, pic: Box, shade: number) => {
      const all = screenBox();
      p.style.clipPath = `inset(${win.top}px ${all.width - win.left - win.width}px ${all.height - win.top - win.height}px ${win.left}px round ${CORNER * (1 - shade)}px)`;
      Object.assign(f.style, { left: `${pic.left}px`, top: `${pic.top}px`, width: `${pic.width}px`, height: `${pic.height}px` });
      v.style.opacity = String(shade * 0.4);
      now.current = { win, pic, shade };
    };
    // the first frame is drawn at once, so the finished page never flashes before the flight
    const fly = (duration: number, frame: (t: number) => void, onComplete: () => void) => {
      frame(0);
      const c = animate(0, 1, { duration, ease: GLIDE, onUpdate: frame, onComplete });
      return () => c.stop();
    };

    if (kind === "close") {
      const tile = tileOf(work.key), was = now.current, cover = boxOf(h);
      // the page takes its scrollbar back as the story gives up its own, so nothing jumps sideways at the end
      const top = p.scrollTop;
      p.style.overflow = "hidden"; p.style.pointerEvents = "none"; p.scrollTop = top;
      document.body.style.overflow = "";
      bringIn(tile);
      const inView = !!was || showing(cover) > 120;
      const a = { win: was?.win ?? screenBox(), pic: was?.pic ?? (inView ? cover : screenBox()), shade: was?.shade ?? 1 };
      const img = tile?.querySelector<HTMLImageElement>('.fw-baton-shot[data-on="true"] > img') ?? tile?.querySelector<HTMLImageElement>("img");
      if (img) second.src = img.src;
      return fly(CLOSE, (t) => {
        const to = tile ? boxOf(tile) : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
        draw(between(a.win, to, t), between(a.pic, to, t), a.shade * (1 - t));
        if (page.current) page.current.style.opacity = String(1 - part(t, 0, inView ? 0.35 : 0.05));
        f.style.opacity = inView ? "1" : String(part(t, 0.01, 0.08));
        second.style.opacity = String(part(t, 0.45, 0.95));
      }, () => leave?.());
    }

    const s = start.current;
    if (!s) return;
    const opening = kind === "open", o = old.current;
    // the story just read, as it stood on the screen, slides up and out while the next one takes its place
    if (o && s.page) { o.replaceChildren(s.page); o.scrollTop = s.scrolled ?? 0; }
    return fly(OPEN, (t) => {
      const all = screenBox();
      draw(opening ? between(s.pic, all, t) : all, between(s.pic, boxOf(h), t), opening ? t : 1);
      second.style.opacity = String(part(t, 0, 0.6));
      if (o) o.style.transform = `translateY(${-100 * t}%)`;
    }, () => { now.current = null; p.style.clipPath = ""; setFlight(null); });
    // `leave` changes with every render; the flight must not start again for it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, work.key, reduced]);

  // hold the page still and out of reach while the story is open
  const at = useRef(work.key);
  useEffect(() => { at.current = work.key; }, [work.key]);
  useEffect(() => {
    const body = document.body;
    const prev = body.style.overflow;
    const release = holdPage([panel.current, veil.current].filter((el) => el !== null));
    body.style.overflow = "hidden";
    panel.current?.focus({ preventScroll: true });
    return () => {
      body.style.overflow = prev;
      release();
      window.history.scrollRestoration = "auto";
      document.querySelector<HTMLElement>(`[data-work="${at.current}"] .fw-cap`)?.focus({ preventScroll: true });
    };
  }, []);

  // Closing goes back one step in the browser: only ever once, or a second press would leave the site
  const left = useRef(false);
  const close = useCallback(() => { if (!left.current) { left.current = true; onClose(); } }, [onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  const goNext = () => {
    if (flight) return;
    if (!reduced && nextPic.current && page.current) {
      const copy = page.current.cloneNode(true) as HTMLElement;
      copy.querySelector(".co-bar")?.setAttribute("style", "visibility: hidden");
      copy.querySelector(".co-next-pic")?.setAttribute("style", "visibility: hidden");
      start.current = { pic: boxOf(nextPic.current), page: copy, scrolled: panel.current?.scrollTop };
      setFlight("next");
    }
    onNext();
  };
  const s = kind === "open" ? from : null;

  return createPortal(
    <>
      <div ref={veil} className="co-veil" aria-hidden="true" style={{ opacity: from ? 0 : 0.4 }} />
      <div ref={panel} className="co" tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${work.title} case study`}>
        <style>{CSS}</style>
        <div ref={page}>
          <div className="co-bar">
            <span>{work.title}</span>
            <button type="button" onClick={close}>Close <Close size={20} /></button>
          </div>
          <div className="co-in">
            <div ref={hero} className="co-hero" style={{ visibility: kind && !reduced ? "hidden" : "visible" }}>
              <Image key={cover.src} src={cover.src} alt={cover.alt} fill unoptimized loading="eager" />
            </div>
            <motion.div key={work.key} className="co-story" initial={reduced ? false : { opacity: 0, y: 44 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.42, ease: GLIDE }}>
              <header><h2>{work.title}</h2><p>{work.note}</p></header>
              <div>{work.detail && <DetailView detail={work.detail} />}</div>
            </motion.div>
            {work.detail?.screens && <Screens rows={work.detail.screens} />}
            {work.detail?.rooms && (
              <div className="co-rooms">
                {work.detail.rooms.map((r) => <Image key={r.src} src={r.src} alt={r.alt} width={r.width} height={r.height} unoptimized loading="lazy" />)}
              </div>
            )}
          </div>
          <button type="button" className="co-next" onClick={goNext}>
            <span className="co-next-t"><em>Next</em><b>{next.title}</b></span>
            <span ref={nextPic} className="co-next-pic"><Image src={nextCover.src} alt="" fill unoptimized /></span>
          </button>
        </div>
        {kind === "next" && <div ref={old} className="co-old" aria-hidden="true" inert />}
        {kind && !reduced && (
          <div key={kind} ref={flyer} className="co-fly" aria-hidden="true" style={s ? { left: s.left, top: s.top, width: s.width, height: s.height } : undefined}>
            <Image src={s ? s.src : cover.src} alt="" fill unoptimized loading="eager" />
            <Image src={cover.src} alt="" fill unoptimized loading="eager" style={{ opacity: 0 }} />
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}

const CSS = `
  .co { position: fixed; inset: 0; z-index: 9000; overflow-y: auto; overscroll-behavior: contain; background: var(--bg); color: var(--fg); outline: none; }
  .co-veil { position: fixed; inset: 0; z-index: 8999; background: #0b0a12; }
  .co-old { position: fixed; inset: 0; z-index: 2; overflow: hidden; background: var(--bg); }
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
  .co-story:has(+ .co-rooms), .co-story:has(+ .co-screens) { padding-bottom: 72px; }
  .co-screens { padding-bottom: 120px; }
  .co-screens:has(+ .co-rooms) { padding-bottom: 16px; }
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
    .co-story:has(+ .co-rooms), .co-story:has(+ .co-screens) { padding-bottom: 40px; }
    .co-screens { padding-bottom: 72px; }
    .co-rooms { padding-bottom: 72px; }
    .co-hero { aspect-ratio: 4 / 3; }
    .co-next { grid-template-columns: minmax(0, 1fr); gap: 20px; height: auto; padding: 36px 20px 0; }
    .co-next-pic { height: 200px; transform: none; }
  }
  @media (max-width: 640px) { .co-rooms { grid-template-columns: minmax(0, 1fr); } }
  @media (prefers-reduced-motion: reduce) { .co-next-pic { transition: none; } }
`;
