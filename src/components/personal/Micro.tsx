"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Copy, Checkmark } from "@carbon/icons-react";

// Small touches for the personal site: a hairline that fills as you read, a click-to-copy email with a confirmation, and the local time where I am.

// A 1px purple line along the top of the page that grows with the scroll.
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  if (reduced) return null;
  return <motion.div aria-hidden="true" className="mi-progress" style={{ scaleX: x }} />;
}

// Copies the address; the icon turns into a tick and a small "Copied" appears for a moment.
export function CopyEmail({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); } catch { window.location.href = `mailto:${value}`; }
  };
  return (
    <button type="button" className="mi-copy" onClick={copy} aria-label={done ? "Email address copied" : "Copy email address"}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "ok" : "cp"} className="mi-copy-i" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.16 }}>
          {done ? <Checkmark size={16} /> : <Copy size={16} />}
        </motion.span>
      </AnimatePresence>
      <span className="mi-copy-t" aria-live="polite">{done ? "Copied" : ""}</span>
    </button>
  );
}

// "Ibadan, 14:32": the time there, with a soft pulse. Drawn only on the client so the server and browser never disagree.
export function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date()));
    f();
    const id = setInterval(f, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="mi-time" style={{ visibility: t ? "visible" : "hidden" }}>
      <i className="mi-pulse" aria-hidden="true" />
      Ibadan, {t || "00:00"} local time
    </p>
  );
}

export const MICRO_CSS = `
  .mi-progress { position: fixed; top: 0; left: 0; right: 0; height: 1px; background: var(--accent-purple); transform-origin: 0 50%; z-index: 9500; pointer-events: none; }
  .pp-strip-list li { display: flex; align-items: center; gap: 8px; }
  .pp-strip-list li > a { flex: 1; min-width: 0; }
  .mi-copy { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 4px; border: 0; background: none; color: #fff; opacity: 0.6; cursor: pointer; font-family: var(--font-inter); font-size: 12px; transition: opacity 0.25s ease; }
  .mi-copy:hover, .mi-copy:focus-visible { opacity: 1; }
  .mi-copy-i { display: inline-flex; }
  .mi-copy-t { position: absolute; right: 0; bottom: calc(100% + 2px); white-space: nowrap; pointer-events: none; }
  .mi-time { margin-top: 14px; display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-inter); font-size: 13px; color: rgba(255, 255, 255, 0.92); font-variant-numeric: tabular-nums; }
  .mi-pulse { position: relative; width: 6px; height: 6px; border-radius: 50%; background: #fff; }
  .mi-pulse::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: #fff; animation: miPulse 2.4s ease-out infinite; }
  @keyframes miPulse { 0% { transform: scale(1); opacity: 0.55; } 100% { transform: scale(3.2); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .mi-pulse::after { animation: none; } }
`;
