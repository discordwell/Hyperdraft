// The cards' pictures that are taken from a place of their own (eye.ts), by card; every other card's is taken from her
// side, as the stage shows it (still.ts). A hand is read at 150 px wide and, when it is full, at 62 px high: one thing,
// large, its middle in the middle two thirds, and told in black from what lies beside it.

import { INK as I } from "../skin.tsx";
import type { Eye, Light, Scene } from "./eye.ts";

export type Take = {
  readonly eye: Eye;
  readonly light?: Light;
  /** With no floor under it and no hills round it but its own. */
  readonly bare?: boolean;
  readonly scene: (s: Scene) => void;
};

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
    eye: { at: [39,10,-21], to: [21.5,34,-2], high: 39 },
    scene: s => {
      s.her({ yaw: 70, look: 61, lean: 4, nod: -10, fx: 8, bx: -6, hx: 11, hy: 32, hz: -5, ta: 66, haft: 1, hs: -5 }, { lead: { kind: "mattock", size: 2.75 } });
    },
  },
  // One glove, the chisel on a stone, and the hammer over it with the first spark.
  delve_chisel: {
    eye: { at: [-16,31,-42], to: [4,24.5,0], high: 35 },
    light: { dark: 5 },
    scene: s => {
      s.box(I.stone, [0,2,2], [34,12,24]);
      s.glove([0,20,0], [-20,25,14], { kind: "chisel", size: 1.3 }, [0,-1,0], [1,0,0]);
      s.box(I.furDeep, [0,20,-1], [6,6,6], "hide", 1);
      s.box(I.oak, [0,24,0], [3,5,3], "grain");
      s.box(I.brass, [0,27,0], [4.4,1.6,4.4], "steel");
      s.glove([14,36,-1], [32,28,8], { kind: "hammer", size: 1.4 }, [-1,.05,0], [0,-1,0]);
      s.chips([I.lamp,I.flame], [0,28,0], 11, 11, 1.4, [-.4,.3,-.4]);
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
      s.box(I.furDeep, [.2,9,-.9], [7.6,6,7.6], "hide", 1, [.2,1,0], [-1,.2,0]);
      s.chips([I.lamp,I.gold,I.rime], [14,28,0], 14, 18, 1.8, [-1,.6,0]);
    },
  },
};
