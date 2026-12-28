// The keepsakes' pictures: each the thing its name says, by its id (2026-12-22: most were picked from fourteen by a hash
// of the id, so Felt Boots were a horn). A keepsake with no drawing here shows the missing picture's box (art.tsx).

import { INK as I } from "../skin.tsx";
import { tool } from "./tools.ts";
import { Model, type Grain, type Raster } from "./voxels.ts";

type Draw = (m: Model, b: Model["add"]) => void;

/** The rows of a round of radius `r`, equal ones as one: how far down it starts, how many, and half how wide. */
function rows(r: number): readonly (readonly [number, number, number])[] {
  const out: [number, number, number][] = [];
  for (let j = -r; j < r; j++) {
    const w = Math.round(Math.sqrt(r * r - (j + 0.5) ** 2));
    const last = out.at(-1);
    if (last?.[2] === w) last[1]++;
    else out.push([j, 1, w]);
  }
  return out;
}

/** A round standing up, its face to the viewer, about (x, y). */
function disc(b: Model["add"], ink: string, x: number, y: number, z: number, r: number, d: number, grain: Grain = "steel", light = 0) {
  for (const [j, h, w] of rows(r)) b(ink, x - w, y + j, z, 2 * w, h, d, grain, light);
}

/** A round lying down, about (x, z): a jar's course, a brim, a loaf. */
function round(b: Model["add"], ink: string, x: number, y: number, z: number, r: number, h: number, grain: Grain = "steel", light = 0) {
  for (const [k, d, w] of rows(r)) b(ink, x - w, y, z + k, 2 * w, h, d, grain, light);
}

/** What `build` adds, leaning `degrees` to the left about (x, y). */
function lean(m: Model, x: number, y: number, degrees: number, build: () => void) {
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [x, y, 0], axes: [[c, s, 0], [-s, c, 0], [0, 0, 1]] }, build);
}

/** One boot, its toe to the left. */
function boot(b: Model["add"], ink: string, cuff: string, sole: string, grain: Grain) {
  b(sole, -6, 0, 0, 13, 2, 6);
  b(ink, -6, 2, 0, 13, 4, 6, grain);
  b(ink, 0, 6, 0, 7, 8, 6, grain);
  b(cuff, -1, 13, -1, 9, 4, 8, "hide");
}

/** One glove standing on its cuff: the thumb to the left, or to the right. */
function glove(b: Model["add"], ink: string, cuff: string, thumb: -1 | 1) {
  b(cuff, -1, 0, -1, 10, 5, 6, "hide");
  b(ink, 0, 5, 0, 8, 6, 4, "hide");
  for (const [i, h] of [4, 6, 6, 4].entries()) b(ink, 2 * i, 11, 0, 2, h, 4, "hide", i % 2 ? -2 : 0);
  b(ink, thumb < 0 ? -3 : 8, 6, 0, 3, 5, 4, "hide", -1);
}

/** A hung bell, its mouth down, from its loop to its clapper. */
function bell(b: Model["add"], ink: string, clapper: string) {
  b(clapper, -1, -2, 5, 3, 3, 3, "steel");
  round(b, ink, 0, 0, 7, 8, 2);
  round(b, ink, 0, 2, 7, 7, 2);
  round(b, ink, 0, 4, 7, 6, 8);
  round(b, ink, 0, 12, 7, 4, 2);
}

/** A sack standing open, `ink` its cloth. */
function bag(b: Model["add"], ink: string, tie: string) {
  b(ink, 0, 0, 0, 15, 9, 9, "weave");
  b(ink, 1, 9, 1, 13, 4, 7, "weave");
  b(tie, 1, 10, 0, 13, 1, 1, "weave");
}

/** A leather apron: its bib, its skirt and the loop that goes over the neck. */
function apron(b: Model["add"], ink: string, strap: string) {
  for (const x of [4, 11]) b(strap, x, 17, 0, 1, 4, 2, "hide");
  b(strap, 4, 21, 0, 8, 1, 2, "hide");
  b(ink, 3, 10, 0, 10, 8, 2, "hide");
  b(ink, 0, 0, 0, 16, 10, 2, "hide");
  for (const x of [-3, 16]) b(strap, x, 8, 0, 3, 2, 2, "hide");
}

