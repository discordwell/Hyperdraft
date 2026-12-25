// The stops of an event that are places (2026-12-23, as asked: "Places, not boxes": the place fills the page and one presses
// the thing itself). Each is painted whole on the act's own ground, as the bunk is (bunkhouse.ts): what can be had there on
// its own spot, side by side, and at the right the road that goes on. In texels, as world.ts.

import { INK as I, LIGHT } from "../skin.tsx";
import type { Place } from "../shape.tsx";
import { card, type Glow, type Rooms } from "./bunkhouse.ts";
import { fir, groundAt, heights, land, room, type Lamps } from "./land.ts";
import { rimOf } from "./paint.ts";
import { villager } from "./portraits.ts";
import { Raster, cached, noise, type Grain, type Kind } from "./voxels.ts";
import { night, yard } from "./world.ts";

/** The events that are painted so, by their ids (content/events.ts): every one that is not dug. */
const STOPS = ["bench", "cottage", "tinker", "melt", "camp", "cups"] as const;
export type Stop = (typeof STOPS)[number];
export const stopOf = (id: string): Stop | null => STOPS.find((s) => s === id) ?? null;

/** How each of a stop's three spots answers, from the left; the last is the road. */
export type Glows = readonly [Glow, Glow, Glow];
/** How what she tried went: well; ill; or she has it in her hands (place-scene.ts), and its place is empty. */
export type How = "well" | "ill" | "gone";

type Put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain?: Grain, light?: number) => void;

/** What lives at a spot, in the spot's own units; nothing where it is dark. */
type LivesAt = (spot: number, what: Kind, a: number, b: number, c: number, w: number, h: number, d: number) => void;

/** `put`, moved by so much. */
const from = (put: Put, x: number, y = 0, z = 0): Put => (a,b,c,...of) => put(a+x,b+y,c+z,...of);

/** A spot's length, and from its near edge to the top of what stands on it, in its own units. */
const LONG = 30, HIGH = 44;
/** The room its page's name takes over it, in texels. */
const OVER = 18;
/** The texels to a unit: as large as fits its share of the page and the room over its words. */
const unit = (h: number, { pitch, foot }: Rooms): number => Math.max(1,Math.floor(Math.min(pitch/36,(h-foot-OVER)/HIGH)*4)/4);

/** From the page's foot to the top of what stands there, in texels, on a page `h` high. */
export const topOf = (h: number, rooms: Rooms): number => rooms.foot+HIGH*unit(h,rooms);

/** How far left of its spot's corner each of a place's things begins, in units, so that it stands in the middle of its share of the page, over its signs: what stands deep in the picture reaches right of where it begins. */
const BEGINS: Readonly<Record<Stop, readonly [number, number, number]>> = { cottage: [10,12,0], bench: [6,1,0], tinker: [3,4,0], camp: [5.5,3.5,0], cups: [4.5,6,0], melt: [3,7,0] };
/** Where the spots stand on the ground, each in the middle of its share of the page and a step back from the one before it, so all are at one height. */
const stands = (stop: Stop, w: number, h: number, rooms: Rooms) => {
  const { left, pitch, foot } = rooms, u = unit(h,rooms);
  return BEGINS[stop].map((back, i) => groundAt({ w },left+i*pitch+(pitch*.95-LONG*u)/2-back*u,foot+LONG*u/4,1));
};

/** What reaches out before its spot is set so far back, that the signs under it cover none of it. */
const SET_BACK = 5;

/** A stone with its corners off. */
function stone(put: Put, a: number, b: number, c: number, w: number, h: number, d: number, ink: string, light = 0) {
  put(a+.75,b,c,w-1.5,h,d,ink,"rock",light);
  put(a,b+.5,c+.75,w,h-1,d-1.5,ink,"rock",light);
}

/** A lantern hung on a crook, its post's foot at the origin. */
function crook(put: Put, high: number, glow: Glow) {
  put(0,0,0,1.5,high,1.5,I.oak,"grain",-1);
  put(-1,0,-1,3.5,1.5,3.5,I.stone,"rock",-2);
  put(0,high,0,6,1,1.5,I.iron,"steel");
  put(5,high-1.5,.25,1,1.5,1,I.iron,"steel");
  put(3.5,high-2.5,-1.25,4,1,4,I.brass,"steel");
  put(4,high-6.5,-.75,3,4,3,glow === "out" ? I.slate : I.lamp,"glass",glow === "up" ? 3 : 0);
  put(3.5,high-7.5,-1.25,4,1,4,I.brass,"steel");
}

// ---- the stonecutter's bench -------------------------------------------------------------------------------------------

/** One of his trestles, its top `high` up. */
const TRESTLE = { w: 27, d: 11, high: 9 } as const;
function trestle(put: Put) {
  const { w, d, high } = TRESTLE;
  for (const a of [2,w-4.5]) {
    for (const c of [0,d-2.5]) put(a,0,c,2.5,high-2,2.5,I.wood,"grain",-1);
    put(a+.5,2.5,1,1.5,1.5,d-2,I.wood,"grain",-2);
  }
  put(0,high-2,-1,w,2,d+2,I.oak,"grain",1);
}

/** Flat stones, each smaller than the one under it. */
function cairn(put: Put) {
  let b = 0;
  for (const [i, [w,h,d]] of ([[15,4.5,10],[12.5,4,9],[10.5,4,8],[8,3.5,7],[6,3,5.5],[3.5,2.5,3.5]] as const).entries()) {
    stone(put,(15-w)/2+(i%2 ? .75 : -.5),b,(10-d)/2,w,h,d,[I.slateLight,I.stone,I.granite][i%3]!,1-i%2);
    b += h;
  }
}

/** Three courses laid dry, and the row of stones on edge along their top. */
function drystone(put: Put) {
  const courses = [[7,5,8,4],[4,8,5,7],[6,7,4,7]] as const;
  courses.forEach((row, j) => {
    let a = 0;
    for (const [i, w] of row.entries()) {
      stone(put,a,4*j,j*.4,w-.25,4,8-j*.8,[I.stone,I.slateLight,I.granite,I.slate][(i+2*j)%4]!,(i+j)%2);
      a += w;
    }
  });
  for (let i=0;i<8;i++) stone(put,3*i,12,1.2,2.75,4+noise(i,5)%2*.75,6,i%3 ? I.stone : I.slateLight,1-i%2);
}

