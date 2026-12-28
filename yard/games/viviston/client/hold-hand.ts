// The painted hands that hold what a fight brought (asked for so, 2026-12-23): a hand of a person, seen from its back, that shows a thing between thumb and
// fingers. Each is two pictures, all of it and all but its thumb: what it holds is drawn between them.

import { wanted } from "../look/wanted.ts";
import { HOLD, holds } from "../look/holds.ts";
import { painted } from "./art.ts";
import type { Spot } from "./fight/arms-types.ts";

export type Painted = {
  readonly w: number;
  readonly h: number;
  /** Where its arm ends in it, half as wide as `half`; and where its fingers and its thumb come together. */
  readonly wrist: Spot;
  readonly half: number;
  /** Its forearm is painted before something broader, as Clot's disc or the mouth of Squeeze Engine's bell: that is not drawn in and not cut with it. */
  readonly set?: boolean;
  readonly pinch: Spot;
  /** Its arm comes from above. */
  readonly down?: true;
  /** So high is a picture whose hand is of this size, where this one is higher or lower than that. */
  readonly like?: number;
  /** Down to here it is her hand, and below it only forearm. */
  readonly heel?: number;
  /** It is drawn in ink, from its wrist on, and stays as it is. */
  readonly ink?: true;
  /** Its forearm is cut there, and nothing is painted below (`look/slim.ts`). */
  readonly ends?: number;
};
/** How high a picture is by which the size of its hand is reckoned. */
export const highOf = (hand: Painted): number => hand.like ?? hand.h;
/** Where a part is shown small and by itself, a hand in ink hangs from above as it does from her in a fight: `high` is how much of it is seen, `all` how high its picture is (asked for so, 2026-12-26). The rest of its picture is over that, and its arm goes out of sight there: cut off straight, the weapons had lost their tops (reported 2026-12-26). */
export const hangsDown = (hand: Pick<Painted, "ink">, high: number, all: number): { readonly rotate?: string; readonly marginTop?: number; readonly maskImage?: string } => (hand.ink === true ? { rotate: "180deg", marginTop: high - all, maskImage: `linear-gradient(#000 ${((71 * high) / all).toFixed(1)}%, transparent ${((99 * high) / all).toFixed(1)}%)` } : {});
const OLD = {
  /** Its fingers up. */
  up: { w: 280, h: 389, wrist: { x: 47, y: 374 }, half: 40, pinch: { x: 214, y: 122 } },
  /** Its fingers down, round what hangs in it. */
  down: { w: 339, h: 385, wrist: { x: 154, y: 12 }, half: 35, pinch: { x: 88, y: 268 }, down: true },
} as const satisfies Record<string, Painted>;
export type HandOf = keyof typeof OLD;
export const HANDS: Readonly<Record<HandOf, Painted>> = wanted ? { up: HOLD, down: HOLD } : OLD;
/** The picture of a hand, or of what of it lies before the thing. */
export const handPicture = (of: HandOf, front: boolean): string => (wanted ? holds(front) : (painted(`hand/${of}${front ? "-front" : ""}`) ?? ""));

/** A hand as it is seen now: what it has between its fingers is at `at`; `turn` in radians, as a clock turns; `size` pixels for one of its picture; `other`: the other one of the pair. */
export type Pose = { readonly hand: Painted; readonly at: Spot; readonly turn: number; readonly size: number; readonly other: boolean };

/** How a picture of it is laid on the page, its own corner at the page's. */
export function laidOn({ hand: { pinch }, at, turn, size, other }: Pose): string {
  return `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) rotate(${turn.toFixed(4)}rad) scale(${(other ? -size : size).toFixed(4)}, ${size.toFixed(4)}) translate(${-pinch.x}px, ${-pinch.y}px)`;
}
/** Where a dot of its picture is on the page. */
export function onPage({ hand: { pinch }, at, turn, size, other }: Pose, dot: Spot): Spot {
  const x = (dot.x - pinch.x) * (other ? -size : size), y = (dot.y - pinch.y) * size, [c, s] = [Math.cos(turn), Math.sin(turn)];
  return { x: at.x + x * c - y * s, y: at.y + x * s + y * c };
}
/** Where its wrist is, and which way the hand goes from there: 0 up. */
export const wristOf = (pose: Pose): Spot & { readonly way: number } => ({ ...onPage(pose, pose.hand.wrist), way: pose.turn + (pose.hand.down === true ? Math.PI : 0) });
/** Between two ways, the short way round. */
export const turned = (from: number, to: number, share: number): number => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * share;

/** Where on its picture a thing is taken, as shares of it, when it has a place for a hand. */
const TAKEN: Readonly<Record<string, readonly [number, number]>> = { bigLoudOne: [0.84, 0.76], hatStand: [0.72, 0.7], tinOpener: [0.12, wanted ? 0.7 : 0.74] };
/** Whether the hand whose thumb is on the left has it. `left`: it lies over the hinder half of her. */
export const otherHand = (id: string | null, left: boolean): boolean => { const own = TAKEN[id ?? ""]; return own === undefined ? left : own[0] > 0.5; };

/** How far in from its edge a thing is taken, for each of its height: two fingers lie before that edge then, and the thumb behind it. */
const IN = 0.22;
const EYE = 48, edges = new Map<string, readonly [number, number]>();
/** Where the hand has a thing: at the edge that is seen, low enough that the fingers do not hide it (asked for so, 2026-12-23). */
/** `block`: it is of stone, as high as her hand is long. It is taken at its very edge: farther in all of the hand is behind it, and the end of its thumb lay alone on the stone, like a hole in that (asked for so, 2026-12-24). */
export function takenBy(id: string | null, pic: HTMLImageElement | null, other: boolean, block = false): readonly [number, number] {
  const own = TAKEN[id ?? ""];
  if (own !== undefined) return own;
  // Without the new look low at its side, so that all of it is seen.
  if (!wanted) return [other ? 0.71 : 0.29, id === null ? 0.62 : 0.72];
  if (pic === null || pic.naturalWidth === 0) return [other ? 0.8 : 0.2, 0.64];
  const key = `${pic.src} ${other} ${block}`, had = edges.get(key);
  if (had !== undefined) return had;
  const g = Object.assign(document.createElement("canvas"), { width: EYE, height: EYE }).getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  g.drawImage(pic, 0, 0, EYE, EYE);
  const seen = g.getImageData(0, 0, EYE, EYE).data, there = (x: number, y: number): boolean => (seen[(y * EYE + x) * 4 + 3] as number) > 128, more = block ? 0 : IN * (pic.naturalHeight / pic.naturalWidth);
  // The row where most of it lies beyond the hand, of those a hand comes to from below.
  let best: readonly [number, number] = [other ? 0.8 : 0.2, 0.64], most = 0;
  for (let y = Math.round(EYE * 0.56); y < EYE * 0.78; y++) {
    const row = Array.from({ length: EYE }, (_, i) => (other ? EYE - 1 - i : i)), first = row.findIndex((x) => there(x, y)), full = row.filter((x) => there(x, y)).length;
    if (first < 0 || full <= most + 1) continue;
    const x = Math.min(0.5, first / EYE + more);
    most = full; best = [other ? 1 - x : x, y / EYE];
  }
  edges.set(key, best);
  return best;
}
