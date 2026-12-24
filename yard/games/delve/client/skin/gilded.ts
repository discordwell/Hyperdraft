// The King in gold (2026-12-24, the coordinator: "a small old man in far too much gold; pieces come off, and more of him shows
// with each"). All of it hangs on him like a bell: three rows of plates from his chest to the floor, a plate and a dish on
// each shoulder, two more crowns on his own, and in front the breastplate with the dark field his number stands on. Under it he
// is thin, in his shirt and slippers, on a step that the lowest row hides. With that row on he goes as a bell would: he rocks
// on its rim and does not bend.

import { INK as I } from "../skin.tsx";
import { STILL, type Blow } from "./foes.ts";
import { crown, kingsHead } from "./kings-head.ts";
import type { Model } from "./voxels.ts";
import { about, swung } from "./walker.ts";

/** What he has on, as it comes off: the first of them first. */
export const GILT = ["crowns", "dish-near", "dish-far", "skirt", "shoulder-near", "belly", "shoulder-far", "chest", "breast"] as const;
export type Gilt = (typeof GILT)[number];
/** How many of them he has on with `n` left of a number that is `whole` with nothing off it (2026-12-24, as asked: by how much of it is gone). The least that comes off it takes the crowns; the breastplate stays while there is a number for it. */
export const giltAt = (n: number, whole: number): number => (n <= 0 ? 0 : 1+Math.floor((GILT.length-1)*Math.min(1, n/Math.max(1, whole))));
const has = (on: number, piece: Gilt): boolean => on >= GILT.length-GILT.indexOf(piece);

/** The middle of his feet, how high the step under him is, and where his neck is over his soles. */
const MID = 7, STEP = 3, NECK = 24;
/** How far each part of him comes down as his knees give, of all of it, and how far the bell and he are out from his middle where they stand. */
const GIVES = { belly: .45, chest: .8 } as const, RIM = { skirt: 24, belly: 18, own: 6 } as const;
/** The two crowns that stand on his own are his own again, so much smaller; on him, and off him. */
const LESSER = .8;
/** Out of the lowest row he stands where the front of that was, so many cells nearer to us, or he would hang over his shadow: a drawing goes straight down for this much to the right of each. */
const NEARER = 15, STRAIGHT = 5/8;
/** Down so far (cells) he sits. */
const SITS = 7;

/** How he stands with `on` of it on him: raised, tipped so far and about which end of what he stands on. */
function stance(s: Blow, on: number) {
  const bell = has(on, "skirt"), rim = bell ? RIM.skirt : has(on, "belly") ? RIM.belly : RIM.own, tip = s.tilt*(bell ? .55 : 1)+(bell ? s.stride*.16 : 0);
  return { bell, tip, foot: bell ? STEP : 0, at: MID+rim*Math.max(-1, Math.min(1, tip/5)) };
}
/** The middle of the breastplate's face, from his own corner. */
const FACE = { x: MID, y: 18.5 } as const;
/** How far the dark field for his number is, in cells to the right and down, from where it is as he stands with all of it on; and how far round it has gone, in degrees. */
export function fieldAt(s: Blow = STILL, on: number = GILT.length): { readonly x: number; readonly y: number; readonly turn: number } {
  const { tip, foot, at } = stance(s, on), [x, y] = swung([FACE.x, foot+FACE.y-s.low*GIVES.chest], [at, 0], tip);
  return { x: x-FACE.x, y: STEP+FACE.y-y-s.up+(x-FACE.x)/4+(foot === 0 ? NEARER*(.5+STRAIGHT/4) : 0), turn: tip };
}

/** The dark field as he stands with all of it on, in parts of his height: its middle from the middle of his feet to the right and up, how wide and high it is, and how far (degrees) it leans down to the right. */
export const FIELD = { x: -7/71, y: 28.5/71, w: 17.2/71, h: 8.4/71, lean: 14 } as const;

