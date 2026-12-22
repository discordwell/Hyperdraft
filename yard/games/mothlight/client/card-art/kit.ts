// What every card's picture is drawn with: a sky, a sea, a light, and things with one lit edge, in the plan's own colours
// (skin.ts). A thing that more than one card shows is in things.ts.
//
// How a picture is made here.
// - It is the card's own thing in the night, big and cropped close, in two or three tones: a dark thing on its light, or a
//   lit thing on the dark. Pick which first; the shape between the two is what a player finds in a hand of nine.
// - One light, and it stands somewhere: behind the thing, beside it or in it. The side it falls on gets the thin bright edge
//   (`solid`), the ground gets the glow. In all but the Wick at most one small warm light more, a lamp or a window.
// - The window is 200 by 100. A hand shows it whole, a shop or a reward the middle 128 by 100, a long text the middle 200 by
//   75, a full hand on a phone only the middle 100 by 100 with the cost over its upper left; and the card's kind can stand
//   over the middle of its foot. So the thing stands in x 36 to 164, y 12 to 74, and what it is known by in x 60 to 150.
// - The plan is in the colours and nowhere else. Within a plan change the crop, the horizon and the brightness of the ground.
//   A common card is a thing at arm's length; a rare one is a scene, by size, light and what happens in it.
//
// What makes one fail. Look at it 100 wide, then blurred, then grey.
// - It needs its name. If the blurred one could be another thing, it will be: even spikes round a middle are a flower, a few
//   round tips of one length a hand, a bright disc between two points an eye, a dark crown on a stem a tree, lines that
//   follow a hump a hill. Break the evenness, or show the thing from another side.
// - It is all middle tones, or two things fight for the eye. Take one away.
// - It explains the rule: a sign, an arrow, a number, a row to count.
// - A line under 1 wide carries the meaning. At 115 px it is gone.

import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { type Light, lights, type Plan } from "./skin.ts";

export type { Light, Plan } from "./skin.ts";
type Stop = readonly [at: number, color: string, opacity?: number];
/** A thing's body and the edge the light puts on it: `from` is how far that edge reaches in, across and down: [2, 1] is light from the left and a little above. */
type Solid = { readonly rim?: string; readonly from?: readonly [number, number]; readonly on?: string };

export type Pen = {
  readonly c: Light;
  fill(d: string, color: string, opacity?: number): string;
  line(d: string, color: string, width: number, opacity?: number, dash?: string): string;
  /** A colour that runs from one point to another, or out from a point. */
  lin(x1: number, y1: number, x2: number, y2: number, ...stops: readonly Stop[]): string;
  rad(x: number, y: number, r: number, ...stops: readonly Stop[]): string;
  /** A thing with a body. `on` is drawn over it and cut to its shape. */
  solid(d: string, color: string, o?: Solid): string;
  inside(d: string, body: string): string;
  at(x: number, y: number, body: string, turn?: number, size?: number | string): string;
  /** A thing over still water at `y`: itself, and itself upside down for the water to be drawn over. */
  twin(y: number, body: string): readonly [thing: string, below: string];
  /** The whole window from its height to `y`, and the water from there down. */
  sky(y: number, ...stops: readonly Stop[]): string;
  sea(y: number, ...stops: readonly Stop[]): string;
  glow(x: number, y: number, r: number, color?: string, opacity?: number): string;
  moon(x: number, y: number, r: number): string;
  stars(n: number, y: number): string;
  /** A light lying broken on the water under `x`, from `y` down to `foot`, `wide` at its foot. */
  glitter(x: number, y: number, foot: number, wide: number, color: string, opacity?: number): string;
  flame(x: number, y: number, tall: number, colors?: readonly [edge: string, body: string, heart: string]): string;
  /** Beams out of a point, between two angles (0 is right, 90 down). */
  rays(x: number, y: number, r: number, n: number, from: number, to: number, color: string, opacity?: number): string;
  /** Specks: dust, embers, drops. Each is `[x, y, r]`. */
  specks(at: readonly (readonly [number, number, number])[], color: string, opacity?: number): string;
  /** Water thrown up from a point between two angles: `n` torn tongues up to `long`, one body up to `full` of that, and the drops that came off them. */
  burst(x: number, y: number, from: number, to: number, n: number, long: number, color: string, full?: number): string;
};

