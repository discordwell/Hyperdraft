import type { BuiltLook, Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { Model, Raster, cached } from "./voxels.ts";
import { tool, type Tool } from "./tools.ts";
import { stands, standsAs } from "./stands.ts";
import { housePiece, type HousePiece } from "./walker.ts";

// Each of these sits on a course block or on the ground beside it. Keep
// recognisable profiles above the foot where the shell prints a count.
export function build(m: Model, kind: BuiltLook, place: Place) {
  const b = m.add.bind(m);
  const local = GROUND[place].course;
  if (kind.startsWith("house:")) return housePiece(m, kind.slice("house:".length) as HousePiece);
  if (standsAs(kind)) return stands(m, kind, place);
  switch (kind) {
    case "wall":
    case "wall-flat": {
      // Stagger the joints. After a blow only rubble one course high remains.
      for (let j = 0; j < (kind === "wall" ? 3 : 1); j++) {
        for (let i = 0; i < 3-j; i++) {
          const x = 6*i+3*j, y = j*5;
          const h = kind === "wall" ? 5 : 2 + i%2;
          b(I.granite,x,y,0, 6,h,6);
          b((i+j)%2 ? local : I.slateLight,x,y+1,0, 5,h-1,6);
        }
      }
      break;
    }
    case "turf":
      // Sods of earth, grass side up, on a footing of stone, and the top grown over.
      b(I.granite,0,0,0, 18,3,7);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const x = j%2 ? [0,3,11][i]! : 6*i, w = j%2 ? [3,8,7][i]! : 6;
        b((i+j)%2 ? I.bark : I.peat,x,3+4*j,0, w,3,6);
        b(I.turf,x,6+4*j,0, w,1,7,"leaf");
      }
      b(I.turfLit,-1,14,-1, 20,3,8,"leaf");
      for (const x of [2,8,15]) b(I.turfLit,x,17,2, 2,2,2,"leaf");
      break;
    case "turf-flat":
      b(I.peat,0,0,0, 18,2,7);
      b(I.turf,-1,2,-1, 20,1,8,"leaf");
      for (const x of [3,11]) b(I.turfLit,x,2,-1, 4,1,6,"leaf");
      break;
    case "hurdle":
      // Bars between two posts and a mid stake, with a brace across them.
      for (const x of [0,17]) b(I.bark,x,0,0, 3,19,4,"grain");
      b(I.bark,8.5,0,2, 2,17,2,"grain");
      for (let j = 0; j < 4; j++) b(j%2 ? I.oak : I.wood,-1,3+4*j,1, 22,2,2,"grain",j%2);
      for (let i = 0; i < 7; i++) b(I.ash,3+2*i,3+2*i,0, 3,2,1,"grain");
      break;
    case "lamp":
      b(I.slate,4,0,2, 3,10,3);
      b(I.brass,3,7,1, 5,2,5,"steel");
      b(I.amber,0,9,0, 11,9,7,"glass");
      b(I.lamp,1,10,-1, 9,7,1,"glass");
      b(I.moss,4,12,-1, 3,3,1,"glass");
      break;
    case "light-room":
      // LN108. Light the Room grows inside a frame, with light past the posts.
      b(local,-1,0,0, 20,2,5);
      for (const x of [0,16]) for (const z of [0,3]) b(I.brass,x,2,z, 2,15,2,"steel");
      b(I.iron,0,16,0, 18,2,5,"steel");
      b(I.amber,2,3,0, 14,13,4,"glass");
      b(I.lamp,4,5,-1, 10,9,1,"glass");
      b(I.moss,7,7,-1, 4,5,1,"glass");
      b(I.paper,8,8,-1, 2,3,1,"glass");
      for (const x of [-3,19]) for (const y of [3,17]) b(I.flame,x,y,0, 2,2,2,"glass");
      break;
    case "temper":
      for (const x of [1,14]) b(I.wood,x,0,1, 3,8,4,"grain");
      b(I.oak,0,7,0, 18,2,6,"grain");
      b(I.stone,4,9,0, 10,12,5);
      b(I.slateLight,2,11,0, 14,8,5);
      b(I.slateDeep,7,13,-1, 4,4,1,"steel");
      for (let i = 0; i < 5; i++) {
        b(I.bluesilver,11+2*i,16+i,-1, 2,3,2,"steel");
        b(I.rime,11+2*i,18+i,-1, 2,1,1,"steel");
      }
      break;
    case "lode":
      b(local,4,0,0, 11,5,7);
      for (let i = 0; i < 4; i++) b(i%2 ? I.rootsMetal : I.bluesilver,6,5+i*4,0, 7,4,6,"steel");
      b(I.rime,7,6,0, 1,13,1,"glass");
      b(I.rootsMetal,0,0,0, 3,3,3,"steel");
      b(I.bluesilver,17,0,0, 2,2,2,"steel");
      break;
    case "fault":
      // A slab the bar has split, the crack running down it (2026-12-22: beside the course it was a heap like the Cairn's).
      for (let j = 0; j < 4; j++) {
        const gap = 8 + [0,2,-1,1][j]!;
        b(j%2 ? I.slateLight : I.stone,0,j*4,0, gap,4,6);
        b(I.hit,gap,j*4,1, 2,4,4);
        b(j%2 ? I.stone : I.slateLight,gap+2,j*4,0, 16-gap,4,6);
      }
      for (let i = 0; i < 4; i++) b(I.iron,9+2*i,15+3*i,1, 3,4,3,"steel");
      b(I.rime,15,26,1, 3,2,3,"steel");
      break;
    case "spike":
      b(local,0,0,0, 14,5,8);
      for (let i = 0; i < 5; i++) b(I.rootsMetal,2+i,5+i*3,1, 10-2*i,3,5,"glass");
      b(I.gold,6,6,1, 1,12,1,"steel");
      break;
    case "cart":
      // On its two wheels, with ore heaped over its rim (Runaway Cart, 2026-12-24: it stood on its block as a heap of stones with a lamp on it).
      for (const x of [1,11]) { b(I.soot,x,0,1, 7,6,7,"steel"); b(I.gold,x+2,2,0, 3,2,1,"steel"); }
      b(I.slateDeep,2,4,2, 14,2,5,"steel");
      for (let j = 0; j < 3; j++) b(j%2 ? I.oak : I.wood,-1,6+3*j,0, 21,3,8,"grain",j%2);
      b(I.iron,-2,14,-1, 23,2,10,"steel");
      b(I.bluesilver,1,16,1, 7,5,6,"steel");
      b(I.bluesilver,9,16,2, 8,3,5,"steel",-1);
      b(I.rime,3,19,0, 3,2,1,"glass");
      b(I.rime,12,17,1, 2,1,1,"glass");
      break;
    case "stands":
      for (let i = 0; i < 3; i++) b(i === 1 ? local : I.slateLight,3*i,5*i,i, 18-6*i,5,8-i,"bed");
      b(I.lamp,7,15,2, 4,4,4,"glass");
  }
}

