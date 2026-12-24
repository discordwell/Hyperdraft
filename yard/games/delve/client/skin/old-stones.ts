// The three old stones of the hill, each with a body of his own (2026-12-24, as asked: "Leaning Stone (leans, and is grey
// and mossy as its ring), Risen Stone and Fieldstone apart"): one got up with the field still on its head, one is round
// and rolls, one is tall and thin and has begun to fall.

import { INK as I } from "../skin.tsx";
import { about, over, shut, type Body, type Stance } from "./joints.ts";
import type { Model } from "./voxels.ts";

function eyes(m: Model, s: Stance, x: number, y: number, z: number, apart: number, wide: number, ink: string) {
  for (const i of [0, apart]) if (shut(s)) m.add(I.coal, x+i,y+.4,z, wide,1,1); else m.add(ink, x+i,y,z, wide,2,1, "glass");
}
/** Grass that stands up in blades, `n` of them. */
function tuft(m: Model, x: number, y: number, z: number, n: number) {
  for (let i = 0; i < n; i++) m.add(i%2 ? I.moss : I.turf, x+i*1.8,y,z+i%2, 1.6,2.6+(i*2)%3,2, "leaf");
}
/** A card of hers, face on, about its own middle. */
function card(m: Model) {
  m.add(I.paper, -4.5,-5.5,0, 9,11,2, "weave");
  m.add(I.azure, -3.5,-.5,-.6, 7,4,1, "glass");
  m.add(I.text, -3.5,3.9,-.6, 5,1.2,1);
}

/** Where its cards stick in the Risen Stone, from the top of it, and how each is turned. */
const STUCK = [[3,-16,16],[16,-20,-20],[7,-25,-9]] as const;

/** The field it lay under, from `x` to `to`: earth, the grass on it, and what hangs down of both. */
function sod(m: Model, x: number, to: number, y: number, blades: readonly (readonly [x: number, long: number])[]) {
  m.add(I.furDeep, x+2,y+1,-5, to-x-4,3,20, "hide");
  m.add(I.turf, x,y+3.6,-6, to-x,3.4,22, "leaf");
  for (const [at, long] of blades) m.add(I.turf, at,y+4-long,-6.4, 3,long,1.4, "leaf", -1);
}
/** A thorn tree that the wind has bent since long before the stone got up; its foot is at `y`. */
function thorn(m: Model, y: number) {
  const b = m.add.bind(m);
  b(I.bark, 3,y,3, 5,8,5, "grain"); b(I.bark, 5,y+7,3.4, 4,6,4, "grain", 1); b(I.bark, 8,y+12,3.4, 4,4,4, "grain"); b(I.bark, 11,y+14,3.4, 6,3,4, "grain", 1);
  b(I.pine, 8,y+16,-2, 20,4,14, "leaf"); b(I.turf, 11,y+19,-3, 20,4,15, "leaf"); b(I.turf, 17,y+23,-1, 13,3,11, "leaf", 1);
  b(I.moss, 20,y+24,-1.6, 5,2,3, "leaf"); b(I.rose, 14,y+19,-3.6, 2,2,1); b(I.rose, 25,y+21,-3.6, 2,2,1);
}

/** Got up out of the field, with the field still on its head. */
const risen: Body = (m, s) => {
  if (s.doing === "split") return riven(m, s);
  const b = m.add.bind(m), leg = Math.max(1, (s.down ? 1 : 7)-s.low), h = s.down ? 14 : 25, top = leg+h, lies = over(s);
  for (const [x, way] of [[2,1],[13,-1]] as const) about(m, x+4,leg, way*s.stride, () => { b(I.granite, x,0,-1, 8,leg+1,9, "rock"); b(I.furDeep, x-1,0,-2, 9,2,10, "hide"); });
  about(m, 11,leg, s.tilt, () => {
    b(I.stone, 2,leg,-1, 18,8,12, "rock", -2);
    b(I.stone, 0,leg+7,-2, 22,h-13,14, "rock", -1);
    b(I.stone, -2,top-7,-3, 26,8,16, "rock");
    b(I.moss, 17,leg+3,-2.6, 4,9,1, "leaf"); b(I.moss, 14,leg+8,-2.6, 4,5,1, "leaf");
    // Its brow, and under it the dark it looks out of.
    b(I.coal, 0,top-8,-3.6, 20,4.4,2);
    eyes(m, s, 2,top-7,-4.4, 9, 5, I.lamp);
    b(I.slateLight, -3,top-3.6,-4.4, 26,3,3, "rock");
    // On its back it lies on the edge of its field, and the tree stands up off the ground.
    m.joint(-9*lies,0,0, () => sod(m, -8,30,top, [[-7,4],[-3,2],[13,2],[21,5],[26,3]]));
    for (const [x, long] of [[-6,4],[25,7],[18,2]] as const) b(I.furDeep, x,top+1-long,-5.2, 1.6,long,1.6, "hide");
    tuft(m, -4,top+7.4,2, 4); tuft(m, 8,top+7.4,8, 3);
    about(m, 5,top+6, -64*lies, () => thorn(m, top+6));
    b(I.key, -4,top+7,-3, 1.2,3,1.2); b(I.flame, -4.8,top+9.6,-3.6, 2.6,2.2,2.2, "glass");
    for (const side of [-1,1]) {
      const x = side < 0 ? -9 : 23, hand = side < 0 ? s.reach : 0;
      about(m, x+4,top-4, s.arm, () => {
        b(I.granite, x+1,top-15,1, 6,13,8, "rock");
        b(I.stone, x-2+hand,top-(s.down ? 15 : 25)+s.rise,-2, 11,11,12, "rock", side < 0 ? 1 : -1);
        b(I.slateLight, x-1+hand,top-(s.down ? 5 : 15)+s.rise,-1, 9,2,10, "rock");
      });
    }
    // The cards stuck in it, each cut in at a slant, and a crack from each. The one the row will leave in it is not in yet: its edge alone is, and it has made no crack.
    const [, into = "0", next] = /^stuck-(\d)(-comes)?$/.exec(s.doing) ?? [], stuck = Number(into);
    STUCK.slice(0, stuck+(next === undefined ? 0 : 1)).forEach(([x, down, turn], i) => {
      const comes = i === stuck, side = x < 11 ? -1 : 1;
      if (!comes) { b(I.coal, x-side*5,top+down+4,-3.5, 6,1.4,1); b(I.coal, x-side*6,top+down+1,-3.5, 1.4,4,1); }
      m.joint(x+(comes ? side*5 : 0),top+down+(comes ? 3 : 0),-5, () => about(m, 0,0, turn, () => card(m)));
    });
  });
};

