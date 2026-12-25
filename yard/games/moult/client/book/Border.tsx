// The painted border of a miniature: a bar with small stops on it, between two fillets of gold, each with its line of ink:
// blue with crosses in the wood, green with lozenges in Hasp, dark with bone at the King's. It is drawn whole at the size it is shown at, so that its crosses stand evenly and its corners close.

import type { CSSProperties } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { INK } from "../inks.ts";
import type { FieldOf } from "./Field.tsx";
import { useLight } from "./light.ts";
import { MANNER } from "./manner.ts";
import { BORDER } from "./on.ts";

/** From the outside in: how thick, and in what. The last line lies over the picture's edge. */
export const LINES = [["ink", 1.6], ["gold", 3.2], ["ink", 1.2], ["bar", 13.2], ["ink", 1.2], ["gold", 3.6], ["ink", 2]] as const;
/** The middle of each of the two fillets. */
const GILT = LINES.flatMap(([line, px], i) => (line === "gold" ? [LINES.slice(0, i).reduce((n, l) => n + l[1], 0) + px / 2] : []));
export const MID = 12.6;
const APART = 33;
/** The painted leaf in each corner, on a square of gold a little wider than the bar: an ivy leaf, its tip to the corner. */
const LEAF = "M0 12.6C-1 9 -2.4 7.6 -5 8.6C-8.4 9.6 -11.6 7 -11.4 3.6C-9 3.4 -8.2 1.8 -9 -0.6C-9.8 -3.4 -7.6 -6 -4.8 -5.4C-4.2 -8.2 -2.4 -10.6 0 -12.4C2.4 -10.6 4.2 -8.2 4.8 -5.4C7.6 -6 9.8 -3.4 9 -0.6C8.2 1.8 9 3.4 11.4 3.6C11.6 7 8.4 9.6 5 8.6C2.4 7.6 1 9 0 12.6Z";
const VEINS = "M0 12V-7M0 7.4C-2.6 6 -5 5.4 -7.8 5.6M0 7.4C2.6 6 5 5.4 7.8 5.6M0 2.6C-1.8 .6 -3.4 -.6 -5.4 -1.4M0 2.6C1.8 .6 3.4 -.6 5.4 -1.4";
const SQUARE = 34, OUT = 3;
/** A small disc, and the stops that are made of them: a cross of four, one lozenge, three together. */
const disc = (x: number, y: number, r = 2.1): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const cross = (x: number, y: number): string => disc(x, y - 3) + disc(x + 3, y) + disc(x, y + 3) + disc(x - 3, y);
const lozenge = (x: number, y: number): string => `M${x} ${y - 4.8}l4.8 4.8l-4.8 4.8l-4.8 -4.8Z`;
const three = (x: number, y: number): string => disc(x, y - 2.7, 2.3) + disc(x + 2.8, y + 2, 2.3) + disc(x - 2.8, y + 2, 2.3);
/** A rose of four petals, and a shell, for the corners of Hasp and of the King. */
const ROSE = "M0 0C-7 -3 -8 -11 0 -13C8 -11 7 -3 0 0C3 -7 11 -8 13 0C11 8 3 7 0 0C7 3 8 11 0 13C-8 11 -7 3 0 0C-3 7 -11 8 -13 0C-11 -8 -3 -7 0 0Z", ROSE_IN = disc(0, 0, 3.2);
const SHELL = "M-3.6 12H3.6L5 7.6C10.4 5.6 13 .6 12 -4.4C9.8 -9.8 5 -12.4 0 -12.4S-9.8 -9.8 -12 -4.4C-13 .6 -10.4 5.6 -5 7.6Z", RIBS = "M-1.4 7.4L-3.8 -10.6M1.4 7.4L3.8 -10.6M-3.4 6.6L-9.4 -5.8M3.4 6.6L9.4 -5.8";
const { initial, fillet } = MANNER.book, BONE = "#d8ccae", GOLD = [fillet.lit, fillet.low] as const;
type Trim = { readonly bar: string; readonly gold: string; /** Its fillets where the light falls on them, and away from it. */ readonly shine: readonly [lit: string, dim: string]; readonly stop: string; readonly mark: (x: number, y: number) => string; readonly corner: { readonly d: string; readonly fill: string; readonly fine: string; readonly line: string } };
export const TRIMS: Readonly<Record<FieldOf, Trim>> = {
  gold: { bar: initial.skill, gold: fillet.gold, shine: GOLD, stop: fillet.gold, mark: cross, corner: { d: LEAF, fill: INK.verdigris, fine: VEINS, line: fillet.lit } },
  blue: { bar: INK.verdigris, gold: fillet.gold, shine: GOLD, stop: fillet.gold, mark: lozenge, corner: { d: ROSE, fill: initial.skill, fine: ROSE_IN, line: fillet.lit } },
  dark: { bar: "#33262b", gold: "#b08d4a", shine: ["#d9bd7c", "#86682f"], stop: BONE, mark: three, corner: { d: SHELL, fill: BONE, fine: RIBS, line: INK.iron } },
};
/** Where its stops stand along a side: as near `APART` as makes them even. */
export const along = (long: number): readonly number[] => { const n = Math.max(1, Math.round((long - 2 * MID) / APART)); return Array.from({ length: n + 1 }, (_, i) => MID + ((long - 2 * MID) * i) / n); };
/** It as an SVG has it, `w` by `h`; `gold`: what its fillets are painted in; `corners`: whether it is large enough for them. */
function drawn(of: FieldOf, w: number, h: number, gold: string, corners: boolean): string {
  const trim = TRIMS[of], paint = { ink: INK.iron, gold, bar: trim.bar }, out: string[] = [];
  let from = 0;
  if (w > 2 * BORDER && h > 2 * BORDER) for (const [line, px] of LINES) { const at = from + px / 2; from += px; out.push(`<rect x="${at}" y="${at}" width="${w - 2 * at}" height="${h - 2 * at}" fill="none" stroke="${paint[line]}" stroke-width="${px + (line === "ink" ? 0 : 0.6)}"/>`); }
  const stops = [...along(w).flatMap((x) => [[x, MID], [x, h - MID]]), ...along(h).slice(1, -1).flatMap((y) => [[MID, y], [w - MID, y]])];
  out.push(`<path fill="${trim.stop}" d="${stops.map(([x, y]) => trim.mark(x!, y!)).join("")}"/>`);
  if (corners) for (const [turn, x, y] of [[-45, 0, 0], [45, w, 0], [-135, 0, h], [135, w, h]] as const)
    out.push(`<g transform="translate(${x + (x === 0 ? 1 : -1) * (SQUARE / 2 - OUT)} ${y + (y === 0 ? 1 : -1) * (SQUARE / 2 - OUT)})"><rect x="${-SQUARE / 2}" y="${-SQUARE / 2}" width="${SQUARE}" height="${SQUARE}" fill="${trim.gold}" stroke="${paint.ink}" stroke-width="1.8"/><g transform="rotate(${turn}) scale(1.12)" stroke-linejoin="round" stroke-linecap="round"><path d="${trim.corner.d}" fill="${trim.corner.fill}" stroke="${paint.ink}" stroke-width="1.5"/><path d="${trim.corner.fine}" fill="${of === "blue" ? fillet.gold : "none"}" stroke="${of === "blue" ? paint.ink : trim.corner.line}" stroke-width="1"/></g></g>`);
  return out.join("");
}
/** A small one with four stops to a side, and what of it is a corner: the rest is one stop, which a browser lays along any side as `along` does. */
const SMALL = 157, CORNER = 65;
/** It on a page nothing has measured, the title that stands before the script (packages/shell/src/app/early.ts): one drawing for every size a window has. */
export const unmeasured = (of: FieldOf, k: number): string =>
  `url("${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${SMALL + 2 * OUT}" height="${SMALL + 2 * OUT}"><g transform="translate(${OUT} ${OUT})">${drawn(of, SMALL, SMALL, TRIMS[of].gold, k > 0.8)}</g></svg>`)}") ${CORNER} / ${CORNER * k}px / ${OUT * k}px round`;

