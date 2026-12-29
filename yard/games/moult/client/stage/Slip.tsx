// The slip a lord inside the suit has beside his part of it: his health on it, on the ground that everybody's is on, and his sign over it, and a line in ink to his face.

import { INK } from "../inks.ts";
import type { Placed } from "../table.tsx";
import { footOf } from "./places.ts";

/** How far off his face the line ends, px. */
const SHORT = 13;

export function Slip(props: { readonly f: Placed; /** Where they fight. */ readonly ground: string; /** How many rows of words are under his health. */ readonly rows: number; readonly phone: boolean; /** Nothing plays: the line is there only then, for the suit goes about and it does not. */ readonly still: boolean }) {
  const { plate: p, face, intent } = props.f;
  if (face === undefined) return null;
  const right = p.x > face.x, x0 = right ? p.x - 7 : p.x + p.w + 7, y0 = intent.y + 18, long = Math.hypot(face.x - x0, face.y - y0), k = Math.max(0, 1 - SHORT / Math.max(1, long));
  const x1 = x0 + (face.x - x0) * k, y1 = y0 + (face.y - y0) * k, box = { x: Math.min(x0, x1) - 4, y: Math.min(y0, y1) - 4, w: Math.abs(x1 - x0) + 8, h: Math.abs(y1 - y0) + 8 };
  const line = { x1: x0 - box.x, y1: y0 - box.y, x2: x1 - box.x, y2: y1 - box.y, strokeLinecap: "round" as const };
  return (
    <div aria-hidden="true" style={{ pointerEvents: "none" }}>
      <svg width={box.w} height={box.h} style={{ position: "absolute", left: box.x, top: box.y, opacity: props.still ? 1 : 0, transition: "opacity 140ms" }}>
        <line {...line} stroke="var(--chip)" strokeWidth={4.5} />
        <line {...line} stroke="var(--chip-frame)" strokeWidth={1.75} />
        <circle cx={line.x2} cy={line.y2} r={3} fill="var(--chip-frame)" stroke="var(--chip)" strokeWidth={1.25} />
      </svg>
      <div style={{ position: "absolute", boxSizing: "border-box", left: p.x - 5, top: p.y - 2, width: p.w + 10, height: (props.phone ? 23 : 28) + props.rows * (props.phone ? 16 : 21), background: footOf(props.ground), border: `1.5px solid ${INK.iron}` }} />
    </div>
  );
}
