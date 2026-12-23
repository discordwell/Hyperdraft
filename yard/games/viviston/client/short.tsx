// What she has not got of a price: containers with nothing behind their doors, a drop that is not full. Both are shut and
// whole until somebody asks for the thing all the same (`move/refuse.ts`). (Asked for so, 2026-12-23.)

import type { CSSProperties } from "react";
import type { Observation } from "../rules/observe.ts";
import type { Use } from "../rules/types.ts";
import { Box } from "./marks.tsx";

/** So much of it is asked, and so much she has; or she has a rack too few to give one. */
export type Short = { readonly of: "containers" | "blood"; readonly n: number; readonly have: number } | { readonly of: "racks" };
/** What it is that she cannot give of these; null: nothing one could draw. */
export function shortOf(obs: Pick<Observation, "containers" | "blood" | "lights" | "dark">, pays: readonly Use[]): Short | null {
  for (const u of pays) {
    const n = Number(u["n"] ?? 0);
    if (u.v === "pay" && n > obs.containers) return { of: "containers", n, have: obs.containers };
    const blood = u.v === "hurt" ? n : u.v === "days" ? Math.max(0, n - obs.lights) * obs.dark : 0;
    if (blood >= obs.blood) return { of: "blood", n: blood, have: obs.blood };
    if (u.v === "racks" && n < 0) return { of: "racks" };
  }
  return null;
}

/** The very containers it takes, which are the last in her racks; those she has not got come after hers. */
export const Price = ({ n, have, racks, size }: { readonly n: number; readonly have: number; readonly racks: number; readonly size: number }) => <span className="hf-price" data-poor={n > have}><span>{Array.from({ length: n }, (_, i) => <Box key={i} i={n > have ? i : have - 1 - i} racks={racks} size={size} lacks={i >= have} />)}</span></span>;

const DROP = "M24 4C31 15 38 22 38 31A14 14 0 0 1 10 31C10 22 17 15 24 4Z";
/** The blood it asks for: it drains to what she can give, and the last of it she never can. */
const Drop = ({ n, have, size }: { readonly n: number; readonly have: number; readonly size: number }) => (
  <span className="hf-price" data-poor="true"><svg className="hf-drop" viewBox="8 2 32 45" width={size * 0.71} height={size} aria-hidden="true" style={{ "--left": `${Math.round(100 - 92 * Math.min(1, (have - 1) / n))}%` } as CSSProperties}>
    <path d={DROP} fill="#1c0b12" stroke="#d98a99" strokeWidth={2.2} /><path className="hf-drains" d={DROP} fill="#c23a5e" />
  </svg></span>
);
/** What is asked, drawn beside the words that ask for it. */
export const Asks = ({ short, racks, size }: { readonly short: Short | null; readonly racks: number; readonly size: number }) => short === null || short.of === "racks" ? null : short.of === "blood" ? <Drop {...short} size={size * 1.2} /> : <Price {...short} racks={racks} size={size} />;

export const SHORT_CSS = `
.hf-price { flex: none; } .hf-price > span { display: flex; gap: 5px; } .hf[data-form="phone"] .hf-price > span { gap: 2px; }
.hf-price [data-lacks="true"] { overflow: visible; opacity: .5; } .hf-price[data-open] [data-lacks="true"] { opacity: 1; }
.hf-leaf { transform-box: fill-box; transform-origin: 0 50%; } .hf-leaf[data-side="1"] { transform-origin: 100% 50%; }
.hf-price[data-open] .hf-leaf { transform: scaleX(-.3); } .hf-price[data-open] .hf-drains { clip-path: inset(var(--left) 0 0 0); }
/* Beside words it is only seen once it was asked for, and moves none of them. */
:is(.hf-answer, .hf-takes) .hf-price { position: absolute; margin-left: .7em; opacity: 0; } :is(.hf-answer, .hf-takes) .hf-price:has(.hf-drop) { margin-top: -.2em; } :is(.hf-answer, .hf-takes) .hf-price[data-open] { opacity: 1; }
/* A rack shuts: a lid from above and one from below. */
.hf-bar .hf-rack::before, .hf-bar .hf-rack::after { content: ""; position: absolute; z-index: 1; left: 0; right: 0; top: 0; height: 50%; background: linear-gradient(180deg, #55656b, #2c373c); transform: scaleY(0); transform-origin: 50% 0; } .hf-bar .hf-rack::after { top: 50%; background: linear-gradient(0deg, #39474d, #202a2e); transform-origin: 50% 100%; }
.hf-hand > path { transform-box: fill-box; transform-origin: 50% 100%; }
`;
