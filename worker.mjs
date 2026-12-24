// The site as OpenNext builds it, plus byte ranges for the videos: Cloudflare's static files ignore them, and iPhones refuse to play a video without them.
// Only .mp4 addresses come through here first (run_worker_first in wrangler.jsonc); other static files still come straight from the edge.
import site from "./.open-next/worker.js";
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

async function video(request, env) {
  const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: [...request.headers].filter(([k]) => k !== "range") }));
  if (res.status !== 200 || !res.body) return res;
  const h = new Headers(res.headers);
  h.set("accept-ranges", "bytes");
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers: h });
  const buf = await res.arrayBuffer(), n = buf.byteLength;
  const from = m[1] ? +m[1] : Math.max(0, n - +m[2]);
  const to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from >= n || from > to) return new Response(null, { status: 416, headers: { "content-range": `bytes */${n}` } });
  h.set("content-range", `bytes ${from}-${to}/${n}`);
  h.set("content-length", String(to - from + 1));
  return new Response(buf.slice(from, to + 1), { status: 206, headers: h });
}

export default {
  fetch(request, env, ctx) {
    return new URL(request.url).pathname.endsWith(".mp4") ? video(request, env) : site.fetch(request, env, ctx);
  },
};
