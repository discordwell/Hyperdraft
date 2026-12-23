// A card's picture: Wren at the card's own act (acts.ts), held on the frame that tells it best, with what she does it to.
// It is drawn as the fight's stage draws it, so a card shows what is seen when it fires.
//
// The ground behind her is its job's: ember for a blow, day for a wall, night opened by a light, the cave for the vein.
// A hand of seven is read by those before a single tool is. The thing of the card stands closer and larger than on the
// stage: a hand card's window is 62 px high.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { TALL_STEPS } from "../../../../packages/shell/src/ui/card/tall.ts";
import type { Plan } from "../plan.ts";
import { INK as I, RUN, tone } from "../skin.tsx";
import { moveOf, type Move, type Stand } from "./acts.ts";
import { Actor, TAIL, reachOf, type Running } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { modelOf } from "./cast.ts";
import { Scene, seen } from "./eye.ts";
import { held, type Item } from "./held.ts";
import { land } from "./land.ts";
import type { MotionName } from "./motions.ts";
import { solid, surface } from "./paint.ts";
import { drawPieces, type View } from "./pieces.ts";
import { STEP } from "./still-key.ts";
import { TAKES, framed, type Take } from "./takes.ts";
import { Model, Raster, noise } from "./voxels.ts";
import { REST, headOf, wren, type Body } from "./wren.ts";

/** What a card is for, as its picture says it. */
export type Job = "hit" | "guard" | "light" | "dig" | "cairn" | "crack" | "help";

/** How a wall is laid, where it is not laid level: with merlons, a stair, half down, or its top course in the air. */
type Laid = "merlons" | "stair" | "broken" | "lifted" | "shored";

/** How a picture is taken: by motion, and where a card's own act does not say it best, by card. */
export type Shot = {
  readonly job?: Job;
  /** She is at the rock face, as when she digs. */
  readonly digs?: boolean;
  /** Where it is done, where the picture shows another moment of it than its blow. */
  readonly stand?: Stand;
  /** A foe's near side, in her cells from her place, and none for 0. A blow's and a throw's stands in the picture unasked. */
  readonly foe?: number;
  /** Her body, on the act's clock: 0.5 as it lands. */
  readonly at?: number;
  /** What comes of it, ms after it lands. */
  readonly after?: number;
  /** How far before her what she makes stands, in her cells. */
  readonly back?: number;
  /** What is in her hands, this many times as large as on the stage, and no larger than `most`. */
  readonly big?: number;
  readonly most?: number;
  /** The picture's height in her cells, its foot over the floor, and its middle from her place. */
  readonly high?: number;
  readonly foot?: number;
  readonly mid?: number;
  readonly laid?: Laid;
  /** The courses of its wall, where they hide too much of her. */
  readonly rows?: number;
  /** Where the pose hides what the picture is about. */
  readonly pose?: Partial<Body>;
};

const MOTION: Readonly<Record<MotionName, Shot>> = {
  strike: { high: 28, foot: 7, mid: 15, big: 1.25 },
  heave: { high: 31, foot: 1, mid: 17, big: 1.1, at: .485, foe: 24 },
  tap: { high: 31, foot: 6, mid: 11, big: 1.25, most: 1.6, at: .37, foe: 25, pose: { gx: 17, gy: 21 } },
  brace: { high: 28, foot: 3, mid: 8, back: 13 },
  build: { high: 31, foot: 3, mid: 13, pose: { hx: 15, gx: 12, lean: 16, nod: 4 } },
  light: { high: 34, foot: 12, mid: 5, big: 1.5, most: 1.6, pose: { hx: 14, look: 24 } },
  dig: { high: 33, foot: 5, mid: 7, big: 1.35, at: .36, after: -200 },
  spin: { high: 30, foot: 0, mid: 18, big: 1.1, foe: 26 },
  rap: { high: 27, foot: 8, mid: 15, big: 1.3, most: 1.7 },
  throw: { high: 29, foot: 8, mid: 19, big: 1.2, most: 1.4, at: .28, after: -160, foe: 37 },
  bore: { high: 28, foot: 1, mid: 17, big: 1.2, foe: 27 },
  pry: { high: 32, foot: 8, mid: 14, big: 1.2, most: 1.7, at: .74, foe: 24 },
  stack: { high: 32, foot: 3, mid: 12, back: 18, after: 60 },
  plant: { high: 31, foot: 1, mid: 14, back: 24, after: 60, pose: { nod: -4, lean: 20 } },
  flash: { high: 29, foot: 8, mid: 15, big: 1.15, most: 1.35, after: 90 },
  hone: { high: 26, foot: 4, mid: 7, big: 1.25, after: 90, pose: { nod: -8, lean: 8, look: 40 } },
  look: { high: 28, foot: 0, mid: 14, back: 25, pose: { nod: -8, lean: 28, look: 58, gx: 17, gy: 10, hx: 19, hy: 7 } },
  rest: { high: 26, foot: 11, mid: 5, big: 1.2, most: 1.6 },
  topple: { high: 31, foot: 1, mid: 21, back: 25, after: 90, pose: { nod: 0, lean: 34 } },
  gather: { high: 30, foot: 7, mid: 2, big: 1.1, most: 1.2, at: .62 },
};

