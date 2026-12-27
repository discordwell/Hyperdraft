// The camera looks down on two axes of the same quarry grid. Units in this
// file are texels. x, z refer to positions on the floor, y is elevation.
import { GROUND, INK as I, RUN, tone } from "../skin.tsx";
import { DUSK, type Ground, type Hour, bedrockOf, groundOf } from "../plan.ts";
import type { Place } from "../shape.tsx";
import { caveOf } from "./places/caves.ts";
import { placeOf, type Paving } from "./places/index.ts";
import { cavern, mouthOf, ray, under, underOn } from "./under.ts";
import { Raster, noise, type V3 } from "./voxels.ts";

export const BLOCK = 12;
/** So far up a stage does its floor go, and nothing moves over it. */
export const FAR = 38;
/** `middle`: the texel across that the ground is told from. */
export function land(w: number, h: number, foot = 0, middle = Math.floor(w/2)) {
  return new Raster(w, h, { x: middle, y: foot, cell: BLOCK });
}

// Find the block at a projected point on the floor. The inclines are
// x -> (1, -1/4), z -> (5/8, 1/2). Snap to the same grid as the pavement.
export function groundAt(r: Pick<Raster, "w">, u: number, v: number, step = BLOCK) {
  const a = u - Math.floor(r.w/2);
  const z = (v + a/4)*32/21;
  return { x: step*Math.round((a-z*5/8)/step), z: step*Math.round(z/step) };
}

/** Where a point is seen on the stage: how far across it, and how far up. */
export const onStage = (r: Pick<Raster, "w">, [x, y, z]: V3) => ({ x: Math.floor(r.w/2)+x+z*5/8, up: y-x/4+z/2 });

export function lampPost(r: Raster, x: number, y: number, z: number, u = 1, lit = true) {
  r.box(x-u,y,z-u,2*u,8*u,2*u,I.oak,"grain");
  for (const j of [7,15]) r.box(x-4*u,y+j*u,z-4*u,8*u,2*u,8*u,I.brass,"steel");
  r.box(x-3*u,y+9*u,z-3*u,6*u,6*u,6*u,lit ? I.lamp : I.slateDeep,"glass");
  r.box(x-2*u,y+17*u,z-2*u,4*u,2*u,4*u,I.peat,"steel");
  for (const a of [-3,2]) for (const b of [-3,2])
    r.box(x+a*u,y+9*u,z+b*u,u,6*u,u,I.wood,"grain");
  if (lit) r.lives("lamp",x-3*u,y+9*u,z-3*u,6*u,6*u,6*u);
}

/** The copper roof of her house: its foot at `y`, over walls that begin at (`x`, `z`). */
export function herRoof(r: Raster, x: number, y: number, z: number, u: number) {
  for (let j=0;j<4;j++) for (let i=0;i<4-j;i++)
    r.box(x+(j*3-2+6*i)*u,y+j*2*u,z-2*u,6*u,2*u,16*u,I.copper,"bed",-2+j%2,j*3+10+6*i+j*2);
}

/** Her house, lit. */
export function house(r: Raster, x: number, y: number, z: number, u: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string,
    grain: Parameters<Raster["box"]>[7] = "grain", light = 0) =>
    r.box(x+a*u,y+b*u,z+c*u,w*u,h*u,d*u,ink,grain,light,a+b);
  for (let i=0; i<5; i++) for (let j=0; j<3; j++)
    put(4*i,4*j,0,4,4,12,I.stone,"rock",-(i+j)%2);
  for (const a of [0,18]) for (const b of [-1,11]) put(a,0,b,2,12,2,I.oak);
  put(0,10,-1,20,2,2,I.bark);
  put(7,0,-1,6,9,1,I.peat);
  put(8,0,-2,4,8,1,I.oak);
  put(11,3,-3,1,1,1,I.brass,"steel");
  for (const i of [3,14]) {
    put(i,4,-1,3,4,1,I.lamp,"glass");
    put(i-1,3,-2,5,1,2,I.wood);
    r.lives("window",x+i*u,y+4*u,z-u,3*u,4*u,u);
  }
  put(20,4,4,1,4,4,I.lamp,"glass");
  herRoof(r,x,y+12*u,z,u);
  put(12,12,6,4,10,4,I.granite,"rock");
  put(11,22,5,6,1,6,I.iron,"steel");
  put(12,23,6,4,1,4,I.peat,"bed");
  r.lives("smoke",x+12*u,y+23*u,z+6*u,4*u,u,4*u);
}

