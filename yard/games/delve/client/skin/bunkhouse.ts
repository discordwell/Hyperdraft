// The bunk, painted whole (2026-12-23): a shelter on the way, its front open to the act's own ground under the act's own sky
// or roof, and in it, side by side, a bed under its lamp, a forge still hot with a card on its anvil, and a fire with cards
// in it. Each room stands over the words of the choice it is. Nobody is in it, and it is no house of anybody's: the one
// cottage is torn down (content/events.ts). In texels, as world.ts.

import { INK as I } from "../skin.tsx";
import type { Place } from "../shape.tsx";
import { groundAt, heights, land, room, type Lamps } from "./land.ts";
import type { Grain, Kind, Raster } from "./voxels.ts";
import { morning, night, yard } from "./world.ts";

/** Where the shelter stands in a page: the left edge of its first room, from one room's to the next's, and how high its front stands. */
export type Rooms = { readonly left: number; readonly pitch: number; readonly foot: number };

/** A room's lamp, coals or fire: out, where it can't be used tonight; lit; or burning up, under the pointer. */
export type Glow = "out" | "lit" | "up";

type Put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain?: Grain, light?: number) => void;

/** The step the shelter stands on, in texels. */
const STEP = 3;

/** `put`, moved by so much. */
const from = (put: Put, x: number, y = 0, z = 0): Put => (a,b,c,...of) => put(a+x,b+y,c+z,...of);

/** A card on its edge, its foot at the origin: its frame in `metal`, and its picture of a sky over grass. `lean`: how far each row up goes over to the right. */
export function card(put: Put, metal: string, lean = 0) {
  for (let b=0;b<8;b++) {
    const row = from(put,Math.round(2*b*lean)/2,b);
    row(0,0,0,6,1,.5,metal,"steel",1);
    if (b > 0 && b < 7) row(.5,0,-.25,5,1,.25,I.paper,"weave",1);
    if (b > 2 && b < 7) row(1,0,-.5,4,b === 6 ? .5 : 1,.25,b === 3 ? I.turf : I.azure,"weave");
  }
}

function bed(put: Put, long: number) {
  put(0,0,1,2,12,10,I.oak,"grain",1);
  put(long-2,0,1,2,7,10,I.oak,"grain",1);
  put(2,3,1,long-4,2,10,I.wood,"grain",-1);
  put(2,5,1,long-4,2,10,I.paperDim,"weave");
  put(2.5,7,2.5,5,2,7,I.paper,"weave",1);
  put(8,4,.5,long-10,4,11,I.scarf,"weave");
  put(8,8,.5,2,.5,11,I.paper,"weave",1);
  for (const [a,c] of [[12,2.5],[16,6.5]] as const) if (a+2 < long-2) put(a,8,c,3,.5,3,I.gold,"weave");
}

/** Wren in the bed: her head on its pillow, the quilt over her, `up` as she breathes in. */
function sleeper(put: Put, long: number, up: boolean) {
  const breath = up ? .5 : 0;
  put(3,8.5,4,4,3.5,4.5,I.hair,"hide");
  put(4,8.5,3.5,3,2.5,.5,I.skin,"hide",1);
  put(4.5,9.5,3.25,1,.5,.25,I.key,"hide");
  put(6,9.5,3.25,.75,.5,.25,I.key,"hide");
  put(7,8,2.5,3,2.5+breath,7,I.paper,"weave",1);
  put(9,8,2,long-13,2.5+breath,8,I.scarf,"weave");
  put(long-5,8,3,2,3,6,I.scarf,"weave",1);
  put(12,10.5+breath,4,3,.5,3,I.gold,"weave");
}

/** The lamp on its bracket, `reach` out from the wall. */
function lantern(put: Put, reach: number, glow: Glow) {
  put(1,6,1,1,1,reach,I.iron,"steel");
  put(0,4.5,0,3,1,3,I.brass,"steel");
  put(.25,1,.25,2.5,3.5,2.5,glow === "out" ? I.slate : I.lamp,"glass",glow === "up" ? 3 : 0);
  put(0,0,0,3,1,3,I.brass,"steel");
}

