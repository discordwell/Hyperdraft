// The Badger's body (2026-12-24, as asked: three in black, and this one taken): a back like a mound, a long striped nose
// near the floor, his claws held out before him. Each time he has been woken his hackles stand higher and his mouth is
// wider open. Asleep he lies level in the hole he has dug, his nose on his paws, its earth higher on the near side.

import { INK as I } from "../skin.tsx";
import type { Going } from "./foes.ts";
import { legAt } from "./joints.ts";
import type { Model } from "./voxels.ts";

type Turn = (m: Model, x: number, y: number, deg: number, build: () => void) => void;
type Held = Going & { /** How far her blows have worn him (0 to 2). */ readonly worn: number; readonly hit: boolean; readonly down: boolean; readonly lift: boolean };

const HIDE = I.slate, DARK = I.coal, PALE = I.rime;

/** His head about the joint of his neck, his nose to her: a white stripe between two black ones. */
function head(m: Model, open: number, shut: boolean, torn: boolean) {
  const b = m.add.bind(m), long = 14;
  b(PALE, -long,0,0, long+6,8,10, "hide");
  b(DARK, 4-long,3,-1, long+2,3,1, "hide");
  for (const z of [0,7]) b(DARK, 4-long,8,z, long+2,1,3, "hide");
  b(PALE, 2-long,8,3, long+4,1.6,4, "hide");
  b(I.furDeep, -long-3,2,2, 4,4,6, "hide");
  // His near ear is torn off him.
  for (const z of torn ? [8] : [-1,8]) b(DARK, 2,8,z, 4,4,3, "hide");
  if (!torn) b(PALE, 2,11,-1, 4,1.4,3, "hide");
  if (!shut) b(I.eye, 8-long,4,-2, 2,1.4,1, "glass");
  b(I.mane, 1-long,-2-open,1, long+2,2,8, "hide");
  if (open <= 0) return;
  b(I.coal, 3-long,-open,2, long-2,open+1,6);
  for (const x of [2,6,10]) b(PALE, x-long,-2.5,0, 1.6,2.6,1);
  for (const x of [4,8]) b(PALE, x-long,-open,0, 1.4,2.4,1);
}

/** Awake; `woken`: how often she has woken him. */
export function badger(m: Model, s: Held, woken: number, about: Turn) {
  const b = m.add.bind(m), leg = Math.max(3, (s.down ? 3 : 9)-s.low);
  for (const z of [9,0]) legAt(m, s, z ? "far hind" : "hind", 27,leg, -(z ? .65 : 1)*s.stride, (up) => {
    b(DARK, z ? 24 : 26,up,z, 7,leg+4-up,6, "hide", z ? -3 : 0);
    for (let i = 0; i < 3; i++) b(PALE, z ? 21 : 23,(i%2)*.6+up,z+i*2.2, 4,1.6,1.5, "steel");
  });
  // At his last he is down before, his head hanging.
  const last = s.worn === 2 && !s.down;
  about(m, 28,leg, woken*3+s.tilt*.6-(last ? 9+woken*2 : 0), () => {
    b(HIDE, 1,leg,0, 31,11,15, "hide");
    if (s.worn === 0) {
      b(HIDE, 3,leg+11,1, 28,5,13, "hide");
      b(HIDE, 8,leg+16,2, 20,4,11, "hide");
      b(HIDE, 13,leg+20,3, 11,2,9, "hide", 1);
    } else {
      // Her blows have a piece out of his back.
      for (const [x, w] of [[3, 9], [21, 10]] as const) b(HIDE, x,leg+11,1, w,5,13, "hide");
      b(DARK, 12,leg+11,.6, 9,1.6,13, "hide");
      b(HIDE, 8,leg+16,2, 4,4,11, "hide");
      b(HIDE, 21,leg+16,2, 7,4,11, "hide", 1);
    }
    b(DARK, 1,leg-1,-.6, 30,4,14, "hide");
    b(PALE, 31,leg+(last ? 4 : 9),5, 6,5,5, "hide");
    if (woken > 0) for (let i = 0; i < 8; i++) if (s.worn === 0 || i < 3 || i > 5) b(i%2 ? I.ash : I.slateLight, 2+i*3.4,leg+16,1, 1.8,3+woken*3*(1-Math.abs(i-2.8)/8),7, "hide", i%2);
    for (const z of [10,-2]) legAt(m, s, z > 0 ? "far front" : "front", 5,leg+4, (z < 0 ? 24+woken*8 : -4)+(z < 0 ? 1 : .6)*(s.arm+s.stride*.5), (up) => {
      b(DARK, 1,up-1,z, 8,leg+6-up,6, "hide", z > 0 ? -3 : 0);
      for (let i = 0; i < 3; i++) b(PALE, -6,(i%2)*.8-1+up,z+.4+i*2.1, 8,2,1.6, "steel");
    });
    const open = Math.max(s.jaw, s.lift ? 3 : 0, woken > 0 ? 1+woken : 0);
    m.joint(1+s.reach,leg+4+s.rise,2, () => about(m, 0,4, (last ? -20 : woken > 0 ? 3+woken*2 : -14)+s.nod, () => head(m, open, s.hit || s.down, s.worn > 0)));
  });
}

