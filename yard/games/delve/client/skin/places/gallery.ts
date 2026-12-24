// The Low Gallery (delve_fight_307; 2026-12-23, as asked: "a low gallery, props, one lamp she
// did not hang ... nothing on a wall has a face"): the King's rock hangs low over the floor on short props and on pillars of
// itself that were left standing, and goes on into the dark between them. His diggers are at work in it.

import { GROUND, INK as I } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";

const ROCK = GROUND.hall;
/** How far up the roof hangs, in shares of the stage. */
const ROOF = .7;
/** The pillars of rock: their middles in shares of the stage, and how wide. */
const PILLARS = [[.03,30],[.355,26],[.665,24],[.985,32]] as const;
/** The props between them: their middles, and how thick. */
const PROPS = [[.135,7],[.245,6],[.455,6],[.56,7],[.775,6],[.88,7]] as const;
/** Where the King's lamp hangs. */
const LAMP = .5;

/** A squared prop with its foot on a sill and a board over its head, wedged under the roof. */
function prop(r: Raster, f: number, thick: number, high: number) {
  const {x,z}=groundAt(r,r.w*f,14,1), a=x-Math.floor(thick/2);
  r.box(a-2,0,z-1,thick+4,2,thick+1,I.bark,"grain",-2,x);
  for (let y=2;y<high-5;y+=8) r.box(a,y,z,thick,Math.min(8,high-5-y),thick-1,I.oak,"grain",-2-(y>high*.5 ? 1 : 0),x+y);
  r.box(a-6,high-5,z-1,thick+12,5,thick+1,I.wood,"grain",-3,x);
  for (const b of [a-2,a+thick-1]) r.box(b,high-7,z-1,3,2,3,I.oak,"grain",0,b);
}

/** A pillar left in the rock, broad at its foot and its head. */
function pillar(r: Raster, f: number, wide: number, high: number) {
  const {x,z}=groundAt(r,r.w*f,17,1);
  for (let y=0;y<high;y+=9) {
    const out=y<9 || y>high-12 ? 3 : noise(x,y,5)%2, a=x-Math.floor(wide/2)-out;
    for (let i=0;i<wide+2*out;i+=11) {
      const own=noise(x+i,y,11);
      r.box(a+i,y,z-out-own%2,Math.min(11,wide+2*out-i),Math.min(9,high-y),12+out,ROCK.far,own%3 ? "rock" : "bed",-1-own%2-(y>high*.6 ? 1 : 0),own);
    }
  }
}

/** The King's lamp on a chain from the roof: a black iron cage, and a flame in it as his staff's is (tools.ts `royal`). None of hers looks so. */
function kingsLamp(r: Raster, high: number) {
  const {x,z}=groundAt(r,r.w*LAMP,13,1), y=high-25;
  for (let k=y+14;k<high;k+=3) r.box(x+(k%2),k,z,2,2,1,I.basalt,"steel");
  r.box(x-2,y+2,z-2,6,6,6,I.rootsMetal,"glass",-1);
  r.box(x-1,y+8,z-1,3,2,3,I.rootsMetal,"glass",0);
  r.box(x-1,y+2,z-3,3,3,2,I.amber,"glass",1);
  for (const [a, up, w] of [[-4,0,10],[-4,10,10],[-1,12,4]] as const) r.box(x+a,y+up,z+a,w,2,w,I.basalt,"steel",-3);
  for (const [a, b] of [[-4,-4],[5,-4],[5,5]] as const) r.box(x+a,y+2,z+b,1,8,1,I.basalt,"steel",-3);
  r.lives("lamp",x-2,y+2,z-2,6,7,6);
}

function behind(r: Raster) {
  const high=Math.round(r.h*ROOF), hook=groundAt(r,r.w*LAMP,13,1);
  r.lamp(hook.x,high-18,hook.z,52,5);
  r.fill(0,0,r.w,r.h,I.coal);
  // Far in, the rock goes on: the backs of other pillars, hardly seen.
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,2,2), seed=noise(a,29), back=noise(Math.floor(a/50),3)%5<2;
    if (back) for (let y=0;y<high;y+=10) r.box(x,y,z+16,13,10,8,ROCK.sky,"rock",-6-seed%2,seed+y);
  }
  r.layer();
  for (const [f, wide] of PILLARS) pillar(r,f,wide,high);
  // The roof, in beds that have come down by a little here and there, and the edge of it lit from under.
  for (let a=-16;a<=r.w+16;a+=10) {
    const {x,z}=groundAt(r,a,4,2), seed=noise(a,41), low=high-(seed%4===0 ? 3 : 0);
    r.box(x,low,z-2,14,6,16,ROCK.far,"bed",-2-seed%2,seed);
    for (let y=low+6;y<r.h+14;y+=11) r.box(x-seed%2,y,z-noise(a,y)%4,14,11,14,ROCK.sky,"rock",-1-noise(a,y,5)%3,seed+y);
  }
  r.layer();
  for (const [f, thick] of PROPS) prop(r,f,thick,high-9);
  kingsLamp(r,high);
}

/** Blocks cut out of the rock, stacked for the Hod-carrier. No earth lies about: a heap is the Digger's, under the ground. */
function stands(r: Raster) {
  const {x,z}=groundAt(r,r.w*.4,14,1);
  for (const [a, y, i] of [[-14,0,0],[0,0,1],[-7,8,2]] as const) r.box(x+a,y,z,13,8,9,ROCK.course,"bed",-4-i%2,i);
  r.box(x+17,0,z-3,5,4,5,ROCK.course,"rock",-5,3);
}

export const gallery: PlaceArt = { behind, stands };
