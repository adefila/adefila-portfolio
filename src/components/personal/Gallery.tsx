"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, MotionValue, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Close } from "@carbon/icons-react";
import { GLIDE, boxOf, holdPage } from "@/components/personal/glide";
import type { Box } from "@/components/personal/glide";

// The personal gallery: a calm grid that arrives with the page.
//  - the photographs start as one small fanned stack and, as you scroll the gallery into view, spread out into their places in the grid
//    (the movement follows your scroll, so it is as slow or as fast as you are, and it works the same on a phone);
//  - once spread, hovering one softens the others a little. Nothing moves, lifts or zooms under the cursor;
//  - the grid adapts to the width and to how many photos there are: four across on desktop, three on a phone, any number of rows;
//  - a click or tap picks the photo up: it comes forward large while the others leave the grid too and gather under it like a hand of
//    cards. Pick another from the hand, swipe, or use the arrows. Esc, Close or the space around it deals them all back into the grid.
// With "reduce motion" on, the photos simply sit in the grid.
export type GalleryImage = { src: string; alt: string };

const CSS = `
  .gl-grid { position: relative; width: 100%; }
  .gl-tile { position: absolute; left: 0; top: 0; will-change: transform; }
  /* no mat: the photo runs to its edge, with only a hairline around it */
  .gl-fig { position: relative; width: 100%; height: 100%; margin: 0; overflow: hidden; background: var(--surface); border: 0.8px solid var(--line); cursor: zoom-in; transition: opacity 0.4s ease; }
  .gl-grid:hover .gl-fig { opacity: 0.62; }
  .gl-grid:hover .gl-fig:hover, .gl-grid:hover .gl-fig:focus-visible { opacity: 1; }
  .gl-fig:focus-visible { outline: 2px solid var(--accent-purple); outline-offset: 2px; }
  .gl-fig img { object-fit: cover; user-select: none; -webkit-user-drag: none; }
  .gl-pic { position: absolute; inset: 0; }
  .gl-lb { position: fixed; inset: 0; z-index: 9000; overflow: hidden; outline: none; }
  .gl-veil { position: absolute; inset: 0; background: rgba(250, 249, 255, 0.985); }
  .gl-card { position: absolute; left: 0; top: 0; padding: 0; border: 0; background: var(--surface); cursor: pointer; will-change: transform; }
  .gl-card[data-on="true"] { cursor: grab; }
  .gl-card[data-on="true"]:active { cursor: grabbing; }
  .gl-card:focus-visible { outline: 2px solid var(--accent-purple); outline-offset: 3px; }
  .gl-card > span { position: absolute; inset: 0; display: block; overflow: hidden; touch-action: pan-y; }
  .gl-card img { object-fit: cover; user-select: none; -webkit-user-drag: none; pointer-events: none; }
  .gl-lb-ui { position: absolute; left: 0; right: 0; z-index: 60; display: flex; align-items: center; justify-content: center; gap: 16px; pointer-events: none; font-family: var(--font-inter); font-size: 13px; letter-spacing: 0.04em; color: var(--fg-muted); font-variant-numeric: tabular-nums; }
  .gl-lb-ui button { pointer-events: auto; }
  .gl-btns { display: flex; gap: 6px; }
  .gl-btn { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 0.8px solid var(--line); color: var(--fg); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease; }
  .gl-btn:hover:not(:disabled) { background: #1a1434; color: #fff; border-color: #1a1434; }
  .gl-btn:disabled { opacity: 0.35; cursor: default; }
  .gl-lb-close { position: absolute; top: 18px; right: 18px; z-index: 60; }
`;

const GAP = 6;

