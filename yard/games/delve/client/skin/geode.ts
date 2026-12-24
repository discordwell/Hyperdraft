// The Geode's body (2026-12-24, as asked: three in black, and this one taken): a boulder that opens like a chest. Shut, its
// lid stands ajar on a point of ore for each ore left in it, and those the row will dig or knock out are pale; dug
// empty, the lid lies back and the bowl is bare.

import { INK as I } from "../skin.tsx";
import type { Blow } from "./foes.ts";
import type { Model } from "./voxels.ts";

type Turn = (m: Model, x: number, y: number, deg: number, build: () => void) => void;
type Three = readonly [number, number, number];

const ROCK = I.granite, BOWL = I.mist;
/** The stones it lies on. */
const FEET = [[-17,-8,9],[7,-9,10],[-5,6,9]] as const;
/** How far its lid stands up (degrees): on the ore, and empty. Each step of its `jaw` (foes.ts) is 6 on its way open, and two down from either have it shut. */
export const AJAR = 17, OPEN = 66, SHUT = 5;
export const lidAt = (stands: number, jaw: number): number => Math.min(OPEN+10, jaw < 0 ? Math.max(SHUT, stands+(stands-SHUT)*jaw/2) : stands+jaw*6);
/** The most points it shows; the number over its head tells the rest. */
export const POINTS = 14;

const bump = (i: number, j: number): number => ((i*7+j*13+((i*j)%5)*3)%5)/5;

/** A stone egg about `c`, half its sizes `r`, from height `lo` to `hi` (of -1 to 1); hollow where it has a wall `t` thick, and broken off left of `whole`. */
function egg(m: Model, c: Three, r: Three, lo: number, hi: number, ink: string, t = 0, whole = -Infinity) {
  const st = 3, [cx,cy,cz] = c, [a,b,d] = r;
  const run = (y: number, z: number, k: number): number => { const q = 1-(y/(b-k))**2-(z/(d-k))**2; return q > 0 ? (a-k)*Math.sqrt(q) : 0; };
  for (let y = Math.round(lo*b); y < hi*b-.1; y += st) for (let z = -d; z < d; z += st) {
    const w = run(y+st/2,z+st/2,0)-bump(Math.round(y),Math.round(z))*1.4, h = Math.min(st, hi*b-y);
    if (w < 1) continue;
    const inner = t > 0 ? run(y+st/2,z+st/2,t) : 0, light = (Math.round(y/st)+Math.round(z/st))%3 ? 0 : -1;
    const put = (from: number, to: number) => {
      const x = Math.max(from, whole);
      if (to-x > .4) m.add(ink, cx+x,cy+y,cz+z, to-x,h,st, "rock", light);
      if (x > from && x < to) m.add(BOWL, cx+x-.6,cy+y,cz+z, 1.2,h,st, "rock", light-1);
    };
    if (inner <= 0) put(-w,w); else { put(-w,-inner); put(inner,w); }
  }
}

/** Each point by the order it is there in, the first ones far apart, so that a few are counted at a glance: where it comes out, how far it leans to the right (degrees), how long and how thick. */
const PLACES: readonly (readonly [x: number, y: number, z: number, leans: number, long: number, thick: number])[] = [
  [-17,18,-3,-74,20,6], [0,37,-4,-8,17,6], [-5,19,-15,-158,12,5], [-12,33,-3,-34,16,5], [12,34,-5,24,15,5], [-15,15,-7,-100,17,5], [4,19,-16,166,11,5],
  [19,26,-2,58,13,5], [13,18,-14,140,11,5], [-14,20,-10,-48,19,6], [6,37,2,10,13,5], [-6,36,3,-20,15,5], [16,32,1,40,13,5], [-19,21,2,-60,18,5],
];

function point(m: Model, about: Turn, [x,y,z,leans,long,t]: (typeof PLACES)[number], pale: boolean) {
  const ink = pale ? I.cloud : I.lakeIron;
  about(m, x,y, leans, () => {
    m.add(ink, x-t/2,y,z, t,long*.55,t, "glass");
    m.add(ink, x-t*.36,y+long*.5,z+t*.14, t*.72,long*.27,t*.72, "glass", 1);
    m.add(ink, x-t*.2,y+long*.74,z+t*.3, t*.4,long*.28,t*.4, "glass", 2);
  });
}

/** A point of its ore by itself, about its own middle, and its lid the same, hollow and open downward and broken as her last blow leaves it (geode-room.ts). */
export function onePoint(m: Model, long: number) {
  const t = 5;
  m.add(I.lakeIron, -t/2,-long*.5,-t/2, t,long*.55,t, "glass");
  m.add(I.lakeIron, -t*.36,0,-t*.36, t*.72,long*.27,t*.72, "glass", 1);
  m.add(I.lakeIron, -t*.2,long*.24,-t*.2, t*.4,long*.28,t*.4, "glass", 2);
}
export function itsLid(m: Model) {
  egg(m, [0,-10,0], [23,21,14], .02,.98, ROCK, 6, BROKEN[2]);
  egg(m, [0,-10,0], [17.5,15.5,8.5], .4,.98, BOWL, 0, BROKEN[2]);
}
/** What of it is left standing as its lid is gone: its bowl, bare, and the pick in its flank. */
export function itsBowl(m: Model, about: Turn, tilt: number) {
  for (const [x,z,w] of FEET) m.add(I.basalt, x,0,z, w,3,6, "rock");
  about(m, 0,0, tilt, () => {
    egg(m, [0,17,0], [23,21*.86,14], -.95,.04, ROCK, 6);
    pick(m, about);
    egg(m, [0,17,0], [17,21*.86-6,8], -.98,-.35, BOWL);
  });
}

