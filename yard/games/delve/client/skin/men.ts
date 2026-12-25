// The working men of the hill, each with a body of his own (2026-12-24, as asked: "In black each one is somebody now, and
// each does his job as he stands there"). What a man does in the fight he does with the very thing he carries here.

import { INK as I } from "../skin.tsx";
import { about, legAt, over, shut, type Body, type Stance } from "./joints.ts";
import { king } from "./king-body.ts";
import { boardIn } from "./slate.ts";
import { load } from "./taken.ts";
import type { Model } from "./voxels.ts";

const within = (n: number) => Math.max(0, Math.min(1, n));

/** An arm that rests raised by `arm`, its tool tipped back from upright by `lean`: how long the two are, and where its shoulder is from the hips. */
type Raised = { readonly arm: number; readonly lean: number; readonly long: number; readonly haft: number; readonly from: readonly [x: number, y: number] };
/** How deep a tool goes into the ground. */
const BITES = 4;
/**
 * What a blow makes of such an arm: up from there as he winds up, all the way down as he strikes, as every blow (foes.ts)
 * has it for one that hangs. What he strikes into the ground goes in by its head and no deeper; as he goes over on his
 * back it lies beyond his hand.
 */
function poised(s: Stance, { arm, lean, long, haft: tool, from: [x, y] }: Raised, hip: number) {
  // As he leans into his walk it stays up.
  const down = s.legs === undefined ? within(-s.tilt/10) : 0, blow = Math.max(down, within(Math.abs(s.wrist)/150)), lies = over(s);
  const hangs = Math.max(down, within(-s.arm/40));
  let a = Math.max(s.arm, arm)*(1-hangs)+s.arm*hangs;
  const angle = (lean*(1-blow)+(s.arm+s.wrist)*blow)*(1-lies)-6*lies, wrist = angle-a;
  if (s.spin === 0) {
    const turn = Math.PI/180, tilt = s.tilt*turn;
    const head = () => hip+y*Math.cos(tilt)-x*Math.sin(tilt)-long*Math.cos(tilt+a*turn)+tool*Math.cos(tilt+(a+wrist)*turn);
    for (let i = 0; i < 40 && head() < -BITES; i++) a += 2;
  }
  return { arm: a, wrist };
}
/** The Foreman's arm and hammer as he sets its block down or stands by it (hauls.ts): so that the block is there, however he leans over it. */
function reaches(s: Stance, { long, haft: tool, from: [x, y], arm }: Pick<Raised, "arm" | "long" | "haft" | "from">, hip: number, { ahead, up }: { readonly ahead: number; readonly up: number }) {
  const turn = Math.PI/180, tilt = s.tilt*turn, rest = arm*turn;
  const shoulder = { x: x*Math.cos(tilt)+y*Math.sin(tilt), y: hip+y*Math.cos(tilt)-x*Math.sin(tilt) };
  const to = { x: x-long*Math.sin(rest)-ahead-shoulder.x, y: up-s.up-shoulder.y }, far = Math.min(long+tool-.2, Math.hypot(to.x, to.y));
  const upper = Math.atan2(-to.x, -to.y)+Math.acos(Math.max(-1, Math.min(1, (long**2+far**2-tool**2)/(2*long*far))));
  const lower = Math.atan2(to.x+long*Math.sin(upper), to.y+long*Math.cos(upper));
  return { arm: upper/turn-s.tilt, wrist: (lower > Math.PI/2 ? lower-2*Math.PI : lower)/turn-upper/turn };
}
/** His two legs about the hips: their left edges, how wide, and how high the hips are. */
function legs(m: Model, s: Stance, lefts: readonly [number, number], w: number, hip: number, ink: string) {
  lefts.forEach((x, i) => legAt(m, s, i ? "far" : "near", x+w/2,hip, i ? -s.stride : s.stride, up => {
    m.add(ink, x,2+up,1, w,Math.max(1,hip-1-up),6, "weave");
    m.add(I.peat, x-1,up,-2, w+1,4,9, "hide");
    m.add(I.oak, x-1,3+up,-2, w+1,1,9, "grain");
    m.add(I.coal, x-1,up,-2, w+1,1,9);
  }));
}
type Eyes = "open" | "lit" | "slits";
function eyes(m: Model, s: Stance, x: number, y: number, z: number, are: Eyes) {
  for (const i of [0, 5]) {
    if (shut(s)) m.add(I.key, x+i,y,z, 3,1,1);
    else if (are === "slits") m.add(I.eye, x+i,y-.4,z, 3.4,1.8,1, "glass");
    else if (are === "lit") m.add(I.litEye, x+i,y,z, 2,2,1, "glass");
    else {
      m.add(I.eye, x+i,y-1,z, 3,2,1);
      m.add(I.key, x+i,y-1,z-.4, 1.6,2.6,1);
    }
  }
}
/** The head of a pick, `half` to each side of its haft, its points hanging. */
function pickHead(m: Model, half: number, thick: number) {
  m.add(I.iron, -half*.55,0,-thick/2, half*1.1,thick,thick, "steel");
  for (const d of [-1, 1]) {
    m.add(I.iron, d < 0 ? -half*.85 : half*.45,-thick*.55,-thick/2, half*.4,thick,thick, "steel");
    m.add(I.rime, d < 0 ? -half : half*.78,-thick*1.4,-thick/2+.4, half*.22,thick*1.1,thick*.8, "steel");
  }
  m.add(I.brass, -2,-1,-thick/2-1, 4,thick+2,thick+2, "steel");
}
function haft(m: Model, from: number, to: number, w: number) {
  m.add(I.oak, -w/2,from,-w/2, w,to-from,w, "grain");
  m.add(I.ash, -w/2-.3,from+1,-w/2-.3, w+.6,5,w+.6, "weave");
}