/** Her house as the miners leave it: its roof and its door lie on the grass, and of its walls the windows still stand, dark. */
export function tornHouse(r: Raster, x: number, y: number, z: number, u: number) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Parameters<Raster["box"]>[7] = "grain") =>
    r.box(x+a*u,y+b*u,z+c*u,w*u,h*u,d*u,ink,grain,0,a+b);
  const wall = (a: number, c: number, w: number, d: number, high: number) => {
    for (let j=0; j<high; j++) r.box(x+a*u,y+4*j*u,z+c*u,w*u,4*u,d*u,I.stone,"rock",-(a+j)%2,a+4*j);
  };
  put(0,0,0,20,1,12,I.bark);
  // So many stones high each piece of the back, the right side and the front is yet.
  [3,3,2,3,2].forEach((n,i) => wall(4*i,10,4,2,n));
  wall(18,6,2,4,2);
  wall(18,2,2,4,2);
  [3,2,0,2,2].forEach((n,i) => wall(4*i,0,4,2,n));
  for (const [a,b,h] of [[0,-1,12],[18,-1,7],[0,11,12]] as const) put(a,0,b,2,h,2,I.oak);
  for (const [i,h] of [[3,4],[14,3]] as const) {
    put(i,4,-1,3,h,1,I.slateDeep,"glass");
    put(i-1,3,-2,5,1,2,I.wood);
  }
  put(12,0,6,4,15,4,I.granite,"rock");
  put(3,8,3,2,2,12,I.bark);
  put(7,0,-8,8,1,4,I.oak);
  put(13,1,-7,1,1,1,I.brass,"steel");
  for (const [a,b,c] of [[22,0,-3],[24,0,3],[23,2,-1]] as const) put(a,b,c,6,2,5,I.copper,"bed");
}

// Each spruce is a stack of square whorls, with exposed side branches.
export function fir(r: Raster, x: number, y: number, z: number, u: number, seed: number, shade = 0) {
  r.box(x-u,y,z-u,2*u,9*u,2*u,I.bark,"grain",shade);
  for (let i=0;i<4;i++) {
    const n = 4-i;
    r.box(x-n*u,y+(3+3*i)*u,z-n*u,2*n*u,3*u,2*n*u,I.pine,"leaf",shade+i,seed+i);
    if (n>1) r.box(x-u,y+(3+3*i)*u,z-(n+1)*u,2*u,2*u,2*u,I.hill,"leaf",shade-2+i,seed);
  }
}

export function star(r: Raster, x: number, y: number, ink: string) {
  r.fill(x,y,1,1,ink);
  r.living.push({ what: "star", x, y: r.h-1-y, w: 1, h: 1 });
}

/** Three blades of grass, or of what grows in the caves. */
export function tuft(r: Raster, x: number, z: number, seed: (blade: number) => number, ink: string, grain: "leaf" | "glass" = "leaf", light = -2) {
  for (let b=0;b<3;b++) r.box(x+b*3,0,z,3,3+seed(b)%6,3,ink,grain,light,b);
  if (grain === "leaf") r.lives("tuft",x,0,z,9,8,3);
}

/** Where the moon stands, between Wren and her house, clear of whoever comes: in shares of the stage from its left and from its foot, as the night begins and as it goes down behind the ridge, which is no higher there than `ridge`. */
const MOON = { from: [.245, .86], to: [.315, .53], down: 4/6, r: 8, ridge: .59 } as const;
/** The red sky from the ridge up: each band's ink, how much darker it is, and how far up it reaches (a share of the stage). */
const RED = [[I.rootsMetal, -1, .5], [I.shell, 0, .6], [I.shell, -2, .7], [I.hot, 1, .82], [I.hot, -1, 1]] as const;

