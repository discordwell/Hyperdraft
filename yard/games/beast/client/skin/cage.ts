// The cage, in steel: the one open cage of a fight, the cell it is once its door has shut, and the gate a burst throws off
// it. Round bars under the room's cold lamps, each with its one highlight; bevelled rails, riveted where the bars meet
// them; a soft shadow on the floor under it. No ink line: the cast and the room it stands among have none, and it stays the
// brightest metal in the room (the coordinator, 2026-12-23). Every part is strokes laid one on another along its own middle,
// so a bowed bar is as round as a straight one, and nothing here has an id: many cells stand on a page at once.

import type { CageBent, Rods } from "../shape.tsx";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { box, ellipse, fine, flat, n, poly, svg } from "../lines.ts";
import { PALETTE } from "../skin.tsx";
import { DEEP_CELLS } from "./brush.ts";

/** One coat of a part: its ink, its share of the part's width, and how far to the light (less than 0) or from it it lies. */
type Coat = readonly [ink: string, share: number, off: number];
/** Steel under the lamps of the room it stands in (`litBy`), the Deep Cells' where no room says. */
const lit = (ink: string, share = 15): string => `color-mix(in srgb, ${ink}, var(--lamp, ${DEEP_CELLS.light}) ${share}%)`;
const DARK = lit("#273347"), EDGE = "#f8fcfd";
const ROUND: readonly Coat[] = [[DARK, 1, 0], [lit("#5e7487"), 0.86, -0.03], [lit("#a0aeba"), 0.64, -0.07], [lit("#dfdde0"), 0.38, -0.11], ["#ffffff", 0.13, -0.16], [lit("#ffffff", 70), 0.08, 0.4]];
const BEVELLED: readonly Coat[] = [[DARK, 1, 0], [lit("#9ba8b5"), 0.84, -0.02], [lit("#bac2ca"), 0.42, -0.1], [EDGE, 0.17, -0.37], [lit("#4b5b6f"), 0.16, 0.36]];
const FOOT: readonly Coat[] = [[lit("#1d293d"), 1, 0], [lit("#7a8795"), 0.84, -0.02], [lit(EDGE, 8), 0.16, -0.38], [lit("#3a475d"), 0.2, 0.34]];

const laidOn = (coats: readonly Coat[], width: number, along: (off: number) => string): string =>
  coats.map(([ink, share, off]) => `<path d="${along(off * width)}" fill="none" stroke="${ink}" stroke-width="${fine(share * width)}"/>`).join("");

