// The cards' pictures that are taken from a place of their own (eye.ts), by card; every other card's is taken from her
// side, as the stage shows it (still.ts). A hand is read at 150 px wide and, when it is full, at 62 px high: one thing,
// large, its middle in the middle two thirds, and told in black from what lies beside it.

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
};

/** `take` as a window `w` by `h` has it. */
export const framed = (take: Take, w: number, h: number): Take => w > 3*h ? { ...take, ...take.wide } : take;

/** A dry wall on the floor from one place to another, `rows` courses high. */
function wall(s: Scene, [x0, z0]: readonly [number, number], [x1, z1]: readonly [number, number], rows: number, ink: string = I.stone, cap?: string) {
  const long = Math.hypot(x1-x0, z1-z0), along: V3 = [(x1-x0)/long, 0, (z1-z0)/long], tall = 5.4;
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
  // From behind the wolf: his head is black before the lamp's great disc, and she an outline beside it.
  delve_ineyes: {
    eye: { at: [70,21,0], to: [10,25,1], high: 42 },
    light: { from: "behind" },
    scene: s => {
      s.her({ yaw: 90, look: 90, lean: 4, fx: 6, bx: -4, hx: 8, hy: 30, hz: -12, gx: -3, gy: 12 }, {}, { at: [0,0,17] });
      s.glove([9,30,3], [5,20,12], { kind: "lamp", size: 1.3 }, [0,1,0], [0,0,-1]);
      s.built(m => {
        m.add(I.furDeep, -6,0,-6, 10,9,12, "hide", -2);
        for (const z of [-6,2]) { m.add(I.furDeep, -3,9,z, 3,2.4,4, "hide", -2); m.add(I.furDeep, -3,11.4,z+1, 3,2.4,2, "hide", -2); }
        m.add(I.furDeep, 2,-8,-8, 14,11,16, "hide", -2);
        m.add(I.furDeep, 4,3,-3, 10,1.6,6, "hide", -2);
      }, [38,14,-8], [0,1,0], [1,0,0]);
      s.halo([0,33,2], 80, I.gold);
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
    eye: { at: [-8,2,-90], to: [2,-13,0], high: 46 },
    bare: true,
    scene: s => {
      for (let j = 0; j < 6; j++) for (let i = -15; i <= 15; i++) {
        const n = noise(i, j, 9), x = i*9+(j%2)*4;
        if (Math.abs(x-1) >= 17 || j > 3) s.box(j === 0 ? I.turf : n%5 === 0 ? I.slateDeep : I.bark, [x,-4.5-j*9,4], [9,9,24], j === 0 ? "leaf" : "rock", -(n%3));
        else s.box(I.peat, [x,-4.5-j*9,14], [9,9,4], "rock", -3);
      }
      s.box(I.turf, [0,-2,70], [300,4,110], "leaf", -1);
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
};
