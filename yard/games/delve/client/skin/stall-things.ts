// What moves by itself at the trader's stall when she comes or points at it (2026-12-23, as asked: "hanging wares that swing a
// little when one points at them, ... whoever minds the stall shifts weight and looks up as she comes"): wares hung under the
// cart, and the carter's dog. Nobody stands at the stall and nothing on it speaks, so it is a dog who minds it. Each is a
// row of pictures side by side, and here it is said which of them is seen at a step (lives.ts `STEP`).

import { INK as I } from "../skin.tsx";
import { GUST } from "./lives.ts";
import { Raster, noise } from "./voxels.ts";

/** Pictures side by side, `n` of them, each `w` by `h`. */
function row(n: number, w: number, h: number, draw: (i: number) => Raster): Raster {
  const r = new Raster(n*w, h);
  for (let i = 0; i < n; i++) draw(i).pixels.forEach((ink, k) => { if (ink) r.pixels[Math.floor(k/w)*r.w+i*w+k%w] = ink; });
  return r;
}

// ---- what hangs under the cart -----------------------------------------------------------------------------------------

/** The picture of a hung ware, its hook in the middle of the top, the room it takes as it hangs, and how many hang side by side at the most. */
export const HUNG = { w: 18, h: 19, room: 11, most: 2 } as const;
/** How far it swings, to its left first: how it hangs is the first picture. */
const LEANS = [0, -7, 7, -14, 14] as const;
type Part = (ink: string, u: number, v: number, wide: number, tall: number, near?: number, light?: number) => void;
/** Each ware by its parts, their middles from the hook: `v` down. */
const WARES: readonly ((put: Part) => void)[] = [
  // A pulley block with its hook, to lift stones by (2026-12-24, as asked: nothing here is of a kitchen).
  (put) => {
    put(I.iron, 0, 1.5, 2, 3, 0, -1);
    for (const [w, h] of [[5, 9], [7, 6]] as const) put(I.wood, 0, 7, w, h, 1);
    put(I.iron, 0, 7, 1.6, 9, 2, -3);
    put(I.basalt, 0, 7, 3, 3, 3, -2);
    put(I.iron, 0, 12.5, 1.6, 3, 1, -1);
    for (const [u, v, w, h] of [[0, 16.5, 5, 1.6], [2.2, 15, 1.6, 3], [-2.2, 15.5, 1.6, 2]] as const) put(I.iron, u, v, w, h, 1, -1);
  },
  // A plumb line, for walls.
  (put) => {
    put(I.ash, 0, 3.5, 1, 7, 0, 1);
    put(I.oak, 0, 7, 3, 1.6, 1);
    for (const [v, w] of [[9, 6], [11, 5], [13, 3]] as const) put(I.brass, 0, v, w, 2.2, 2);
    put(I.iron, 0, 15.2, 2, 2.4, 2, 1);
    put(I.iron, 0, 17, 1, 1.4, 2, 1);
  },
  // A coil of rope.
  (put) => {
    put(I.iron, 0, 1, 1, 2, 0, -2);
    for (const [w, h] of [[10, 6], [8, 9], [5, 11]] as const) put(I.ash, 0, 8, w, h, 1, -2);
    put(I.bark, 0, 8.5, 4, 5, 3, -4);
    put(I.ash, 3, 13.5, 1.4, 5, 2, -1);
  },
];

/** The `i`th ware as it hangs and as it swings. */
export const hung = (i: number): Raster => row(LEANS.length, HUNG.w, HUNG.h, (k) => {
  const r = new Raster(HUNG.w, HUNG.h), a = LEANS[k]!*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  const axes = [[c, -s, 0], [s, c, 0], [0, 0, 1]] as const;
  WARES[i%WARES.length]!((ink, u, v, wide, tall, near = 0, light = 0) => r.turned([HUNG.w/2+u*c-v*s, HUNG.h-u*s-v*c, -near], axes, [wide/2, tall/2, .5], ink, "steel", light));
  return r;
});

/** It swings once in so many steps, and so many more until it is nearly still. */
const SWING = { long: 13, dies: 17 } as const;
/** How each is heard as it is set swinging: a pulley block, a plumb line, a coil of rope. */
export const SWAYS = [{}, { rate: 1.3 }, { rate: 0.72, gain: -4 }] as const;
/** How far it hangs from straight, 2 at the most each way, so many steps after a push so strong. */
const swung = (since: number, push: number): number => (since < 0 ? 0 : Math.round(push*Math.exp(-since/SWING.dies)*Math.sin(2*Math.PI*since/SWING.long)));
/** Which picture of the ware hung at `x` is seen: a push swings it, and the wind that stirs the cloth over it, a little. */
export function hangsAt(step: number, x: number, pushed: number): number {
  const wind = step%GUST.every-Math.round(x/GUST.pace), by = swung(step-pushed, 2.6) || swung(wind, 1.2);
  return by === 0 ? 0 : by < 0 ? (by < -1 ? 3 : 1) : by > 1 ? 4 : 2;
}

// ---- who minds the stall -------------------------------------------------------------------------------------------------