/** What he leaves for his money: an oak box with iron round it, a slit in its lid. */
function moneybox(put: Put) {
  put(0,0,0,7,6,6,I.bark,"grain",-1);
  put(-.5,6,-.5,8,4.5,7,I.oak,"grain",2);
  for (const a of [.5,5.5]) put(a,6,-.75,1,4.75,7.5,I.iron,"steel");
  put(2,10.5,2.25,3,.25,1,I.soot,"rock",-6);
  put(2.75,7.5,-1,1.5,1.75,.5,I.gold,"steel",1);
}

/** `sold`: the spot whose stone she has bought. */
function bench(puts: readonly [Put, Put], glow: Glows, sold: number | null) {
  puts.forEach((put, i) => {
    // Behind each trestle stand the blocks not cut yet.
    for (const [a,b,w] of [[8,0,9],[18,0,10],[11,7,10]] as const) put(a,b,16,w,7,8,b ? I.stone : I.slateLight,"bed",-4);
    crook(from(put,-1,0,12),33,glow[i]!);
    trestle(put);
    const top = from(put,0,TRESTLE.high);
    if (i !== sold) {
      if (i === 0) cairn(from(top,5,0,.5));
      else drystone(from(top,1.5,0,1.5));
    }
    // His tools, and what they knocked off.
    if (i === 0) {
      top(21.5,0,2,2,2,6,I.wood,"grain",1);
      top(20.5,0,6,4,3,3.5,I.wood,"end");
    }
    for (const [a,c,n] of [[4,-3,1.5],[9,-5,2],[15,-3.5,1],[22,-4.5,1.5]] as const) put(a+i,0,c,n+1,n,n,I.slateLight,"rock",-1);
  });
  moneybox(from(puts[1],-6.5,0,-8));
}

/** Where what one pays for the choice of the spot `took` goes at a stop, on a page `w` by `h`: its middle in texels from the page's left and top, and how wide it is. */
export function paidAt(stop: Stop, took: number | null, w: number, h: number, rooms: Rooms) {
  const [spot, a, b, c] = stop === "melt" ? (took === 0 ? [0,11,13,1] as const : [1,12,16,3+SET_BACK] as const) : stop === "cups" ? [1,5.5,3.5,-2.5] as const : stop === "tinker" ? [1,-3.5,3.5,-5] as const : [1,-3,10.75,-5.25] as const;
  const u = unit(h,rooms), at = stands(stop,w,h,rooms)[spot]!, along = at.x+a*u, deep = at.z+c*u;
  return { x: Math.floor(w/2)+along+deep*5/8, y: h-(b*u-along/4+deep/2), w: 3*u };
}
/** How high a trestle's top stands over the page's foot, in texels: where what she bought is seen first. */
export const shelfOf = (h: number, rooms: Rooms): number => rooms.foot+14*unit(h,rooms);

// ---- the flattened cottage ---------------------------------------------------------------------------------------------

/** A foot from its heel to its toes, as rounds: each one's middle and half its size, along the foot and across it, in texels (world.ts `SOLE`, whose garden is this cottage's). */
const SOLE = [[20,30,20,18],[40,33,18,14],[55,30,14,29],[80,8,9,9],[83,30,9,10],[78,53,9,9]] as const;
const trod = (a: number, b: number): boolean => SOLE.some(([x,y,w,d]) => ((a-x)/w)**2+((b-y)/d)**2 < 1);

/** The one footprint, pressed into the ground from (x, z): its far side in its own shade, its near lip in the light. */
function print(r: Raster, x: number, z: number) {
  const cut = 2;
  for (let a=0;a<94;a+=cut) for (let b=0;b<64;b+=cut) {
    if (!trod(a+1,b+1)) continue;
    const near = !trod(a+1,b+1-cut), far = !trod(a+1,b+1+cut*2) || !trod(a+1-cut*2,b+1);
    r.box(x+a,0,z+b,cut,.25,cut,near ? I.oak : I.bark,"rock",near ? 1 : far ? -8 : -4-noise(a,b,3)%2,noise(a,b,7));
  }
}

/** A lantern set down, its foot at the origin. */
function lantern(put: Put, glow: Glow) {
  put(0,0,0,5,1,5,I.brass,"steel");
  put(.75,1,.75,3.5,4.5,3.5,glow === "out" ? I.slate : I.lamp,"glass",glow === "up" ? 3 : 0);
  put(0,5.5,0,5,1,5,I.brass,"steel");
  put(1.5,6.5,1.5,2,1,2,I.peat,"steel");
}

/** The anvil: its foot, its waist, its face worn bright and its horn. */
function anvil(put: Put) {
  put(1.5,0,.5,11,3,7,I.slateDeep,"steel",-1);
  put(4.5,3,2,5.5,3.5,4,I.slateDeep,"steel",-2);
  put(0,6.5,1,15,3.5,6,I.slateDeep,"steel",1);
  put(0,10,1,15,1,6,I.iron,"steel",-1);
  put(-3,7.5,1.75,3,3.5,4.5,I.slateDeep,"steel",2);
  put(-6,8.5,2.5,3,2.5,3,I.slateDeep,"steel",3);
  put(-8,9.5,3.25,2,1.5,1.5,I.iron,"steel");
  put(12.5,11,3,1,.25,1.5,I.soot,"rock",-6);
}

/** His money tin: `open`, its lid thrown back and what is left in it. */
export function tin(put: Put, open: boolean) {
  put(0,0,0,12,6,8,I.brass,"steel");
  put(-.25,1,-.25,12.5,1,8.5,I.dress,"steel");
  if (open) {
    put(.5,6,.5,11,.25,7,I.soot,"rock",-8);
    put(1.5,6,1.5,8,.75,4.5,I.gold,"glass",1);
    put(-.5,6,8,13,7,1.5,I.brass,"steel",1);
  } else {
    put(-.5,6,-.5,13,2,9,I.brass,"steel",2);
    put(5,4.5,-1,2.25,2.5,.75,I.gold,"steel",1);
  }
}

