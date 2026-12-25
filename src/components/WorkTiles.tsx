"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

// The work tiles both sites share: a studio shot that gives way to the real thing, and the two uneven columns they sit in.
const H = "/projects/home/";
// A shot is a file in projects/home, or a full path of its own
export const shotSrc = (shot: string) => (shot.startsWith("/") ? shot : `${H}${shot}.webp`);
const LIVE = "/projects/live/";

export function Pic({ src, alt, w, h, className, eager }: { src: string; alt: string; w: number; h: number; className?: string; eager?: boolean }) {
  return <Image src={src} alt={alt} width={w} height={h} className={className} unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />;
}

export type Tile = { shot: string; alt: string; tall?: boolean; cover?: string; live?: { page: string } | { screens: string[] } | { film: string } };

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

export function Shot({ tile, half, held }: { tile: Tile; half?: boolean; held?: boolean }) {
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
      <Pic src={shotSrc(tile.shot)} alt={tile.alt} w={w} h={h} />
      {asked && tile.live && <Live live={tile.live} on={on && !held} />}
    </div>
  );
}

// Two columns; the right one drifts against the scroll, so the pictures slide past each other
export function Columns({ children }: { children: [ReactNode, ReactNode] }) {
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

export const TILE_CSS = `
  .fw-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding-bottom: 40px; }
  .fw-col-b { padding-top: 104px; }
  .fw-item { padding-bottom: 56px; min-width: 0; }
  .fw-cap { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 20px; align-items: baseline; width: 100%; margin-top: 14px; padding: 0; border: 0; background: none; text-align: left; font-family: var(--font-inter); font-size: 15px; line-height: 1.45; letter-spacing: -0.15px !important; text-transform: none !important; color: var(--fg); cursor: pointer; }
  .fw-cap b { font-weight: 500; font-size: 17px; }
  .fw-cap span { grid-column: 1 / -1; color: var(--fg-secondary); }
  .fw-cap i { font-style: normal; font-size: 14px; color: var(--accent-purple); display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
  .fw-cap i svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .fw-item:hover .fw-cap i svg { transform: translate(2px, -2px); }

  .fw-pic { position: relative; overflow: hidden; border-radius: 6px; aspect-ratio: 1880 / 1116; background: #d3ccc2; cursor: pointer; }
  .fw-pic > img { display: block; width: 100%; height: 100%; object-fit: cover; }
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
  /* phones: one column, in the order of the list */
  @media (max-width: 640px) {
    .fw-cols { display: flex; flex-direction: column; gap: 0; padding-bottom: 0; }
    .fw-col { display: contents; }
    .fw-item { order: var(--n); padding-bottom: 40px; }
  }
`;
