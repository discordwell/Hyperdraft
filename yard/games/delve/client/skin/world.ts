import { GROUND, INK as I } from "../skin.tsx";
import type { Place } from "../shape.tsx";
import { gate, groundAt, heights, lampPost, land, pillar, room, type Lamps } from "./land.ts";
import { noise, type Grain, type Raster } from "./voxels.ts";

// Both halls turn the same way as the court. The copy sits against
// quieter dressed stone. A wide landing runs out towards the viewer.
function vault(r: Raster, threshold: number, title: boolean) {
  r.fill(0,0,r.w,r.h,I.slateDeep);
  const span = Math.ceil(r.w/24)+5;
  for (let i=-span;i<=span;i++) {
    const x = i*12, back = Math.floor(i/2)+threshold;
    const focus = x+back*7.5 > 0;
    for (let k=0;k<=Math.ceil(r.h/12);k++) {
      const seed = noise(i,k,6);
      const ink = title && focus ? I.granite : I.slateDeep;
      r.box(x,k*12,back*12,12,12,12,ink,"bed",-(seed%2)-3,seed);
    }
    for (let j=back-1;j>=Math.floor(i/2)-2;j--) {
      const n = noise(i,j,3);
      const light = title ? (focus ? -2 : -8) : -5;
      r.box(x,-12,j*12,12,12,12, title && !focus ? I.slateDeep : j===back-1 ? I.granite : I.slate,"rock",light-n%2,n);
    }
  }
}

// Fractions of the title viewport. Keep the tool inside the two posts
// even at the narrowest design width (1024 by 768).
export const titleHero = { x: .73, y: .846, height: .47 };

export function entrance(w: number, h: number) {
  const r=land(w,h);
  const c = Math.round(w*titleHero.x);
  const marks = [Math.round(w*.49),Math.round(w*.949)].map(a=>groundAt(r,a,17,1));
  for (const {x,z} of marks) r.lamp(x,24,z,43);
  vault(r,16,true);
  const {x,z}=groundAt(r,c,74,1);
  gate(r,x,0,z,2);
  for (const a of [-68,56]) pillar(r,x+a,-16,z-5,112);
  for (const {x,z} of marks) lampPost(r,x,0,z,2);
  return r.contact();
}

// The yard before the house: turf, darker to its far edge, `depth` rows back.
function yard(r: Raster, depth: number) {
  const n = Math.ceil(r.w/24)+4;
  for (let i=-n;i<=n;i++) for (let k=-4;k<=depth;k++) {
    const j=k+Math.floor(i/2), seed=noise(i,j,7);
    r.box(i*12,-12,j*12,12,12,12,seed%5===0 ? I.hill : GROUND.fell.top,"rock",-4-seed%3-(k===depth?2:0),seed);
  }
}

// The house's front at its door, its corner at (x, z): coursed stone running
// off to the left, a plank door between granite jambs on a step, a lamp over
// it, a lit window further left, and the copper eave and roof.
function houseFront(r: Raster, x: number, z: number, u: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Grain = "grain", light = 0) =>
    r.box(x+a*u,b*u,z+c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(a+b));
  for (let a=-48;a<0;a+=4) for (let b=0;b<24;b+=4) put(a,b,0,4,4,6,I.stone,"rock",-5-Math.abs(a+b)/4%2);
  for (const a of [-10,-3]) put(a,0,-1,1,16,1,I.granite,"rock",-2);
  put(-11,16,-1.5,10,2,1.5,I.granite,"bed",-2);
  for (let a=-9;a<-3;a+=2) put(a,0,-.5,2,16,.5,I.wine,"grain",-2-Math.abs(a)%2);
  put(-5,7,-1,1,1,.5,I.brass,"steel");
  put(-11,0,-4,10,1,4,I.slate,"bed",-3);
  put(-7,19,-1.5,2,1,1.5,I.iron,"steel");
  put(-7.5,18,-3,3,1,3,I.brass,"steel");
  put(-7,19,-2.5,2,3,2,I.lamp,"glass");
  put(-22,8,-.5,4,6,.5,I.lamp,"glass",-1);
  put(-20.5,8,-1,1,6,.5,I.oak,"grain",-2);
  put(-23,7,-1.5,6,1,1.5,I.wood,"grain",-3);
  for (let j=0;j<5;j++) put(-50,24+2*j,-4+3*j,52,2,10-j,I.copper,"bed",-3+j%2);
}

// The sky over the house at night: a star in each column that `clear` leaves in
// sight, and the moon at `moon`.
function night(r: Raster, clear: (x: number) => boolean, moon: number | null) {
  r.fill(0,0,r.w,r.h,GROUND.fell.sky);
  for (let i=0;i<r.w;i++) {
    const x=noise(i,9)%r.w;
    if (clear(x)) r.fill(x,r.h-1-noise(i,4)%Math.ceil(r.h/2),1,1,i%5 ? I.mist : I.moon);
  }
  if (moon !== null) for (let j=-5;j<=5;j++) for (let k=-5;k<=5;k++)
    if (j*j+k*k < 26 && (j-2)**2+(k-2)**2 > 18) r.fill(moon+j,r.h-14+k,1,1,I.moon);
}