/** A card's picture: what the pen draws, back to front. */
export type Picture = (p: Pen) => string;

const r1 = (n: number): string => String(Math.round(n * 10) / 10);
export const oval = (x: number, y: number, rx: number, ry: number = rx): string => `M${r1(x - rx)} ${r1(y)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(2 * rx)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-2 * rx)} 0`;
/** Billows: circles run together into one shape. */
export const puffs = (...at: readonly (readonly [number, number, number])[]): string => at.map(([x, y, r]) => oval(x, y, r)).join("");
/** Smoke, foam, ink: from point to point, clockwise, every step a round billow. `round` over 0.5: the nearer, the fuller. */
export function billow(at: string, round = 0.56): string {
  const n = (at.match(/-?[\d.]+/g) ?? []).map(Number), pts = n.flatMap((x, i) => (i % 2 === 0 ? [[x, n[i + 1]!] as const] : []));
  return `M${pts[0]!.join(" ")}` + [...pts.slice(1), pts[0]!].map(([x, y], i) => { const r = r1(Math.hypot(x - pts[i]![0], y - pts[i]![1]) * round); return `A${r} ${r} 0 0 1 ${x} ${y}`; }).join("") + "Z";
}
/** A spark with four points. */
export const spark = (x: number, y: number, r: number): string => `M${x} ${r1(y - r)}Q${r1(x + r * 0.12)} ${r1(y - r * 0.12)} ${r1(x + r * 0.8)} ${y}Q${r1(x + r * 0.12)} ${r1(y + r * 0.12)} ${x} ${r1(y + r)}Q${r1(x - r * 0.12)} ${r1(y + r * 0.12)} ${r1(x - r * 0.8)} ${y}Q${r1(x - r * 0.12)} ${r1(y - r * 0.12)} ${x} ${r1(y - r)}Z`;
const TONGUE = "M0 0C-27-2-32-29-19-47C-13-56-10-62-11-73C-4-69 1-64 3-57C8-66 8-83 0-100C21-87 34-61 30-36C28-13 17 0 0 0Z";

