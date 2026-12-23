// The rooms of Act 1 that lie under the meadow (2026-12-23, as asked: "An Old Tunnel (props, rails, a lamp on a hook), The
// Stone Ring (a ring of standing stones in a round cave)"): the map has these stops under the grass, and the fights stood
// out on it, under the moon. Rock all round, roots through the roof, and no sky.

import { INK as I } from "../skin.tsx";
import { groundAt } from "./land.ts";
import type { Raster } from "./voxels.ts";
import { noise } from "./voxels.ts";

export type Under = "tunnel" | "ring";

/** The meadow's own rock, from what is lit to what is far. */
const ROCK = { near: "#506F68", far: "#345567", deep: "#24424F" } as const;

/** The back wall and the roof over it: `roof` is how far up (a share of the stage) the rock hangs down at a share of its width, `wall` how far up the nearer ledges reach. */
function cave(r: Raster, roof: (f: number) => number, wall: (f: number) => number) {
  r.fill(0,0,r.w,r.h,I.coal);
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,0,2), f=a/r.w, seed=noise(a,83), low=Math.round(r.h*wall(f))+seed%9, high=Math.round(r.h*roof(f))+seed%7;
    for (let y=0;y<r.h;y+=10) r.box(x,y,z+15,14,10,14,ROCK.deep,"rock",-2-seed%2,seed+y);
    for (let y=0;y<low;y+=10) r.box(x,y,z,13,Math.min(10,low-y),14,ROCK.far,"bed",-1-seed%2,seed+y);
    r.box(x,high,z,14,r.h-high+12,14,ROCK.near,"rock",-4-seed%2,seed);
    // Roots of what grows on the meadow, and earth between them.
    if (seed%3===0) {
      const long=5+noise(a,7)%9;
      r.box(x+4,high-long,z+2,2,long,2,I.oak,"grain",-2,seed);
      r.box(x+6,high-long-3,z+2,2,5,2,I.oak,"grain",-3,seed);
      r.box(x+9,high-4,z+1,2,4,2,I.bark,"grain",0,seed);
    }
    else if (seed%4===0) r.box(x+2,high-3,z,7,4,8,I.turf,"leaf",-4,seed);
  }
  r.layer();
}

/** A pair of props and the beam across them, its left foot at `x`; `lean`: the right one has slipped by so much. */
function props(r: Raster, x: number, z: number, wide: number, high: number, lean = 0) {
  r.box(x,0,z,4,high,4,I.oak,"grain",0,x);
  r.box(x-1,0,z-1,6,2,6,I.bark,"grain");
  for (let i=0;i<high;i+=6) r.box(x+wide-4+Math.round(lean*(1-i/high)),i,z,4,Math.min(6,high-i),4,I.oak,"grain",-1,i);
  r.box(x+wide-5+lean,0,z-1,6,2,6,I.bark,"grain");
  r.box(x-4,high,z-1,wide+8,4,6,I.wood,"grain",-1,wide);
  // Wedges under it, and the iron that holds it.
  for (const a of [4,wide-7]) r.box(x+a,high-3,z,3,3,4,I.oak,"grain",1);
  for (const a of [1,wide-3]) r.box(x+a,high-1,z-2,2,6,1,I.iron,"steel",-3);
}

/** Where the rails go into the rock, and where the lamp hangs, in shares of the stage. */
const WAY = .7, HOOK = .5;

/** What stands behind the floor: a gallery in timber, dark where it goes on, and the lamp that somebody left on a hook there. */
function tunnel(r: Raster) {
  const hook=groundAt(r,r.w*HOOK,14,1);
  r.lamp(hook.x,38,hook.z,46);
  cave(r, () => .74, f => .36+.05*Math.sin(f*17));
  // Two ways on, black, with the next props in them, smaller for being farther off.
  for (const [f, wide, high] of [[.3,46,48],[WAY,52,50]] as const) {
    const {x,z}=groundAt(r,r.w*f,16,2);
    for (let i=0;i<wide;i+=4) r.box(x-wide/2+i,-2,z+8,4,high-Math.abs(i-wide/2+2)/5,3,I.coal,"rock",-9,i);
    r.box(x-wide/2+9,0,z+6,2,high-10,2,I.oak,"grain",-5);
    r.box(x+wide/2-11,0,z+6,2,high-10,2,I.oak,"grain",-5);
    r.box(x-wide/2+7,high-10,z+6,wide-14,3,2,I.oak,"grain",-4);
  }
  r.layer();
  for (const [f, wide, high, lean] of [[.03,50,58,0],[.3,54,54,0],[HOOK,42,58,4],[WAY,60,56,0],[.95,46,58,0]] as const) {
    const {x,z}=groundAt(r,r.w*f,14,1);
    props(r,x-wide/2,z,wide,high,lean);
  }
  // What came down where a prop slipped.
  const heap=groundAt(r,r.w*.585,13,1);
  for (let i=0;i<8;i++) r.box(heap.x-14+(i*7)%22,i>5?6:-1,heap.z-(i%3)*3,6+i%4,6+i%3,7,i%2 ? ROCK.near : I.granite,"rock",-1-i%2,i);
  const {x,z}=hook;
  r.box(x,48,z,1,8,1,I.iron,"steel",-2);
  r.box(x-3,46,z-2,7,2,5,I.brass,"steel");
  r.box(x-2,39,z-1,5,7,4,I.lamp,"glass");
  r.box(x-3,37,z-2,7,2,5,I.brass,"steel",-1);
  r.lives("lamp",x-2,39,z-1,5,7,4);
}