/** The Digger: low and broad under a straw hat wider than he is, his pick up over it, and on his back what he has dug, a lump for each ore. */
function digger(m: Model, s: Stance, empty: boolean) {
  const hip = 7-s.low, neck = hip+12, b = m.add.bind(m);
  legs(m, s, [-1,10], 7, hip, I.trouser);
  about(m, 8,hip, s.tilt, () => {
    const ore = Number(/^ore-(\d)$/.exec(s.doing)?.[1] ?? 0);
    if (ore > 0) {
      b(I.furDeep, 17,hip-1,2, 11,12,11, "weave");
      b(I.wood, 16,hip+10,1, 13,2,13, "grain");
      for (let i = 0; i < ore; i++) b(I.bluesilver, 17+(i%2)*6,hip+12+5*Math.floor(i/2),3+(i%2)*3, 6,6,6, "glass", i%3);
      b(I.furDeep, 3,hip+2,-2.4, 3,10,1, "hide");
    }
    b(I.furPale, 0,hip,0, 17,12,10, "weave");
    b(I.furPale, -2,hip+1,-2, 17,7,8, "weave");
    b(I.peat, -2.4,hip,-2.4, 18,2,12, "hide");
    b(I.crown, 4,hip,-3, 3,2,1, "steel");
    about(m, 18,neck-2, s.arm*.5, () => {
      b(I.furPale, 16,neck-10,0, 5,9,6, "weave");
      b(I.furDeep, 16,neck-13,-1, 5,4,6, "hide");
    });
    b(I.copper, -1,neck-2,-1, 18,3,11, "weave");
    m.joint(s.reach,neck,0, () => about(m, 7,0, s.nod-s.tilt*.6, () => {
      b(I.mane, 1,-1,-2, 13,12,11, "weave");
      b(I.skin, 1,-3,-4, 10,13,3, "hide");
      b(I.peat, 0,3,-4.4, 12,4,12, "weave");
      eyes(m, s, 1.6,4.4,-5.4, "slits");
      b(I.furDeep, 1,-4,-5, 9,3,2, "hide");
      b(I.skin, 4.6,-.6,-6.4, 3.4,3.4,3, "hide", -1);
      b(I.beard, -7,10,-5, 28,2,22, "weave");
      b(I.ash, -7,10,-5.4, 28,1,1, "weave");
      b(I.beard, 1,12,0, 13,4,12, "weave");
      b(I.scarf, .6,12,-.4, 14,2,13, "weave");
    }));
    const p = poised(s, { arm: 138, lean: 16, long: 14, haft: 21, from: [-9,9] }, hip);
    about(m, -1,neck-3, p.arm, () => {
      b(I.furPale, -3,neck-15,-7, 5,13,6, "weave");
      m.joint(-.5+s.hand+s.reach,neck-17+s.rise,-5, () => {
        if (!empty) about(m, 0,0, p.wrist, () => {
          haft(m, -7,22, 2.4);
          m.joint(0,21,0, () => pickHead(m, 14,4));
        });
        b(I.furDeep, -3,-2.4,-3, 5.4,5,5, "hide");
      });
    });
  });
}