export const SHOTS: Readonly<Record<string, Shot>> = {
  delve_pick: { digs: true },
  delve_mattock: { digs: true, mid: 5, high: 35 },
  delve_brace: { pose: { tz: 45 } },
  // The whole swing, and both picks of a double one.
  delve_swing: { at: .4, high: 34, foot: 2, mid: 10 },
  delve_doubleshift: { at: .5, high: 36, foot: 3, mid: 4, pose: { hx: 15, hy: 24, ta: 20, gx: 16, gy: 14 } },
  delve_faultline: { high: 40, foot: -3, mid: 16, after: 260 },
  delve_capstone: { high: 44, foot: 1, mid: 14 },
  delve_lightroom: { high: 38, foot: 8, mid: 6, big: 1.3, most: 2.2, pose: { hx: 14, hy: 34, gx: 12, gy: 33, look: 40 } },
  delve_foot: { job: "cairn", back: 20, mid: 11 },
  // Each wall by how it is laid.
  delve_rampart: { laid: "merlons", foot: 2, high: 38, pose: { y: 6 } },
  delve_fold: { laid: "lifted", foot: 2, high: 38, pose: { y: 6 } },
  delve_rebuild: { laid: "broken", pose: { y: 1 } },
  delve_staggered: { laid: "stair" },
  delve_buttress: { laid: "shored", pose: { y: 1 } },
  delve_behindwall: { rows: 4, pose: { y: -5 } },
  delve_hurdle: { job: "guard" },
  delve_standing: { job: "guard" },
  delve_gatepost: { job: "guard" },
  delve_getbehind: { rows: 2, pose: { hx: 14, hy: 24, gx: 10, gy: 24 } },
  delve_raisecourse: { rows: 3, pose: { hx: 14, hy: 30, gx: 12, gy: 30 }, high: 36, foot: 4 },
  // What comes down, comes down on somebody.
  delve_topple: { foe: 40, job: "hit", after: 40 },
  delve_landslide: { foe: 40, job: "hit", after: 210 },
  delve_cavein: { foe: 28, job: "hit", stand: "block", after: 30, high: 38, foot: 3 },
  delve_penin: { foe: 32, stand: "block", back: 26 },
  delve_salt: { job: "help", foe: 0, at: .5, mid: 7, high: 34, foot: 2, pose: { hx: 15, hy: 18, ta: 130 } },
  // What she sets it to, and what she sets to it.
  delve_dowsing: { after: 330, pose: { hx: 16, hy: 14, ta: 50 } },
  delve_findgrain: { pose: { hx: 13, hy: 24, ta: 30 } },
  delve_gap: { back: 32, mid: 21, high: 32, pose: { hx: 9, hy: 12 } },
  delve_readstones: { pose: { hx: 20, hy: 14 }, back: 30, mid: 17 },
  delve_flaws: { pose: { hx: 20, hy: 14 }, back: 30, mid: 17 },
  delve_clear: { at: .42, after: -90 },
  delve_muffle: { big: 1.6 },
  delve_prospector: { after: 420 },
  // Nothing before her face.
  delve_kit: { pose: { hx: -14 }, mid: 0 },
  delve_crust: { most: .95 },
  delve_longshift: { most: 1.05 },
  delve_hush: { job: "help", pose: { shut: 0, y: -5, lean: 8, nod: 2 } },
  // Her eyes in the dark, and nothing else.
  delve_eyes: { high: 18, foot: 4, mid: 9, pose: { nod: -4, lean: 14, look: 34 } },
};