/** One her third card has split: its two halves part, a card in the face of each, and as it falls they lie away from each other. The tree goes with the half it grew on. */
function riven(m: Model, s: Stance) {
  const b = m.add.bind(m), open = 13+45*(s.down ? 1 : over(s));
  // Neither half goes over on its back with the other: each falls to its own side.
  m.joint(0,-s.up,0, () => about(m, 7,9, -s.spin, () => {
  for (const side of [-1,1]) {
    const x = side < 0 ? 0 : 11, inner = side < 0 ? 9.6 : 11;
    about(m, side < 0 ? -1 : 23,0, side*open, () => {
      b(I.granite, side < 0 ? 2 : 13,0,-1, 8,8,9, "rock");
      b(I.stone, x+(side < 0 ? 2 : 0),7,-1, 9,8,12, "rock", -2);
      b(I.stone, x,14,-2, 11,12,14, "rock", -1);
      b(I.stone, x-(side < 0 ? 2 : 0),25,-3, 13,8,16, "rock");
      b(I.coal, side < 0 ? 0 : 11,24,-3.6, 9,4.4,2);
      b(I.coal, side < 0 ? 2 : 13,25.4,-4.4, 5,1,1);
      b(I.slateLight, side < 0 ? -3 : 11,28.4,-4.4, side < 0 ? 14 : 12,3,3, "rock");
      sod(m, side < 0 ? -8 : 11,side < 0 ? 11 : 30,32, side < 0 ? [[-7,4],[-3,2],[7,5]] : [[13,2],[21,5],[26,3]]);
      if (side < 0) thorn(m, 38); else tuft(m, 16,39.4,4, 4);
      b(I.granite, side < 0 ? -8 : 24,17,1, 6,13,8, "rock");
      b(I.stone, side < 0 ? -11 : 21,7,-2, 11,11,12, "rock", side < 0 ? 1 : -1);
      // Where it broke it is pale and rough.
      for (let i = 0; i < 9; i++) b(i%2 ? I.stone : I.slateLight, inner+(i%3 === 0 ? side*.8 : 0),7+i*3,1, 1.4,3,10, "rock", 2);
      m.joint(side < 0 ? 4 : 17,side < 0 ? 16 : 12,-5, () => about(m, 0,0, side*-18, () => card(m)));
    });
  }
  for (let i = 0; i < 4; i++) b(i%2 ? I.granite : I.stone, 5+i*3,0,-3+i%2*4, 2+i%2,2,2, "rock");
  }));
}

/** The bluesilver in a rock of that vein, a run of it for each ore, where the stone has worn off it (../foe-looks.ts `vein-3`). */
const VEINS = [[5,3,-8.6],[8,8,-10],[6,17,-9.6]] as const;