/** The forge, `wide` across: a raised bed of coals in stone, its fire in its mouth, under a copper hood. */
function hearth(put: Put, wide: number, glow: Glow) {
  const cold = glow === "out", up = glow === "up", hot = cold ? I.coal : I.amber, white = cold ? I.slateDeep : I.flame;
  for (let a=0;a<wide;a+=4) for (let b=0;b<8;b+=4) put(a,b,0,Math.min(4,wide-a),4,8,I.stone,"rock",-2-(a+b)/4%2);
  put(wide/2-3,0,-.5,6,5,.5,hot,"glass");
  put(wide/2-(up ? 2 : 1.5),0,-1,up ? 4 : 3,up ? 4 : 3,.5,white,"glass",cold ? 0 : 2);
  put(1,8,1,wide-2,1,6,hot,"glass",up ? 2 : 1);
  for (const [a,c] of [[2,2],[wide/2,3],[wide-3.5,1.5]] as const) put(a,9,c,up ? 2 : 1.5,up ? 2.5 : 1,1.5,white,"glass",cold ? 0 : 1);
  for (const a of [0,wide-1.5]) put(a,8,5,1.5,6,1.5,I.iron,"steel",-3);
  put(0,14,1,wide,2,7,I.copper,"bed",1);
  put(2,16,2.5,wide-4,3,5,I.copper,"bed");
}

/** The anvil on its block: the card to raise stands on it in the next metal, the hammer lies before it. */
function anvil(put: Put) {
  put(1.5,0,.5,6,4,5,I.oak,"grain",-1);
  put(2.5,4,1.5,4,1.5,3,I.slateDeep,"steel");
  put(0,5.5,.5,9,2.5,5,I.iron,"steel");
  put(-2,6,1.5,2,1.5,3,I.iron,"steel");
  card(from(put,1.5,8,4),I.bluesilver);
  put(0,8,.75,2.5,2.5,3,I.slateDeep,"steel",2);
  put(2.5,8.75,1.75,7,1,1,I.wood,"grain",1);
}

/** The fire: logs burning before the chimney's breast, and the copies of a card standing in the flames, their feet gone black. */
function fire(put: Put, glow: Glow) {
  const flames = (at: readonly (readonly [a: number, w: number, h: number, ink?: string])[], c: number, b: number, ink: string, light: number) => {
    if (glow !== "out") for (const [a,w,h,own] of at) put(a,b,c,w,glow === "up" ? h*1.3 : h,.5,own ?? ink,"glass",light);
  };
  for (let b=0;b<20;b+=4) for (const [a,w] of [[1,4],[5,5],[10,5],[15,4]] as const) put(a,b,5,w,4,4,I.stone,"rock",-3-(a+b)%2);
  put(3,0,4.5,14,14,.5,I.coal,"rock",-2);
  for (const a of [0,17]) for (let b=0;b<12;b+=4) put(a,b,2,3,4,3,I.stone,"rock",-1-b/4%2);
  put(-1,12,2.5,22,1.5,3,I.oak,"grain",1);
  put(-1,-.5,-4,22,.75,9,I.slate,"bed",-1);
  flames([[3.5,3,5],[6,3,8.5],[9.5,3.5,10.5],[12.5,3.5,7]],3.5,1,I.amber,0);
  flames([[5,2,4],[7.5,2,6.5],[10.5,1.5,8.5],[13.5,1.5,5]],3,1,I.flame,1);
  for (const [a,c,lean] of [[4.5,2.25,-.25],[10,1.5,.25]] as const) {
    card(from(put,a,1.5,c),I.slateLight,lean);
    if (glow === "out") continue;
    put(a,1.5,c-.75,6,2.5,.25,I.coal,"rock");
    put(a+(lean < 0 ? 4 : 0),4,c-.75,2,1.5,.25,I.coal,"rock");
  }
  for (const a of [3.5,10]) put(a,0,-1,6.5,2,3,I.bark,"grain",1);
  flames([[3.5,1.5,5],[5,1.5,3,I.flame],[6.5,1.5,2],[8.5,1.5,5.5],[10,1,3.5,I.flame],[11,1.5,2],[13,1.5,3.5,I.flame],[14.5,1.5,6]],-.5,2,I.amber,1);
}