/** What the picture of `card` says it is for. */
export function jobOf(card: string): Job {
  const own = SHOTS[card] ?? {}, m = moveOf(card, own.digs ?? false);
  const has = (...of: string[]) => m.pieces.some(p => of.includes(p.of));
  if (own.job !== undefined) return own.job;
  if (m.stand === "face") return "dig";
  if (has("wall") || m.motion === "brace") return "guard";
  if (has("glow", "beam")) return "light";
  if (has("cairn")) return "cairn";
  if (m.stand === "foe" || m.motion === "throw" && !has("crack")) return "hit";
  return has("crack") ? "crack" : "help";
}

const FOE = "foe" as FigureId, CONTACT = 1000;
type Taken = { readonly actor: Actor; readonly shot: Shot; readonly job: Job; readonly body: Body; readonly item: Item | null; readonly t: number; readonly foe: "struck" | "stands" | null; readonly near: number };

/** The act of `card`, played as far as its picture on a stage of its own, whose cells are `cell` across: her place is at 0. */
function take(card: string, cell: number): Taken {
  const own = SHOTS[card] ?? {}, act = moveOf(card, own.digs ?? false), shot = { at: .5, ...MOTION[act.motion], ...own, pose: { ...MOTION[act.motion].pose, ...own.pose } };
  const grown = (i: Item | null) => i === null ? null : { ...i, size: Math.min(shot.most ?? 9, (i.size ?? 1)*(shot.big ?? 1)) };
  const stand = shot.stand ?? act.stand;
  const move: Move = { ...act, stand, lead: grown(act.lead), off: grown(act.off), back: shot.back ?? act.back, length: act.length*(act.motion === "tap" ? 1 : shot.big ?? 1), pieces: act.pieces.filter(p => p.of !== "glow" && p.of !== "send" && p.of !== "wall") };
  const reach = reachOf(move)*cell, near = shot.foe === undefined ? reach-3*cell : shot.foe*cell, face = reach-cell;
  const wolf = { x: near+15*cell, near, tall: 21*cell, wide: 34*cell };
  const mark = move.stand === "foe" ? near : move.stand === "face" ? face : move.back*cell;
  const actor = new Actor({ home: 0, tall: 33*cell, cell, foe: () => wolf, foes: () => [wolf], spots: [face-132*cell, face-32*cell] });
  const aimed = move.stand === "foe" || move.pieces.some(p => p.of === "beam" || p.of === "throw" || p.of === "roof" || p.of === "fall");
  const plan: Plan = { spot: null, lead: CONTACT, on: aimed ? [FOE] : [], blows: [], digs: own.digs ? 2 : 0, metal: null, nth: 1, stood: false, falls: true, then: null };
  const r: Running = { name: card, plan, move, began: 0, contacts: [CONTACT], due: [], landed: 0, was: REST, ways: [{ t0: 0, t1: 0, from: 0, to: 0 }], mark, left: null, cleared: null, to: null, seed: 3 };
  actor.played.push(r);
  const { at } = shot, body = { ...actor.body(at <= .5 ? at*2*CONTACT : CONTACT+(at-.5)*2*TAIL), ...shot.pose };
  return { actor, shot, job: jobOf(card), body, item: move.lead, t: CONTACT+(shot.after ?? 40), foe: stand === "foe" ? "struck" : own.foe !== 0 && (own.foe !== undefined || act.motion === "throw") ? "stands" : null, near };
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
  if (card === "delve_rubble") {
    yield* heaped(w, h, stamp);
    return;
  }
  // A window narrower than a card's own, as a phone's block is: from farther back, so that what she holds stays in it.
  const back = h > TALL*w+1 ? 1.4 : 1, own = TAKES[card];
  if (own !== undefined) {
    stamp(surface(yield* taken(own, jobOf(card), w, h, back)), 0, 0, w, h);
    return;
  }
  const { high: near = 28, foot = 4, mid = 10 } = take(card, 1).shot;
  const high = near*(back > 1 ? back : Math.max(1, h/w/SET)), k = h/high, s = take(card, k);
  const x = Math.round(w/2-mid*k), floor = h-setIn(w, h).up+Math.round(foot*k), move = s.actor.played[0]!.move;
  const head = headOf(s.body, 0), lamp = s.job === "light" ? { x: x+(head.x+3)*k, y: floor-(head.y+(s.shot.big ?? 1)*6)*k } : null;
  yield;
  stamp(surface(yield* ground(s.job, w, h, floor-h, lamp, glowOf(card))), 0, 0, w, h);
  yield;
  const on: Stamp = (img, a, b, c, d, alpha) => stamp(img, a+x, b, c, d, alpha);
  const v: View = { stamp: on, w, h, unit: 1, k, floor, t: s.t };
  if (s.foe === "struck") drawPieces(v, s.actor, "back");
  yield;
  if (s.foe !== null) {
    const st = yield* modelOf("enemy/delve_wolf", s.foe === "struck" ? "hit" : "idle").standing(false, k);
    on(surface(st.raster, -2), Math.round(s.near), Math.round(floor-st.raster.h+2*k), st.raster.w, st.raster.h);
  }
  yield;
  if (s.foe !== "struck") drawPieces(v, s.actor, "back");
  yield;
  const m = new Model();
  const hands = s.actor.hands(s.t), empty = s.t >= CONTACT && ["stack", "plant"].includes(move.motion);
  wren(m, s.body, empty ? { ...hands, lead: null } : { lead: move.lead, off: move.off });
  const st = yield* m.standing(true, k);
  yield;
  // Her own place in her model, as stage.ts stands her.
  on(surface(st.raster), Math.round(-(st.x-5*k+3.5*k*.625)), Math.round(floor-st.raster.h+st.y+5*k*.25+3.5*k*.5), st.raster.w, st.raster.h);
  yield;
  const wall = moveOf(card).pieces.find(p => p.of === "wall");
  if (wall !== undefined && wall.of === "wall") {
    const st = yield* courses(wall, s.shot).standing(true, k);
    on(surface(st.raster), Math.round(WALL*k-st.x), Math.round(floor-st.raster.h+st.y+WALL*k*.25-UP*k), st.raster.w, st.raster.h);
  }
  drawPieces(v, s.actor, "front");
  drawPieces(v, s.actor, "over");
  if (s.foe === "struck" && s.shot.at === .5) {
    // Where it lands.
    const hit = headOf(s.body, move.length), px = hit.x*k, py = floor-(hit.y-hit.x*.25)*k, c = Math.max(1, Math.round(k*1.1));
    for (const [a, b] of [[-5,-5],[5,-5],[-5,5],[5,5],[0,-7],[7,0]] as const) on(solid(a === 0 || b === 0 ? I.lamp : I.gold), Math.round(px+a*k-c/2), Math.round(py+b*k-c/2), c, c);
  }
}

