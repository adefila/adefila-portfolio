"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "@carbon/icons-react";
import { devProjects } from "@/components/Projects";
import { Columns, Shot, TILE_CSS } from "@/components/WorkTiles";
import type { Tile } from "@/components/WorkTiles";
import { useLang } from "@/context/LangContext";

// Work for the business site (web.adefilasamuel.com), in the same tiles as the personal site: room pictures where they exist and studio shots for the rest, in two uneven columns, and the
// real website scrolling in place of the shot while it is pointed at (or mid-screen on a phone). Each opens the live site.
// Client websites only, then Again, my own concept, whose line says so.
const LAPTOP = (title: string) => `The ${title} website on a laptop`;
const WORK: { title: string; line?: string; href?: string; wide?: boolean; tile: Tile }[] = [
  { title: "DLP Africa", line: "biz.work.dlp", tile: { shot: "/projects/rooms/dlp-table.webp", alt: "The DLP Africa website on a laptop, with a phone beside it, on a round wooden table next to a teal sofa", live: { page: "dlp-africa" } } },
  { title: "The Initial", line: "biz.work.initial", tile: { shot: "/projects/rooms/initial-desk.webp", alt: "The Initial's landing page on a laptop and a phone, on a dark wooden desk with a lamp on", live: { page: "the-initial" } } },
  { title: "Leadopo", line: "biz.work.leadopo", tile: { shot: "/projects/rooms/leadopo-chair.webp", alt: "Leadopo's home page on a laptop, resting on a blue velvet armchair", live: { page: "leadopo" } } },
  { title: "BindHQ", line: "biz.work.bindhq", tile: { shot: "bindhq", alt: LAPTOP("BindHQ"), live: { page: "bindhq" } } },
  { title: "Upside ESG", tile: { shot: "upside-esg", alt: LAPTOP("Upside ESG"), live: { page: "upside-esg" } } },
  { title: "VPA London", tile: { shot: "vpa-london", alt: LAPTOP("VPA London"), live: { page: "vpa-london" } } },
  { title: "Alyssa Corso", tile: { shot: "alyssa-corso", alt: LAPTOP("Alyssa Corso"), live: { page: "alyssa-corso" } } },
  { title: "The Prime Media", tile: { shot: "prime-media", alt: LAPTOP("Prime Media"), live: { page: "prime-media" } } },
  { title: "Again", line: "biz.work.again", wide: true, href: "https://again-website.samuel-cb7.workers.dev/", tile: { shot: "again", alt: "The Again wordmark painted in red on a gym wall", live: { film: "https://again-website.samuel-cb7.workers.dev/film/again.mp4" } } },
];

const CSS = `
  .bw a.fw-item { display: block; text-decoration: none; }
  .bw-more { display: none; }
  /* phones: four clients and Again first, the rest when asked for */
  @media (max-width: 640px) {
    .bw:not([data-all="true"]) .bw-later { display: none !important; }
    .bw:not([data-all="true"]) .bw-more { display: block; order: 8; width: 100%; margin-bottom: 40px; padding: 15px 20px; background: #fff; border: 0.8px solid var(--line); cursor: pointer; font-family: var(--font-inter); font-weight: 600; font-size: 12.5px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--fg); }
  }
`;

export default function BusinessWork() {
  const { t: tr } = useLang();
  const [all, setAll] = useState(false);
  const item = (w: (typeof WORK)[number]) => {
    const p = devProjects.find((x) => x.title === w.title);
    return (
      <motion.a key={w.title} className={`fw-item${WORK.indexOf(w) > 3 && !w.wide ? " bw-later" : ""}`} href={w.href ?? p?.href} target="_blank" rel="noopener noreferrer" style={{ "--n": WORK.indexOf(w) } as React.CSSProperties}
        initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -6% 0px" }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
        <Shot tile={w.tile} half={!w.wide} />
        <span className="fw-cap"><b>{w.title}</b><i>{tr("biz.work.visit")} <ArrowUpRight size={16} /></i><span>{w.line ? tr(w.line) : p?.tags[0]}</span></span>
      </motion.a>
    );
  };
  const pairs = WORK.filter((w) => !w.wide);
  return (
    <section id="work" className="bw" data-all={all} style={{ width: "100%", padding: "80px 20px 24px", background: "var(--bg)" }}>
      <style>{TILE_CSS + CSS}</style>
      <div style={{ maxWidth: 1160, margin: "0 auto" }}>
        <h2 data-reveal style={{ fontFamily: "var(--font-poppins)", fontWeight: 400, fontSize: "clamp(28px, 3.5vw, 48px)", letterSpacing: "-0.03em", lineHeight: 1.05, color: "var(--fg)", marginBottom: 40 }}>
          {tr("biz.work.h")}
        </h2>
        <Columns>{[[...pairs.filter((_, i) => i % 2 === 0).map(item), <button key="more" type="button" className="bw-more" onClick={() => setAll(true)}>{tr("biz.work.more")}</button>], pairs.filter((_, i) => i % 2 === 1).map(item)]}</Columns>
        {WORK.filter((w) => w.wide).map(item)}
      </div>
    </section>
  );
}