/** A chimney from `y` up through the roof. */
function chimney(put: Put, y: number, wide: number, high: number) {
  put(0,y,0,wide,high,4,I.stone,"rock",-3);
  put(-1,y+high,-1,wide+2,1.5,6,I.slateLight,"bed",-3);
}

/** The shelter's measures where its rooms stand `pitch` texels apart: the texels to a unit, more where a room is as wide as a phone's page makes it, its walls' height, and how long and deep a room is. */
function measures(pitch: number) {
  const u = pitch >= 90 ? 2.25 : 2;
  return { u, tall: 24*u, long: Math.round(pitch*16/21), deep: Math.round(pitch*8/21) };
}

/** How far the roof goes out past the first room's left edge, and past where a fourth room would start, in rooms. */
export const EAVES = { left: .07, right: .2 } as const;

/** From the front's foot to the top of the roofs, in texels. */
export function roofsAt(pitch: number): number {
  const { tall, long, deep } = measures(pitch);
  return Math.ceil(STEP+tall+12+(deep+10)/2+long/4);
}

/** Where the three rooms stand on the ground: each starts where the one before it ends, a step back, so all are at one height on the page. */
const stands = (w: number, { left, pitch, foot }: Rooms) => [0,1,2].map((i) => groundAt({ w },left+i*pitch+3,foot+Math.round(measures(pitch).long/4)-STEP,1));

/** The point `a` along room `i`, `b` up from its floor and `c` into it, in the room's own units, on a page `w` by `h`: texels from its left and from its top. */
function onPage(w: number, h: number, rooms: Rooms, i: number, [a, b, c]: readonly [number, number, number]): { readonly x: number; readonly y: number } {
  const { u } = measures(rooms.pitch), { x, z } = stands(w,rooms)[i]!, [at, up, deep] = [x+a*u, STEP+b*u, z+c*u];
  return { x: Math.floor(w/2)+at+deep*5/8, y: h-(up-at/4+deep/2) };
}

/** What a night is spent at, on a page `w` by `h`: the ground before the bed and the bed itself, the top of the anvil, the middle of the fire and the ground before it. */
export function nightSpots(w: number, h: number, rooms: Rooms) {
  const { u, long } = measures(rooms.pitch), has = long/u;
  return {
    before: onPage(w,h,rooms,0,[7,-1.5,-4]),
    bed: onPage(w,h,rooms,0,[10,8.5,5]),
    over: onPage(w,h,rooms,0,[8,15,5]),
    anvil: onPage(w,h,rooms,1,[Math.max(0,has-26)+4.5,8,3.5]),
    fire: onPage(w,h,rooms,2,[(has-20)/2+10,3,1]),
    by: onPage(w,h,rooms,2,[-2,-1.5,-4]),
  };
}

/** Wren asleep in the bunk's bed, as `bunkhouse` paints the room with its lamp `lit` or out, and nothing else on the page. */
export function asleep(w: number, h: number, rooms: Rooms, lit: boolean, up: boolean): Raster {
  const { u, long, deep } = measures(rooms.pitch), { x, z } = stands(w,rooms)[0]!, r = land(w,h);
  if (lit) r.lamp(x+12*u,14*u,z+deep-6,44);
  const put: Put = (a,b,c,wide,high,far,ink,grain = "grain",light = 0) => r.box(x+(a+.5)*u,STEP+b*u,z+(c+1)*u,wide*u,high*u,far*u,ink,grain,light+(lit ? 0 : -5),Math.abs(Math.round(a+b+c)));
  const has = Math.min(24,Math.floor(long/u)-1);
  bed(put,has);
  sleeper(put,has,up);
  return r.contact();
}