/** A picture with an eye of its own (takes.ts), on the ground of what the card is for. */
function* taken(take: Take, job: Job, w: number, h: number, back: number): Generator<void, Raster> {
  const { eye, light, bare = false, scene } = framed(take, w, h);
  const s = new Scene(), [, , far, floor] = BEHIND[job];
  // A low window's shot is set for the lowest that cuts it: a full hand's took the top off what the picture is about.
  const cut = Math.min(STEP-1, h>>1), { tall, up } = h < SET*w ? { tall: h-cut, up: Math.round(cut*UNDER) } : setIn(w, h);
  scene(s);
  if (!bare) s.level(floor).ridge(far);
  yield;
  return yield* seen(s, { ...eye, high: eye.high*back }, { w, h, tall, under: up }, BEHIND[job], light);
}

/** The card of a foe she felled (content/bodies.ts), at any noise level. No act of hers tells it: it lies where it fell. */
const BODY = /^(delve_\w+?)_body(_\d+)?$/;
function* lying(foe: string, w: number, h: number, stamp: Stamp): Generator<void, void> {
  const { tall, up } = setIn(w, h), low = up+Math.round(tall*.12);
  stamp(surface(yield* ground("guard", w, h, low, null, I.gold)), 0, 0, w, h);
  yield;
  const one = (yield* modelOf(`enemy/${foe}`, "defeat").standing(false, 1)).raster;
  yield;
  const { raster } = yield* modelOf(`enemy/${foe}`, "defeat").standing(false, Math.min(w*.84/one.w, tall*.7/one.h));
  stamp(surface(raster), Math.round((w-raster.w)/2), h-low-raster.h, raster.w, raster.h);
}

