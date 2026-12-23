// Somebody who has come to talk to her stands in her open hand, as anybody does whom she takes aboard: she herself is the largest thing there. What she does about them she does with other hands of the same size, that come up behind her too; so none of the small ones along her back is seen (asked for so, 2026-12-23).
import type { Spot } from '../../client/fight/arms-types.ts';
import { clamp, comes, mix, soft } from '../../client/signals/scene.ts';
import { HOLD, PALM } from '../holds.ts';
import type { Art } from '../hull.ts';
import type { P } from '../ships.ts';
import type { G, Moved, Room } from './call.ts';

/** A hand as it is painted: the dot `by` of its picture is at `at`; `turn` as a clock turns; `other`: the other one of the pair. */
type Large = { readonly at: Spot; readonly by: P; readonly turn: number; readonly k: number; readonly other: boolean };
function laid(g: G, picture: CanvasImageSource, { at, by, turn, k, other }: Large): void { g.save(); g.translate(at.x, at.y); g.rotate(turn); g.scale(other ? -k : k, k); g.drawImage(picture, -by[0], -by[1]); g.restore(); }

/** In the dots of the open hand: where they stand in it, and its thumb, that is on the far side of them. */
const STANDS: P = [PALM.hand.pinch.x, PALM.hand.pinch.y], THUMB: readonly P[] = [[214, 384], [217, 420], [208, 452], [186, 478], [146, 494], [146, 520], [350, 520], [350, 250], [232, 250]];
/** That hand without its thumb: what of it is before them. */
let near: HTMLCanvasElement | null = null;
function before(palm: HTMLImageElement): HTMLCanvasElement {
  if (near !== null) return near; near = Object.assign(document.createElement('canvas'), { width: palm.width, height: palm.height }); const g = near.getContext('2d') as G;
  g.drawImage(palm, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); THUMB.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fill(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.3)'; for (const wide of [2, 5, 8]) { g.lineWidth = wide; g.stroke(); }
  return near;
}
/** How large that hand is, and how high whoever stands in it: of a page of 899. */
const HAND = 0.98, HIGH = 377;

/** `feet`: where in their picture, 1000 dots high, they are held. `t`: ms since the page stood. `turned`: they and that hand are seen the other way round. `on`: a place on their picture; `there`: draws in the dots of it. */
export function person(name: string, feet: P, { mid, unit, now }: Room, t: number, turned = false) {
  const way = turned ? -1 : 1, q = comes(0, 760, t), k = (HIGH / 1000) * unit * mix(0.8, 1, q), at = { x: mid.x, y: mid.y + (190 * (1 - q) + 3.2 * Math.sin(now / 1.15)) * unit }, sways = 0.02 * Math.sin(now / 1.9);
  const there = (g: G, what: () => void): void => { g.save(); g.translate(at.x, at.y); g.scale(way * k, k); g.translate(-feet[0], -feet[1]); what(); g.restore(); };
  return {
    at, there, on: (x: number, y: number): Spot => ({ x: at.x + way * (x - feet[0]) * k, y: at.y + (y - feet[1]) * k }),
    /** `closes`: how far that hand turns up round them; `other`: her other hand is there too, so far from them and turned so far up; `between`: what is between them and her fingers. */
    draw(g: G, art: Art, { closes = 0, other, between }: { readonly closes?: number; readonly other?: Spot & { readonly turn: number }; readonly between?: () => void } = {}): void {
      const palm = art('hold-palm'), size = HAND * unit * mix(0.8, 1, q), own: Large = { at, by: STANDS, turn: way * (PALM.level + sways + closes), k: size, other: turned };
      const hands: readonly Large[] = other === undefined ? [own] : [{ at: { x: at.x + other.x, y: at.y + other.y }, by: STANDS, turn: -way * (PALM.level + sways + other.turn), k: size, other: !turned }, own];
      for (const hand of hands) laid(g, palm, hand);
      g.filter = `brightness(${mix(0.3, 1, soft(0, 500, t)).toFixed(2)})`; there(g, () => g.drawImage(art(name), 0, 0)); g.filter = 'none'; between?.();
      // What comes between lies in the shadow of her fingers.
      g.save(); if (between !== undefined || other !== undefined) { g.shadowColor = 'rgba(58,14,40,.55)'; g.shadowBlur = 20 * unit; } for (const hand of hands) laid(g, before(palm), hand); g.restore();
    },
    /** A part of their picture again, before what has come between: their own hand. */
    again(g: G, art: Art, part: readonly P[]): void { there(g, () => { g.beginPath(); part.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.clip(); g.drawImage(art(name), 0, 0); }); },
  };
}

/** Where a hand of hers is that has not come yet: so far below, behind her. */
const BELOW = 330;
/** How far out of there it is: all the way as its deed is done, and a little as its answer is pointed at. */
export const out = (moved: Moved | null, id: string, near: (id: string) => number): number => Math.max(0.24 * near(id), moved?.id === id ? moved.came : 0);
type Comes = { readonly out: number; readonly k: number; readonly turn: number; readonly other?: boolean };
const from = (at: Spot, much: number, unit: number, aside: number): Spot => { const q = 1 - (1 - clamp(much)) ** 2; return { x: at.x + aside * (1 - q) * unit, y: at.y + BELOW * (1 - q) * unit }; };
/** One finger, its tip there. Its arm hangs down from it to the right, or, the `other` way, to the left, by `turn`. */
export function finger(g: G, art: Art, tip: Spot, unit: number, { out: much, k, turn, other = false }: Comes): void { if (much > 0.01) laid(g, art('hand-point'), { at: from(tip, much, unit, other ? -150 : 150), by: [606, 282], turn: other ? -(0.23 + turn) : 0.23 + turn, k: k * unit, other: !other }); }
/** One arm of hers, all of it that can be seen, held out to the left, or, the `other` way, to the right: the middle of its hand is there. Says where its wrist is. */
export function arm(g: G, art: Art, at: Spot, unit: number, { out: much, k, turn, other = false }: Comes): Spot {
  const way = other ? -1 : 1, hand: Large = { at: from(at, much, unit, 90 * way), by: [640, 225], turn: way * turn, k: k * unit, other: !other }; if (much > 0.01) laid(g, art('arm-long'), hand);
  return { x: hand.at.x + 196 * way * Math.cos(turn) * hand.k, y: hand.at.y + 196 * Math.sin(turn) * hand.k };
}
/** Between thumb and fingers it has a thing there, that `what` draws. Upright, or turned by `turn`. All of it is painted with a longer arm than its thumb, and so much further in. */
const IN = 60;
export function pinch(g: G, art: Art, at: Spot, unit: number, { out: much, k, turn, other = false }: Comes, what: () => void): void {
  const hand: Large = { at: from(at, much, unit, 0), by: [HOLD.pinch.x, HOLD.pinch.y], turn, k: k * unit, other }; if (much > 0.01) laid(g, art('hold-long'), { ...hand, by: [HOLD.pinch.x + IN, HOLD.pinch.y] }); what(); if (much > 0.01) laid(g, art('hold-up-front'), hand);
}
/** Open, a thing in it there that is drawn already, its fingers before that; `turn`: how far it stands up. */
export function open(g: G, art: Art, at: Spot, unit: number, { out: much, k, turn, other = false }: Comes, what: () => void): void {
  const hand: Large = { at: from(at, much, unit, 0), by: STANDS, turn: (other ? -1 : 1) * (PALM.level + turn), k: k * unit, other }; if (much > 0.01) laid(g, art('hold-palm'), hand); what(); if (much > 0.01) laid(g, before(art('hold-palm')), hand);
}
