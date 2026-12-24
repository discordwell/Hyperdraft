// A painted ground cut into a page: a miniature's field with its bar round it, of another shape than a picture's frame.
// A bestiary had round ones, ones under an arch, and ones with a step cut out of them for the words; the bar goes along
// the edge whatever that is.

import type { CSSProperties, ReactNode } from "react";
import { INK } from "../inks.ts";
import { LINES, MID, TRIMS, along } from "./Border.tsx";
import type { FieldOf } from "./Field.tsx";
import { Field } from "./Field.tsx";
import { BORDER } from "./on.ts";

/** `step`: a corner at its upper left is the words', so wide and so high. `band`: it goes from edge to edge of the leaf and off its foot. `open`: an opening, with no bar round it. */
export type Shape = "square" | "round" | "arch" | "band" | "open" | { readonly step: readonly [w: number, h: number] };

type XY = readonly [x: number, y: number];
/** The line in the middle of the bar, and the points on it where its stops stand. */
function barOf(shape: Exclude<Shape, "open" | "band">, w: number, h: number): { readonly d: string; readonly stops: readonly XY[] } {
  const a = BORDER / 2;
  if (shape === "round") {
    const r = Math.min(w, h) / 2 - a, n = Math.round((2 * Math.PI * r) / 33);
    return { d: `M${w / 2 - r} ${h / 2}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`, stops: Array.from({ length: n }, (_, i) => [w / 2 + r * Math.sin((2 * Math.PI * i) / n), h / 2 - r * Math.cos((2 * Math.PI * i) / n)]) };
  }
  if (shape === "arch") {
    const r = w / 2 - a, n = Math.round((Math.PI * r) / 33), side = along(h - w / 2 + MID).slice(1).map((y) => y - MID + w / 2);
    return { d: `M${a} ${h - a}V${w / 2}a${r} ${r} 0 0 1 ${2 * r} 0V${h - a}Z`, stops: [...Array.from({ length: n + 1 }, (_, i): XY => [w / 2 - r * Math.cos((Math.PI * i) / n), w / 2 - r * Math.sin((Math.PI * i) / n)]), ...side.flatMap((y): XY[] => [[a, y], [w - a, y]]), ...along(w).slice(1, -1).map((x): XY => [x, h - a])] };
  }
  const [sw, sh] = shape === "square" ? [0, 0] : shape.step;
  const at: readonly XY[] = shape === "square" ? [[a, a], [w - a, a], [w - a, h - a], [a, h - a]] : [[sw + a, a], [w - a, a], [w - a, h - a], [a, h - a], [a, sh + a], [sw + a, sh + a]];
  const stops = at.flatMap(([x, y], i): XY[] => { const [tx, ty] = at[(i + 1) % at.length]!, long = Math.hypot(tx - x, ty - y), n = Math.max(1, Math.round(long / 33)); return Array.from({ length: n }, (_, k): XY => [x + ((tx - x) * k) / n, y + ((ty - y) * k) / n]); });
  return { d: `M${at.map(([x, y]) => `${x} ${y}`).join("L")}Z`, stops };
}

/** The bar's lines from the widest to the innermost, each laid over the one before: how wide, and in what. */
const LAID = LINES.slice(0, 3).flatMap(([line], i) => [{ line, wide: 2 * LINES.slice(i, 3).reduce((n, l) => n + l[1], 0) + LINES[3][1] }]);

/** Where the ground of a shape lies, as a clip of its box: to the middle of the bar. */
const cutOf = (shape: Shape, w: number, h: number, k: number): string | undefined => {
  if (shape === "round") return `circle(${Math.min(w, h) / 2 - 13 * k}px)`;
  if (shape === "arch") return `inset(${13 * k}px round ${w / 2}px ${w / 2}px 0 0)`;
  if (typeof shape === "string") return undefined;
  const a = 13 * k, [sw, sh] = shape.step;
  return `polygon(${sw + a}px ${a}px, 100% ${a}px, 100% 100%, ${a}px 100%, ${a}px ${sh + a}px, ${sw + a}px ${sh + a}px)`;
};

/** `w`, `h` and a step in px; `k`: how large its bar is painted. */
export function Panel(props: { readonly shape: Shape; readonly of: FieldOf; readonly w: number; readonly h: number; readonly k: number; readonly style: CSSProperties }): ReactNode {
  const { shape, of, w, h, k } = props, trim = TRIMS[of], paint = { ink: INK.iron, gold: trim.gold, bar: trim.bar };
  const edged = shape !== "open" && shape !== "band", bar = edged ? barOf(typeof shape === "string" ? shape : { step: [shape.step[0] / k, shape.step[1] / k] }, w / k, h / k) : null;
  return (
    <div className="b-panel" data-shape={typeof shape === "string" ? shape : "step"} style={{ ...props.style, width: w, height: h }}>
      <div className="b-panel-ground" style={{ clipPath: cutOf(shape, w, h, k), ...(edged ? {} : { inset: 0 }) }}><Field of={of} small={k < 0.6 || !edged} /></div>
      {bar !== null && (
        <svg className="b-panel-bar" aria-hidden="true" viewBox={`0 0 ${w / k} ${h / k}`}>
          <g fill="none" strokeLinejoin="miter">{LAID.map(({ line, wide }) => <path key={wide} d={bar.d} stroke={paint[line]} strokeWidth={wide} />)}<path d={bar.d} stroke={paint.bar} strokeWidth={LINES[3][1]} /></g>
          <path fill={trim.stop} d={bar.stops.map(([x, y]) => trim.mark(x, y)).join("")} />
        </svg>
      )}
      {shape === "band" && (
        <svg className="b-panel-bar" aria-hidden="true" style={{ height: BORDER * k, top: (-BORDER * k) / 2 }} viewBox={`0 0 ${w / k} ${BORDER}`}>
          {LAID.map(({ line, wide }) => <path key={wide} d={`M-9 13H${w / k + 9}`} stroke={paint[line]} strokeWidth={wide} />)}<path d={`M-9 13H${w / k + 9}`} stroke={paint.bar} strokeWidth={LINES[3][1]} />
          <path fill={trim.stop} d={along(w / k + 2 * MID).map((x) => trim.mark(x - MID, 13)).join("")} />
        </svg>
      )}
    </div>
  );
}

export const PANEL_CSS = `
.b-panel { position: absolute; } .b-panel > .b-panel-ground { position: absolute; inset: 0; } .b-panel > .b-panel-ground > .b-field { position: absolute; inset: 0; }
.b-panel > .b-panel-bar { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
.b-panel[data-shape="open"] { box-shadow: inset 0 0 0 2px ${INK.iron}; }
`;
