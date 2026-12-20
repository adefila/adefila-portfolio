"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SpecLabel from "@/components/SpecLabel";
import ProjectCards from "@/components/personal/ProjectCards";
import type { Card } from "@/components/personal/ProjectCards";
import { devProjects } from "@/components/Projects";
import { useLang } from "@/context/LangContext";

// Work for the business site (web.adefilasamuel.com), as cards: the title sits on the picture and the picture softens under it.
// Two tabs: websites built for clients (each opens the live site), and concept websites designed and built on my own to show a direction.
// All pictures are real desktop captures taken at 2x (2880 x 1800) in /public/work, shown as they are so they stay sharp.
const CLIENT: [string, string][] = [
  ["DLP Africa", "dlp-africa"], ["The Initial", "the-initial"], ["BindHQ", "bindhq"],
  ["Leadopo", "leadopo"], ["Upside ESG", "upside-esg"], ["VPA London", "vpa-london"],
  ["Alyssa Corso", "alyssa-corso"], ["The Prime Media", "prime-media"],
];

const CONCEPTS: Card[] = [
  { key: "paver-pro", title: "Paver Pro", note: "Outdoor construction", year: "2026", image: "/work/paver-pro.webp" },
  { key: "datum", title: "Datum Build", note: "Contractor, West Africa", year: "2026", image: "/work/datum-build.webp", href: "https://datum-build.samuel-cb7.workers.dev/", external: true },
  { key: "calder", title: "Calder Health", note: "Telehealth", year: "2026", image: "/work/calder-health.webp", href: "https://calder-health.samuel-cb7.workers.dev/", external: true },
  { key: "talon", title: "Talon Tyres", note: "Automotive e-commerce", year: "2026", image: "/work/talon-tyres.webp", href: "https://talon-tyres.samuel-cb7.workers.dev/", external: true },
  { key: "triadra", title: "Triadra", note: "B2B SaaS, security", year: "2026", image: "/work/triadra.webp", href: "https://triadra.framer.ai/", external: true },
  { key: "duefold", title: "Duefold", note: "AI collections agent", year: "2026", image: "/work/duefold.webp", href: "https://duefold.framer.ai/", external: true },
];

const TABS = [
  { id: "client", key: "biz.work.tab1" },
  { id: "concept", key: "biz.work.tab2" },
] as const;

const CSS = `
  .bw-tabs { display: flex; gap: 28px; margin: 0 0 32px; }
  .bw-tab { position: relative; padding: 0 0 10px; border: 0; background: none; cursor: pointer; font-family: var(--font-inter); font-weight: 600; font-size: 13px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--fg-muted); transition: color 0.3s ease; }
  .bw-tab[aria-selected="true"], .bw-tab:hover { color: var(--fg); }
  .bw-line { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--accent-purple); }
  .bw-grid .pc-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .bw-more { display: none; }
  @media (max-width: 760px) {
    .bw-grid .pc-list { grid-template-columns: 1fr; gap: 12px; }
    .bw-grid:not(.is-open) .pc-list > li:nth-of-type(n+4) { display: none; }
    .bw-more { display: block; width: 100%; margin-top: 12px; padding: 15px 20px; background: #fff; border: 0.8px solid var(--line); cursor: pointer; font-family: var(--font-inter); font-weight: 600; font-size: 12.5px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--fg); }
    .bw-more:hover { background: #f1eafe; }
  }
`;

export default function BusinessWork() {
  const { t: tr } = useLang();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("client");
  const [open, setOpen] = useState(false); // phones: three cards first, the rest after "See more"
  const client: Card[] = CLIENT.map(([t, slug]) => ({ p: devProjects.find((x) => x.title === t), slug }))
    .filter((x): x is { p: (typeof devProjects)[number]; slug: string } => !!x.p)
    .map(({ p, slug }) => ({ key: p.title, title: p.title, note: p.tags[0], year: p.year, image: `/work/${slug}.webp`, href: p.href !== "#" ? p.href : undefined, external: true }));

  return (
    <section id="work" style={{ width: "100%", padding: "80px 20px", background: "var(--bg)" }}>
      <style>{CSS}</style>
      <div style={{ maxWidth: 1160, margin: "0 auto" }}>
        <SpecLabel text={tr("biz.work.label")} />
        <h2 data-reveal style={{ fontFamily: "var(--font-poppins)", fontWeight: 400, fontSize: "clamp(28px, 3.5vw, 48px)", letterSpacing: "-0.03em", lineHeight: 1.05, color: "var(--fg)", marginBottom: 32 }}>
          {tr("biz.work.h")}
        </h2>
        <div className="bw-tabs" role="tablist" aria-label="Kinds of work">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className="bw-tab" onClick={() => { setTab(t.id); setOpen(false); }}>
              {tr(t.key)}
              {tab === t.id && <motion.span layoutId="bw-line" className="bw-line" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            </button>
          ))}
        </div>
        <div className={open ? "bw-grid is-open" : "bw-grid"}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
              <ProjectCards cards={tab === "client" ? client : CONCEPTS} />
            </motion.div>
          </AnimatePresence>
          {!open && (tab === "client" ? client : CONCEPTS).length > 3 && <button type="button" className="bw-more" onClick={() => setOpen(true)}>{tr("biz.work.more")}</button>}
        </div>
      </div>
    </section>
  );
}