/** The heaps are set back so far, and in the second the tin lies there, and stands there once it is open. */
const BACK = 12, SHUT = [9,3.5,0] as const, OPEN = [9,0,-5] as const;

/** Where a point of a stop's things is seen on a page `w` by `h`, in texels from its left and its top: `seen`, by its spot and its place there; and `floor`, her feet as she stands at `x`, `c` units into the spot `i`. */
function seenOn(stop: Stop, w: number, h: number, rooms: Rooms) {
  const u = unit(h,rooms), at = stands(stop,w,h,rooms);
  const seen = (i: number, a: number, b: number, c: number) => {
    const along = at[i]!.x+a*u, deep = at[i]!.z+c*u;
    return { x: Math.floor(w/2)+along+deep*5/8, y: h-(b*u-along/4+deep/2) };
  };
  const floor = (i: number, x: number, c: number) => {
    const deep = at[i]!.z+c*u;
    return h-(deep/2-(x-Math.floor(w/2)-deep*5/8)/4);
  };
  return { unit: u, seen, floor };
}

/** Where things are dug there, on a page `w` by `h`: the stones before the anvil, the tin's foot in the heap and where it is set down, and her feet before the heap `i` as she stands at `x`. */
export function digSpots(w: number, h: number, rooms: Rooms) {
  const { unit: u, seen, floor } = seenOn("cottage",w,h,rooms);
  return { unit: u, anvil: seen(0,14,7,BACK-2), tin: seen(1,SHUT[0]+6,SHUT[1],BACK+SHUT[2]), sets: seen(1,OPEN[0]+6,OPEN[1],BACK+OPEN[2]), floor: (i: number, x: number) => floor(i,x,7) };
}

/** The cottage's two heaps: what it stood on and had over it, and in each the thing that can be had. `how` it went with the one she tried. */
function cottage(puts: readonly [Put, Put], glow: Glows, took: number | null, how: How) {
  // Set back a little, so the print lies before them.
  const [left, right] = puts.map((put) => from(put,0,0,BACK)) as [Put, Put];
  const heap = (put: Put, seed: number, of: readonly (readonly [a: number, b: number, c: number, w: number, h: number, d: number])[]) =>
    of.forEach(([a,b,c,w,h,d], i) => stone(put,a,b,c,w,h,d,[I.stone,I.slateLight,I.granite][(i+seed)%3]!,(i+seed)%2-1));
  const roof = (put: Put, a: number, b: number, c: number, n: number) => {
    for (let i=0;i<n;i++) put(a+5*i,b-i*.75+(i%2)*.5,c-(i%2),5.5,1.25,12,I.copper,"bed",i%2-1);
  };
  // What is left of its walls stands behind.
  for (const [put, k] of [[left,0],[right,1]] as const) for (let i=0;i<6;i++) for (let b=0;b<[3,2,3,1,2,1][(i+3*k)%6]!;b++) stone(put,-3+6*i,b*4,18,6,4,5,b%2 ? I.stone : I.slateLight,-2-(i+b)%2);
  heap(left,0,[[-1,0,9,9,6,7],[8,0,11,10,5,7],[18,0,9,9,6,8],[3,6,11,8,4,6],[15,5,12,9,4,6]]);
  roof(left,3,11,11,4);
  left(-4,2,-2,2.5,2.5,20,I.oak,"grain",-1);
  if (took === 0) {
    anvil(from(left,7,0,-4));
    heap(left,1,[[-5,0,0,6,4,5],[23,0,-5,6,4,5],[-3,0,-6,4,2.5,4]]);
  } else {
    anvil(from(left,8,4,0));
    heap(left,1,[[3,0,-1,6,4.5,6],[9,0,-2.5,8,5,6],[17,0,-1,6,4,6],[-3,0,3,6,3.5,5],[14,0,-6,3,2,3]]);
  }
  lantern(from(left,25,0,-3),glow[0]);
  heap(right,2,[[-2,0,10,10,7,7],[8,0,12,9,8,7],[17,0,9,11,6,8],[2,7,12,9,4,6],[13,8,12,8,4,6]]);
  roof(right,8,12.5,11,3);
  // Its door, on its side, and a beam.
  right(-3,1,3,2,11,9,I.wood,"grain",1);
  right(-3.25,5,4.5,.5,1.5,1.5,I.brass,"steel");
  right(4,8.5,7,20,2.5,2.5,I.oak,"grain",-1);
  if (took === 1 && how === "ill") heap(right,0,[[3,0,-3,8,6,7],[11,0,-5,9,7,8],[19,0,-3,7,5,6],[7,6,-1,8,5,6],[14,7,-1,7,4.5,6],[1,0,-9,5,3.5,4],[17,0,-10,5,3,4],[24,0,-8,4,3,4]]);
  else {
    if (took === 1 && how === "well") {
      tin(from(right,...OPEN),true);
      for (const [a,c] of [[6,-6],[8,-9],[14,-8.5],[18,-7],[22,-4]] as const) right(a,0,c,1.75,.5,1.75,I.gold,"glass",2);
    } else if (took !== 1) tin(from(right,...SHUT),false);
    heap(right,1,took === 1 && how === "well" ? [[1,0,-1,6,4,5],[23,0,0,6,4,5]] : [[4,0,-2,7,4,5],[11,0,-4,6,3.5,5],[17,0,-2,8,5,6],[23,0,2,5,4,5]]);
  }
  lantern(from(right,24.5,took === 1 && how === "ill" ? 5 : 4,took === 1 && how !== "gone" ? 0 : 2),glow[1]);
}

// ---- the tinker --------------------------------------------------------------------------------------------------------

