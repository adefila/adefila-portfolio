// The one movement everything on this page opens and closes with: slow to leave, quick through the middle, slow to arrive
export const GLIDE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export type Box = { left: number; top: number; width: number; height: number };
export const boxOf = (el: Element): Box => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
export const screenBox = (): Box => ({ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight });
export const between = (a: Box, b: Box, t: number): Box => ({ left: a.left + (b.left - a.left) * t, top: a.top + (b.top - a.top) * t, width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t });
export const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

// Everything on the page except `keep` goes out of reach; the returned function gives it back
export function holdPage(keep: Element[]) {
  const others = [...document.body.children].filter((el) => !keep.includes(el) && !el.hasAttribute("inert") && !["SCRIPT", "STYLE"].includes(el.tagName));
  others.forEach((el) => el.setAttribute("inert", ""));
  return () => others.forEach((el) => el.removeAttribute("inert"));
}
