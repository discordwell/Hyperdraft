// The King's walking house (2026-12-24, the coordinator: "it must read as a HOUSE that walks, with the rose house's round window
// and him in it; legs that can step onto two chosen blocks; it can fall over and get up"). The rose house (places/rose.ts) is
// the middle of it, and what else his miners took is hung on that: a porch room, a chimney, a narrow house. It goes on two
// long legs of roof beams, each with an iron hinge and a hearthstone for a foot. A leg finds its own bend, so a pose says no
// more than where each foot stands: the knees are up beside the house while it waits, and stretched out it reaches her course.
//
// Its own corner is on the ground under the left end of its floor. All of it is in cells of the stage, as it stands on a desk.

import { INK as I } from "../skin.tsx";
import { kingsFace } from "./kings-head.ts";
import { ROSE } from "./places/rose.ts";
import { Model, type V3 } from "./voxels.ts";

type P = readonly [x: number, y: number];

export type Walk = {
  /** How high its floor is over the ground, how far on from its place it is, and how it leans: above 0 back, away from her. */
  readonly floor: number; readonly x: number; readonly tip: number;
  /** Where the sole of its near foot stands, and of its far one, from its place, and how each is pitched: above 0 toe up. */
  readonly ax: number; readonly ay: number; readonly ap: number;
  readonly bx: number; readonly by: number; readonly bp: number;
  /** How far he is out of the window, 0 (his face in it) to 1 (he hangs over its frame by the waist), and how his head is held: above 0 back. */
  readonly out: number; readonly nod: number;
};
export const STANDS: Walk = { floor: 21, x: 0, tip: 0, ax: -10, ay: 0, ap: 0, bx: 45, by: 0, bp: 0, out: 0, nod: 0 };

/** How it stands in a picture that does not move: a foot up, that foot down on her course, thrown back by a blow, and on its way up from that. */
export const HOUSE_POSES: Readonly<Record<string, Walk>> = {
  attack: { ...STANDS, floor: 23, tip: 4, ax: -20, ay: 17, ap: 16 },
  contact: { ...STANDS, floor: 18, x: -3, tip: -5, ax: -26 },
  hit: { ...STANDS, floor: 22, x: 3, tip: 8, nod: 12 },
  recover: { ...STANDS, floor: 18, tip: -3 },
};

/** What falls off it, in this order, one at each notch of his health. */
export const PIECES = ["porch", "chimney", "narrow"] as const;
export type HousePiece = (typeof PIECES)[number];

/** A leg's two lengths, how thick it is, and how far its ankle is over its sole. */
const LEG = { thigh: 22, shin: 27, t: 5, ankle: 6 } as const;
/** Where each leg is hinged under the floor, and how deep in it. */
const HIPS = { a: { x: 4, z: -4, out: -1 }, b: { x: 35, z: 5, out: 1 } } as const;
/** The middle of the floor: it leans about that. */
const MIDDLE = 19;
/** The rose house: how wide, how high its walls and its ridge over them, and how deep. */
const HOUSE = { w: 34, wall: 7, gable: 17, d: 12 } as const;
/** The round window's lowest left corner in its front, and how wide each of its rows is. */
const WINDOW = { x: 6, y: 1.4, wide: 15, rows: [5,9,11,13,13,15,15,15,15,15,13,13,11,9,5] } as const;