function moon(r: Raster, x: number, y: number) {
  const { r: n } = MOON;
  for (let j=-n;j<=n;j++) for (let k=-n;k<=n;k++)
    if (j*j+k*k < 70 && (j-4)**2+(k-3)**2>55) r.fill(x+j,y+k,1,1,I.moon);
}

export function sky(r: Raster, day: boolean, hour: Hour | null = null) {
  const {w,h}=r;
  const g = GROUND.fell;
  r.fill(0,0,w,h,day ? RUN.sky : g.sky);
  if (day) return;
  if (hour?.round === "tor") {
    let foot = 0;
    for (const [ink, light, up] of RED) {
      const top = Math.round(h*up);
      // Each band breaks up into the one over it.
      for (let i=0;i<w;i+=4) r.fill(i,foot-noise(i>>2,foot)%4,4,top-foot+4,tone(ink,light));
      foot = top;
    }
  }
  for (let i=0;i<w/5;i++) star(r,noise(i,5)%w,h-1-noise(i)%Math.ceil(h/2),i%5 ? I.mist : I.moon);
  if (hour === null) moon(r, Math.round(w*.35), h-11);
  else if (hour.round !== "tor") {
    const u = Math.min(1, hour.gone/MOON.down), at = (k: 0 | 1) => MOON.from[k]+(MOON.to[k]-MOON.from[k])*u;
    moon(r, Math.round(w*at(0)), Math.round(h*at(1)));
  }
}

/** What a night makes of the far ridge: how many blocks high a column is that was so many, by where it stands from the stage's left. */
type Ridge = (a: number, blocks: number) => number;
/** The far ridge, a column. */
function bluff(r: Raster, a: number, day: boolean, ridge: Ridge | null) {
  const seed = noise(a,23), blocks = Math.floor(r.h*(day ? .62 : .58)/8+Math.cos(a/20)*1.2)+seed%3;
  return { ...groundAt(r,a,0,4), seed, blocks: ridge?.(a,blocks) ?? blocks };
}

export function heights(r: Raster, day: boolean, red = false, ridge: Ridge | null = null) {
  // Stepped distant bluffs. The whole top plane turns with the cliff face.
  const h = r.h;
  for (let a=-16;a<r.w+30;a+=8) {
    const {x,z,seed,blocks}=bluff(r,a,day,ridge);
    for (let i=0;i<blocks;i++)
      r.box(x,i*8-8,z,10,8,12,day ? I.hill : red ? I.wine : GROUND.fell.far,"bed",-2+seed%2,seed+i);
  }
  r.layer();
  for (let a=-10;a<r.w+24;a+=10) {
    const {x,z}=groundAt(r,a,0,2);
    const seed=noise(a,12), high = Math.round(h*(day ? .48 : .36))+seed%8;
    r.box(x,-4,z,14,high,15,I.pine,"rock",red ? -5 : -3,seed);
    if (seed%4) fir(r,x+4,high-4,z+3,1,seed,red ? -5 : -3);
  }
  r.layer();
}

/** Her house on its headland over the water, with its fir, at a share `u` of its first size. */
export function headland(r: Raster, a: number, v: number, u: number) {
  const {x,z}=groundAt(r,a,v,4), s=10*u;
  for (let i=-2;i<=2;i++) for (let j=-1;j<=1;j++) {
    const high = (Math.abs(i)===2 ? 9 : 14)*u;
    r.box(x+i*s,-5,z+j*s,s,high+5,s,I.hill,"bed",-2,i+j);
  }
  house(r,x-10*u,14*u,z-5*u,u);
  fir(r,x-17*u,10*u,z+3*u,2*u,1);
}