/** A boulder on two short feet; as it rolls they are in. */
const round: Body = (m, s) => m.sized(.662, () => {
  const rolls = Math.abs(s.spin) > 12, b = m.add.bind(m), up = rolls || s.down ? 0 : Math.max(0, 3-s.low), mid = 14;
  if (!rolls) for (const [x, way] of [[0,1],[11,-1]] as const) about(m, x+3,5, way*s.stride, () => b(I.granite, x-2,0,-4, 7,4,9, "rock"));
  about(m, 7,up+mid, s.tilt+(s.rise+s.reach)*1.4, () => m.joint(7,up,0, () => {
    // Its rows from the foot up: how high each is, and how far out from its middle it goes.
    [[0,3,7],[3,3,10.6],[6,5,13],[11,7,14],[18,4,12.6],[22,3,10],[25,2.4,6.4]].forEach(([y, h, r], i) => b(i%2 ? I.stone : I.slateLight, -r!,y!,1-r!*.72, r!*2,h!,r!*1.44, "rock", i%3-1));
    // Grass where it lay longest, and rings of lichen.
    b(I.turf, -1,24.6,-5, 9,3.4,11, "leaf"); b(I.turf, 5,20.6,-6, 6,5,13, "leaf", -1); b(I.moss, 9,15,-8.4, 4,7,3, "leaf");
    b(I.crown, 4,6,-9.6, 4,3,1, "leaf"); b(I.crown, 8,9,-9.6, 2,2,1, "leaf");
    // Its face, low and pleased with the hill before it.
    b(I.coal, -11,13.4,-9.8, 16,4,1.4);
    eyes(m, s, -9.6,14.4,-10.8, 8, 4, I.lamp);
    b(I.slateLight, -12,17,-10.6, 18,2.6,3, "rock", 1);
    b(I.coal, -8,8.6,-9.8, 9,1.4,1); b(I.coal, 1,9.6,-9.8, 1.6,1.6,1);
    b(I.rime, -5,7.4,-10, 2,1.8,1);
    const vein = Number(/^vein-(\d)$/.exec(s.doing)?.[1] ?? 0);
    VEINS.slice(0, vein).forEach(([x, y, z], i) => { b(I.bluesilver, x,y,z, 7,3.6,3, "glass", i%2 ? -1 : 0); b(I.azure, x+1,y-1.4,z+.3, 5,1.4,2.6, "glass"); });
    if (vein > 0) { b(I.bluesilver, -7,25.6,-5, 6,4,7, "glass", 1); b(I.bluesilver, -15.4,11,-4, 3,5,6, "glass"); }
  }));
});

/** A stone of the circle, old and thin, that has begun to fall and has not fallen yet. */
const leaning: Body = (m, s) => {
  const b = m.add.bind(m), lean = (s.tilt < 0 ? s.tilt*1.9 : Math.min(15, s.tilt*1.2)+(s.rise+s.reach)*.8)-13, h = s.down ? 40 : 58;
  // The sods its foot has torn up.
  b(I.furDeep, 0,0,-4, 17,3,14, "hide"); b(I.turf, -1,2,-5, 5,2.4,15, "leaf"); b(I.turf, 13,1.4,-5, 6,3.4,15, "leaf"); b(I.granite, 17,0,-7, 5,4,5, "rock");
  about(m, 8,2-s.low*.4, s.down ? -70 : lean, () => {
    b(I.granite, 2,0,-1, 13,12,8, "bed", -1);
    b(I.stone, 1.4,11,-1.4, 14,h-24,9, "bed");
    b(I.stone, 2,h-14,-1, 13,8,8, "bed", 1);
    b(I.slateLight, 2,h-7,-1, 9.4,5,8, "bed"); b(I.slateLight, 2.4,h-3,-.6, 6,4,7, "bed", 1);
    b(I.granite, 1,h-26,-1.8, 1,14,9.4, "bed");
    // Moss on the side the weather comes from, and down over its brow.
    b(I.turf, 11,14,-2, 5,h-36,10, "leaf"); b(I.turf, 9,10,-2.2, 7,7,10.4, "leaf", -1); b(I.turf, 7,h-8,-2, 9,5,10, "leaf", 1); b(I.moss, 11.4,h-28,-2.4, 3,4,10.6, "leaf"); b(I.moss, 12,18,-2.4, 3,3,10.6, "leaf");
    for (const [x, y, long] of [[8,h-8,5],[11,h-8,8],[13.4,h-8,4]] as const) b(I.turf, x,y-long,-2.4, 2,long,1.4, "leaf");
    // The ring somebody cut in it.
    if (!s.down) for (const [x, y, w, hh] of [[3.4,19,7,1.2],[3.4,26,7,1.2],[3,20,1.2,6.4],[9.6,20,1.2,6.4],[6,22,2,2]] as const) b(I.coal, x,y,-1.9, w,hh,1);
    // Its eyes under heavy lids, a long nose, and a mouth that has been waiting since before the hill.
    b(I.coal, 1.6,h-19,-2, 11,4,1.4);
    eyes(m, s, 2.4,h-18.4,-2.8, 5.4, 3, I.litEye);
    b(I.slateLight, 1,h-16.6,-3.4, 13,2.4,3, "bed");
    b(I.slateLight, 6,h-26,-3.6, 2.6,9,2.4, "bed", 1);
    b(I.coal, 3.4,h-29,-1.9, 7,1.2,1);
  });
};

/** Each by its content id. */
export const STONES: Readonly<Record<string, Body>> = { stone: risen, pebble: round, ringstone: leaning };
