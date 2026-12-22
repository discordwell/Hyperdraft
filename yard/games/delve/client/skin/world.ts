import { GROUND, INK as I } from "../skin.tsx";
import { gate, groundAt, heights, lampPost, land, pillar } from "./land.ts";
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

// Tansy's handcart, its length running back from the viewer: a plank bed on
// two wheels with its shafts towards us, a canvas hood banded in her cloth's teal,
// a crate and a sack at its front, and a lantern on a pole.
function handcart(r: Raster, x: number, z: number, u: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Grain = "grain", light = 0) =>
    r.box(x+a*u,b*u,z+c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(a+b+c));
  for (const a of [-1,4]) {
    for (const [b,c,d] of [[0,2,2],[1,1,4],[2,1,4],[3,1,4],[4,2,2]] as const) put(a,b,c,1,1,d,b===2 ? I.oak : I.peat,b===2 ? "grain" : "steel",-1);
    put(a+.5,2,2.5,1,1,1,I.brass,"steel");
  }
  put(0,3,0,4,1,6,I.oak,"grain");
  for (const a of [.5,3]) put(a,3.25,-2,.5,.5,2,I.oak,"grain",-2);
  for (const [b,a,w] of [[6,-.5,5],[7,0,4],[8,1,2]] as const) put(a,b,2,w,1,4,I.mist,"weave",-2+b%2);
  put(-.5,5,2,5,1,4,I.mantleDeep,"weave",-1);
  for (const a of [0,3.5]) put(a,4,2,.5,2,.5,I.oak,"grain",-2);
  put(0,4,.5,2,2,1.5,I.wood,"grain",-2);
  put(2.5,4,.5,1.5,1.5,1.5,I.ash,"hide",-2);
  lampPost(r,x+4*u,4*u,z,1);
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
// door stands at the left and her handcart at the right, each in the `side`
// texels her shelves leave free, and so do the stars and the moon. Behind her
// wares there is only the sky, the bluffs and the yard. A side too narrow for
// its piece goes without it.
export function doorstep(w: number, h: number, side: number) {
  const r=land(w,h);
  night(r,x => x < side || x >= w-side,side >= 12 ? Math.round(w-side/2) : null);
  heights(r,false);
  const door = side >= 18 ? groundAt(r,side+3,62,1) : null;
  // Her cart is 3 texels a unit where the side is wide enough, else 2. It
  // reaches .75 of a unit left of its corner and 8.75 right: 9.5 in all.
  const u = side >= 29 ? 3 : 2;
  const cart = side >= 19 ? groundAt(r,Math.round(w-side/2-4*u),28,1) : null;
  if (door) r.lamp(door.x-12,40,door.z-4,30);
  if (cart) r.lamp(cart.x+4*u,4*u+12,cart.z,24);
  yard(r,10);
  if (door) houseFront(r,door.x,door.z,2);
  if (cart) handcart(r,cart.x,cart.z,u);
  return r.contact();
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
const HOUSE_W = 48, HEARTH_W = 35;
export function homeyard(w: number, h: number, left: number, right: number) {
  const r=land(w,h);
  night(r,() => true,Math.round((w-right)*.62));
  heights(r,false);
  const door = groundAt(r,Math.max(left+3,HOUSE_W),62,1);
  const fire = groundAt(r,w-right-HEARTH_W,31,1);
  r.lamp(door.x-12,40,door.z-4,30);
  r.lamp(fire.x+12,10,fire.z-2,34);
  yard(r,10);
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