/** The Rubble: what came down, as it lies, and nobody at it, since she cannot lay it. */
function* heaped(w: number, h: number, stamp: Stamp): Generator<void, void> {
  const { tall, up } = setIn(w, h), low = up+Math.round(tall*.1);
  stamp(surface(yield* ground("crack", w, h, low, null, I.gold)), 0, 0, w, h);
  yield;
  const one = heap().stand(false, 1).raster;
  yield;
  const { raster } = yield* heap().standing(false, Math.min(w*.94/one.w, tall*.86/one.h));
  stamp(surface(raster), Math.round((w-raster.w)/2), h-low-raster.h+Math.round(tall*.06), raster.w, raster.h);
}
/** Broken stone in a heap: whole blocks under, turned as they fell, a split one on top and chips about its foot. */
function heap(): Model {
  const m = new Model();
  const block = (ink: string, x: number, y: number, z: number, wide: number, high: number, turn: number, light = 0) => {
    const a = turn*Math.PI/180, c = Math.cos(a), n = Math.sin(a);
    m.turn({ o: [x, y, z], axes: [[c, n, 0], [-n, c, 0], [0, 0, 1]] }, () => m.add(ink, -wide/2, -high/2, -4, wide, high, 8, "rock", light));
  };
  block(I.slate, -15, 5, 6, 15, 9, 12, -2);
  block(I.granite, 13, 5, 7, 16, 9, -10, -1);
  block(I.stone, -1, 9, 7, 16, 10, 24);
  block(I.stone, -20, 3.5, -3, 11, 7, -14);
  block(I.slateLight, -7, 5, -3, 13, 9, 8);
  block(I.slate, 7, 5, -3, 12, 9, -20);
  block(I.slateLight, 19, 3.5, -3, 11, 7, 16, -1);
  block(I.stone, 9, 13.5, 3, 11, 8, -32, 1);
  block(I.slateLight, -5, 17, 3, 10, 7, 38, 1);
  for (const [x, z, s, i] of [[-28, -6, 4, 0], [28, -5, 4, 1], [-13, -9, 3.4, 2], [2, -10, 4.4, 3], [14, -10, 3, 4]] as const) m.add(i%2 ? I.stone : I.slateLight, x-s/2, 0, z, s, s*.8, s, "rock", i%3-1);
  return m;
}