/** A sieve for gold, hung by a loop of cord with its face to the page: a round hoop, its wire, and what stuck in it. */
function sieve(put: Put) {
  put(3.75,7.5,1,.5,4,.5,I.bark,"weave");
  for (const [a,b,w,h] of [[2.5,0,3,8],[1,1,6,6],[0,2.5,8,3]] as const) put(a,b,.5,w,h,1.5,I.wood,"grain",1);
  for (const [a,b,w,h] of [[2.5,1,3,6],[1,2.5,6,3],[1.75,1.75,4.5,4.5]] as const) put(a,b,.25,w,h,.25,I.slateDeep,"steel",-4);
  for (const [i, long] of [3,5,6,5,3].entries()) {
    put(1.75+i,4-long/2,0,.5,long,.25,I.iron,"steel",1);
    put(4-long/2,1.75+i,0,long,.5,.25,I.iron,"steel",1);
  }
  for (const [a,b] of [[2.25,2],[3.75,1.5],[4.75,2.5]] as const) put(a,b,-.25,1,1,.25,I.gold,"glass",2);
}

/** Heads of tools on a wire through their eyes, a pick's over a sledge's, and room between them: each is told by its outline. The wire is at `a` 0 and has a peg under them. */
function heads(put: Put) {
  put(-.25,0,.5,.5,12.5,.5,I.ash,"steel",2);
  put(-1,8.5,-.25,2,2.5,2,I.stone,"steel",-3);
  for (const s of [-1,1]) for (const [a,b,w,h] of [[1,9.25,1.5,1.5],[2.5,8.5,1.25,1.25],[3.75,7.75,.75,1]] as const) put(s < 0 ? -a-w : a,b,.25,w,h,1,I.iron,"steel",1);
  put(-2,2,-.25,4,1.75,2,I.stone,"steel",-3);
  for (const a of [-3.25,2]) put(a,1.5,-.75,1.25,2.75,3,I.iron,"steel",1);
  put(-1,.25,.25,2,.5,.75,I.bark,"grain");
}

/** What he has to sell, laid out on his blanket and hung on a rail behind it. `sold`: she has bought one. */
function wares(put: Put, sold: boolean) {
  put(0,0,-2,27,.5,14,I.hot,"weave");
  for (const c of [-2,11]) put(0,.5,c,27,.25,1,I.gold,"weave");
  // The rail, and on it what diggers bring him to mend (2026-12-24, as asked: things of his trade, and nothing of a kitchen's): a sieve, heads of tools that lost their handles, and a horn.
  for (const a of [2,24.5]) put(a,0,13,1.5,22,1.5,I.wood,"grain");
  put(0,21,12.75,28,1.5,2,I.oak,"grain",1);
  sieve(from(put,3.5,10.5,12));
  heads(from(put,16,9,12));
  put(22.5,18.5,13,.5,3,.5,I.bark,"weave");
  put(21,17.5,12.25,3.5,1,2,I.brass,"steel");
  for (const [a,b,w,h] of [[21.25,15.25,3,2.25],[21.5,13.5,2.25,1.75],[22,12.25,1.5,1.25]] as const) put(a,b,12.5,w,h,1.5,I.furPale,"hide");
  put(22.5,11.25,12.75,1,1,1,I.brass,"steel");
  // On the blanket: a brass lamp, a jar with a light in it and a cork, a bell, a box, a roll of cloth.
  put(2,.5,4,4.5,1,4.5,I.brass,"steel");
  put(2.75,1.5,4.75,3,4,3,I.amber,"glass",1);
  put(2,5.5,4,4.5,1.25,4.5,I.brass,"steel");
  put(9,.5,6,4.5,6,4,I.water,"glass",2);
  put(9.75,1.5,5.75,3,2.5,.5,I.drip,"glass",2);
  put(10.25,6.5,7,2,1.25,2,I.oak,"end");
  put(16,.5,6,6,4,5,I.scarf,"weave");
  put(17.5,.5,5.75,1.25,4.25,5.5,I.paper,"weave");
  put(4.5,.5,-1,4,3,3.5,I.gold,"steel");
  put(5.5,3.5,-.25,2,1.25,2,I.brass,"steel");
  if (sold) return;
  put(13,.5,-1,7,4,5,I.oak,"grain",1);
  put(12.75,4.5,-1.25,7.5,1.5,5.5,I.wine,"grain",2);
  put(15.75,3.5,-1.5,1.5,2,.5,I.gold,"steel",1);
}

/** What he keeps for a swap: a chest on a stump, a card on it, for that is its price. `gone`: he has made one, and it stands empty. */
function chest(put: Put, gone: boolean) {
  put(1,0,1,9,5,8,I.bark,"grain",-1);
  put(0,5,0,11,.75,10,I.oak,"end",1);
  put(.5,5.75,1,10,5,7,I.wine,"grain",2);
  for (const a of [1,8.5]) put(a,5.75,.75,1.25,5.25,7.5,I.gold,"steel");
  if (gone) {
    put(1.5,10.75,2,8,.25,5,I.soot,"rock",-8);
    put(.5,10.75,7.5,10,6,1.5,I.wine,"grain",2);
    return;
  }
  put(0,10.75,.5,11,2.5,8,I.wine,"grain",3);
  put(0,11.5,.25,11,1,8.5,I.gold,"steel");
  put(4.5,9.25,.25,2,3,.75,I.crown,"steel",2);
  card(from(put,2.5,13.25,4),I.gold);
}

/** He stands between what he sells and what he swaps, where he can be paid. */
function tinker(r: Raster, puts: readonly [Put, Put], at: { readonly x: number; readonly z: number }, u: number, glow: Glows, took: number | null) {
  crook(from(puts[0],-2,0,11),33,glow[0]);
  wares(puts[0],took === 0);
  villager("tinker",true).place(r,at.x+Math.round(4*u),10,at.z+Math.round(5*u));
  chest(from(puts[1],19,0,-1),took === 1);
  crook(from(puts[1],26,0,9),30,glow[1]);
  bowl(from(puts[1],-6.5,0,-7));
}

/** The bowl for his pay. */
function bowl(put: Put) {
  put(1,0,1,4,1,4,I.brass,"steel",-1);
  put(0,1,0,6,2,6,I.brass,"steel",1);
  put(1,3,1,4,.25,4,I.soot,"rock",-6);
  put(2,3,2,1.5,.5,1.5,I.gold,"glass",2);
}

