// The Badger's body (2026-12-24, as asked: three in black, and this one taken): a back like a mound, a long striped nose
// near the floor, his claws held out before him. Each time he has been woken his hackles stand higher and his mouth is
// wider open. Asleep he lies level in the hole he has dug, his nose on his paws, its earth higher on the near side.

import { INK as I } from "../skin.tsx";
import type { Going } from "./foes.ts";
import { legAt } from "./joints.ts";
import type { Model } from "./voxels.ts";

type Turn = (m: Model, x: number, y: number, deg: number, build: () => void) => void;
type Held = Going & { readonly hit: boolean; readonly down: boolean; readonly lift: boolean };

const HIDE = I.slate, DARK = I.coal, PALE = I.rime;

/** His head about the joint of his neck, his nose to her: a white stripe between two black ones. */
function head(m: Model, open: number, shut: boolean) {
  const b = m.add.bind(m), long = 14;
  b(PALE, -long,0,0, long+6,8,10, "hide");
  b(DARK, 4-long,3,-1, long+2,3,1, "hide");
  for (const z of [0,7]) b(DARK, 4-long,8,z, long+2,1,3, "hide");
  b(PALE, 2-long,8,3, long+4,1.6,4, "hide");
  b(I.furDeep, -long-3,2,2, 4,4,6, "hide");
  for (const z of [-1,8]) b(DARK, 2,8,z, 4,4,3, "hide");
  b(PALE, 2,11,-1, 4,1.4,3, "hide");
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
  about(m, 28,leg, woken*3+s.tilt*.6, () => {
    b(HIDE, 1,leg,0, 31,11,15, "hide");
    b(HIDE, 3,leg+11,1, 28,5,13, "hide");
    b(HIDE, 8,leg+16,2, 20,4,11, "hide");
    b(HIDE, 13,leg+20,3, 11,2,9, "hide", 1);
    b(DARK, 1,leg-1,-.6, 30,4,14, "hide");
    b(PALE, 31,leg+9,5, 6,5,5, "hide");
    if (woken > 0) for (let i = 0; i < 8; i++) b(i%2 ? I.ash : I.slateLight, 2+i*3.4,leg+16,1, 1.8,3+woken*3*(1-Math.abs(i-2.8)/8),7, "hide", i%2);
    for (const z of [10,-2]) legAt(m, s, z > 0 ? "far front" : "front", 5,leg+4, (z < 0 ? 24+woken*8 : -4)+(z < 0 ? 1 : .6)*(s.arm+s.stride*.5), (up) => {
      b(DARK, 1,up-1,z, 8,leg+6-up,6, "hide", z > 0 ? -3 : 0);
      for (let i = 0; i < 3; i++) b(PALE, -6,(i%2)*.8-1+up,z+.4+i*2.1, 8,2,1.6, "steel");
    });
    const open = Math.max(s.jaw, s.lift ? 3 : 0, woken > 0 ? 1+woken : 0);
    m.joint(1+s.reach,leg+4+s.rise,2, () => about(m, 0,4, (woken > 0 ? 3+woken*2 : -14)+s.nod, () => head(m, open, s.hit || s.down)));
  });
}

/** Asleep in his hole. The lattice's floor falls to the right as it is seen, so what is to lie level rises with it. */
export function asleep(m: Model, about: Turn) {
  const b = m.add.bind(m), level = (x: number): number => x/4;
  // The far rim of the hole and its two ends, and its dark.
  for (let i = 0; i < 8; i++) b(i%2 ? I.peat : I.furDeep, i*5,level(i*5)-1,12, 5.4,4+(i*7)%3,4, "rock", -2);
  for (const z of [3,8]) { b(I.peat, -7,level(-7)-1,z, 5,4,5, "rock", -1); b(I.furDeep, 39,level(39)-2,z-3, 5,6,5, "rock"); }
  for (let i = 0; i < 7; i++) b(I.coal, -2+i*6,level(-2+i*6)-1,1, 6,2,12, "rock");
  about(m, 20,4, -11, () => {
    b(HIDE, 7,2,1, 27,9,13, "hide");
    b(HIDE, 9,11,2, 22,5,11, "hide");
    b(HIDE, 12,16,3, 16,3.4,9, "hide");
    b(HIDE, 16,19.4,4, 9,1.8,7, "hide", 1);
    b(PALE, 33,5,5, 5,4,4, "hide");
    m.joint(4,4,-1, () => head(m, 0, true));
    b(DARK, -8,1.4,-3, 12,3.4,5, "hide");
    for (let i = 0; i < 3; i++) b(PALE, -14,1.4,-3+i*1.8, 7,1.6,1.4, "steel");
  });
  // The near rim, higher, so that he is in it and not on it.
  for (let i = 0; i < 11; i++) { const u = (i+.5)/11*2-1; b(i%3 === 1 ? I.furDeep : I.peat, -10+i*5,level(-10+i*5)-2,-7+(i%2), 5.4,3.6+2.4*(1-u*u)+[0,2.6,.8][i%3]!,5, "rock", (i*5)%3-1); }
  for (const [x,z,n] of [[-15,-3,2.4],[46,-4,2.8],[-13,3,1.8]] as const) b(I.furDeep, x,level(x),z, n,n,n, "rock");
}