// One photograph: it travels from its place in the stack to its place in the grid as the shared progress goes from 0 to 1
function Tile({ i, n, g, p, w, tileW, tileH, cols, away, onOpen }: {
  i: number; n: number; g: GalleryImage; p: MotionValue<number>; w: number; tileW: number; tileH: number; cols: number; away: boolean; onOpen: () => void;
}) {
  const mid = (n - 1) / 2;
  const fx = (i % cols) * (tileW + GAP);
  const fy = Math.floor(i / cols) * (tileH + GAP);
  const x = useTransform(p, [0, 1], [(w - tileW) / 2 + (i - mid) * 7, fx]);
  const y = useTransform(p, [0, 1], [0, fy]);
  const rotate = useTransform(p, [0, 1], [(i - mid) * 2.6, 0]);
  return (
    <motion.div className="gl-tile" role="listitem" style={{ x, y, rotate, width: tileW, height: tileH, zIndex: i + 1, visibility: away ? "hidden" : "visible" }}>
      <figure
        className="gl-fig"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
        aria-label={`Open photo ${i + 1} of ${n}: ${g.alt}`}
      >
        <span className="gl-pic"><Image src={g.src} alt={g.alt} fill sizes="(max-width: 640px) 33vw, 160px" draggable={false} /></span>
      </figure>
    </motion.div>
  );
}

type Spot = Box & { opacity: number };

