import Image from "next/image";
import type { CSSProperties } from "react";
import type { Screen } from "@/lib/screens";

const GAP = 16;

// The width of each column, so that every column in the row ends at the same height while each picture keeps its own shape.
function widths(row: Screen[][]) {
  const tall = row.map((col) => col.reduce((s, p) => s + p.height / p.width, 0));
  const inner = row.map((col) => (col.length - 1) * GAP);
  const sum = tall.reduce((s, t) => s + 1 / t, 0);
  const spare = tall.reduce((s, t, i) => s + inner[i] / t, 0) - (row.length - 1) * GAP;
  return tall.map((t, i) => `calc(${(100 / sum / t).toFixed(4)}% + ${((spare / sum - inner[i]) / t).toFixed(3)}px)`);
}

// Whole screens with no device around them. Nothing here is ever cropped.
export function Screens({ rows }: { rows: Screen[][][] }) {
  const phonesOnly = rows.flat(2).every((p) => p.phone);
  return (
    <div className={phonesOnly ? "co-screens co-screens-app" : "co-screens"}>
      <style>{css}</style>
      {rows.map((row, r) => {
        const w = widths(row);
        return (
          <div key={r} className="co-screens-row">
            {row.map((col, i) => (
              <div key={col[0].src} className="co-screens-col" style={{ "--w": w[i] } as CSSProperties}>
                {col.map((p) => <Image key={p.src} className={p.phone ? "co-screen-phone" : undefined} src={p.src} alt={p.alt} width={p.width} height={p.height} unoptimized loading="lazy" />)}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

const css = `
  .co-screens { display: grid; gap: ${GAP}px; }
  .co-screens-row { display: flex; gap: ${GAP}px; align-items: flex-start; }
  .co-screens-col { display: grid; gap: ${GAP}px; flex: none; width: var(--w); }
  .co-screens img { display: block; width: 100%; height: auto; border-radius: 6px; outline: 1px solid rgba(127, 127, 127, 0.18); outline-offset: -1px; }
  /* On a phone the wide screens take the full width and the phone screens sit two by two */
  @media (max-width: 640px) {
    .co-screens { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; grid-auto-flow: dense; }
    .co-screens-row, .co-screens-col { display: contents; }
    .co-screens img { grid-column: 1 / -1; }
    .co-screens img.co-screen-phone { grid-column: auto; }
    .co-screens-app { grid-template-columns: minmax(0, 1fr); }
  }
`;