const plate = (m: Model, ink: string, x: number, y: number, z: number, w: number, h: number, d: number, light = 0) => {
  m.add(ink, x,y,z, w,h,d, "steel", light);
  m.add(I.brass, x-.6,y,z-.6, w+1.2,1.4,d+1.2, "steel", -1);
};
/** A row of plates that hang side by side round him: `w` wide about his middle, `d` deep, `n` of them in front. */
function row(m: Model, y: number, w: number, h: number, z: number, d: number, n: number, odd: 0 | 1 = 0) {
  const b = m.add.bind(m), each = w/n, left = MID-w/2, sides = Math.max(2, Math.round(d/each)), light = (i: number) => (i+odd)%2 === 0;
  b(I.brass, left,y+1,z+1, w,h-1,d-2, "steel", -3);
  for (let i = 0; i < n; i++) b(light(i) ? I.gold : I.crown, left+i*each+.25,y+(light(i) ? 0 : 1.2),z, each-.5,h-1,2, "steel", light(i) ? 0 : -1);
  for (let i = 0; i < sides; i++) b(light(i) ? I.crown : I.gold, left+w-1.6,y+(light(i) ? 1.2 : 0),z+i*d/sides+.25, 2,h-1,d/sides-.5, "steel");
  b(I.gold, left-.8,y+h-1.6,z-.8, w+1.6,2,d+1.6, "steel", 1);
}
/** A dish off his table, on its edge. */
function dish(m: Model, x: number, y: number, z: number, wide: number) {
  for (let i = 0; i < wide; i += 1.5) {
    const w = 2*Math.sqrt(Math.max(0, (wide/2)**2-(i+.75-wide/2)**2));
    m.add(I.crown, x-w/2,y-wide/2+i,z, w,1.5,2, "steel", -1);
    if (w > 7) m.add(I.gold, x-w/2+2.4,y-wide/2+i,z-.7, w-4.8,1.5,1, "steel");
  }
}
const DISH = 15;
const breast = (m: Model, x: number, y: number, z: number) => {
  plate(m, I.gold, x,y,z, 20,12,4, 1);
  m.add(I.peat, x+1.4,y+2.4,z-.6, 17.2,8.2,1, "hide", -1);
};

/** His arm from its shoulder down, his hand in a gauntlet much too large while he has gold on his chest. `long`: how much further it reaches. */
function arm(m: Model, x: number, y: number, z: number, degrees: number, long: number, gold: boolean) {
  const reach = 11+Math.max(0, long);
  about(m, x,y, degrees, () => {
    m.add(I.furPale, x-2,y-reach,z, 4,reach+1,5, "weave");
    if (!gold) return m.add(I.slate, x-2,y-reach-3.4,z, 4,3.4,4, "rock");
    plate(m, I.gold, x-4.5,y-reach-8,z-2.5, 9,8,9);
    for (let i = 0; i < 3; i++) m.add(I.brass, x-4+i*3,y-reach-8.8,z-3, 2.2,2,10, "steel", 1);
  });
}