const DRAWN: Readonly<Record<string, Draw>> = {
  feltboots: (m, b) => {
    for (const [x, y, z] of [[8, 0, 6], [0, 0, 0]] as const) m.joint(x, y, z, () => boot(b, I.mist, I.scarf, I.mist, "weave"));
  },
  hobnails: (_, b) => {
    for (const x of [8, 14]) { b(I.amber, x, -5, 4, 2, 6, 2, "steel"); b(I.amber, x - 3, -6, 4, 5, 2, 2, "steel"); }
    b(I.eye, 5, 1, 1, 14, 9, 8, "leaf");
    b(I.eye, 3, 5, 1, 8, 11, 7, "leaf");
    b(I.eye, 2, 14, 2, 7, 7, 5, "leaf");
    b(I.amber, -2, 16, 3, 4, 3, 3, "steel");
    b(I.scarf, 0, 10, 2, 3, 5, 3, "weave");
    for (const [x, h] of [[1, 3], [4, 5], [7, 3]] as const) b(I.scarf, x, 21, 3, 3, h, 3, "weave", 1);
    b(I.soot, 3, 17, 1, 2, 2, 1, "steel");
    for (const [x, y, w, h] of [[17, 7, 4, 13], [20, 11, 4, 13], [24, 9, 3, 12], [27, 5, 2, 9]] as const) b(I.pine, x, y, 3, w, h, 4, "leaf", x % 2);
    b(I.ash, 9, 3, 0, 8, 5, 1, "leaf");
  },
  crock: (_, b) => {
    round(b, I.mist, 8, 0, 8, 7, 3, "bed");
    round(b, I.mist, 8, 3, 8, 8, 4, "bed");
    round(b, I.slateDeep, 8, 7, 8, 8, 2, "bed");
    round(b, I.paperDim, 8, 9, 8, 7, 2, "bed");
    round(b, I.wood, 8, 11, 8, 6, 4, "hide");
    for (const x of [4, 8, 12]) b(I.beard, x, 15, 4, 1, 1, 8);
  },
  vest: (_, b) => {
    b(I.furPale, 6, 2, 3, 5, 12, 2, "hide", -3);
    for (const x of [0, 10]) {
      b(I.skin, x, 2, 0, 7, 10, 5, "hide");
      b(I.skin, x ? 11 : 1, 12, 0, 5, 5, 5, "hide");
      b(I.furPale, x, 0, -1, 7, 3, 7, "hide");
      b(I.furPale, x ? 9 : 6, 3, -1, 2, 12, 2, "hide");
      b(I.furPale, x ? 10 : 2, 15, -1, 5, 3, 7, "hide");
      b(I.furPale, x ? 16 : 0, 11, 0, 1, 5, 5, "hide");
    }
  },
  hardhat: (_, b) => {
    round(b, I.rootsMetal, 10, 0, 10, 10, 2);
    b(I.rootsMetal, 4, 0, -3, 12, 2, 5, "steel");
    round(b, I.rootsMetal, 10, 2, 10, 8, 4);
    round(b, I.rootsMetal, 10, 6, 10, 7, 2);
    round(b, I.rootsMetal, 10, 8, 10, 5, 2);
    b(I.paper, 8, 2, 1, 4, 9, 17, "steel");
  },
  saltpouch: (m, b) => {
    lean(m, 11, 10, -12, () => { b(I.paper, -7, 0, 3, 14, 18, 2, "steel"); b(I.azure, -5, 7, 2.4, 10, 9, 1, "steel"); b(I.gold, -2, 9, 2, 4, 5, 1, "steel"); });
    b(I.trouser, 0, 3, 0, 22, 13, 7, "weave", 2);
    b(I.trouser, 2, 0, 0, 18, 3, 7, "weave", 2);
    b(I.azure, -1, 13, -1, 24, 3, 9, "weave");
    for (let i = 0; i < 5; i++) b(I.ash, 3 + i * 3.6, 2, -1, 2, 1, 1);
    for (let i = 0; i < 3; i++) for (const x of [1, 20]) b(I.ash, x, 4 + i * 3, -1, 1, 2, 1);
  },
  wedgebag: (m, b) => {
    bag(b, I.folk, I.scarf);
    for (const [x, lift] of [[1, 0], [6, 3], [11, 1]] as const)
      m.joint(x, 11 + lift, 3, () => { for (let i = 0; i < 3; i++) b(i === 2 ? I.rime : I.iron, i * 0.5, 3 * i, 0, 4 - i, 3, 4, "steel"); });
  },
  gloves: (m, b) => {
    m.joint(12, 0, 5, () => glove(b, I.wood, I.iron, 1));
    glove(b, I.wood, I.iron, -1);
  },
  masongloves: (m, b) => {
    b(I.granite, -4, 0, 1, 20, 8, 9, "bed");
    b(I.slateLight, -4, 7, 1, 20, 1, 9, "bed");
    m.joint(2, 8, 2, () => {
      b(I.ash, 0, 0, 0, 9, 4, 6, "weave");
      for (const [i, h] of [5, 6, 5].entries()) b(I.ash, 3 * i, -h, -3, 2, h + 4, 3, "weave", i % 2 ? 1 : 0);
      b(I.scarf, 0, 4, 1, 9, 5, 6, "weave");
    });
  },
  strap: (m, b) => {
    m.sized(1.4, () => tool(m, "pick"));
    b(I.dress, 4, -5, -2, 3, 15, 2, "weave");
    b(I.dress, -4, -7, -2, 11, 3, 2, "weave");
    b(I.dress, -4, -5, -2, 3, 9, 2, "weave");
    b(I.dress, -4, 4, -2, 9, 3, 2, "weave");
    b(I.gold, 3, 1, -3, 5, 5, 2, "steel");
    b(I.dress, 4, 2, -4, 3, 3, 1);
  },
  oresack: (_, b) => {
    bag(b, I.ash, I.bark);
    for (const [ink, x, y, z] of [[I.bluesilver, 1, 12, 2], [I.rootsMetal, 5, 13, 3], [I.lakeIron, 10, 12, 1], [I.bluesilver, 9, 14, 4]] as const) b(ink, x, y, z, 5, 4, 4, "steel");
    b(I.bluesilver, -4, 0, -2, 4, 3, 3, "steel");
  },
  bottomless: (_, b) => {
    // It lies on its side with its mouth to the viewer, and the inside of it is night.
    disc(b, I.pack, 10, 10, 3, 10, 9, "weave");
    disc(b, I.ash, 10, 10, 1, 10, 2, "weave");
    disc(b, I.soot, 10, 10, 0, 8, 1, "rock", -9);
    for (const [x, y] of [[6, 12], [13, 14], [11, 7], [8, 5], [14, 9]] as const) b(I.rime, x, y, -1, 1, 1, 1, "glass");
  },
  file: (m, b) => lean(m, 0, 0, -42, () => {
    b(I.wood, 0, 0, 0, 5, 8, 4, "grain");
    b(I.brass, 0, 8, 0, 5, 2, 4, "steel");
    for (let i = 0; i < 9; i++) b(i % 2 ? I.slateDeep : I.iron, -1, 10 + 2 * i, 0, 7, 2, 3, "steel");
    b(I.iron, 0, 28, 0, 5, 2, 3, "steel");
  }),
  apron: (_, b) => {
    apron(b, I.wood, I.hair);
    b(I.hair, 4, 5, -1, 8, 1, 1);
    b(I.ash, 4, 1, -1, 8, 4, 1, "hide");
  },
  oldapron: (_, b) => {
    apron(b, I.bark, I.soot);
    b(I.scarf, 9, 11, -1, 4, 4, 1, "weave");
    b(I.folk, 1, 5, -1, 4, 4, 1, "weave");
    // What her fire burned through it, still red at the edge.
    for (const [x, y, w, h] of [[7, 3, 5, 4], [13, 0, 3, 3], [2, 0, 3, 2]] as const) {
      b(I.amber, x, y, -1, w, h, 1, "glass");
      b(I.soot, x + 1, y, -2, w - 2, h - 1, 1);
    }
  },
  pocketmirror: (_, b) => {
    round(b, I.brass, 9, 0, 1, 8, 2);
    disc(b, I.brass, 9, 11, 9, 9, 2);
    disc(b, I.ice, 9, 11, 8, 7, 1, "rock");
    for (let i = 0; i < 5; i++) b(I.rime, 5 + i, 9 + i, 7, 2, 2, 1);
    b(I.rime, 11, 8, 7, 2, 2, 1);
  },
  coldchisel: (m, b) => {
    for (const z of [10, 0]) { b(I.wood, 0, 0, z, 30, 4, 4.6, "grain", z ? -1 : 0); for (const x of [2, 26]) b(I.coal, x, 4, z + 1.6, 1, .4, 1); }
    b(I.coal, 0, 0, 4.8, 30, 2, 5);
    lean(m, 3, 4, 34, () => { b(I.crown, 0, 0, 4.6, 29, 3.6, 5.2, "grain", 1); for (const z of [5.4, 8]) b(I.rime, 26, -4, z, 1.4, 4, 1.4, "steel", 1); });
  },
  ropebell: (m, b) => {
    bell(b, I.brass, I.iron);
    b(I.beard, -1, 14, 6, 2, 8, 2, "weave");
    b(I.beard, -1, 21, 6, 14, 2, 2, "weave");
    b(I.beard, 11, 4, 6, 2, 18, 2, "weave");
    m.joint(12, 0, 7, () => { for (const y of [0, 2]) round(b, I.beard, 0, y, 0, 5, 2, "weave", y ? 1 : -1); });
  },
  crackedbell: (_, b) => {
    bell(b, I.copper, I.slateDeep);
    b(I.slate, -2, 14, 6, 5, 2, 2, "steel");
    b(I.slate, -2, 16, 6, 1, 3, 2, "steel");
    b(I.slate, 2, 16, 6, 1, 3, 2, "steel");
    b(I.slate, -2, 19, 6, 5, 1, 2, "steel");
    for (const [x, y, h] of [[1, 0, 4], [2, 4, 3], [0, 6, 2], [1, 8, 3], [3, 10, 2]] as const) b(I.soot, x, y, y < 3 ? -2 : 0, 2, h, 2, "rock", -8);
    for (const [x, y] of [[-5, 5], [-3, 9], [5, 3]] as const) b(I.jade, x, y, 0, 2, 2, 2);
  },
  cloth: (_, b) => {
    for (const [i, ink] of [I.ash, I.wood, I.ash].entries()) b(ink, i % 2, 3 * i, 0, 18 - i % 2, 3, 11, "weave");
    b(I.ash, 2, 1, -1, 9, 9, 1, "weave", 1);
    for (let i = 0; i < 5; i++) b(I.ash, 2 + 2 * i, 0, -1, 1, 1, 1, "weave");
    b(I.scarf, 2, 3, -2, 9, 1, 1, "weave");
  },
  loudhammer: (m, b) => {
    b(I.wood, 0, 0, 1, 3, 13, 3, "grain");
    b(I.scarf, 0, 0, 0, 3, 4, 5, "weave");
    b(I.bluesilver, -5, 12, 0, 13, 7, 6, "steel");
    b(I.slateDeep, 0, 11, -1, 3, 9, 8, "steel");
    for (const [x, h] of [[-8, 5], [-11, 9]] as const) {
      b(I.rose, x, 15 - Math.floor(h / 2), 0, 1, h, 2, "glass");
      for (const y of [-1, 1]) b(I.rose, x + 1, 15 + y * Math.ceil(h / 2), 0, 1, 1, 2, "glass");
    }
    m.joint(0, -1, 0, () => { for (const [x, h] of [[11, 5], [14, 9]] as const) b(I.rose, x, 15 - Math.floor(h / 2), 0, 1, h, 2, "glass"); });
  },
  heavyhammer: (_, b) => {
    b(I.granite, 0, 0, 0, 18, 10, 10, "steel");
    for (const x of [-2, 17]) b(I.iron, x, -1, -1, 3, 12, 12, "steel");
    b(I.wood, 7, 10, 3, 4, 12, 4, "grain");
    b(I.hair, 7, 17, 2, 4, 5, 6, "hide");
  },
  mallet: (m, b) => {
    for (const [i, w] of [9, 6, 4].entries()) b(i % 2 ? I.stone : I.slateLight, 12 + i, 4 * i, 1, w + 1, 4, 7 - i, "bed");
    lean(m, 7, 0, 16, () => {
      b(I.ash, 0, 0, 0, 3, 13, 3, "grain");
      b(I.oak, -5, 12, -2, 13, 8, 8, "end");
      for (const x of [-4, 6]) b(I.brass, x, 12, -3, 1, 8, 9, "steel");
    });
  },
  glowglass: (_, b) => {
    round(b, I.ice, 7, 0, 7, 7, 14, "rock", -2);
    round(b, I.ice, 7, 14, 7, 5, 2, "rock");
    round(b, I.oak, 7, 16, 7, 4, 3, "grain");
    for (const [x, y, w] of [[1, 2, 5], [7, 5, 5], [2, 8, 5], [8, 11, 4]] as const) {
      b(I.turf, x, y - 1, -1, w, 3, 2);
      b(I.lamp, x, y, -2, w - 2, 2, 1, "glass", 2);
      b(I.moss, x + w - 2, y, -2, 2, 2, 1, "glass");
    }
  },
  toll: (_, b) => {
    round(b, I.slateDeep, 9, 0, 9, 8, 2);
    round(b, I.gold, 9, 2, 9, 8, 6);
    round(b, I.ice, 9, 8, 9, 8, 4, "rock");
    round(b, I.slate, 9, 12, 9, 7, 3);
    b(I.soot, 4, 15, 8, 10, .5, 3, "rock", -9);
    disc(b, I.gold, 9, 18, 9, 5, 2);
    for (const [x, y] of [[2, 3], [7, 4], [12, 3], [11, 6], [4, 6]] as const) b(I.brass, x, y, 1, 3, 1, 1);
  },
  colours: (_, b) => {
    const inks = [I.scarf, I.gold, I.lakeIron, I.rare, I.rootsMetal, I.bluesilver] as const;
    for (const [i, [x, y]] of ([[0, 0], [7, 0], [14, 0], [3, 7], [10, 7], [7, 14]] as const).entries()) b(inks[i]!, x, y, 0, 6, 6, 6);
  },
  saddle: (_, b) => {
    b(I.scarf, 0, 3, 0, 21, 6, 11, "weave");
    b(I.ash, 0, 2, -1, 21, 2, 12, "weave");
    b(I.wood, 2, 9, 1, 17, 3, 9, "hide");
    b(I.wood, 1, 11, 2, 4, 6, 7, "hide");
    b(I.brass, 0, 17, 3, 5, 2, 5, "steel");
    b(I.wood, 16, 11, 1, 4, 5, 9, "hide");
    b(I.wood, 6, 1, -2, 8, 10, 2, "hide", -2);
    b(I.hair, 9, -3, -2, 2, 5, 1, "hide");
    for (const x of [7, 12]) b(I.iron, x, -7, -2, 1, 4, 2, "steel");
    b(I.iron, 7, -8, -2, 6, 1, 2, "steel");
  },
  plumb: (_, b) => {
    for (const [i, ink] of [I.slate, I.stone, I.crown].entries()) { b(ink, i * 9, 0, 0, 9.6, 5 + i * 6, 12, "rock"); b(ink, i * 9, 5 + i * 6, -.6, 9.6, 1.6, 12.6, "rock", 2); }
  },
  masonplumb: (m, b) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) b((i + j) % 2 ? I.stone : I.slateLight, 6 + i * 9 - (j % 2) * 2, j * 6, 8, 8.6, 5.6, 7, "rock");
    lean(m, 0, 0, -16, () => {
      for (const x of [0, 10]) b(I.crown, x, 0, 2, 2.6, 31, 3, "grain", 1);
      for (let i = 0; i < 5; i++) b(I.crown, 1, 3 + i * 5.6, 2.4, 10, 2.2, 2, "grain", 0);
    });
  },
  mossy: (_, b) => {
    for (const [i, w] of [18, 13, 8].entries()) {
      b(i % 2 ? I.stone : I.slateLight, 2 * i + 1, 6 * i, i, w, 5, 10 - 2 * i, "bed");
      b(I.turfLit, 2 * i + 1, 6 * i + 5, i, w, 1, 10 - 2 * i, "leaf");
      b(I.turf, 2 * i + 2 + 3 * i, 6 * i + 2, i - 1, 4, 4, 1, "leaf");
    }
  },
  tooth: (_, b) => {
    for (const [i, [x, w]] of ([[7, 2], [6, 4], [4, 6], [2, 7], [1, 8], [0, 9], [0, 9]] as const).entries()) b(I.beard, x, 2 * i, 0, w, 2, 5, "hide", i > 4 ? -1 : 1);
    b(I.brass, -1, 14, -1, 11, 3, 7, "steel");
    // The cord it hangs on.
    for (const x of [0, 7]) b(I.scarf, x, 17, 1, 2, 5, 2, "weave");
    b(I.scarf, 1, 22, 1, 7, 2, 2, "weave");
  },
  listening: (_, b) => {
    b(I.turf, -4, 0, 0, 11, 2, 8, "leaf");
    b(I.wood, 0, 2, 3, 3, 14, 3, "grain");
    b(I.bark, 0, 8, 2, 3, 2, 5, "hide");
    // An ear trumpet, its mouth to the dark at the left.
    for (const [i, h] of [3, 3, 5, 7, 11].entries()) b(i === 4 ? I.beard : I.hair, 1 - 3 * i, 17 - h / 2, 2, 3, h, 5, "hide");
  },
  felt: (_, b) => {
    for (const [i, ink] of [I.pack, I.coat, I.scarf].entries()) {
      for (const [k, d, w] of rows(9)) {
        const inner = Math.abs(k + d / 2) < 4 ? 4 : 0;
        if (inner === 0) b(ink, i - w, 5 * i, 9 + k, 2 * w, 4, d, "weave");
        else for (const x of [i - w, i + inner]) b(ink, x, 5 * i, 9 + k, w - inner, 4, d, "weave");
      }
    }
  },
  crook: (_, b) => {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = i * 9 - (j % 2) * 4, a = Math.max(0, x), z = Math.min(26, x + 8.6);
      if (z > a) b((i + j) % 2 ? I.stone : I.slateLight, a, j * 6, 0, z - a, 5.6, 9, "rock");
      if (j % 2 && i === 2) b(I.slateLight, 23, 6, 0, 3, 5.6, 9, "rock");
    }
    b(I.scarf, 11, -.4, -1, 4, 18.6, 11, "weave", 1);
    b(I.scarf, -.6, 7, -1.2, 27.4, 3.4, 11.4, "weave");
    for (const x of [5, 14]) b(I.scarf, x, 18.4, 2, 7, 6, 4, "weave", 1);
    b(I.scarf, 11.4, 18.4, 1.4, 3.4, 4, 5, "weave", -1);
  },
  everlit: (_, b) => {
    for (const [x, w] of [[-3, 5], [13, 5]] as const) b(I.granite, x, 0, -1, w, 7, 11, "bed");
    b(I.granite, -1, 0, 0, 17, 3, 9, "bed");
    b(I.amber, 2, 3, 0, 11, 12, 8, "glass");
    b(I.lamp, 4, 5, -1, 7, 8, 1, "glass");
    b(I.moss, 6, 7, -2, 3, 4, 1, "glass");
    for (const [x, y] of [[-3, 12], [0, 18], [14, 20], [17, 14]] as const) b(I.rootsMetal, x, y, 2, 2, 2, 2, "glass");
  },
  splitting: (m, b) => {
    lean(m, 6, 0, 8, () => b(I.granite, -10, 0, 0, 10, 12, 9, "bed"));
    lean(m, 15, 0, -8, () => b(I.granite, 0, 0, 0, 10, 12, 9, "bed"));
    b(I.soot, 6, 0, 3, 9, 9, 6, "rock", -8);
    for (const [x, y, z] of [[13, 7, 4], [8, 5, 0]] as const) m.joint(x, y, z, () => { for (let i = 0; i < 5; i++) b(i === 4 ? I.brass : I.iron, -1 - i * 0.5, 3 * i, 0, 2 + i, 3, 3, "steel"); });
  },
  echostone: (_, b) => {
    b(I.slateDeep, 1, 0, 2, 17, 3, 7, "bed");
    for (const [i, r] of [10, 7, 4].entries()) {
      disc(b, i % 2 ? I.stone : I.wine, 10, 12, 3 - i, r, i ? 1 : 5, "rock");
      disc(b, i % 2 ? I.stone : I.slateLight, 10, 12, 2.5 - i, r - 1, 1, "rock");
    }
    disc(b, I.wine, 10, 12, -1, 2, 1, "rock");
  },
  stamp: (_, b) => {
    b(I.wood, 5, 12, 2, 6, 9, 5, "grain");
    b(I.oak, 4, 20, 1, 8, 3, 7, "grain");
    b(I.brass, 4, 10, 1, 8, 3, 7, "steel");
    b(I.iron, 0, 0, 0, 16, 10, 9, "steel");
    // Her K, as she strikes it.
    b(I.key, 5, 1, -1, 2, 8, 1);
    for (const [x, y] of [[7, 4], [8, 5], [9, 6], [9, 7], [8, 3], [9, 2], [9, 1]] as const) b(I.key, x, y, -1, 2, 1, 1);
  },
  dovetail: (m, b) => {
    b(I.slate, 0, 0, 0, 24, 7, 12, "rock");
    b(I.eye, 1, 7, .6, 21, 3, 11, "hide", 1); for (const [x, h] of [[3, 3], [9, 5], [16, 2]] as const) b(I.eye, x, 7 - h, -1, 3, h, 1, "hide", 1);
    b(I.stone, 3, 10, 1, 16, 6, 10, "rock", 1);
    b(I.eye, 4, 16, 1.6, 13, 3, 9, "hide", 1); for (const [x, h] of [[6, 4], [12, 2]] as const) b(I.eye, x, 16 - h, 0, 3, h, 1, "hide", 1);
    lean(m, 9, 20, -58, () => { b(I.bluesilver, -5, 0, 2, 10, 9, 2, "steel", 1); b(I.bluesilver, -3, -3, 2, 6, 3, 2, "steel", 1); b(I.iron, -1.2, 9, 2, 2.4, 4, 2, "steel"); b(I.scarf, -2, 12, 1.4, 4, 9, 3.4, "grain"); });
  },
  box: (_, b) => {
    b(I.wood, 0, 0, 0, 20, 8, 9, "grain");
    b(I.oak, 0, 7, 0, 20, 1, 9, "grain");
    for (const x of [0, 18]) b(I.oak, x, 8, 3, 2, 8, 3, "grain");
    b(I.ash, 0, 15, 3, 20, 2, 3, "grain");
    b(I.scarf, 4, 8, 5, 2, 5, 2);
    b(I.iron, 3, 8, 1, 2, 4, 2, "steel");
    b(I.iron, 1, 11, 1, 6, 3, 2, "steel");
    b(I.bluesilver, 9, 8, 1, 3, 5, 2, "steel");
    b(I.coat, 14, 8, 1, 2, 5, 2);
    b(I.gold, 9, 3, -1, 3, 3, 1, "steel");
  },
  heavypack: (_, b) => {
    b(I.pack, 0, 0, 0, 17, 15, 10, "weave");
    b(I.mantleDeep, 0, 10, -1, 17, 6, 11, "weave");
    b(I.pack, 3, 1, -3, 11, 6, 3, "weave", 1);
    for (const x of [3, 12]) {
      b(I.hair, x, 0, -2, 2, 16, 1, "hide");
      b(I.gold, x, 7, -4, 2, 2, 2, "steel");
    }
    b(I.scarf, -2, 16, 1, 21, 5, 6, "weave");
    b(I.stone, 17, 0, 1, 5, 6, 6);
  },
  bargain: (_, b) => {
    b(I.beard, 1, 2, 0, 15, 18, 1, "hide");
    for (const y of [0, 19]) b(I.ash, -1, y, -1, 19, 3, 3, "grain");
    // The night it is made with, the lines of what is owed, and the seal.
    b(I.key, 2, 10, -1, 13, 9, 1);
    disc(b, I.moon, 8, 14, -2, 4, 1, "rock", 2);
    disc(b, I.key, 10, 15, -3, 3, 1, "rock");
    for (const [y, w] of [[7, 11], [4, 6]] as const) b(I.key, 3, y, -1, w, 1, 1);
    disc(b, I.scarf, 13, 4, -2, 3, 2);
  },
  sunstone: (_, b) => {
    disc(b, I.amber, 11, 11, 2, 8, 4);
    disc(b, I.gold, 11, 11, 1, 6, 1);
    disc(b, I.lamp, 11, 11, 0, 4, 1, "glass", 2);
    for (const [x, y, w, h] of [[10, 19, 2, 4], [10, -1, 2, 4], [-1, 10, 4, 2], [19, 10, 4, 2], [3, 17, 3, 3], [16, 17, 3, 3], [3, 3, 3, 3], [16, 3, 3, 3]] as const) b(I.rootsMetal, x, y, 2, w, h, 2);
  },
  annex: (_, b) => {
    b(I.stone, 0, 0, 0, 12, 11, 10, "bed");
    for (let i = 0; i < 4; i++) b(I.slateDeep, -1 + 2 * i, 11 + 2 * i, -1, 14 - 4 * i, 2, 12, "bed");
    b(I.soot, 4, 0, -1, 4, 7, 1, "rock", -8);
    // The new part, its stone still pale, with a light in its window.
    b(I.slateLight, 12, 0, 1, 10, 7, 8, "bed");
    b(I.scarf, 12, 7, 0, 11, 2, 10, "bed");
    b(I.lamp, 15, 2, 0, 4, 3, 1, "glass");
  },
  bellows: (m, b) => lean(m, 0, 0, 20, () => {
    b(I.wood, -2, -16, 3, 4, 26, 4, "grain");
    b(I.scarf, -2.6, -16, 2.4, 5.2, 6, 5.2, "weave");
    b(I.iron, -3.4, 4, 1.6, 6.8, 7, 6.8, "steel");
    for (const way of [-1, 1]) {
      b(I.slateLight, way < 0 ? -14 : 6, 1, 0, 8, 13, 10, "steel", 1);
      b(I.crown, way < 0 ? -6.4 : 3.2, 2, .6, 3.2, 11, 8.8, "steel", 1);
    }
  }),
  doublehook: (_, b) => {
    for (const x of [7, 13]) b(I.brass, x, 19, 0, 2, 6, 3, "steel");
    for (const y of [18, 24]) b(I.brass, 8, y, 0, 6, 2, 3, "steel");
    b(I.iron, 9, 3, 0, 4, 16, 4, "steel");
    b(I.iron, 2, 0, 0, 18, 4, 4, "steel");
    for (const x of [0, 19]) {
      b(I.iron, x, 2, 0, 3, 8, 4, "steel");
      b(I.rime, x + (x ? -1 : 2), 9, 0, 2, 3, 3, "steel");
    }
  },
  frostwedge: (_, b) => {
    b(I.slate, 0, 0, 1, 20, 5, 8, "bed");
    b(I.rime, 0, 5, 1, 20, 1, 8);
    for (let i = 0; i < 6; i++) b(i === 5 ? I.rime : I.ice, 8 - i, 3 + 3 * i, 1, 4 + 2 * i, 3, 5, "glass", i % 2);
    for (const [x, y] of [[0, 14], [19, 9], [-1, 9]] as const) {
      b(I.rime, x, y, 0, 1, 3, 1);
      b(I.rime, x - 1, y + 1, 0, 3, 1, 1);
    }
  },
  coin: (_, b) => {
    disc(b, I.brass, 10, 10, 1, 10, 3);
    disc(b, I.gold, 10, 10, 0, 8, 1);
    // A four-leaved clover struck in it.
    for (const [x, y] of [[6, 10], [10, 10], [6, 6], [10, 6]] as const) b(I.turf, x + (x > 8 ? 1 : 0), y + (y > 8 ? 1 : 0), -1, 3, 3, 1);
    b(I.turf, 9, 3, -1, 2, 7, 1);
  },
  // Far too long for its hammer: three hafts lashed end to end, and a small head on top.
  longhandle: (m, b) => lean(m, 0, 0, -40, () => {
    for (const i of [0, 1, 2]) b(i % 2 ? I.crown : I.wood, 0, 16 * i, 0, 4, 16, 4, "grain");
    for (const y of [14, 30]) b(I.scarf, -1, y, -1, 6, 4, 6, "weave");
    b(I.iron, -6, 45, -2, 16, 8, 8, "steel", 1);
    for (const x of [-7, 8]) b(I.slateDeep, x, 44, -2.5, 3, 10, 9, "steel");
  }),
  // Its two halves stand open, and the same hammer is hollow in both.
  mould: (m, b) => {
    for (const [x, way] of [[0, 1], [14, -1]] as const) m.joint(x, 0, 0, () => {
      b(I.skin, 0, 0, 1, 12, 20, 6, "bed");
      b(I.braid, 4.5, 3, 0, 3, 11, 1, "rock", -3);
      b(I.braid, way > 0 ? 2 : 3, 12, 0, 7, 5, 1, "rock", -3);
      for (const y of [1, 18]) b(I.beard, way > 0 ? 10 : 1, y, 0, 1, 1, 1);
    });
  },
  tortoise: (_, b) => {
    for (const x of [4, 15]) b(I.turfLit, x, 0, 1, 4, 4, 5, "hide", -1);
    round(b, I.oak, 12, 3, 9, 10, 3, "bed");
    round(b, I.wood, 12, 6, 9, 9, 3, "bed");
    round(b, I.wood, 12, 9, 9, 7, 3, "bed");
    round(b, I.wood, 12, 12, 9, 4, 1, "bed", 1);
    for (const [x, y, z, w] of [[5, 6, 1, 4], [11, 6, -1, 4], [17, 6, 2, 3], [8, 9.4, 2, 3], [14, 9.4, 2, 3]] as const) b(I.ash, x, y, z, w, 2.6, 1);
    b(I.turfLit, -4, 5, 5, 7, 4, 5, "hide");
    b(I.turfLit, -7, 6, 4, 6, 6, 6, "hide", 1);
    b(I.soot, -6, 9, 3, 2, 2, 1);
  },
  bale: (_, b) => {
    b(I.ash, 0, 0, 0, 24, 13, 13, "grain");
    for (const [x, y, w] of [[1, 3, 4], [10, 6, 3], [18, 2, 4], [2, 9, 3], [11, 10, 4], [19, 8, 4], [10, 1, 3]] as const) b(I.gold, x, y, -1, w, 1, 1);
    for (const x of [6, 15]) { b(I.braid, x, 0, -1, 2, 14, 1, "weave"); b(I.braid, x, 13, -1, 2, 1, 14, "weave"); }
    for (const [x, y, z, w, h] of [[-2, 4, 3, 2, 1], [-3, 9, 6, 3, 1], [24, 6, 2, 3, 1], [24, 10, 6, 2, 1], [3, 13, 5, 1, 3], [11, 13, 8, 1, 2], [20, 13, 4, 1, 3]] as const) b(I.gold, x, y, z, w, h, 1);
  },
  supper: (_, b) => {
    round(b, I.azure, 11, 0, 11, 5, 2, "rock");
    round(b, I.azure, 11, 2, 11, 8, 3, "rock");
    round(b, I.azure, 11, 5, 11, 10, 3, "rock");
    // Its lid of tin, a knob on top, and the steam that gets out under it.
    round(b, I.slateDeep, 11, 8, 11, 11, 1, "steel");
    round(b, I.iron, 11, 9, 11, 9, 4, "steel");
    round(b, I.iron, 11, 13, 11, 7, 2, "steel");
    round(b, I.iron, 11, 15, 11, 4, 1, "steel", 1);
    round(b, I.scarf, 11, 16, 11, 2, 3, "rock");
    for (const [x, y] of [[0, 15], [20, 18]] as const) for (const [i, dx] of [0, 1, 1, 0, -1, -1, 0].entries()) b(I.rime, x + dx, y + 2 * i, 6, 2, 2, 2);
  },

  // What the King's folk leave Wren for his fight (content/kit.ts), held in the same row.
  dew: (_, b) => {
    b(I.iron, 0, 0, 0, 14, 11, 10, "steel");
    b(I.slate, 0, 2, 0, 14, 2, 10, "steel");
    b(I.moss, 0, 10, 0, 14, 1, 10, "glass");
    // Open, a trowel standing in it (2026-12-24, as asked: no handle over it).
    b(I.slateDeep, 3, 10, 4, 6, 3, 1, "steel");
    b(I.slateDeep, 5, 13, 4, 2, 2, 1, "steel");
    b(I.wood, 4, 15, 3, 4, 5, 3, "grain", 1);
  },
  colour: (_, b) => {
    b(I.folk, 0, 0, 0, 12, 12, 9, "weave");
    b(I.ash, 2, 12, 2, 8, 4, 5, "weave");
    b(I.oak, 1, 12, 1, 10, 2, 7, "grain");
    b(I.lamp, 3, 7, 0, 3, 3, 1, "glass");
    b(I.moss, 7, 4, 0, 3, 3, 1, "glass");
  },
  song: (m) => tool(m, "horn"),
  warmth: (m) => tool(m, "shield"),
};

/** The picture of a keepsake, or of a piece of the King's kit, by its id, the pack's name before it or not; null for one that nobody has drawn. */
export function keepsake(id: string, scale = 1): Raster | null {
  const name = id.replace(/^delve_/, ""), draw = Object.hasOwn(DRAWN, name) ? DRAWN[name]! : null;
  if (draw === null) return null;
  const m = new Model();
  draw(m, m.add.bind(m));
  return m.project(false, scale);
}
