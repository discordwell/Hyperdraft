// The painted hands that hold what a fight brought (asked for so, 2026-12-23): a hand of a person, seen from its back, that shows a thing between thumb and
// fingers. Each is two pictures, all of it and all but its thumb: what it holds is drawn between them.

import type { Spot } from "./fight/arms-types.ts";

type Painted = {
  readonly w: number;
  readonly h: number;
  /** Where its arm ends in it, half as wide as `half`; and where its fingers and its thumb come together. */
  readonly wrist: Spot;
  readonly half: number;
  readonly pinch: Spot;
};
export const HANDS = {
  /** Its fingers up. */
  up: { w: 280, h: 389, wrist: { x: 47, y: 374 }, half: 40, pinch: { x: 214, y: 122 } },
  /** Its fingers down, round what hangs in it. */
  down: { w: 339, h: 385, wrist: { x: 154, y: 12 }, half: 35, pinch: { x: 88, y: 268 } },
} as const satisfies Record<string, Painted>;
export type HandOf = keyof typeof HANDS;

/** A hand as it is seen now: what it has between its fingers is at `at`; `turn` in radians, as a clock turns; `size` pixels for one of its picture; `other`: the other one of the pair. */
export type Pose = { readonly of: HandOf; readonly at: Spot; readonly turn: number; readonly size: number; readonly other: boolean };

/** How a picture of it is laid on the page, its own corner at the page's. */
export function laidOn({ of, at, turn, size, other }: Pose): string {
  const { pinch } = HANDS[of];
  return `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) rotate(${turn.toFixed(4)}rad) scale(${(other ? -size : size).toFixed(4)}, ${size.toFixed(4)}) translate(${-pinch.x}px, ${-pinch.y}px)`;
}
/** Where its wrist is, and which way the hand goes from there: 0 up. */
export function wristOf({ of, at, turn, size, other }: Pose): Spot & { readonly way: number } {
  const { pinch, wrist } = HANDS[of], x = (wrist.x - pinch.x) * (other ? -size : size), y = (wrist.y - pinch.y) * size, [c, s] = [Math.cos(turn), Math.sin(turn)];
  return { x: at.x + x * c - y * s, y: at.y + x * s + y * c, way: turn + (of === "down" ? Math.PI : 0) };
}
/** Between two ways, the short way round. */
export const turned = (from: number, to: number, share: number): number => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * share;

/** Where on its picture a thing is taken, as shares of it, when it has a place for a hand. */
const TAKEN: Readonly<Record<string, readonly [number, number]>> = { bigLoudOne: [0.84, 0.76], hatStand: [0.72, 0.7], tinOpener: [0.12, 0.74] };
/** Else low at its side, so that all of it is seen. */
export const takenBy = (id: string | null, other: boolean): readonly [number, number] => TAKEN[id ?? ""] ?? [other ? 0.71 : 0.29, id === null ? 0.62 : 0.72];
/** Whether the hand whose thumb is on the left has it. `left`: it lies over the hinder half of her. */
export const otherHand = (id: string | null, left: boolean): boolean => { const own = TAKEN[id ?? ""]; return own === undefined ? left : own[0] > 0.5; };
