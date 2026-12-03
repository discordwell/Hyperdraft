// Small SVG helpers for the stand-ins drawn in code. Every colour comes from
// the skin's tokens: ink, paper and the act's one spot (packet A, "three flat
// inks per image"). How light falls off is the skin's `lightFalloff` token:
// skin A has no gradients, so its light falls in hard bands of the same inks.

import { skin } from "../shared/theme/skin-a.ts";

export type Inks = { readonly ink: string; readonly paper: string; readonly spot: string };

/** The act Room 9 draws in: it has no spot colour (SPEC §7.8, §15 S18), so the one small thing that carries the spot prints in paper. */
export const NO_SPOT_ACT = 0;

export function inksFor(act: number): Inks {
  const acts = skin.color.acts;
  const spot = (act === NO_SPOT_ACT ? acts.none : acts[act === 2 ? 2 : act === 3 ? 3 : 1]).spot;
  return { ink: skin.color.ink, paper: skin.color.paper, spot };
}

export type Pt = readonly [number, number];

const n = (v: number): string => (Math.round(v * 10) / 10).toString();

export function svgDoc(w: number, h: number, body: string, extra = ""): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`;
}

export function pts(p: readonly Pt[]): string {
  return p.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L ");
}

/** A closed polygon. */
export function poly(p: readonly Pt[], fill: string, extra = ""): string {
  return `<path d="M${pts(p)} Z" fill="${fill}"${extra}/>`;
}

/** An open stroked polyline with round ends: a limb, a pole, a rope. */
export function line(p: readonly Pt[], width: number, color: string, cap: "round" | "butt" = "round"): string {
  return `<path d="M${pts(p)}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
}

export function path(d: string, fill: string, extra = ""): string {
  return `<path d="${d}" fill="${fill}"${extra}/>`;
}

export function circle(c: Pt, r: number, fill: string, extra = ""): string {
  return `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="${fill}"${extra}/>`;
}

export function ellipse(c: Pt, rx: number, ry: number, fill: string, extra = ""): string {
  return `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`;
}

export function rect(x: number, y: number, w: number, h: number, fill: string, extra = ""): string {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
}

/** A group rotated by `deg` (clockwise on screen) about a point. */
export function rot(deg: number, about: Pt, body: string): string {
  return deg === 0 ? body : `<g transform="rotate(${n(deg)} ${n(about[0])} ${n(about[1])})">${body}</g>`;
}

/** A thin paper line cut out of an ink mass: a seam, a fold, a lapel edge. */
export function cut(p: readonly Pt[], inks: Inks, width = skin.stroke.hair): string {
  return line(p, width, inks.paper);
}

/** A point at a distance and angle (degrees, clockwise from +x) from another. */
export function at(from: Pt, deg: number, len: number): Pt {
  const r = (deg * Math.PI) / 180;
  return [from[0] + Math.cos(r) * len, from[1] + Math.sin(r) * len];
}

/** Two-segment limb from a joint: returns the elbow (or knee) and the end. */
export function limb(from: Pt, a1: number, l1: number, a2: number, l2: number): { readonly mid: Pt; readonly end: Pt; readonly all: readonly Pt[] } {
  const mid = at(from, a1, l1);
  const end = at(mid, a2, l2);
  return { mid, end, all: [from, mid, end] };
}

/**
 * Light falling off from a point: rings from `stops` (inner first), each a
 * fraction of the radius and a colour. Hard bands under skin A's "bands";
 * blended stops under "smooth". Returns the gradient's id and its definition.
 */
export function falloff(id: string, stops: readonly (readonly [number, string])[], extra = ""): string {
  const hard = skin.lightFalloff === "bands";
  const out: string[] = [];
  stops.forEach(([end, color], i) => {
    const start = i === 0 ? 0 : (stops[i - 1]?.[0] ?? 0);
    if (hard) out.push(`<stop offset="${start}" stop-color="${color}"/>`, `<stop offset="${end}" stop-color="${color}"/>`);
    else out.push(`<stop offset="${i === 0 ? 0 : end}" stop-color="${color}"/>`);
  });
  return `<radialGradient id="${id}"${extra}>${out.join("")}</radialGradient>`;
}

/** A seeded random stream from an id, for small stable variations. */
export function seeded(id: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let s = h >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [lo, hi) from a stream. */
export function within(r: () => number, lo: number, hi: number): number {
  return lo + (hi - lo) * r();
}
