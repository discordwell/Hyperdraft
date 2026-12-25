// The cards' pictures, each a scene of its own and the place it is seen from (eye.ts); still.ts draws them. A hand is read at
// 150 px wide and, when it is full, at 62 px high: one thing, large, its middle in the middle two thirds, and told in black
// from what lies beside it. A new card gets its own here; until then it wears its sign, and things.test.tsx names it.

import { INK as I } from "../skin.tsx";
import type { Eye, Light, Scene } from "./eye.ts";
import { noise, type V3 } from "./voxels.ts";

export type Take = {
  readonly eye: Eye;
  readonly light?: Light;
  /** With no floor under it and no hills round it but its own. */
  readonly bare?: boolean;
  readonly scene: (s: Scene) => void;
  /** What of it is another in the hand's window of a card two blocks wide or three, which is over three times as wide as it is high. */
  readonly wide?: Partial<Pick<Take, "eye" | "light" | "scene">>;
  /** What of it is another on a phone's block, which is about as high as it is wide. */
  readonly narrow?: Partial<Pick<Take, "eye" | "light" | "scene">>;
};

/** `take` as a window `w` by `h` has it. */
export const framed = (take: Take, w: number, h: number): Take => ({ ...take, ...(w > 3*h ? take.wide : h > .8*w ? take.narrow : undefined) });

/** A dry wall on the floor from one place to another, `rows` courses high. */
function wall(s: Scene, [x0, z0]: readonly [number, number], [x1, z1]: readonly [number, number], rows: number, ink: string = I.stone, cap?: string) {
  const long = Math.hypot(x1-x0, z1-z0), along: V3 = [(x1-x0)/long, 0, (z1-z0)/long], tall = 5.4;
  // What is seen between its stones is more stone.
  s.box(I.granite, [(x0+x1)/2, rows*tall/2-.3, (z0+z1)/2], [long-1.5, rows*tall-.6, 6], "rock", -4, [0,1,0], along);
  for (let row = 0; row < rows; row++) for (let u = -(row%2)*5, i = 0; u < long; i++) {
    const n = noise(i, row), w = 9+n%4, a = Math.max(0, u), b = Math.min(long, u+w), mid = (a+b)/2;
    if (b-a > 2) s.box(ink === I.stone && n%3 === 0 ? I.slateLight : ink, [x0+along[0]*mid, (row+.5)*tall, z0+along[2]*mid], [b-a-.6, tall-.4, 8+n%2], "rock", n%4-2, [0,1,0], along);
    u += w;
  }
  if (cap !== undefined) s.box(cap, [(x0+x1)/2, rows*tall+1, (z0+z1)/2], [long+2,3,10], "leaf", 0, [0,1,0], along);
}
/** Stones one on another, the widest first; it says where its top is. */
function cairn(s: Scene, [x, y, z]: V3, high: number, wide = 15): number {
  for (let i = 0; i < high; i++) {
    const w = wide-(i*wide*.72)/high, h = wide*.36-i*.25, turn = (noise(i, 4)%7-3)*.09;
    s.box(i%2 ? I.slateLight : I.stone, [x+(i%3-1)*.8, y+h/2, z], [w,h,w*.92], "rock", i%3-1, [0,1,0], [-1,0,turn]);
    y += h;
  }
  return y;
}

/** A hall under the hill with a roof on pillars, and in it her with her lamp up. */
function hall(s: Scene) {
  for (let i = -5; i <= 8; i++) for (let k = 0; k < 6; k++) s.earth(noise(i, k)%3 ? I.bark : I.slateDeep, [i*20+(k%2)*8,66,-52+k*26], [20,8,26], "rock", -(noise(i, k)%3));
  for (let i = -3; i <= 5; i++) for (const z of [26,64]) {
    s.box(I.slate, [i*34+14,31,z], [11,62,11], "rock", 0); s.box(I.slateLight, [i*34+14,57,z], [17,6,17], "rock", 0); s.box(I.slateLight, [i*34+14,3,z], [17,6,17], "rock", 0);
    s.box(I.amber, [i*34+14,30,z-7], [4,6,3], "glass", 1);
  }
  s.her({ yaw: 30, look: 20, nod: -12, hx: 6, hy: 38, gx: -8, gy: 9 }, {}, { at: [-4,0,0] });
  s.thing({ kind: "lamp", size: 1.7 }, [4,38,-3], [0,1,0], [-1,0,.1]);
  s.lamp([4,42,-12], 90, 9);
}

/** The roof of the drift as it falls, and three wolves under it. */
function cavein(s: Scene) {
  for (const [x, y, z, w, n] of [[-16,47,4,22,0],[12,40,-4,26,1],[38,52,6,24,2],[62,38,0,24,3],[84,54,4,22,4],[28,66,8,24,5],[-2,70,2,22,6],[60,70,4,26,7],[-34,62,6,20,8],[46,29,-8,10,9],[-6,27,-6,9,10],[72,22,-8,9,11]] as const) s.box(n%3 === 0 ? I.slateLight : n%3 === 1 ? I.stone : I.slate, [x,y,z], [w,w*.8,w*.9], "rock", n%2, [(noise(n, 5)%5-2)*.16,1,(n%3-1)*.14]);
  s.figure("enemy/delve_wolf", "hit", [-4,0,0], [-1,0,-.1], .8); s.figure("enemy/delve_wolf", "attack", [30,0,-4], [-1,0,.1], .8); s.figure("enemy/delve_wolf", "hit", [66,0,2], [-1,0,-.1], .8);
}

/** She with her pick up, and on the rock behind her the same again in shadow. */
function twoshift(s: Scene) {
  s.earth(I.stone, [40,30,34], [330,62,6], "rock", 0);
  const swing = { yaw: 70, look: 61, lean: 4, nod: -4, fx: 8, bx: -7, hx: 11, hy: 33, hz: -5, ta: 60, haft: 1, hs: -5 };
  s.her(swing, { lead: { kind: "pick", size: 1.6 } }, { at: [-22,0,0] });
  s.her(swing, { lead: { kind: "pick", size: 1.6 } }, { at: [20,0,24], shade: 1.2 });
}
/** A long stone open along its top, with a row of plugs in the cleft. */
function plugs(s: Scene) {
  s.box(I.stone, [6,9,-11], [92,20,17], "rock", 0, [0,1,-.16]); s.box(I.slateLight, [6,9,11], [92,20,17], "rock", 0, [0,1,.16]);
  s.box(I.coal, [6,8,0], [90,16,5], "rock", -4);
  for (let i = 0; i < 6; i++) { const x = -30+i*14.4; s.box(I.azure, [x,18,0], [4.4,14,4.4], "steel", 1); s.box(I.gold, [x,25.6,0], [7,2.6,7], "steel", 1); for (const d of [-1,1]) s.box(I.iron, [x,19,d*4], [4.4,9,1.8], "steel", 1, [0,1,d*.3]); }
  s.chips([I.slateLight,I.rime], [6,22,0], 12, 34, 2, [0,.7,0], 4);
}
/** Hammer and gad at the left, and the ore out of the rock, piece behind piece. */
function gad(s: Scene) {
  s.earth(I.slate, [20,32,26], [260,70,10], "rock", 0); s.earth(I.granite, [20,6,20], [260,14,10], "rock", 0);
  s.box(I.iron, [-13,24,-2], [24,4,4], "steel", 1, [0,1,0]); s.box(I.rime, [1,24,-2], [5,2.6,2.6], "steel", 1);
  s.glove([-17,23,-3], [-52,4,-16]);
  s.box(I.wood, [-29,37,-1], [3.4,26,3.4], "grain", 1, [-.12,1,0]); s.box(I.stone, [-30,24,-1], [11,11,16], "rock", 1);
  for (let i = 0; i < 9; i++) { const n = noise(i, 31), w = 11-i*.3; s.box(n%3 ? I.bluesilver : I.ice, [13+i*10,25+Math.sin(i*1.1)*7,2-(n%3)*4], [w,w*.9,w], "steel", 1, [(n%5-2)*.2,1,(n%3-1)*.25]); s.box(I.rime, [11+i*10,28+Math.sin(i*1.1)*7,-5-(n%3)*4], [3,3,1.6], "glass", 1); }
  s.lamp([-4,30,-14], 40, 9); s.lamp([44,26,-16], 50, 8);
}

/** The bar under the first of them, who goes up and over onto the next. */
function levered(s: Scene) {
  s.box(I.stone, [-10,6,0], [14,12,18], "rock", 0); s.box(I.bluesilver, [-6,15,-2], [66,4,4], "steel", 1, [-.36,1,0]); s.box(I.rime, [26,27,-2], [9,3,6], "steel", 1, [-.36,1,0]);
  s.glove([-32,6,-4], [-70,34,-14], null, [1,.36,0], [0,-1,0]);
  s.figure("enemy/delve_wolf", "hit", [31,31,-2], [-.55,.8,-.1], .95, [.8,.55,0]);
  s.figure("enemy/delve_wolf", "hit", [68,0,0], [-1,0,-.1], .95);
}

/** Ore in a heap across the picture at `x`, high in its middle. */
function heap(s: Scene, x: number) {
  for (const [z, y, w, n] of [[0,8,16,0],[-15,8,14,1],[15,8,14,2],[-27,5,10,3],[27,5,10,4],[-14,19,10,5],[14,18,9,6]] as const) {
    s.box(n%3 === 1 ? I.ice : I.bluesilver, [x+(n%3)*2-(y > 12 ? 2 : 0),y,z], [w,w*.94,w], "steel", n%2, [(n%5-2)*.1,1,(n%3-1)*.16], [-1,0,(n%4-1.5)*.24]);
    s.box(I.rime, [x+w*.5+(n%3)*2-(y > 12 ? 2 : 0),y+w*.2,z-w*.22], [w*.3,w*.3,w*.3], "glass", 1);
  }
}
/** The ground cut open under its turf, hollow where `open` says so, `thick` cells of it left over the hollow. */
function ground(s: Scene, open: (x: number) => boolean, thick: number) {
  for (let j = 0; j < 5; j++) for (let i = -14; i <= 14; i++) {
    const n = noise(i, j, 9), x = i*9+(j%2)*4, hole = j < 4 && open(x);
    if (j === 0 && thick > 5 && hole) continue;
    if (j === 0) { const h = hole ? thick+2 : 9; s.earth(I.turf, [x,-h/2,4], [9,h,24], "leaf"); if (!hole) continue; }
    s.earth(hole ? I.peat : n%5 === 0 ? I.slateDeep : I.bark, [x,-4.5-j*9,hole ? 18 : 4], [9,9,hole ? 6 : 24], "rock", hole ? -4 : -(n%3));
  }
  s.earth(I.turf, [0,-2,70], [300,4,110], "leaf", -1); s.ridge(I.folkDeep, 105, 14);
}

/** A tall stone of hers, broken right through and still up: what glows shows between its parts. */
function cracked(s: Scene, at: V3, up: V3, size = 1) {
  s.built(m => {
    m.add(I.flame, -6,1,-5, 12,42,10, "glass", 1);
    for (const [x, y, w, h, n] of [[-8,0,16,8,0],[-8.5,9.4,8,11,1],[.9,9.4,7.6,7,2],[.9,17.8,8,12,3],[-8,21.8,7.6,9,4],[-8,32.2,9.4,9,5],[2.8,31.2,5.2,9,6],[-6,42.4,10,4,7]] as const) m.add(n%3 === 1 ? I.slateLight : I.stone, x,y,-7+(n%2)*.6, w,h,14-(n%2)*1.2, "rock", n%3-1);
  }, at, up, [-1,0,0], size);
}

/** A length of an arm, bare or in its sleeve, from one place to another. */
const limb = (s: Scene, ink: string, a: V3, b: V3, w: number, grain: "hide" | "weave" = "hide", light = 0) => s.box(ink, [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2], [w,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),w], grain, light, [b[0]-a[0],b[1]-a[1],b[2]-a[2]], [0,0,-1]);

