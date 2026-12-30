import { NextResponse } from "next/server";

// The GitHub contribution calendar for the personal site, read from the public profile page
// (github.com/users/adefila/contributions) and handed over as a small list of days, so the
// browser never talks to GitHub itself. English only, like the rest of the personal site.

export const dynamic = "force-dynamic";

const USER = "adefila";
// github.com and api.github.com sit behind the same CDN, so the location header is relative and the
// page bodies only match an edge on github's own network. The header points at the API origin.
const ROUTE = { "X-Route": "https://api.github.com" };
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const REVALIDATE = 60 * 60; // an hour on the CDN
const CORS_HEADERS = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" };

// One day of the calendar: [date, level 0-4, contribution count when GitHub shows it]
export type GitHubDay = [string, number, number | null];
export type GitHubActivity = {
  user: string;
  contributions: GitHubDay[];
  repos: number | null;
  joined: string | null;
  source: "github" | "none";
};

// Kept in memory only (per instance), to serve a stale copy if GitHub is down.
let lastGood: GitHubActivity | null = null;

async function fetchProfile(path: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "adefilasamuel.com", ...ROUTE },
      cache: "force-cache",
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// Cells look like <td ... data-date="YYYY-MM-DD" id="contribution-day-component-<row>-<col>" data-level="0-4">;
// the <tool-tip for="..."> elements carry the counts ("3 contributions on December 2nd.").
async function fetchContributions(): Promise<GitHubDay[] | null> {
  try {
    const res = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { Accept: "text/html", "User-Agent": BROWSER_UA, ...ROUTE },
      cache: "force-cache",
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const counts = new Map<string, number>();
    for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>(\d+) contributions? on /g)) {
      counts.set(m[1], Number(m[2]));
    }
    const days: GitHubDay[] = [];
    for (const m of html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
      const tag = m[0];
      const id = tag.match(/id="(contribution-day-component-\d+-\d+)"/)?.[1];
      const level = tag.match(/data-level="(\d)"/)?.[1];
      if (!level) continue;
      days.push([m[1], Number(level), id ? (counts.get(id) ?? null) : null]);
    }
    return days.length ? days : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const [contributions, profile] = await Promise.all([
    fetchContributions(),
    // One call gives both the account age and the public repo count
    fetchProfile(`/users/${USER}`),
  ]);
  if (contributions) {
    lastGood = {
      user: USER,
      contributions,
      repos: typeof profile?.public_repos === "number" ? profile.public_repos : null,
      joined: typeof profile?.created_at === "string" ? profile.created_at.slice(0, 10) : null,
      source: "github",
    };
  }
  if (lastGood) return NextResponse.json(lastGood, { headers: CORS_HEADERS });
  return NextResponse.json({ user: USER, contributions: [], repos: null, joined: null, source: "none" } satisfies GitHubActivity, { headers: { "Cache-Control": "no-store" } });
}