// ---- the tinker's cups -------------------------------------------------------------------------------------------------

/** One of his cups: on its mouth, as he sets it down, or turned `up`, with nothing in it. Its foot is as wide as a cup's and no knob (2026-12-24, as asked: nothing here is taken for a lidded pot). */
function cup(put: Put, up: boolean) {
  const rings = [[10,2,9,I.brass],[8.5,3.5,7.5,I.gold],[7,3.5,6,I.gold],[6.25,1.5,5.25,I.gold]] as const;
  let b = 0;
  for (const [w,h,d,ink] of up ? [...rings].reverse() : rings) {
    put((10-w)/2,b,(9-d)/2,w,h,d,ink,"steel",ink === I.gold ? 1 : 0);
    b += h;
  }
  if (up) put(1,b,1,8,.25,7,I.soot,"rock",-8);
}

/** His best piece, whatever it is: tied up in the bundle every keepsake's sign is. */
function bestPiece(put: Put) {
  put(0,0,0,9,6.5,7,I.scarf,"weave");
  put(1,6.5,1,7,1,5,I.scarf,"weave",1);
  put(3.25,7.5,2.25,2.5,1.5,2.5,I.scarf,"weave",-3);
  put(.75,8.5,2.5,3,2.5,1.5,I.scarf,"weave",2);
  put(5.25,8.5,2.5,3,2.5,1.5,I.scarf,"weave",2);
  for (const [a,b] of [[1.25,4],[4,1.25],[6.5,3.75],[3.75,5]] as const) put(a,b,-.25,1.25,1.25,.25,I.paper,"weave",1);
}

/** Where the tinker's cups stand on his rug, each by its near left corner, and how far back one lies that is turned up; and the stone: before them, and where it lies once it was under one of them. */
const CUPS = { at: [1.5,15], up: 2.5, near: 2, high: .5, stone: { out: [11,-1.75], under: [[5.5,-.75],[18,-.75]] } } as const;
/** The stone itself. */
const pebble = (put: Put) => put(0,0,0,4,3.5,4,I.bluesilver,"glass",2);
/** One of his cups, or the stone, by itself in the light of the lamp by the rug: the middle of its foot at the middle of the picture, `CUP_FOOT` units over its foot. It stands at the cup's place `at`. */
export const CUP_FOOT = 5;
export const cupAlone = cached(12,(key) => {
  const [what, size, at] = key.split(" ") as [string, string, string], u = Number(size), r = land(Math.ceil(20*u),Math.ceil(22*u),Math.ceil(CUP_FOOT*u));
  r.lamp((5-CUPS.at[Number(at)]!-5)*u,20*u,(6-CUPS.near-4.5)*u,22*u);
  const put: Put = (a,b,c,w,h,d,ink,grain = "grain",light = 0) => r.box(a*u,b*u,c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(Math.round(a+b+c)));
  if (what === "stone") pebble(from(put,-2,0,-2));
  else cup(from(put,-5,0,-4.5),what === "up");
  return r.contact();
});
/** Where they are seen on a page `w` by `h`: the foot's middle of a cup and of the stone, by a place on the rug from the first cup's (0) to the other's (1), `c` units before it and `b` over it; and the middle of the coins one bet has won. */
export function cupSpots(w: number, h: number, rooms: Rooms) {
  const { unit: u, seen } = seenOn("cups",w,h,rooms), { at: [a, z], near, high, stone: { out, under } } = CUPS;
  const on = ([x, c]: readonly [number, number]) => ({ a: x+2, c: c+2 });
  return { unit: u, up: CUPS.up, cup: (at: number, c = 0, b = 0) => seen(0,a+(z-a)*at+5,high+b,near+4.5-c), stone: (p: { readonly a: number; readonly c: number }, b = 0) => seen(0,p.a,high+b,p.c), out: on(out), under: under.map(on), inside: (at: number) => ({ a: a+(z-a)*at+5, c: near+4.5 }), coins: seen(0,7,1,0) };
}

/** Two cups and one stone on his rug, before a cloth he has hung up so that they are looked at, and beside him on a cushion the best piece he has. Once she has bet, the cup she took is turned up: the stone lay under it, or under the other; `gone`, while they are on their way (cups-scene.ts). */
function cups(r: Raster, puts: readonly [Put, Put], at: { readonly x: number; readonly z: number }, u: number, glow: Glows, took: number | null, how: How) {
  const [rug, by] = puts, won = took !== null && how === "well", lost = took !== null && how === "ill";
  crook(from(rug,-2,0,14),33,glow[0]);
  for (const a of [1,25.5]) rug(a,0,13,1.5,24,1.5,I.wood,"grain",-1);
  rug(-.5,24,12.75,29,1.5,2,I.oak,"grain",1);
  rug(2.5,5,13,23,19,1,I.wine,"weave",-2);
  for (const b of [6,21.5]) rug(2.5,b,12.75,23,1,.25,I.gold,"weave",-1);
  rug(0,0,-2,27,.5,14,I.hot,"weave");
  for (const c of [-2,11]) rug(0,.5,c,27,.25,1,I.gold,"weave");
  if (took === null || how !== "gone") {
    const { at, up, near, high, stone: { out, under } } = CUPS, [a, c] = won ? under[0] : lost ? under[1] : out;
    for (const [i, turned] of [won || lost,lost].entries()) cup(from(rug,at[i]!,high,near+(turned ? up : 0)),turned);
    pebble(from(rug,a,high,c));
  }
  if (won && took === 0) for (const [a,c] of [[1.5,-1],[3,1.5],[10.5,-1.5],[12,1.5],[9.5,.75]] as const) rug(a,.5,c,1.75,.5,1.75,I.gold,"glass",2);
  villager("tinker",true).place(r,at.x+Math.round(4*u),10,at.z+Math.round(5*u));
  const stand = from(by,18.5,0,-1);
  stand(1,0,1,10,6,8,I.bark,"grain",-1);
  stand(0,6,0,12,.75,10,I.oak,"end",1);
  stand(.5,6.75,.75,11,2,8.5,I.wine,"weave",2);
  for (const a of [.25,10.75]) stand(a,7.25,.5,1,1,1,I.gold,"steel",1);
  if (!(won && took === 1)) bestPiece(from(stand,1.5,8.75,1.5));
  crook(from(by,26,0,9),30,glow[1]);
  bowl(from(by,2.5,0,-4.5));
}