/** Where a wall's near end is, from her place, and how far over the floor it stands, for its courses to be seen. */
const WALL = 5, UP = 7;
/** A wall from its long side, with her behind it: on the stage it runs away from the viewer, and shows as a post. */
function courses({ high, ink, cap, top }: Extract<Move["pieces"][number], { readonly of: "wall" }>, { laid, rows = Math.min(4, Math.max(2, high)) }: Shot): Model {
  const m = new Model(), long = 36, tall = 5.4;
  const course = (row: number, from: number, to: number, up = 0) => {
    for (let x = from-(row%2)*5, i = 0; x < to; i++) {
      const w = 9+noise(i, row)%4, a = Math.max(from, x), b = Math.min(to, x+w), n = noise(row, i);
      if (b-a > 2) m.add(n%3 === 0 && ink === undefined ? I.slateLight : ink ?? I.stone, -b+.4, row*tall+up, -9+(n%3)*.4, b-a-.8, 4.8, 7, "rock", n%4-2);
      x += w;
    }
  };
  // Under it, what its joints open on.
  const core = (from: number, to: number, n: number) => m.add(I.coal, -to+1.5, 0, -7.4, to-from-3, n*tall-2, 5, "rock", 2);
  if (laid === "stair") for (let i = 0; i < 4; i++) { for (let row = 0; row <= i; row++) course(row, i*9+(i ? .1 : 0), i*9+9); }
  else if (laid === "broken") {
    core(0, 17, 4);
    for (let row = 0; row < 4; row++) course(row, 0, 24-row*5);
    for (const [x, z] of [[27,-10],[33,-6],[31,-15]] as const) m.add(I.slateLight, -x-6, 0, z, 7, 5, 6);
  } else {
    core(0, long, rows);
    for (let row = 0; row < rows; row++) course(row, 0, long, laid === "lifted" && row === rows-1 ? 6 : 0);
    if (laid === "merlons") for (let i = 0; i < 3; i++) m.add(I.slateLight, -i*14-8.5, rows*tall, -9, 8, 5.4, 7);
    if (laid === "lifted") for (let i = 0; i < 3; i++) m.add(I.moss, -i*12-8, (rows-1)*tall+1, -8, 3, 4, 3, "glass");
    if (laid === "shored") for (let i = 0; i < 4; i++) m.add(i%2 ? I.stone : I.slateLight, -long-15+i*3, i*4.6, -10, 16-i*3, 4.6, 9);
  }
  if (cap !== undefined) m.add(cap, -long-1, rows*tall, -10, long+2, 3, 9, "bed");
  if (top !== undefined) m.joint(-long*.62, rows*tall+2, -5, () => held(m, { ...top, size: (top.size ?? 1)*1.2 }));
  if (ink === I.turf) m.add(I.turfLit, -long-.5, rows*tall-1.2, -9.6, long+1, 2.4, 8.4, "leaf");
  return m;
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
/** What stands behind her: the sky in three steps, a ridge of blocks and the floor, `under` how far below the picture; and a light's own round of day. */
function* ground(job: Job, w: number, h: number, under: number, lamp: { readonly x: number; readonly y: number } | null, glow: string): Generator<void, Raster> {
  const [sky, low, far, floor] = BEHIND[job], r = land(w, h, 0), base = -under, { tall, up } = setIn(w, h);
  r.fill(0, 0, w, h, sky);
  r.fill(0, 0, w, up+Math.round(tall*.62), tone(sky, 1));
  r.fill(0, 0, w, up+Math.round(tall*.36), low);
  if (lamp !== null) round(r, lamp.x, h-lamp.y, tall, glow);
  const u = Math.max(5, Math.round(tall/7));
  for (let x = -w, i = 0; x < w; x += u, i++) r.box(x, base+Math.round(tall*.1), tall*.8, u, u+noise(i, 7)%u, u, far, "bed", -1, i);
  r.layer();
  for (let i = -16; i < 18; i++) {
    if (i%6 === 0) yield;
    for (let j = -2; j < 4; j++) r.box(i*u, base-u, (j+Math.floor(i/2))*u, u, u, u, floor, "rock", -1-noise(i, j)%2, noise(i, j));
  }
  return r;
}

/** The colour of the light a card gives: its glow's or its beam's, and a lamp's is gold. */
const glowOf = (card: string): string => {
  const p = moveOf(card).pieces.find(q => (q.of === "glow" || q.of === "beam") && q.ink !== undefined && q.ink !== I.mantle && q.ink !== I.lamp && q.ink !== I.rime);
  return p !== undefined && "ink" in p ? p.ink ?? I.gold : I.gold;
};
/** Rings of light about a point, each a step brighter toward it. */
function round(r: Raster, x: number, y: number, h: number, ink: string) {
  const rings = [[1.3, tone(ink, -8)], [1, tone(ink, -6)], [.74, tone(ink, -3)], [.5, ink]] as const;
  for (const [far, ink] of rings) {
    const R = Math.round(far*h);
    for (let j = -R; j <= R; j++) {
      const half = Math.floor(Math.sqrt(R*R-j*j)/2)*2;
      r.fill(Math.round(x)-half, Math.round(y)+j, half*2, 1, ink);
    }
  }
}
