// Her five cranes on a page where her back stands open: on a sheet of their own, before the leaves of her doors (asked for so, 2026-12-23). How they stand is `cranes.ts`.
import type { Spot } from '../client/fight/arms-types.ts';
import { type Crane, type Cranes, cranes, EDGE, JIBS, LOOSE, rests, stance } from './cranes.ts';
import { herBack, layer } from './art.ts';
import { newBody } from './dress.ts';

/** How the painting of her cranes lies in the window: its dots times `k`, and so far along and down. */
export type Lies = { readonly k: number; readonly x: number; readonly y: number };
export const onto = ({ k, x, y }: Lies, p: Spot): Spot => ({ x: x + p.x * k, y: y + p.y * k });
export const from = ({ k, x, y }: Lies, p: Spot): Spot => ({ x: (p.x - x) / k, y: (p.y - y) / k });
/** Which crane arm `i` of so many is, from her tail on. */
export const craneOf = (i: number, many: number): number => Math.min(JIBS.length - 1, Math.floor(((i + 0.5) * JIBS.length) / many));
/** Seconds: each of them gives a little in its bow and in what hangs, never two at once. */
const SWAYS = [7.3, 8.9, 8.1, 9.7, 6.7] as const, FAR = 0.008, DEEP = 1.3;
/** With nothing to do a hand hangs over what stands in its bay, also where that is a machine: its wrist is so high over the head of its wall. */
const CLEAR = 38;
/** Crane `i` with nothing to do, `t` seconds on; null: nothing moves. */
export function resting(i: number, t: number | null): Crane { const { x, y: painted } = rests(i), y = Math.min(painted, JIBS[i]!.post.y - CLEAR), w = t === null ? 0 : Math.sin((2 * Math.PI * t) / SWAYS[i % SWAYS.length]! + 1.9 * i); return { ...stance(i, { x, y: y + DEEP * w }, FAR * w), end: LOOSE[i]! }; }
/** Where the upper edge of a thing is that this hand has, in dots of the painting, and where its wrist is for that. */
export const edgeOf = (wrist: Spot, swings = 0): Spot => ({ x: wrist.x - EDGE * Math.sin(swings), y: wrist.y + EDGE * Math.cos(swings) });
export const wristOf = (edge: Spot, swings = 0): Spot => ({ x: edge.x + EDGE * Math.sin(swings), y: edge.y - EDGE * Math.cos(swings) });

/** Her foot stands inside her, and what is seen of it before the wall of a bay ended there in a straight cut (seen 2026-12-26): from her back down so much of the sheet is left bare, round each post, in dots of the painting. What hangs from a hand is farther to the right, and goes down before her. */
const FOOT = { left: 60, right: 40, deep: 90, /** the rim of the opening is over that line */ rim: 13 } as const;
function footless(g: CanvasRenderingContext2D, d: number, lies: Lies): void {
  g.setTransform(d, 0, 0, d, 0, 0);
  for (const { post } of JIBS) {
    const { x, y } = onto(lies, post), from = x - FOOT.left * lies.k, to = x + FOOT.right * lies.k, low = y + FOOT.deep * lies.k, step = Math.max(2, (to - from) / 24); g.beginPath(); g.rect(-1, -1, innerWidth + 2, innerHeight + 2); g.moveTo(from, low);
    for (let at = from; at <= to; at += step) g.lineTo(at, (herBack.at(at) ?? low) - FOOT.rim * lies.k); g.lineTo(to, low); g.closePath(); g.clip('evenodd');
  }
}
export type Standing = { draw(lies: Lies | null, all: readonly Crane[]): void; dispose(): void };
export function standingIn(host: HTMLElement): Standing {
  const [c, g] = layer(host); let it: Cranes | null = null, empty = true; void cranes().then((is) => { it = is; });
  return {
    draw(lies, all) {
      const d = Math.min(2, Math.max(1, devicePixelRatio)), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else if (!empty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); }
      empty = it === null || lies === null || all.length === 0; if (it === null || lies === null || empty) return; g.save(); if (newBody) footless(g, d, lies); g.setTransform(d * lies.k, 0, 0, d * lies.k, d * lies.x, d * lies.y); it.draw(g, all); g.restore();
    },
    dispose() { c.remove(); },
  };
}