/** `day`: under the morning's sky, where the act has one. */
export function bunkhouse(place: Place, w: number, h: number, rooms: Rooms, glow: readonly [bed: Glow, forge: Glow, fire: Glow] = ["lit","lit","lit"], day = false): Raster {
  const { left, pitch } = rooms, { u, tall, long, deep } = measures(pitch), has = long/u;
  const stand = stands(w,rooms);
  const lights: NonNullable<Lamps["also"]> = stand.flatMap(({ x, z },i) => {
    const far = glow[i] === "up" ? 66 : 44;
    return glow[i] === "out" ? [] : [i === 0 ? [x+12*u,14*u,z+deep-6,far] as const : [x+long*(i === 1 ? .7 : .5),6*u,z-2,far] as const];
  });
  const r = place === "fell" ? land(w,h) : room(place,w,h,false,{ burning: 0, none: true, also: lights },10);
  if (place === "fell") {
    if (day) morning(r);
    else night(r,() => true,u > 2 ? null : Math.round(left+pitch/2));
    heights(r,day);
    for (const l of lights) r.lamp(...l);
    yard(r,10);
  } else r.layer();
  stand.forEach(({ x, z }, i) => {
    const lit = glow[i] === "out" ? -5 : glow[i] === "up" ? 2 : 0;
    const put: Put = (a,b,c,wide,high,deep,ink,grain = "grain",light = 0) => r.box(x+a*u,STEP+b*u,z+c*u,wide*u,high*u,deep*u,ink,grain,light+lit,Math.abs(Math.round(a+b+c)));
    for (let c=0;c<deep;c+=6) r.box(x-3,0,z+c,long+3,STEP,Math.min(6,deep-c),c%12 ? I.oak : I.wood,"grain",-1,c);
    for (let b=0;b<tall;b+=8) {
      const high = Math.min(8,tall-b);
      for (let a=-3;a<long;a+=8) r.box(x+a,STEP+b,z+deep,Math.min(8,long-a),high,6,I.stone,"rock",lit-5-((a+3)/8+b/8)%2,a+b+3);
      for (let c=0;c<deep;c+=8) r.box(x-6,STEP+b,z+c,3,high,Math.min(8,deep-c),I.stone,"rock",lit-3-(c/8+b/8)%2,b+c);
    }
    /** What lives of the room while its fire or its lamp is lit (alive.ts), in its own units. */
    const lives = (what: Kind, a: number, b: number, c: number, wide: number, high: number, far: number) => { if (glow[i] !== "out") r.lives(what,x+a*u,STEP+b*u,z+c*u,wide*u,high*u,far*u); };
    const stack = (a: number, y: number, wide: number) => {
      chimney(from(put,a,0,deep/u-3),y,wide,tall/u+9-y);
      lives("smoke",a,tall/u+9,deep/u-3,wide,1.5,4);
    };
    if (i === 0) {
      bed(from(put,.5,0,1),Math.min(24,Math.floor(has)-1));
      const hangs = u > 2 ? 10 : 12;
      lantern(from(put,11,hangs,deep/u-5),4,glow[0]);
      lives("lamp",11,hangs+1,deep/u-5,3,3.5,3);
    } else if (i === 1) {
      const wide = has >= 26 ? 12 : has >= 21 ? 10 : 8;
      hearth(from(put,has-wide-1,0,1.5),wide,glow[1]);
      lives("fire",has-wide-1,8,1.5,wide,4.5,7);
      stack(has-wide/2-3,19,4);
      anvil(from(put,Math.max(0,has-26),0,.5));
    } else {
      fire(from(put,(has-20)/2,0,2),glow[2]);
      lives("fire",(has-20)/2+3,1,1,14,15,5);
      stack((has-20)/2+5.5,20,9);
    }
    if (i === 2) r.box(x+long-4,STEP,z+deep-4,4,tall,4,I.oak,"grain",-1);
    for (let j=0;j<4;j++) r.box(x-6,STEP+tall+3*j,z-4+6*j,long+(i === 2 ? 12 : 6),3,deep+10-6*j,j%2 ? I.bark : I.oak,"grain",-4,j);
  });
  return r.contact();
}