// ---- the lit forge ------------------------------------------------------------------------------------------------------

/** One bar of what was melted, still hot at its middle. */
function bar(put: Put, a: number, b: number, c: number) {
  put(a,b,c,6,1.5,2.5,I.brass,"steel",2);
  put(a+.75,b+1.5,c+.5,4.5,.25,1.5,I.amber,"glass",2);
}

/** The furnace: courses of stone round a mouth full of fire, a hood of copper over it, and the card that would go in on its sill. `fed`: it has gone in, and three bars lie before it. */
function furnace(put: Put, glow: Glow, fed: boolean) {
  const cold = glow === "out", high = glow === "up" || fed;
  for (let b=0;b<16;b+=4) for (let a=0;a<24;a+=4) {
    const mouth = a >= 4 && a < 20 && b >= 4;
    put(a,b,mouth ? 12 : 3,4,4,mouth ? 3 : 12,mouth ? I.soot : (a/4+b/4)%3 ? I.stone : I.slateLight,"rock",mouth ? -6 : -2-(a+b)/4%2);
  }
  put(-1,16,2,26,2,13,I.slate,"bed",1);
  put(1,18,3.5,22,4,11,I.copper,"bed",1);
  put(4,22,5,16,4,8.5,I.copper,"bed");
  put(8,26,7,8,18,5,I.stone,"rock",-3);
  put(7,40,6.5,10,1.5,6,I.slateLight,"bed",-2);
  // The coals, and what burns on them.
  put(4,4,4,16,1.5,8,cold ? I.coal : I.amber,"glass",cold ? 0 : -1);
  if (!cold) {
    for (const [a,c,w,h] of [[4.5,9,3,5],[7.5,9,3.5,8],[11,9,3,6.5],[14,9,3.5,8.5],[17,9,2.5,5]] as const) put(a,5.5,c,w,high ? Math.min(10,h*1.3) : h,.75,I.amber,"glass",1);
    for (const [a,w,h] of [[6,2,3],[10,2.5,4.5],[15,2,4]] as const) put(a,5.5,7,w,high ? h*1.4 : h,.75,I.flame,"glass",2);
  }
  put(1,3.5,.5,22,1.25,3,I.iron,"steel",1);
  if (fed) for (const [a,b,c] of [[3,0,-6],[11,0,-7],[7,1.5,-6.5]] as const) bar(put,a,b,c);
  else card(from(put,9,4.75,1.5),I.iron);
  // The tongs lean by it.
  put(25.5,0,1,1,13,1,I.iron,"steel");
  put(27,0,1.5,1,13,1,I.iron,"steel",-1);
  put(25.5,8,1,2.5,1.25,1.5,I.iron,"steel",2);
}

/** The melting pot on its three legs over a bed of coals, and the mould beside it. `poured`: gold stands in the pot, and a bar lies in the mould. */
function crucible(put: Put, glow: Glow, poured: boolean) {
  const cold = glow === "out";
  for (const [a,c] of [[2,0],[7,-1.5],[13,-1],[18,1],[4,8],[11,9],[17,8]] as const) stone(put,a,0,c,4.5,2.5,4,I.stone,-1-a%2);
  put(5,.25,2,13,1.5,6,cold ? I.coal : I.amber,"glass",cold ? 0 : glow === "up" ? 1 : -1);
  if (!cold) for (const [a,c,h] of [[6,3,2.5],[9.5,2,3.5],[13,3,3],[16,4,2]] as const) put(a,1.75,c,1.75,glow === "up" ? h*1.3 : h,1,I.flame,"glass",1);
  for (const [a,c] of [[3.5,1],[18.5,1],[11,9]] as const) put(a,1,c,1.5,8,1.5,I.iron,"steel",-1);
  put(3,8.5,.5,18,1,10,I.iron,"steel");
  put(6,7,2,12,2,7,I.slateDeep,"steel",-2);
  put(5,9,1,14,6,9,I.slateDeep,"steel");
  put(4,15,.5,16,1.5,10,I.slateDeep,"steel",2);
  put(5.5,16.5,1.5,13,.25,8,poured ? I.gold : I.soot,poured ? "glass" : "rock",poured ? 2 : -6);
  if (poured) for (const [a,c] of [[7,3],[12,5.5],[15.5,2.5]] as const) put(a,16.75,c,2,.25,1.5,I.flame,"glass",2);
  // The mould, on a block of its own.
  put(22,0,-3,9,4,8,I.oak,"end",-1);
  put(21.5,4,-3.5,10,2,9,I.iron,"steel",1);
  put(23,6,-2.5,7,.25,3,I.soot,"rock",-6);
  put(23,6,1.5,7,.25,3,I.soot,"rock",-6);
  if (poured) bar(put,23.5,6,-2.25);
}

/** The forge somebody left lit: the furnace for a card, the pot for gold. */
function melt(puts: readonly [Put, Put], lives: LivesAt, glow: Glows, took: number | null) {
  furnace(puts[0],glow[0],took === 0);
  crucible(from(puts[1],2,0,SET_BACK),glow[1],took === 1);
  crook(from(puts[1],-1,0,12+SET_BACK),27,glow[1]);
  lives(0,"fire",4,5,4,16,11,8);
  lives(0,"smoke",9,42,7.5,6,1.5,3);
  lives(1,"fire",7,1.5,2+SET_BACK,13,5,3);
}

// ---- the old camp ------------------------------------------------------------------------------------------------------

