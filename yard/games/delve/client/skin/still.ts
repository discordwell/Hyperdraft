// A card's picture: the scene it is taken in stands in takes.ts, each with a place of its own for the eye, and is drawn from
// there out of the blocks the fight's stage is made of (eye.ts).
//
// The ground behind it is its job's: ember for a blow, day for a wall, night for a light, the cave for the vein.
// A hand of seven is read by those before a single tool is.

import { TALL_STEPS } from "../../../../packages/shell/src/ui/card/tall.ts";
import { INK as I, RUN, tone } from "../skin.tsx";
import { moveOf } from "./acts.ts";
import type { Stamp } from "./batch.ts";
import { modelOf } from "./cast.ts";
import { Scene, seen } from "./eye.ts";
import { land } from "./land.ts";
import { surface } from "./paint.ts";
import { STEP } from "./still-key.ts";
import { TAKES, framed, type Take } from "./takes.ts";
import { type Raster, noise } from "./voxels.ts";

/** What a card is for, as its picture says it. */
export type Job = "hit" | "guard" | "light" | "dig" | "cairn" | "crack" | "help";

/** What a card is for where its act on the stage does not say it (acts.ts). */
const JOBS: Readonly<Record<string, Job>> = {
  delve_pick: "dig", delve_mattock: "dig",
  delve_foot: "cairn", delve_hurdle: "guard", delve_standing: "guard", delve_gatepost: "guard",
  delve_topple: "hit", delve_landslide: "hit", delve_cavein: "hit",
  delve_salt: "help", delve_hush: "help",
  delve_bothhands: "hit",
  delve_grease: "dig",
  delve_lastjob: "crack",
  delve_downstairs: "dig",
  delve_isthatall: "guard",
  delve_putback: "dig",
  delve_bridge: "hit",
  delve_runaway: "dig",
  delve_bone: "crack",
  delve_kit: "light",
};

/** What the picture of `card` says it is for. */
export function jobOf(card: string): Job {
  const own = JOBS[card], m = moveOf(card);
  const has = (...of: string[]) => m.pieces.some(p => of.includes(p.of));
  if (own !== undefined) return own;
  if (m.stand === "face") return "dig";
  if (has("wall") || m.motion === "brace") return "guard";
  if (has("glow", "beam")) return "light";
  if (has("cairn")) return "cairn";
  if (m.stand === "foe" || m.motion === "throw" && !has("crack")) return "hit";
  return has("crack") ? "crack" : "help";
}

/** The window a shot is set for, tall for its width, and the tallest a card has (the shell's steps). */
const SET = TALL_STEPS[0], TALL = TALL_STEPS.at(-1)!;
/** A picture made for the tallest is the same shot with this share of its further rows under it and the others over it, and every lower window cuts it so (card.tsx `STILL_CSS`). */
export const UNDER = .4;
/** Where the shot stands in a picture `w` by `h`: how high it is and how far up. A phone's block, narrower than any card's window, is a shot of its own. */
function setIn(w: number, h: number): { readonly tall: number; readonly up: number } {
  const tall = h > TALL*w+1 ? h : Math.min(h, w*SET);
  return { tall, up: Math.round((h-tall)*UNDER) };
}

/** What a picture is painted on: a canvas of the page's, or a worker's own (still-worker.ts). */
export type Paper = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Paints the picture of `card` over the whole of `ctx`, a part at each step, so that whoever draws it can stop between them (stills.ts). */
export function* still(ctx: Paper, card: string): Generator<void, void> {
  const { width: w, height: h } = ctx.canvas;
  ctx.imageSmoothingEnabled = false;
  const stamp: Stamp = (img, x, y, a, b, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x, y, a, b);
  };
  const foe = BODY.exec(card)?.[1];
  if (foe !== undefined) {
    yield* lying(foe, w, h, stamp);
    return;
  }
  stamp(surface(yield* pictured(card, w, h)), 0, 0, w, h);
}