function meadow(r: Raster, hour: Hour) {
  const red = hour.round === "tor", hers = 8*Math.round(r.w*.36/8);
  // A hill for her house behind the Tor; on the nights before, a low place where the moon goes down, so that it is seen to at every width.
  const ridge: Ridge = red ? (a,n) => n+(Math.abs(a-hers) < 12 ? 1 : 0) : (a,n) => Math.abs(a-MOON.to[0]*r.w) > 26 ? n : Math.min(n, Math.floor(r.h*MOON.ridge/8));
  sky(r,false,hour);
  if (red) {
    // All that is seen of her house from here, under the last of the ridge's own light.
    const {x,z,blocks} = bluff(r,hers,false,ridge), y = blocks*8-8;
    r.lamp(x+4,y+3,z,15);
    house(r,x+1,y,z+2,.4);
    r.box(x+4,y+1,z+1,2,2,1,I.lamp,"glass",3);
  }
  heights(r,false,red,ridge);
  // Inlet, stepped headland and a lantern in the cabin on the far bank.
  const horizon = Math.round(r.h*.45);
  for (let i=-21;i<22;i++) for (let j=-8;j<9;j++) {
    const z=12*(j+Math.floor(i/2)), seed=noise(i,j);
    if (z/2-3*i < horizon)
      r.box(i*12,-12,z,12,12,12,red ? I.hot : I.lake,"glass",-4-seed%2,seed);
  }
  const u = 1/(1+1.8*hour.gone), mouth = hour.round==="cave" ? mouthOf(hour.deep) : null;
  if (mouth!==null && mouth.foot*r.h > horizon+8) {
    // Through a chink so high up she sees the headland's top alone, and one star over it.
    headland(r, r.w*mouth.at+9, mouth.foot*r.h-14*u+2, u);
    star(r, Math.round(r.w*(mouth.at+.07)), Math.round(r.h*(mouth.top-.08)), I.moon);
  }
  else if (!red) headland(r, r.w*(.38+.04*hour.gone), horizon-7+6*hour.gone, u);
  for (const side of [0,1]) {
    for (let i=0;i<5;i++) {
      const at = side ? r.w-i*13 : i*13;
      const q = groundAt(r,at,23,4), top=22-i*3;
      r.box(q.x-7,-4,q.z-6,14,top+4,16,I.pine,"rock",red ? -4 : -3,i);
      fir(r,q.x,top,q.z,4-Math.floor(i/2),i,red ? -3 : -2);
    }
  }
}

/** Where the cave of ice is open to the night: shares of the stage from its left, and how far up it the opening goes. */
const MOUTH = { from: .17, to: .43, up: .9 } as const;
/** The cave of blue ice her pick opened (bible/story.ts "a1.ice"), over the night it is open to: her house is seen through its mouth. */
function iceCave(r: Raster) {
  r.layer();
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,0,2), seed=noise(a,61), mouth = a > r.w*MOUTH.from && a < r.w*MOUTH.to;
    const roof = Math.round(r.h*(mouth ? MOUTH.up : .66))+seed%9;
    if (!mouth) for (let y=0;y<r.h;y+=10) r.box(x,y,z+15,14,10,14,y < r.h*.4 ? I.lake : I.deep,"rock",-3-seed%2,seed+y);
    r.box(x,roof,z,14,r.h-roof+12,14,I.water,"rock",-5-seed%2,seed);
    // What drips from it has frozen as it hung.
    const long = 5+seed%13;
    r.box(x+3,roof-long,z+2,5,long,5,I.ice,"glass",-3,seed);
    r.box(x+4,roof-long-4,z+3,2,4,2,I.rime,"glass",-3);
  }
  // One of them drips yet, beside what is seen of the night.
  const a = -12+10*Math.round((r.w*.3+12)/10), {x,z} = groundAt(r,a,0,2), tip = onStage(r,[x+5,Math.round(r.h*MOUTH.up)+noise(a,61)%9-9-noise(a,61)%13,z+4]);
  r.stirs({ what: "falls", ink: tone(I.drip,-3), drop: true },tip.x-1,FAR,3,tip.up-FAR);
  r.layer();
  // Slabs of it stand about the floor's far edge, split and leaning on each other.
  for (const [f, n, tall] of [[.03,4,46],[.15,2,24],[.455,2,30],[.57,2,22],[.7,2,20],[.84,3,34],[.97,4,50]] as const)
    for (let i=0;i<n;i++) {
      const {x,z}=groundAt(r,r.w*f+(i-(n-1)/2)*11,18+i%2*4,1), high = Math.round(tall*(1-.17*Math.abs(i-(n-1)/2)))+noise(i,n,3)%7;
      r.box(x-5,-4,z,10,high+4,9,i%2 ? I.azure : I.slate,"bed",-2,i);
      r.box(x-4,high,z+1,7,5,6,I.ice,"glass",-1,i);
      r.box(x-2,high+5,z+2,3,4,3,I.rime,"glass",-2,i);
    }
}