export const TAKES: Readonly<Record<string, Take>> = {
  // Over her shoulder: her cap and her pack before us, the pick up, and the rock with its ore ahead.
  delve_pick: {
    eye: { at: [-36,46,-12], to: [20,33,-22], high: 47 },
    scene: s => {
      s.rock(36, [[30,-34,13],[16,-40,8],[45,-44,8],[17,-24,6]]);
      s.her({ yaw: 90, look: 72, lean: 4, fx: 5, bx: -4, hx: 6, hy: 33, hz: -6, gx: 4, gy: 30, gz: -3 });
      s.thing({ kind: "pick", size: 1.9 }, [6,34,-7], [.1,1,-.6], [.5,-.5,-.8]);
    },
  },
  // From the wolf's side: the shield, and over it her cap and her eyes, shut under the weight.
  delve_brace: {
    eye: { at: [62,27,-8], to: [0,21,0], high: 32 },
    scene: s => {
      s.her({ yaw: 90, look: 62, lean: 12, nod: 8, shut: 1, y: 2, fx: 5, bx: -5, hx: 10, hy: 12, hz: -8, gx: 10, gy: 12, gz: 8 });
      s.built(m => {
        m.add(I.iron, -13,-8,0, 26,17,2, "steel");
        m.add(I.iron, -10,-12,0, 20,4,2, "steel");
        m.add(I.iron, -6,-15,0, 12,3,2, "steel");
        for (let i = 0; i < 4; i++) m.add(i%2 ? I.slateDeep : I.azure, -11+i*5.5,i%3 ? -11 : -7,-1, 5.5,i%3 ? 18 : 14,2, "grain");
        m.add(I.iron, -11.4,2.5,-1.6, 22.8,2,2, "steel");
        m.add(I.brass, -5,-5,-2.4, 10,10,2, "steel");
        m.add(I.crown, -3,-3,-3.8, 6,6,2, "steel");
      }, [15,14.5,0], [.06,1,0], [0,0,-1]);
    },
  },
  // From the ground before her: the mattock's head comes down at us, and is the weight of the picture.
  delve_mattock: {
    eye: { at: [42,10,-18], to: [26.5,34,3], high: 40 },
    scene: s => {
      s.her({ yaw: 70, look: 61, lean: 4, nod: -10, fx: 8, bx: -6, hx: 11, hy: 32, hz: -5, ta: 66, haft: 1, hs: -5 }, { lead: { kind: "mattock", size: 2.75 } });
    },
    // Its head at the one end and the block it comes down on at the other.
    wide: {
      eye: { at: [24,9,-74], to: [22,19,0], high: 41 },
      scene: s => {
        s.glove([-26,13,-12], [-170,-34,30], { kind: "mattock", size: 2.3 }, [.9,.6,0], [.6,-.9,-.25]);
        for (const [x, y, w, h, n] of [[66,8,34,17,0],[60,23,22,14,1],[80,21,17,11,2],[70,33,14,8,3]] as const) s.box(n%2 ? I.slate : I.granite, [x,y,2], [w,h,24], "rock", -n%2, [n*.02,1,0]);
        s.box(I.bluesilver, [58,16,-11], [9,9,6], "steel", 1); s.box(I.rime, [56,18,-14], [4,4,2], "glass"); s.box(I.bluesilver, [76,8,-11], [7,7,5], "steel", 0);
      },
    },
  },
  // One glove, the chisel on a stone, and the hammer over it with the first spark.
  delve_chisel: {
    eye: { at: [-22,36,-36], to: [3,23,0], high: 33 },
    light: { dark: 5 },
    scene: s => {
      s.box(I.stone, [0,2,2], [34,12,24]);
      s.glove([0,20,0], [-16,12,16], { kind: "chisel", size: 1.3 }, [0,-1,0], [1,0,0]);
      s.box(I.oak, [0,24,0], [3,5,3], "grain");
      s.box(I.brass, [0,27,0], [4.4,1.6,4.4], "steel");
      s.glove([14,35,-1], [30,30,12], { kind: "hammer", size: 1.4 }, [-1,.05,0], [0,-1,0]);
      s.chips([I.lamp,I.flame,I.gold], [0,28,0], 15, 13, 1.5, [-.5,.2,-.5]);
      s.lamp([-1,29,-6], 40, 10);
    },
  },
  // From the wolf's own eyes: the hammer's face comes, and hers is behind it.
  delve_hammer: {
    eye: { at: [58,20,-4], to: [8,29,-7], high: 43 },
    scene: s => {
      s.her({ x: 6, yaw: 90, look: 94, lean: 12, nod: -8, fx: 16, bx: -4, hx: 8, hy: 12, hz: 11, gx: 13, gy: 21, gz: -9 });
      s.thing({ kind: "hammer", size: 1.7 }, [19,20,-10], [.3,1,-.18], [.75,-.2,.7]);
    },
  },
  // A foe's shield as the axe goes through it: its halves fly.
  delve_breakguard: {
    eye: { at: [-34,32,-36], to: [10,21,0], high: 39 },
    scene: s => {
      for (const side of [1,-1] as const) s.built(m => {
        const x = side > 0 ? 0 : -11;
        m.add(I.iron, x,-13,0, 11,26,2, "steel");
        m.add(I.wine, side > 0 ? 0 : -9,-11,-1, 9,22,2, "weave");
        m.add(I.brass, side > 0 ? 0 : -4,-4,-2, 4,8,2, "steel");
      }, side > 0 ? [17,19,-8] : [14,27,22], side > 0 ? [.1,1,-.3] : [-.2,1,.5], [side*.3,0,1]);
      s.glove([1,9,0], [-20,-4,4], { kind: "hatchet", size: 1.8 }, [.2,1,0], [1,-.2,0]);
      s.chips([I.lamp,I.gold,I.rime], [14,28,0], 14, 18, 1.8, [-1,.6,0]);
    },
  },
  // Past the wolf's head, black and near: the lamp comes into his eyes, and its light is on her who holds it.
  delve_ineyes: {
    eye: { at: [72,20,0], to: [10,25,1], high: 42 },
    light: { from: "behind" },
    scene: s => {
      s.her({ yaw: 90, look: 90, lean: 4, fx: 6, bx: -4, hx: 8, hy: 30, hz: -12, gx: -3, gy: 12 }, {}, { at: [0,0,21] });
      s.glove([9,33,7], [5,21,16], { kind: "lamp", size: 1.4 }, [0,1,0], [0,0,-1]);
      s.built(m => {
        for (const [x, y, w, h] of [[-20,1,12,4],[-22,2.4,3,3],[-17,-5.6,9,3],[-10,-5.6,13,14],[-12,4,3,2.6],[-6,8,4,4],[-5.4,12,2.4,3],[1,8,4,4],[2,12,2.4,3],[2,-14,9,19],[10,-20,8,22],[17,-26,40,25]] as const) m.add(I.furDeep, x,y,-3, w,h,6, "hide", -2);
        for (const x of [-18.6,-15.4,-12.2]) m.add(I.rime, x,-.6,-3.4, 1.4,1.8,1, "glass");
        for (const z of [-3.6,2.6]) m.add(I.litEye, -7.6,4,z, 2.8,1.8,1, "glass");
      }, [38,20,-17], [0,1,0], [0,0,1], .8);
      s.halo([0,37,7], 84, I.gold);
      s.lamp([25,30,10], 38, 10);
    },
  },
  // From high over it: the green wall from corner to corner, she small on its one side and the wolves on its other.
  delve_turf: {
    eye: { at: [4,86,-62], to: [2,4,-2], high: 74 },
    scene: s => {
      wall(s, [-62,-34], [66,34], 2, I.bark, I.turfLit);
      s.her({ x: -14, yaw: 70, look: 60, hx: 10, hy: 14 }, { lead: { kind: "turf" } });
      s.figure("enemy/delve_wolf", "idle", [36,0,-14], [-1,0,.4]);
      s.figure("enemy/delve_wolf", "attack", [10,0,-26], [-.8,0,1]);
    },
  },
  // The ground cut open: she sits in her hole, and only the top of her cap is over the grass.
  delve_digin: {
    eye: { at: [-7,2,-80], to: [1,-11,0], high: 38 },
    bare: true,
    scene: s => {
      for (let j = 0; j < 6; j++) for (let i = -15; i <= 15; i++) {
        const n = noise(i, j, 9), x = i*9+(j%2)*4;
        if (Math.abs(x-1) >= 17 || j > 3) s.earth(j === 0 ? I.turf : n%5 === 0 ? I.slateDeep : I.bark, [x,-4.5-j*9,4], [9,9,24], j === 0 ? "leaf" : "rock", -(n%3));
        else s.earth(I.peat, [x,-4.5-j*9,14], [9,9,4], "rock", -3);
      }
      s.earth(I.turf, [0,-2,70], [300,4,110], "leaf", -1);
      s.ridge(I.hill, 120, 22);
      s.her({ y: -5, yaw: 28, look: 40, lean: 6, nod: 8, fx: 7, fy: 1, bx: -5, hx: 10, hy: 8, gx: -6, gy: 7, gz: -4 }, { lead: { kind: "spade", size: 1.1 } }, { at: [0,-26,0] });
    },
  },
  // From the grass, up: the pile is a tower, and one hand sets its last stone.
  delve_heaped: {
    eye: { at: [-14,3,-46], to: [5,29,0], high: 53 },
    scene: s => {
      const top = cairn(s, [0,0,0], 7, 21);
      s.box(I.slateLight, [0,top+4.5,0], [10,7,9], "rock", 1, [.14,1,0]);
      s.glove([7,top+7,-3], [150,top-44,-52], { kind: "coin", size: 1.6 }, [0,1,0], [-1,0,0]);
    },
  },
  // From far off, at night: a small pile with a lit lamp on its hill, and she on her way up to it.
  delve_waymark: {
    eye: { at: [-66,12,-62], to: [12,29,0], high: 74 },
    scene: s => {
      for (let j = 0; j < 5; j++) s.box(I.pine, [18,j*4+2,0], [104-j*20,4,96-j*18], "rock", -1-j%2);
      const top = cairn(s, [20,20,0], 5, 15);
      s.thing({ kind: "lamp", size: 1.4 }, [20,top+4,0], [0,1,0], [.7,0,-.8]);
      s.halo([40,top+7,18], 78, I.gold);
      s.lamp([18,top+8,-4], 46, 7);
      s.her({ yaw: 70, look: 60, lean: 12, fx: 4, fy: 3, bx: -4, hx: 2, hy: 11 }, {}, { at: [-15,8,0] });
    },
  },
  // Near and straight on: the blade across it all, sparks along its edge, and her eyes on it.
  delve_hone: {
    eye: { at: [0,25,-44], to: [0,23,0], high: 23 },
    scene: s => {
      s.her({ yaw: 0, look: 0, hx: 24, hy: 8, gx: -24, gy: 8, lean: 0, nod: 11 });
      s.box(I.iron, [2,15.6,-12], [130,7,2], "steel", 0, [.06,1,.2]);
      s.box(I.slateDeep, [2,12.4,-12.4], [130,2,2.4], "steel", 0, [.06,1,.2]);
      s.box(I.rime, [2,19.8,-12], [130,1.8,1.4], "steel", 1, [.06,1,.2]);
      s.chips([I.lamp,I.flame], [7,19.6,-14], 16, 9, 1, [.7,.5,0]);
    },
  },
  // From her own eyes: both gloves open, and under them her boots and the haft on the ground.
  delve_spit: {
    eye: { at: [-9,40,0], to: [12,14,0], high: 29, up: [1,.2,0] },
    scene: s => {
      for (const side of [1,-1] as const) s.built(m => {
        m.add(I.furDeep, -4,-1.5,-4, 8,3,8, "hide", 1);
        for (let i = 0; i < 4; i++) m.add(I.furDeep, -9.4+Math.abs(i-1.5)*.8,-1+(i%2)*.3,-4+i*2.1, 5.6,2.2,1.8, "hide", 2-i%2);
        m.add(I.furDeep, -3,-.6,side > 0 ? -6.8 : 4, 4.4,2.4,2.8, "hide", 2);
        m.add(I.ash, 4,-2.4,-3.6, 2,4.8,7.2, "steel");
        m.add(I.coat, 6,-2.4,-3.2, 14,4.8,6.4, "weave");
        m.add(I.ice, -2.4,1.4,-1.4, 2.8,.8,2.8, "glass");
      }, [11,22,side*7.4], [-.35,1,-side*.2], [1,.2,-side*.3]);
      for (const z of [3.1,-3.1]) {
        s.box(I.peat, [6,2,z], [12,4,5.4], "hide"); s.box(I.trouser, [-4,8,z], [9,14,5.4], "weave");
      }
      s.thing({ kind: "pick", size: 1.5 }, [21,2,6], [.1,0,-1], [1,0,0]);
    },
  },
  // From the air among the stones: three fall away from us to the wolves' backs.
  delve_hail: {
    eye: { at: [6,96,-34], to: [14,8,5], high: 88 },
    scene: s => {
      s.box(I.stone, [-14,62,-20], [15,13,14], "rock", 0, [.3,1,.2], [-1,.2,.4]);
      s.box(I.slateLight, [38,46,-2], [14,13,13], "rock", 0, [-.4,1,.3], [-1,0,.7]);
      s.box(I.stone, [2,26,26], [13,12,13], "rock", 1, [.2,1,-.5], [-1,.3,-.3]);
      s.figure("enemy/delve_wolf", "hit", [30,0,-22], [-1,0,.3], 1.15);
      s.figure("enemy/delve_wolf", "idle", [8,0,-6], [-1,0,-.5], 1.15);
      s.figure("enemy/delve_wolf", "attack", [50,0,36], [-1,0,.2], 1.15);
    },
  },
  // From the grass at its foot: the wall comes from far off and ends beside us.
  delve_wall: {
    eye: { at: [-46,10,-50], to: [2,15,0], high: 42 },
    scene: s => { wall(s, [-24,-12], [120,34], 5); },
  },
  // From over it, at night: the lamp on its stone makes a round of light on the ground, and the wolves stop at its edge.
  delve_lamp: {
    eye: { at: [-8,74,-56], to: [1,7,0], high: 60 },
    light: { dark: 8 },
    scene: s => {
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
        const far = Math.hypot(i, j)+(noise(i, j, 3)%3)*.2;
        if (far < 5.6) s.box(far < 3.4 ? I.gold : I.moss, [i*6,.4,j*6], [6,.8,6], "leaf", far < 3.4 ? 3 : 2+(i+j)%2);
      }
      s.box(I.stone, [0,5,0], [15,10,15], "rock", 2); s.box(I.slateLight, [0,12,0], [10,4,10], "rock", 2);
      s.thing({ kind: "lamp", size: 1.8 }, [0,16,0], [0,1,0], [-1,0,.15]);
      s.lamp([0,14,-4], 50, 9);
      s.figure("enemy/delve_wolf", "idle", [44,0,-8], [-1,0,.1], 1);
      s.figure("enemy/delve_wolf", "idle", [-36,0,24], [1,0,-.6], 1);
    },
  },
  // From her own eyes: the top of the wall runs away below us, and her gloves set the next stone on it.
  delve_raisecourse: {
    eye: { at: [-34,50,0], to: [6,25,0], high: 40 },
    scene: s => {
      wall(s, [-20,0], [130,0], 4);
      s.box(I.slateLight, [2,27,0], [13,9,13], "rock", 1, [.1,1,.06]);
      for (const side of [1,-1] as const) s.glove([0,27,side*8.4], [-26,29,side*15], { kind: "coin", size: 1.3, ink: I.slateLight }, [0,1,0], [1,0,0]);
    },
  },
  // Behind her, and behind her wall: two wolves look over it, and she sits under them.
  delve_getbehind: {
    eye: { at: [-56,17,-20], to: [6,20,-2], high: 44 },
    scene: s => {
      wall(s, [8,-60], [8,60], 4);
      s.her({ yaw: -76, look: -50, y: -9, lean: -4, nod: 10, fx: 9, bx: 5, hx: -5, hy: 8, gx: 6, gy: 8 });
      s.figure("enemy/delve_wolf", "idle", [27,12,18], [-1,0,-.1], 1.2);
      s.figure("enemy/delve_wolf", "attack", [27,12,-20], [-1,0,.1], 1.2);
    },
  },
  // Close on its top: an iron wedge stands in the stone, and the stone is split under it.
  delve_wedgecairn: {
    eye: { at: [-22,40,-46], to: [1,27,0], high: 40 },
    scene: s => {
      cairn(s, [0,-8,0], 3, 30);
      for (const side of [1,-1] as const) s.box(I.slateLight, [side*7.4,24,0], [13,13,20], "rock", side, [-side*.16,1,0]);
      s.box(I.coal, [0,22,-1], [3.4,10,19], "rock", -4);
      for (const [y, w, ink] of [[26,3.4,I.slateDeep],[30,5.4,I.slateDeep],[34,7.4,I.slateDeep],[37.6,9.6,I.brass]] as const) s.box(ink, [0,y,-2], [w,4,10], "steel", 0);
      s.chips([I.slateLight,I.stone], [0,24,-10], 8, 13, 1.8, [0,.2,-.6], 4);
    },
  },
  // A great stone on a small one, tilted over the wolf that looks up at it.
  delve_foot: {
    eye: { at: [-16,8,-72], to: [6,21,0], high: 50 },
    scene: s => {
      s.box(I.stone, [0,4.5,0], [15,9,13], "rock", 0);
      s.box(I.slateLight, [1,11.4,0], [6,5,6], "rock", 1);
      s.box(I.stone, [5,25,0], [42,20,24], "rock", 1, [.26,1,0]);
      s.box(I.turf, [0,35.6,0], [30,2,20], "leaf", 1, [.26,1,0]);
      s.figure("enemy/delve_wolf", "hit", [27,0,-10], [-1,0,-.5], 1);
    },
  },
  // From the wolf's flank: the hammer's face is all there is, and flakes of stone fly from it.
  delve_spalling: {
    eye: { at: [40,20,-44], to: [15,24,0], high: 43 },
    scene: s => {
      s.built(m => {
        m.add(I.iron, -12,-7,-7, 21,14,14, "steel"); m.add(I.slateLight, -14,-8,-8, 3,16,16, "steel", 1); m.add(I.brass, -3,-7.6,-7.6, 6,15.2,15.2, "steel"); m.add(I.wood, -2,-40,-2, 4,34,4, "grain");
      }, [6,28,2], [-.55,1,.1], [1,.1,-.35]);
      for (const [x, y, z, w, h, a, b] of [[36,14,2,20,30,.1,0],[40,39,-8,9,7,.7,.5],[34,18,-20,9,8,-.6,.4],[12,8,-20,7,6,.5,-.5]] as const) s.box(x === 36 ? I.stone : I.slateLight, [x,y,z], [w,h,x === 36 ? 26 : 3.4], "bed", x === 36 ? -1 : 1, [a,1,b], [-1,0,.4]);
      s.chips([I.slateLight,I.rime,I.stone], [31,35,-9], 8, 11, 2, [.5,1,-.3], 6);
    },
  },
  // She stands over the wolf on a stone, and the wooden maul comes straight down on his head.
  delve_peg: {
    eye: { at: [12,12,-84], to: [10,30,0], high: 63 },
    scene: s => {
      s.box(I.stone, [-10,10,2], [18,20,16], "rock", 0);
      s.her({ yaw: 80, look: 70, lean: 20, nod: 8, hx: 13, hy: 24, hz: -2, gx: 12, gy: 22 }, {}, { at: [-12,20,0] });
      s.box(I.wood, [12,45,-3], [30,3.4,3.4], "grain", 0, [.2,1,0]);
      s.built(m => { m.add(I.wood, -7,-9,-7, 14,18,14, "end", 1); for (const y of [-7,5]) m.add(I.iron, -7.6,y,-7.6, 15.2,2.4,15.2, "steel"); }, [25,42,-3], [.2,1,0], [-1,0,0]);
      s.figure("enemy/delve_wolf", "hit", [36,0,-4], [-1,0,-.1], 1);
    },
  },
  // The head of the pick wound in cloth, so near that it is all there is, and past it a wolf asleep.
  delve_muffle: {
    eye: { at: [-22,30,-36], to: [6,21,0], high: 38 },
    scene: s => {
      s.figure("enemy/delve_wolf", "down", [46,0,2], [-1,0,.2], 1);
      s.built(m => {
        m.add(I.iron, -19,-3,-1.6, 38,4,4, "steel"); m.add(I.iron, -22,-6,-1.4, 4,5,3.6, "steel"); m.add(I.iron, 18,-6,-1.4, 4,5,3.6, "steel");
        for (let i = 0; i < 5; i++) m.add(i%2 ? I.dress : I.apron, -11+i*4.4,-5-(i%2)*.6,-3.6-(i%2)*.5, 4.4,8+(i%2)*1.2,8+(i%2), "weave");
        m.add(I.wood, -1.6,-34,-1.6, 4,30,4, "grain"); m.add(I.apron, 4,3,-2, 4,6,2.4, "weave", 1); m.add(I.apron, -1,3.4,-2.4, 4,5,2.4, "weave", 1);
      }, [4,24,-3], [-.16,1,0], [1,0,.4]);
      s.glove([.4,6,-3], [-34,-18,-12], { kind: "coin", size: 1.6 }, [-.16,1,0], [1,0,.4]);
    },
  },
  // Along the blade from its point: it comes at us, and her gloves are far off at the other end of it.
  delve_drawedge: {
    eye: { at: [46,34,-3], to: [4,17,0], high: 34 },
    scene: s => {
      s.box(I.bluesilver, [12,15,0], [46,2.4,8], "steel", 0, [0,1,0]);
      s.box(I.rime, [12,15,-4.8], [46,1.6,2], "steel", 1, [0,1,0]);
      s.box(I.hair, [-16,15,0], [12,4,5], "hide");
      s.glove([-15,15,0], [-44,22,16], { kind: "coin", size: 1.6 }, [1,0,0], [0,1,0]);
      s.box(I.slateDeep, [6,18.4,-1], [9,4.4,17], "bed", 0, [0,1,0], [-1,0,.3]);
      s.box(I.slateLight, [6,20.9,-1], [9,.8,17], "bed", 0, [0,1,0], [-1,0,.3]);
      s.glove([4,22,-9], [-34,32,-34], { kind: "coin", size: 1.6 }, [0,1,0], [1,0,0]);
      s.chips([I.lamp,I.flame], [12,17,-5], 12, 10, 1.2, [.7,.4,-.5], 9);
    },
  },
  // Two blades crossed before the light, one of iron and one of gold, and the spark where they meet.
  delve_edgeonedge: {
    eye: { at: [-4,16,-50], to: [2,18,0], high: 38 },
    scene: s => {
      s.halo([2,18,10], 34, I.lamp);
      s.glove([-13,2,-3], [-44,-26,-6], { kind: "blade", size: 2.4 }, [.86,1,0], [1,0,-.2]);
      s.glove([17,2,2], [48,-26,-2], { kind: "blade", size: 2.4, ink: I.gold }, [-.86,1,0], [-1,0,-.2]);
      s.chips([I.lamp,I.flame,I.rime], [2,19,-7], 12, 12, 1.4, [0,.6,-.3], 10);
    },
  },
  // On the top of the hill with her arms out, and the wind has her scarf.
  delve_wind: {
    eye: { at: [24,6,-66], to: [0,20,0], high: 46 },
    scene: s => {
      for (let j = 0; j < 3; j++) s.box(I.pine, [0,j*3-3,0], [90-j*28,4,80-j*26], "leaf", -j%2);
      s.her({ yaw: 0, look: 20, nod: -18, lean: -6, hx: 20, hy: 25, gx: -20, gy: 25, s1: -86, s2: -78, fx: 5, bx: -5 }, {}, { at: [0,4,0] });
    },
  },
  // One stone longer than the wall is thick, right through it, and on the end of it a Cairn.
  delve_throughstone: {
    eye: { at: [-46,30,-52], to: [6,17,-8], high: 44 },
    scene: s => {
      wall(s, [-70,4], [80,4], 5);
      s.box(I.slateLight, [4,13,-8], [22,12,44], "rock", 1); s.box(I.rime, [4,19.4,-8], [21,1.2,43], "rock", 0);
      cairn(s, [4,20,-20], 5, 13);
    },
  },
  // Walls as a stair, each a stone higher than the last, and she upon the highest.
  delve_staggered: {
    eye: { at: [-4,16,-88], to: [6,33,0], high: 68 },
    scene: s => {
      for (let i = 0; i < 4; i++) wall(s, [-38+i*18,0], [-21+i*18,0], i*1.5+2 | 0, i%2 ? I.slateLight : I.stone);
      s.her({ yaw: 60, look: 60, hx: 8, hy: 17, gx: -7, gy: 17 }, {}, { at: [24,32,0] });
    },
  },
  // One great stone leans on the wall, and a wolf that ran at it is on its way back.
  delve_buttress: {
    eye: { at: [10,10,-72], to: [11,20,0], high: 48 },
    scene: s => {
      wall(s, [-46,0], [-12,0], 6);
      s.box(I.slateLight, [2,15,0], [14,40,15], "rock", 1, [-.62,1,0]);
      s.figure("enemy/delve_wolf", "hit", [31,18,-4], [-.8,.5,-.2], 1, [.5,.9,0]);
      s.chips([I.bark,I.stone], [20,6,-4], 8, 10, 1.8, [.7,.8,0], 3);
    },
    narrow: { eye: { at: [18,10,-72], to: [20,20,0], high: 50 } },
  },
  // Along the wall's face: the hammer knocks a stone of it home, and the wall is whole up to there.
  delve_walling: {
    eye: { at: [-40,36,-40], to: [4,24,2], high: 44 },
    scene: s => {
      wall(s, [-50,6], [96,6], 4);
      s.box(I.slateLight, [6,25.4,5], [15,6.6,11], "rock", 1, [-.14,1,0]);
      wall(s, [22,6], [96,6], 6);
      s.glove([-15,33,4], [-60,2,-26], { kind: "hammer", size: 1.5, ink: I.brass }, [1,.5,0], [0,-1,0]);
      s.chips([I.lamp,I.flame], [6,31,0], 8, 9, 1.4, [0,.8,-.4], 8);
    },
  },
  // One post of oak and iron, near and higher than all else, and the wall it holds goes off behind it.
  delve_gatepost: {
    eye: { at: [-34,9,-46], to: [4,21,0], high: 48 },
    scene: s => {
      wall(s, [12,2], [120,26], 3);
      s.box(I.oak, [0,20,0], [12,40,12], "grain", 0); s.box(I.wood, [0,41.5,0], [15,3.4,15], "grain", 1);
      for (const y of [9,30]) s.box(I.iron, [0,y,0], [13.6,4.4,13.6], "steel", 0);
      s.box(I.iron, [-2,20,-6.6], [3,3,3], "steel", 1); s.box(I.stone, [0,1.6,0], [18,3.2,18], "rock", 0);
    },
  },
  // From the ground at its foot: one stone stands up into the sky, and she has her back to it, a third as high.
  delve_standing: {
    eye: { at: [-26,3,-58], to: [4,37,0], high: 82 },
    scene: s => {
      s.box(I.stone, [6,30,4], [27,62,18], "rock", 0, [-.05,1,0], [-1,0,.2]);
      s.box(I.slateLight, [2,67,4], [20,16,15], "rock", 1, [-.14,1,0], [-1,0,.2]);
      s.box(I.moss, [13,10,-6], [11,14,3], "leaf", -1, [-.05,1,0], [-1,0,.2]);
      s.her({ yaw: -50, look: -30, lean: -6, fx: 5, bx: -3, hx: 6, hy: 9, gx: -5, gy: 9 }, {}, { at: [-14,0,-2] });
    },
  },
  // Out of her own wall: through the hole a stone has left the wolf looks in, and the stone is in her hand.
  delve_behindwall: {
    eye: { at: [-46,20,-3], to: [8,18,0], high: 36 },
    scene: s => {
      for (const [y, z, h, w] of [[6,0,12,170],[37,0,7,170],[20,56,28,78],[20,-52,28,72]] as const) s.earth(I.granite, [7,y,z], [6,h,w], "rock", -4);
      for (let j = 0; j < 6; j++) for (let i = -7; i < 7; i++) {
        const n = noise(i, j, 11), z = i*11+(j%2)*5.5+3;
        if (j >= 2 && j < 5 && Math.abs(z-2) < 15) continue;
        s.earth(n%3 === 0 ? I.slateLight : I.stone, [6+(n%3)*.5,j*6.6+3.3,z], [9,6.2,10.6], "rock", n%4-3);
      }
      s.figure("enemy/delve_wolf", "idle", [34,3,-8], [-.6,0,1], 1.5);
      s.glove([-14,13,-15], [-60,-16,-28], { kind: "stone", size: 1.3 }, [0,1,0], [1,0,-.3]);
    },
  },
  // The whole wall goes over like a wave, and the wolf is under it.
  delve_topple: {
    eye: { at: [-4,14,-72], to: [19,23,0], high: 50 },
    scene: s => {
      for (let j = 0; j < 9; j++) for (let i = -1; i < 4; i++) {
        const n = noise(i, j, 3), a = j/8, x = -14+a*a*46+(j > 6 ? (n%5)*1.6 : 0), y = 3+Math.sin(a*1.75)*46;
        s.box(n%3 === 0 ? I.slateLight : I.stone, [x,y+(j > 6 ? n%4-3 : 0),i*11+(j%2)*5-6], [9,6.2,10.4], "rock", n%4-2, [Math.sin(a*1.9)*1.1,Math.cos(a*1.9)+.1,(n%3-1)*.05*j*.4]);
      }
      s.box(I.stone, [45,34,-8], [9,6,9], "rock", 0, [.8,.5,.3]); s.box(I.slateLight, [54,22,2], [7,6,8], "rock", 1, [.3,.5,-.6]);
      s.figure("enemy/delve_wolf", "hit", [30,0,-4], [-1,0,-.1], .95);
    },
  },
  // From where the wolf stands: three Cairns abreast, and between two of them her cap and her eyes.
  delve_behindstones: {
    eye: { at: [80,19,-14], to: [0,16,-1], high: 42 },
    scene: s => {
      s.her({ yaw: 90, look: 58, lean: 6, y: -3, fx: 6, bx: -6, hx: 8, hy: 14, hz: -7, gx: 8, gy: 14, gz: 7 }, {}, { at: [-8,0,-6] });
      cairn(s, [14,0,-33], 6, 20); cairn(s, [16,0,4], 6, 20); cairn(s, [14,0,40], 6, 20);
    },
  },
  // The jar in the grass at night, as green as the grass, and out of the wolf that has fallen one light more comes to it.
  delve_glowworm: {
    eye: { at: [-10,12,-54], to: [8,12,0], high: 36 },
    light: { dark: 7 },
    scene: s => {
      s.halo([0,13,12], 46, I.moss);
      s.thing({ kind: "jar", size: 1.6 }, [0,8.6,0], [0,1,0], [-1,0,.2]);
      s.figure("enemy/delve_wolf", "defeat", [30,0,3], [-1,0,.1], 1);
      for (let i = 0; i < 15; i++) { const n = noise(i, 5); s.box(I.turfLit, [-34+i*6.4,2+n%4,16+(n%5)*3], [1.6,5+(n%4)*2,1.6], "leaf", n%3, [(n%5-2)*.1,1,0]); }
      for (const [x, y, z, w] of [[27,17,-3,2.4],[20,23,-2,2],[11,25,-3,2.4],[3,22,-5,2]] as const) s.box(I.lamp, [x,y,z], [w,w,w], "glass", 1);
      s.lamp([-4,14,-12], 46, 9);
    },
  },
  // The wolf up on his hind legs, black before a light as great as the moon.
  delve_dazzle: {
    eye: { at: [2,9,-66], to: [5,24,0], high: 48 },
    light: { dark: 8 },
    scene: s => {
      s.halo([-4,28,30], 84, I.gold); s.halo([-4,28,28], 62, I.lamp);
      s.figure("enemy/delve_wolf", "attack", [12,11,-3], [-.42,.9,0], 1.2, [.9,.42,0]);
      s.glove([-8,19,8], [-60,-12,14], { kind: "lamp", size: 1.7 }, [0,1,0], [-1,0,0]);
      s.lamp([-10,28,14], 40, 9);
    },
    narrow: { eye: { at: [6,9,-66], to: [9,24,0], high: 52 } },
  },
  // Her hand sets the lamp in the wall, and the stones about it are warm with it as far as we see.
  delve_niche: {
    eye: { at: [-24,21,-44], to: [2,18.5,0], high: 29 },
    light: { dark: 6 },
    scene: s => {
      for (const [x, y, w, h] of [[30,6,190,12],[30,34,190,12],[-39,20,66,18],[70,20,106,18]] as const) s.earth(I.granite, [x,y,5], [w,h,7], "rock", -4);
      for (let j = 0; j < 6; j++) for (let i = -7; i < 11; i++) {
        const n = noise(i, j, 13), x = i*11+(j%2)*5.5+3, far = Math.hypot(x-5, (j*6.6+3.3-20)*1.2);
        if (j >= 2 && j < 4 && Math.abs(x-5) < 11) continue;
        s.earth(far < 20 ? (n%2 ? I.beard : I.gold) : far < 33 ? (n%2 ? I.wood : I.beard) : far < 48 ? (n%3 ? I.stone : I.wood) : n%3 === 0 ? I.slateLight : I.stone, [x,j*6.6+3.3,4+(n%3)*.5], [10.6,6.2,12], "rock", n%4-2);
      }
      s.box(I.lamp, [5,20,11], [30,14,2], "glass", -1);
      s.glove([4,15,-4], [-34,2,-32], { kind: "lamp", size: 1.4 }, [0,1,0], [-1,0,.4]);
      s.lamp([5,20,-12], 74, 10);
    },
  },
  // She holds the lamp up as high as she can, and there is a whole hall about her: pillar after pillar has its light.
  delve_lightroom: {
    eye: { at: [-14,5,-62], to: [2,30,0], high: 60 },
    light: { dark: 6 },
    scene: s => hall(s),
    wide: { eye: { at: [10,8,-84], to: [24,28,0], high: 58 } },
  },
  // She on the hill, and in her two hands a stone as great and as round as the moon.
  delve_moonstone: {
    eye: { at: [-12,5,-74], to: [0,31,0], high: 66 },
    light: { dark: 6 },
    scene: s => {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) for (let k = -1; k <= 1; k++) {
        const n = noise(i, j, k+8), far = Math.hypot(i, j, k*1.4);
        if (far < 3.5) s.box(n%7 === 0 ? I.bluesilver : n%3 === 0 ? I.rime : I.ice, [i*6,46+j*6,k*6], [6,6,6], "glass", n%2);
      }
      s.halo([0,46,20], 78, I.bluesilver);
      s.her({ yaw: 30, look: 15, nod: -16, hx: 7, hy: 30, gx: -8, gy: 30, fx: 6, bx: -5 }, {}, { at: [0,-6,0] });
      s.box(I.turfLit, [0,-3,0], [44,6,24], "leaf", 0); s.box(I.turf, [4,-5,0], [70,6,34], "leaf", 0);
      s.lamp([0,40,-22], 40, 9);
    },
  },
  // The sun itself stands over the hill at night, and out of it her tools come flying.
  delve_noon: {
    eye: { at: [-10,8,-76], to: [3,31,0], high: 62 },
    light: { dark: 3 },
    scene: s => {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < 3.6) s.box(Math.hypot(i, j) < 2.4 ? I.lamp : I.gold, [-6+i*6,36+j*6,16], [6,6,6], "glass", noise(i, j)%2);
      for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; s.box(I.gold, [-6+Math.cos(a)*31,36+Math.sin(a)*31,16], [3.4,11,3.4], "glass", 1, [Math.cos(a),Math.sin(a),0]); }
      s.thing({ kind: "pick", size: 1.6 }, [17,47,-10], [.8,.6,0], [.6,-.8,0]);
      s.thing({ kind: "hammer", size: 1.5 }, [22,31,-12], [1,.05,0], [0,-1,0]); s.thing({ kind: "hatchet", size: 1.5 }, [16,15,-12], [.9,-.4,0], [-.4,-.9,0]);
      s.lamp([-6,36,4], 80, 8);
    },
  },
  // She empties a pail of light over the night, and it runs out over the ground.
  delve_pail: {
    eye: { at: [-10,16,-62], to: [8,22,0], high: 50 },
    light: { dark: 7 },
    scene: s => {
      s.thing({ kind: "pail", size: 2.1 }, [-12,38,0], [.75,.66,0], [.66,-.75,0]);
      for (let i = 0; i < 9; i++) { const a = i/8; s.box(i%2 ? I.lamp : I.gold, [-1+a*19,45-a*a*43,0], [6+a*3,8,9+a*5], "glass", 1, [Math.min(.9,.1+(1-a)*.9),-1,0]); }
      for (let i = 0; i < 26; i++) { const n = noise(i, 8), a = i*2.4, r = 5+(i%9)*2.6; s.box(n%3 ? I.lamp : I.gold, [20+Math.cos(a)*r*1.4,1+(n%2)*.5,Math.sin(a)*r-2], [7,2,7], "glass", n%2); }
      s.glove([-18,31,-6], [-60,10,-8]);
      s.lamp([16,14,-12], 54, 9);
    },
  },
  // The lamp on a peg in the rock, and all about it the ore it has found.
  delve_prospector: {
    eye: { at: [-34,24,-22], to: [20,25,0], high: 46 },
    light: { dark: 7 },
    scene: s => {
      s.rock(20, [[40,-20,10],[14,-26,9],[46,16,11],[12,20,12],[30,32,8],[28,-36,7],[50,-4,7],[6,-4,7]]);
      s.box(I.oak, [15,38,0], [16,3,3], "grain", 0);
      s.thing({ kind: "lamp", size: 1.9 }, [8,19,0], [0,1,0], [-.3,0,1]);
      s.halo([40,26,0], 60, I.gold);
      s.lamp([-4,26,-2], 48, 10);
    },
  },
  // One lamp before the glass and the same lamp in it.
  delve_mirror: {
    eye: { at: [-14,22,-66], to: [-9,21,2], high: 48 },
    light: { dark: 5 },
    scene: s => {
      for (const x of [-15,19]) s.box(I.brass, [x,20,4], [4,42,5], "steel", 1);
      for (const y of [1,41]) s.box(I.brass, [2,y,4], [38,4,5], "steel", 1);
      s.box(I.crown, [2,45,4], [12,5,5], "steel", 1);
      s.box(I.azure, [2,20,27], [42,42,2], "glass", -3);
      s.thing({ kind: "lamp", size: 1.7 }, [-27,9,-8], [0,1,0], [-1,0,.4]);
      s.thing({ kind: "lamp", size: 1.6 }, [3,11,18], [0,1,0], [-1,0,-.4]);
      s.lamp([-24,16,-18], 46, 9); s.lamp([3,18,8], 24, 9);
    },
  },
  // From over her lamp: its light goes out along the ground, wider and wider, and every wolf stands in it.
  delve_cast: {
    eye: { at: [-46,54,-34], to: [22,2,3], high: 58 },
    light: { dark: 8 },
    scene: s => {
      for (let i = 0; i < 13; i++) s.box(i%2 ? I.lamp : I.gold, [i*7-10,.5,0], [7,1,8+i*5.4], "glass", 0);
      s.figure("enemy/delve_wolf", "hit", [26,1,-10], [-1,0,.1], .9);
      s.figure("enemy/delve_wolf", "idle", [40,1,14], [-1,0,.2], .9);
      s.figure("enemy/delve_wolf", "attack", [62,1,-14], [-1,0,0], .9);
      s.glove([-20,14,0], [-60,24,-8], { kind: "lamp", size: 1.4 }, [0,1,0], [0,0,-1]);
      s.lamp([20,20,-10], 70, 9);
    },
  },
  // The light has caught the polished head, and the wolf has his eyes shut against it.
  delve_mallet: {
    eye: { at: [-26,14,-58], to: [8,22,0], high: 52 },
    scene: s => {
      s.figure("enemy/delve_wolf", "hit", [30,0,-2], [-1,0,.1], 1.1);
      s.glove([-10,14,-10], [-46,0,-22], { kind: "mallet", size: 1.9 }, [.2,1,0], [1,-.2,0]);
      for (let i = 0; i < 8; i++) { const a = i*Math.PI/4+.2, r = i%2 ? 9 : 12; s.box(I.rime, [4+Math.cos(a)*r,37+Math.sin(a)*r,-19], [1.8,i%2 ? 7 : 13,1.4], "glass", 1, [Math.cos(a),Math.sin(a),0]); }
      s.box(I.rime, [4,37,-19], [5,5,2], "glass", 1);
    },
  },
  // Over the head of the near wolf and on: the hatchet is for the one that stands farthest off.
  delve_hatchet: {
    eye: { at: [-26,12,-62], to: [16,23,0], high: 46 },
    scene: s => {
      s.thing({ kind: "hatchet", size: 2.1 }, [3,31,-10], [.8,.6,0], [.6,-.8,0]);
      s.figure("enemy/delve_wolf", "hit", [14,0,-4], [-1,0,.1], .85);
      s.figure("enemy/delve_wolf", "idle", [70,0,6], [-1,0,-.1], .9);
      for (const [x, y] of [[-12,31],[-17,26],[-11,22]] as const) s.box(I.mist, [x,y,-9], [13,1.2,1.2], "glass", 1);
    },
  },
  // Under the turf he stands on: the adze is in the bank, and it comes down with him.
  delve_adze: {
    eye: { at: [4,-2,-78], to: [6,-3,0], high: 52 },
    bare: true,
    scene: s => {
      for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) {
        const n = noise(i, j, 9), x = 14+i*9+(j%2)*4+(j === 1 ? 10 : j === 2 ? 14 : j === 3 ? 6 : 0);
        s.earth(j === 0 ? I.turf : n%5 === 0 ? I.slateDeep : I.bark, [x,-4.5-j*9,4], [9,9,24], j === 0 ? "leaf" : "rock", -(n%3));
      }
      s.earth(I.peat, [0,-52,4], [320,14,40], "rock", -2);
      s.ridge(I.folkDeep, 105, 16);
      s.box(I.turf, [4,-7,0], [18,8,20], "leaf", 1, [.5,1,0]);
      s.figure("enemy/delve_wolf", "hit", [12,1,-2], [-.86,-.4,-.1], 1.05, [-.4,.9,0]);
      s.glove([-12,-28,-4], [-58,-44,-10], { kind: "adze", size: 1.8 }, [.7,.75,0], [.75,-.7,0]);
      s.chips([I.bark,I.peat,I.turf], [12,-14,-6], 12, 14, 2, [-.6,-.2,-.4]);
    },
  },
  // On the ground, close by: a stone as large as a house, and a sliver of oak under its edge that lifts it.
  delve_shim: {
    eye: { at: [-26,7,-42], to: [3,13,0], high: 33 },
    scene: s => {
      s.box(I.slate, [12,3,2], [70,6,30], "rock", 0);
      s.box(I.stone, [20,21,2], [46,24,26], "rock", 1, [-.2,1,0]);
      s.box(I.wood, [-3,8,-2], [22,3.4,10], "grain", 1, [-.16,1,0]);
      s.glove([-15,7,-3], [-50,14,-12]);
      s.chips([I.slateLight,I.rime], [2,10,-6], 7, 10, 1.4, [-.4,.6,-.5]);
    },
  },
  // Out of the ground before it: the stone comes in two, and the wedge goes down between the halves.
  delve_wedge: {
    eye: { at: [-14,6,-58], to: [2,24,0], high: 52 },
    scene: s => {
      for (const d of [-1,1]) {
        s.box(d < 0 ? I.stone : I.slateLight, [2+d*14,20,2], [18,42,18], "rock", d < 0 ? 0 : 1, [d*.36,1,0]);
        s.box(I.slate, [2+d*6,4,1], [12,10,20], "rock", 0, [d*.2,1,0]);
      }
      s.box(I.azure, [2,33,0], [10,17,12], "steel", 1); s.box(I.azure, [2,20,0], [5,12,10], "steel", 0); s.box(I.gold, [2,43,0], [16,5,15], "steel", 1);
      s.chips([I.lamp,I.slateLight,I.stone], [2,30,-4], 14, 26, 2.2, [0,.7,-.4]);
    },
  },
  // At the mouth of the cut: he comes in below, and she is on the rock over his head with the long blade.
  delve_ambush: {
    eye: { at: [-10,9,-70], to: [6,24.5,0], high: 55 },
    scene: s => {
      for (const [x, y, z, w, h, d, n] of [[-20,5,4,34,11,32,0],[-23,16,5,32,12,30,1],[-46,12,6,24,25,30,2],[-60,30,8,30,14,28,3]] as const) s.box(n%2 ? I.slate : I.granite, [x,y,z], [w,h,d], "rock", -n%2, [n*.02-.03,1,0]);
      s.her({ yaw: 70, look: 50, lean: 22, nod: 16, y: -5, fx: 7, bx: -7, hx: 12, hy: 14, gx: 9, gy: 12, ta: 50 }, { lead: { kind: "blade", size: 1.4 } }, { at: [-17,22,0] });
      s.figure("enemy/delve_wolf", "idle", [30,0,-4], [-1,0,-.1], 1);
    },
  },
  // Three of her tools hung up in a row, and on the fourth peg her cap.
  delve_aside: {
    eye: { at: [-8,27,-60], to: [0,25,0], high: 40 },
    scene: s => {
      for (let i = -14; i <= 15; i++) s.earth(i%3 ? I.bark : I.oak, [i*9,28,9], [8.6,70,4], "grain", (noise(i, 2)%3)-1);
      s.box(I.wood, [0,40,5], [84,4,4], "grain", 1);
      for (const x of [-28,-9,10,29]) s.box(I.iron, [x,40,2], [2,2,5], "steel", 1);
      s.thing({ kind: "pick", size: 1.35 }, [-28,20,1], [0,1,0], [1,0,0]);
      s.thing({ kind: "hammer", size: 1.35 }, [-8,20,1], [0,1,0], [1,0,0]);
      s.thing({ kind: "hatchet", size: 1.35 }, [11,20,1], [0,1,0], [1,0,0]);
      s.box(I.hair, [30,33,0], [14,9,9], "hide", 0); s.box(I.hair, [30,28,-3], [17,2.4,12], "hide", 1); s.box(I.lamp, [28,34,-5.4], [5,4,2], "glass", 1);
    },
  },
  // The wheel comes at us, the load over it, and behind the load she has her back in it.
  delve_barrow: {
    eye: { at: [42,16,-58], to: [-2,18,0], high: 46 },
    scene: s => {
      s.her({ yaw: 80, look: 60, lean: 20, fx: 9, bx: -10, hx: 12, hy: 15, hz: -6, gx: 12, gy: 15, gz: 6 }, {}, { at: [-31,0,0] });
      s.box(I.wood, [6,17,0], [30,12,18], "grain", 0, [-.08,1,0]); s.box(I.oak, [6,23.5,0], [33,2.4,20], "grain", 1, [-.08,1,0]);
      for (const z of [-8,8]) { s.box(I.oak, [-2,12,z], [54,2.6,2.6], "grain", 1, [.1,1,0]); s.box(I.oak, [-6,5,z], [3,11,3], "grain", 0, [.15,1,0]); }
      for (const [w, h] of [[15,8],[8,15],[12.4,12.4]] as const) s.box(I.iron, [27,7.6,0], [w,h,5], "steel", w === h ? 0 : 1);
      s.box(I.gold, [27,7.6,0], [4,4,7], "steel", 1);
      for (const [x, y, w, n] of [[-1,29,13,0],[12,29,12,1],[5,37,11,2],[15,26,8,3]] as const) s.box(n%2 ? I.slateLight : I.stone, [x,y,(n%3-1)*3], [w,w*.7,w], "rock", n%2, [(n-1)*.08,1,.05]);
    },
  },
  // Close over the ground: the spade goes under what lies about, and all of it flies.
  delve_clear: {
    eye: { at: [-16,8,-56], to: [8,19,0], high: 42 },
    scene: s => {
      s.glove([-22,17,-4], [-70,34,-10], { kind: "spade", size: 1.9 }, [.85,-.3,0], [.3,.85,0]);
      for (const [x, y, z, w, n] of [[11,22,-2,9,0],[9,34,4,7,1],[19,31,-6,10,2],[24,42,2,8,3],[31,30,3,7,4],[34,38,-7,9,5],[43,34,2,8,6],[22,20,6,6,7],[41,23,-4,7,8],[52,27,3,8,9]] as const) s.box(n%3 ? I.stone : I.slateLight, [x,y,z], [w,w*.8,w*.9], "rock", n%3-1, [(noise(n, 3)%5-2)*.4,1,(n%3-1)*.4]);
      for (let i = 0; i < 5; i++) { const n = noise(i, 7); s.box(n%2 ? I.stone : I.slate, [8+i*8,2+n%2,(n%5-2)*5], [9,5+n%4,8], "rock", -(n%2), [(n%3-1)*.2,1,0]); }
    },
  },
  // The vein goes up like powder: rock and ore come out of the wall at us on every side.
  delve_burst: {
    eye: { at: [-52,28,-14], to: [16,27,0], high: 56 },
    light: { dark: 5 },
    scene: s => {
      s.rock(34);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (Math.hypot(i-4, j-4) < 3.4+noise(i, j)%2) s.box(Math.hypot(i-4, j-4) < 2.3 ? I.rime : I.ice, [29,27+(j-4)*5,(i-4)*5], [3,5,5], "glass", noise(i, j)%2);
      for (let i = 0; i < 17; i++) {
        const n = noise(i, 12), a = i*2.4, far = 12+(n%6)*3.4, near = 26-(n%7)*6;
        s.box(n%4 === 0 ? I.slate : I.bluesilver, [near,27+Math.sin(a)*far,Math.cos(a)*far*1.35], [6+n%5,6+n%4,6+n%5], n%4 === 0 ? "rock" : "steel", 1, [.3,Math.sin(a),Math.cos(a)]);
      }
      s.lamp([18,27,0], 50, 9);
    },
  },
  // In the drift behind her: the vein runs on along the wall into the dark, and she goes after it with her light.
  delve_follow: {
    eye: { at: [-58,21,-3], to: [20,20,2], high: 46 },
    light: { dark: 8 },
    scene: s => {
      s.level(I.slateDeep, 46, { unit: 9 });
      for (let i = -9; i < 14; i++) for (let j = 0; j < 5; j++) for (const d of [-1,1]) { const n = noise(i, j, d+4); s.earth(n%4 === 0 ? I.granite : I.slate, [i*9+(j%2)*4,4.5+j*9,d*(27+n%4)], [9,9,9], "rock", -(n%3)); }
      for (let i = 0; i < 22; i++) { const n = noise(i, 15); s.box(n%3 ? I.bluesilver : I.ice, [-34+i*6,22+Math.sin(i*.55)*9,21.4], [7,6+n%4,4], "steel", 1); s.box(I.rime, [-33+i*6,24+Math.sin(i*.55)*9,19.4], [2,2,1.4], "glass", 1); }
      s.her({ yaw: 90, look: 110, fx: 6, bx: -6, hx: 8, hy: 30, hz: 4, gx: -5, gy: 9 }, {}, { at: [34,0,2] });
      s.thing({ kind: "lamp", size: 1.2 }, [44,27,8], [0,1,0], [-1,0,0]);
      s.lamp([36,26,10], 70, 9); s.lamp([-30,24,4], 34, 6);
    },
  },
  // She crouches behind a heap of ore as tall as she is, both arms over her head.
  delve_dowsing: {
    eye: { at: [70,21,-22], to: [6,15,0], high: 37 },
    scene: s => {
      s.her({ yaw: 86, look: 70, lean: 8, nod: -4, y: -4, fx: 5, bx: -5, hx: 15, hy: 19, hz: -8, gx: 15, gy: 19, gz: 8 }, {}, { at: [3,0,0] });
      heap(s, 18);
    },
    narrow: { eye: { at: [70,21,-22], to: [6,15,0], high: 44 } },
  },
  // Over the slab: the iron draws its line across the stone, and the line is lit where it has just been.
  delve_scoring: {
    eye: { at: [-16,38,-34], to: [6,10,0], high: 34 },
    scene: s => {
      s.earth(I.stone, [8,4,0], [96,8,56], "rock", -2); s.earth(I.slate, [8,-2,0], [104,6,64], "rock", -1);
      for (let i = 0; i < 11; i++) s.box(i > 7 ? I.lamp : i > 4 ? I.gold : I.flame, [38-i*4,8.4,-13+i*1.8+(i%2)*2.4], [5.4,1.6,3.8], "glass", 1, [0,1,0], [-1,0,(i%2 ? .5 : -.4)]);
      s.box(I.iron, [-5,14,7], [3.4,14,3.4], "steel", 0, [-.55,1,.2]); s.box(I.bluesilver, [-1.6,9.2,6], [7,3,3.4], "steel", 1, [-.55,1,.2]);
      s.glove([-13,27,10], [-52,46,30], { kind: "stone", size: 1.05 }, [-.55,1,.2], [1,.5,0]);
      s.chips([I.lamp,I.flame,I.gold], [-1,10,5], 14, 13, 1.5, [.5,.9,-.4], 4);
    },
  },
  // From where the crack begins, at our feet: it runs through the ground to the wolf, and opens under him.
  delve_faultline: {
    eye: { at: [-50,26,-10], to: [16,8,0], high: 42 },
    scene: s => {
      let z = -4;
      for (let i = 0; i < 16; i++) {
        const w = 9-i*.35, turn = [5,-7,6,3,-8,-4,7,5,-6,4][i%10]!;
        s.box(I.flame, [-30+i*6,.5,z], [7.4,1,w+3.4], "glass", 0, [0,1,0], [-1,0,turn*.12]); s.box(I.coal, [-30+i*6,1.2,z], [7.8,.8,w], "rock", -4, [0,1,0], [-1,0,turn*.12]);
        z += turn*.8;
      }
      for (const [x, d, h] of [[-14,12,5],[4,-13,6],[20,12,5],[34,-12,7],[50,13,8]] as const) s.box(I.slate, [x,h/2-1,d], [13,h,8], "rock", 0, [0,1,d*.03]);
      s.figure("enemy/delve_wolf", "hit", [58,3,-2], [-.4,0,1], 1.05);
    },
  },
  // The club comes down on her shield and goes to pieces on it.
  delve_holdsplit: {
    eye: { at: [30,20,-72], to: [6,21,0], high: 42 },
    scene: s => {
      s.her({ yaw: 78, look: 50, lean: 12, nod: 6, shut: 1, fx: 8, bx: -8, hx: 9, hy: 14, hz: 3, gx: 9, gy: 12, gz: 6 }, {}, { at: [-17,0,0] });
      s.thing({ kind: "shield", size: 1.5 }, [-3,17,2], [.16,1,0], [1,0,-.3]);
      // The head of the club in pieces, each a little farther from the shield than the one before, and its haft whole.
      s.box(I.wood, [38,35,0], [44,6.4,6.4], "grain", 0, [-.35,1,0]);
      for (const [x, y, z, w, h, a] of [[12,27,-3,11,14,.5],[23,37,2,13,13,-.3],[22,22,-3,12,11,.2],[11,40,2,8,8,-.7],[30,13,-8,7,7,.6],[11,12,-8,6,5,.3]] as const) s.box(h > 11 ? I.stone : I.slateLight, [x,y,z], [w,h,12*w/13], "rock", 0, [a,1,.1]);
      s.chips([I.slateLight,I.rime,I.stone], [9,26,-8], 18, 22, 2.6, [.3,.35,-.3], 4);
    },
    narrow: { eye: { at: [30,20,-72], to: [2,21,0], high: 50 } },
  },
  // One finger at her mouth: beside her he lies asleep.
  delve_hush: {
    eye: { at: [4,28,-54], to: [3,23,0], high: 33 },
    scene: s => {
      s.her({ yaw: 12, look: 20, lean: 5, nod: 4, hx: 3, hy: 22, hz: -9, gx: -9, gy: 8 }, {}, { at: [-6,0,-10] });
      s.box(I.furDeep, [-1.5,23.5,-20.5], [1.6,5.6,1.6], "hide", 1);
      s.figure("enemy/delve_wolf", "defeat", [32,0,22], [-1,0,-.1], 1.25);
    },
  },
  // Her own shadow beside her on the rock, as large as a second one of her: two picks, one swing.
  delve_doubleshift: {
    eye: { at: [-14,16,-72], to: [2,24,0], high: 54 },
    scene: s => twoshift(s),
    wide: { eye: { at: [-6,14,-78], to: [6,21,0], high: 44 } },
  },
  // The bit goes in at the left, and the rock comes apart ahead of it.
  delve_drill: {
    eye: { at: [-14,22,-54], to: [4,20,0], high: 42 },
    scene: s => {
      s.glove([-24,20,-4], [-74,16,-12], { kind: "drill", size: 1.9 }, [1,0,0], [0,1,0]);
      for (const [x, y, w, h, r] of [[32,34,34,18,.1],[36,8,38,17,-.05],[50,21,22,14,.04]] as const) s.box(I.stone, [x,y,2], [w,h,26], "rock", 0, [r,1,0]);
      s.chips([I.rime,I.slateLight,I.stone], [18,21,-10], 18, 20, 2, [-.5,.3,-.5]);
    },
  },
  // Where the wolf has fallen something shines in the dust, and she has seen it.
  delve_luckyfind: {
    eye: { at: [-20,8,-50], to: [2,13,0], high: 34 },
    scene: s => {
      s.figure("enemy/delve_wolf", "defeat", [32,0,6], [-1,0,.1], 1.05);
      s.box(I.bluesilver, [-5,6,-8], [11,11,10], "steel", 1, [.25,1,.1]); s.box(I.ice, [1,3.4,-13], [6,6,6], "steel", 1, [-.2,1,0]); s.box(I.rime, [-8,9.4,-13], [3.4,3.4,1.6], "glass", 1);
      for (let i = 0; i < 7; i++) { const a = .25+i*.44; s.box(I.lamp, [-5+Math.cos(a)*15,8+Math.sin(a)*15,-6], [1.6,6,1.6], "glass", 1, [Math.cos(a),Math.sin(a),0]); }
      s.glove([-14,17,-8], [-46,44,-6]);
    },
  },
  // From over her hand: sand runs out of it over the ice on the blocks.
  delve_salt: {
    eye: { at: [-24,40,-46], to: [4,12,0], high: 48 },
    scene: s => {
      for (let i = -2; i < 4; i++) { s.box(I.slate, [i*18,5,0], [17,10,18], "rock", 0); s.box(i < 1 ? I.beard : I.ice, [i*18,10.8,0], [17,1.8,18], i < 1 ? "rock" : "glass", 1); }
      s.glove([-2,34,-2], [-46,46,-24], { kind: "sack", size: 1.3 }, [-.8,.4,0], [.4,.8,0]);
      for (let i = 0; i < 34; i++) { const n = noise(i, 16), a = (i%17)/17; s.box(n%3 ? I.beard : I.gold, [10+(n%7-3)*(.5+a*1.5),30-a*18,(n%5-2)*(.6+a*1.8)], [1.8,2.4,1.8], "rock", 1); }
    },
  },
  // What she has thrown out of the hill: a heap as high as a house, and she on the top tips one more barrow on it.
  delve_tailings: {
    eye: { at: [-20,5,-80], to: [4,28.5,0], high: 75 },
    scene: s => {
      for (let j = 0; j < 7; j++) for (let i = -7; i <= 7; i++) for (const k of [-1,0]) {
        const n = noise(i, j, k+3), reach = 7.2-j*1.05;
        if (Math.abs(i) <= reach) s.box(n%6 === 0 ? I.bluesilver : n%3 === 0 ? I.slate : I.granite, [i*7+(j%2)*3+n%3,j*5.4+2.5,k*8-j*.6*k+(Math.abs(i)*1.2)], [8,6.4,9], "rock", n%3-1, [(n%5-2)*.12,1,(n%3-1)*.12]);
      }
      s.her({ yaw: 70, look: 50, lean: 14, nod: 10, fx: 5, bx: -5, hx: 11, hy: 15, gx: 10, gy: 13 }, { lead: { kind: "spade", size: 1.1 } }, { at: [-2,37,-2] });
    },
  },
  // Along the row she has drilled: hole behind hole in the rock's edge, a spike in each, and the last not yet home.
  delve_drillline: {
    eye: { at: [-34,34,-34], to: [14,17,0], high: 40 },
    scene: s => {
      s.earth(I.stone, [30,8,4], [120,16,30], "rock", -1); s.earth(I.slate, [30,2,2], [128,4,36], "rock", -1);
      for (let i = 0; i < 6; i++) {
        const x = -8+i*15;
        s.box(I.coal, [x,16.3,0], [8,.8,8], "rock", -4); s.box(I.bluesilver, [x,i ? 19 : 25,0], [4,i ? 9 : 20,4], "steel", 0); s.box(I.rime, [x,i ? 24 : 35.5,0], [6,2.4,6], "steel", 1);
        if (i < 5) s.box(I.coal, [x+7.5,16.4,(i%2 ? 1 : -1)*.8], [9,.8,1.6], "rock", -4);
      }
      s.glove([-8,29,-1], [-52,44,-14]);
    },
  },
  // Four stones alone on a hill at evening, and she beside them, her hand on the top one.
  delve_cairn: {
    eye: { at: [-30,10,-66], to: [2,15,0], high: 40 },
    scene: s => {
      const top = cairn(s, [8,0,0], 4, 22);
      s.her({ yaw: 74, look: 60, hx: 13, hy: top-4, hz: 0, lean: 6, gx: -5, gy: 9 }, {}, { at: [-14,0,-1] });
    },
  },
  // A pile with ore in its crown, before the rock that it digs.
  delve_claimcairn: {
    eye: { at: [-46,20,-34], to: [8,21,0], high: 45 },
    scene: s => {
      s.rock(30, [[30,22,9],[14,30,7]]);
      const top = cairn(s, [8,0,0], 4, 20);
      s.box(I.bluesilver, [8,top+5,0], [11,11,11], "steel", 1, [.2,1,.1], [-1,0,.5]);
      s.box(I.rime, [5,top+9,-4], [5,5,5], "glass", 0, [.2,1,.1], [-1,0,.5]);
      s.box(I.bluesilver, [13,top+2,-5], [6,6,6], "steel", 0, [-.3,1,.1], [-1,0,.2]);
    },
  },
  // From her own eyes, down: four small stones in a row on the grass, and her glove at the fourth, which is gold.
  delve_counting: {
    eye: { at: [-14,56,-10], to: [6,0,-3], high: 40, up: [1,.3,0] },
    scene: s => {
      for (let i = 0; i < 4; i++) {
        const z = 16-i*10.6;
        s.box(i === 3 ? I.gold : i%2 ? I.slateLight : I.stone, [8,3.5,z], [9,7,8.6], i === 3 ? "steel" : "rock", 1, [.05,1,(i%3-1)*.08], [-1,0,(i%3-1)*.2]);
      }
      s.glove([4,8,-17.4], [-22,22,-34], { kind: "coin", size: 1.7 }, [0,1,0], [1,0,0]);
    },
  },
  // Between two stones of the pile, from its far side: her face, and the lamp she reads them by.
  delve_readstones: {
    eye: { at: [58,22,-6], to: [6,22,0], high: 30 },
    light: { dark: 5 },
    scene: s => {
      s.her({ yaw: 90, look: 96, lean: 14, nod: 0, hx: 6, hy: 8, gx: -3, gy: 8 });
      s.glove([17,16,-8], [6,8,-12], { kind: "lamp", size: 1 }, [0,1,0], [0,0,-1]);
      s.halo([4,24,-8], 40, I.gold);
      s.box(I.stone, [30,5,0], [18,18,46], "rock", 0);
      s.box(I.slateLight, [30,17,17], [16,22,16], "rock", 0, [0,1,.05]);
      s.box(I.stone, [30,17,-20], [16,20,14], "rock", 1, [0,1,-.06]);
      s.box(I.slateLight, [30,33,-2], [18,9,50], "rock", 0, [0,1,.04]);
      s.lamp([19,24,-7], 40, 9);
    },
  },
  // Two Cairns side by side, alike, with gold on both.
  delve_guide: {
    eye: { at: [0,21,-66], to: [0,17,0], high: 47 },
    scene: s => {
      for (const x of [-15,15]) { const top = cairn(s, [x,0,0], 4, 23); s.box(I.gold, [x,top+4,0], [9,8,9], "steel", 1, [.08,1,0]); }
    },
    narrow: { scene: s => {
      for (const x of [-10,10]) { const top = cairn(s, [x,0,0], 4, 17); s.box(I.gold, [x,top+4,0], [8,8,8], "steel", 1, [.08,1,0]); }
    } },
  },
  // Its head is a stone among the stones: the maul stands between two piles, and is as tall as they are.
  delve_cairnhammer: {
    eye: { at: [-10,10,-70], to: [2,23,0], high: 50 },
    scene: s => {
      cairn(s, [-26,0,4], 4, 18); cairn(s, [32,0,6], 4, 18);
      s.box(I.wood, [3,14,-4], [3.6,34,3.6], "grain", 0, [.12,1,0]);
      s.box(I.stone, [6,34,-4], [30,14,15], "rock", 1, [.12,1,0]);
      s.box(I.brass, [6,34,-4], [5,15,16], "steel", 0, [.12,1,0]);
      s.glove([2.4,14,-5], [-58,-16,-46], { kind: "coin", size: 1.3 }, [.12,1,0], [1,0,0]);
    },
  },
  // Both hands on the great hammer, all of her behind it, and her shield flies off to the side.
  delve_counterweight: {
    eye: { at: [8,34,82], to: [6,20,0], high: 50 },
    scene: s => {
      s.her({ yaw: 74, look: 60, lean: -50, nod: 20, fx: 14, bx: 8, hx: 6, hy: 20, gx: 3, gy: 17 }, {}, { at: [-10,0,0] });
      s.box(I.wood, [5,28,0], [28,3.4,3.4], "grain", 0, [-.7,1,0]);
      s.built(m => { m.add(I.slate, -10,-10,-10, 20,20,20, "rock", 0); m.add(I.brass, -10.6,-3,-10.6, 21.2,6,21.2, "steel"); }, [22,39,0], [-.7,1,0], [-1,0,0]);
      s.thing({ kind: "shield", size: 1.9 }, [22,9,22], [-.75,.55,-.35], [.25,.75,.6]);
    },
    narrow: { eye: { at: [8,34,82], to: [7,21,0], high: 58 } },
  },
  // The case open before us, lined in red, and in it the smith's own pick, gold from end to end.
  delve_heirloom: {
    eye: { at: [-20,50,-50], to: [1,10,2], high: 46 },
    scene: s => {
      s.box(I.oak, [0,3,0], [74,6,30], "grain", -1); s.box(I.scarf, [0,6.6,0], [68,1.4,25], "weave", -2);
      for (const d of [-1,1]) { s.box(I.oak, [0,7,d*14], [74,7,3], "grain", 1); s.box(I.oak, [d*36,7,0], [3,7,28], "grain", 0); }
      s.box(I.oak, [0,24,18], [74,30,3], "grain", 0, [0,1,.35]); s.box(I.scarf, [0,24,15.8], [66,24,1.4], "weave", -2, [0,1,.35]);
      for (const x of [-22,22]) s.box(I.gold, [x,9.4,-15.8], [5,6,1.6], "steel", 1);
      s.box(I.gold, [-8,10,1], [38,3.6,3.6], "steel", 0); s.box(I.amber, [-24,10,1], [8,4.4,4.4], "weave", 0);
      s.box(I.gold, [14,10.6,1], [6,5,8], "steel", 1); for (const d of [-1,1]) { s.box(I.crown, [13,10.6,1+d*7], [5,4,8], "steel", 1); s.box(I.rime, [10.6,10.6,1+d*11.4], [6,3.4,3], "steel", 1); }
    },
  },
  // Low before her: the great maul has gone along the row, and three wolves fly from it, one past another.
  delve_sledge: {
    eye: { at: [9,9,-92], to: [12,21,0], high: 50 },
    scene: s => {
      s.her({ yaw: 60, twist: 20, look: 50, lean: 14, fx: 12, bx: -8, hx: 13, hy: 21, hz: -6, gx: 11, gy: 19, gz: -6 }, {}, { at: [-14,0,0] });
      s.box(I.wood, [8,23,-11], [32,3.4,3.4], "grain", 0, [-.1,1,0]);
      s.built(m => { m.add(I.iron, -7,-13,-7, 14,26,14, "steel"); for (const y of [-9,5]) m.add(I.brass, -7.6,y,-7.6, 15.2,4,15.2, "steel"); }, [26,25,-12], [-.1,1,0], [-1,0,0]);
      s.figure("enemy/delve_wolf", "hit", [45,25,2], [-.9,-.5,-.3], 1, [-.4,1,0]);
      s.figure("enemy/delve_wolf", "hit", [72,26,0], [-.4,.9,-.2], 1, [.9,.3,0]);
      s.figure("enemy/delve_wolf", "hit", [96,16,-10], [.6,-.8,0], 1, [-.7,-.7,0]);
    },
  },
  // The sun is going down behind the hill, and she stands on it and drinks before the next one.
  delve_longshift: {
    eye: { at: [0,10,-84], to: [4,25,0], high: 58 },
    light: { from: "behind" },
    scene: s => {
      s.halo([30,20,60], 66, I.lamp);
      s.box(I.slate, [-14,6,3], [26,12,16], "rock", -2);
      s.her({ yaw: 84, look: 88, nod: -30, lean: -14, fx: 15, bx: 11, hx: 13, hy: 27, ta: -130, gx: -8, gy: 8 }, { lead: { kind: "flask", size: 1.5 } }, { at: [-14,11,0] });
    },
  },
  // Straight before it: black slates on their edges, and the wolf that has bitten one.
  delve_shalewall: {
    eye: { at: [34,14,-60], to: [13,15,0], high: 40 },
    scene: s => {
      for (let i = 0; i < 13; i++) {
        const n = noise(i, 3), h = 19+n%9;
        s.box(n%3 ? I.slateDeep : I.basalt, [-38+i*4.6, h/2-1, (n%3)-1], [3.4,h,13], "bed", n%3-1, [.16+(n%4)*.05,1,0]);
      }
      s.figure("enemy/delve_wolf", "hit", [37,0,-2], [-1,0,-.25], 1.15);
      s.chips([I.slateDeep,I.basalt,I.azure], [21,17,-4], 9, 11, 2.2, [.4,.9,-.4], 5);
    },
  },
  // The anvil from the floor of the smithy, a blade red on it, and the hammer over both.
  delve_anvil: {
    eye: { at: [-24,10,-54], to: [2,21,0], high: 46 },
    scene: s => {
      s.box(I.oak, [0,4,0], [26,9,20], "grain", 0); s.box(I.slateDeep, [0,11,0], [16,8,12], "steel", 1); s.box(I.slate, [2,19,0], [44,9,16], "steel", 1); s.box(I.slate, [-24,20,0], [12,6,9], "steel", 0);
      s.box(I.flame, [6,25,-1], [40,2.6,6], "glass", 1); s.box(I.gold, [2,25.4,-1], [16,2.6,6.4], "glass", 1);
      s.glove([-14,43,-2], [-56,56,-14], { kind: "hammer", size: 1.6 }, [.95,-.1,0], [-.1,-.95,0]);
      s.chips([I.lamp,I.flame,I.gold], [8,28,-3], 14, 16, 1.6, [.2,.9,-.3], 3);
    },
  },
  // Through grass and earth and rock: the auger goes straight down to the ore.
  delve_auger: {
    eye: { at: [-6,-2,-80], to: [0,-8,0], high: 62 },
    bare: true,
    scene: s => {
      for (let j = 0; j < 6; j++) for (let i = -14; i <= 14; i++) { const n = noise(i, j, 9); s.earth(j === 0 ? I.turf : n%5 === 0 ? I.slateDeep : I.bark, [i*9+(j%2)*4,-4.5-j*9,6], [9,9,20], j === 0 ? "leaf" : "rock", -(n%3)); }
      s.earth(I.turf, [0,-2,70], [300,4,110], "leaf", -1); s.ridge(I.folkDeep, 105, 16);
      s.box(I.peat, [0,-18,-4], [14,38,2], "rock", -4);
      s.box(I.wood, [0,17,-6], [34,4,4], "grain", 1); s.box(I.iron, [0,-4,-6], [4,42,4], "steel", 0);
      for (let i = 0; i < 7; i++) s.box(i%2 ? I.rime : I.iron, [0,-2-i*4.6,-6], [12,2.4,8], "steel", 1, [i%2 ? .34 : .3,1,0]);
      s.glove([-14,17,-6], [-52,30,-10]); s.glove([14,17,-6], [52,30,-10]);
      for (const [x, y, w] of [[1,-40,13],[-13,-37,8],[14,-36,9]] as const) { s.box(I.bluesilver, [x,y,-6], [w,w*.8,8], "steel", 1); s.box(I.rime, [x-2,y+2,-11], [w*.3,w*.3,2], "glass", 1); }
    },
  },
  // Both her hands on the end of the bar, and the block comes out of the hill.
  delve_bar: {
    eye: { at: [-14,8,-76], to: [-3,25,0], high: 58 },
    scene: s => {
      for (const [x, y, w, h, n] of [[58,16,44,32,0],[56,44,40,22,1]] as const) s.box(n ? I.slate : I.granite, [x,y,6], [w,h,30], "rock", -n);
      s.box(I.stone, [24,18,2], [28,24,24], "rock", 1, [-.22,1,0]); s.box(I.slateDeep, [6,4,2], [10,8,14], "rock", 0);
      s.box(I.bluesilver, [-5,24,-3], [4.6,64,4.6], "steel", 1, [-.8,.95,0]);
      s.glove([-24,43,-3], [-62,20,-18], null, [-.8,.95,0], [.95,.8,0]); s.glove([-16,35,-3], [-64,8,-14], null, [-.8,.95,0], [.95,.8,0]);
    },
  },
  // From over him: where he has set his foot the ground goes, crack upon crack.
  delve_brittle: {
    eye: { at: [-26,58,-30], to: [4,0,0], high: 48 },
    scene: s => {
      for (let i = 0; i < 9; i++) {
        const a = i*Math.PI*2/9+.2;
        for (let j = 1; j < 6; j++) { const b = a+(noise(i, j)%5-2)*.09, r = j*6; s.box(I.coal, [6+Math.cos(b)*r,.4,Math.sin(b)*r], [7,.9,4.4-j*.6], "rock", -4, [0,1,0], [-Math.cos(b),0,-Math.sin(b)+(j%2 ? .35 : -.35)]); }
      }
      for (let i = 0; i < 7; i++) { const a = i*.9+.5; s.box(I.slate, [6+Math.cos(a)*17,2,Math.sin(a)*17], [10,3,9], "rock", 1, [Math.cos(a)*.35,1,Math.sin(a)*.35]); }
      s.figure("enemy/delve_wolf", "hit", [6,1,0], [-1,0,.7], 1.1);
    },
  },
  // From beneath it: the great flat stone comes down on the Cairn, and she is under its edge with her arms up.
  delve_capstone: {
    eye: { at: [-18,4,-72], to: [0,28,0], high: 58 },
    scene: s => {
      cairn(s, [10,0,0], 6, 22);
      s.box(I.slateLight, [4,42,0], [58,9,34], "rock", 1, [.07,1,0]); s.box(I.rime, [4,46.8,0], [56,1.2,33], "rock", 0, [.07,1,0]);
      s.her({ yaw: 40, look: 20, nod: -14, fx: 6, bx: -6, hx: 6, hy: 36, gx: -7, gy: 36 }, {}, { at: [-17,2,-4] });
    },
  },
  // Out of the drift at us: the cart, heaped with ore.
  delve_cart: {
    eye: { at: [58,12,-20], to: [0,22,0], high: 55 },
    light: { dark: 3 },
    scene: s => {
      for (const z of [-11,11]) s.box(I.iron, [10,1,z], [130,2,2.4], "steel", 1);
      for (let i = -5; i < 7; i++) s.box(I.oak, [i*11,.4,0], [5,1.4,34], "grain", 0);
      s.box(I.wood, [0,18,0], [38,20,28], "grain", 0);
      for (const y of [10,27]) s.box(I.iron, [0,y,0], [40,3,30], "steel", 0);
      for (const [x, z] of [[-11,-13],[11,-13],[-11,13],[11,13]] as const) { s.box(I.slateDeep, [x,5,z], [11,8,4], "steel", 1); s.box(I.slateDeep, [x,5,z], [8,11,4], "steel", 1); }
      for (let i = 0; i < 12; i++) { const n = noise(i, 21), w = 8+n%6; s.box(n%4 === 0 ? I.ice : I.bluesilver, [-12+(i%4)*8,30+(i > 7 ? 9 : 2)+n%3,-9+(i%3)*9*(i > 7 ? .5 : 1)], [w,w,w], "steel", n%2, [(n%5-2)*.2,1,(n%3-1)*.2]); }
      s.box(I.rime, [14,38,-6], [2,4,4], "glass", 1);
    },
  },
  // The roof comes in: blocks as great as houses, and the wolves small under them.
  delve_cavein: {
    eye: { at: [-14,6,-78], to: [6,28,0], high: 62 },
    scene: s => cavein(s),
    wide: { eye: { at: [6,8,-86], to: [20,25,0], high: 52 } },
  },
  // Two loaves would be too many: one, in her two hands, and a bite out of it.
  delve_crust: {
    eye: { at: [-20,42,-34], to: [0,21,0], high: 34 },
    scene: s => {
      s.box(I.wood, [0,20,0], [24,10,14], "hide", 0); s.box(I.beard, [0,25.4,0], [21,2.4,11], "hide", 1); s.box(I.wood, [-13,19,0], [4,7,10], "hide", -1);
      s.box(I.beard, [12.4,20,-1], [1.6,8,11], "hide", 1); s.box(I.wood, [14,17,2], [4,4,8], "hide", 0);
      for (const x of [-5,1]) s.box(I.oak, [x,26.8,0], [1.6,1,9], "hide", -1, [0,1,0], [-1,0,.3]);
      s.glove([-11,16,-5], [-40,-2,-44]); s.glove([9,15,-6], [16,-2,-54]);
      s.chips([I.beard,I.wood], [16,17,-4], 6, 9, 1.4, [.5,-.6,-.2], 5);
    },
  },
  // The door from within: the beam she has set against it, and between the boards their eyes.
  delve_door: {
    eye: { at: [-30,20,-54], to: [2,22,2], high: 44 },
    light: { dark: 3 },
    scene: s => {
      for (let i = -9; i < 10; i++) for (let j = 0; j < 8; j++) if (Math.abs(i*9+(j%2)*4) > 24 || j > 5) s.earth(noise(i, j)%3 ? I.slate : I.granite, [i*9+(j%2)*4,4.5+j*8,10], [9,8,9], "rock", -(noise(i, j)%3));
      s.box(I.coal, [0,24,12], [46,50,2], "rock", -4); for (const d of [-1,1]) s.earth(I.granite, [d*47,30,13], [50,60,4], "rock", -3);
      for (let i = 0; i < 5; i++) s.box(i%2 ? I.wood : I.oak, [-18+i*9,24,7], [6,48,3], "grain", i%2);
      for (const y of [8,41]) s.box(I.iron, [0,y,4.6], [45,4,2], "steel", 1);
      for (const [x, y] of [[-13.4,30],[-4.4,22],[13.6,27]] as const) for (const d of [-2.4,2.4]) s.box(I.lamp, [x,y+d,8.4], [2.6,2.6,1.2], "glass", 1);
      s.box(I.wood, [2,15,-9], [6,40,6], "grain", 1, [.05,.9,.62]);
      s.box(I.stone, [1,2,-23], [15,6,10], "rock", 0);
    },
  },
  // Three blows on the one spike: the hammer over it once, and twice more as it was a moment ago.
  delve_drive: {
    eye: { at: [-14,12,-66], to: [2,24,0], high: 52 },
    scene: s => {
      s.box(I.slate, [10,4,0], [40,9,28], "rock", 0); s.box(I.stone, [10,10,0], [30,5,22], "rock", 1);
      s.box(I.azure, [12,18,0], [4.4,16,4.4], "steel", 1); s.box(I.gold, [12,26.4,0], [8,2.6,8], "steel", 1);
      for (const [a, k] of [[.15,0],[.72,1],[1.28,2]] as const) {
        const up: V3 = [Math.cos(a),Math.sin(a),0], c: V3 = [-22+up[0]*32,26+up[1]*32,k*3];
        s.box(k ? I.folkDeep : I.wood, [-22+up[0]*15,26+up[1]*15,k*3], [3,30,3], "grain", k ? -1 : 1, up); s.box(k === 0 ? I.stone : k === 1 ? I.slate : I.slateDeep, c, [22,11,11], "rock", k ? -1 : 1, up, [up[1],-up[0],0]);
      }
      s.glove([-20,26,-1], [-60,12,-14]);
      s.chips([I.lamp,I.flame], [12,28,-5], 9, 12, 1.5, [.4,.7,-.3], 8);
    },
  },
  // Down the drift: she has struck the rock at its end, and the sound comes back from frame to frame.
  delve_echo: {
    eye: { at: [-66,22,-2], to: [20,21,0], high: 48 },
    light: { dark: 7 },
    scene: s => {
      s.level(I.slateDeep, 52, { unit: 9 });
      for (let i = -9; i < 14; i++) for (let j = 0; j < 6; j++) for (const d of [-1,1]) { const n = noise(i, j, d+4); s.earth(n%4 === 0 ? I.granite : I.slate, [i*9+(j%2)*4,4.5+j*9,d*(33+n%4)], [9,9,9], "rock", -(n%3)); }
      for (let k = 0; k < 5; k++) {
        const x = 62-k*21, w = 9+k*4.2, t = 2.6;
        for (const d of [-1,1]) { s.box(k%2 ? I.gold : I.lamp, [x,21,d*w], [1.6,w*2-t,t], "glass", 2-k); s.box(k%2 ? I.gold : I.lamp, [x,21+d*w,0], [1.6,t,w*2+t], "glass", 2-k); }
      }
      s.her({ yaw: 90, look: 100, lean: 6, fx: 7, bx: -7, hx: 11, hy: 24, gx: 9, gy: 22 }, { lead: { kind: "hammer", size: 1 } }, { at: [66,0,0] });
      s.lamp([60,24,0], 60, 9);
    },
  },
  // She digs in the hollow under the wolf, and little more than turf holds him up.
  delve_findgrain: {
    eye: { at: [0,1,-80], to: [4,-5,0], high: 48 },
    bare: true,
    scene: s => {
      ground(s, x => x > -34 && x < 36, 3);
      s.figure("enemy/delve_wolf", "idle", [9,0,-4], [-1,0,0], 1.05);
      s.her({ yaw: 60, look: 64, lean: 6, nod: -20, fx: 6, bx: -7, hx: 9, hy: 18, hz: -5, ta: 40, haft: 1 }, { lead: { kind: "pick", size: 1.1 } }, { at: [-8,-36,0] });
      s.chips([I.bark,I.peat,I.ash], [14,-12,-6], 14, 12, 2.4, [-.2,-.9,-.3], 5);
    },
    narrow: { eye: { at: [0,1,-80], to: [3,-6,0], high: 50 } },
  },
  // Light behind the stone, and every flaw in it shows.
  delve_flaws: {
    eye: { at: [-10,18,-64], to: [2,24,0], high: 50 },
    light: { dark: 7 },
    scene: s => {
      s.halo([4,26,24], 72, I.gold);
      s.box(I.slateDeep, [4,24,2], [38,46,9], "rock", -1, [.04,1,0]); s.box(I.slateDeep, [2,49,2], [26,8,8], "rock", -1, [-.06,1,0]);
      for (const [x, y, l, a] of [[2,38,16,.3],[-1,25,13,-.5],[7,27,12,.9],[3,13,14,.15],[13,17,11,-.8],[-9,15,11,.7],[11,40,10,-.7],[-9,34,9,.9]] as const) s.box(I.lamp, [x,y,-3], [1.8,l,1.2], "glass", 1, [Math.sin(a),Math.cos(a),0]);
      s.glove([-32,18,8], [-70,4,8], { kind: "lamp", size: 1.3 }, [0,1,0], [-1,0,0]);
      s.lamp([-10,28,16], 50, 9);
    },
  },
  // From the air: a ring of wall, she and her fire within it, and the wolves going round it.
  delve_fold: {
    eye: { at: [-30,78,-44], to: [2,0,2], high: 78 },
    scene: s => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) {
        const a = (i+(j%2)*.5)*Math.PI/10, n = noise(i, j, 6);
        s.box(n%3 === 0 ? I.slateLight : I.stone, [Math.cos(a)*25,j*5+2.7,Math.sin(a)*25], [8,5,7], "rock", n%4-2, [0,1,0], [-Math.sin(a),0,Math.cos(a)]);
      }
      s.her({ yaw: 40, look: 20, nod: -10, fx: 4, bx: -4, hx: 8, hy: 12, gx: -8, gy: 12 }, {}, { at: [0,0,0] });
      s.figure("enemy/delve_wolf", "idle", [-34,0,-22], [1,0,-.5], .8); s.figure("enemy/delve_wolf", "attack", [44,0,-6], [-1,0,.2], .8);
    },
  },
  // The long stone comes apart along its whole length, plug beside plug.
  delve_featherplug: {
    eye: { at: [-46,40,-44], to: [6,12,0], high: 48 },
    scene: s => plugs(s),
    wide: { eye: { at: [-20,34,-72], to: [6,14,0], high: 38 } },
  },
  // The frost has been in the cleft all night, and the rock stands open round it.
  delve_freezethaw: {
    eye: { at: [-46,34,-48], to: [0,19,0], high: 48 },
    scene: s => {
      s.box(I.stone, [-19,17,2], [24,36,24], "rock", 0, [-.2,1,0]); s.box(I.slateLight, [20,15,2], [24,32,24], "rock", 0, [.24,1,0]);
      s.box(I.slate, [-24,38,4], [14,8,16], "rock", 0, [-.3,1,0]);
      s.box(I.ice, [0,16,0], [12,34,20], "glass", 0); s.box(I.ice, [0,37,-1], [17,13,18], "glass", 1); s.box(I.rime, [-1,45,-1], [10,6,12], "glass", 1);
      for (const [x, y, h] of [[-9,30,9],[9,29,11],[-13,36,7],[14,33,6]] as const) s.box(I.rime, [x,y-h/2,-11], [2.6,h,2.6], "glass", 1);
      for (const [x, w] of [[-34,16],[33,20],[-8,12],[12,10]] as const) s.box(I.rime, [x,1.2,-13], [w,2.4,9], "rock", 1);
    },
  },
  // One blow on the gad, and the whole vein jumps out of the rock in a row.
  delve_gad: {
    eye: { at: [-24,28,-60], to: [4,24,0], high: 48 },
    light: { dark: 3 },
    scene: s => gad(s),
    wide: { eye: { at: [6,24,-76], to: [16,23,0], high: 42 } },
  },
  // Over the gap from the one block to the next, and nothing under her.
  delve_gap: {
    eye: { at: [6,8,-76], to: [2,29,0], high: 68 },
    scene: s => {
      for (const d of [-1,1]) { s.box(I.stone, [d*36+2,12,0], [30,25,26], "rock", d > 0 ? 1 : 0); s.box(I.turf, [d*36+2,26,0], [31,4,27], "leaf", 0); }
      s.her({ yaw: 70, look: 60, lean: 12, nod: -6, fx: 13, fy: 7, bx: -13, by: 5, hx: 14, hy: 29, gx: -13, gy: 26 }, {}, { at: [0,31,0] });
    },
  },
  // Four steps, each higher than the one before and with one gold mark more on it.
  delve_grain: {
    eye: { at: [-34,34,-66], to: [2,16,0], high: 46 },
    scene: s => {
      for (const [i, ink] of [I.slate,I.stone,I.slateLight,I.crown].entries()) {
        const x = -26+i*17, h = 7+i*9;
        s.box(ink, [x,h/2,0], [16.6,h,30], "rock", -1); s.box(ink, [x,h+1,-1], [17,2.4,32], "rock", 2);
        for (let k = 0; k < i; k++) s.box(I.gold, [x,5+k*8,-15.6], [5,5,1.6], "glass", 1);
      }
    },
    narrow: { eye: { at: [-34,34,-66], to: [2,17,0], high: 64 } },
  },
  // A field gate on its post, swung into the wolf.
  delve_hurdle: {
    eye: { at: [-10,27,-74], to: [6,19,0], high: 45 },
    scene: s => {
      s.box(I.oak, [-26,20,8], [7,42,7], "grain", 0); s.box(I.ash, [-26,42,8], [9,3,9], "grain", 1);
      s.built(m => {
        for (let j = 0; j < 5; j++) m.add(j%2 ? I.wood : I.ash, 0,5+j*7,0, 40,4,3, "grain");
        for (const x of [0,37]) m.add(I.oak, x,2,-1.4, 4,36,3, "grain", 1);
        m.turn({ o: [20.5,20,-1.6], axes: [[.79,.61,0],[-.61,.79,0],[0,0,1]] }, () => m.add(I.oak, -22,-2,0, 44,4,2, "grain", 1));
      }, [-22,0,5], [0,1,0], [-.8,0,.6]);
      s.figure("enemy/delve_wolf", "hit", [27,16,-6], [-.6,.8,0], 1.05, [.8,.6,-.2]);
      s.chips([I.rime,I.lamp], [14,23,-20], 9, 11, 2.2, [.4,.4,-.2], 3);
    },
    narrow: { eye: { at: [-10,27,-74], to: [7,19,0], high: 72 } },
  },
  // The kit unrolled: a stone, an edge, a wedge, a lamp and a trowel of wall, each in its place.
  delve_kit: {
    eye: { at: [-10,54,-34], to: [1,2,0], high: 46 },
    scene: s => {
      s.box(I.mantle, [0,1,0], [78,2,34], "weave", 0); s.box(I.oak, [-42,4,0], [8,8,34], "weave", 0); s.box(I.scarf, [0,2.4,10], [76,1,4], "weave", 1);
      s.box(I.stone, [-29,6,-2], [11,8,12], "rock", 1); s.box(I.slateLight, [-29,12,-2], [7,5,8], "rock", 1);
      s.thing({ kind: "hatchet", size: 1.1 }, [-13,4,-12], [0,0,1], [1,0,0]);
      s.box(I.azure, [2,5,-1], [7,5,22], "steel", 1); s.box(I.gold, [2,6,-13], [10,6,4], "steel", 1);
      s.thing({ kind: "lamp", size: 1.2 }, [16,3,-4], [0,1,0], [0,0,-1]);
      s.box(I.slate, [31,5,2], [11,6,9], "rock", 0); s.box(I.slateLight, [31,5,-8], [11,6,9], "rock", 0);
    },
  },
  // Every Cairn on the hill has gone over, and the hill comes down on them.
  delve_landslide: {
    eye: { at: [-8,12,-80], to: [6,27,0], high: 66 },
    scene: s => {
      for (let i = 0; i < 9; i++) s.earth(i%2 ? I.slate : I.granite, [-62+i*9,30-i*5.2,10], [12,62-i*9,40], "rock", -(i%3));
      for (const [x, y, z, w, n] of [[-34,59,-8,15,0],[-18,54,-4,12,1],[-8,42,-10,17,2],[8,48,-2,11,3],[13,33,-8,15,4],[25,38,-6,10,5],[27,22,-12,13,6],[1,29,-12,9,7],[38,29,-4,9,8],[-20,41,-12,9,9]] as const) s.box(n%3 === 0 ? I.slateLight : I.stone, [x,y,z], [w,w*.8,w*.9], "rock", n%2, [(noise(n, 5)%7-3)*.16,1,(n%3-1)*.2]);
      s.figure("enemy/delve_wolf", "hit", [48,0,-4], [-1,0,-.1], .95);
    },
  },
  // She has struck it: the whole wall stands open from top to bottom, and she is small before the light in it.
  delve_lode: {
    eye: { at: [-58,12,-20], to: [14,29,0], high: 64 },
    light: { dark: 6 },
    scene: s => {
      s.rock(30);
      for (let j = 0; j < 12; j++) { const n = noise(j, 14), z = Math.sin(j*1.1)*7+(j-6)*1.8, w = 9+n%8+(j > 3 && j < 9 ? 5 : 0); s.box(j%3 === 1 ? I.ice : I.bluesilver, [27,3+j*5.6,z], [8,5.8,w], "steel", 1); s.box(I.rime, [22.6,3+j*5.6,z+(n%3-1)*2], [1.4,3.4,w*.4], "glass", 1); }
      s.her({ yaw: 90, look: 110, lean: -4, nod: -10, fx: 5, bx: -5, hx: 4, hy: 8, gx: -4, gy: 8 }, { lead: { kind: "pick", size: 1 } }, { at: [-4,0,2] });
      s.lamp([12,34,0], 60, 10);
    },
  },
  // A block of her course with the strokes the block's own sign has, and the punch over the next one.
  delve_mark: {
    eye: { at: [-24,46,-46], to: [3,14,0], high: 44 },
    scene: s => {
      for (const d of [-1,0,1]) s.earth(d === 0 ? I.slateLight : I.stone, [d*66+3,d === 0 ? 7 : 5,4], [64,d === 0 ? 16 : 12,42], "rock", d === 0 ? 0 : -2);
      for (const x of [-18,-6]) s.box(I.flame, [x,15.4,2], [5.6,1.4,30], "glass", 1, [0,1,0], [1,0,-.2]);
      s.box(I.flame, [7,15.4,-5], [5.6,1.4,16], "glass", 1, [0,1,0], [1,0,-.2]);
      s.box(I.iron, [9.4,26,6], [8,18,8], "steel", 1); s.box(I.gold, [9.4,36.4,6], [12,3.4,12], "steel", 1); s.box(I.slateDeep, [9.4,16.6,6], [5,3,5], "steel", 0);
      s.glove([9.4,26,5], [52,41,-22]);
      s.chips([I.lamp,I.flame], [8,17,2], 10, 13, 1.8, [-.3,.8,-.3], 6);
    },
  },
  // The hollow in the hill, and the whole of it one piece of ore; she stands at its foot.
  delve_motherlode: {
    eye: { at: [-24,7,-88], to: [4,37,0], high: 86 },
    light: { dark: 5 },
    scene: s => {
      for (const [x, y, z, w, h, r, q] of [[14,34,6,24,80,.04,.05],[-6,24,2,19,56,-.3,.1],[34,24,0,19,58,.32,-.1],[6,17,-12,17,40,-.12,-.3],[28,15,-14,16,35,.26,-.34],[48,14,8,17,38,.55,.1],[-20,13,8,16,32,-.6,.15]] as const) {
        s.box(I.bluesilver, [x,y,z], [w,h,w], "steel", 0, [r,1,q], [-1,0,.4]); s.box(I.ice, [x+r*h*.56,y+h*.55,z+q*h*.56], [w*.66,h*.14,w*.66], "steel", 1, [r,1,q], [-1,0,.4]);
      }
      s.her({ yaw: 60, look: 80, nod: -16, fx: 5, bx: -5, hx: 7, hy: 24, gx: -6, gy: 9 }, {}, { at: [-40,0,0] });
      s.lamp([-10,30,-40], 90, 9);
    },
  },
  // Her arm is out after the throw, and the ore comes at us.
  delve_paydirt: {
    eye: { at: [62,14,-34], to: [6,20,3], high: 42 },
    scene: s => {
      s.her({ yaw: 78, look: 66, lean: 24, nod: -8, fx: 9, bx: -9, hx: 18, hy: 25, hz: 5, gx: -11, gy: 16, gz: 8, s1: -80 }, {}, { at: [-10,0,-4] });
      for (const [x, y, z, w, a] of [[33,21,-3,11,.3],[12,36,22,8,-.4],[20,11,20,6,.7]] as const) { s.box(I.bluesilver, [x,y,z], [w,w*.9,w], "steel", 1, [a,1,.3], [-1,0,.4]); s.box(I.rime, [x+w*.42,y+w*.2,z-w*.3], [w*.34,w*.34,w*.34], "glass", 1); }
      s.chips([I.ice,I.rime], [20,25,7], 10, 9, 1.6, [-.2,.2,.4], 6);
    },
    narrow: { eye: { at: [62,14,-34], to: [9,20,9], high: 54 } },
  },
  // From over the walls: they come together, and in the corner he has nowhere to go.
  delve_penin: {
    eye: { at: [-34,56,-34], to: [8,4,0], high: 54 },
    scene: s => {
      wall(s, [-26,24], [38,4], 4); wall(s, [-20,-26], [38,-4], 4);
      s.box(I.oak, [38,13,0], [7,28,9], "grain", 0); s.box(I.iron, [38,20,0], [8,3,10], "steel", 1);
      s.figure("enemy/delve_wolf", "hit", [8,0,2], [-1,0,.6], .95);
    },
  },
  // Two posts and a beam, and on them the whole of the hill.
  delve_prop: {
    eye: { at: [-8,9,-74], to: [0,28,0], high: 62 },
    bare: false,
    scene: s => {
      for (let j = 0; j < 3; j++) for (let i = -9; i <= 9; i++) s.earth(noise(i, j)%3 ? I.slate : I.granite, [i*13+(j%2)*6,56+j*11,4], [13,11,34], "rock", -(noise(i, j)%3));
      for (const x of [-25,25]) { s.box(I.wood, [x,23,0], [8,46,8], "grain", x < 0 ? 0 : 1); s.box(I.stone, [x,2,0], [14,5,14], "rock", 0); }
      s.box(I.oak, [0,48,0], [70,7,10], "grain", 1);
      for (const d of [-1,1]) s.box(I.wood, [d*17,38,-1], [4,20,5], "grain", 0, [d*-.8,1,0]);
      s.glove([13,14,-6], [-24,-10,-40], { kind: "maul", size: 1.2 }, [.5,.9,0], [.9,-.5,0]);
    },
  },
  // Out from the foot of it: the wall goes up into the sky, with teeth, and she looks down between two of them.
  delve_rampart: {
    eye: { at: [-22,3,-58], to: [4,36,0], high: 72 },
    scene: s => {
      for (let j = 0; j < 9; j++) for (let i = -5; i <= 5; i++) { const n = noise(i, j, 3); s.box(n%3 === 0 ? I.slateLight : I.stone, [i*11+(j%2)*5,3+j*5.8,2+j*.35], [10.6,5.5,14], "rock", n%4-2); }
      for (let i = -3; i <= 3; i++) s.box(I.slateLight, [i*17+4,58,5], [9.6,12,12], "rock", i%2 ? 0 : 1);
      s.her({ yaw: 10, look: 10, lean: 14, nod: 22, hx: 8, hy: 18, gx: -8, gy: 18 }, {}, { at: [-4.5,46,6] });
    },
  },
  // Stone after stone comes up out of the grass and back to where it stood.
  delve_rebuild: {
    eye: { at: [-14,12,-68], to: [2,23,0], high: 52 },
    scene: s => {
      wall(s, [-60,0], [-14,0], 6); wall(s, [22,0], [70,0], 6); wall(s, [-14,0], [22,0], 2);
      for (const [x, y, w, r, n] of [[-8,15,10,.1,0],[4,17,11,-.15,1],[15,15,9,.12,2],[-3,26,10,-.3,3],[10,29,11,.35,4],[3,40,10,.6,5],[-9,38,8,-.6,6],[17,41,8,.9,7]] as const) s.box(n%3 ? I.stone : I.slateLight, [x,y,-n*.6], [w,5.4,8], "rock", 1, [r,1,(n%3-1)*r*.5]);
      for (const [x, y] of [[-6,7],[3,8],[12,7],[4,33],[-5,31],[12,35]] as const) s.box(I.rime, [x,y,-7], [1.2,6,1.2], "glass", 1);
    },
  },
  // From the air: out of the one crack four, and at the end of each a wolf.
  delve_runcrack: {
    eye: { at: [-34,74,-36], to: [6,0,2], high: 76 },
    scene: s => {
      const run = (x0: number, z0: number, x1: number, z1: number, w: number) => {
        const n = Math.ceil(Math.hypot(x1-x0, z1-z0)/6);
        for (let i = 0; i <= n; i++) { const a = i/n, j = (i%2 ? 1 : -1)*1.8; s.box(I.lamp, [x0+(x1-x0)*a+j,.4,z0+(z1-z0)*a+j], [8,.8,w*(1-a*.4)+2.4], "glass", 0, [0,1,0], [-(x1-x0),0,-(z1-z0)-j*4]); s.box(I.coal, [x0+(x1-x0)*a+j,.9,z0+(z1-z0)*a+j], [8.6,.8,w*(1-a*.4)], "rock", -4, [0,1,0], [-(x1-x0),0,-(z1-z0)-j*4]); }
      };
      run(-44,-6, -8,0, 6); run(-8,0, 26,-26, 4); run(-8,0, 40,0, 4); run(-8,0, 28,28, 4); run(-8,0, -8,34, 4);
      s.figure("enemy/delve_wolf", "hit", [32,0,-30], [-1,0,.7], .85); s.figure("enemy/delve_wolf", "idle", [50,0,0], [-1,0,.7], .85); s.figure("enemy/delve_wolf", "hit", [34,0,34], [-1,0,.7], .85); s.figure("enemy/delve_wolf", "idle", [-10,0,42], [-1,0,.7], .85);
    },
  },
  // The ground has given way, and the wolf goes down the hole with the turf after him.
  delve_sap: {
    eye: { at: [-6,15,-78], to: [2,-1,0], high: 48 },
    bare: true,
    scene: s => {
      ground(s, x => x > -30 && x < 34, 6);
      for (const [x, y, w, a] of [[-20,-8,22,.75],[24,-9,22,-.8],[-9,-27,20,-.25]] as const) { s.box(I.turf, [x,y,-2], [w,5,24], "leaf", 1, [a,1,0]); s.box(I.bark, [x-a*5,y-5,-2], [w-2,6,22], "rock", 0, [a,1,0]); }
      s.figure("enemy/delve_wolf", "hit", [4,-13,-6], [-.75,.55,0], 1.25, [.55,.75,-.25]);
      s.chips([I.bark,I.turf,I.ash], [2,-2,-10], 18, 30, 2.6, [0,.7,-.1], 8);
    },
  },
  // The rock in both her arms, turned over; and what was in it falls out.
  delve_shake: {
    eye: { at: [-30,16,-58], to: [2,24,0], high: 52 },
    scene: s => {
      s.box(I.slate, [2,41,0], [34,18,24], "rock", 1, [.14,1,.05]); s.box(I.granite, [4,33,-1], [24,8,18], "rock", 0, [.14,1,.05]); s.box(I.slateDeep, [4,29.6,-1], [16,3,12], "rock", -3, [.14,1,.05]);
      s.glove([-16,41,-6], [-56,24,-24]); s.glove([20,43,-9], [30,8,-56]);
      for (const [x, y, w, n] of [[4,23,8,0],[-3,15,7,1],[9,12,9,2],[2,4,8,3],[16,3,6,4],[-10,3,6,5]] as const) { s.box(n%2 ? I.ice : I.bluesilver, [x,y,-2], [w,w,w], "steel", 1, [(noise(n, 2)%5-2)*.2,1,.2]); s.box(I.rime, [x-1.5,y+1.5,-3-w*.6], [2,2,1], "glass", 1); }
      s.chips([I.slate,I.slateLight], [4,18,-2], 12, 16, 1.6, [0,-.6,-.2], 7);
    },
  },
  // The maul has gone through it, and it flies apart to every side.
  delve_shatter: {
    eye: { at: [-24,18,-60], to: [6,26,0], high: 52 },
    scene: s => {
      s.glove([-18,14,-6], [-60,-8,-18], { kind: "maul", size: 1.8 }, [.8,.6,0], [.6,-.8,0]);
      for (let i = 0; i < 20; i++) { const n = noise(i, 41), a = i*2.4, r = 11+(n%7)*2.6, w = 5+n%7; s.box(n%4 === 0 ? I.rime : n%2 ? I.slateLight : I.stone, [14+Math.cos(a)*r,29+Math.sin(a)*r,(n%9-4)*2.4], [w*1.7,w*.7,w], "rock", n%3-1, [-Math.sin(a),Math.cos(a),.2], [-Math.cos(a),-Math.sin(a),0]); }
      s.box(I.lamp, [12,28,2], [8,8,4], "glass", 1); s.chips([I.lamp,I.gold,I.rime], [13,28,-4], 18, 30, 1.8);
    },
  },
  // One blow from over it: the round stone lies in two halves, and the blade stands in the ground between.
  delve_split: {
    eye: { at: [-26,46,-46], to: [2,8,0], high: 50 },
    scene: s => {
      for (const d of [-1,1]) for (let i = 0; i < 6; i++) { const z = -17.5+i*7, w = Math.sqrt(Math.max(0, 21*21-z*z)); s.box(I.stone, [d*(8+w/2),6,z], [w,13,7], "rock", i%2 ? 0 : -1, [d*-.22,1,0]); s.box(I.slateLight, [d*(8.4),7,z], [1.6,12,7], "rock", 2, [d*-.22,1,0]); }
      s.box(I.bluesilver, [0,14,0], [3,28,24], "steel", 1); s.box(I.rime, [0,2,0], [1.8,4,24], "steel", 1); s.box(I.oak, [0,30,-2], [5,6,40], "grain", 0);
      s.glove([0,30,-17], [-26,54,-46]);
    },
  },
  // From the air: once round with the hammer, and round again.
  delve_swing: {
    eye: { at: [-18,82,-30], to: [0,4,1], high: 78 },
    scene: s => {
      s.her({ yaw: 40, look: 40, lean: 8, fx: 7, bx: -7, hx: 13, hy: 21, gx: 11, gy: 20 }, {}, { at: [0,0,0] });
      for (let i = 0; i < 26; i++) { const a = .35+i*.215, r = 33-i*.32; s.box(i > 17 ? I.rime : i > 8 ? I.mist : I.slate, [Math.cos(a)*r,20,Math.sin(a)*r], [7.6,2,1.4+i*.2], "glass", i > 12 ? 1 : 0, [0,1,0], [-Math.sin(a),0,Math.cos(a)]); }
      s.box(I.wood, [18,21,-3], [26,3,3], "grain", 1, [0,1,0], [-1,0,.12]); s.box(I.stone, [34,21,-1], [12,11,22], "rock", 1, [0,1,0], [-1,0,.12]); s.box(I.gold, [34,21,-1], [13,12,5], "steel", 0, [0,1,0], [-1,0,.12]);
    },
  },
  // Red out of the fire and straight down into the water.
  delve_temper: {
    eye: { at: [-22,26,-54], to: [0,25,0], high: 52 },
    scene: s => {
      for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; s.box(i%2 ? I.wood : I.oak, [Math.cos(a)*16,9,Math.sin(a)*16], [9,18,3], "grain", i%2, [0,1,0], [-Math.sin(a),0,Math.cos(a)]); }
      for (const y of [4,14]) for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; s.box(I.iron, [Math.cos(a)*17.4,y,Math.sin(a)*17.4], [9.4,2.4,2], "steel", 1, [0,1,0], [-Math.sin(a),0,Math.cos(a)]); }
      s.box(I.azure, [0,15,0], [27,2,27], "glass", 0); s.box(I.ice, [0,16.2,0], [15,1,15], "glass", 1);
      s.box(I.flame, [0,28,0], [8,26,3], "glass", 1); s.box(I.gold, [0,19,0], [8.4,7,3.4], "glass", 1); s.box(I.slate, [0,43,0], [5,8,3], "steel", 0);
      s.glove([0,45,0], [-44,58,-14]);
      for (let i = 0; i < 11; i++) { const n = noise(i, 19), d = i%2 ? 1 : -1; s.box(I.mist, [d*(8+n%8)+(i > 7 ? d*5 : 0),20+i*3.2,(n%5-2)*3], [6+n%5,5+n%4,6], "rock", 1); }
    },
  },
  // The whole of him from the side, and on him the three places where he is hurt already.
  delve_weakspot: {
    eye: { at: [-8,17,-52], to: [2,15,0], high: 33 },
    scene: s => {
      s.figure("enemy/delve_wolf", "idle", [2,0,2], [-1,0,0], 1.35);
      for (const [x, y, z] of [[-5,12,-11],[8,19,-9],[14,8,-10]] as const) for (const [w, ink, k] of [[6.4,I.flame,0],[4,I.lamp,-1.2],[1.8,I.hot,-2.4]] as const) s.box(ink, [x,y,z+k], [w,w,1.4], "glass", 1);
    },
  },
  // The smith's own seal under the words, and beside it the hammer it is good for.
  delve_commission: {
    eye: { at: [-16,46,-38], to: [2,3,0], high: 42 },
    scene: s => {
      s.earth(I.wood, [0,1,0], [90,2,60], "grain", 0);
      s.box(I.beard, [-6,3,0], [34,1.4,38], "rock", 1, [0,1,0], [-1,0,.14]); s.box(I.beard, [-8.6,5,19], [35,5,5], "rock", 0, [0,1,0], [-1,0,.14]);
      for (let i = 0; i < 4; i++) s.box(I.bark, [-8+(i%2),4,11-i*5.2], [22-(i%3)*4,.6,1.6], "rock", 0, [0,1,0], [-1,0,.14]);
      s.box(I.scarf, [0,4.6,-12], [10,2.4,10], "glass", 0, [0,1,0], [-1,0,.5]); s.box(I.wine, [0,6,-12], [5,1,5], "glass", 1, [0,1,0], [-1,0,.5]);
      s.thing({ kind: "hammer", size: 1.5 }, [22,5,-14], [.15,0,1], [1,0,0]);
    },
  },
  // The bar under the first of them, who goes up and over onto the next.
  delve_crowbar: {
    eye: { at: [10,10,-78], to: [16,27,0], high: 65 },
    scene: s => levered(s),
    wide: { eye: { at: [16,12,-80], to: [20,24,0], high: 50 } },
  },
  // Right before us in the dark a pair of eyes as large as lamps, and behind them more and more.
  delve_eyes: {
    eye: { at: [-60,20,0], to: [10,20,0], high: 44 },
    light: { dark: 8 },
    scene: s => {
      for (const [x, y, z, w] of [[-10,20,1,11],[22,34,32,6.4],[26,9,-34,6.4],[50,36,-30,7],[50,10,34,7],[60,24,-66,8],[62,27,70,8],[34,42,2,6]] as const) for (const d of [-1,1]) {
        s.box(I.lamp, [x,y,z+d*w*1.05], [1,w*.85,w*1.1], "glass", 1, [0,1,d*-.16]); s.box(I.coal, [x-1,y-.4,z+d*w*.9], [1,w*.85,w*.34], "rock", -4);
      }
    },
  },
  // What came down, as it lies, and nobody at it, since she cannot lay it: seen from the ground, the light on its top.
  delve_rubble: {
    eye: { at: [-22,13,-54], to: [0,12,0], high: 34 },
    scene: s => {
      for (const [ink, x, y, z, w, h, turn, light] of [
        [I.slate,-16,5,8,17,10,.2,-2],[I.granite,14,5,9,18,10,-.18,-1],[I.stone,-1,10,8,18,11,.42,0],[I.stone,-22,4,-5,13,8,-.24,0],[I.slateLight,-7,5,-6,15,10,.14,0],
        [I.slate,9,5,-6,14,10,-.35,0],[I.slateLight,23,4,-3,13,8,.28,-1],[I.stone,10,15,3,13,9,-.6,1],[I.slateLight,-5,19,3,11,8,.75,1],
      ] as const) s.box(ink, [x,y,z], [w,h,w*.8], "rock", light, [turn,1,(noise(w, h)%5-2)*.1], [-1,0,turn]);
      for (const [x, z, w] of [[-31,-12,5],[31,-10,5],[-14,-17,4],[3,-18,5],[17,-17,4],[-38,4,4]] as const) s.box(x%2 ? I.stone : I.slateLight, [x,w*.4,z], [w,w*.8,w], "rock", 0, [.1,1,0], [-1,0,x*.03]);
    },
  },
  // The stone she has set up leans into the pack with all it has left, lit at every crack, and she pats it on the shoulder.
  delve_lastjob: {
    eye: { at: [4,10,-78], to: [10,19.5,0], high: 44 },
    scene: s => {
      cracked(s, [-10,0,2], [.95,1,0], 1.05);
      s.lamp([4,18,-12], 44, 6); s.lamp([22,30,-8], 30, 5);
      s.figure("enemy/delve_wolf", "hit", [35,1,-3], [-1,0,-.1], 1, [.3,1,0]);
      s.figure("enemy/delve_wolf", "hit", [52,17,10], [-.6,.8,.1], 1, [.8,.6,0]);
      s.chips([I.flame,I.lamp,I.slateLight], [24,30,-6], 12, 16, 2, [.6,.8,0], 6);
      s.her({ yaw: 64, look: 40, lean: 16, nod: -8, fx: 3, bx: -8, hx: 17.4, hy: 21.5, hz: -2, gx: -4, gy: 12, gz: -5 }, {}, { at: [-18.4,0,-6] });
    },
    narrow: { eye: { at: [2,10,-78], to: [6,20,0], high: 58 } },
  },
  // Near, from below: her sleeve rolled up, the grease on her bare elbow, and the tin it came out of. As asked, 2026-12-24: the raised arm
  // is hers at a glance, its sleeve seen from the shoulder to the bend.
  delve_grease: {
    eye: { at: [15,6,-56], to: [14.5,18,0], high: 31 },
    scene: s => {
      s.her({ yaw: 6, look: 30, nod: 14, lean: 0, hx: 11, hy: 15.6, hz: -5, gx: 8, gy: 8, gz: -9 }, {}, { at: [-1,0,2] });
      // Her sleeve from her shoulder to where it is rolled up, her bare elbow bent, and her fist up over it.
      limb(s, I.coat, [6,18,-3], [14.6,14.8,-7], 5.4, "weave", 1); limb(s, I.ash, [13.6,15.2,-6.6], [15.8,14.4,-7.2], 6.4, "weave", 1);
      limb(s, I.skin, [15,14.6,-7], [21.4,12.6,-8], 4.8); limb(s, I.skin, [19.6,11.4,-8], [22.4,24.4,-8], 4.8); limb(s, I.ash, [22,22.6,-8], [22.4,24.2,-8], 5.8, "weave", 1); limb(s, I.furDeep, [22.4,24,-8], [23.4,29,-8], 6.2, "hide", 1);
      // The grease on the elbow, and on the thumb that rubs it in.
      s.box(I.flame, [20.4,11.4,-10.6], [6.4,3.8,1.8], "glass"); s.box(I.flame, [22.6,11.6,-8], [2.2,4.4,5], "glass"); s.box(I.lamp, [21,12.6,-11.4], [2.6,1.8,1], "glass"); s.box(I.flame, [22,8.6,-9.6], [1.8,2.6,1.8], "glass");
      limb(s, I.coat, [3,9.6,-9], [10,7.6,-12], 4.4, "weave", -1); limb(s, I.ash, [9.4,7.8,-12], [11,7.4,-12.6], 5, "weave"); s.box(I.furDeep, [13.8,7.8,-13], [5.2,4.8,4.8], "hide", 1); s.box(I.flame, [16.6,9.6,-13.6], [2.4,2.8,2.6], "glass", 1);
      s.box(I.stone, [31,-3.4,-13], [21,8,14], "rock", -1);
      s.built(m => { m.add(I.wine, -6,0,-6, 12,5.4,12, "steel", 1); m.add(I.rime, -6.3,4.4,-6.3, 12.6,1,12.6, "steel"); m.add(I.flame, -5.4,5,-5.4, 10.8,2.4,10.8, "glass"); m.add(I.lamp, -3,7.4,-3, 5,2,4, "glass"); m.add(I.wine, 6.6,3,-5, 1.4,12,10, "steel", 2); m.add(I.wine, -6.4,1.4,-3, 1,2,4, "steel", -3); }, [31,.6,-14], [.04,1,0]);
      s.thing({ kind: "pick", size: 1.4 }, [-13,12,-3], [-.2,1,0], [-1,0,0]);
    },
    narrow: { eye: { at: [16,6,-56], to: [15.5,17,0], high: 33 } },
  },
  // From straight above: she leans back, her face to the sky, and a pick in each fist comes down on either side of one stone.
  delve_bothhands: {
    eye: { at: [-2,96,0], to: [8,10,0], high: 50, up: [1,.1,0] },
    scene: s => {
      s.box(I.slate, [23,9,0], [20,18,17], "rock", 0); s.box(I.flame, [23,9.4,0], [21,18,2.6], "glass"); s.box(I.flame, [18,9.5,4], [2.4,18,8], "glass");
      s.her({ yaw: 90, look: 90, lean: -20, nod: -36, fx: 5, bx: -5, hx: 0, hy: 22, hz: -10, gx: 0, gy: 22, gz: 10, x: -8 });
      for (const side of [1,-1] as const) {
        limb(s, I.coat, [-13,24,side*5], [-8,25,side*13], 5.4, "weave"); limb(s, I.coat, [-9,25,side*12.6], [-2,26,side*15.4], 5, "weave"); s.box(I.furDeep, [-.4,26.4,side*15.8], [5.4,5.4,5.4], "hide", 1);
        s.thing({ kind: "pick", size: 1.8 }, [-1,25,side*15.6], [1,-.2,side*.16], [0,-.25,-side]);
        s.chips([I.rime,I.lamp,I.slateLight], [20,20,side*12], 10, 24, 2.4, [.1,.3,side*1.4], 3+side);
      }
    },
    narrow: { eye: { at: [-2,96,0], to: [8,10,0], high: 56, up: [1,.1,0] } },
  },
  // From the pack's side: a wolf flat on a low wall, its paws out, the stones it hit only sitting the tighter; she leans over the top with her
  // chin in her hand.
  delve_isthatall: {
    eye: { at: [34,26,-70], to: [3,22,0], high: 48 },
    narrow: { eye: { at: [34,26,-70], to: [9,21,0], high: 68 } },
    scene: s => {
      wall(s, [0,-20], [0,90], 5);
      // The two it hit are jammed tighter, and nothing more.
      s.box(I.slateLight, [3,17,-9], [7,6,11], "rock", 1, [.08,1,.05]); s.chips([I.slateLight,I.rime], [6,22,-10], 9, 14, 1.8, [.8,.5,-.2], 3);
      s.figure("enemy/delve_wolf", "hit", [25,15,-8], [-1,-.5,0], .95, [-.5,1,0]);
      s.her({ yaw: 82, look: 62, lean: 16, nod: 6, hx: 12, hy: 14, hz: -7, gx: 10, gy: 15, gz: 6 }, {}, { at: [-15,9,2] });
      limb(s, I.coat, [-6,28,-8], [4,29,-9], 5, "weave", 1); s.box(I.furDeep, [6,29,-9], [5,5,5], "hide", 1);
      limb(s, I.coat, [2,30,4], [-1,37,1], 5, "weave"); s.box(I.furDeep, [-2,39,0], [5,5,5.4], "hide", 1);
    },
  },
  // The lump half in its hole, her thumb on it like a loose tooth, and her eyes over her shoulder on whoever sees.
  delve_putback: {
    eye: { at: [-6,24,-66], to: [16,26,0], high: 40 },
    scene: s => {
      s.rock(40, [[52,18,8],[8,-20,7]]);
      s.her({ yaw: 70, look: -30, lean: 8, nod: 4, fx: 5, bx: -5, hx: 14, hy: 24, hz: -7, gx: -4, gy: 12, gz: 2 }, {}, { at: [4,0,-4] });
      s.box(I.coal, [36.4,26,-11], [3,20,20], "rock", -4);
      s.box(I.bluesilver, [31,26,-11], [13,14,14], "steel", 1, [.1,1,.05]); s.box(I.ice, [27,30,-15], [5,5,5], "glass", 1); s.box(I.rime, [26,31,-17], [3,3,3], "glass", 1);
      limb(s, I.coat, [10,23,-9], [18,25,-12], 5.4, "weave", 1); s.box(I.furDeep, [21,25.6,-12.6], [6,6.4,6], "hide", 1); limb(s, I.furDeep, [21,27.6,-13], [26.4,27.6,-13.4], 3);
    },
    narrow: { eye: { at: [-6,24,-66], to: [18,25,0], high: 68 } },
  },
  // The hole in the row, its two ends alight, the wolf that has not looked down yet, with a straight face (as asked, 2026-12-24), and the match she blows out.
  delve_bridge: {
    eye: { at: [6,30,-84], to: [10,14,0], high: 58 }, bare: true, narrow: { eye: { at: [0,30,-84], to: [1,16,0], high: 88 } },
    scene: s => {
      for (const [x, n] of [[-44,0],[-26,1],[-8,2],[62,3],[80,4]] as const) { s.box(n%2 ? I.slateLight : I.stone, [x,-6,0], [17,12,26], "rock", n%2); s.box(I.oak, [x,.6,0], [17.4,1.6,27], "grain", 0); }
      for (const [x, d] of [[2,1],[52,-1]] as const) for (let i = 0; i < 6; i++) { const n = noise(i, 7+d); s.box(I.coal, [x-d*1.5,-2+(n%3),-11+i*4.4], [5,5,4.4], "rock", -3); s.box(I.flame, [x+d*(n%3),3+(n%4),-11+i*4.4], [4,8+n%7,3.6], "glass", 1, [d*.2,1,0]); s.box(I.lamp, [x+d*(n%2),1+(n%3),-12+i*4.4], [2.4,5+n%4,2.4], "glass", 1); }
      s.chips([I.flame,I.lamp,I.coal], [26,-8,-4], 22, 30, 2.2, [0,-.6,0], 5);
      s.figure("enemy/delve_wolf", "attack", [28,9,0], [-1,0,-.1], .9, [.06,1,0]);
      s.her({ yaw: 70, look: 44, lean: 6, nod: 6, fx: 3, bx: -4, hx: 9, hy: 24, hz: -8, gx: -5, gy: 12 }, {}, { at: [-26,1.4,0] });
      s.box(I.oak, [-13,28,-8], [1.4,9,1.4], "grain", 1, [.7,1,0]); s.box(I.coal, [-9.8,32.4,-8], [2,2.6,2], "rock", -2); s.box(I.cloud, [-8,37,-8], [2.6,3,2.6], "glass", 0); s.box(I.cloud, [-5.6,42,-7], [3.4,3.4,3.4], "glass", 0);
      s.lamp([26,6,-16], 60, 8);
    },
  },
  // Up off a low wall as off a jump, its load behind it in the air, and the pack it comes down on.
  delve_runaway: {
    eye: { at: [10,8,-84], to: [19,21,0], high: 54 },
    scene: s => {
      wall(s, [6,-24], [6,26], 2);
      s.built(m => {
        m.add(I.wood, -18,8,-12, 36,15,24, "grain", 0); for (const y of [7,21]) m.add(I.iron, -19,y,-13, 38,3,26, "steel", 0);
        for (const x of [-11,11]) for (const z of [-17,14]) { m.add(I.coal, x-7,-2,z, 14,10,3, "steel", 0); m.add(I.coal, x-5,-4,z, 10,14,3, "steel", 0); m.add(I.gold, x-2,1,z-.7, 4,4,4.4, "steel", 1); }
        for (let i = 0; i < 6; i++) { const n = noise(i, 21); m.add(n%3 ? I.bluesilver : I.ice, -15+(i%3)*10,22,-10+Math.floor(i/3)*10, 9,8+n%3,9, "steel", n%2); }
      }, [2,14,0], [-.4,1,0], [1,.4,0], .9);
      for (const [x, y, z, w, n] of [[-20,42,-6,9,0],[-30,32,2,8,1],[-32,47,4,7,2],[-42,38,-4,6,3],[-12,51,-2,7,6]] as const) { s.box(n%3 ? I.bluesilver : I.ice, [x,y,z], [w,w,w], "steel", n%2, [(n%5-2)*.3,1,(n%3-1)*.3]); s.box(I.rime, [x+w*.2,y+w*.3,z-w*.4], [w*.3,w*.3,w*.3], "glass", 1); }
      for (const [x, z, front] of [[38,-14,-.5],[54,-6,-.3],[62,20,-.4]] as const) s.figure("enemy/delve_wolf", x === 54 ? "hit" : "idle", [x,0,z], [-1,0,front], .66);
      s.chips([I.slateLight,I.rime], [6,11,-14], 10, 16, 2, [-.5,.6,0], 3);
    },
    narrow: { eye: { at: [6,8,-84], to: [14,22,0], high: 92 } },
  },
  // Its back to her, a bone across its jaws, and what it growls at has no head in the picture, it is so tall; she goes away on tiptoe.
  delve_bone: {
    eye: { at: [-14,16,-80], to: [4,21,0], high: 46 },
    scene: s => {
      s.figure("enemy/delve_tor", "idle", [48,0,12], [-1,0,-.2], 1.5);
      s.figure("enemy/delve_wolf", "attack", [8,0,-6], [1,0,-.25], 1.1);
      s.built(m => { m.add(I.rime, -9,-1.6,-1.6, 18,3.2,3.2, "hide", 1); for (const x of [-11.4,7.8]) for (const y of [-3,0]) m.add(I.rime, x,y,-2, 4,3.4,4, "hide", 1); }, [28,20,-14], [0,1,0], [-.4,0,1]);
      s.her({ yaw: -70, look: -10, lean: 10, nod: 0, fx: 6, ft: 0, bx: -6, by: 3, bt: 40, hx: -9, hy: 20, hz: -8, gx: 6, gy: 20, gz: -4 }, {}, { at: [-27,0,8] });
    },
    narrow: { eye: { at: [-18,16,-80], to: [-5,24,0], high: 94 } },
  },
  // From over the hole: her lamp down it, and four stone fingers at the far edge, the last of which lets go.
  delve_downstairs: {
    eye: { at: [-26,66,-54], to: [6,9,4], high: 62 }, bare: true,
    scene: s => {
      for (let i = -5; i <= 6; i++) for (let k = -4; k <= 5; k++) { const hole = i >= 0 && i <= 1 && k >= -1 && k <= 0; if (!hole) { s.earth(noise(i+9, k+9)%3 ? I.slate : I.granite, [i*18-4,-5,k*18+8], [17,10,17], "rock", noise(i+9, k+9)%3-2); s.earth(I.slateDeep, [i*18-4,-22,k*18+8], [18,24,18], "rock", -3); } }
      s.box(I.coal, [5,-34,-1], [60,2,60], "rock", -5);
      // Four stone fingers, each as long as her arm, and the last of them lets go.
      for (let i = 0; i < 4; i++) { const x = 19.4-i*8.8, z = -20-(i === 3 ? -4 : 0); s.box(I.stone, [x,2.4-(i === 3 ? 1 : 0),z], [7.6,6,12], "rock", 2); s.box(I.stone, [x,-6,-14.4+(i === 3 ? 3 : 0)], [7.6,15,6], "rock", 0); s.box(I.turf, [x,6,z-3], [5,1.6,5], "leaf", 1); }
      s.her({ yaw: 6, look: 2, lean: 0, nod: 30, fx: 0, bx: 0, hx: 10, hy: 18, hz: -13, gx: -7, gy: 12, gz: -4 }, {}, { at: [3,0,26] });
      s.thing({ kind: "lamp", size: 1.3 }, [13,18,11], [0,1,0], [0,0,-1]); s.lamp([10,-6,-2], 40, 7); s.lamp([13,14,4], 26, 4);
    },
    narrow: { eye: { at: [-26,66,-54], to: [6,7,3], high: 62 } },
  },
};