/** The sheet somebody left up, open to the front, and the bedroll under it. `slept`: she has had it, and `ill`: something came through the sheet for her. */
function leanTo(put: Put, glow: Glow, slept: boolean, ill: boolean) {
  const torn = (a: number, c: number): boolean => ill && [8,13,18].some((x) => c < 13 && Math.abs(a+.75-x-(c-6)*.5) < 1.5);
  for (const a of [0,26]) {
    put(a,0,1,1.75,27,1.75,I.wood,"grain",a === 0 ? 1 : 0);
    put(a,0,14,1.5,10,1.5,I.wood,"grain",-3);
  }
  for (let c=1;c<15;c++) for (let a=0;a<28;a+=1.5) if (!torn(a,c)) put(a,25-c*1.15,c,1.5,1.5,1.5,I.pack,"weave",(noise(Math.floor(a/6),2)%2)-Math.floor(c/4));
  // Its hem hangs a little over the bar.
  put(-1.5,26,.5,31,1.5,1.75,I.oak,"grain",1);
  for (const [a,h] of [[0,2.5],[5,3.5],[10,2.5],[15,3],[20,4],[24.5,2.5]] as const) put(a,26-h,.25,4.75,h,.5,I.pack,"weave",1);
  // The bedroll.
  put(1,0,-6,26,1.5,12,I.pack,"weave",-1);
  put(1.5,1.5,-5,6,2,10,I.furPale,"hide",1);
  if (slept) {
    if (!ill) put(3,3.5,-2.5,3.5,.25,5,I.furPale,"hide",-2);
    put(ill ? 19 : 17,1.5,ill ? -9 : -6.5,9,3,13,I.scarf,"weave");
    put(ill ? 20.5 : 18.5,4.5,ill ? -7 : -5,6,1.5,9,I.scarf,"weave",1);
    if (ill) for (const [a,c] of [[9,-4],[12,-8],[15,-3],[11,1]] as const) put(a,1.5,c,1.75,.5,1.5,I.furPale,"hide",1);
  } else {
    put(8,1.5,-6.5,19.5,2.25,13,I.scarf,"weave");
    put(8,3.75,-6.5,3,.5,13,I.paper,"weave",1);
    for (const [a,c] of [[14,-3],[19,1.5],[23,-4]] as const) put(a,3.75,c,2.5,.25,2.5,I.gold,"weave");
  }
  // Her lamp, on the bar.
  put(21,23,-1,.75,3.5,.75,I.iron,"steel");
  put(19.5,22,-2.25,4,1,4,I.brass,"steel");
  put(20,18,-1.75,3,4,3,glow === "out" ? I.slate : I.lamp,"glass",glow === "up" ? 3 : 0);
  put(19.5,17,-2.25,4,1,4,I.brass,"steel");
}

/** The pan on its hook, one for washing gold (2026-12-24, as asked: nothing here is of a kitchen): its face is to the page, a rim, the ridges down to its bottom, the gold that stayed in it, and the loop it hangs by. */
export function pan(put: Put) {
  const across = (r: number, b: number): number => Math.round(Math.sqrt(Math.max(0,r*r-(b+.5)**2))*2)/2;
  for (let b=-7;b<7;b++) {
    for (const [i, [r, ink, light]] of ([[7.25,I.slateLight,1],[6,I.iron,-3],[5,I.slateLight,-1],[4,I.iron,-4],[3,I.slate,-2]] as const).entries()) {
      const half = across(r,b);
      if (half > 0) put(13-half,10+b,2-i*.25,2*half,1,i ? .25 : 1.25,ink,"steel",light-(b < -3 ? 1 : 0));
    }
  }
  for (const [a,b] of [[10.5,6.5],[12,5.5],[13.5,6],[15,7],[12.5,7.5],[14,4.5]] as const) put(a,b,.75,1.25,1,.25,I.gold,"glass",2);
  put(12.75,16.5,2.5,.5,6.5,.5,I.bark,"weave");
}

/** The camp's rack stands so far left of its spot. */
const RACK_AT = -1;
/** Where she takes things at the camp, on a page `w` by `h`: the top of the pan's loop on its hook, the middle of the bedroll, and her feet before the spot `i` as she stands at `x`. */
export function campSpots(w: number, h: number, rooms: Rooms) {
  const { unit: u, seen, floor } = seenOn("camp",w,h,rooms);
  return { unit: u, hook: seen(1,13+RACK_AT,23,2+SET_BACK), bed: seen(0,14,4,SET_BACK-1), floor: (i: number, x: number) => floor(i,x,i === 0 ? SET_BACK-8 : SET_BACK-3) };
}

/** The sand somebody washed for gold, the pan hung up over it, and the lamp with no light in it. `gone`: she carries the pan. */
function washing(put: Put, gone: boolean) {
  for (let c=6;c>-9;c-=1.5) for (let a=0;a<24;a+=1.5) {
    const n = noise(Math.round(a*2),Math.round(c*2),6), high = 1-((a-11)/11)**2-(c/7.5)**2;
    if (high > 0) put(a,0,c,1.75,.25+2.5*high+n%3*.25,1.75,n%4 ? I.ash : I.wood,"rock",n%3-1);
  }
  for (const [a,c,h] of [[-1,-4,1.75],[0,-8,1.25],[22,-5,2],[20.5,-9,1.25]] as const) stone(put,a,0,c,2.5,h,2.5,I.slateLight,-1);
  for (const [a,b,c] of [[5,1.75,-4],[9.5,2,-5],[14.5,2,-4.5],[18,1.5,-3]] as const) put(a,b,c,1,1,1,I.gold,"glass",1);
  // Two forked sticks, and the bar across them.
  for (const a of [-1,26]) {
    put(a,0,3,1.75,26,1.75,I.wood,"grain",a < 0 ? 1 : 0);
    put(a-1.25,24,3,1.25,4,1.75,I.wood,"grain",1);
    put(a+1.75,24,3,1.25,4,1.75,I.wood,"grain");
  }
  put(-3,26,3.25,33,1.5,1.5,I.oak,"grain",1);
  put(12.5,23,2.5,1,4.5,1,I.iron,"steel",1);
  put(12.5,22.5,1.5,1,1,1.75,I.iron,"steel",2);
  if (!gone) pan(put);
  put(28,0,-6,5,1.5,5,I.brass,"steel",-1);
  put(28.5,1.5,-5.5,4,5,4,I.wine,"glass",-3);
  put(28,6.5,-6,5,1.25,5,I.brass,"steel",-1);
  put(30,7.75,-4,1,1.5,1,I.brass,"steel");
}