/** A Great Digger's mattock from his grip up, its haft `long`. The King's own has his cloth on it, gold down the middle, its foot cut in two. */
function mattock(m: Model, long: number, kings: boolean) {
  const b = m.add.bind(m);
  haft(m, -8,long, 3);
  m.joint(0,long-1,0, () => {
    b(I.iron, -11,0,-3, 20,5,6, "steel");
    b(I.iron, -14,-7,-4, 5,12,8, "steel");
    b(I.rime, -14.4,-10,-4.4, 4,4,9, "steel");
    b(I.iron, 8,-3,-2, 5,7,4, "steel");
    b(I.brass, -3,-1.4,-4, 6,8,8, "steel");
  });
  if (!kings) return;
  b(I.mantle, 1.6,long-20,-1, 14,13,1.6, "weave");
  b(I.gold, 1.6,long-15,-1.4, 14,3,2.2, "weave");
  for (const y of [long-20,long-11]) b(I.mantle, 15,y,-1, 5,4,1.6, "weave");
}
/**
 * A Great Digger: a mole of a man, a hump and no neck, a wedge of rock for a hat, and his mattock across the whole of him.
 * The King's own stands with it upright, and wears his cloth down his back (2026-12-23, as asked: "one thing about him that
 * says so (what a digger of the King's would carry, not a crown)").
 */
const greatDigger = (kings: boolean): Body => (m, s, empty) => {
  const hip = 5-s.low, top = hip+22, b = m.add.bind(m);
  legs(m, s, [0,15], 8, hip, I.trouser);
  about(m, 12,hip, s.tilt, () => {
    b(I.tile, -1,hip,-1, 26,12,14, "weave");
    b(I.tile, 1,hip+12,0, 23,6,13, "weave");
    b(I.tile, 5,hip+18,1, 16,4,11, "weave", 1);
    b(I.peat, -1.4,hip,-1.6, 27,3,15, "hide");
    b(I.crown, 9,hip,-2.4, 4,3,1, "steel");
    if (kings) {
      for (const [y,h,z,d] of [[-.4,13,-1.8,16.4],[12,6.6,-.6,14.2],[18,4.8,.4,12.2]] as const) b(I.mantle, 10,hip+y,z, 9,h,d, "weave");
      for (const [y,h,z,d] of [[-.6,13.4,-2.2,17],[12,7,-1,15],[18,5.2,0,13]] as const) b(I.gold, 13.4,hip+y,z, 2,h,d, "weave");
    }
    const arm = kings ? 15 : 18, long = kings ? 24 : 39, p = poised(s, { ...(kings ? { arm: 152, lean: 6 } : { arm: 158, lean: 72 }), long: arm, haft: long+6, from: [-12,16] }, hip);
    // Without a cloth to hold up he has both hands on it.
    about(m, 24,top-6, kings ? s.arm*.5 : Math.max(0, p.arm-20)*.95, () => {
      b(I.tile, 22,top-19,0, 6,14,7, "weave");
      b(I.furDeep, 21,top-23,-1, 8,6,8, "hide");
    });
    m.joint(-5+s.reach,hip+7,-4, () => about(m, 7,0, s.nod-s.tilt*.6, () => {
      b(I.peat, 0,0,0, 13,10,10, "weave");
      b(I.furPale, 0,-1,-1.4, 11,9,2, "hide");
      b(I.greyHair, 0,-4,-2, 10,5,3, "hide");
      b(I.peat, 0,4,-1.8, 12,4,2, "weave");
      eyes(m, s, 1,5.4,-2.6, "slits");
      b(I.furDeep, 4,2,-2.4, 3,2,1.4, "hide");
      b(I.granite, -3,9,-3, 18,4,14, "rock");
      b(I.granite, -1,13,-1, 13,3,10, "rock", 1);
      b(I.stone, 1,16,1, 8,2,6, "rock", 1);
      b(I.rime, 3,18,2, 4,2,3, "rock");
    }));
    about(m, 0,top-6, p.arm, () => {
      b(I.tile, -4,top-5-arm,-8, 7,arm,7, "weave");
      m.joint(-.5+s.hand+s.reach,top-6-arm+s.rise,-5, () => {
        if (!empty) about(m, 0,0, p.wrist, () => mattock(m, long, kings));
        b(I.furDeep, -4,-3,-3.4, 8,6,7, "hide");
      });
    });
  });
};