/** A thin rod bent along `d`: a pole, and the hook at its end. */
export const rod = (d: string, width: number): string =>
  ROUND.map(([ink, share, off]) => `<path d="${d}" transform="translate(0 ${fine(off * width)})" fill="none" stroke="${ink}" stroke-width="${fine(share * width)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");

/** An upright bar from (`x`, `y0`) to `y1`, its middle `out` to the side. */
export const bar = (x: number, y0: number, y1: number, width: number, out = 0): string =>
  laidOn(ROUND, width, (o) => (out === 0 ? `M${n(x + o)} ${n(y0)}V${n(y1)}` : `M${n(x + o)} ${n(y0)}Q${n(x + o + 2 * out)} ${n((y0 + y1) / 2)} ${n(x + o)} ${n(y1)}`));
/** A rail from (`x0`, `y0`) to (`x1`, `y1`), its middle `up` above that. */
const rail = (coats: readonly Coat[], x0: number, y0: number, x1: number, y1: number, width: number, up = 0): string =>
  laidOn(coats, width, (o) => (up === 0 ? `M${n(x0)} ${n(y0 + o)}L${n(x1)} ${n(y1 + o)}` : `M${n(x0)} ${n(y0 + o)}Q${n((x0 + x1) / 2)} ${n((y0 + y1) / 2 + o - 2 * up)} ${n(x1)} ${n(y1 + o)}`));
/** The top rail of a cell, its middle `up`; the foot it stands on; a gate's rail, from point to point. */
export const top = (x0: number, x1: number, y: number, width: number, up = 0): string => rail(BEVELLED, x0, y, x1, y, width, up);
export const foot = (x0: number, x1: number, y: number, width: number): string => rail(FOOT, x0, y, x1, y, width);
export const across = (from: readonly [number, number], to: readonly [number, number], width: number): string => rail(BEVELLED, ...from, ...to, width);
/** The box of its lock. */
export const lock = (x: number, y: number, w: number, h: number): string => { const e = Math.min(w, h) * 0.1; return flat(box(x, y, w, h), DARK) + flat(box(x + e, y + e, w - 2 * e, h - 2 * e), lit("#9ba8b5")) + flat(box(x + e, y + e, w - 2 * e, e), EDGE) + flat(box(x + w * 0.4, y + h * 0.38, w * 0.2, h * 0.34), "#13293a"); };
export const rivet = (x: number, y: number, r: number): string => flat(ellipse(x, y + r * 0.35, r * 1.15, r * 1.1), DARK) + flat(ellipse(x, y, r, r), lit("#ebe5e8")) + flat(ellipse(x - r * 0.3, y - r * 0.35, r * 0.38, r * 0.32), "#ffffff");
/** Its shadow on the floor, soft at its edge, `reach` to each side of `x`. */
export const shadow = (x: number, y: number, reach: number, deep: number): string =>
  [1.1, 1.04, 0.98, 0.9, 0.8].map((k) => `<path d="${ellipse(x, y, reach * k, deep * k * k)}" fill="#020912" fill-opacity="0.17"/>`).join("");
/** His pink paper tag on its string. */
export const tag = (x: number, y: number, w: number, h: number): string =>
  `<path d="M${n(x)} ${n(y)}L${n(x + w * 0.02)} ${n(y + h * 0.12)}" fill="none" stroke="#dfeef1" stroke-width="${fine(Math.max(1, w * 0.007))}"/>` +
  flat(poly([[x - w * 0.05, y + h * 0.12], [x + w * 0.09, y + h * 0.12], [x + w * 0.09, y + h * 0.22], [x - w * 0.05, y + h * 0.22]]), PALETTE.pink) + flat(poly([[x - w * 0.05, y + h * 0.12], [x + w * 0.09, y + h * 0.12], [x + w * 0.09, y + h * 0.135], [x - w * 0.05, y + h * 0.135]]), PALETTE.chalkLight);

/**
 * Where each rod stands, of twelve places from one end post to the other: the first six are as even a cage as all twelve,
 * and none moves for the next. The first twelve stand; the twelve after them lie across those, in the same order from the top.
 */
const PLACES = [5, 1, 9, 3, 7, 11, 6, 2, 10, 4, 8, 0] as const;
/** As many as are drawn: what more there is, the number says. */
const MOST = 2 * PLACES.length;

/** The rods in a frame of `framed`'s measures: each lies `dropped` off its place, in the frame's heights, those a held card would put up are dashed there, those that do not count yet are pale, and those a wall still needs are places left empty. */
function rods(w: number, h: number, wide: number, thick: number, ends: readonly [number, number], bow: number, bars: Rods): string {
  const lift = h * 0.1 * bow, first = thick / 2 + 1, last = h - thick / 2 - 1, thin = Math.max(2.5, wide * 0.3);
  const [x0, x1] = [w * ends[0] + wide / 2, w * ends[1] - wide / 2];
  const bulge = (x: number): number => w * 0.32 * (x / w - 0.5) * bow;
  type Drawn = "up" | "held" | "missing";
  const line = (d: string, as: Drawn): string => (as === "held" ? dash(d, thin) : as === "missing" ? empty(d, thin) : pale(d, thin));
  const one = (k: number, as: Drawn): string => {
    const steel = as === "up" && k < (bars.old ?? MOST);
    const place = (PLACES[k % PLACES.length]! + 1) / (PLACES.length + 1);
    if (k < PLACES.length) {
      const x = x0 + (x1 - x0) * place, y = first - lift * 4 * (x / w) * (1 - x / w);
      return steel ? bar(x, y, last, thin, bulge(x)) : line(`M${n(x)} ${n(y)}Q${n(x + 2 * bulge(x))} ${n((y + last) / 2)} ${n(x)} ${n(last)}`, as);
    }
    const y = thick + (h - 2 * thick) * place, round = 4 * (y / h) * (1 - y / h);
    const [from, to] = [w * ends[0] + bulge(w * ends[0]) * round, w * ends[1] + bulge(w * ends[1]) * round];
    return steel ? rail(ROUND, from, y, to, y, thin) : line(`M${n(from)} ${n(y)}H${n(to)}`, as);
  };
  let out = "";
  const up = Math.min(bars.up, MOST);
  // Those across go before those that stand.
  for (let k = 0; k < up; k++) {
    const off = bars.dropped === undefined ? 0 : bars.dropped(k);
    if (off === null) continue;
    out += off === 0 ? one(k, "up") : `<g transform="translate(0 ${n(off * h)})" opacity="${n(Math.min(1, 2.6 * (1.3 - Math.abs(off))))}">${one(k, "up")}</g>`;
  }
  const held = Math.min(MOST, bars.up + (bars.more ?? 0));
  for (let k = held; k < Math.min(MOST, bars.wall ?? 0); k++) out += one(k, "missing");
  for (let k = up; k < held; k++) out += one(k, "held");
  return out;
}
/** A rod that stands and does not count yet (mechanics/cage/foes/old_wing.ts): the air in a rod's place, with no steel in it. */
const pale = (d: string, width: number): string => `<g data-pale-rod="" fill="none"><path d="${d}" stroke="${PALETTE.paper}" stroke-opacity="0.62" stroke-width="${fine(width)}"/><path d="${d}" stroke="#04101b" stroke-opacity="0.75" stroke-width="${fine(width * 0.52)}"/></g>`;
/** The place of a rod that a wall needs and does not have: the two ends it would sit in, and nothing between them. */
const empty = (d: string, width: number): string => {
  const ends = (ink: string, share: number): string => `<path d="${d}" pathLength="100" stroke="${ink}" stroke-width="${fine(width * share)}" stroke-dasharray="13 74 13"/>`;
  return `<g data-empty-rod="" fill="none">${ends("#04101b", 1.35)}${ends(lit("#a0aeba"), 1)}${ends("#ffffff", 0.3)}</g>`;
};
/** A rod that is not there yet, in the dashes of all that a held card would do. */
const dash = (d: string, width: number): string => `<path d="${d}" fill="none" stroke="#04101b" stroke-opacity="0.55" stroke-width="${fine(width * 0.9)}"/><path d="${d}" fill="none" stroke="${PALETTE.pink}" stroke-width="${fine(width * 0.6)}" stroke-dasharray="${fine(width * 1.5)} ${fine(width)}"/>`;

/** A frame `w` wide and `h` high from the box's left and top: its bars at `at` of its width, its rails, their rivets; `between`, what stands between its bars, goes behind its rails. */
function framed(w: number, h: number, wide: number, thick: number, at: readonly number[], bow = 0, between = ""): string {
  const lift = h * 0.1 * bow, top = thick / 2 + 1, foot = h - thick / 2 - 1, r = Math.max(1, thick * 0.17);
  const up = (f: number): number => lift * 4 * f * (1 - f);
  return (
    between + at.map((f) => bar(w * f, top - up(f), foot, wide, w * 0.32 * (f - 0.5) * bow)).join("") +
    rail(FOOT, 1, foot, w - 1, foot, thick) + rail(BEVELLED, 1, top, w - 1, top, thick, lift) +
    at.map((f) => rivet(w * f, top - up(f), r) + rivet(w * f, foot, r)).join("")
  );
}

/** The open cage's two end posts, across its body. */
const ENDS = [0.07, 0.93] as const;

/** A shut cell, over a caught figure: four thick upright bars and never a mesh, so what is in it is seen. */
export function cell(size: Size): string {
  const { w, h } = size;
  // A cell of three is wide, its bars no thicker than a cell of one's: they stood before what is in it (2026-12-22).
  const thick = Math.max(5, h * 0.075), wide = Math.max(5, Math.min(w * 0.075, h * 0.085));
  return svg(size, shadow(w / 2, h - thick * 0.4, w * 0.5, thick * 0.8) + framed(w, h, wide, thick, [0.1, 0.37, 0.63, 0.9]) + tag(w * 0.9, thick, w, h), `0 0 ${n(w)} ${n(h)}`, "none", true);
}

/** A shut cell with no tag, its bars at `at` of its width: a lost run's, as its tape goes by, and his own (rewind.tsx), with none before his face. */
export function bareCell(size: Size, at: readonly number[]): string {
  const { w, h } = size, thick = Math.max(4, h * 0.05);
  return svg(size, shadow(w / 2, h - thick * 0.4, w * 0.5, thick * 0.8) + framed(w, h, Math.max(4, h * 0.042), thick, at), `0 0 ${n(w)} ${n(h)}`, "none", true);
}

/**
 * The one open cage of a fight (synthesis 2.4; packet section 9), drawn over what has run into it, at the cage's box: the
 * cell's own frame in `body` of the box's width, and its gate swung open on its hinge at the right, so the room can run in.
 * The door shuts as the turn ends (`cell` is the same cage with its gate to). `bent`: with more in it than its bars hold
 * (door.tsx `CageBars`), each bar's middle goes out from the cage's own, the outer ones furthest, and the top goes up.
 * `bars`: a rod for each bar he has put up, between its two end posts (2026-12-23); without them it has four bars as a cell has.
 */
export function openCage(size: Size, bent: CageBent, body: number, bars?: Rods): string {
  const { w, h } = size;
  const thick = Math.max(5, h * 0.075), wide = Math.max(5, w * 0.075), bw = w * body;
  const hx = bw * 0.94 + wide * 0.4, gx = hx + (w - wide * 0.4 - hx) * Math.max(0.12, bent.gate ?? 0);
  return svg(
    size,
    `<g data-cage="open">${shadow(bw / 2, h - thick * 0.4, bw * 0.5, thick * 0.8) + (bent.gate === null ? "" : shadow((hx + gx) / 2, h - thick * 0.3, (gx - hx) * 0.55, thick * 0.4) + `<g data-gate="">${swung(hx, gx, h, wide, thick)}</g>`) + (bars === undefined ? framed(bw, h, wide, thick, [0.07, 0.355, 0.645, 0.93], bent.bow) : framed(bw, h, wide, thick, ENDS, bent.bow, rods(bw, h, wide, thick, ENDS, bent.bow, bars))) + (bars?.locked === true ? "" : tag(bw * 0.5, thick, w, h))}</g>`,
    `0 0 ${n(w)} ${n(h)}`,
    "none",
    true,
  );
}

/** The gate from its hinge at `hx` to its free side at `gx`, which is nearer and so the taller. */
function swung(hx: number, gx: number, h: number, wide: number, thick: number): string {
  const across = gx - hx, post = Math.min(wide * 0.8, across * 0.3), t = thick * 0.62;
  const top = (k: number): number => thick * (1.05 - 0.6 * k) + t / 2, foot = (k: number): number => h - thick * (0.95 - 0.6 * k) - t / 2;
  const upright = (k: number, width: number): string => bar(hx + across * k, top(k), foot(k), width);
  return upright(0.5, post * 0.8) + rail(FOOT, hx, foot(0), gx, foot(1), t) + rail(BEVELLED, hx, top(0), gx, top(1), t) + upright(1, post);
}

/** The gate alone, thrown off its hinge. */
export function gate(size: Size): string {
  const { w, h } = size, post = Math.max(4, w * 0.16);
  return svg(size, framed(w, h, post, post, [0.09, 0.36, 0.64, 0.91]), `0 0 ${n(w)} ${n(h)}`, "none");
}