// ---- the road ------------------------------------------------------------------------------------------------------------

/** The road on: from before the page to the back of the picture, which is `deep` off. */
function road(put: Put, deep: number, place: Place) {
  const [ink, light] = place === "fell" ? [I.oak,-1] as const : [I.stone,-4] as const;
  for (let c=-40;c<deep;c+=4) for (let a=0;a<4;a++) {
    const seed = noise(a,c,4);
    put(9+4*a+(c+40)%8/8,0,c,4,.4,4,ink,"rock",light-seed%2-(c > deep*.7 ? 1 : 0));
  }
  for (let c=-38;c<deep;c+=5) for (const a of [7,25.5]) {
    const seed = noise(a,c,8);
    if (seed%4) stone(put,a+seed%2,0,c+seed%3,2.5,1.5+seed%2,2.5,I.stone,-2);
  }
}

/** What stands beside it: a lamp, and a board that points along it. */
function signpost(put: Put, glow: Glow) {
  crook(from(put,2,0,4),31,glow);
  put(-1,17,3,9,4,.75,I.wood,"grain",1);
  put(8,17.5,3,1.5,3,.75,I.wood,"grain",1);
  put(9.5,18.25,3,1.25,1.5,.75,I.wood,"grain",1);
}

/** The same by itself, for a stop whose ground is not one of these (dig.tsx): its room in units, where its lamp hangs in it, and it `u` cells to a unit. */
export const SIGNPOST = { w: 14, h: 35, lamp: { x: 9, y: 27 } } as const;
export const signpostAlone = cached(4,(key) => {
  const u = Number(key), r = new Raster(Math.ceil(SIGNPOST.w*u),Math.ceil(SIGNPOST.h*u));
  signpost((a,b,c,w,h,d,ink,grain = "grain",light = 0) => r.box(a*u,b*u,c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(Math.round(a+b+c))),"lit");
  return r.contact();
});

/** `took`: the choice already taken, by its spot, and `how` it went. */
export function wayside(stop: Stop, place: Place, w: number, h: number, rooms: Rooms, glow: Glows = ["lit","lit","lit"], took: number | null = null, how: How = "well"): Raster {
  const u = unit(h,rooms), at = stands(stop,w,h,rooms), deep = Math.max(11,Math.ceil((rooms.foot+18*u)/6));
  const lights: NonNullable<Lamps["also"]> = at.flatMap(({ x, z }, i) => glow[i] === "out" ? [] : [[x+(i === 2 ? 7 : 5)*u,20*u,z+(i === 2 ? 0 : 6)*u,(glow[i] === "up" ? 32 : 22)*u] as const]);
  const r = place === "fell" ? land(w,h) : room(place,w,h,false,{ burning: 0, none: true, also: lights },deep);
  const foot = groundAt(r,rooms.left+rooms.pitch*.86-46,rooms.foot+4,1);
  if (place === "fell") {
    night(r,() => true,Math.round(w*.92));
    heights(r,false);
    for (const l of lights) r.lamp(...l);
    // Nothing grows before what stands there, on the road, nor in the print.
    yard(r,deep,undefined,(x,z) => at.some((s, i) => x > s.x-12*u && x < s.x+(LONG+4)*u && (i === 2 || (z > s.z-14*u && z < s.z+20*u))) || (stop === "cottage" && x > foot.x-12 && x < foot.x+94 && z > foot.z-12 && z < foot.z+64));
    for (const [i, f] of [.02,.12,.34,.64,.98].entries()) {
      const { x, z } = groundAt(r,w*f,6*deep-4-3*(i%2),2);
      fir(r,x,0,z,i%3 ? 2 : 1.5,i,-4);
    }
  } else r.layer();
  const on = (to: Raster, only: (i: number) => boolean) => at.map(({ x, z }, i): Put => {
    if (!only(i)) return () => {};
    const lit = glow[i] === "out" ? -4 : glow[i] === "up" ? 2 : 0;
    return (a,b,c,wide,high,deep,ink,grain = "grain",light = 0) => {
      const box = [x+a*u,b*u,z+c*u,wide*u,high*u,deep*u] as const;
      to.box(...box,ink,grain,light+lit,Math.abs(Math.round(a+b+c)));
      if (ink === I.lamp) to.lives("lamp",...box);
    };
  }) as [Put, Put, Put];
  const things = (to: Raster, only: (i: number) => boolean) => {
    const [first, second, last] = on(to,only), puts = [first,second] as const;
    const lives: LivesAt = (i,what,a,b,c,wide,high,far) => { if (glow[i] !== "out") to.lives(what,at[i]!.x+a*u,b*u,at[i]!.z+c*u,wide*u,high*u,far*u); };
    signpost(last,glow[2]);
    if (stop === "cottage") cottage(puts,glow,took,how);
    else if (stop === "tinker") tinker(to,puts,at[1]!,u,glow,took);
    else if (stop === "cups") cups(to,puts,at[1]!,u,glow,took,how);
    else if (stop === "melt") melt(puts,lives,glow,took);
    else if (stop === "camp") {
      leanTo(from(first,0,0,SET_BACK),glow[0],took === 0,how === "ill");
      washing(from(second,RACK_AT,0,SET_BACK),took === 1);
    } else bench(puts,glow,took);
  };
  road(on(r,() => true)[2],(12*(deep+1)-at[2]!.z+at[2]!.x/2)/u,place);
  if (stop === "cottage") print(r,foot.x,foot.z);
  things(r,() => true);
  r.contact();
  const answers = (i: number): boolean => glow[i] === "up";
  if (!glow.some((_, i) => answers(i))) return r;
  // Pointed at, each catches the light on its edge, one block wide, as a foe does (paint.ts `rimOf`; as asked, 2026-12-24: "with the same lit edge as every other press in this game").
  const alone = land(w,h);
  things(alone,answers);
  rimOf(alone,LIGHT[place]).pixels.forEach((ink, i) => { if (ink) r.pixels[i] = ink; });
  return r;
}
