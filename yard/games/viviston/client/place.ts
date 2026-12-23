// Where each act of the chart takes place: how far off Corrigan is, how the plane of its ring lies in the page, and where
// the light comes from.

import type { At, View } from "./orbit.ts";
import { toPage } from "./orbit.ts";

/** One act's piece of the sky, in the page's own pixels. */
export type Place = {
  readonly view: View;
  /** Corrigan's radius on the page. */
  readonly globe: number;
  /** Where the light comes from: x to the right, y down, z to us. */
  readonly sun: readonly [number, number, number];
  /** The ring's inner and outer edge, in radii of the planet, and how bright it is at most. */
  readonly ring: readonly [inner: number, outer: number, light: number];
  /** How much of the light of the globe is drawn. */
  readonly light: number;
  /** Circles round the planet drawn as thin lines, by their radius on the page. */
  readonly orbits: readonly number[];
  readonly moons: readonly { readonly orbit: number; readonly at: number; readonly r: number }[];
  /** The shadow lies over the page: its length to where it would end, on the page. Null: it falls on the ring alone. */
  readonly cone: number | null;
};

type Field = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/**
 * Where an act takes place, round the field its stops lie in. The sun is on the left, so Corrigan's shadow, and Viviston in
 * it, are on the right. The Approach is far out, the giant small; the Cordon goes along the ring; in the Shadow the giant
 * is behind us, at the left, and its shadow lies over all of it.
 */
export function placeOf(act: number, { x, y, w, h }: Field): Place {
  const wide = (share: number): number => w * share;
  const flat = { depth: 0 };
  if (act === 1) return {
    // Half off the page, and the last stop lies at the tip of its ring (the trial of the new look, asked for so, 2026-12-23).
    view: { ...flat, focus: { x: x + wide(1.255), y: y + h * 0.56 }, tilt: 0.3, roll: -0.13 }, globe: h * 0.545, sun: [-1, -0.35, 0.25], ring: [1.12, 1.4, 0.5], light: 1.05,
    orbits: [0.25, 0.395, 0.577, 0.79, 1.03, 1.305].map(wide), moons: [{ orbit: wide(0.395), at: 2.5, r: h * 0.015 }, { orbit: wide(0.577), at: 3.5, r: h * 0.024 }, { orbit: wide(0.79), at: 1.9, r: h * 0.033 }, { orbit: wide(1.03), at: 3.55, r: h * 0.014 }], cone: null,
  };
  if (act === 2) return {
    view: { ...flat, focus: { x: x + wide(1.105), y: y + h * 0.19 }, tilt: 0.34, roll: -0.16 }, globe: h * 0.63, sun: [-1, -0.3, -0.35], ring: [1.3, 4.7, 0.34], light: 0.9,
    orbits: [wide(1.26)], moons: [{ orbit: wide(1.26), at: 2.75, r: h * 0.018 }], cone: null,
  };
  return {
    view: { ...flat, focus: { x: x - wide(0.247), y: y + h * 0.515 }, tilt: 0.42, roll: -0.12 }, globe: h * 0.65, sun: [-1, -0.22, -0.35], ring: [1.3, 2.7, 0.38], light: 0.95,
    orbits: [0.76, 0.95, 1.14, 1.33, 1.52].map(wide), moons: [], cone: h * 5.8,
  };
}
/** The same place drawn larger, and moved: from the page's pixels to the window's. */
export const grown = (p: Place, k: number, by: At): Place => ({
  ...p, view: { ...p.view, focus: { x: p.view.focus.x * k + by.x, y: p.view.focus.y * k + by.y } }, globe: p.globe * k, orbits: p.orbits.map((r) => r * k), moons: p.moons.map((m) => ({ ...m, orbit: m.orbit * k, r: m.r * k })), cone: p.cone === null ? null : p.cone * k,
});
/** The same place with each of its moons moved along its orbit until it is `room` away from everything drawn on the chart. */
export const kept = (p: Place, drawn: readonly At[], room: number): Place => ({
  ...p, moons: p.moons.map((m) => {
    const free = (at: number): boolean => { const c = toPage(p.view, { x: Math.cos(at) * m.orbit, y: Math.sin(at) * m.orbit }); return drawn.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > m.r + room); };
    for (let i = 0; i < 90; i++) { const at = m.at + (i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * 0.03; if (free(at)) return { ...m, at }; }
    return m;
  }),
});