const STEPS = 12;
const stairFoot = (r: Pick<Raster, "w">) => groundAt(r, r.w*.32, 22, 2);
/**
 * The caves' stair on a stage `w` cells wide, in its cells from the left and up from its foot: the middle of each step from
 * the lowest, of the landing, and of each step of the flight that goes on up from there; and the corner of each lamp on it.
 */
export function stairOf(w: number) {
  const { x, z } = stairFoot({ w });
  const seen = (a: number, y: number, c: number) => ({ x: Math.floor(w/2)+a+c*.625, up: y+c*.5-a*.25 });
  return {
    steps: Array.from({ length: STEPS }, (_, i) => seen(x+i*4+2, i*3+4, z+6)),
    landing: seen(x+54, 39, z+6),
    flight: Array.from({ length: 7 }, (_, i) => seen(x+54, 41+i*2, z+14+i*4)),
    lamps: [...[0, 5, 10].map(i => seen(x+i*4, i*3+4, z)), ...[0, 4].map(i => seen(x+56, 41+i*2, z+12+i*4))],
  };
}

function stairLamp(r: Raster, x: number, y: number, z: number) {
  r.box(x,y,z,3,3,3,I.lamp,"glass");
  r.lives("lamp",x,y,z,3,3,3);
}

// Salt deposits hang from a block ceiling. Two watercourses come down
// behind a stair with landings and a return flight along the second axis.
function salt(r: Raster) {
  const g=GROUND.salt;
  r.fill(0,0,r.w,r.h,g.sky);
  for (let a=-12;a<=r.w+12;a+=10) {
    const {x,z}=groundAt(r,a,0,2), seed=noise(a,47);
    const low = 19 + seed%25;
    const high = r.h-10-seed%19;
    r.box(x,0,z+15,18,r.h,16,g.far,"rock",-3,seed);
    for (let i=0;i<low;i+=10) r.box(x,i,z,13,10,14,g.skyLow,"bed",-3,seed+i);
    r.box(x,high,z,14,r.h-high+8,14,I.deep,"rock",1,seed);
    r.box(x+3,high-5,z,5,7,6,I.jade,"steel",-2,seed);
    if (seed%3===0) r.box(x+4,high-10,z+1,2,7,2,I.drip,"glass",-1);
  }
  r.layer();
  for (const f of [.25,.65,.84]) {
    const {x,z}=groundAt(r,r.w*f,14,1);
    for (let i=0;i<3;i++) r.box(x+4*i,0,z,4,r.h-28,6,i===2?I.drip:I.water,"grain",-2-i,i);
    r.box(x-3,r.h-29,z-1,20,7,12,I.deep,"rock");
    for (let i=0;i<7;i++) r.box(x+i*3,15-i%3,z-6,4,7,8,I.ice,"glass",-2);
  }
  r.layer();
  const {x,z}=stairFoot(r);
  for (let i=0;i<STEPS;i++) {
    const a=x+i*4, y=i*3;
    if (i%4===0) r.box(a,-8,z+4,4,y+8,8,I.deep,"bed");
    r.box(a,y,z,4,4,12,I.slate,"bed",-2,i);
    if (i%5===0) stairLamp(r,a,y+4,z);
  }
  r.box(x+48,35,z,12,4,12,I.slate,"bed");
  for (let i=0;i<7;i++) {
    r.box(x+48,37+i*2,z+12+i*4,12,4,4,I.slate,"bed",-2,i);
    if (i%4===0) stairLamp(r,x+56,41+i*2,z+12+i*4);
  }
  for (let i=0;i<7;i++)
    r.box(x+44-i*4,51+i*3,z+40,4,4,12,I.slate,"bed",-1,i);
}