const turnedBy = (degrees: number) => { const a = -degrees*Math.PI/180; return [Math.cos(a), Math.sin(a)] as const; };
/** What `build` adds, turned `degrees` about (x, y): above 0 what stands tips back. */
export function about(m: Model, x: number, y: number, degrees: number, build: () => void) {
  if (degrees === 0) return build();
  const [c, s] = turnedBy(degrees);
  m.turn({ o: [x,y,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => m.joint(-x,-y,0,build));
}
/** Where that has a point. */
export const swung = ([x, y]: P, [px, py]: P, degrees: number): P => { const [c, s] = turnedBy(degrees); return [px+(x-px)*c-(y-py)*s, py+(x-px)*s+(y-py)*c]; };

/** Where a leg's knee is between its hip and its ankle: of the two ways it can bend, the one up and outward. */
export function kneeOf(hip: P, ankle: P, out: number): P {
  const dx = ankle[0]-hip[0], dy = ankle[1]-hip[1], far = Math.max(.1, Math.hypot(dx, dy)), long = Math.min(LEG.thigh+LEG.shin-.01, Math.max(Math.abs(LEG.thigh-LEG.shin)+.01, far));
  const along = (LEG.thigh**2-LEG.shin**2+long**2)/(2*long), off = Math.sqrt(Math.max(0, LEG.thigh**2-along**2)), ux = dx/far, uy = dy/far;
  const [p, q] = [1, -1].map(k => [hip[0]+ux*along-uy*off*k, hip[1]+uy*along+ux*off*k] as P) as [P, P];
  return p[0]*out+p[1] >= q[0]*out+q[1] ? p : q;
}

/** A beam from one joint to the next, its near side at `z`. */
function beam(m: Model, a: P, b: P, z: number, t: number, ink: string) {
  const dx = b[0]-a[0], dy = b[1]-a[1], long = Math.hypot(dx, dy), ux = dx/long, uy = dy/long, axes: readonly [V3, V3, V3] = [[uy,-ux,0],[ux,uy,0],[0,0,1]];
  m.turn({ o: [a[0],a[1],z], axes }, () => {
    m.add(ink, -t/2,-1,0, t,long+2,t, "grain");
    m.add(I.iron, -t/2-.5,long*.42,-.5, t+1,2,t+1, "steel", -3);
  });
}
/** Its foot: the hearth of a house, worn, shod with iron where it comes down first. Its ankle is at `LEG.ankle` over the sole. */
function hearth(m: Model, x: number, y: number, z: number, pitch: number) {
  about(m, x,y+LEG.ankle, -pitch, () => m.joint(x,y,z, () => {
    m.add(I.basalt, -9,0,-3, 16,3,12, "rock");
    m.add(I.granite, -8,3,-2, 13,2.6,10, "rock");
    m.add(I.granite, -3.6,5.4,-.4, 7,2.6,7, "rock", 1);
    m.add(I.iron, -10,-.2,-3.5, 2.6,3.8,13, "steel");
  }));
}
function leg(m: Model, hip: P, foot: P, pitch: number, z: number, out: number) {
  const ankle: P = [foot[0], foot[1]+LEG.ankle], knee = kneeOf(hip, ankle, out), t = LEG.t;
  hearth(m, foot[0], foot[1], z, pitch);
  beam(m, hip, knee, z, t, I.oak);
  beam(m, knee, ankle, z+.4, t-.8, I.wood);
  // The hinge of a barn's door, with its pin.
  m.add(I.coal, knee[0]-t/2-.9,knee[1]-t/2-.9,z-1, t+1.8,t+1.8,t+2, "steel", 2);
  m.add(I.iron, knee[0]-1,knee[1]-1,z-1.8, 2,2,1, "steel");
}

/** A front with its gable: `w` wide, its wall `wall` high and its ridge `gable` over that. */
function gabled(m: Model, [x, y, z]: V3, { w, wall, gable, d }: { readonly w: number; readonly wall: number; readonly gable: number; readonly d: number }, walls: string, roof: string) {
  m.add(walls, x,y,z, w,wall,d, "bed");
  const inset = (j: number) => j*w/2/gable;
  for (let j = 0; j < gable; j += 2) m.add(walls, x+inset(j+1),y+wall+j,z, w-2*inset(j+1),2,d, "bed");
  for (let j = -2; j < gable; j += 2) for (const right of [false, true]) m.add(roof, right ? x+w-inset(j)-3 : x+inset(j)-1,y+wall+j+1,z-2, 4,3,d+4, "bed", j%4 ? 0 : -1);
  m.add(roof, x+w/2-2,y+wall+gable-.4,z-2, 4,2.4,d+4, "bed", 1);
}
/** A window in its white frame. */
function pane(m: Model, x: number, y: number, z: number, w: number, h: number, light = 0) {
  m.add(ROSE.frame, x,y,z, w,h,1.4, "bed", light);
  m.add(I.coal, x+1,y+1,z-.3, w-2,h-2,1, "glass");
  m.add(ROSE.frame, x-1,y-1,z-1, w+2,1,2.4, "bed", light-1);
}

/** Each piece as it was a house's: its lowest left corner at (0, 0), its front at `z` 0. */
const MADE: Readonly<Record<HousePiece, (m: Model) => void>> = {
  // A porch room of blue boards, with the joists it was sawn off by.
  porch: m => {
    m.add(I.oak, 0,0,-1, 13,2,10, "grain");
    gabled(m, [1.5,2,0], { w: 10, wall: 6.4, gable: 5, d: 8 }, I.azure, I.dress);
    pane(m, 4.5,4,-1, 4,5);
  },
  chimney: m => {
    m.add(I.stone, 0,0,0, 6,13,6, "rock", -1);
    m.add(I.slateLight, -1,10,-1, 8,2,8, "bed");
    m.add(I.copper, 1,13,1, 4,3,4, "bed");
    m.add(I.coal, 1.8,15.8,1.8, 2.4,.6,2.4);
  },
  // One room wide and two high, with a door that has no step any more.
  narrow: m => {
    gabled(m, [0,0,0], { w: 17, wall: 19, gable: 8, d: 12 }, I.furPale, I.slate);
    pane(m, 2,11.5,-1, 5,6); pane(m, 9.5,11.5,-1, 5,6);
    m.add(ROSE.frame, 8.4,0,-1, 7,9.4,1.4, "bed"); m.add(I.pine, 9.4,0,-1.4, 5,8.4,1, "grain"); m.add(I.brass, 10,3.6,-2, 1,1.4,1, "steel");
  },
};
/** Where each hangs on the house, over its floor. */
const HANGS: Readonly<Record<HousePiece, { readonly at: V3; readonly tip: number }>> = {
  porch: { at: [-4,11,5], tip: -5 },
  chimney: { at: [17,14,9], tip: 0 },
  narrow: { at: [24,0,6], tip: 0 },
};
/** A piece by itself, about the middle of its foot: as it flies, `degrees` round, and as it stands on a block of hers. */
export function housePiece(m: Model, piece: HousePiece, degrees = 0) {
  const { w, h } = PIECE_SIZE[piece];
  about(m, 0,degrees === 0 ? 0 : h/2, degrees, () => m.joint(-w/2,0,0, () => MADE[piece](m)));
}
/** How wide and high each is, in cells. */
export const PIECE_SIZE = { porch: { w: 13, h: 15 }, chimney: { w: 6, h: 16 }, narrow: { w: 17, h: 29 } } as const satisfies Readonly<Record<HousePiece, { readonly w: number; readonly h: number }>>;

/** Himself at his window, about its middle: his hands on its frame, and `out` of it as far as his waist. */
function himself(m: Model, out: number, nod: number) {
  const down = 5*out, near = 2+6*out;
  if (out > .1) {
    m.add(I.mantleDeep, -4.5,-4.5-down*.6,-near, 9,7,near, "weave");
    for (const x of [-6, 3]) m.add(I.mantle, x,-2.5-down*.6,-near-.6, 3,3,4, "steel");
  }
  // On the frame as he looks out; hanging down, once he is out of it.
  for (const x of [-7, 5]) {
    if (out > .5) m.add(I.mantleDeep, x,-6.5-6*out,-near, 2.4,6*out+2,2.4, "weave");
    m.add(I.furDeep, x,out > .5 ? -8.5-6*out : -5-down*.4,-2-(out > .5 ? near-2 : 0), 2.4,2.4,2.6, "hide");
  }
  m.joint(.8+out,-3.4-down,-near-1, () => about(m, 0,0, nod, () => kingsFace(m)));
}

/** The rose house with its round window, on its floor's left end. */
function roseHouse(m: Model, him: Pick<Walk, "tip" | "out" | "nod"> | null) {
  const { w } = HOUSE, x = -3, { x: a, y: b, wide, rows } = WINDOW;
  m.add(I.stone, x-1,-3,-1, w+2,3,HOUSE.d+2, "rock", -3);
  gabled(m, [x,0,0], HOUSE, ROSE.wall, ROSE.roof);
  rows.forEach((n, i) => m.add(ROSE.frame, x+a+(wide-n)/2,b+i,-1.4, n,1,2, "bed"));
  rows.slice(2, -2).forEach((n, i) => m.add(ROSE.pane, x+a+(wide-n)/2+1.6,b+2+i,-1.8, n-3.2,1,1, "glass"));
  // Its own green door, and nothing under that now.
  m.add(ROSE.frame, x+w-10,0,-1, 7,9,1.4, "bed");
  m.add(ROSE.door, x+w-9,0,-1.5, 5,8,1, "grain");
  m.add(I.brass, x+w-5.6,3.4,-2, 1,1.4,1, "steel");
  // However the house lies, he hangs out of it with his head down and his face to us.
  if (him !== null) m.joint(x+a+wide/2,b+wide/2,-2, () => about(m, 0,0, -him.tip*him.out, () => himself(m, him.out, him.nod)));
}

/** The house without its legs, about the middle of its floor. */
export function houseOn(m: Model, him: Pick<Walk, "tip" | "out" | "nod"> | null, lost: number) {
  about(m, 0,0, him?.tip ?? 0, () => m.joint(-MIDDLE,0,0, () => {
    m.add(I.oak, -4,-3,2, 46,3,12, "grain");
    for (const x of [2, 33]) m.add(I.iron, x,-3.4,1.4, 4,3.8,13, "steel", -3);
    PIECES.forEach((piece, i) => {
      const { at: [x, y, z], tip } = HANGS[piece];
      if (i >= lost) about(m, x,y, tip, () => m.joint(x,y,z, () => MADE[piece](m)));
    });
    roseHouse(m, him);
  }));
}
/** One of its legs, about its own corner on the ground. */
export function legOn(m: Model, which: "a" | "b", body: Walk) {
  const { x, z, out } = HIPS[which], hip = swung([x+body.x, body.floor-1.5], [MIDDLE+body.x, body.floor], body.tip);
  if (which === "a") leg(m, hip, [body.ax, body.ay], body.ap, z, out);
  else leg(m, hip, [body.bx, body.by], body.bp, z, out);
}
/** All of it, with the first `lost` of its pieces gone. */
export function walker(m: Model, body: Walk = STANDS, lost = 0) {
  legOn(m, "b", body);
  m.joint(MIDDLE+body.x,body.floor,0, () => houseOn(m, body, lost));
  legOn(m, "a", body);
}

/** How many cells it stands, from its far foot's sole to its highest roof; and across: the middle of all of it, told from its corner, how far its far sole is under that, and the middle of its floor. */
export const TALL = 69, WIDE = { middle: 19, low: 14, floor: MIDDLE } as const;
/** Where a point of the house, told from the left end of its floor, is as it stands so. */
export const onHouse = (b: Pick<Walk, "x" | "floor" | "tip">, x: number, up: number): P => swung([x+b.x, up+b.floor], [MIDDLE+b.x, b.floor], b.tip);

/** Its end: it shakes till its legs give, is down, and there is nothing left of it but this (as shares of the whole). */
export const RUIN = { gives: .14, down: .3 } as const;
/** What is left of it: the beams of its floor, the two sides of its roof, its door, its round window on the edge of its frame, its feet; and he sits in the middle of that with his crown over one eye. */
export function ruin(m: Model) {
  const b = m.add.bind(m);
  const lying = (x: number, y: number, z: number, degrees: number, build: () => void) => m.joint(0,0,z, () => about(m, x,y, degrees, () => m.joint(x,y,0, build)));
  hearth(m, -16,0, -6, -14);
  hearth(m, 52,2, 2, 24);
  lying(-8,3,-1, 12, () => { b(I.oak, 0,0,0, 24,5,5, "grain"); b(I.iron, 9,-.5,-.5, 2,6,6, "steel", -3); });
  lying(28,1,2, -16, () => { b(I.wood, 0,0,0, 26,4.4,4.4, "grain"); b(I.iron, 10,-.5,-.5, 2,5.4,5.4, "steel", -3); });
  b(I.stone, -4,0,3, 40,3,10, "rock", -3);
  // The sides of the roof: one leans on what stands of the wall, one has slid down before it.
  b(ROSE.wall, 22,3,6, 12,13,6, "bed"); b(ROSE.wall, 25,16,6, 6,3,6, "bed"); b(ROSE.wall, -3,3,7, 9,7,5, "bed");
  for (const [x, y, z, degrees, n] of [[30,4,3,-38,6], [-9,3,6,24,5]] as const) lying(x,y,z, degrees, () => { for (let i = 0; i < n; i++) b(ROSE.roof, i*4-4,(i%2)*.8,-2, 4.4,3,13, "bed", i%2 ? 0 : -1); });
  lying(20,3,-5, -8, () => { b(ROSE.frame, 0,0,0, 11,1.4,8, "bed"); b(ROSE.door, 1,.6,.8, 9,1.4,6, "grain"); });
  // The window has rolled off a little way, and stands.
  m.joint(-14,4,-9, () => WINDOW.rows.forEach((n, i, all) => {
    const inner = i > 1 && i < all.length-2 ? n-4 : 0;
    for (const x of inner > 0 ? [-n/2, n/2-2] : [-n/2]) b(ROSE.frame, x,i,0, inner > 0 ? 2 : n,1,2.4, "bed");
  }));
  m.joint(12,3,0, () => {
    b(I.mantleDeep, -5,0,0, 11,10,7, "weave"); b(I.brass, -5,3,-.6, 11,1.6,8, "steel");
    for (const x of [-7, 5]) { b(I.mantle, x,7,-.6, 4,3.4,6, "steel"); b(I.mantleDeep, x+.6,1,-1, 3,6.4,4, "weave"); b(I.furDeep, x+.6,-1,-1.6, 3,2.6,3.6, "hide"); }
    // His legs straight out before him, the soles of his boots to us.
    for (const x of [-4, 2]) { b(I.trouser, x,-2,-7, 3.4,3.4,8, "weave"); b(I.peat, x-.4,-2.4,-9.4, 4.2,5.4,3, "hide"); }
    m.joint(.6,10,-1, () => about(m, 0,2, -9, () => kingsFace(m)));
  });
}