/** Her blows break its lid off from the end it opens at (as asked, 2026-12-24): how far from its middle that then is, whole, broken once and twice. */
const BROKEN = [-Infinity, -8, 4] as const;
/** Where its lid comes to rest, on its back: so many cells to its right, and its middle so high. */
export const BESIDE = { x: 57, up: 10 } as const;
/** Felled: its lid is off it and lies beside it, both hollow side up and bare. It lies half as far back as to the right, which puts it as high on the page as the bowl. */
export function halves(m: Model, about: Turn) {
  const x = BESIDE.x/1.3125;
  m.joint(x,BESIDE.up,x/2, () => about(m, 0,0, 180, () => itsLid(m)));
  itsBowl(m, about, 0);
}

/** What it holds as its art says it (../foe-looks.ts): `points` of ore, of which so many stay with the row as laid. */
const heldOf = (doing: string): { readonly points: number; readonly stay: number; readonly open: boolean; /** How far its lid stands up. */ readonly lid: number } => {
  const said = /^ore-(\d+)-(\d+)$/.exec(doing);
  if (doing === "open" || doing === "shut") return { points: 0, stay: 0, open: doing === "open", lid: doing === "open" ? OPEN : SHUT };
  return said === null ? { points: 5, stay: 5, open: false, lid: AJAR } : { points: Number(said[1]), stay: Number(said[2]), open: false, lid: AJAR };
};

/** The pick of whoever tried before, one point of it fast in its flank and its haft hanging out behind (as asked, 2026-12-24). */
function pick(m: Model, about: Turn) {
  about(m, 23,20, -38, () => {
    m.add(I.wood, 23,3,-5, 3,17,3, "grain");
    m.add(I.iron, 17,19.5,-5.5, 15,3.6,4, "steel");
    m.add(I.iron, 13.5,18,-5, 4,3.4,3, "steel", -1);
    m.add(I.iron, 32,18,-5, 3.6,3.4,3, "steel", -1);
  });
}

/** As it rolls (`rolls-73`: so many degrees still to go) its lid is shut and the stones it lies on are not under it. */
const ROLLS = /^rolls-(-?\d+)$/;
/** The haft that hangs out of its flank reaches the ground so many degrees before it stands, so far from its middle: it goes up over it. */
export const HAFT = { at: 73, long: 35 } as const;
/** How high its middle is over the ground with so many degrees to go. */
export const rollsAt = (degrees: number): number => {
  const a = degrees*Math.PI/180, [s, c] = [Math.sin(a), Math.cos(a)];
  return Math.max(Math.hypot(23*s, (c > 0 ? 18 : 21)*c), HAFT.long*Math.cos((degrees-HAFT.at)*Math.PI/180));
};
export function geode(m: Model, s: Blow & { readonly doing: string; readonly worn: number }, about: Turn) {
  const to = ROLLS.exec(s.doing)?.[1];
  if (to !== undefined) return m.joint(0,rollsAt(Number(to))-17,0, () => about(m, 0,17, Number(to), () => {
    egg(m, [0,17,0], [23,18,14], -.98,.04, ROCK);
    egg(m, [0,17,0], [21,6,12], 0,.3, I.coal);
    egg(m, [0,18,0], [23,21,14], .06,.98, ROCK);
    pick(m, about);
  }));
  const { points, stay, open, lid } = heldOf(s.doing), up = lidAt(lid, s.jaw), a = 23, b = 21, d = 14, y = 17-s.low*.5;
  // Twice broken it has lost the stone under one side of it, and leans.
  const last = s.worn === 2, broken = BROKEN[s.worn as 0 | 1 | 2];
  for (const [x,z,w] of last ? FEET.slice(1) : FEET) m.add(I.basalt, x,0,z, w,3,6, "rock");
  about(m, last ? 7 : 0,0, s.tilt-(last ? 9 : 0), () => {
    egg(m, [0,y,0], [a,b*.86,d], -.95,.04, ROCK, open ? 6 : 0);
    pick(m, about);
    if (open) egg(m, [0,y,0], [a-6,b*.86-6,d-6], -.98,-.35, BOWL);
    else egg(m, [0,y,0], [a-2,6,d-2], 0,.3, I.coal);
    about(m, a-5,y+1, up, () => {
      egg(m, [0,y+1,0], [a,b,d], .02,.98, ROCK, open ? 6 : 0, broken);
      if (open) egg(m, [0,y+1,0], [a-5.5,b-5.5,d-5.5], .4,.98, BOWL, 0, broken);
      else egg(m, [0,y+2,0], [a-2,6,d-2], -.3,0, I.coal);
    });
    PLACES.slice(0, points).forEach((p, i) => {
      // One that stood where the lid is broken off sits so much deeper in it.
      const deep = p[0] < broken+1 && p[1] > 25 ? 8+4*s.worn : 0, lean = p[3]*Math.PI/180, at = [p[0]-deep*Math.sin(lean), p[1]-deep*Math.cos(lean), p[2], p[3], p[4], p[5]] as const;
      const grows = () => point(m, about, at, i >= stay);
      // Those over the mouth are on the lid, and go with it.
      if (p[1] > 25) about(m, a-5,y+1, up-AJAR, grows); else grows();
    });
  });
}
