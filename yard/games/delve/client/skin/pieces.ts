// What comes of a card's act besides her own body: stones that rise, light that opens, a hatchet in the air, ore out of
// the face, the ground cracking. Each is drawn from the act's own times (actor.ts), so it is the same on every draw, and
// all of it is boxes of the same blocks as everything else on the stage.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { INK as I } from "../skin.tsx";
import type { Nears } from "../foe-looks.ts";
import { moveOf, type Piece } from "./acts.ts";
import { BREAKS, SINK, TAIL, goneAt, type Actor, type Running } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { held, type Item } from "./held.ts";
import { blank, solid, surface } from "./paint.ts";
import { Model, Raster, cached } from "./voxels.ts";
import { KICKED, PATS, TOSSED } from "./motions.ts";
import { headOf } from "./wren.ts";

/** When a piece is drawn: behind every figure, over them, or over the whole picture. */
export type Layer = "back" | "front" | "over";

type Of<K extends Piece["of"]> = Extract<Piece, { readonly of: K }>;
type Sprite = { readonly img: HTMLCanvasElement; readonly x: number; readonly y: number };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const both = (u: number) => u*u*(3-2*u);
/** A number from 0 to 1, the same for the same act and the same `i`. */
export function chance(seed: number, i: number): number {
  let h = Math.imul(seed*7919+i*104729+13, 0x9e3779b1)>>>0;
  h = Math.imul(h^(h>>>15), 0x85ebca6b)>>>0;
  return ((h^(h>>>13))>>>0)/4294967296;
}

const rad = Math.PI/180;
const modelOf = (item: Item, angle: number) => {
  const m = new Model(), c = Math.cos(angle*rad), s = Math.sin(angle*rad);
  if (angle === 0) held(m, item);
  else m.turn({ o: [0,0,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => held(m, item));
  return m;
};
const spriteOf = ({ raster, x, y }: ReturnType<Model["stand"]>): Sprite => ({ img: surface(raster), x, y: raster.h-y });
const sprite = (m: Model, k: number): Sprite => spriteOf(m.stand(true, k));
/** A thing by itself, its grip where it is stood; `angle` turns it as it flies. */
const things = cached(90, key => {
  const [item, angle, k] = JSON.parse(key) as [Item, number, number];
  return sprite(modelOf(item, angle), k);
});
export const thing = (item: Item, angle: number, k: number) => things(JSON.stringify([item, ((Math.round(angle/30)*30)%360+360)%360, k]));

/** The first `n` stones of a wall three stones long, away from the viewer, laid course on course. */
function wallOf(m: Model, n: number, ink: string | null, cap: string | null): Model {
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i/3), z = 2-(i%3), long = row%2;
    m.add(ink ?? (i%4 === 1 ? I.slateLight : I.stone), -4+(i*5%3)*.6, row*5, -5+z*7+long*2-1, 7, 5, 6.6, "rock", (i*7)%3-1);
    if (ink === I.turf) m.add(I.turfLit, -4.4, row*5+4, -5.2+z*7+long*2-1, 8, 1.4, 7, "leaf");
  }
  if (cap !== null && n%3 === 0) m.add(cap, -5, n/3*5, -7, 9, 3, 23, "bed");
  return m;
}
const walls = cached(60, key => {
  const [n, ink, cap, k] = JSON.parse(key) as [number, string | null, string | null, number];
  return sprite(wallOf(new Model(), n, ink, cap), k);
});
/** The first `n` stones of a cairn `of` high. */
function cairnOf(m: Model, n: number, of: number): Model {
  let y = 0;
  for (let i = 0; i < n; i++) {
    const w = 15-(i*11)/of, h = 5.4-i*.25;
    m.add(i%2 ? I.slateLight : I.stone, -w/2+(i%3-1)*.8, y, -w/2+1+(i%2)*.8, w, h, w*.9, "rock", i%3-1);
    y += h;
  }
  return m;
}
const cairns = cached(60, key => {
  const [n, of, k] = JSON.parse(key) as [number, number, number];
  return sprite(cairnOf(new Model(), n, of), k);
});
const cairnTop = (of: number) => Array.from({ length: of }, (_, i) => 5.4-i*.25).reduce((a, b) => a+b, 0);