export function pillar(r: Raster, x: number, y: number, z: number, height: number) {
  for (let i=0;i<height;i+=12) r.box(x,y+i,z,12,12,12,I.tile,"rock",-2,i/12);
  for (const k of [0,6,height-16,height-10]) r.box(x-2,y+k,z-2,16,5,16,k%12 ? I.brass : I.granite,"bed",-2);
}

// The gate has a recessed door, separate jambs and a projecting keystone. `jumps`: how far its bars are up as something knocks behind it.
export function gate(r: Raster, x: number, y: number, z: number, u: number, jumps = 0) {
  for (let j=-4;j<4;j++) {
    const h=34-4*Math.floor(Math.abs(j+.5));
    r.box(x+j*5*u,y,z,5*u,h*u,4*u,I.wine,"grain",j%2-1,j);
    r.box(x+j*5*u,y+h*u,z-2*u,5*u,6*u,8*u,I.slate,"bed",0,j);
    for (const k of [4,15]) r.box(x+j*5*u,y+(k+jumps)*u,z-u,5*u,2*u,2*u,I.iron,"steel",-2);
  }
  for (const j of [-1,1]) for (let i=0;i<4;i++)
    r.box(x+(j<0?-26:20)*u,y+6*i*u,z-3*u,6*u,6*u,10*u,I.slate,"rock",-i%2,i);
  for (let i=-2;i<=2;i++)
    r.box(x+(i*4-2)*u,y+21*u,z-4*u,4*u,(i%2===0?10:5)*u,4*u,I.crown,"steel",0,i);
  r.box(x-u,y+22*u,z-5*u,2*u,3*u,2*u,I.rootsMetal,"glass");
  for (let i=0;i<3;i++) r.box(x-24*u,y+(-6+2*i)*u,z+(-18+6*i)*u,48*u,2*u,6*u,I.stone,"bed",-2,i);
}

/** The hall's back wall on a stage `w` by `h` cells: the middle of the King's door, how far up its foot is, and from one bay to the next. Each bay but the door's is a niche. */
export const BAY = 60;
export const hallWall = (w: number, h: number) => ({ from: Math.round(w*.39), foot: Math.floor(h*.44) });

/** A single crown marks the King's door. The other bays are deep, unlit niches, so the folk in front of them stay distinct. */
function niche(r: Raster, _i: number, x: number, z: number) {
  for (let j=0;j<4;j++) {
    r.box(x-22+5*j,-12,z,44-10*j,37+j*6,7,I.slateDeep,"bed",-4,j);
    r.box(x-20+5*j,-12,z-1,40-10*j,35+j*6,6,GROUND.hall.sky,"grain",0,j);
  }
}
/** The hall's wall with the King's door in it and its pillars, and in each other bay what `bay` puts there: `i` bays from the door, its middle at `x` on the floor. */
export function hall(r: Raster, bay: (r: Raster, i: number, x: number, z: number) => void = niche) {
  const {w,h}=r;
  r.fill(0,0,w,h,GROUND.hall.sky);
  for (let a=-16;a<w+16;a+=12) {
    const {x,z}=groundAt(r,a,12,4);
    for (let j=0;j<h;j+=12) r.box(x,j,z,16,12,16,GROUND.hall.far,"rock",-3,noise(j,a));
  }
  r.layer();
  const { from, foot } = hallWall(w, h);
  for (let i=-5;i<6;i++) {
    const {x,z}=groundAt(r,from+i*BAY,foot,1);
    if (!i) gate(r,x,0,z,1);
    else bay(r,i,x,z);
    pillar(r,x+22,-20,z-16,h);
    r.box(x+24,15,z-17,8,30,2,I.mantle,"weave");
    r.box(x+27,20,z-18,2,18,2,I.gold,"steel");
  }
}