/** Draws one card's picture. Names inside it begin with the card's own, so two pictures can stand in one page. */
export function drawn(id: string, plan: Plan, paint: Picture): string {
  const c: Light = lights[plan];
  let n = 0, s = hashId(id);
  const roll = (): number => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const name = (): string => `${id}-${n++}`;
  const alpha = (o: number | undefined, of = "fill"): string => (o === undefined || o === 1 ? "" : ` ${of}-opacity="${o}"`);
  const stops = (list: readonly Stop[]): string => list.map(([at, color, o]) => `<stop offset="${at}" stop-color="${color}"${alpha(o, "stop")}/>`).join("");
  let defs = "";
  const def = (tag: string, attrs: string, body: string): string => { const i = name(); defs += `<${tag} id="${i}"${attrs}>${body}</${tag}>`; return `url(#${i})`; };
  const p: Pen = {
    c,
    fill: (d, color, opacity) => `<path d="${d}" fill="${color}"${alpha(opacity)}/>`,
    line: (d, color, width, opacity, dash) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"${alpha(opacity, "stroke")}${dash === undefined ? "" : ` stroke-dasharray="${dash}"`}/>`,
    lin: (x1, y1, x2, y2, ...list) => def("linearGradient", ` gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, stops(list)),
    rad: (x, y, r, ...list) => def("radialGradient", ` gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"`, stops(list)),
    solid(d, color, o = {}) {
      const i = name(), [x, y] = o.from ?? [2, 2], use = (fill: string, dx = 0, dy = 0): string => `<use href="#${i}p" fill="${fill}"${dx === 0 ? "" : ` x="${dx}"`}${dy === 0 ? "" : ` y="${dy}"`}/>`;
      defs += `<clipPath id="${i}"><path id="${i}p" d="${d}"/></clipPath>`;
      return `<g clip-path="url(#${i})">${use(o.rim ?? c.rim)}${use(color, x, y)}${o.on ?? ""}</g>`;
    },
    inside: (d, body) => `<g clip-path="${def("clipPath", "", `<path d="${d}"/>`)}">${body}</g>`,
    at: (x, y, body, turn, size) => `<g transform="translate(${x} ${y})${turn === undefined || turn === 0 ? "" : ` rotate(${turn})`}${size === undefined ? "" : ` scale(${size})`}">${body}</g>`,
    twin(y, body) { const i = name(); return [`<g id="${i}">${body}</g>`, `<use href="#${i}" transform="translate(0 ${2 * y}) scale(1 -1)"/>`]; },
    sky: (y, ...list) => p.fill(`M0 0H200V${y + 1}H0Z`, p.lin(0, 0, 0, y, ...(list.length > 0 ? list : [[0, c.top], [0.55, c.sky], [0.9, c.low], [1, c.haze]] as const))),
    sea: (y, ...list) => p.fill(`M0 ${y}H200V100H0Z`, p.lin(0, y, 0, 100, ...(list.length > 0 ? list : [[0, c.low], [0.25, c.sea], [1, c.deep]] as const))),
    glow: (x, y, r, color = c.glow, opacity = 0.7) => p.fill(oval(x, y, r), p.rad(x, y, r, [0, color, opacity], [0.4, color, Math.round(opacity * 36) / 100], [1, color, 0])),
    moon: (x, y, r) => p.glow(x, y, r * 4.3, c.glow, 1) + p.fill(oval(x, y, r), c.hot) + p.fill(puffs([x + r * 0.42, y - r * 0.36, r * 0.2], [x + r * 0.1, y - r * 0.62, r * 0.12], [x - r * 0.36, y - r * 0.24, r * 0.26]), c.haze, 0.45),
    stars(count, y) {
      let small = "", big = "";
      for (let i = 0; i < count; i++) { const d = `M${r1(roll() * 200)} ${r1(roll() ** 1.4 * y)}h0`; if (i % 5 === 0) big += d; else small += d; }
      return p.line(small, c.rim, 1, 0.55) + p.line(big, c.rim, 1.8, 0.9);
    },
    glitter(x, y, foot, wide, color, opacity = 0.8) {
      let d = "";
      for (let at = y + 1.5, i = 0; at < foot; at += 2.6 + ((at - y) / (foot - y)) * 2.4, i++) { const t = (at - y) / (foot - y), w = wide * (0.3 + 0.7 * t) * (0.45 + 0.55 * roll()), off = (roll() - 0.5) * (wide * (0.3 + 0.7 * t) - w); d += `M${r1(x + off - w / 2)} ${r1(at)}h${r1(w)}`; }
      return p.line(d, p.lin(0, y, 0, foot, [0, color, opacity], [1, color, opacity * 0.25]), 1.5);
    },
    flame(x, y, tall, [edge, body, heart] = [c.warm, c.glow, c.hot]) {
      const k = tall / 100, tongue = (size: string, color: string, up: number): string => `<path transform="translate(${x} ${r1(y - up * k)}) scale(${size})" d="${TONGUE}" fill="${color}"/>`;
      return tongue(`${Math.round(k * 1000) / 1000}`, edge, 0) + tongue(`${Math.round(k * 740) / 1000}`, body, 3) + tongue(`${Math.round(k * 420) / 1000}`, heart, 6);
    },
    rays(x, y, r, count, from, to, color, opacity = 0.35) {
      let d = "";
      const step = (to - from) / count, at = (a: number): string => `${r1(x + r * Math.cos((a * Math.PI) / 180))} ${r1(y + r * Math.sin((a * Math.PI) / 180))}`;
      for (let i = 0; i < count; i++) { const a = from + step * (i + 0.5), w = step * (0.16 + 0.16 * roll()); d += `M${x} ${y}L${at(a - w)}L${at(a + w)}Z`; }
      return p.fill(d, p.rad(x, y, r, [0, color, opacity], [1, color, 0]));
    },
    specks: (at, color, opacity) => p.fill(puffs(...at), color, opacity),
    burst(x, y, from, to, count, long, color, full = 0.6) {
      const rad = Math.PI / 180, up = (deg: number): number => 0.55 + 0.45 * Math.max(0, -Math.sin(deg * rad)) ** 1.5;
      const at = (deg: number, r: number): string => `${r1(x + r * Math.cos(deg * rad))} ${r1(y + r * Math.sin(deg * rad) + (r * r) / 900)}`;
      const wide = Array.from({ length: count }, () => 0.5 + roll()), k = (to - from) / wide.reduce((m, w) => m + w, 0);
      let a = from, d = `M${x} ${y}L${at(a, long * full * up(a))}`, drops = "";
      wide.forEach((w, i) => {
        const step = w * k, mid = a + step / 2, l = long * up(mid) * (0.72 + 0.28 * roll()) * (0.82 + 0.18 * Math.min(1.4, w)), low = long * full * up(a + step) * (0.8 + 0.3 * roll()), tip = 0.7 + w * 0.9;
        const [tx, ty] = at(mid, l).split(" ").map(Number), nx = -Math.sin(mid * rad) * tip, ny = Math.cos(mid * rad) * tip;
        d += `Q${at(mid - step * 0.2, l * 0.7)} ${r1(tx! - nx)} ${r1(ty! - ny)}A${r1(tip)} ${r1(tip)} 0 0 1 ${r1(tx! + nx)} ${r1(ty! + ny)}Q${at(mid + step * 0.2, l * 0.7)} ${at(a + step, low)}`;
        for (let j = 0, r = l + 5 + 4 * roll(); j < (i % 3 === 0 ? 1 : 2); j++, r += 6 + 4 * roll()) { const [dx, dy] = at(mid + (roll() - 0.5) * 5, r).split(" ").map(Number); drops += oval(dx!, dy!, (1.9 - j * 0.7) * (0.7 + 0.5 * roll())); }
        a += step;
      });
      return p.fill(`${d}Z${drops}`, color);
    },
  };
  const body = paint(p);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${body}</svg>`;
}

/** A band that swells and thins as it goes: smoke, a stream, a tongue of water. Every three numbers are a point and how wide the band is there. */
export function ribbon(at: string): string {
  const n = (at.match(/-?[\d.]+/g) ?? []).map(Number), pts = n.flatMap((x, i) => (i % 3 === 0 ? [[x, n[i + 1]!, n[i + 2]! / 2] as const] : []));
  const edge = (side: number) => pts.map(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * w * side, y + ((b[0] - a[0]) / l) * w * side] as const; });
  const curve = (q: readonly (readonly [number, number])[]): string => q.slice(1).map((c, i) => { const b = q[i]!, a = q[i - 1] ?? b, d = q[i + 2] ?? c; return `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (d[0] - b[0]) / 6)} ${r1(c[1] - (d[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`; }).join("");
  const there = edge(1), back = edge(-1).reverse();
  return `M${r1(there[0]![0])} ${r1(there[0]![1])}${curve(there)}L${r1(back[0]![0])} ${r1(back[0]![1])}${curve(back)}Z`;
}

/** A smooth line by way of its points. */
export function curve(at: readonly (readonly [number, number])[], open = "M"): string {
  const mid = (i: number): string => `${r1((at[i]![0] + at[i + 1]![0]) / 2)} ${r1((at[i]![1] + at[i + 1]![1]) / 2)}`, to = (i: number): string => `${r1(at[i]![0])} ${r1(at[i]![1])}`, end = at.length - 1;
  return `${open}${to(0)}L${mid(0)}` + at.slice(1, end).map((_, i) => `Q${to(i + 1)} ${mid(i + 1)}`).join("") + `L${to(end)}`;
}
/** A band of changing width along a line: a wake, a tail, a coil of smoke. `at` gives the line and `wide` half the band's width, both from 0 to 1. */
export function ribbon(at: (t: number) => readonly [number, number], wide: (t: number) => number, steps = 10): string {
  const side = (k: number): (readonly [number, number])[] => Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, [x, y] = at(t), [x1, y1] = at(t - 0.004), [x2, y2] = at(t + 0.004), l = Math.hypot(x2 - x1, y2 - y1) || 1, w = wide(t) * k; return [x - ((y2 - y1) / l) * w, y + ((x2 - x1) / l) * w] as const; });
  return `${curve(side(1))}${curve(side(-1).reverse(), "L")}Z`;
}