/** The stones on the Hod-carrier's back while none of his lie on the course. */
export const HOD_FULL = 10;
/** The Hod-carrier: bent double, his stick to the ground, and a tower of stones on his back, one gone from the top of it for each that lies on the course (`tower-7`). */
function hodCarrier(m: Model, s: Stance, empty: boolean) {
  const hip = 11-s.low, b = m.add.bind(m), left = Number(/^tower-(\d+)$/.exec(s.doing)?.[1] ?? HOD_FULL);
  legs(m, s, [4,13], 5, hip, I.trouser);
  about(m, 11,hip, s.tilt, () => {
    b(I.pack, 4,hip-1,0, 15,7,9, "weave");
    b(I.pack, 0,hip+4,-1, 17,6,10, "weave");
    b(I.pack, -5,hip+8,-1, 17,6,10, "weave");
    b(I.peat, 3.6,hip-1,-.6, 16,2,10, "hide");
    // The hod: a floor and a back of planks.
    b(I.oak, 3,hip+13,0, 21,2,14, "grain");
    for (const z of [1,11]) b(I.oak, 20,hip+3,z, 2.4,36,2.4, "grain");
    for (const y of [8,22,34]) b(I.oak, 20.4,hip+y,1, 1.6,2,12, "grain");
    const rows = [[2,19,0],[-2,21,1],[1,18,2],[-5,21,3],[-2,16,1]] as const;
    rows.forEach(([x,w,seed], i) => {
      if (left > 2*i) b(I.stone, x+w*.55,hip+15+7*i,1, w*.45,6.6,12, "rock", seed+1);
      if (left > 2*i+1) b(I.stone, x,hip+15+7*i,0, w*.55-.4,6.6,13, "rock", seed);
    });
    // The rope over what is in it.
    const high = 7*Math.floor(left/2);
    if (left > 1) {
      b(I.ash, 6,hip+15,-.7, 2,high,1, "weave");
      b(I.ash, 6,hip+14.6+high,-.7, 2,1,14, "weave");
    }
    m.joint(-13+s.reach,hip+4,-2, () => about(m, 9,3, s.nod-s.tilt*.6, () => {
      b(I.furDeep, 0,0,0, 11,10,10, "weave");
      b(I.skin, -.6,-1,-1, 9,8,2, "hide");
      b(I.furDeep, -2,7,-2, 13,3,12, "hide");
      eyes(m, s, 0,4,-2, "open");
      b(I.lips, 2,0,-1.6, 4,1,1);
      b(I.skin, 3,2,-2.6, 3,2.4,2, "hide", -1);
    }));
    about(m, -2,hip+11, s.arm, () => {
      b(I.pack, -4,hip+1,-6, 5,11,5, "weave");
      m.joint(-7+s.hand+s.reach,hip+1+s.rise,-6, () => {
        if (!empty) about(m, 0,0, s.wrist, () => {
          haft(m, -hip-1,9, 2.4);
          b(I.oak, -3,8,-2, 7,2.4,3, "grain");
          b(I.iron, -1.6,-hip-1,-1.6, 3.2,3,3.2, "steel");
        });
        b(I.pack, 1,-1,0, 5,4,4, "weave");
        b(I.furDeep, -2,-2,-2.4, 5,5,5, "hide");
      });
    });
  });
}

/** Where the Horn-blower's lips go to his horn. */
const LIPS = { x: -6, y: 18 } as const;
/** The horn about its mouthpiece: down a thin pipe to the ground, round, and up and up, wider and wider, to a mouth as high as a door. */
function greatHorn(m: Model) {
  const b = m.add.bind(m), foot = -LIPS.y;
  b(I.gold, -.4,-1.6,-1.6, 3,3.2,3.2, "steel");
  b(I.brass, -2.4,-1,-1, 2.6,2,2, "steel");
  b(I.brass, -2.4,foot+3,-1, 2,LIPS.y-3,2, "steel");
  b(I.gold, -9,foot,-1.6, 9,3.4,3.4, "steel");
  // The bell, from its foot up.
  const n = 9, long = 40;
  for (let j = 0; j < n; j++) {
    const u = j/n, w = 3+u*u*12;
    b(j%2 ? I.gold : I.brass, -8.6-w/2-u**3*5,foot+1+long*u,-w/2, w,long/n+.6,w, "steel");
  }
  b(I.gold, -23,foot+1+long,-8.4, 18,3,16.8, "steel");
  b(I.coal, -21.6,foot+3.4+long,-7, 15,1,14);
  b(I.scarf, -11.4,foot+15,-2.6, 5.4,2,5.4, "weave");
}
/** The Horn-blower: a small man beside a horn far taller than he is. It stands on the ground, and he goes to it: he leans to its pipe, and its mouth tips over to her. */
function hornBlower(m: Model, s: Stance, empty: boolean) {
  const hip = 7-s.low, neck = hip+11, b = m.add.bind(m), calls = s.doing === "horn" && !shut(s);
  // How far a blow of his has it over, from a call to right in her face.
  const blast = within((s.arm-40)/60)*within((6-s.tilt)/18), leans = calls ? Math.max(0, 13+Math.min(0, s.tilt)) : 0;
  const blows = calls || blast > .5;
  const over = Math.max(calls ? 15 : 0, blast*58);
  legs(m, s, [0,6], 5, hip, I.furDeep);
  about(m, 5,hip, s.tilt-leans, () => {
    b(I.copper, -1,hip-2,-.6, 13,5,9, "weave");
    b(I.copper, 0,hip+3,0, 11,8,8, "weave");
    b(I.ash, -1.4,hip-2,-1, 14,1.6,10, "steel");
    b(I.peat, -.4,hip+3,-.6, 12,2,9, "hide");
    b(I.mantle, -1,neck-2,-1, 13,3,10, "weave");
    about(m, 12,neck-2, s.arm*.6, () => {
      b(I.copper, 11,neck-10,0, 4,9,5, "weave");
      b(I.furDeep, 11,neck-13,-1, 4,4,5, "hide");
    });
    m.joint(s.reach,neck,0, () => about(m, 5,0, s.nod-(s.tilt-leans)*.6, () => {
      b(I.brass, -.6,0,0, 12,10,10, "weave");
      b(I.mask, 0,0,-1, 9,8,2, "rock");
      b(I.folkDeep, 0,3,-1.4, 9,3,1, "steel");
      eyes(m, s, 0,4,-2.4, "lit");
      b(I.oak, -3,8,-3, 15,2,14, "grain");
      b(I.ash, 10,0,1, 4,8,7, "hide");
      // His cheeks, and his lips at the pipe.
      if (blows) {
        b(I.mask, -1.6,-.4,-2.6, 4.4,4,4, "rock");
        b(I.mask, 6,-.4,-2.4, 3.6,4,3, "rock");
      }
    }));
  });
  // On his way he has it up off the ground.
  if (!empty) m.joint(LIPS.x+s.hand,LIPS.y+(s.legs !== undefined ? 3 : blast > 0 ? 3*blast : 0),-5, () => about(m, 0,0, -over, () => greatHorn(m)));
  // His arm goes round it.
  about(m, 5,hip, s.tilt-leans, () => about(m, 0,neck-2, empty ? s.arm : 62+blast*20, () => {
    b(I.copper, -2.4,neck-12,-7, 4.4,11,5, "weave");
    b(I.furDeep, -2.8,neck-15,-8, 5,4.4,6, "hide");
  }));
}