/** Which of the room's three lamps burn, from Wren's side; `none` when a page stands things of its own in it, `hole` where the hole behind her takes the place of the first; how far each lights the floor, and by how much at most; the lamp she wears, where she stands on the stage (cells from its left and up from its foot); and `also`, what else burns in it: where, and how far it lights. */
export type Lamps = { readonly burning: number; readonly none?: true; readonly hole?: true; readonly reach?: number; readonly most?: number; readonly hers?: { readonly u: number; readonly v: number }; readonly also?: readonly (readonly [x: number, y: number, z: number, reach: number])[] };

/** Where the three stand. */
const postsAt = (r: Raster, depth: number, { none, hole }: Pick<Lamps, "none" | "hole">) => (none ? [] : [.02,.255,.945]).map((f,i) => {
  const {x,z}=groundAt(r,f*r.w-9, i!==1 ? 19 : 6*(depth-1), 4);
  return {x:x+6,z:z+6,y:i!==1 ? 12 : 1};
}).slice(hole ? 1 : 0);
/** The three, and the light they throw on whatever is drawn after them. */
function lamps(r: Raster, ground: string, depth: number, lit: Lamps) {
  const { burning, reach = 34, most } = lit, at = postsAt(r,depth,lit);
  at.forEach(({x,y,z}, i) => { if (i < burning) r.lamp(x,y+12,z,reach,most); });
  return () => at.forEach(({x,y,z}, i) => {
    r.box(x-6,0,z-6,12,y,12,ground,"bed",-2,x);
    lampPost(r,x,y,z,1,i < burning);
  });
}
/** The hall's lamps with nothing else of it, to stand before what is drawn at its back wall. */
export function posts(w: number, h: number, lit: Lamps): Raster {
  const r = land(w,h);
  lamps(r,GROUND.hall.course,5,lit)();
  return r;
}

/** The floor of a place; `grass`: how much of a floor of earth still has the meadow's on it, in eighths; `paving`: the stone it is laid with but for its front edge, where that is not the ground's own. */
export function court(r: Raster, p: Ground, depth = 5, lit: Lamps = { burning: 3 }, grass = 0, paving?: Paving) {
  // Ice lies in the blue rock of the caves.
  const ice = p==="ice", g=GROUND[bedrockOf(p)], { hers } = lit;
  const n = Math.ceil(r.w/24)+4;
  const stand = lamps(r,g.course,depth,lit);
  if (hers !== undefined) {
    const {x,z} = groundAt(r,hers.u,hers.v,1);
    r.lamp(x,16,z,44);
  }
  for (const at of lit.also ?? []) r.lamp(...at);
  for (let i=-n;i<=n;i++) for (let k=-4;k<=depth;k++) {
    const j=k+Math.floor(i/2), x=i*12,z=j*12, seed=noise(i,j,2);
    const back = k===depth;
    const shade = (seed%3)-4 - (back?2:0);
    // These are full quarry pavers. Irregular beds of lichen and slate
    // go through the stone, including the exposed returns of the ledge.
    const sod = p==="earth" && noise(i>>1,j>>1,6)%8 < grass;
    const ink = paving !== undefined && k > -4 ? paving(seed) : sod ? (seed%5===0 ? I.hill : GROUND.fell.top) : p==="earth" ? (seed%9===0 ? I.granite : g.top) : ice ? (seed%11===0 ? I.ice : seed%3 ? I.slate : I.azure) : p==="rock" ? (seed%4 ? I.folk : I.granite) : p==="fell" && seed%5===0 ? I.hill : g.top;
    r.box(x,-12,z,12,12,12,ink,ice && seed%11===0 ? "glass" : "rock",ice ? shade-1 : shade,seed);
    if (p==="fell" && k===-4) {
      r.box(x,-10,z-1,12,3,13,I.slate,"bed",-3,seed);
      r.box(x+2,-7,z-1,4,2,2,I.stone,"rock",-3,seed);
    }
    if (k===-4) {
      r.box(x,-14,z,12,2,12,g.lip,"bed",0,seed);
      let y=-14;
      for (const [ink,count] of g.strata) {
        for (let j=0;j<count;j++) {
          y-=12;
          r.box(x,y,z,12,12,12,ink,"bed",-(seed%2),seed+j);
        }
      }
    }
    if (back && seed%4===0 && paving===undefined && p!=="hall" && p!=="rock" && (p!=="earth" || sod)) {
      const ink = ice ? I.ice : p==="salt" ? I.jade : I.turfLit;
      tuft(r,x+2,z+3,b => noise(i,b),ink,ice || p==="salt"?"glass":"leaf");
    }
  }
  stand();
  r.contact();
}