/** The stripes stop short of the corners, or the end of one looks out past the side of the next. */
const SHORT = "calc(100% - var(--bar))";
/** The same bar in plain stripes, under `unmeasured`: at most sizes its slices meet inside a pixel, and a hair of the paper stood between them. */
const beneath = (of: FieldOf): string => {
  const paint = { ink: INK.iron, gold: TRIMS[of].gold, bar: TRIMS[of].bar }, share = (px: number): string => `${((100 * px) / BORDER).toFixed(2)}%`;
  const lines = LINES.map(([line, px], i) => { const from = LINES.slice(0, i).reduce((n, l) => n + l[1], 0); return `${paint[line]} ${share(from)} ${share(from + px)}`; }).join(", ");
  return [["bottom", `top / ${SHORT} var(--bar)`], ["top", `bottom / ${SHORT} var(--bar)`], ["right", `left / var(--bar) ${SHORT}`], ["left", `right / var(--bar) ${SHORT}`]].map(([to, at]) => `linear-gradient(to ${to}, ${lines}) ${at} no-repeat`).join(", ");
};

/** `k`: how large it is painted; 1 round the miniature of a whole page. `of`: the field it is round. */
export function Border({ k = 1, of = "gold" }: { readonly k?: number; readonly of?: FieldOf }) {
  const light = useLight(true), id = useId(), ref = useRef<SVGSVGElement>(null), [size, setSize] = useState<readonly [w: number, h: number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (el == null) return;
    const read = (): void => setSize((was) => (was[0] === el.offsetWidth && was[1] === el.offsetHeight ? was : [el.offsetWidth, el.offsetHeight]));
    read();
    const seen = new ResizeObserver(read);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  if (typeof document === "undefined") return <i className="b-border" aria-hidden="true" style={{ "--bar": `${BORDER * k}px`, background: beneath(of), borderImage: unmeasured(of, k) } as CSSProperties} />;
  const [w, h] = [size[0] / k, size[1] / k], trim = TRIMS[of];
  return <>
    <svg ref={ref} className="b-border" aria-hidden="true" viewBox={w === 0 ? undefined : `0 0 ${w} ${h}`}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w} y2={h}><stop offset={0} stopColor={trim.shine[0]} /><stop offset={0.42} stopColor={trim.gold} /><stop offset={0.7} stopColor={trim.gold} /><stop offset={1} stopColor={trim.shine[1]} /></linearGradient>
      {w > 0 && <g dangerouslySetInnerHTML={{ __html: drawn(of, w, h, `url(#${id})`, k > 0.8) }} />}
    </svg>
    <div ref={light.window} className="b-light" data-on="border" aria-hidden="true"><div ref={light.lit}>{w > 2 * BORDER && h > 2 * BORDER && <svg viewBox={`0 0 ${w} ${h}`}>{GILT.map((at) => <rect key={at} x={at} y={at} width={w - 2 * at} height={h - 2 * at} />)}</svg>}</div></div>
  </>;
}