const DIGITS: Readonly<Record<number, readonly string[]>> = {
  1: ["....###....", "...####....", ".######....", ".######....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", "....###....", ".#########.", ".#########.", ".#########."],
  2: ["..#######..", ".#########.", "####...####", "###.....###", "........###", "........###", ".......###.", "......###..", ".....###...", "....###....", "...###.....", "..###......", "###########", "###########", "###########"],
  3: ["..#######..", ".#########.", "####...####", "###.....###", "........###", ".......####", "....######.", "....#####..", "....######.", ".......####", "........###", "###.....###", "####...####", ".#########.", "..#######.."],
  4: ["......####.", ".....#####.", ".....#####.", "....###.##.", "...###.###.", "...###.###.", "..###..###.", ".###...###.", "###....###.", "###########", "###########", "###########", ".......###.", ".......###.", ".......###."],
  5: ["###########", "###########", "###########", "###........", "###........", "########...", "##########.", "###....####", "........###", "........###", "........###", "###.....###", "####...####", ".#########.", "..#######.."],
};
/** On two cut stones, his shoulders like a lintel, and his hammer standing on its head beside him: the Foreman. The number he calls is chalked on the slate he holds up. */
function foreman(m: Model, s: Stance, empty: boolean) {
  const sole = 11, hip = sole+9-s.low, neck = hip+17, b = m.add.bind(m);
  [0, 9].forEach((x, i) => legAt(m, s, i ? "far" : "near", x+3,hip, i ? -s.stride : s.stride, up => {
    b(I.trouser, x,sole+2+up,1, 6,Math.max(1, hip-sole-1-up),6, "weave");
    b(I.peat, x-1,sole+up,-2, 7,4,9, "hide");
    b(I.oak, x-1,sole+3+up,-2, 7,1,9, "grain");
    b(I.coal, x-1,sole+up,-2, 7,1,9);
    b(I.stone, x-2,up,-4, 9,sole,13, "rock", i);
    b(I.ash, x,up,-4.6, 2,sole+4,1, "weave");
    b(I.ash, x,sole-.5+up,-4.6, 2,1,13, "weave");
  }));
  about(m, 7,hip, s.tilt, () => {
    b(I.oak, 0,hip,0, 15,6,8, "weave");
    b(I.oak, -3,hip+6,-1, 21,5,10, "weave");
    b(I.oak, -7,hip+11,-1, 29,6,11, "weave");
    b(I.peat, -.4,hip,-.6, 16,2,9, "hide");
    b(I.crown, 5,hip,-1.4, 4,3,1, "steel");
    for (const x of [-10,17]) {
      b(I.granite, x,neck-2,-2, 9,4,13, "steel");
      b(I.iron, x,neck-2,-2.6, 9,1.4,14, "steel");
    }
    const { n: calls, low } = boardIn(s.doing) ?? { n: 0, low: 0 };
    b(I.oak, 19,neck-4-Math.round(low*.6),3, 6,7,6, "weave");
    b(I.skin, 19,neck+2-low,2, 6,5,6, "hide");
    m.joint(16,neck+5-low,2, () => {
      b(I.oak, 0,0,0, 15,19,2, "grain");
      b(I.key, 1,1,-1, 13,17,1);
      DIGITS[calls]?.forEach((row, y) => { for (const run of row.matchAll(/#+/g)) b(I.lamp, 2+run.index,16-y,-2, run[0].length,1,1, "hide", 2); });
    });
    m.joint(2+s.reach,neck,0, () => about(m, 5,0, s.nod-s.tilt*.6, () => {
      b(I.crown, 0,0,0, 11,9,9, "weave");
      b(I.furPale, 0,0,-1, 9,8,2, "hide");
      eyes(m, s, 1,5,-2, "open");
      b(I.greyHair, -1,-6,-2.4, 11,8,3, "hide");
      b(I.beard, 1,-9,-2.4, 7,4,3, "hide");
      b(I.furPale, 4,2.4,-2.6, 3,2.4,2, "hide", -1);
      b(I.crown, -3,8,-3, 16,2,14, "steel");
      b(I.crown, 0,10,-1, 11,4,10, "steel");
      b(I.iron, 3,9,-3.6, 4,4,3, "steel");
    }));
    const his = { arm: 58, lean: -180, long: 15, haft: 27, from: [-14,15] } as const, own = poised(s, his, hip), at = s.sets === undefined ? own : reaches(s, his, hip, s.sets), much = s.sets?.much ?? 0;
    const p = { arm: own.arm+(at.arm-own.arm)*much, wrist: own.wrist+(at.wrist-own.wrist)*much };
    about(m, -7,neck-2, p.arm, () => {
      b(I.oak, -10,neck-15,-2, 6,14,7, "weave");
      m.joint(-7+s.hand+s.reach,neck-17+s.rise,-2, () => {
        if (!empty) about(m, 0,0, p.wrist, () => {
          haft(m, -15,16, 3);
          b(I.stone, -10,13,-7, 20,13.6,13, "rock");
          for (const x of [-10,7]) b(I.iron, x-.4,12.6,-7.4, 3.4,14.4,13.8, "steel");
          b(I.brass, -2.4,11,-3, 5,3,5, "steel");
        });
        b(I.furDeep, -3.4,-3,-3.4, 7,6,7, "hide");
      });
    });
  });
}

/** A Hall Miner: a yoke across his shoulders, a tray before him for what is taken off her course, where it lies, and a chest behind him for what was. */
function hallMiner(m: Model, s: Stance, empty: boolean) {
  const hip = 12-s.low, neck = hip+14, b = m.add.bind(m), laden = s.doing.startsWith("laden");
  legs(m, s, [0,6], 4, hip, I.trouser);
  about(m, 5,hip, s.tilt, () => {
    b(I.mantleDeep, 0,hip,0, 10,14,7, "weave");
    b(I.mantleDeep, -1,hip-4,-.6, 12,6,8, "weave");
    b(I.crown, -1.4,hip-4,-1, 13,1.4,9, "weave");
    b(I.peat, -.4,hip+2,-.6, 11,2,8, "hide");
    b(I.crown, 3,hip+2,-1.4, 3,2,1, "steel");
    b(I.mantle, -1,neck-3,-1, 12,3,9, "weave");
    m.joint(s.reach,neck,0, () => about(m, 5,0, s.nod-s.tilt*.6, () => {
      b(I.slateDeep, 0,0,0, 10,10,9, "weave");
      b(I.mask, 0,0,-1, 8,8,2, "rock");
      b(I.folkDeep, 0,3,-1.4, 8,3,1, "steel");
      eyes(m, s, 0,4,-2.4, "lit");
      b(I.slateDeep, 2,1,-1.4, 2,1,1);
      b(I.slateDeep, -2,8,-2, 13,2,12, "steel");
      b(I.slateDeep, 1,10,0, 7,5,7, "steel");
      b(I.crown, 2.4,9,-3, 3,5,3, "steel");
    }));
    // The yoke goes down on the side that is heavier.
    about(m, 5,neck-1, laden ? -9 : 4, () => {
      b(I.oak, -13,neck-2,2, 37,3,4, "grain");
      b(I.ash, 1,neck-2.4,1.6, 8,3.8,5, "weave");
      const hung = (x: number, build: () => void) => m.joint(x,neck-2,4, () => {
        for (const d of [-5,5]) b(I.crown, d-.6,-17,-.6, 1.2,17,1.2, "steel");
        b(I.crown, -6,-1.6,-.8, 12,1.8,1.6, "steel");
        m.joint(0,-17,0, build);
      });
      hung(-12, () => {
        b(I.wood, -8,-2,-6, 15,2,11, "grain");
        b(I.oak, -8.4,-2.4,-6.6, 16,1.4,1, "grain");
        m.joint(-7.6,0,-5, () => load(m, s.doing));
      });
      hung(22, () => {
        b(I.wood, -6,-2,-5, 13,2,11, "grain");
        b(I.mantle, -5,0,-4, 11,7,9, "grain");
        b(I.crown, -5.4,5,-4.4, 12,1.6,10, "steel");
        b(I.gold, -1,2,-5, 3,4,1, "steel");
      });
    });
    about(m, 11,neck-2, laden ? 96 : 60, () => {
      b(I.mantleDeep, 9,neck-11,1, 4,10,5, "weave");
      b(I.furDeep, 9,neck-14,0, 4,4,5, "hide");
    });
    // Laden, he has both hands at the yoke.
    if (laden) about(m, 0,neck-2, 104, () => {
      b(I.mantleDeep, -2,neck-11,2, 4,10,4, "weave");
      b(I.furDeep, -2.4,neck-14,1.4, 5,4,5, "hide");
    });
    else about(m, -1,neck-2, s.arm, () => {
      b(I.mantleDeep, -3,neck-12,-5, 4,11,5, "weave");
      m.joint(-1+s.hand+s.reach,neck-14+s.rise,-6, () => {
        if (!empty) about(m, 0,0, s.wrist, () => {
          haft(m, -9,14, 2);
          m.joint(0,13,0, () => pickHead(m, 9,3));
        });
        b(I.furDeep, -2.4,-2,-2, 5,4,5, "hide");
      });
    });
  });
}

/** The picks of the King's Miner's fan, the one next to his hand first: how far each leans, how far back it stands, and how long it is. */
const FAN = [[-44,13,25],[46,13,24],[2,12,27]] as const;
/**
 * The King's Miner: a little house on legs, and behind it the fan of picks he lays on her blocks. While the one from his
 * hand lies there the hand is empty (`laid`); as he strikes he takes the next out of the fan, over his shoulder, and it is
 * gone from there (`drew`).
 */
function kingsMiner(m: Model, s: Stance, empty: boolean) {
  const hip = 6-s.low, neck = hip+16, b = m.add.bind(m);
  const reaches = s.doing === "drew" && s.arm > 20 && s.wrist > -40, holds = !empty && s.doing !== "laid" && !reaches;
  legs(m, s, [0,9], 5, hip, I.furDeep);
  about(m, 7,hip, s.tilt, () => {
    for (const [deg, z, long] of s.doing === "drew" && !reaches ? FAN.slice(1) : FAN) m.joint(8,hip+9,z, () => about(m, 0,0, deg, () => {
      haft(m, 0,long, 2.6);
      m.joint(0,long-1,0, () => pickHead(m, 10,4));
    }));
    b(I.oak, 2,hip+4,9, 12,8,5, "hide");
    b(I.wine, -3,hip-2,-2, 20,5,12, "weave");
    b(I.wine, -1,hip+3,-1, 16,5,10, "weave");
    b(I.wine, 1,hip+8,0, 12,8,8, "weave");
    b(I.ash, -3.4,hip-2,-2.4, 21,1.6,13, "steel");
    b(I.brass, 1,neck-2,-1, 12,2,10, "steel");
    about(m, 15,neck-3, s.arm*.5, () => {
      b(I.wine, 12,neck-12,0, 5,10,6, "weave");
      b(I.furDeep, 12,neck-15,-1, 5,4,6, "hide");
    });
    m.joint(1+s.reach,neck,0, () => about(m, 5,0, s.nod-s.tilt*.6, () => {
      b(I.brass, 0,0,0, 11,8,9, "weave");
      b(I.mask, 0,0,-1, 9,8,2, "rock");
      b(I.folkDeep, 0,3,-1.4, 9,3,1, "steel");
      eyes(m, s, 0,4,-2.4, "lit");
      for (let k = 0; k < 5; k++) b(I.copper, -5+k*2.4,7+k*2,-4, 21-k*4.8,2.2,16, "bed");
      b(I.lamp, 4,9,-5, 3,4,2, "glass");
    }));
    about(m, 0,neck-3, s.arm, () => {
      b(I.wine, -4,neck-13,-5, 5,11,5, "weave");
      m.joint(-2+s.hand+s.reach,neck-15+s.rise,-6, () => {
        if (holds) about(m, 0,0, s.wrist, () => {
          haft(m, -8,15, 2);
          m.joint(0,14,0, () => pickHead(m, 9,3));
        });
        b(I.furDeep, -2.4,-2,-2, 5,4,5, "hide");
      });
    });
  });
}

/** The Stair Watch: nobody goes by him. His spear lies level across the stair, and his lamp hangs out over it from a crook at his back. */
const stairWatch: Body = (m, s, empty) => {
  const hip = 14-s.low, neck = hip+17, b = m.add.bind(m), lies = over(s), flat = lies*Math.PI/2, c = Math.cos(flat), n = Math.sin(flat);
  legs(m, s, [1,9], 6, hip, I.trouser);
  about(m, 8,hip, s.tilt, () => {
    // The lamp hangs true on its chain, however he stands; and as he goes down the crook goes over behind him, flat on the floor.
    m.turn({ o: [20,0,8], axes: [[c,0,-n],[0,1,0],[n,0,c]] }, () => m.joint(-20,0,-8, () => about(m, 20,neck-6, (6+s.arm*.12)*(1-lies), () => {
      b(I.oak, 19,hip-9,7, 3,neck+17,3, "grain");
      b(I.oak, 11,neck+22,7, 10,3,3, "grain"); b(I.oak, 0,neck+24,7, 13,3,3, "grain"); b(I.oak, -13,neck+25,7, 15,3,3, "grain"); b(I.brass, -15,neck+24.4,6.6, 4,4,4, "steel");
      m.joint(-14,neck+24,7, () => about(m, 1,0, (-s.tilt-s.nod*.6)*(1-lies), () => {
        b(I.iron, .6,-5,.8, 1,5,1, "steel");
        b(I.brass, -4,-7.4,-3, 10,2.4,9, "steel"); b(I.brass, -2,-5.4,-1, 6,2,5, "steel");
        b(I.lamp, -3,-16,-2, 8,9,7, "glass", 2); b(I.brass, -4,-18,-3, 10,2.4,9, "steel");
        for (const [x, z] of [[-4,-3],[4.4,-3],[4.4,4.4]] as const) b(I.iron, x,-16,z, 1.4,9,1.4, "steel");
      }));
    })));
    b(I.slate, -1,hip-5,-1, 17,8,9, "weave"); b(I.slate, 0,hip+3,0, 15,14,8, "weave", 1); b(I.peat, -.6,hip+2,-1, 16,2,9.6, "hide"); b(I.crown, 5,hip+1.6,-1.8, 4,3,1, "steel");
    b(I.iron, -4,neck-5,-2, 23,5,11, "steel");
    b(I.mantleDeep, -1,neck-2,-2.4, 16,4,11, "weave");
    about(m, 17,neck-3, 24, () => { b(I.slate, 15,neck-15,2, 6,12,6, "weave"); b(I.peat, 15,neck-18,2, 6,4,6, "hide"); });
    m.joint(1+s.reach,neck,0, () => about(m, 6,0, s.nod-s.tilt*.6, () => {
      b(I.skin, 0,1,0, 12,10,9); b(I.beard, -1,-2,-1.4, 9,5,3, "hide"); b(I.skin, 2,3,-1.4, 3,3,2);
      eyes(m, s, 0,6,-.6, "open");
      // A hat of iron with a brim to keep the drip off.
      b(I.iron, -4,11,-2.6, 21,2,16.6, "steel"); b(I.iron, -1,13,-1, 14,4,12, "steel", 1); b(I.iron, 2,17,1, 8,2.4,8, "steel");
    }));
    // As he strikes, the spear goes back along itself and out.
    const goes = s.hand+s.reach, up = s.arm*.5+38;
    about(m, 0,neck-4, up, () => {
      b(I.slate, -4,neck-16,-4, 6,14,7, "weave"); b(I.peat, -4+goes*.4,neck-19+s.rise,-4, 6,5,7, "hide");
      if (!empty) m.joint(-1+goes,neck-17+s.rise,-6, () => about(m, 0,0, 5-up-s.tilt+88*lies, () => {
        b(I.oak, -15,-1.2,0, 37,2.4,2.4, "grain"); b(I.brass, -17,-1.8,-.6, 3,3.6,3.6, "steel");
        b(I.iron, -22,-2.6,-.4, 6,5.2,3, "steel"); b(I.rime, -26,-1.6,0, 5,3,2.4, "steel"); b(I.iron, 21,-1.6,-.4, 3,3.2,3.2, "steel");
      }));
    });
  });
};

/** Each by his content id, and the King behind them. */
export const MEN: Readonly<Record<string, Body>> = {
  noonman: digger,
  delver: greatDigger(false),
  delver2: greatDigger(true),
  hod: hodCarrier,
  hornblower: hornBlower,
  foreman,
  hallminer: hallMiner,
  household: kingsMiner,
  watch: stairWatch,
  stowe: king,
};

/** A Great Digger's mattock where he went into the ground: it stands out of the earth as he let go of it. */
export const leftBehind = (m: Model, kings: boolean) => mattock(m, 20, kings);