/**
 * Stone the Mason has cut for his stair, squared and stacked about the floor behind the fighters (2026-12-22, as asked: "a
 * seam of 10 in his room is right if his room shows why (it is a mason's yard: cut stone lying about)").
 */
function cutStone(r: Raster) {
  for (const [f, back, n] of [[.44,20,3],[.585,22,1],[.72,20,3],[.86,22,2]] as const) {
    const {x,z}=groundAt(r,r.w*f,back,4);
    for (let i=0;i<n;i++) {
      const a=x+(i===2 ? 7 : 14*i), y=i===2 ? 8 : 0;
      r.box(a,y,z,13,8,10,i===1 ? I.stone : I.slateLight,"bed",-3,i);
      // The lines his chisel left.
      for (let k=0;k<3;k++) r.box(a+2+4*k,y+2,z-1,1,4,1,I.slate,"bed",-2);
    }
    r.box(x-6,0,z-4,3,2,3,I.slateLight,"rock",-3);
  }
}

/** How much of the bare earth is still grass, in eighths: most of it at the mouth of a cave. */
export const grassAt = (hour: Hour): number => hour.round==="cave" && hour.deep===1 ? 5 : 2;

/** A place's room for a fight; `yard` with the Mason's cut stone in it; its floor `depth` rows back. */
export function room(place: Place, w: number, h: number, yard = false, lamps?: Lamps, depth = 5, hour: Hour = DUSK): Raster {
  const r=land(w,h);
  const ground = groundOf(place,hour);
  const own = placeOf(hour);
  const round = hour.round==="tunnel" || hour.round==="ring" ? hour.round : null, deep = hour.round==="cave" ? hour.deep : null, cave = hour.round==="cave" ? caveOf(hour) : null;
  if (own!==null) own.behind(r);
  else if (round!==null) under(r,round);
  else if (deep!==null) {
    if (mouthOf(deep)!==null) meadow(r,hour);
  }
  else if (place==="fell") meadow(r,hour);
  else if (place==="salt") salt(r);
  else hall(r);
  const outside = [...r.pixels], open = (x: number, y: number) => r.pixels[y*w+x]===outside[y*w+x];
  if (ground==="ice") iceCave(r);
  if (deep!==null) {
    cavern(r,deep,postsAt(r,depth,lamps ?? {}).slice(0,lamps?.burning ?? 3));
    cave?.behind(r);
  }
  r.contact().layer();
  court(r,ground,depth,own?.burns===undefined ? lamps : { burning: 3, ...lamps, also: [...(lamps?.also ?? []), ...own.burns(r)] },grassAt(hour),own?.paving);
  (own ?? cave)?.stands?.(r);
  if (round!==null) underOn(r,round);
  if (yard && own===null) cutStone(r);
  own?.light?.(r);
  if (deep!==null) ray(r,deep,open);
  cave?.light?.(r);
  // What lives outside is seen through the mouth alone.
  if (ground==="ice" || deep!==null) r.living.forEach((o,i) => {
    if (o.what==="smoke") r.living[i] = { ...o, open };
  });
  return r;
}
