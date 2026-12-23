// Somebody who has come to talk to her stands in her open hand, as anybody does whom she takes aboard: she herself is the largest thing there, and what she does about them she does with another hand of the same size, that comes up behind her too (asked for so, 2026-12-23).
import type { Spot } from '../../client/fight/arms-types.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { PALM } from '../holds.ts';
import type { Art } from '../hull.ts';
import type { P } from '../ships.ts';
import { type G, hung, placed, type Room } from './call.ts';

/** A hand as it is painted, before any arm is drawn to it: `at`: where the dot `by` of it is; `turn` as a clock turns; `other`: the other one of the pair. */
export type Large = { readonly at: Spot; readonly by: P; readonly turn: number; readonly k: number; readonly other?: true };
export function large(g: G, picture: CanvasImageSource, { at, by, turn, k, other }: Large, only?: readonly P[], but = false): void {
  g.save(); g.translate(at.x, at.y); g.rotate(turn); g.scale(other === true ? -k : k, k); g.translate(-by[0], -by[1]);
  if (only !== undefined) { g.beginPath(); if (but) g.rect(-50, -50, 2000, 2000); only.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.clip('evenodd'); }
  g.drawImage(picture, 0, 0); g.restore();
}
/** In the dots of that hand: where they stand in it, and its thumb, that is on the far side of them. */
export const STANDS: P = [PALM.hand.pinch.x, PALM.hand.pinch.y], THUMB: readonly P[] = [[214, 384], [232, 250], [345, 250], [345, 474], [236, 474]];
/** How large that hand is, and how high whoever stands in it: of a page of 899. */
const HAND = 0.98, HIGH = 377;

/** `feet`: where in their picture, 1000 dots high, they are held. `t`: ms since the page stood. `turn`: how far that hand is turned over more than it lies. `on`: a place on their picture; `before`: draws what is between them and the fingers. */
export function person(name: string, feet: P, { mid, unit, now }: Room, t: number) {
  const q = comes(0, 760, t), k = (HIGH / 1000) * unit * mix(0.8, 1, q), at = { x: mid.x, y: mid.y + (190 * (1 - q) + 3.2 * Math.sin(now / 1.15)) * unit }, sways = 0.02 * Math.sin(now / 1.9);
  return {
    at, k, on: placed(at, 0, k, feet),
    /** `more`: how far that hand closes; `other`: her other hand is there too, so far from them and turned so far away; `before`: what is between them and her fingers. */
    draw(g: G, art: Art, { more = 0, other, before }: { readonly more?: number; readonly other?: Spot & { readonly turn: number }; readonly before?: () => void } = {}): void {
      const palm = art('hold-palm'), size = HAND * unit * mix(0.8, 1, q), own: Large = { at, by: STANDS, turn: PALM.level + sways + more, k: size };
      const hands: readonly Large[] = other === undefined ? [own] : [{ at: { x: at.x + other.x, y: at.y + other.y }, by: STANDS, turn: -(PALM.level + sways + other.turn), k: size, other: true }, own];
      for (const hand of hands) large(g, palm, hand, THUMB);
      g.filter = `brightness(${mix(0.3, 1, soft(0, 500, t)).toFixed(2)})`; hung(g, at, 0, k, feet, () => g.drawImage(art(name), 0, 0)); g.filter = 'none'; before?.();
      for (const hand of hands) large(g, palm, hand, THUMB, true);
    },
    /** A part of their picture again, before what has come between: their own hand. */
    again(g: G, art: Art, part: readonly P[]): void { hung(g, at, 0, k, feet, () => { g.beginPath(); part.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.clip(); g.drawImage(art(name), 0, 0); }); },
  };
}
/** The tip of the finger that another hand of hers puts out. It comes from the right, or, `left`, from the left; `up`: how far its arm hangs down from it, in radians. */
export function finger(g: G, art: Art, tip: Spot, k: number, up: number, left = false): void { large(g, art('hand-point'), { at: tip, by: [606, 282], turn: left ? -(0.23 + up) : 0.23 + up, k, ...(left ? {} : { other: true as const }) }); }
