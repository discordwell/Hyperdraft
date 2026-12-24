// The rooms of Act 1 that lie under the meadow (2026-12-23, as asked: "An Old Tunnel (props, rails, a lamp on a hook), The
// Stone Ring (a ring of standing stones in a round cave)"): the map has these stops under the grass, and the fights stood
// out on it, under the moon. Rock all round, roots through the roof, and no sky.

import { GROUND, INK as I, tone } from "../skin.tsx";
import { FAR, groundAt, onStage } from "./land.ts";
import type { Raster } from "./voxels.ts";
import { noise } from "./voxels.ts";

export type Under = "tunnel" | "ring";

/** The meadow's own rock, from what is lit to what is far. */
const ROCK = { near: GROUND.rock.top, far: GROUND.rock.far, deep: GROUND.rock.under } as const;

/** The back wall and the roof over it: `roof` is how far up (a share of the stage) the rock hangs down at a share of its width, `wall` how far up the nearer ledges reach. */
function cave(r: Raster, roof: (f: number) => number, wall: (f: number) => number) {
  r.fill(0,0,r.w,r.h,I.coal);
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,0,2), f=a/r.w, seed=noise(a,83), low=Math.round(r.h*wall(f))+seed%9, high=Math.round(r.h*roof(f))+seed%7;
    for (let y=0;y<r.h;y+=10) r.box(x,y,z+15,14,10,14,ROCK.deep,"rock",-2-seed%2,seed+y);
    for (let y=0;y<low;y+=10) r.box(x,y,z,13,Math.min(10,low-y),14,ROCK.far,"bed",-1-seed%2,seed+y);
    r.box(x,high,z,14,r.h-high+12,14,ROCK.near,"rock",-4-seed%2,seed);
    hangs(r,x,z,high,seed,noise(a,7)%9);
  }
  r.layer();
}
/** What hangs from a roof `high` up: roots of what grows on the meadow, `more` cells longer, and earth between them. */
function hangs(r: Raster, x: number, z: number, high: number, seed: number, more: number) {
  if (seed%3===0) {
    const long=5+more;
    r.box(x+4,high-long,z+2,2,long,2,I.oak,"grain",-2,seed);
    r.box(x+6,high-long-3,z+2,2,5,2,I.oak,"grain",-3,seed);
    r.box(x+9,high-4,z+1,2,4,2,I.bark,"grain",0,seed);
  }
  else if (seed%4===0) r.box(x+2,high-3,z,7,4,8,I.turf,"leaf",-4,seed);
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
const WAY = .7, HOOK = .455;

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
  const roof=(f: number) => .5+.46*round(f), over=[...Array(10).keys()].map(i => -12+10*(Math.round((r.w*.33+12)/10)+(i%2 ? -1 : 1)*(i+1>>1))).find(a => noise(a,83)%3===0);
  cave(r, roof, f => .8-.56*round(f));
  // One of the roots over the ring drips.
  if (over!==undefined) {
    const {x,z}=groundAt(r,over,0,2), tip=onStage(r,[x+7,Math.round(r.h*roof(over/r.w))+noise(over,83)%7-8-noise(over,7)%9,z+3]);
    r.stirs({ what: "falls", ink: tone(I.drip,-4), drop: true },tip.x-1,FAR,3,tip.up-FAR);
  }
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

/** Where a cave is open to the night, in shares of the stage: its middle, how wide it is, and how far up its foot and its top are. */
type Mouth = { readonly at: number; readonly wide: number; readonly foot: number; readonly top: number };
/** The mouth of the cave at each stop under the first (2026-12-23, as asked): about half the stage, then a smaller one, then a chink high up, and from there on none. */
const MOUTHS: readonly Mouth[] = [{ at: .33, wide: .5, foot: 0, top: .97 }, { at: .365, wide: .28, foot: .38, top: .92 }, { at: .335, wide: .13, foot: .6, top: .93 }];
export const mouthOf = (deep: number): Mouth | null => MOUTHS[deep-1] ?? null;
/** From where to where it is open at a share of the stage's width; null beside it. */
function openAt({ at, wide, foot, top }: Mouth, f: number): readonly [number, number] | null {
  const d=(f-at)/(wide/2), k=Math.sqrt(Math.max(0,1-d*d)), mid=(foot+top)/2;
  return k===0 ? null : foot===0 ? [0,top*(.6+.4*k)] : [mid-(mid-foot)*k,mid+(top-mid)*k];
}

/** So far, in cells, does a lamp of hers light the rock. */
const LIT = 70;
/** Where two pairs of props stand under the chink: their middles in shares of the stage, how wide and how high. The caves under that one have a shape of their own (places/caves.ts). */
const PROPS = [[.16,54,60],[.87,58,56]] as const;
/** The cave of a stop so many under the meadow, over the night it is open to; `lamps`: where hers stand. */
export function cavern(r: Raster, deep: number, lamps: readonly { readonly x: number; readonly y: number; readonly z: number }[]) {
  for (const {x,y,z} of lamps) r.lamp(x,y+12,z,LIT,6);
  const mouth=mouthOf(deep), side=(f: number) => Math.abs(f-.5)*2;
  if (mouth===null) r.fill(0,0,r.w,r.h,I.coal);
  else r.layer();
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,0,2), f=a/r.w, seed=noise(a,83+deep), open=mouth===null ? null : openAt(mouth,f);
    // The rock under a mouth is seen from over it, so it ends that much lower.
    const foot=open===null ? r.h : open[0]===0 ? 0 : Math.round(r.h*open[0])-13;
    // The roof hangs lower to both sides, and lower altogether the deeper it is.
    const high=open===null ? Math.round(r.h*(.9-.03*deep-.3*side(f)**2))+seed%8 : Math.round(r.h*open[1])+seed%4;
    const low=Math.min(foot,Math.round(r.h*(.22+.03*deep+.16*side(f)**2+.06*Math.sin(f*19+deep*2)))+seed%9);
    // Each block of the wall stands out by its own much, so that it is rock and no curtain.
    for (let y=0;y<foot;y+=10) {
      const own=noise(a,y,deep);
      r.box(x-own%3,y,z+15-3*(own%4),15,Math.min(10,foot-y),14,ROCK.deep,"rock",-3+own%4,own);
    }
    for (let y=0;y<low;y+=10) r.box(x,y,z,13,Math.min(10,low-y),14,ROCK.far,"bed",-1-noise(a,y,3)%3,seed+y);
    for (let y=high;y<r.h+12;y+=12) r.box(x-seed%3,y,z-(y===high ? 0 : noise(a,y)%5),15,12,14,ROCK.near,"rock",-5+noise(a,y,5)%3,seed+y);
    hangs(r,x,z,high,seed,noise(a,7)%(open===null ? 7+4*deep : 6));
  }
  r.layer();
  if (deep===MOUTHS.length) for (const [f, wide, high] of PROPS) {
    const {x,z}=groundAt(r,r.w*f,14,1);
    props(r,x-wide/2,z,wide,high,3);
  }
}
/** The moon's ray through a chink: a slanted band from it over the wall to the floor, broken at its edges; `open`: the night itself. */
export function ray(r: Raster, deep: number, open: (x: number, y: number) => boolean) {
  const mouth=mouthOf(deep);
  if (mouth===null || mouth.foot<.5) return;
  const top=Math.round(r.h*(mouth.foot+.14)), wide=r.w*mouth.wide*.22;
  for (let y=Math.round(r.h*.12);y<top;y++) {
    // The wall stands behind the floor's edge, so its hole is seen a twentieth of the stage to the right.
    const mid=r.w*(mouth.at+.05)+(top-y)*.5, half=wide*(1+(top-y)/r.h);
    for (let x=Math.max(0,Math.floor(mid-half));x<=Math.min(r.w-1,mid+half);x++) {
      const at=(r.h-1-y)*r.w+x, edge=(half-Math.abs(x-mid))/half;
      if (r.pixels[at]!=="" && !open(x,r.h-1-y) && noise(x>>1,y>>1,7)%100 < edge*300) r.pixels[at]=tone(r.pixels[at]!,edge>.45 ? 2 : 1);
    }
  }
}

export function under(r: Raster, which: Under) {
  if (which==="tunnel") tunnel(r); else ring(r);
}
/** What stands on the floor itself, once it is laid. */
export function underOn(r: Raster, which: Under) {
  if (which==="tunnel") rails(r); else fallen(r);
}
