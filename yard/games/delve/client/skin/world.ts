import { GROUND, INK as I, RUN } from "../skin.tsx";
import type { Place } from "../shape.tsx";
import { gate, groundAt, heights, house, lampPost, land, pillar, room, type Lamps } from "./land.ts";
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
// `lit` false is what the Tor left of it: the hearth cold and black, its hood off, and the anvil where it stood.
function hearth(r: Raster, x: number, z: number, u: number, lit = true) {
  const put = (a: number, b: number, c: number, w: number, h: number, d: number, ink: string, grain: Grain = "grain", light = 0) =>
    r.box(x+a*u,b*u,z+c*u,w*u,h*u,d*u,ink,grain,light,Math.abs(a+b+c));
  for (let a=0;a<12;a+=4) for (let b=0;b<8;b+=4) put(a,b,1,4,4,7,I.stone,"rock",-3-(a+b)/4%2);
  if (lit) {
    put(3,0,.5,6,5,.5,I.amber,"glass");
    put(4.5,0,0,3,3,.5,I.flame,"glass",2);
    put(1,8,2,10,1,5,I.amber,"glass",1);
    for (const a of [0,10.5]) put(a,8,6,1.5,7,1.5,I.iron,"steel",-4);
    put(-.5,15,1,13,2,7,I.copper,"bed",-2);
    put(1.5,17,2.5,9,3,4.5,I.copper,"bed",-3);
    put(4,20,4,4,8,3,I.stone,"rock",-4);
  } else {
    put(3,0,.5,6,5,.5,I.soot,"rock");
    put(1,8,2,10,.5,5,I.soot,"rock",2);
    put(4,8,4,4,5,3,I.stone,"rock",-2);
    put(4,13,4,2,2,3,I.stone,"rock",-3);
  }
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

// 2026-12-23, the coordinator: the run's first page stands in the garden, "the low stones" its wall, "trodden flat where the
// one huge footprint crosses it; behind it, left of the pairs, the whole cottage of the fights stands with its light on, so
// that its roof and one window show beside the tray". The house stands all through the game. The foot is the Great Tor's: a
// little of its slate and of the light in its seam is left in the print, so whoever meets it at the end of the act has seen
// it before. The page's boxes cover the picture down to 71 % of its height, so the whole print lies in the quarter under
// them, its toes to the right.
type Garden = {
  /** Where the wall runs, from side to side of the picture: its near face. */
  readonly wall: number;
  /** The cottage's near left corner; the wall is open before its door. */
  readonly home: { readonly x: number; readonly z: number };
  /** The print's near left corner and its size, in cells. */
  readonly foot: { readonly x: number; readonly z: number; readonly w: number; readonly d: number };
};
/** The print is cut in cubes of so many cells, a quarter of a block. */
const CUT = 3;
/** The foot from its heel to its toes, as rounds: each one's middle and half its size, along the foot and across it, and how deep it went. */
const SOLE = [[20,30,20,18,8],[40,33,18,14,7],[55,30,14,29,6],[80,8,9,9,5],[83,30,9,10,5],[78,53,9,9,5]] as const;
/** How deep the ground is pressed at a place; 0 beside the foot. */
const pressed = ({ foot: f }: Garden, x: number, z: number): number =>
  Math.max(0,...SOLE.map(([a,b,w,d,deep]) => ((x+CUT/2-f.x-a)/w)**2+((z+CUT/2-f.z-b)/d)**2 < 1 ? deep : 0));

export function garden(w: number, h: number) {
  const r = land(w,h);
  morning(r);
  heights(r,true);
  const sole = groundAt(r,w*(w < 280 ? .42 : .47),23), home = groundAt(r,w*.018,99,1);
  const at: Garden = { wall: sole.z+25, home, foot: { ...sole, w: 93, d: 62 } };
  const sun = groundAt(r,w*.2,60,1);
  r.lamp(sun.x,110,sun.z,210);
  // The meadow; under the foot the same ground, pressed down and in shade.
  const n = Math.ceil(w/24)+4, [upper, lower] = GROUND.fell.strata.map(([ink]) => ink) as [string, string];
  for (let i=-n;i<=n;i++) for (let k=-5;k<=15;k++) {
    const j = k+Math.floor(i/2), x = i*12, z = j*12, seed = noise(i,j,7), { foot: f } = at;
    const sod = seed%9===0 ? I.hill : I.turf, light = -4-seed%2-(k===15 ? 2 : 0), under = x+12 > f.x && x < f.x+f.w && z+12 > f.z && z < f.z+f.d;
    if (under) {
      // The sod, and the earth under it; the print is that earth, in shade.
      for (let a=0;a<12;a+=CUT) for (let c=0;c<12;c+=CUT) {
        const down = pressed(at,x+a,z+c), own = noise(x+a,z+c,7);
        r.box(x+a,-24,z+c,CUT,22-Math.max(0,down-2),CUT,I.bark,"bed",down ? -5-own%2 : -2,own);
        if (!down) r.box(x+a,-2,z+c,CUT,2,CUT,sod,"rock",light,seed);
      }
    } else r.box(x,-12,z,12,12,12,sod,"rock",light,seed);
    for (const [y, ink] of [[-24,upper],[-36,lower]] as const) if (y !== -24 || !under) r.box(x,y,z,12,12,12,ink,"bed",-2,seed);
  }
  house(r,home.x,0,home.z,2);
  wall(r,at);
  print(r,at);
  loose(r,at);
  return r.contact();
}

// The sky a while after sunrise: the night's blue still overhead, the day's under it, and pale down at the hills.
function morning(r: Raster) {
  const part = (ink: string, k: number) => parseInt(ink.slice(k,k+2),16);
  const between = (a: string, b: string, t: number) => "#"+[1,3,5].map(k => Math.round(part(a,k)+(part(b,k)-part(a,k))*t).toString(16).padStart(2,"0")).join("");
  const stops = [GROUND.fell.sky,RUN.sky,RUN.skyLow,I.moon], bands = 12, foot = Math.round(r.h*.56), high = (r.h-foot)/bands;
  for (let i=0;i<bands;i++) {
    const t = i/(bands-1)*(stops.length-1), k = Math.min(stops.length-2,Math.floor(t));
    r.fill(0,i===bands-1 ? 0 : Math.round(r.h-(i+1)*high),r.w,i===bands-1 ? foot+Math.ceil(high)+1 : Math.ceil(high)+1,between(stops[k]!,stops[k+1]!,t-k));
  }
}

// The garden's wall: coursed stone two high, lower towards the foot, none where it came down, and open before the door.
function wall(r: Raster, { wall: z, home, foot }: Garden) {
  const n = Math.ceil(r.w/12)+4;
  for (let i=n;i>=-n;i--) {
    const x = foot.x+i*12, seed = noise(i,3), far = Math.floor(Math.max(foot.x-x-8,x-foot.x-foot.w+4)/14);
    const high = x > home.x+8 && x < home.x+32 ? 0 : Math.max(0,Math.min(2+(seed%5 === 0 ? 1 : 0),far));
    for (let b=0;b<high;b++) r.box(x+b%2,b*6,z+b%2,12-b%2,6,9,I.stone,"rock",-1-(i+b & 1),noise(i,b));
  }
}

/** A thing thrown down: its middle, its size, and how it lies, in degrees: turned about, tipped along its length and rolled over it. */
function thrown(r: Raster, c: readonly [number, number, number], size: readonly [number, number, number], lies: readonly [number, number, number], ink: string, grain: Grain, light = 0) {
  const [[cy, sy], [cp, sp], [cr, sr]] = lies.map(a => [Math.cos(a*Math.PI/180), Math.sin(a*Math.PI/180)]) as [[number, number], [number, number], [number, number]];
  const up = [-sp*cy,cp,-sp*sy], over = [-sy,0,cy];
  const mix = (a: number, b: number) => [0,1,2].map(k => a*up[k]!+b*over[k]!) as unknown as readonly [number, number, number];
  r.turned(c,[[cp*cy,sp,cp*sy],mix(cr,sr),mix(-sr,cr)],[size[0]/2,size[1]/2,size[2]/2],ink,grain,light,Math.round(Math.abs(c[0]+c[2])));
}

// The print: the stones of the wall it stood on flat in it, what the Tor left, and the ground broken up round it.
function print(r: Raster, at: Garden) {
  const { foot: f, wall: z } = at;
  for (let i=0;i<8;i++) {
    const x = f.x+2+i*12, a = noise(i,3,9);
    r.box(x+a%3,-pressed(at,x+5,z+4),z-1+a%5,10,2,7,I.stone,"rock",-2-i%2,a);
  }
  // Its seam's light and its slate, as cast.ts has them.
  for (const [i, [a, b]] of ([[.14,.42],[.6,.6]] as const).entries()) {
    const x = Math.round(f.x+f.w*a), z = Math.round(f.z+f.d*b), y = -pressed(at,x,z);
    r.box(x,y,z,7,4,6,I.slateDeep,"bed",0,i);
    r.box(x+7,y,z+1,4,3,3,I.rootsMetal,"glass",1,i);
    r.box(x+7,y,z,1,2,1,I.gold,"glass",2);
  }
  const [earth] = GROUND.fell.strata[0]!;
  const clod = (x: number, z: number, yaw: number, roll: number, most: number) => {
    const seed = noise(x,z,5), high = most-seed%3;
    if (seed%5) thrown(r,[x,high/3-1,z],[6+seed%6,high,5+seed%3],[yaw+seed%29-14,seed%19-9,roll],seed%3 ? earth : I.turf,"rock",-seed%3);
  };
  // Thrown up along its far side and behind the heel; before it and at the toes nothing, so that they are seen.
  for (const [a, b] of [[8,50],[20,53],[34,53],[45,62],[58,64]] as const) clod(f.x+a,f.z+b,0,30,7);
  for (const b of [18,30,42]) clod(f.x-4,f.z+b,90,30,7);
  // Cracks run out from it, in steps along the ground's own two ways.
  for (const [i, [x, z, a, b]] of ([[f.x+4,f.z+16,-1,-1],[f.x+4,f.z+44,-1,1],[f.x+93,f.z+32,1,1],[f.x+90,f.z+6,1,-1],[f.x+42,f.z+8,-1,-1],[f.x+60,f.z+62,1,1]] as const).entries()) {
    let u = x, v = z;
    for (let k=0;k<7;k++) {
      const long = 5+noise(i,k,3)%8, across = k%2 === (i < 4 ? 0 : 1), thick = k < 3 ? 2 : 1;
      if (across) r.box(a < 0 ? u-long : u,0,v,long,.4,thick+1,I.coal,"grain",-2);
      else r.box(u,0,b < 0 ? v-long : v,thick,.4,long,I.coal,"grain",-2);
      if (across) u += a*long;
      else v += b*long;
    }
  }
}

// Stones of the wall, thrown out round the print.
function loose(r: Raster, { foot: f, wall: z }: Garden) {
  for (const [i, [a, b]] of ([[-34,-14],[-22,16],[-12,-12],[6,-22],[30,-24],[100,-12],[112,16],[124,-10],[98,40]] as const).entries()) {
    const seed = noise(i,17), n = 3+seed%3;
    r.box(f.x+a,0,z+b,n+2,n,n,I.stone,"rock",-1-seed%2,seed);
  }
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