/** The rails, out of the dark and over the floor, and the cart that was left on them. */
function rails(r: Raster) {
  const {x,z}=groundAt(r,r.w*WAY,16,2), a=x-8, from=-50, long=z+8-from;
  for (let k=from;k<z+8;k+=8) r.box(a-3,0,k,19,1,4,I.oak,"grain",-3,k);
  for (const b of [0,11]) r.box(a+b,1,from,2,2,long,I.iron,"steel",-3);
  const c=z-12;
  for (const b of [-1,11]) for (const k of [1,11]) r.box(a+b,1,c+k,3,5,4,I.peat,"steel");
  r.box(a-3,5,c,19,11,17,I.oak,"grain",0,3);
  for (const y of [5,14]) r.box(a-4,y,c-1,21,2,19,I.iron,"steel",-4);
  for (let i=0;i<5;i++) r.box(a-1+(i*5)%14,15,c+2+(i*4)%10,5,3+i%3,5,i%2 ? I.stone : I.granite,"rock",-1,i);
}

/** One of the ring: `tall` cells high, moss on its head and a ring cut in its face. Grey and dull, for the foes of that fight are stones too, blue ones with lit eyes. */
function standing(r: Raster, x: number, z: number, tall: number, wide: number, seed: number) {
  const ink=seed%3 ? I.stone : I.greyHair, left=x-Math.floor(wide/2);
  for (let y=0;y<tall;y+=8) {
    const thin=y>tall*.55 ? 1 : 0;
    r.box(left+thin+(y>tall*.8 ? seed%2 : 0),y,z,wide-2*thin,Math.min(8,tall-y),8-thin,ink,"rock",-4-seed%2,seed+y);
  }
  r.box(left+2,tall,z,wide-4,2,7,I.turf,"leaf",-3,seed);
  if (seed%2===0) r.box(left,tall-5,z-1,4,5,3,I.turf,"leaf",-4,seed);
  const a=left+Math.floor(wide/2)-3, b=Math.round(tall*.6)-3;
  for (const [u,v,w,h] of [[1,0,4,1],[1,5,4,1],[0,1,1,4],[5,1,1,4]] as const) r.box(a+u,b+v,z-.5,w,h,1,I.granite,"bed",-6);
}

/** The one of the ring that broke; its head lies before it. */
const BROKE = .7;
function fallen(r: Raster) {
  const {x,z}=groundAt(r,r.w*(BROKE-.055),13,1);
  r.box(x,0,z,17,8,8,I.stone,"rock",-4,3);
  r.box(x+17,1,z+1,3,6,6,I.stone,"rock",-6,4);
  r.box(x+2,8,z+1,9,2,6,I.turf,"leaf",-3,3);
}

/** A round cave, its roof highest over the middle, and the ring in it: the far stones behind the floor, small for being far, the near ones to both sides. */
function ring(r: Raster) {
  const round=(f: number) => Math.sqrt(Math.max(0,1-((f-.5)/.54)**2)), mid=groundAt(r,r.w*.5,20,1);
  r.lamp(mid.x,34,mid.z,90,4);
  cave(r, f => .5+.46*round(f), f => .8-.56*round(f));
  for (const [i, f] of [.4,.6,.295,.7,.19,.815,.07,.925].entries()) {
    const near=1-round(f), {x,z}=groundAt(r,r.w*f,Math.round(24-8*near),1), broken=f===BROKE;
    standing(r,x,z,Math.round((30+34*near)*(broken ? .5 : 1))+noise(i,9)%5,Math.round(11+7*near),i);
  }
  // The two farthest carry a third across them.
  const {x,z}=groundAt(r,r.w*.5,25,1);
  for (const a of [-14,8]) r.box(x+a,0,z,8,27,8,I.stone,"rock",-5,a);
  r.box(x-18,27,z-1,38,7,10,I.greyHair,"rock",-4,5);
  r.box(x-15,34,z,31,2,8,I.turf,"leaf",-3,5);
}

export function under(r: Raster, which: Under) {
  if (which==="tunnel") tunnel(r); else ring(r);
}
/** What stands on the floor itself, once it is laid. */
export function underOn(r: Raster, which: Under) {
  if (which==="tunnel") rails(r); else fallen(r);
}