/** The seam at the row's end: a stump of rock with its metal in it. */
const faces = cached(12, key => {
  const [ink, k, hole = "none"] = JSON.parse(key) as [string, number, ("none" | "open" | "filled")?];
  const m = new Model();
  m.add(I.slate, -2, 0, -8, 17, 30, 19, "rock", -2);
  m.add(I.slateDeep, 2, 28, -5, 12, 7, 14, "rock", -1);
  m.add(I.slate, -5, 0, -4, 6, 11, 12, "rock", -1);
  for (const [y, z] of hole === "none" ? [[7,-5],[13,-1],[19,-5],[22,3],[12,5]] as const : [[5,-6],[24,4]] as const) m.add(ink, -3, y, z, 3, 4, 5, "steel", 1);
  // In the side that is seen, at her end of it.
  if (hole !== "none") m.add(I.coal, -.6, 11, -8.6, 11, 12, 2, "rock", -5);
  if (hole === "filled") { m.add(ink, .7, 12.4, -10.6, 8.4, 9, 5, "steel", 1); m.add(I.rime, 5.4, 17.4, -11.2, 3, 3, 2, "glass", 1); }
  return sprite(m, k);
});
/** Which cells of a step between two take the upper one: a four by four weave, so that light thins out with no rings. */
const WEAVE = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/** A disc of light about a point of the stage, `open` cells wide; or, `dark`, the dark over all but that disc. */
function lit(w: number, h: number, x: number, y: number, open: number, ink: string, most: number, dark: boolean): HTMLCanvasElement {
  const canvas = blank(w, h);
  // Kept in the page's own memory, as every picture that is copied from (paint.ts `picture`): a phone takes none of those away.
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!, image = ctx.createImageData(w, h), color = parseInt(ink.slice(1), 16);
  for (let j = 0, p = 0; j < h; j++) for (let i = 0; i < w; i++, p += 4) {
    const near = open <= 0 ? 0 : clamp(1.15*(1-Math.hypot(i-x, (j-y)*1.15)/open));
    const step = Math.min(4, Math.floor((dark ? 1-near : near)*4+(WEAVE[(j&3)*4+(i&3)]!+.5)/16));
    image.data[p] = color>>>16;
    image.data[p+1] = (color>>>8)&255;
    image.data[p+2] = color&255;
    image.data[p+3] = Math.round(255*most*step/4);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** The light a dark foe has in it, seen round it: what it is of, how far it goes and how high its middle is (parts of its height), and how strong it is. The Lamp-eater was as dark as its hall (2026-12-24, as asked: "The Lamp-eater gets light behind it and not another colour"). */
const SHINES: Readonly<Record<string, { readonly ink: string; readonly wide: number; readonly up: number; readonly most: number }>> = { "enemy/delve_hungry": { ink: I.amber, wide: .95, up: .52, most: .62 } };
const aura = cached(6, key => { const [open, ink, most] = JSON.parse(key) as [number, string, number]; return lit(2*open+1, 2*open+1, open, open, open, ink, most, false); });
/** Lays that light under everybody, for one whose feet are at (x, y); nothing for a foe that has none. */
export function shines(stamp: Stamp, art: string, x: number, y: number, height: number, unit: number, alpha: number) {
  const s = SHINES[art];
  if (s === undefined || alpha <= 0) return;
  const open = Math.round(height*s.wide/unit), side = (2*open+1)*unit;
  stamp(aura(JSON.stringify([open, s.ink, s.most])), (Math.round(x/unit)-open)*unit, (Math.round((y-height*s.up)/unit)-open)*unit, side, side, alpha);
}

export type View = {
  readonly stamp: Stamp;
  readonly w: number;
  readonly h: number;
  /** A cell of the stage, in its pixels; her model's cells are `k` of them. */
  readonly unit: number;
  readonly k: number;
  /** The floor she stands on. */
  readonly floor: number;
  readonly t: number;
};

export function drawPieces(v: View, actor: Actor, layer: Layer) {
  for (const r of actor.played) {
    if (v.t < r.began || v.t > goneAt(r)) continue;
    const newer = actor.played.some(p => p.began > r.began);
    if (layer === "back" && r.move.stand === "face") face(v, r, actor);
    if (layer === "over" && !newer) trail(v, r, actor);
    if (layer === "front" && r.plan.by !== undefined) greased(v, r, actor);
    for (const p of r.move.pieces) piece(v, r, actor, p, layer);
  }
}

/** A point `x` cells on from `at`, `up` cells off the floor and `z` cells away from the viewer. */
const point = (v: View, at: number, x: number, up: number, z = 0): readonly [number, number] => {
  const c = v.k*v.unit;
  return [at+(x+z*.625)*c, v.floor-(up-x*.25+z*.5)*c];
};
const snap = (v: View, n: number) => Math.round(n/v.unit)*v.unit;
export function put(v: View, s: Sprite, [x, y]: readonly [number, number], alpha = 1) {
  v.stamp(s.img, snap(v, x)-s.x*v.unit, snap(v, y)-s.y*v.unit, s.img.width*v.unit, s.img.height*v.unit, alpha);
}
/** A square chip, `cells` of the stage across. */
export function chip(v: View, ink: string, [x, y]: readonly [number, number], cells = 1, alpha = 1) {
  if (alpha > 0) v.stamp(solid(ink), snap(v, x), snap(v, y), cells*v.unit, cells*v.unit, alpha);
}
/** Going down into the floor again at the end of its time, 0 to 1. */
const sunk = (v: View, r: Running) => both(clamp((v.t-(goneAt(r)-SINK))/SINK));
/** Drawn as far as the floor, the rest of it gone under. */
function sinking(v: View, s: Sprite, at: readonly [number, number], gone: number) {
  if (gone >= 1) return;
  put(v, s, [at[0], at[1]+gone*s.img.height*v.unit*.35], 1-gone);
}

/** Where she stood for an act, which its things keep to when she has gone on. */
const stood = (r: Running) => r.ways[0]!.to;
const targets = (r: Running, actor: Actor): { readonly id: FigureId; readonly x: number; readonly near: number; readonly tall: number }[] =>
  r.plan.on.flatMap(id => { const f = actor.ground.foe(id); return f === null ? [] : [{ id, x: f.x, near: f.near, tall: f.tall/actor.ground.cell }]; });

/** How long ago the act's first blow on `foe` landed, below 0 before it; for one it does not strike, its first blow of all (2026-12-23: a light shone on all of them at once, and the second was struck half a second after it had gone out). */
function sinceOn(v: View, r: Running, foe: FigureId): number {
  return v.t-whenOf(r, Math.max(0, r.plan.blows.indexOf(foe)));
}
/** When blow `i` of a card lands. */
const whenOf = (r: Running, i: number): number => (i < Math.max(1, r.landed) ? r.contacts[i]! : r.due[i] ?? Infinity);

/** What is left standing on its block. */
const stands = (p: Piece): p is Of<"wall"> | Of<"cairn"> | Of<"prop"> | Of<"roll"> => p.of === "wall" || p.of === "cairn" || p.of === "prop" || p.of === "roll";

function piece(v: View, r: Running, actor: Actor, p: Piece, layer: Layer) {
  const { t } = v, hit = r.contacts[0]!, since = t-hit;
  if (stands(p) && actor.jobOver(r) !== undefined) return;
  switch (p.of) {
    case "job": job(v, r, actor, layer); return;
    case "wall": if (layer === "back") wall(v, r, p, since); return;
    case "cairn": if (layer === "back") cairn(v, r, p, since); return;
    case "prop":
      // What she has set down and now kicks off is drawn once, by the kick.
      if (layer === "back" && since >= 0 && !(r.plan.sets === true && actor.played.some(q => q.name === r.name && q.began > r.began && t >= q.began && q.plan.rolls !== undefined))) {
        // What pens a foe in goes down before each of them.
        const foes = r.move.stand === "foe" ? targets(r, actor) : [];
        for (const [i, x] of (foes.length > 0 ? foes.map(f => f.near) : [r.mark]).entries()) {
          const late = since-i*55, drop = (r.move.motion === "plant" && i === 0 ? 0 : 1-clamp(late/60))*(i === 0 ? 4 : 14);
          if (late >= 0) sinking(v, thing(p.item, 0, v.k), point(v, x, 1, standing(p.item)+drop), sunk(v, r));
        }
      }
      return;
    case "glow": if (layer !== "front") glow(v, r, actor, p, layer === "over"); return;
    case "beam": if (layer === "front") beam(v, r, actor, p); return;
    case "throw": if (layer === "front") thrown(v, r, actor, p); return;
    case "toss": if (layer === "over") tossed(v, r, actor, p); return;
    case "fall": if (r.plan.falls === true) falling(v, r, actor, p, layer); return;
    case "roof": if (layer === "front") roof(v, r, actor, since); return;
    case "ore": if (layer === "front") ore(v, r, actor, p, since); return;
    case "crack": if (layer === "back") crack(v, r, actor, p, since); return;
    case "sparks": if (layer === "front") sparks(v, r, actor, p, since); return;
    case "send": if (layer === "front") send(v, r, actor, p, since); return;
    case "dust": if (layer === "front") dust(v, r, since); return;
    case "call": if (layer === "front") call(v, r, actor, p, since); return;
    case "roll":
      if (p.over === true) carted(v, r, actor, p, layer);
      else if (layer === "back") {
        const on = Math.max(0, since), away = 26*(1-(1-clamp(on/620))**2);
        sinking(v, thing(p.item, 0, v.k), point(v, r.mark, away-(since < 0 ? 2 : 0), standing(p.item)+(since > 0 && since < 400 ? Math.abs(Math.sin(on/45))*1.4 : 0)), sunk(v, r));
      }
  }
}

/** How far over the floor a thing's grip is when it stands by itself. */
const FOOT: Readonly<Partial<Record<Item["kind"], number>>> = { stone: 4, turf: 4, steps: 9, barrow: 10, gap: 7, slab: 9, post: 12, timber: 14, anvil: 8, hurdle: 10, door: 12, bar: 6, mirror: 9, ore: 3, cart: 10, shield: 6, lamp: -1, jar: 0, moonstone: 0, spike: 8 };
const standing = (item: Item) => (FOOT[item.kind] ?? 4)*(item.size ?? 1);

function wall(v: View, r: Running, p: Of<"wall">, since: number) {
  // Behind it she is safe already: what she shelters by stood before she came. What she builds rises as she lays it.
  const built = r.move.motion === "brace" || r.move.motion === "stack" || r.plan.stood, all = p.high*3;
  const first = built ? all-3 : 0, over = Math.max(130, TAIL*.75);
  const each = over/Math.max(1, all-first-1);
  const at = built && since < 0 ? first : first+clamp(Math.floor(since/each)+1, 0, all-first);
  if (since < 0 && !built) return;
  const key = (n: number) => walls(JSON.stringify([n, p.ink ?? null, n === all ? p.cap ?? null : null, v.k]));
  const down = sunk(v, r);
  if (at > 0) sinking(v, key(at), point(v, r.mark, 0, 0), down);
  if (p.top !== undefined && since >= 0) sinking(v, thing(p.top, 0, v.k), point(v, r.mark, 0, wallTop(p.high)+standing(p.top)+1), down);
  if (at < all && since >= 0) {
    // The next stone, on its way down to its place.
    const u = (since%each)/each, row = Math.floor(at/3), z = 2-(at%3);
    put(v, thing({ kind: p.ink === I.turf ? "turf" : "stone", size: .8, ...(p.ink === undefined ? {} : { ink: p.ink }) }, 0, v.k), point(v, r.mark, 0, row*5+3+9*(1-u*u), -2+z*7));
  }
}

/** Where the top of a piece is: what is set on it stands there. */
const wallTop = (high: number) => high*5;

function cairn(v: View, r: Running, p: Of<"cairn">, since: number) {
  const old = r.move.motion !== "stack" || r.plan.stood;
  // The lower stones come up as she fetches the last, and that one goes on as the act lands.
  const body = p.top === undefined ? p.high-1 : p.high;
  const u = clamp((v.t-r.began)/Math.max(1, (r.contacts[0]!-r.began)*.85));
  const n = old ? p.high : since >= 0 ? p.high : Math.floor(u*(body+.99));
  const down = sunk(v, r);
  if (n > 0) sinking(v, cairns(JSON.stringify([n, p.high, v.k])), point(v, r.mark, 0, 0), down);
  if (p.top !== undefined && (since >= 0 || old)) sinking(v, thing(p.top, 0, v.k), point(v, r.mark, 0, cairnTop(p.high)+standing(p.top)-1), down);
}

function face(v: View, r: Running, actor: Actor) {
  if (actor.ground.holds !== undefined) return;
  const hit = r.contacts[0]!, since = v.t-hit, up = both(clamp((v.t-r.began)/110)), down = sunk(v, r);
  const s = faces(JSON.stringify([r.plan.metal ?? I.bluesilver, v.k, ...(r.move.pieces.some(p => p.of === "hole") ? [since < 0 ? "open" : "filled"] : [])]));
  const jolt = since >= 0 && since < 150 ? (Math.floor(since/28)%2 ? -1 : 1)*(1-since/150)*1.6 : 0;
  sinking(v, s, point(v, actor.face(), 1+jolt, 0), Math.max(1-up, down));
}

function glow(v: View, r: Running, actor: Actor, p: Of<"glow">, over: boolean) {
  const hit = r.contacts[0]!, since = v.t-hit, last = r.contacts.at(-1)!;
  const at = r.move.stand === "foe" ? r.mark : stood(r);
  const [x, y] = point(v, at, 8, r.move.motion === "stack" ? cairnTop(3)+4 : 31);
  const w = Math.ceil(v.w/v.unit), h = Math.ceil(v.h/v.unit), open = p.wide*33*v.k*(since < 0 ? 0 : 1-(1-clamp(since/280))**3);
  // The dark comes in as she lifts it, and goes back from the light as it opens; the world is warm in it a while.
  if (over) {
    const dark = since < 0 ? both(clamp((v.t-r.began)/Math.max(1, hit-r.began))) : 1-both(clamp((since-120)/260));
    if (dark > .03) v.stamp(lit(w, h, x/v.unit, y/v.unit, Math.round(open*1.5), I.coal, .46, true), 0, 0, w*v.unit, h*v.unit, dark);
    return;
  }
  const fade = 1-both(clamp((v.t-last-430)/400));
  if (since >= 0 && fade > .03) v.stamp(lit(w, h, x/v.unit, y/v.unit, Math.round(open), p.ink ?? I.lamp, .5, false), 0, 0, w*v.unit, h*v.unit, fade);
}

function beam(v: View, r: Running, actor: Actor, p: Of<"beam">) {
  const from = point(v, stood(r), 21, 28);
  for (const foe of targets(r, actor)) {
    const since = sinceOn(v, r, foe.id), grown = clamp((since+20)/90), fade = 1-both(clamp((since-150)/280));
    if (since < -20 || since > 430) continue;
    const to = point(v, foe.x, 0, foe.tall*.55), far = Math.hypot(to[0]-from[0], to[1]-from[1]), n = Math.ceil(far/(v.unit*2.5));
    for (let i = 0; i < n*grown; i++) {
      const u = i/n, wide = Math.max(2, Math.round((2+u*9)*v.k)), x = from[0]+(to[0]-from[0])*u, y = from[1]+(to[1]-from[1])*u;
      v.stamp(solid(p.ink ?? I.lamp), snap(v, x), snap(v, y-wide*v.unit/2), 3*v.unit, wide*v.unit, .42*fade*(1-u*.35));
      v.stamp(solid(I.rime), snap(v, x), snap(v, y-wide*v.unit/6), 3*v.unit, Math.max(1, Math.round(wide/3))*v.unit, .5*fade*(1-u*.4));
    }
  }
}

function thrown(v: View, r: Running, actor: Actor, p: Of<"throw">) {
  const to = targets(r, actor), blows = r.plan.blows;
  const flights = blows.length > 0 ? r.contacts.map((c, i) => ({ c, foe: to.find(f => f.id === blows[i]) }))
    : to.length > 0 ? to.map((foe, i) => ({ c: r.contacts[0]!+i*40, foe })) : [{ c: r.contacts[0]!, foe: { x: r.mark+30*actor.ground.cell, tall: 4 } }];
  flights.forEach(({ c, foe }, i) => {
    if (foe === undefined) return;
    const from = i > 0 && blows.length > 0 ? r.contacts[i-1]!+(c-r.contacts[i-1]!)*.86 : r.began+(r.contacts[0]!-r.began)*.7;
    const u = (v.t-from)/Math.max(1, c-from);
    if (u < 0) return;
    if (u < 1) {
      const a = point(v, stood(r), 14, 29), b = point(v, foe.x, -2, foe.tall*.6), high = Math.min(60, Math.abs(b[0]-a[0])*.12);
      put(v, thing(p.item, -u*(p.spin ?? 1)*360-90, v.k), [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u-high*4*u*(1-u)]);
      return;
    }
    // It stays where it struck a moment, then drops.
    const after = v.t-c, x = -2-after*.02, up = foe.tall*.6-(after < 90 ? 0 : ((after-90)/80)**2*9);
    if (up > 0 && after < 420) put(v, thing(p.item, -90-after*.3, v.k), point(v, foe.x, x, up), 1-clamp((after-250)/170));
  });
}

/** How long (ms) a bone is in the air after her act has done what it does, at the most: he may come out for it at once. */
const TOSS_MS = 90;
/** The bone, over and over in one high arc into the hollow by the seam, or to him who is up already; over the heads of the others. */
function tossed(v: View, r: Running, actor: Actor, p: Of<"toss">) {
  const { den, cell } = actor.ground, { tosses } = r.plan, hit = r.contacts[0]!, from = r.began+(hit-r.began)*TOSSED, u = (v.t-from)/(hit+TOSS_MS-from);
  if (tosses === undefined || u < 0 || u >= 1) return;
  const up = tosses === "den" ? null : actor.ground.foe(tosses), last = actor.ground.foes().at(-1);
  const a = point(v, stood(r), 16, 30);
  const b = up !== null ? point(v, up.near, 0, up.tall/cell*.6) : den !== undefined ? [den.x, den.y] as const : point(v, (last?.x ?? r.mark)+40*cell, 0, 0);
  const high = Math.min((a[1]+b[1])/2-14*cell, Math.max(34*cell, Math.abs(b[0]-a[0])*.16));
  put(v, thing(p.item, Math.round(u*24)*30, v.k), [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u-high*4*u*(1-u)]);
}

/** A thing that stands, as it stands. */
const asItStands = cached(24, key => { const [card, k] = JSON.parse(key) as [string, number]; return sprite(standsOf(card), k); });
/** How long (ms) the cart is on its way from one block to the next, and how fast it leaves the stage (px of her cells a ms). */
const A_BLOCK = 105, LEAVES = .16;
/**
 * The cart off her boot (Runaway Cart, 2026-12-24; its picture: "takes a low wall like a jump, one wheel in the air and ore
 * flying out behind"): to the block it stands on next, over all that stands before that; or off the end of the row, into one
 * foe after another as the blow on each lands, and away.
 */
function carted(v: View, r: Running, actor: Actor, p: Of<"roll">, layer: Layer) {
  const c = actor.ground.cell, { spots } = actor.ground, { rolls } = r.plan, hit = r.contacts[0]!, goes = r.starts+(hit-r.starts)*KICKED, down = sunk(v, r), here = actor.played.some(q => q.name === r.name && q.plan.sets === true && q.began < r.began), up = here ? 1 : both(clamp((v.t-r.began)/110));
  // What it takes in its stride: where its own act of this Work has it standing there still, that is it.
  if (layer === "back") for (const o of rolls?.over ?? []) {
    if (spots[o.spot] === undefined || actor.played.some(q => q !== r && q.name === o.card && q.plan.spot === o.spot && q.began < r.began && v.t < goneAt(q))) continue;
    sinking(v, asItStands(JSON.stringify([o.card, v.k])), point(v, spots[o.spot]!+8*c, 0, 0), Math.max(1-up, down));
  }
  if (layer !== "front") return;
  const at = (x: number, high: number, angle: number, gone = 0) => sinking(v, thing(p.item, angle, v.k), point(v, x, 0, standing(p.item)+high), gone);
  if (v.t < goes) return at(r.mark, 0, 0, 1-up);
  const foes = targets(r, actor), on = v.t-goes;
  let x: number, high = 0, angle = 0, ends = 0;
  if (rolls?.to != null && spots[rolls.to] !== undefined) {
    const from = r.plan.spot ?? 0, blocks = Math.max(1, rolls.to-from), over = blocks > 1, u = clamp(on/(A_BLOCK*blocks+45)), to = spots[rolls.to]!+(r.mark-(spots[Math.floor(from)] ?? r.mark));
    x = r.mark+(to-r.mark)*(over ? u : 1-(1-u)**2);
    if (over) { high = Math.sin(Math.PI*u)*(13+5*blocks); angle = u > .04 && u < .42 ? 30 : u > .62 && u < .97 ? -30 : 0; }
    else high = u < 1 ? Math.abs(Math.sin(on/38))*1.6 : 0;
    ends = down;
  } else {
    // From one to the next in a hop, tipped up at each.
    const times = [goes, ...r.plan.blows.map((_, i) => whenOf(r, i))], xs = [r.mark, ...r.plan.blows.map((id, i) => (foes.find(f => f.id === id)?.x ?? r.mark+(40+30*i)*c)-6*c)];
    const n = times.findLastIndex(t0 => v.t >= t0), next = times[n+1];
    if (next === undefined) {
      const gone = v.t-times[n]!;
      x = xs[n]!+gone*LEAVES*c*3;
      high = Math.max(0, Math.sin(Math.PI*clamp(gone/300))*9);
      angle = gone < 150 ? 30 : gone < 300 ? -30 : 0;
      if (x > v.w+30*c) return;
    } else {
      const u = clamp((v.t-times[n]!)/Math.max(1, next-times[n]!)), jump = (rolls?.over.length ?? 0) > 0 || n > 0;
      x = xs[n]!+(xs[n+1]!-xs[n]!)*u;
      high = Math.sin(Math.PI*u)*(jump ? 17 : 3);
      angle = !jump ? 0 : u < .45 ? 30 : u > .7 ? -30 : 0;
    }
  }
  at(x, high, angle, ends);
  // Ore out of the back of it.
  for (let i = 0; i < 12; i++) {
    const late = i*26, s = (on-late)/330, a = chance(r.seed, i), b = chance(r.seed, i+30);
    if (s <= 0 || s >= 1 || (rolls?.to != null && late > A_BLOCK*Math.max(1, rolls.to-(r.plan.spot ?? 0)))) continue;
    const was = r.mark+(x-r.mark)*clamp(late/Math.max(1, on));
    chip(v, i%3 === 0 ? I.rime : r.plan.metal ?? I.bluesilver, point(v, was, -9-14*s*a, 16+(8+16*b)*s-34*s*s), i%3 === 1 ? 2 : 1, 1-s**3);
  }
}

/** What stood is thrown over as she leans into it, and the first of it reaches each foe as the blow on it lands (2026-12-23: it left as the blow landed, and rolled by a quarter of a second after). */
function falling(v: View, r: Running, actor: Actor, p: Of<"fall">, layer: Layer) {
  const stones = p.what === "wall" ? 12 : 10, hit = r.contacts[0]!, way = (hit-r.began)*.34;
  if (v.t < hit-way) {
    if (layer === "back") put(v, p.what === "wall" ? walls(JSON.stringify([12, null, null, v.k])) : cairns(JSON.stringify([5, 5, v.k])), point(v, r.mark, v.t > hit-way-70 ? 1 : 0, 0));
    return;
  }
  if (layer !== "front") return;
  const to = targets(r, actor), { blows } = r.plan, each = stones/Math.max(1, blows.length);
  for (let i = 0; i < stones; i++) {
    // Each blow has its share of them, and what is for a later one waits in the heap until then.
    const nth = Math.floor(i/each), foe = to.find(f => f.id === blows[nth]) ?? to[0] ?? { x: r.mark+44*actor.ground.cell };
    const on = v.t-whenOf(r, nth)-(i-Math.ceil(nth*each))*22, u = clamp((on+way)/(way*(1+.5*chance(r.seed, i))));
    const x = r.mark+(foe.x-r.mark)*u*(.72+.4*chance(r.seed, i+40)), up = (1-u)**2*(4+Math.floor(i/3)*5)+Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*13;
    const gone = clamp((on-420)/200);
    if (gone < 1) put(v, thing({ kind: "stone", size: .6+.35*chance(r.seed, i+80) }, 90*Math.floor(u*4), v.k), point(v, x, 0, up+2, chance(r.seed, i+120)*14-5), 1-gone);
  }
}

/** What stands of a card on its block: its wall, its cairn or its thing; one that leaves neither there, what she carries for it on two stones. */
function standsOf(card: string): Model {
  const { pieces, lead } = moveOf(card), p = pieces.find(stands), m = new Model();
  const on = (up: number, item: Item | undefined) => { if (item !== undefined) m.joint(0, up+standing(item), 0, () => held(m, item)); };
  if (p?.of === "wall") { wallOf(m, p.high*3, p.ink ?? null, p.cap ?? null); on(wallTop(p.high)+1, p.top); }
  else if (p?.of === "prop" || p?.of === "roll") on(1, p.item);
  else { const high = p?.of === "cairn" ? p.high : 2; cairnOf(m, high, high); on(cairnTop(high)-1, p?.of === "cairn" ? p.top : lead ?? undefined); }
  return m;
}
/** What her One Last Job lies on, and the light in it: at three cracks as she pats it the first time, and at them all from the second. */
const lastOnes = cached(12, key => {
  const [card, k] = JSON.parse(key) as [string, number], at = standsOf(card).stand(true, k), { w, h, pixels } = at.raster;
  // A crack runs down through the stone from a place in its middle, and never along its edge.
  const inside = (x: number, y: number) => [-2, 0, 2].every(d => x+d >= 0 && x+d < w && pixels[y*w+x+d]);
  const seams = [3, 8].map(n => {
    const r = new Raster(w, h);
    for (let i = 0; i < n; i++) {
      let y = Math.round(h*(.06+.62*((i*5)%8)/8)), x = 0;
      const row = Array.from({ length: w }, (_, j) => j).filter(j => inside(j, y));
      if (row.length === 0) continue;
      x = row[Math.floor(row.length*(.15+.7*chance(i, 31)))]!;
      const drift = chance(i, 7) < .5 ? -1 : 1;
      for (let step = Math.round(h*(.2+.2*chance(i, 5))); step > 0 && y < h-1 && inside(x, y); step--, y++) {
        r.pixels[y*w+x] = step%4 === 0 ? I.rime : I.lamp;
        const bend = chance(i*61+Math.floor(step/2), 9), to = x+(bend < .45 ? drift : bend > .85 ? -drift : 0);
        if (to !== x && inside(to, y)) r.pixels[y*w+(x = to)] = I.amber;
      }
    }
    return spriteOf({ ...at, raster: r });
  });
  return { whole: spriteOf(at), seams };
});
/** One Last Job (2026-12-24, as asked: her old stone lit at every crack, which leans at them once more): from its pats to its fall. */
function job(v: View, r: Running, actor: Actor, layer: Layer) {
  const { thing: card, spot } = r.plan;
  if (card === undefined || spot === null) return;
  const cell = actor.ground.cell, { whole, seams } = lastOnes(JSON.stringify([card, v.k])), own = moveOf(card), mark = r.mark+(own.pieces.some(stands) ? own.back-r.move.back : 0)*cell;
  const pats = PATS.map(u => r.starts+(r.contacts[0]!-r.starts)*u), lit = seams[pats.filter(t => t <= v.t).length-1] ?? null, on = v.t-(r.downed ?? Infinity);
  if (layer === "back" && on < LEANS) {
    const patted = pats.some(t => v.t >= t && v.t < t+70), lean = on < 0 ? 0 : (on/LEANS)**2*4;
    const at = point(v, mark, lean+(patted ? .6 : 0), 0), gone = sunkBy(v, r);
    sinking(v, whole, at, gone);
    // The light in it comes and goes like a coal's, and is whole as it leans.
    if (lit !== null && gone === 0) put(v, lit, at, on < 0 ? .75+.25*Math.sin(v.t/70) : 1);
  }
  if (layer !== "front" || on < LEANS) return;
  // It breaks toward them and comes down short of them: it strikes nobody.
  const s = on-LEANS, high = whole.img.height/v.k, wide = Math.min(20, whole.img.width/v.k*.8);
  for (let i = 0; i < 15; i++) {
    const a = chance(r.seed, i), b = chance(r.seed, i+20), across = (i%3)/2-.5, from = high*.8*Math.floor(i/3)/5, falls = 100+from*7, u = clamp(s/falls), after = clamp((s-falls)/120);
    const x = 4+across*wide*.7+(from*.5+a*8)*u+4*after, up = Math.max(2, from*(1-u*u)+Math.sin(Math.PI*after)*2.5), gone = clamp((s-(BREAKS-LEANS-170)+b*60)/170);
    if (gone < 1) put(v, thing({ kind: "stone", size: .5+.35*b, ...(i%3 === 0 ? { ink: I.slateLight } : {}) }, 90*Math.floor(u*3), v.k), point(v, mark, x, up, -across*wide*.8+a*4-2), 1-gone);
  }
  // The light in it flies out of it.
  for (let i = 0; i < 26; i++) {
    const a = chance(r.seed, i+90), b = chance(r.seed, i+120), t = s/(260+b*160);
    if (t < 1) chip(v, i%4 === 0 ? I.rime : i%2 ? I.lamp : I.amber, point(v, mark, 3+(a-.25)*46*t, Math.max(0, high*b+22*t-46*t*t)), i%3 === 0 ? 3 : 2, 1-t*t);
  }
  puffs(v, mark+10*cell, s-110, r.seed, 16);
}
/** It leans at them so long (ms) before it breaks. */
export const LEANS = 190;
/** Cleared before it was thrown down, it sinks as anything of hers does. */
const sunkBy = (v: View, r: Running) => (r.cleared === null ? 0 : sunk(v, r));

/** The grease: as it is rubbed in, on her elbow, and along her blow and where that lands. */
function greased(v: View, r: Running, actor: Actor) {
  const { by } = r.plan, ink = by === undefined ? undefined : moveOf(by.card).pieces.find(p => p.of === "sparks");
  if (ink?.of !== "sparks") return;
  for (const [i, c] of r.contacts.entries()) if (i < r.landed || v.t < c) sparks(v, r, actor, ink, v.t-c);
  // Twice along the arm, and it shines there.
  const from = r.ways[0]!.from, took = r.starts-r.began;
  if (took < 60) return;
  for (const [n, at] of [.34, .7].entries()) for (let i = 0; i < 12; i++) {
    const a = chance(r.seed, i+60+n*20), b = chance(r.seed, i+70+n*20), s = (v.t-r.began-took*at)/(180+b*120);
    if (s > 0 && s < 1) chip(v, i%3 === 0 ? I.rime : i%3 === 1 ? I.lamp : ink.ink ?? I.gold, point(v, from, 10+(a-.35)*20*s, 23+b*3+(b-.1)*17*s-12*s*s, -9), i%3 === 2 ? 3 : 2, 1-s*s);
  }
}

function roof(v: View, r: Running, actor: Actor, since: number) {
  const to = targets(r, actor), over = to.length > 0 ? to : [{ x: r.mark+40*actor.ground.cell, tall: 10 }];
  over.forEach((foe, j) => {
    const on = to.length > 0 ? sinceOn(v, r, to[j]!.id) : since;
    for (let i = 0; i < 5; i++) {
      const s = on+110-i*42-j*20, u = clamp(s/150), size = .9+.9*chance(r.seed, i+j*9);
      if (s < 0) continue;
      const land = i < 2 ? foe.tall*.8 : 3, high = 78, rest = Math.max(0, s-150);
      const up = u < 1 ? high-(high-land)*u*u : Math.max(3, land-(rest/70)**2*10), gone = clamp((rest-420)/200);
      if (gone < 1) put(v, thing({ kind: "stone", size }, 30*Math.floor(s/60), v.k), point(v, foe.x, (chance(r.seed, i*3+j)-.5)*20, up, chance(r.seed, i+j*7+3)*10-3), 1-gone);
    }
    if (on > 40) puffs(v, foe.x, on-40, r.seed+j, 9);
  });
}

function ore(v: View, r: Running, actor: Actor, p: Of<"ore">, since: number) {
  if (since < 0) return;
  const many = p.many ?? Math.max(2, Math.min(9, r.plan.digs*2+1)), ink = p.ink ?? r.plan.metal ?? I.bluesilver;
  const from = r.move.stand === "face" ? actor.face() : r.mark, foes = p.out ? targets(r, actor) : [];
  for (let i = 0; i < many+6; i++) {
    const lump = i < many, a = chance(r.seed, i), b = chance(r.seed, i+30), foe = foes[i%Math.max(1, foes.length)];
    if (lump && foe !== undefined) {
      const on = sinceOn(v, r, foe.id), u = clamp((on-i*12)/190), gone = clamp((on-330)/160);
      if (on < 0) continue;
      const [x0, y0] = point(v, from, -2, 14), [x1, y1] = point(v, foe.x, (a-.5)*12, foe.tall*(.3+.5*b));
      if (gone < 1) put(v, thing({ kind: "ore", size: .7+.4*a, ink }, Math.floor(u*5)*60, v.k), [x0+(x1-x0)*u, y0+(y1-y0)*u-70*u*(1-u)], 1-gone);
      continue;
    }
    // Off the face, down, one bounce, and still.
    const s = since/1000, out = -(6+a*22), up0 = 10+b*13, rise = 14+a*26, g = 190;
    const fall = (rise+Math.sqrt(rise*rise+2*g*up0))/g, bounce = Math.max(0, s-fall), second = rise*.7;
    const up = s < fall ? up0+rise*s-g*s*s/2 : Math.max(0, second*bounce-g*bounce*bounce/2);
    const x = -3+out*Math.min(s, fall+.2), gone = clamp((v.t-(goneAt(r)-300))/200);
    if (lump) put(v, thing({ kind: "ore", size: .55+.3*b, ink }, s < fall ? Math.floor(since/50)*30 : 0, v.k), point(v, from, x, up+2, a*12-4), 1-gone);
    else if (since < 360) chip(v, i%2 ? I.slateLight : I.lamp, point(v, from, x*1.5, up+4, a*8), i%3 ? 1 : 2, 1-since/360);
  }
}

/** What a foe carried as it fell: `n` ore out of the creel at `x`, `up` px off the floor, from `t0` to `t1`. */
export type Spilt = { readonly x: number; readonly up: number; readonly n: number; readonly t0: number; readonly t1: number };
/** Each lump falls, lies a moment, and leaps into her bag, at `to` across the stage and `bag` down it. */
export function looseOre(v: View, o: Spilt, to: number, bag: number) {
  for (let i = 0; i < o.n; i++) {
    const late = .3*i/o.n, s = ((v.t-o.t0)/(o.t1-o.t0)-late)/(1-late);
    if (s <= 0 || s >= 1) continue;
    const a = chance(i, 3), down = clamp(s/.4), on = both(clamp((s-.5)/.5)), lies = o.x+(a-.35)*20*v.k*v.unit*down, foot = v.floor-v.k*v.unit;
    put(v, thing({ kind: "ore", size: .55+.15*a, ink: I.bluesilver }, down < 1 || on > 0 ? Math.floor(s*14)*30 : 0, v.k), [lies+(to-lies)*on, foot-o.up*(1-down*down)+(bag-foot)*on-o.up*2.4*on*(1-on)]);
  }
}

/** A stone out of the top of a wall on the course at (`x`, `from`) to the one it hits at (`to`, `y`), in the air from `t0` to `t1`; what it leaves behind it is gone at `gone`; and how `much` of the wall it is, of three. */
export type Flung = { readonly x: number; readonly from: number; readonly to: number; readonly y: number; readonly t0: number; readonly t1: number; readonly gone: number; readonly much: 0 | 1 | 2 };
/** For each of the three: how large the first stone is, how many more come with it, how many crumbs they break into, and how far those fly. */
const THROWN = [{ size: 1, more: 0, crumbs: 9, far: 1 }, { size: 1.3, more: 2, crumbs: 16, far: 1.25 }, { size: 1.75, more: 5, crumbs: 30, far: 1.6 }] as const;
/** What runs down before a boss, from `t` on: when each stone strikes, the last alone, and how long all of it is. `falls`: from the roof; else it is shaken up out of the meadow. */
export type Trickle = Nears & { readonly t: number; /** How long a ms of it is here (Fast). */ readonly pace: number; readonly falls: boolean };
/** They are gone so long (ms) after he has set out, and one falls, or hops, so long. */
export const TRICKLE_GOES = 260;
const DROPS = 240, HOPS = 170;
export function trickle(v: View, o: Trickle, x: number, floor: number) {
  const since = (v.t-o.t)/o.pace, cell = v.k*v.unit, fades = 1-clamp((since-o.ms)/TRICKLE_GOES);
  if (fades <= 0) return;
  for (const [i, lands] of [...o.runs, o.last].entries()) {
    if (lands > o.ms) continue;
    const last = i === o.runs.length, size = last ? .38 : .2+.08*chance(i, 10), to = x+(chance(i, 11)-.5)*34*cell, way = chance(i, 12) < .5 ? -1 : 1, down = clamp((since-lands+DROPS)/DROPS), hop = clamp((since-lands)/HOPS);
    const stone = (turns: number, at: readonly [number, number], alpha = 1) => put(v, thing({ kind: "stone", size, ink: i%2 ? I.slateLight : I.stone }, Math.floor(turns*4)*30, v.k), at, alpha);
    if (o.falls && down < 1 && down > 0) stone(down, [to, floor*down*down]);
    if (since < lands) continue;
    stone(way*hop, [to+way*hop*6*cell, floor-(last ? 10 : 8-i)*cell*4*hop*(1-hop)], fades);
    // The dust each knocks up.
    for (let k = 0; k < (last ? 7 : 4); k++) if (hop < 1) chip(v, k%2 ? I.granite : I.slateLight, [to+(chance(i*8+k, 13)-.5)*18*cell*(.4+hop), floor-7*cell*4*hop*(1-hop)*chance(i*8+k, 14)], last ? 2 : 1, 1-hop);
  }
}
/** Its dust hangs along its way for a moment, so the eye has the wall it came from; and it breaks where it lands. */
export function flungStone(v: View, o: Flung) {
  const cell = v.k*v.unit, foot = o.from+4*cell, up = Math.max(6*cell, (foot-o.y)*.2), of = (t: number) => clamp((t-o.t0)/(o.t1-o.t0));
  const at = (u: number): readonly [number, number] => [o.x+(o.to-o.x)*u, foot+(o.y-foot)*u-up*4*u*(1-u)];
  const u = of(v.t), n = 12, { size, more, crumbs, far } = THROWN[o.much];
  for (let i = 1; i < n; i++) {
    const passed = o.t0+(o.t1-o.t0)*i/n, old = (v.t-passed)/(o.gone-passed);
    if (old > 0 && old < 1) chip(v, i%3 === 0 ? I.slateLight : I.stone, [at(i/n)[0]+(chance(i, 4)-.5)*2*cell, at(i/n)[1]+(chance(i, 6)*3-1+old*4)*cell], 4-(i%2), 1-old*old);
  }
  // The smaller ones round it, each a little behind, bounce off and fall as it breaks.
  for (let i = 0; i < more; i++) {
    const w = u-.05*(i+1), s = (v.t-o.t1)/(o.gone-o.t1), a = i/(more-1)-.5, b = chance(i, 23), is = { kind: "stone", size: .55+.4*chance(i, 21), ink: i%2 ? I.slateLight : I.stone } as const, turn = Math.floor(6*(w+s))*30+60*i, [x, y] = at(Math.min(1, w));
    if (u < 1 && w > 0) put(v, thing(is, turn, v.k), [x+(b-.5)*12*cell, y+a*26*cell]);
    else if (u >= 1 && s < 1) put(v, thing(is, turn, v.k), [o.to-(5+(a+.35)*44*s)*cell, o.y+(a*22+46*s*s-(14+18*b)*s)*cell], 1-s**4);
  }
  if (u < 1) {
    put(v, thing({ kind: "stone", size }, Math.floor(u*6)*30, v.k), at(u));
    return;
  }
  for (let i = 0; i < crumbs; i++) {
    const s = (v.t-o.t1)/(o.gone-o.t1), a = chance(i, 2)-.5, b = chance(i, 8);
    if (s < 1) chip(v, i%3 === 0 ? I.granite : i%3 === 1 ? I.stone : I.slateLight, [o.to+a*26*far*s*cell, o.y+(22*s*s-(6+b*12*far)*s)*cell], 2+Math.round(b*2*far), 1-s*s);
  }
}

/** Earth and stones thrown up where one digs himself in or comes up, at (`x`, `y`), from `t0` to `t1`. */
export type Clods = { readonly x: number; readonly y: number; readonly t0: number; readonly t1: number };
export function clods(v: View, o: Clods) {
  const cell = v.k*v.unit, all = o.t1-o.t0;
  for (let i = 0; i < 26; i++) {
    const a = chance(i, 2)-.5, b = chance(i, 7), late = .62*i/26*all, s = (v.t-o.t0-late)/(260+b*160);
    if (s <= 0 || s >= 1) continue;
    chip(v, i%4 === 0 ? I.granite : i%4 === 1 ? I.stone : i%4 === 2 ? I.peat : I.furDeep, [o.x+(a*8+a*34*s)*cell, o.y-(4*s*(1-s)*(9+b*17))*cell], 1+Math.round(b*2), 1);
  }
}

/** Cold on its way from a mouth at (`x`, `y`) to the block at `to`, from `t0` to `t1`. */
export type Cold = { readonly x: number; readonly y: number; readonly to: number; readonly t0: number; readonly t1: number };
/** It rolls down and spreads as it goes, and is off the stage's foot over the block. */
export function coldBreath(v: View, o: Cold) {
  const n = 22, cell = v.k*v.unit;
  for (let i = 0; i < n; i++) {
    const late = .5*i/n, u = ((v.t-o.t0)/(o.t1-o.t0)-late)/(1-late);
    if (u <= 0 || u >= 1) continue;
    const a = chance(i, 5)-.5, b = chance(i, 9), on = 1-(1-u)**1.7, wide = (4+14*on)*cell;
    const y = o.y+(v.h+3*cell-o.y)*u**1.5+(b-.5)*wide*.5, size = 2+Math.round(b*2+on*2);
    // The stage ends over the blocks: none of it hangs there, cut in half.
    if (y+size*v.unit < v.h) chip(v, i%3 === 0 ? I.rime : i%3 === 1 ? I.ice : I.azure, [o.x+(o.to-o.x)*on+a*wide, y], size, .9*Math.min(1, (1-u)*3));
  }
}

function crack(v: View, r: Running, actor: Actor, p: Of<"crack">, since: number) {
  if (since < 0) return;
  const foes = targets(r, actor), from = r.move.stand === "foe" ? r.mark-6*actor.ground.cell : r.mark;
  const ends = foes.length > 0 ? foes.map(f => f.x) : [from+34*actor.ground.cell], fade = 1-clamp((since-620)/300);
  ends.forEach((end, j) => fissure(v, { from, end, tall: foes[j]?.tall ?? 0, ink: p.ink ?? I.amber, seed: r.seed, j }, since, fade));
}
/** A crack that runs along the ground, `since` ms old, the `j`th of those that run together. At its end it opens up one so `tall` (0: nobody is there). */
function fissure(v: View, { from, end, tall, ink, seed, j }: { readonly from: number; readonly end: number; readonly tall: number; readonly ink: string; readonly seed: number; readonly j: number }, since: number, fade: number) {
  const far = Math.max(18, Math.abs(end-from)/(v.unit*2)+6), way = Math.sign(end-from) || 1, n = Math.floor(far*clamp(since/150));
  for (let i = 0; i < n; i++) {
    const bend = Math.round(Math.sin(i*.9+j*2)*1.4+(chance(seed+j, Math.floor(i/3))-.5)*3), x = from+way*i*v.unit*2, y = v.floor+(bend-j*3)*v.unit;
    v.stamp(solid(I.coal), snap(v, x), y, 2*v.unit, (i%5 === 0 ? 3 : 2)*v.unit, .9*fade);
    v.stamp(solid(ink), snap(v, x), y, 2*v.unit, v.unit, fade*(i > n-6 ? 1 : .55)*(since < 400 ? 1 : .6));
    if (i%7 === 3) v.stamp(solid(I.coal), snap(v, x), y+2*v.unit, v.unit, 3*v.unit, .8*fade);
  }
  if (tall === 0 || since <= 130) return;
  for (let i = 0; i < Math.min(tall*.8, (since-130)/7); i += 1.4) chip(v, i%2.8 < 1.4 ? ink : I.coal, point(v, end, Math.sin(i*.8)*2.4-1, i), 1, fade*.9);
}

/** The Cracks of one that fell at `from`, on their way to the one at `end` from `t0` to `t1`. */
export type RunsOn = { readonly from: number; readonly end: number; readonly tall: number; readonly t0: number; readonly t1: number };
export const cracksOn = (v: View, o: RunsOn) => fissure(v, { ...o, ink: I.slateLight, seed: 7, j: 0 }, (v.t-o.t0)*.6, 1-clamp((v.t-o.t1+300)/300));

function sparks(v: View, r: Running, actor: Actor, p: Of<"sparks">, since: number) {
  const hone = r.move.motion === "hone";
  if (since < 0 || since > 380) return;
  const c = actor.ground.cell, at = r.move.stand === "foe" ? r.mark : stood(r)+(hone ? 9 : 17)*c, up0 = hone ? 14 : 16;
  for (let i = 0; i < 14; i++) {
    const s = since/1000, a = chance(r.seed, i), b = chance(r.seed, i+50), out = (hone ? 20+a*70 : (a-.35)*110), rise = 30+b*70;
    chip(v, i%3 === 0 ? I.rime : p.ink ?? I.flame, point(v, at, out*s, Math.max(0, up0+rise*s-130*s*s)), i%4 === 0 ? 2 : 1, 1-since/380);
  }
}

function send(v: View, r: Running, actor: Actor, p: Of<"send">, since: number) {
  const spots = actor.ground.spots, own = r.plan.spot === null ? -1 : Math.ceil(r.plan.spot), after = spots.slice(own+1);
  const to = p.far ? after : after.slice(0, 1);
  if (since < 0 || since > 560) return;
  const from = r.move.stand === "foe" ? r.mark-8*actor.ground.cell : r.mark, ink = p.ink ?? I.flame;
  to.forEach((x, j) => {
    for (let i = 0; i < 5; i++) {
      const u = (since-j*45-i*16)/230;
      if (u < 0 || u > 1.35) continue;
      const w = Math.min(1, u), at = from+(x-from)*w, y = point(v, 0, 0, 12*(1-w)+34*w*(1-w))[1];
      if (u < 1) chip(v, i === 0 ? I.rime : ink, [at, y], i < 2 ? 2 : 1, 1-i*.15);
      else for (const s of [-1,1]) chip(v, ink, [x+s*(u-1)*70, v.floor-(u-1)*60], 1, 1-(u-1)/.35);
    }
  });
}

function puffs(v: View, at: number, since: number, seed: number, wide: number) {
  if (since < 0 || since > 420) return;
  const u = since/420, out = 1-(1-u)**2;
  for (let i = 0; i < 12; i++) {
    const a = chance(seed, i), side = i%2 ? 1 : -1;
    chip(v, i%3 ? I.mist : I.slateLight, point(v, at, side*(3+a*wide*1.6)*out, 1+chance(seed, i+20)*7*out), i%3 === 0 ? 3 : 2, .75*(1-u));
  }
}
const dust = (v: View, r: Running, since: number) => puffs(v, r.mark, since, r.seed, r.move.motion === "heave" || r.move.motion === "plant" ? 15 : 10);

function call(v: View, r: Running, actor: Actor, p: Of<"call">, since: number) {
  if (since < -20 || since > 520) return;
  const at = stood(r);
  for (let i = 0; i < 3; i++) {
    const u = (since-i*90)/300;
    if (u < 0 || u > 1) continue;
    for (let a = -3; a <= 3; a++) {
      const q = a*13*rad, far = 5+u*17;
      chip(v, p.ink ?? I.rime, point(v, at, 9+Math.cos(q)*far, 24+Math.sin(q)*far+u*4), a%2 ? 1 : 2, .9*(1-u));
    }
  }
}

/** What the head of a tool leaves in the air behind it as it comes down. */
const SWUNG: ReadonlySet<string> = new Set(["strike", "heave", "spin", "rap", "dig", "pry", "both"]);
function trail(v: View, r: Running, actor: Actor) {
  if (!SWUNG.has(r.move.motion)) return;
  const near = r.contacts.findLast(c => c <= v.t+45) ?? r.contacts[0]!, since = v.t-near;
  if (since < -60 || since > 110) return;
  for (let i = 0; i < 16; i++) {
    const at = Math.min(v.t, near+8)-i*5;
    if (at < near-90 || at < r.began) break;
    const b = actor.body(at), hands = r.move.motion === "both" ? [b, { ...b, hx: b.gx, hy: b.gy, hz: b.gz, ta: b.ga }] : [b];
    for (const one of hands) {
      const h = headOf(one, r.move.length*.95), [x, y] = point(v, actor.x(at), h.x, h.y, one.hz);
      chip(v, r.plan.by !== undefined ? (i < 5 ? I.lamp : I.gold) : i < 5 ? I.rime : I.cloud, [x-v.unit, y-v.unit], Math.max(1, Math.round((3-i*.13)*v.k*.7)), (r.plan.by !== undefined ? .85-i*.04 : .62-i*.035)*(1-clamp(since/110)));
    }
  }
}
