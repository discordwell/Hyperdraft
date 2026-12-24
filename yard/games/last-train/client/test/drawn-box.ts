// The box round what a piece of svg markup draws, from its paths and circles: lines at half their width, curves by the points
// that lead them (never less than is drawn), each under the transforms it stands in.

import type { Rect } from "../../../../packages/shell/src/game.ts";

type M = readonly [number, number, number, number, number, number];
const times = ([a, b, c, d, e, f]: M, [g, h, i, j, k, l]: M): M => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const attrOf = (tag: string, name: string): string | undefined => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

function moved(tag: string): M {
  let m: M = [1, 0, 0, 1, 0, 0];
  for (const [, how, by] of (attrOf(tag, "transform") ?? "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [x = 0, y] = by!.trim().split(/[\s,]+/).map(Number);
    const r = (x * Math.PI) / 180;
    m = times(m, how === "translate" ? [1, 0, 0, 1, x, y ?? 0] : how === "scale" ? [x, 0, 0, y ?? x, 0, 0] : [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
  }
  return m;
}

/** The points a path goes through or is led by; an arc by its two ends and as far round each as it is wide. Its commands are absolute. */
function pointsOf(d: string): readonly (readonly [number, number])[] {
  const out: [number, number][] = [];
  let [x, y] = [0, 0];
  for (const [, c, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (rest!.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (c === "H") for (const v of n) out.push([(x = v), y]);
    else if (c === "V") for (const v of n) out.push([x, (y = v)]);
    else if (c === "A") for (let i = 0; i < n.length; i += 7) {
      // Half a circle bulges by its radius, whichever way it goes.
      const [r, to] = [n[i]!, [n[i + 5]!, n[i + 6]!] as const], mid = [(x + to[0]) / 2, (y + to[1]) / 2] as const;
      out.push([mid[0] - r, mid[1] - r], [mid[0] + r, mid[1] + r], [to[0], to[1]]);
      [x, y] = to;
    }
    else if (c !== "Z") for (let i = 0; i + 1 < n.length; i += 2) out.push([(x = n[i]!), (y = n[i + 1]!)]);
  }
  return out;
}

export function drawnBox(markup: string): Rect {
  const under: M[] = [[1, 0, 0, 1, 0, 0]];
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [tag, shuts, name] of markup.matchAll(/<(\/?)(\w+)[^>]*>/g)) {
    if (name === "g") {
      if (shuts === "/") under.pop();
      else under.push(times(under.at(-1)!, moved(tag)));
      if (under.length === 0) break;
    }
    if (name !== "path" || shuts === "/") continue;
    const m = times(under.at(-1)!, moved(tag));
    const by = attrOf(tag, "stroke") === undefined ? 0 : (Number(attrOf(tag, "stroke-width") ?? 1) / 2) * Math.hypot(m[0], m[1]);
    for (const [x, y] of pointsOf(attrOf(tag, "d") ?? "")) {
      const [px, py] = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      [x0, y0, x1, y1] = [Math.min(x0, px - by), Math.min(y0, py - by), Math.max(x1, px + by), Math.max(y1, py + by)];
    }
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