// The photographs, off the grid. Every one is a card the size of the large photo, scaled down to where it belongs: its place in the grid,
// or its place in the hand.
function Deck({ images, first, spots, onDone }: { images: GalleryImage[]; first: number; spots: () => Spot[]; onDone: (last: number) => void }) {
  const reduced = useReducedMotion();
  const n = images.length;
  const root = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(spots);
  const [on, setOn] = useState(first);
  const [last, setLast] = useState(first); // the one being put back travels above the hand, not through it
  const [seen, setSeen] = useState<number[]>([first]);
  const [phase, setPhase] = useState<"open" | "browse" | "close">("open");
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const closing = phase === "close";

  const go = (i: number) => {
    if (closing || i < 0 || i >= n || i === on) return;
    setLast(on); setOn(i); setPhase("browse");
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };
  const close = () => {
    if (closing) return;
    document.body.style.overflow = ""; // first, so the grid is measured where it will be
    setGrid(spots());
    setPhase("close");
  };

  useLayoutEffect(() => {
    const release = holdPage(root.current ? [root.current] : []);
    document.body.style.overflow = "hidden";
    root.current?.focus({ preventScroll: true });
    const onSize = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onSize);
    return () => { document.body.style.overflow = ""; release(); window.removeEventListener("resize", onSize); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(on + 1);
      else if (e.key === "ArrowLeft") go(on - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // The hand sits along the bottom, the large photo fills what is left above it
  const mid = (n - 1) / 2;
  const cardW = vp.w < 640 ? 46 : 72, cardH = (cardW * 4) / 3;
  const bow = mid * mid * cardW * 0.022;
  const handY = vp.h - 30 - bow - cardH / 2;
  const step = Math.min((vp.w - 40 - cardW) / Math.max(1, n - 1), cardW * 0.84);
  const rowY = handY - cardH / 2 - 62;
  const H = Math.round(Math.max(160, Math.min(rowY - 16 - 64, 700, ((vp.w - 40) * 4) / 3)));
  const W = Math.round(H * 0.75);
  const at = (cx: number, cy: number, w: number, rotate: number, opacity = 1) => ({ x: cx - W / 2, y: cy - H / 2, scale: w / W, rotate, opacity });
  const inGrid = (i: number) => at(grid[i].left + grid[i].width / 2, grid[i].top + grid[i].height / 2, grid[i].width, 0, closing ? 1 : grid[i].opacity);
  const inHand = (i: number) => at(vp.w / 2 + (i - mid) * step, handY + (i - mid) ** 2 * cardW * 0.022, cardW, (i - mid) * 3.4);
  const large = at(vp.w / 2, 64 + (rowY - 16 - 64) / 2, W, 0);

  return createPortal(
    <div ref={root} className="gl-lb" role="dialog" aria-modal="true" aria-label="Photos" tabIndex={-1} style={{ pointerEvents: closing ? "none" : "auto" }}>
      <motion.div className="gl-veil" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: reduced ? 0 : 0.8, ease: GLIDE }} />
      {images.map((g, i) => (
        <motion.button
          key={g.src}
          type="button"
          className="gl-card"
          data-on={i === on}
          aria-label={i === on ? `Photo ${i + 1} of ${n}: ${g.alt}` : `Show photo ${i + 1} of ${n}: ${g.alt}`}
          aria-current={i === on}
          style={{ width: W, height: H, zIndex: i === on ? 50 : i === last ? 49 : i + 1 }}
          initial={inGrid(i)}
          animate={closing ? inGrid(i) : i === on ? large : inHand(i)}
          whileHover={!closing && i !== on ? { y: inHand(i).y - 14, transition: { duration: 0.25, ease: "easeOut" } } : undefined}
          transition={{ duration: reduced ? 0 : phase === "browse" ? 0.75 : 0.85, ease: GLIDE, delay: reduced || phase === "browse" ? 0 : Math.abs(i - on) * 0.03 }}
          onAnimationComplete={() => { if (closing && i === (on > mid ? 0 : n - 1)) onDone(on); }}
          onClick={() => go(i)}
        >
          <motion.span
            drag={i === on && !closing ? "x" : false}
            dragSnapToOrigin
            dragElastic={0.9}
            dragMomentum={false}
            onDragEnd={(_, d) => { if (Math.abs(d.offset.x) > 70 || Math.abs(d.velocity.x) > 500) go(on + (d.offset.x < 0 ? 1 : -1)); }}
          >
            <Image src={g.src} alt="" fill sizes="(max-width: 640px) 33vw, 160px" draggable={false} loading="eager" />
            {(seen.includes(i) || Math.abs(i - on) === 1) && <Image src={g.src} alt="" fill sizes="(max-width: 640px) 92vw, 520px" quality={88} draggable={false} loading="eager" />}
          </motion.span>
        </motion.button>
      ))}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: 0.3, delay: closing || reduced ? 0 : 0.6, ease: "easeInOut" }}>
        <button type="button" className="gl-btn gl-lb-close" onClick={close} aria-label="Close"><Close size={16} /></button>
        <div className="gl-lb-ui" style={{ top: rowY }}>
          <button type="button" className="gl-btn" onClick={() => go(on - 1)} disabled={on === 0} aria-label="Previous photo"><ChevronLeft size={16} /></button>
          <span aria-live="polite">{on + 1} / {n}</span>
          <button type="button" className="gl-btn" onClick={() => go(on + 1)} disabled={on === n - 1} aria-label="Next photo"><ChevronRight size={16} /></button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

export default function Gallery({ images }: { images: GalleryImage[] }) {
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(594);
  const [open, setOpen] = useState<number | null>(null);
  const n = images.length;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Progress of the spread: 0 while the gallery is still low on the screen, 1 once it has come up to the middle of it. The spring takes the edges off the scroll.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start 90%", "start 40%"] });
  const spring = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.6 });
  const spread = useMotionValue(1);
  const p = reduced ? spread : spring;

  const cols = w < 480 ? 3 : 4;
  const tileW = Math.floor((w - GAP * (cols - 1)) / cols);
  const tileH = Math.round((tileW * 4) / 3);
  const rows = Math.ceil(n / cols);
  const height = rows * tileH + (rows - 1) * GAP + 4;

  // Where each photo sits right now, by its middle, so one still tilted on its way out of the stack is measured true
  const spots = (): Spot[] => [...(wrap.current?.querySelectorAll(".gl-fig") ?? [])].map((f) => {
    const b = boxOf(f);
    return { left: b.left + (b.width - tileW) / 2, top: b.top + (b.height - tileH) / 2, width: tileW, height: tileH, opacity: Number(getComputedStyle(f).opacity) };
  });
  const done = (last: number) => {
    setOpen(null);
    requestAnimationFrame(() => wrap.current?.querySelectorAll<HTMLElement>(".gl-fig")[last]?.focus({ preventScroll: true }));
  };

  return (
    <div className="gl">
      <style>{CSS}</style>
      <div ref={wrap} className="gl-grid" role="list" aria-label="Photographs" style={{ height }}>
        {images.map((g, i) => (
          <Tile key={g.src} i={i} n={n} g={g} p={p} w={w} tileW={tileW} tileH={tileH} cols={cols} away={open !== null} onOpen={() => setOpen(i)} />
        ))}
      </div>

      {open !== null && <Deck images={images} first={open} spots={spots} onDone={done} />}
    </div>
  );
}