/** He with `on` pieces of his gold on him. `bare`: without his own crown; `shut`: his eyes are. */
export function gilded(m: Model, s: Blow = STILL, on: number = GILT.length, { bare = false, shut = false }: { readonly bare?: boolean; readonly shut?: boolean } = {}) {
  const b = m.add.bind(m), { bell, tip, foot, at } = stance(s, on), sits = s.low >= SITS, neck = foot+NECK-s.low;
  m.joint(bell ? 0 : NEARER*STRAIGHT,0,bell ? 0 : -NEARER, () => about(m, at,0, tip, () => {
    // His own thin legs, in slippers.
    if (sits) for (const x of [1, 9]) { b(I.slate, x,.4,-7, 2.6,3,9, "rock"); b(I.wine, x-1.4,-.2,-10, 5,5.4,3, "weave"); }
    else if (!bell) for (const [x, way] of [[3.3, 1], [10.3, -1]] as const) about(m, x,10, way*s.stride, () => { b(I.slate, x-1.3,2,3, 2.6,8.6-s.low,3, "rock"); b(I.wine, x-4.8,0,0, 7,3,7, "weave"); });
    // Up in the air with all of it, he has only them under him.
    else if (s.up > 3) for (const x of [2, 9]) { const long = Math.min(9, s.up-2); b(I.slate, x,-long,3, 2.6,long+1,3, "rock"); b(I.wine, x-3.4,-long-2,0, 7,3,7, "weave"); }
    const hem = Math.max(1, foot+7-s.low);
    b(I.furPale, -1,hem,1, 16,5,9, "weave");
    b(I.furPale, 0,hem+4,1.5, 14,neck-hem-4,8, "weave");
    // An arm that hangs is under the plates; one that is up is out before them.
    const gold = has(on, "chest"), shoulder = neck-1;
    arm(m, 16.5,shoulder, s.bend > 12 ? -4 : 2, s.bend, 0, gold && s.bend > 12);
    if (bell) row(m, 0, 50,10, -9,24, 7);
    if (has(on, "belly")) row(m, foot+6-s.low*GIVES.belly, 40,9, -7,20, 6, 1);
    const chest = foot-s.low*GIVES.chest;
    if (gold) row(m, chest+13, 30,9, -5,16, 5);
    if (has(on, "breast")) breast(m, MID-10,chest+12,-8);
    if (has(on, "shoulder-near")) plate(m, I.crown, -9,chest+20,-2, 10,4,12);
    if (has(on, "shoulder-far")) plate(m, I.crown, 14,chest+20,-2, 10,4,12);
    if (has(on, "dish-near")) dish(m, -10,chest+25,-3, DISH);
    if (has(on, "dish-far")) dish(m, 24,chest+25,-1, DISH);
    arm(m, -2,shoulder, s.arm > 12 || s.arm < -12 ? -13 : 2, s.arm, -s.hand, gold && Math.abs(s.arm) > 12);
    m.joint(1+s.reach,neck+s.rise,-1, () => about(m, 5,0, s.nod-tip*.6, () => {
      kingsHead(m, { bare, shut });
      // What only stands on his crown is thrown up as his head goes back.
      if (has(on, "crowns")) for (const [i, x, turn] of [[0, -2.6, 9], [1, .6, -10]] as const) {
        const y = 11+3.4*i+Math.max(0, s.nod)*(.1+.12*i);
        about(m, x+8,y, turn+Math.max(0, s.nod)*.3*(i ? 1 : -1), () => m.joint(x,y,i-1, () => m.sized(LESSER, () => crown(m))));
      }
    }));
  }));
}

/** What flies off him, each about its own middle and turned so many degrees: a plate, a coin, a ring, a dish, a crown, his breastplate. */
export const LOOSE = ["plate", "coin", "ring", "tile", "dish", "crown", "breast"] as const;
export type Loose = (typeof LOOSE)[number];
/** What comes off with each piece of `GILT`: the piece itself where it is one thing, and of a row some of its plates. */
export const COMES_OFF: Readonly<Record<Gilt, readonly Loose[]>> = {
  crowns: ["crown", "crown"], "dish-near": ["dish"], "dish-far": ["dish"], skirt: ["plate", "plate", "tile", "plate", "tile"], "shoulder-near": ["tile", "plate"],
  belly: ["plate", "tile", "plate", "tile"], "shoulder-far": ["tile", "plate"], chest: ["plate", "tile", "plate"], breast: ["breast"],
};
export function loose(m: Model, what: Loose, degrees: number, lies: boolean) {
  const b = m.add.bind(m);
  about(m, 0,0, degrees, () => {
    if (what === "crown") return m.joint(-6.4,lies ? 0 : -6,-5, () => m.sized(LESSER, () => crown(m)));
    if (what === "dish") { if (lies) { b(I.crown, -7,0,-6, 14,1.4,12, "steel", -1); b(I.gold, -4.4,1,-3.6, 8.8,1,7.2, "steel"); } else dish(m, 0,0,-1, DISH); return; }
    if (what === "breast") { if (lies) { b(I.gold, -10,0,-6, 20,3,12, "steel", 1); b(I.peat, -8.6,2.4,-4, 17.2,1,8, "hide", -1); } else breast(m, -10,-6,-2); return; }
    if (what === "ring") { b(I.gold, -3,lies ? 0 : -3,-2, 6,lies ? 1.6 : 6,lies ? 5 : 1.6, "steel"); b(I.peat, -1.4,lies ? .8 : -1.4,lies ? -.8 : -2.6, 2.8,lies ? 1 : 2.8,2, "steel", -1); return; }
    const [w, h] = what === "plate" ? [6, 8] : what === "tile" ? [5, 5] : [4, 4], ink = what === "tile" ? I.crown : I.gold;
    if (lies) plate(m, ink, -w/2,0,-h/2, w,1.6,h); else plate(m, ink, -w/2,-h/2,-1, w,h,1.8);
  });
}