const built = cached(48, key => {
  const cut = key.lastIndexOf(":"), m = new Model();
  build(m, key.slice(0, cut) as BuiltLook, key.slice(cut+1) as Place);
  return m.project();
});

export const construction = (kind: BuiltLook, place: Place = "fell") => built(kind + ":" + place);

export function implement(kind: Tool, metal?: string) {
  const m = new Model();
  tool(m,kind,metal);
  return m.project();
}

/** Her lamp on its side, where she fell, its glass to the right: lit, or gone out (2026-12-23, as asked: "her lamp lies there, lit, till the page has left it, and goes out then"). */
export function fallenLamp(lit: boolean) {
  const m = new Model();
  m.add(I.slate, 0, 0, 2, 5, 3, 3);
  m.add(I.slate, 4, 2, 2, 5, 3, 3);
  m.add(I.brass, 8, 1, 0, 2, 9, 7, "steel");
  m.add(lit ? I.amber : I.brass, 10, 0, 0, 9, 11, 7, lit ? "glass" : "steel");
  m.add(lit ? I.lamp : I.slateDeep, 11, 2, -1, 7, 7, 1, "glass");
  if (lit) m.add(I.moss, 13, 4, -1, 3, 3, 1, "glass");
  return m.project();
}

export function cuttingEdge() {
  const m = new Model();
  m.add(I.wood,0,0,0,4,5,3,"grain");
  for (let i = 0; i < 6; i++) {
    m.add(I.bluesilver,3+i*2,3+i*2,0, 4,4,2,"steel");
    m.add(I.rime,5+i*2,3+i*2,0, 2,2,1,"steel");
  }
  m.add(I.brass,1,4,0,5,2,2,"steel");
  return m.project();
}