// ADDENDUM-13 item 3 (2026-12-20): Tansy at the door, at night. The house's
// door stands in the `side` texels at the left, and so do the stars and the
// moon there and in those at the right. Between them there is only the sky, the
// bluffs and the yard. A side too narrow for the door goes without it. Her
// handcart stood at the right until 2026-12-22: the pack stands over that side,
// and a player took the wheels under it for somebody's boots.
export function doorstep(w: number, h: number, side: number) {
  const r=land(w,h);
  night(r,x => x < side || x >= w-side,side >= 12 ? Math.round(w-side/2) : null);
  heights(r,false);
  const door = side >= 18 ? groundAt(r,side+3,62,1) : null;
  if (door) r.lamp(door.x-12,40,door.z-4,30);
  yard(r,10);
  if (door) houseFront(r,door.x,door.z,2);
  return r.contact();
}

// 2026-12-22, the coordinator: "Give her page the place of the act you are in: her lamp and her sheep on the Stair, and in
// the Old Country." A player met her in Act 2 and stood in Act 1's meadow. She is at the house's door in Act 1 alone. Further
// down she has set her lamp on the floor of the act's own hall, her sheep by it: in front, under her wares, where the page
// leaves the floor in sight, and short of the pack.
export function herPlace(place: Place, w: number, h: number, side: number) {
  if (place === "fell") return doorstep(w,h,side);
  const lamp = { u: Math.round(w*.4), v: 9 };
  const r = room(place,w,h,false,{ burning: 0, none: true, hers: lamp });
  const post = groundAt(r,lamp.u,lamp.v,1), sheep = groundAt(r,Math.round(w*.31),6,1);
  r.layer();
  lampPost(r,post.x,0,post.z);
  ewe(r,sheep.x,sheep.z);
  return r.contact();
}

// A sheep, its feet about (x, z), looking to the right.
function ewe(r: Raster, x: number, z: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Grain = "hide", light = 0) =>
    r.box(x+a,b,z+c,w,h,d,ink,grain,light,Math.abs(a+b+c));
  for (const a of [-6,2]) for (const c of [0,5]) put(a,0,c,2,4,2,I.furDeep);
  put(-8,4,-1,13,7,9,I.beard,"rock");
  put(-7,11,0,11,2,7,I.beard,"rock",1);
  put(5,7,0,5,6,6,I.oak,"hide",1);
  put(4,12,-1,4,3,8,I.beard,"rock",1);
  for (const c of [-2,6]) put(6,10,c,2,2,2,I.oak);
  put(7,10,-.5,2,2,.5,I.eye);
  put(8,10,-1,1,2,.5,I.key);
}

// Keld's forge, its corner at (x, z): a stone hearth with the fire in its
// mouth and embers on top under a copper hood, and her anvil on its block.
function hearth(r: Raster, x: number, z: number, u: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Grain = "grain", light = 0) =>
    r.box(x+a*u,b*u,z+c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(a+b+c));
  for (let a=0;a<12;a+=4) for (let b=0;b<8;b+=4) put(a,b,1,4,4,7,I.stone,"rock",-3-(a+b)/4%2);
  put(3,0,.5,6,5,.5,I.amber,"glass");
  put(4.5,0,0,3,3,.5,I.flame,"glass",2);
  put(1,8,2,10,1,5,I.amber,"glass",1);
  for (const a of [0,10.5]) put(a,8,6,1.5,7,1.5,I.iron,"steel",-4);
  put(-.5,15,1,13,2,7,I.copper,"bed",-2);
  put(1.5,17,2.5,9,3,4.5,I.copper,"bed",-3);
  put(4,20,4,4,8,3,I.stone,"rock",-4);
  put(-9,0,-1,5,4,4,I.oak,"grain",-2);
  put(-10,4,-1,8,2,4,I.iron,"steel",-1);
  put(-11.5,4.5,0,1.5,1,2,I.iron,"steel",-2);
}

// 2026-12-22: the house at night, for the bunk's page: its door and lit window
// in the `left` texels the page leaves free, and Keld's forge burning in the
// yard, whole, just left of the `right` texels the page's own forge takes and
// low enough that her anvil shows under the page's choices. On a page too
// narrow for the house the window still stands whole at the edge.
//
// 2026-12-23, the coordinator: "give the rest the act's own ground and light too (the house itself may stay the same
// house)". In Acts 2 and 3 a rest stood in Act 1's green meadow, as if the run were back at its start.
const HOUSE_W = 48, HEARTH_W = 35, YARD_DEEP = 10;
export function homeyard(place: Place, w: number, h: number, left: number, right: number) {
  const door = groundAt({ w },Math.max(left+3,HOUSE_W),62,1);
  const fire = groundAt({ w },w-right-HEARTH_W,31,1);
  const lights: NonNullable<Lamps["also"]> = [[door.x-12,40,door.z-4,30],[fire.x+12,10,fire.z-2,34]];
  const r = place === "fell" ? land(w,h) : room(place,w,h,false,{ burning: 0, none: true, also: lights },YARD_DEEP);
  if (place === "fell") {
    night(r,() => true,Math.round((w-right)*.62));
    heights(r,false);
    for (const at of lights) r.lamp(...at);
    yard(r,YARD_DEEP);
  } else r.layer();
  houseFront(r,door.x,door.z,2);
  hearth(r,fire.x,fire.z,2);
  return r.contact();
}

export function chamber(w: number, h: number) {
  const r=land(w,h);
  const lamps=[9,w-9].map(u=>groundAt(r,u,50,1));
  for (const {x,z} of lamps) r.lamp(x,23,z,48);
  vault(r,10,false);
  for (const {x,z} of lamps) {
    pillar(r,x-13,0,z+7,h);
    r.box(x-7,0,z-6,13,10,13,I.stone,"rock",-1);
    lampPost(r,x,10,z,1);
  }
  return r.contact();
}
