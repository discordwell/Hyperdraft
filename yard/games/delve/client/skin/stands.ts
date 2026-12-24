// What stands on a block of the row, or beside it, and is no wall, light or spike: each as what it does, so one knows by its
// outline which is which (2026-12-24, as asked; all of them were the Cairn's three stones). A foot of eighteen to twenty-four
// cells, no more than that high, and the outline alone says it: on a phone each is some fifty points wide, beside the row half
// of that.

import { GROUND, INK as I } from "../skin.tsx";
import type { Place } from "../shape.tsx";
import type { Model } from "./voxels.ts";

const lean = (m: Model, at: readonly [number, number, number], degrees: number, build: () => void): void => {
  const a = degrees*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: at, axes: [[c,s,0],[-s,c,0],[0,0,1]] }, build);
};

/** The Cairn's own lower stones, `n` of them, under what another Cairn has on it. */
const courses = (m: Model, local: string, n: number): void => {
  for (let i = 0; i < n; i++) m.add(i === 1 ? local : I.slateLight,2*i,5*i,i, 20-4*i,5,8-i,"bed");
};

const FIGURES = {
  // Keld's Mark: a block, and three cuts of the chisel through its upper edge, hot yet.
  marks: (m) => {
    m.add(I.slateLight,0,0,0, 24,12,5);
    for (const x of [0,7,14,21]) m.add(I.slateLight,x,12,0, 3,8,5);
    for (const [x, y] of [[3,3],[10,1],[17,4]] as const) { m.add(I.amber,x+1,y+2,-1, 2,10-y,1,"glass"); m.add(I.flame,x+1,y,-1, 2,3,1,"glass"); m.add(I.amber,x,12,0, 4,1,5,"glass"); }
  },

  // Look for Flaws: a dark stone with one crack through it, and the light that falls out of it, as it falls on a block.
  flaw: (m) => {
    m.add(I.slateDeep,3,0,0, 22,5,8); m.add(I.slateDeep,2,5,0, 24,6,8); m.add(I.slateDeep,5,11,1, 17,4,6);
    for (const [x, y] of [[13,0],[14,3],[12,6]] as const) m.add(I.lamp,x,y,-1, 2,3,1,"glass");
    // The glint of its sign (glyphs.tsx `shines`), over the stone's edge on two sides.
    for (const [r, w] of [[8,1],[5,3],[3,5]] as const) { m.add(I.lamp,8.5-w/2,14.5-r,-2, w,2*r,1,"glass"); m.add(I.lamp,8.5-r,14.5-w/2,-2, 2*r,w,1,"glass"); }
    m.add(I.rime,7,13,-3, 3,3,1,"glass");
  },

  // Freeze and Thaw: the ice between two blocks has pushed them apart.
  frost: (m) => {
    lean(m,[1,0,0],14,() => m.add(I.stone,-1,0,0, 8,14,8));
    lean(m,[24,0,0],-14,() => m.add(I.slateLight,-7,0,0, 8,14,8));
    m.add(I.ice,9,0,0, 7,12,7,"glass"); m.add(I.ice,7,12,0, 11,5,7,"glass"); m.add(I.rime,9,17,1, 7,4,5,"glass"); m.add(I.rime,11,21,2, 3,4,3,"glass");
    for (const x of [4,20]) m.add(I.rime,x,14,-1, 2,3,2,"glass");
  },
  // Rocking Stone: a long stone, level on a small one.
  rocking: (m) => {
    m.add(I.stone,7,0,1, 12,4,5); m.add(I.slateLight,10,4,2, 6,7,3);
    lean(m,[13,11,0],-9,() => { m.add(I.slateLight,-15,0,0, 29,6,6); m.add(I.stone,-11,6,0, 21,5,6); m.add(I.turf,-8,11,1, 15,2,4,"leaf"); });
  },


  // Counting Stones: three laid in a row, and the fourth is gold.
  counting: (m) => {
    for (const [x, h] of [[0,6],[7,8],[14,6]] as const) m.add(x === 7 ? I.stone : I.slateLight,x,0,0, 5,h,6);
    m.add(I.gold,21,0,0, 6,14,6,"steel"); m.add(I.lamp,22,10,-1, 2,3,1,"glass");
  },
  // Standing Stone: one tall stone, set on end.
  standing: (m) => {
    m.add(I.turf,-3,0,-1, 17,2,9,"leaf");
    lean(m,[0,1,0],-3,() => { m.add(I.stone,0,0,0, 11,17,7); m.add(I.slateLight,1,17,0, 9,8,6); m.add(I.slateLight,3,25,1, 5,3,5); m.add(I.moss,0,3,-1, 4,8,1,"leaf"); });
  },
  // Wedge Cairn: a wedge driven down through its uppermost stone.
  wedge: (m, local) => {
    m.add(I.slateLight,0,0,0, 20,5,8,"bed");
    lean(m,[1,5,1],12,() => m.add(local,0,0,0, 7,7,6)); lean(m,[19,5,1],-12,() => m.add(local,-7,0,0, 7,7,6));
    m.add(I.slateDeep,8.6,4,1, 2.8,6,4,"steel"); m.add(I.slateDeep,7.4,10,1, 5.2,9,4,"steel"); m.add(I.brass,5,19,0, 10,4,6,"steel");
  },

  // Heaped Cairn: many small stones, thrown up in a heap.
  heaped: (m, local) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4-j; i++) m.add([I.slateLight,local,I.stone][(i+2*j)%3]!,6*i+3*j+(i+j)%2,4.6*j,(i+j)%2, 5.4,4.6,7);
    m.add(I.stone,-5,0,-1, 4,3,4); m.add(local,25,0,-1, 4,3,4);
  },
  // Digging Cairn: her pick stands in it.
  digging: (m, local) => {
    courses(m,local,2);
    lean(m,[8,8,-1],-28,() => { m.add(I.oak,0,0,0, 3,17,3,"grain"); m.add(I.iron,-7,15,0, 17,3,3,"steel"); m.add(I.iron,-9,12,0, 3,4,3,"steel"); m.add(I.rime,9,13,0, 3,3,3,"steel"); });
  },
  // A Cairn with the great flat stone laid on it: it stands beside the row.
  capped: (m, local) => {
    courses(m,local,2);
    m.add(I.stone,-5,10,-2, 30,5,11); m.add(I.slateLight,-4,15,-1, 28,1,9);
  },
  // Bounce Back: a prop built out in steps, with points on it.
  buttress: (m) => {
    for (let i = 0; i < 4; i++) m.add(i%2 ? I.stone : I.slateLight,0,5*i,0, 18-4*i,5,8);
    for (let i = 0; i < 3; i++) { m.add(I.iron,18-4*i,1+5*i,2, 6,3,3,"steel"); m.add(I.rime,24-4*i,2+5*i,2, 2,1,3,"steel"); }
  },
  // Gatepost: the post, its pin, and what is left of the gate on it.
  gatepost: (m) => {
    m.add(I.stone,0,0,0, 8,20,7); m.add(I.slateLight,-1,20,-1, 10,4,9);
    for (const y of [4,14]) { m.add(I.iron,7,y,-1, 5,2,3,"steel"); m.add(I.oak,11,y-1,0, 9-(y > 9 ? 3 : 0),4,3,"grain"); }
    m.add(I.wood,11,1,0, 3,18,2,"grain");
  },
  // Rebuild: the lowest stones of a wall stand, and the next come up out of the ground to lie on them.
  rebuild: (m) => {
    for (let i = 0; i < 3; i++) m.add(i%2 ? I.stone : I.slateLight,7.5*i,0,0, 7,5,7);
    for (const [x, y, a] of [[1,8,8],[12,9,-6]] as const) lean(m,[x,y,0],a,() => m.add(I.slateLight,0,0,0, 8,5,7));
    lean(m,[8,18,0],-12,() => m.add(I.stone,0,0,0, 7,5,6));
    for (const x of [4,11,18]) m.add(I.rime,x,5,1, 1.4,3,1,"glass");
  },
  // Anvil: hot along its face, on its block of oak.
  anvil: (m) => {
    m.add(I.oak,3,0,0, 16,5,7,"grain"); m.add(I.slate,5,5,1, 12,2,5,"steel"); m.add(I.slate,8,7,2, 6,5,3,"steel");
    m.add(I.slateLight,2,12,0, 20,6,6,"steel"); m.add(I.slateLight,-4,13,1, 6,4,4,"steel"); m.add(I.slateLight,-8,15,2, 4,2,2,"steel");
    m.add(I.flame,8,18,1, 11,1.6,4,"glass");
  },

  // Mirror Stone: a glass in its frame, and the lamp that stands before it is in it once more.
  mirror: (m) => {
    m.add(I.brass,-2,0,-1, 5,2,8,"steel"); m.add(I.brass,15,0,-1, 5,2,8,"steel");
    for (const x of [0,15]) m.add(I.brass,x,2,1, 3,20,3,"steel");
    for (const y of [2,20]) m.add(I.brass,0,y,1, 18,3,3,"steel");
    m.add(I.crown,6,23,1, 6,3,3,"steel");
    m.add(I.azure,3,5,2, 12,15,1,"glass"); m.add(I.brass,6,6,1, 6,2,1,"steel"); m.add(I.lamp,7,8,1, 4,7,1,"glass"); m.add(I.brass,6,15,1, 6,2,1,"steel");
  },
  // Mother Lode: the heart of the vein, one great crystal and those that grow from its foot.
  heart: (m, local) => {
    m.add(local,-1,0,0, 24,4,9);
    for (const [x, a, w, h] of [[2,24,5,13],[20,-24,5,13]] as const) lean(m,[x,3,0],a,() => { m.add(I.bluesilver,-w/2,0,0, w,h,5,"steel"); m.add(I.rime,-w/2+1,h,1, w-2,3,3,"glass"); });
    m.add(I.bluesilver,6,4,0, 10,17,7,"steel"); m.add(I.ice,8,21,1, 6,4,5,"glass"); m.add(I.rime,8,7,-1, 2,11,1,"glass");
  },
  // Rock Breaker: the bar under the rock, and the rock comes up.
  breaker: (m) => {
    m.add(I.slateDeep,8,0,1, 6,5,6);
    lean(m,[-5,16,2],-26,() => { m.add(I.iron,0,0,0, 30,3,3,"steel"); m.add(I.rime,-1,0,0, 3,3,3,"steel"); });
    lean(m,[14,5,0],16,() => { m.add(I.stone,0,0,0, 14,12,9); m.add(I.hit,5,2,-1, 2,8,1); m.add(I.hit,7,6,-1, 4,2,1); });
  },
  // Brittle Ground: a slab gone to pieces, which lie at every slope.
  brittle: (m) => {
    m.add(I.hit,2,0,1, 22,1.5,5,"glass");
    for (const [x, y, a, w] of [[-1,1,-22,8],[8,0,30,8],[16,5,-34,8],[23,0,18,6]] as const) lean(m,[x,y,0],a,() => m.add(x === 8 ? I.stone : I.slateLight,0,0,0, w,4,6));
  },

} satisfies Readonly<Record<string, (m: Model, local: string) => void>>;

/** What stands, by what it does. */
export type StandLook = keyof typeof FIGURES;
export const STAND_LOOKS = Object.keys(FIGURES) as readonly StandLook[];
export const standsAs = (look: string): look is StandLook => Object.hasOwn(FIGURES, look);
export const stands = (m: Model, look: StandLook, place: Place): void => FIGURES[look](m, GROUND[place].course);