// Hone's own sign: a blade drawn up over the whetstone. It keeps what it is given, so it is no step of the ladder.
export function whetted() {
  const m = new Model();
  m.add(I.slateDeep,0,0,0, 18,4,6,"bed");
  m.add(I.slateLight,0,4,0, 18,1,6,"bed");
  for (let i = 0; i < 5; i++) {
    m.add(I.bluesilver,3+i*2,6+i*2,1, 5,3,3,"steel");
    m.add(I.rime,2+i*2,7+i*2,1, 2,2,3,"steel");
  }
  m.add(I.brass,13,15,0, 4,4,5,"steel");
  m.add(I.wood,15,18,1, 4,5,3,"grain");
  return m.project();
}

export function crossed(elite: boolean) {
  const m = new Model();
  for (const side of [-1,1]) {
    const z = 2*side;
    for (let j = 0; j < 7; j++) m.add(I.wood,side*(2*j-6)-1,2*j,z, 3,3,2,"grain");
    m.add(elite ? I.hit : I.iron,side*6-5,13,z, 11,3,3,"steel");
    m.add(I.brass,side*6-1,12,z-1, 3,5,3,"steel");
    m.add(elite ? I.hit : I.rime,side*10-1,10,z, 3,4,2,"steel");
  }
  if (elite) {
    m.add(I.gold,-1,16,0, 2,7,2,"glass");
    m.add(I.gold,-3,18,0, 6,3,2,"glass");
  }
  return m.project();
}

export function farHit() {
  const m = new Model();
  m.add(I.rose,0,0,0,4,4,4);
  m.add(I.rose,15,4,0,7,6,5);
  // A rising flight of metal chips turning down at the farther block.
  for (const [i,y] of [7,11,14,16,17,17,17,16,15].entries())
    m.add(I.bluesilver,i*2,y+Math.floor(i/2),0,3,4,2,"steel");
  for (let i=0;i<5;i++) m.add(I.gold,17-i,13+i,0,2+2*i,1,3,"steel");
  return m.project();
}

export function tiers() {
  const m = new Model();
  for (const [i,ink] of [I.wood,I.bluesilver,I.rootsMetal].entries())
    m.add(ink,7*i,2*i,0,6,6+6*i,5,i ? "steel" : "grain");
  return m.project();
}

// A keepsake's one sign (as chosen, 2026-12-24): a spotted bundle in the red of her scarf, tied at the neck. Nothing else on the map is red.
const BUNDLE = [
  "..kk......kk..",
  ".kRRk....kRRk.",
  ".kRrRkkkkRrRk.",
  "..kRrRRRRrrk..",
  "...kkrDDrkk...",
  "...kkttttkk...",
  "..kRRrrrrrrk..",
  ".kRRrrrrrrrDk.",
  ".kRrrwrrwrrDk.",
  "kRRrrrrrrrrDDk",
  "kRrrwrrwrrwDDk",
  "kRrrrrrrrrrDDk",
  "kRrrrwrrwrrDDk",
  ".krrrrrrrrDDk.",
  "..kDDDDDDDDk..",
  "...kkkkkkkk...",
];
export function bundle(): Raster {
  const inks: Readonly<Record<string, string>> = { k: I.coal, R: tone(I.scarf, 3), r: I.scarf, D: I.dress, t: I.ash, w: I.paper };
  const r = new Raster(BUNDLE[0]!.length, BUNDLE.length);
  BUNDLE.forEach((row, y) => [...row].forEach((c, x) => (r.pixels[y * r.w + x] = inks[c] ?? "")));
  return r;
}
