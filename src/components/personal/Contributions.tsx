"use client";
import { useEffect, useMemo, useState } from "react";

// A live shot of the GitHub contribution calendar (github.com/adefila), from /api/github.
// English only, like the rest of the personal site. When GitHub cannot be reached the route
// answers 204 and the block simply stays out of the page.

type Day = [date: string, level: number, count: number | null];
type Activity = { user: string; contributions: Day[]; repos: number | null; joined: string | null; source: string };

const GH = "https://github.com/adefila";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CSS = `
  .gh-meta { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .gh-avatar { width: 40px; height: 40px; border-radius: 50%; flex: none; object-fit: cover; }
  .gh-line { font-family: var(--font-inter); font-size: 15px; line-height: 1.5; letter-spacing: -0.15px; color: var(--fg); }
  .gh-line em { font-style: normal; color: var(--fg-muted); }
  .gh-scroll { overflow-x: auto; padding-bottom: 8px; scrollbar-width: thin; scrollbar-color: var(--gh-thumb) transparent; }
  .gh-scroll::-webkit-scrollbar { height: 6px; }
  .gh-scroll::-webkit-scrollbar-track { background: transparent; }
  .gh-scroll::-webkit-scrollbar-thumb { background: var(--gh-thumb); border-radius: 99px; }
  .gh-scroll::-webkit-scrollbar-thumb:hover { background: var(--gh-thumb-hover); }
  .gh-scroll::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
  .gh-grid { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, auto); grid-auto-columns: minmax(7px, 1fr); gap: var(--gh-g); width: 100%; }
  .gh-months { position: relative; height: 16px; margin-bottom: 5px; font-family: var(--font-inter); font-size: 11px; color: var(--fg-muted); }
  .gh-months span { position: absolute; top: 0; }
 .gh-day { width: 100%; aspect-ratio: 1; border-radius: 2px; background: var(--gh-0); }
  .gh-day[data-l="1"] { background: var(--gh-1); }
  .gh-day[data-l="2"] { background: var(--gh-2); }
  .gh-day[data-l="3"] { background: var(--gh-3); }
  .gh-day[data-l="4"] { background: var(--gh-4); }
  .gh-legend { display: flex; align-items: center; gap: 4px; margin-top: 12px; font-family: var(--font-inter); font-size: 11px; color: var(--fg-muted); }
  .gh-legend .gh-day { display: inline-block; width: 8px; height: 8px; }
  .gh-legend span:first-child { margin-right: 4px; }
  .gh-legend span:last-child { margin-left: 4px; }
  @media (max-width: 640px) { .gh-scroll { margin-right: -20px; padding-right: 20px; } }
`;

// --gh-0..4 are set in PP_CSS below the component's own rules via inline vars on the wrapper; the palette lives here.
const PALETTE = `
  .gh-vars { --gh-0: var(--line); --gh-1: #ddd0fb; --gh-2: #b094f6; --gh-3: #8455ec; --gh-4: #6d28d9; --gh-g: 3px; --gh-thumb: color-mix(in srgb, var(--fg) 22%, transparent); --gh-thumb-hover: var(--accent-purple, #6d28d9); }
  [data-theme="dark"] .gh-vars { --gh-0: rgba(255, 255, 255, 0.09); --gh-1: #2e2350; --gh-2: #4c3594; --gh-3: #7a56e0; --gh-4: #b594ff; }
`;

const startOfWeek = (iso: string) => {
  const t = Date.parse(`${iso}T00:00:00Z`);
  const d = new Date(t);
  d.setUTCDate(d.getUTCDate() - d.getUTCDay()); // Sunday, the first row of GitHub's grid
  return d.getTime();
};

const labelFor = (d: Day) => {
  const date = new Date(`${d[0]}T00:00:00Z`);
  const day = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
  return d[2] === 0 ? `No contributions on ${day}` : `${d[2] ?? (d[1] > 0 ? "Some" : "No")} ${d[2] === 1 ? "contribution" : "contributions"} on ${day}`;
};

export default function Contributions() {
  const [data, setData] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/github", { signal: ctl.signal })
      .then((r) => (r.status === 204 ? null : r.json()))
      .then((j: Activity | null) => {
        if (j && j.source === "github" && j.contributions.length) setData(j);
        else setFailed(true);
      })
      .catch((e: { name?: string }) => {
        // The cleanup aborts the request when React re-runs this effect in development; that is not a failure
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctl.abort();
  }, []);

  const layout = useMemo(() => {
    if (!data) return null;
    const days = [...data.contributions].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const first = startOfWeek(days[0][0]);
    const weeks = Math.floor((startOfWeek(days[days.length - 1][0]) - first) / (7 * 86400000)) + 1;
    const total = days.reduce((a, d) => a + (d[2] ?? 0), 0);
    const counted = days.some((d) => d[2] !== null);
    // Month initials above the column where each month starts
    const months: { col: number; label: string }[] = [];
    let lastMonth = -1;
    for (const d of days) {
      const date = new Date(`${d[0]}T00:00:00Z`);
      const m = date.getUTCMonth();
      const col = Math.round((startOfWeek(d[0]) - first) / (7 * 86400000));
      if (m !== lastMonth && (months.length === 0 || col > months[months.length - 1].col)) {
        months.push({ col, label: MONTHS[m] });
        lastMonth = m;
      } else if (m !== lastMonth) lastMonth = m;
    }
    return { days, weeks, total, counted, months };
  }, [data]);

  if (failed || !data || !layout) return null;

  const { days, total, counted, months } = layout;

  return (
    <div className="gh-vars">
      <style>{CSS}</style>
      <style>{PALETTE}</style>
      <div className="gh-meta">
        {/* eslint-disable-next-line @next/next/no-img-element -- 40px avatar from GitHub, same size as the source */}
        <img className="gh-avatar" src="https://avatars.githubusercontent.com/u/74382772?v=4" alt="Samuel on GitHub" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" />
        <p className="gh-line">
          <a className="pp-link" href={GH} target="_blank" rel="noopener noreferrer">adefila</a> on GitHub:{" "}
          {counted ? <>{total.toLocaleString("en-US")} contributions in the last year</> : "contribution calendar"}
          {data.repos !== null && <> <em>&middot; {data.repos} public repositories</em></>}
          {data.joined && <> <em>&middot; since {data.joined.slice(0, 4)}</em></>}
        </p>
      </div>
      <div className="gh-scroll">
        <div className="gh-months" aria-hidden="true">
          {months.map((m) => <span key={`${m.label}-${m.col}`} style={{ left: `${(m.col / layout.weeks) * 100}%` }}>{m.label}</span>)}
        </div>
        <div className="gh-grid" role="img" aria-label={`GitHub contribution calendar for adefila: ${counted ? `${total.toLocaleString("en-US")} contributions in the last year` : `${days.length} days`}`}>
          {days.map((d) => (
            <span key={d[0]} className="gh-day" data-l={d[1]} title={labelFor(d)} />
          ))}
        </div>
      </div>
      <div className="gh-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => <span key={l} className="gh-day" data-l={l} />)}
        <span>More</span>
      </div>
    </div>
  );
}