/** The lattice's floor falls to the right as it is seen, so what is to lie level rises with it. */
const level = (x: number): number => x/4;
type Clod = { readonly ink: string; readonly x: number; readonly y: number; readonly z: number; readonly w: number; readonly h: number; readonly d: number; readonly light: number };
/** The earth round the hole he sleeps in: its far rim, its two ends, and its near rim, higher, so that he is in it and not on it. It flies as he is woken (badger-wakes.ts). */
export const CLODS: readonly Clod[] = [
  ...Array.from({ length: 8 }, (_, i): Clod => ({ ink: i%2 ? I.peat : I.furDeep, x: i*5, y: level(i*5)-1, z: 12, w: 5.4, h: 4+(i*7)%3, d: 4, light: -2 })),
  ...[3,8].flatMap((z): Clod[] => [{ ink: I.peat, x: -7, y: level(-7)-1, z, w: 5, h: 4, d: 5, light: -1 }, { ink: I.furDeep, x: 39, y: level(39)-2, z: z-3, w: 5, h: 6, d: 5, light: 0 }]),
  ...Array.from({ length: 11 }, (_, i): Clod => { const u = (i+.5)/11*2-1; return { ink: i%3 === 1 ? I.furDeep : I.peat, x: -10+i*5, y: level(-10+i*5)-2, z: -7+(i%2), w: 5.4, h: 3.6+2.4*(1-u*u)+[0,2.6,.8][i%3]!, d: 5, light: (i*5)%3-1 }; }),
];
/** Asleep in his hole. */
export function asleep(m: Model, about: Turn) {
  const b = m.add.bind(m), earth = (near: boolean) => { for (const c of CLODS) if (c.z < 0 === near) b(c.ink, c.x,c.y,c.z, c.w,c.h,c.d, "rock", c.light); };
  earth(false);
  for (let i = 0; i < 7; i++) b(I.coal, -2+i*6,level(-2+i*6)-1,1, 6,2,12, "rock");
  about(m, 20,4, -11, () => {
    b(HIDE, 7,2,1, 27,9,13, "hide");
    b(HIDE, 9,11,2, 22,5,11, "hide");
    b(HIDE, 12,16,3, 16,3.4,9, "hide");
    b(HIDE, 16,19.4,4, 9,1.8,7, "hide", 1);
    b(PALE, 33,5,5, 5,4,4, "hide");
    m.joint(4,4,-1, () => head(m, 0, true, false));
    b(DARK, -8,1.4,-3, 12,3.4,5, "hide");
    for (let i = 0; i < 3; i++) b(PALE, -14,1.4,-3+i*1.8, 7,1.6,1.4, "steel");
  });
  earth(true);
  for (const [x,z,n] of [[-15,-3,2.4],[46,-4,2.8],[-13,3,1.8]] as const) b(I.furDeep, x,level(x),z, n,n,n, "rock");
}