/** The picture of `card` in cells, `w` by `h`. A card with none in takes.ts has none, and wears its sign (stills.ts). */
export function* pictured(card: string, w: number, h: number): Generator<void, Raster> {
  const take = TAKES[card];
  if (take === undefined) throw new Error(`no picture of ${card} in takes.ts`);
  const { eye, light, bare = false, scene } = framed(take, w, h), job = jobOf(card);
  const s = new Scene(), [, , far, floor] = BEHIND[job];
  // A low window's shot is set for the lowest that cuts it: a full hand's took the top off what the picture is about.
  const cut = Math.min(STEP-1, h>>1), { tall, up } = h < SET*w ? { tall: h-cut, up: Math.round(cut*UNDER) } : setIn(w, h);
  // A window narrower than a card's own, as a phone's block is: from farther back, so that what she holds stays in it.
  const back = h > TALL*w+1 ? 1.4 : 1;
  scene(s);
  if (!bare) s.level(floor).ridge(far);
  yield;
  return yield* seen(s, { ...eye, high: eye.high*back }, { w, h, tall, under: up }, BEHIND[job], light);
}

/** The card of a foe she felled (content/bodies.ts), at any noise level. No act of hers tells it: it lies where it fell. */
const BODY = /^(delve_\w+?)_body(_\d+)?$/;
function* lying(foe: string, w: number, h: number, stamp: Stamp): Generator<void, void> {
  const { tall, up } = setIn(w, h), low = up+Math.round(tall*.12);
  stamp(surface(yield* ground(w, h, low)), 0, 0, w, h);
  yield;
  const one = (yield* modelOf(`enemy/${foe}`, "defeat").standing(false, 1)).raster;
  yield;
  const { raster } = yield* modelOf(`enemy/${foe}`, "defeat").standing(false, Math.min(w*.84/one.w, tall*.7/one.h));
  stamp(surface(raster), Math.round((w-raster.w)/2), h-low-raster.h, raster.w, raster.h);
}

/** The colours behind her, by what the card is for; a window whose picture is still being drawn shows them too (card.tsx). */
export const BEHIND: Readonly<Record<Job, readonly [sky: string, low: string, far: string, floor: string]>> = {
  hit: [I.hot, I.rootsMetal, I.wine, I.bark],
  guard: [RUN.sky, RUN.skyLow, I.hill, I.turf],
  light: [I.deep, I.unread, I.pine, I.pine],
  dig: [I.basalt, I.granite, I.slateDeep, I.granite],
  cairn: [I.jade, I.roseLight, I.pine, I.turf],
  crack: [I.wine, I.tile, I.folkDeep, I.tile],
  help: [I.mist, I.cloud, I.slate, I.ash],
};
/** What a felled foe lies on: the day's sky in three steps, a ridge of blocks and the floor, `under` how far below the picture. */
function* ground(w: number, h: number, under: number): Generator<void, Raster> {
  const [sky, low, far, floor] = BEHIND.guard, r = land(w, h, 0), base = -under, { tall, up } = setIn(w, h);
  r.fill(0, 0, w, h, sky);
  r.fill(0, 0, w, up+Math.round(tall*.62), tone(sky, 1));
  r.fill(0, 0, w, up+Math.round(tall*.36), low);
  const u = Math.max(5, Math.round(tall/7));
  for (let x = -w, i = 0; x < w; x += u, i++) r.box(x, base+Math.round(tall*.1), tall*.8, u, u+noise(i, 7)%u, u, far, "bed", -1, i);
  r.layer();
  for (let i = -16; i < 18; i++) {
    if (i%6 === 0) yield;
    for (let j = -2; j < 4; j++) r.box(i*u, base-u, (j+Math.floor(i/2))*u, u, u, u, floor, "rock", -1-noise(i, j)%2, noise(i, j));
  }
  return r;
}