/** The dog's pictures: how wide and high each is, how far his head reaches in it, and how far before the cart's wheels he lies. */
export const MINDER = { w: 34, h: 21, head: 15, low: 7 } as const;
/** How he lies: his head up, half up or on his paws; how far he has breathed in; an ear turned; his tail up; his weight on his other side. */
type Lies = { readonly head: "up" | "half" | "down"; readonly in?: boolean; readonly ear?: boolean; readonly tail?: boolean; readonly shifts?: boolean };
const LIES = {
  up: { head: "up" }, breathes: { head: "up", in: true }, ear: { head: "up", ear: true }, wags: { head: "up", tail: true }, shifts: { head: "up", shifts: true },
  half: { head: "half" }, down: { head: "down" }, sleeps: { head: "down", in: true }, dreams: { head: "down", ear: true },
} as const satisfies Record<string, Lies>;
type Pose = keyof typeof LIES;
const POSES = Object.keys(LIES) as readonly Pose[];

function dog({ head, in: in_ = false, ear = false, tail = false, shifts = false }: Lies): Raster {
  const r = new Raster(MINDER.w, MINDER.h), put = (ink: string, x: number, y: number, z: number, w: number, h: number, d: number, light = 0) => r.box(x, y, z, w, h, d, ink, "hide", light, noise(x, y, z) & 3);
  const back = in_ ? 1 : 0, over = shifts ? 1 : 0;
  // His body along the ground, the haunch nearer, and his legs before him.
  put(I.furDeep, 9, 1, 2, 15, 7+back, 6);
  put(I.mane, 11, 8+back, 3, 12, 1, 4, 1);
  put(I.furDeep, 18+over, 1, 0, 7, 7, 7, 1);
  put(I.furPale, 16+over, 1, -1, 7, 2, 2);
  put(I.furPale, 8, 1, 1, 4, 7, 4, 0);
  put(I.furDeep, 4, 1, 5, 8, 2, 2, -1);
  put(I.furPale, 2-over, 1, 0, 9, 2, 3, 1);
  if (tail) for (const [x, y] of [[25, 4], [27, 6]] as const) put(I.furDeep, x, y, 3, 3, 3, 2);
  else put(I.furDeep, 24+over, 1, 3, 5, 2, 2);
  if (tail) put(I.furPale, 28, 9, 3, 2, 3, 2, 1);
  else put(I.furPale, 28+over, 1, 3, 3, 2, 2, 1);
  const x = head === "up" ? 4 : head === "half" ? 3 : 1, y = (head === "up" ? 8 : head === "half" ? 5 : 3)+(head === "up" ? back : 0);
  put(I.scarf, x+1, y-1, 0, 7, 2, 5);
  put(I.gold, x+3, y-2, -1, 2, 2, 1, 1);
  put(I.furDeep, x, y, -1, 9, 7, 6, 1);
  put(I.furPale, x+3, y+3, -2, 3, 4, 1, 1);
  put(I.furPale, x+2, y, -3, 5, 3, 3, 1);
  put(I.soot, x+3, y+2, -4, 3, 1, 1);
  for (const e of [x+1, x+7]) put(head === "down" ? I.soot : I.eye, e, y+4, -2, 1, head === "down" ? 1 : 2, 1);
  if (head !== "down") for (const e of [x+1, x+7]) put(I.soot, e, y+4, -3, 1, 1, 1);
  // His ears: up as he looks, at his sides as he sleeps.
  const at = head === "down" ? y+5 : y+7;
  put(I.mane, x-1, ear ? at-1 : at, 1, 3, head === "down" ? 2 : 3, 2);
  put(I.mane, x+7, at, 1, 3, head === "down" ? 2 : 3, 2);
  return r;
}

/** All his pictures, side by side. */
export const minder = (): Raster => row(POSES.length, MINDER.w, MINDER.h, (i) => dog(LIES[POSES[i]!]));

/** In steps: he sleeps until he hears her, then looks up; so long he looks before he lays his head down, and so often he looks up again by himself; so long he wags at whoever points at him. */
const MINDS = { hears: 7, looks: 170, again: 420, wags: 30 } as const;
/** How he lies so many steps after she came, and so many after he was last pointed at. */
export function mindsAt(came: number, pointed: number): number {
  const pose = ((): Pose => {
    if (pointed < MINDS.wags) return pointed < 2 ? "half" : (pointed >> 1)%2 ? "wags" : "up";
    const since = Math.min(pointed, came%MINDS.again);
    if (since < MINDS.hears) return since > 3 ? "dreams" : "down";
    if (since < MINDS.hears+3) return "half";
    if (since < MINDS.looks) {
      const at = since-MINDS.hears;
      return at > 34 && at < 46 || at > 120 ? "shifts" : at%53 > 49 ? "ear" : at%26 > 18 ? "breathes" : "up";
    }
    return since < MINDS.looks+3 ? "half" : since%97 > 94 ? "dreams" : since%34 > 20 ? "sleeps" : "down";
  })();
  return POSES.indexOf(pose);
}
const RESTS: ReadonlySet<Pose> = new Set(["down", "sleeps", "dreams"]);
/** What is heard of him from one picture to the next (2026-12-23): the tag at his neck as he lifts his head, and his tail as it comes down. */
export function heardOf(was: number, now: number): "dog.tag" | "dog.tail" | null {
  const [from, to] = [POSES[was]!, POSES[now]!];
  return RESTS.has(from) && !RESTS.has(to) ? "dog.tag" : from === "wags" && to === "up" ? "dog.tail" : null;
}
