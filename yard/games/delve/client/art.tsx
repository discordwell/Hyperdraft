// Delve's pictures and drawings (the T7 unit "look", round 9, 2026-12-11), in the voxel (docs/yard/delve/style/
// packet-voxel.md), the pick being the whole screen built (its section 2).
//
// - `art`: the art table. It serves every final of the kept style (`art-runs/yard-delve/final/voxel`), each by the name
//   the art run gives it, the plates, the run's layer (`RUN_ART`), the intro's panels and the relics with them; and it
//   stands in for a picture not built yet with a drawing made in code in the packet's palette: a figure as a
//   cube-built silhouette with a rounded head (LN48 withdrew LN9's rule against box creatures; nothing of the one game's
//   look is used, packet section 7), a place, a panel, a relic or a card picture as blocks of its inks.
// - `stage`: each figure's built poses (idle, attack, contact where built, hit, recover, defeat; packet section 9), its
//   hit (a flash toward pale rime, never red) and how it goes down; each place's plate as its fight's backdrop.
// - `look`: what the course draws in code (packet section 3): its blocks in the place's lit stone with no keyline, the
//   seam as one vein of its metal, what a fight builds on a block or beside the course (each its own at a glance,
//   LN108), the noise as rings; and the art key of each figure, place and card. `cutFace` draws the ground's cut face
//   under the stage in the place's strata.
//
// Every ink is the skin's (skin.tsx); nothing here is a literal colour (the colour lint).

import type { ArtTable, DefeatLook, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId } from "../../../packages/shell/src/art/seed.ts";
import type { BlockLook, BuiltLook, Look, Material, Place } from "./shape.tsx";
import { HOUSE_ART, RUN_ART } from "./shape.tsx";
import { GROUND, INK, METAL, RUN } from "./skin.tsx";

// ---- the finals ---------------------------------------------------------------------------------------------------

/**
 * Every final of the kept style, by its name in the art run, each the URL of its file as the build serves it. The table
 * reads the folder through vite's glob (the build, vitest and the shell's node loader, packages/shell/node/load.ts, all
 * run the client through vite), so a final the built route adds is served with no line here, and the wiring check asks
 * for each by its name (G4.wire.md).
 */
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-delve/final/voxel/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** The finals this client names, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();

/** The art run's id of Wren's figure: her finals are `char.player.<pose>`. */
export const HERO_ART = "player";

/** The final id a figure key draws: `hero` is Wren's, `enemy/<id>` its content id (the built figures are named by it). */
function finalOf(key: string): string | null {
  if (key === "hero") return HERO_ART;
  return key.startsWith("enemy/") ? key.slice("enemy/".length) : null;
}

const figureUrl = (key: string, pose: string): string | null => {
  const id = finalOf(key);
  return id === null ? null : (FINALS[`char.${id}.${pose}`] ?? null);
};

/** Each place's plate, the fight's backdrop (packet section 4): the meadow at night, the King's Stair, the Old Country. */
export const PLATE: { readonly [P in Place]: string } = { fell: "bg.meadow.night", salt: "bg.caves.stair", hall: "bg.oldcountry.hall" };

/**
 * Art keys the client names that are not a final's own call: the run page's picture is the run's layer, and the rest's
 * the house by day (G2, 2026-12-12: the rest is the house's bunk, never a place in the ground).
 */
const ALIAS: Readonly<Record<string, string>> = { [RUN_ART]: "bg.run.section", [HOUSE_ART]: "bg.home.day" };

const finalOfKey = (key: string): string => ALIAS[key] ?? key.replaceAll("/", ".");

// ---- the drawing kit: cubes of flat colour, the keyline round what is near ---------------------------------------

const n = (v: number): string => String(Math.round(v * 100) / 100);

function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
/** A light or a shade laid over a face: the paper's ink to lift it, the keyline's to sink it. */
const veil = (x: number, y: number, w: number, h: number, ink: string, alpha: number): string => rect(x, y, w, h, ink, ` fill-opacity="${n(alpha)}"`);
/** A block's own shade, by its place in a grid: a little lighter or darker than the next (packet section 1). */
function shadeOf(seed: string, x: number, y: number, w: number, h: number, amount = 0.07): string {
  const t = ((hashId(seed) >>> 8) % 1000) / 1000 * 2 - 1;
  return Math.abs(t) < 0.15 ? "" : veil(x, y, w, h, t > 0 ? INK.paper : INK.key, Math.abs(t) * amount);
}

/**
 * One cube seen face on, w by h at (x, y): its face in its ink, a hair of light along its top, its foot a shade down,
 * the keyline round it when it is a near thing (a ground's own blocks carry none). Never a top and two sides (packet
 * section 7).
 */
function cube(x: number, y: number, w: number, h: number, ink: string, o: { readonly key?: boolean; readonly seed?: string } = {}): string {
  const s = Math.min(w, h);
  let out = o.key === true ? rect(x - s * 0.06, y - s * 0.06, w + s * 0.12, h + s * 0.12, INK.key) : "";
  out += rect(x, y, w, h, ink) + veil(x, y + h * 0.86, w, h * 0.14, INK.key, 0.16) + veil(x, y, w, h * 0.08, INK.paper, 0.22);
  if (o.seed !== undefined) out += shadeOf(o.seed, x, y, w, h);
  return out;
}

// ---- the course's blocks (packet section 8, "The row"; compose/screens.py `block` and `vein`) ----------------------

/** A material's ink as its block reads it: a tier's metal, or lampstone's pale light. */
const materialInk = (m: Material): string => (m === "lampstone" ? INK.lamp : METAL[m]);

/** A vein, in a unit box: thin slabs of ore across the rock, each joined to the next, one band from side to side. */
const VEIN: readonly (readonly [number, number, number, number])[] = [[0, 0.6, 0.27, 0.2], [0.2, 0.44, 0.27, 0.2], [0.4, 0.56, 0.27, 0.2], [0.6, 0.38, 0.27, 0.2], [0.8, 0.22, 0.2, 0.2]];

/** The seam's ore in a w by h box at (x, y): its metal's ink, lit pale along its top, and one glint of gold in it. */
function vein(x: number, y: number, w: number, h: number, metal: string): string {
  let out = "";
  // its shadow on the rock under it, so a metal near the place's own stone (lake-iron in the Stair's teal) still reads
  for (const [a, b, c, d] of VEIN) out += veil(x + a * w, y + (b + d * 0.35) * h, c * w, d * h, INK.key, 0.45);
  const line = Math.max(1, Math.min(w, h) * 0.035);
  for (const [a, b, c, d] of VEIN) out += rect(x + a * w - line, y + b * h - line, c * w + 2 * line, d * h + 2 * line, INK.key);
  for (const [a, b, c, d] of VEIN) out += rect(x + a * w, y + b * h, c * w, d * h, metal);
  for (const [a, b, c, d] of VEIN) out += rect(x + a * w, y + b * h, c * w, d * h * 0.3, INK.paper);
  const [a, b, c, d] = VEIN[3]!;
  return out + rect(x + (a + c * 0.3) * w, y + (b + d * 0.1) * h, c * w * 0.34, d * h * 0.5, INK.gold);
}

/** Rime on a block: a cap of frost along its top, toothed, and a six-armed frost star. */
function rimeOn(x: number, y: number, w: number, h: number): string {
  let out = rect(x, y, w, h * 0.16, INK.rime);
  for (let i = 0; i < 4; i++) out += rect(x + w * (0.06 + i * 0.25), y + h * 0.16, w * 0.12, h * (i % 2 === 0 ? 0.1 : 0.06), INK.rime);
  const cx = x + w * 0.66;
  const cy = y + h * 0.62;
  const r = Math.min(w, h) * 0.2;
  const arms = [0, 1, 2].map((i) => {
    const a = (Math.PI / 3) * i + Math.PI / 2;
    return `M${n(cx - r * Math.cos(a))} ${n(cy - r * Math.sin(a))}L${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  });
  const d = arms.join("");
  return out + `<path d="${d}" stroke="${INK.key}" stroke-width="${n(r * 0.42)}" stroke-linecap="square"/><path d="${d}" stroke="${INK.rime}" stroke-width="${n(r * 0.22)}" stroke-linecap="square"/>`;
}

/** One block of the course at a size: the place's lit stone, its face sunk a shade inside a rim, its foot a shade down. */
function courseBlock(b: BlockLook): Drawn {
  return (size) => {
    const { w, h } = size;
    const ink = GROUND[b.place].course;
    let body = rect(0, 0, w, h, ink) + veil(0, h * 0.9, w, h * 0.1, INK.key, 0.1) + veil(w * 0.16, h * 0.18, w * 0.68, h * 0.58, INK.key, 0.1) + veil(0, 0, w, h * 0.06, INK.paper, 0.18);
    if (b.face !== null) body += vein(w * 0.16, h * 0.18, w * 0.68, h * 0.58, materialInk(b.face));
    if (b.frozen) body += rimeOn(0, 0, w, h);
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

// ---- what a fight builds (packet sections 6 and 8: "In a fight a wall, a lampstone or a cairn stands on its block") --

/** A built thing in a 100 by 100 box standing on its bottom edge: blocks with the keyline round them (near things). */
function builtBody(kind: BuiltLook, place: Place): string {
  const stone = (x: number, y: number, w: number, h: number, i: number): string => cube(x, y, w, h, i % 2 === 0 ? INK.slate : INK.slateDeep, { key: true, seed: `${kind}:${place}:${i}` });
  switch (kind) {
    case "wall":
      // a drystone wall: blocks laid without mortar, three courses in a bond
      return [stone(4, 70, 30, 26, 0), stone(35, 70, 30, 26, 1), stone(66, 70, 30, 26, 0), stone(18, 43, 30, 26, 1), stone(50, 43, 30, 26, 0), stone(32, 16, 30, 26, 1)].join("");
    case "wall-flat":
      // the wall knocked flat: its blocks in one low course
      return [stone(2, 76, 31, 20, 0), stone(34, 79, 31, 17, 1), stone(66, 75, 31, 21, 0)].join("");
    case "lamp":
      // a Lampstone: a block of lampstone on a short post, its heart of moss
      return cube(44, 62, 12, 34, INK.slateDeep, { key: true }) + cube(26, 22, 48, 40, INK.lamp, { key: true }) + rect(40, 34, 20, 16, INK.moss);
    case "light-room":
      // Light the Room, the light that grows: a pane of lampstone in a frame of four posts, its rays out past the frame,
      // never the Lampstone's block on a post nor the ore of Temper or Struck Lode (LN108)
      return (
        cube(10, 14, 10, 82, INK.slateDeep, { key: true }) + cube(80, 14, 10, 82, INK.slateDeep, { key: true }) + cube(10, 10, 80, 10, INK.slateDeep, { key: true }) +
        rect(20, 20, 60, 58, INK.lamp) + rect(36, 34, 28, 28, INK.moss) + rect(46, 44, 8, 8, INK.paper) +
        [[2, 2], [92, 2], [2, 90], [92, 90]].map(([x, y]) => rect(x!, y!, 6, 6, INK.moss)).join("") + cube(4, 90, 92, 8, INK.slate, { key: true })
      );
    case "temper":
      // Temper: a grindstone of cubes on a wooden frame, a blade of bluesilver laid to it
      return (
        cube(14, 62, 8, 34, INK.wood, { key: true }) + cube(78, 62, 8, 34, INK.wood, { key: true }) + cube(14, 56, 72, 8, INK.wood, { key: true }) +
        [[38, 14, 24, 8], [30, 22, 40, 8], [26, 30, 48, 12], [30, 42, 40, 8], [38, 50, 24, 6]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.stone, { key: true, seed: `temper:${i}` })).join("") +
        rect(46, 28, 8, 8, INK.slateDeep) + `<path d="M62 20L94 4L98 8L68 28Z" fill="${INK.bluesilver}" stroke="${INK.key}" stroke-width="2.4" stroke-linejoin="miter"/>` + rect(70, 12, 18, 3, INK.paper)
      );
    case "lode":
      // Struck Lode: a pillar of ore rising off its block with no top, loose ore at its foot
      return (
        cube(30, 70, 40, 26, INK.slate, { key: true }) +
        [0, 1, 2, 3].map((i) => cube(36, 46 - i * 14, 28, 26 - (i === 3 ? 10 : 0), i % 2 === 0 ? INK.rootsMetal : INK.bluesilver, { key: true, seed: `lode:${i}` })).join("") +
        rect(42, 30, 6, 30, INK.paper) + cube(10, 84, 12, 12, INK.rootsMetal, { key: true }) + cube(78, 86, 10, 10, INK.bluesilver, { key: true })
      );
    case "spike":
      // a spike: a shard of ore narrowing as it rises, carved on a block of stone
      return (
        cube(22, 74, 56, 22, INK.slate, { key: true }) +
        [[34, 60, 32, 14], [38, 44, 24, 16], [42, 28, 16, 16], [46, 14, 8, 14]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.gemLight, { key: true, seed: `spike:${i}` })).join("") +
        rect(48, 18, 3, 50, INK.paper)
      );
    case "stands":
      // a Cairn or a prop: stones stacked smaller up, a light cube on top
      return cube(16, 76, 68, 20, INK.slate, { key: true }) + cube(26, 54, 48, 20, INK.slateDeep, { key: true }) + cube(36, 34, 28, 18, INK.slate, { key: true }) + cube(44, 20, 12, 12, INK.lamp, { key: true });
  }
}

// ---- figures with no final: cube-built silhouettes (packet sections 1, 5 and 7) ------------------------------------

/**
 * The parts of a figure's grid, one character a cube: `.` none; `M`/`m` its main ink and that ink shaded; `S`/`s` its
 * second; `H` hair; `F` a face or a mask; `A` an accent (a scarf, a sash, moss, spines); `E` an eye (lit, or a pupil);
 * `B` boots; `T` a tool's head; `W` its haft.
 */
type Part = "M" | "m" | "S" | "s" | "H" | "F" | "A" | "E" | "B" | "T" | "W";

/**
 * The families a stand-in is drawn from, each a grid read top to bottom, its feet on the last row. A person faces right
 * (a foe is turned to face Wren); every beast faces left. A head is a rounded mass of cubes with its eyes in relief,
 * never one box with a face drawn on it (packet section 7).
 */
const GRIDS = {
  person: [
    "....HHHH......",
    "..HHHHHHHH....",
    ".HHHHHHHHHH...",
    ".HHHFFFFFFH...",
    ".HHFFFFFFFF...",
    ".HFFEFFFEFF...",
    ".HFFFFFFFFFF..",
    ".HFFFFFFFFF...",
    "..FFFFFFFF....",
    "....FFFF......",
    "...AAAAAA.....",
    "..MMMMMMMM....",
    ".MMMMMMMMMM...",
    ".MMMMMMMMMMM..",
    ".mMMMMMMMMmM..",
    ".mMMMMMMMMmF..",
    ".FMMMMMMMMF...",
    "..MMMMMMMM....",
    "..mMMMMMMm....",
    "..SSSSSSSS....",
    "..SSS..SSS....",
    "..SSS..SSS....",
    "..sSS..SSs....",
    "..sSS..SSs....",
    "..BBB..BBB....",
    ".BBBB..BBBB...",
  ],
  beast: [
    "..MM..................",
    ".MMM..................",
    "MMMMMM................",
    "MEMMMMMS.SSSSSSSSS....",
    "MMMMMMMMMMMMMMMMMMMS..",
    ".AAMMMMMMMMMMMMMMMMMS.",
    "...MMMMMMMMMMMMMMMMMMS",
    "....MMMMMMMMMMMMMMMM..",
    "....mm.mm......mm.mm..",
    "....mm.mm......mm.mm..",
    "....mm.mm......mm.mm..",
    "...mmm.mmm....mmm.mmm.",
  ],
  bear: [
    ".......SSSSSS.........",
    "..MM.SSMMMMMMMMMM.....",
    ".MMMMMMMMMMMMMMMMMMM..",
    "MMEMMMMMMMMMMMMMMMMMM.",
    "MMMMMMMMMMMMMMMMMMMMMM",
    "SMMMMMMMMMMMMMMMMMMMMM",
    ".MMMMMMMMMMMMMMMMMMMMM",
    "..MMMMMMMMMMMMMMMMMMM.",
    "..mmmm.......mmmm.....",
    "..mmmm.......mmmm.....",
    "..mmmm.......mmmm.....",
    ".mmmmm......mmmmm.....",
  ],
  stone: [
    "....MMMMMM....",
    "...MMMMMMMM...",
    "..MMMEMMEMMM..",
    "..MMMMMMMMMM..",
    ".SMMMMMMMMMMS.",
    "SSMMMMMMMMMMSS",
    "SMMMAMMMMMMMMS",
    "SMMMMMMMMMMMMS",
    "SMMMMMMMMMAMMS",
    ".MMMMMMMMMMMM.",
    ".MMMMMMAMMMMM.",
    ".MMMMMMMMMMMM.",
    "..MMMMMMMMMM..",
    "..MMMM..MMMM..",
    "..MMMM..MMMM..",
    ".mmmmm..mmmmm.",
  ],
  thaw: [
    "....MMMM....",
    "..MMMMMMMM..",
    ".MMMSSMMMMM.",
    ".MEMMMMEMMM.",
    "MMMMMMMMMMMM",
    "MMMSSMMMMMMM",
    "MMMMMMMSSMMM",
    "MMMMMMMMMMMM",
    "MMMSSMMMMMMM",
    "MMMMMMMMMMMM",
    ".MMMMMMMMMM.",
    ".M.MM.MM.MM.",
    ".M..M..M..M.",
    "....M.....M.",
  ],
  serpent: [
    "..MMMM........",
    ".MMMMMM.......",
    "MEMMMMMM......",
    "MMMMMMMM......",
    ".AA.MMMM......",
    "....MMMM......",
    ".....MMMM.....",
    "......MMMM....",
    ".......MMMM...",
    "........MMMM..",
    "........MMMM..",
    ".......MMMM...",
    "......MMMM....",
    ".....MMMM.....",
    "....MMMMSSSS..",
    "SSSSSSSSSSSSSS",
  ],
  shell: [
    ".........AA..AA.....",
    "........MMMMMMMM....",
    ".......MMSSSSSSMM...",
    "......MMSMMMMMMSMM..",
    "......MSMSSSSSMSMM..",
    "......MSMSMMMSMSMM..",
    "......MSMSSMSSMSMM..",
    "......MSMMMMMSMSMM..",
    "......MMSSSSSSSMM...",
    "..ss...MMMMMMMMM....",
    ".sEssssssssssssssss.",
    "ssssssssssssssssssss",
    ".ssssssssssssssssss.",
  ],
  crawler: [
    "..A..A..............",
    "...AA.MMMMMMMMMM....",
    "..EMMMMMMMMMMMMMMM..",
    ".MMMMSMMMMSMMMMSMMM.",
    ".MMMMSMMMMSMMMMSMMM.",
    "..MMMMMMMMMMMMMMMM..",
    "..m.m.m.m.m.m.m.m...",
    ".m.m.m.m.m.m.m.m....",
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>;

type Family = keyof typeof GRIDS;
/** What a figure's defeat is: a stone thing goes back to stone, everything else fades out of its defeat pose. */
type Kin = "person" | "beast" | "stone";
/** A figure's inks by part, and its tool (a person's). */
type FigureLook = { readonly family: Family; readonly kin: Kin; readonly inks: Partial<Readonly<Record<Part, string>>>; readonly tool?: "pick" | "maul" | "trowel" };

const PERSON = (main: string, second: string, hair: string, face: string, accent: string, tool?: FigureLook["tool"]): FigureLook => ({ family: "person", kin: "person", inks: { M: main, S: second, H: hair, F: face, A: accent, B: INK.hair }, ...(tool === undefined ? {} : { tool }) });

const WREN = PERSON(INK.coat, INK.trouser, INK.hair, INK.skin, INK.scarf, "pick");

/**
 * Each foe of the pack by its content id: its family, its kin and its inks (packet section 5 for those the style built;
 * the story's words for the rest). The cast takes inks its ground does not.
 */
const FOE_LOOK: Readonly<Record<string, FigureLook>> = {
  // The Long Meadow
  delve_wolf: { family: "beast", kin: "beast", inks: { M: INK.fur, S: INK.mane, E: INK.eye, A: INK.paper } },
  delve_stone: { family: "stone", kin: "stone", inks: { M: INK.slate, S: INK.slateDeep, A: INK.moss, E: INK.lamp } },
  // A blind digger: pale, its eyes shut.
  delve_noonman: { ...PERSON(INK.furPale, INK.folkDeep, INK.mane, INK.mask, INK.wood, "pick"), inks: { M: INK.furPale, S: INK.folkDeep, H: INK.mane, F: INK.mask, A: INK.wood, B: INK.hair, E: INK.folkDeep } },
  delve_bear: { family: "bear", kin: "beast", inks: { M: INK.slateDeep, S: INK.slate, E: INK.eye } },
  delve_thaw: { family: "thaw", kin: "beast", inks: { M: INK.ice, S: INK.bluesilver, E: INK.key } },
  // "A crag with shoulders, which falls into blocks."
  delve_tor: { family: "stone", kin: "stone", inks: { M: INK.slateDeep, S: INK.slate, A: INK.moss, E: INK.litEye } },
  // The King's Stair
  delve_eel: { family: "serpent", kin: "beast", inks: { M: INK.lakeIron, S: INK.water, E: INK.eye, A: INK.paper } },
  delve_shell: { family: "shell", kin: "beast", inks: { M: INK.shell, S: INK.shellDeep, s: INK.water, A: INK.paperDim, E: INK.eye } },
  delve_crawler: { family: "crawler", kin: "beast", inks: { M: INK.shell, S: INK.shellDeep, E: INK.moss, A: INK.moss } },
  delve_watch: PERSON(INK.trouser, INK.slateDeep, INK.hair, INK.skin, INK.lamp, "maul"),
  delve_serpent: { family: "serpent", kin: "beast", inks: { M: INK.mantleDeep, S: INK.water, E: INK.litEye, A: INK.paper } },
  delve_maren: PERSON(INK.iron, INK.folkDeep, INK.greyHair, INK.skin, INK.apron, "maul"),
  // The Old Country: the King's folk and keepers wear his green.
  delve_household: PERSON(INK.folk, INK.folkDeep, INK.mantle, INK.mask, INK.mantle, "maul"),
  delve_tender: PERSON(INK.dress, INK.folkDeep, INK.mantle, INK.mask, INK.paperDim, "trowel"),
  delve_tender2: PERSON(INK.furDeep, INK.folkDeep, INK.mantle, INK.mask, INK.paperDim, "trowel"),
  delve_hungry: { family: "beast", kin: "beast", inks: { M: INK.furDeep, S: INK.mane, E: INK.lamp, A: INK.lamp } },
  delve_stowe: PERSON(INK.mantle, INK.mantleDeep, INK.crown, INK.slate, INK.beard),
};

/** A figure's look by its key: Wren's, a foe's by its content id, else a family and inks by the key's hash. */
function lookOf(key: string): FigureLook {
  if (key === "hero") return WREN;
  const id = key.startsWith("enemy/") ? key.slice("enemy/".length) : key;
  const own = FOE_LOOK[id];
  if (own !== undefined) return own;
  const families: readonly Family[] = ["beast", "person", "serpent", "crawler", "thaw"];
  const inks = [INK.fur, INK.lakeIron, INK.shell, INK.folk, INK.ice];
  const h = hashId(id);
  const family = families[h % families.length]!;
  return family === "person" ? PERSON(inks[(h >>> 4) % inks.length]!, INK.folkDeep, INK.hair, INK.mask, INK.mantle) : { family, kin: "beast", inks: { M: inks[(h >>> 4) % inks.length]!, S: INK.mane, E: INK.eye, A: INK.paperDim } };
}

/** A part's ink: its look's, else the family default; a lower-case part is its upper-case ink shaded. */
function partInk(l: FigureLook, p: Part): string {
  const own = l.inks[p];
  if (own !== undefined) return own;
  if (p === "m") return l.inks.M ?? INK.slate;
  if (p === "s") return l.inks.S ?? INK.slateDeep;
  if (p === "E") return INK.key;
  if (p === "T") return INK.stone;
  if (p === "W") return INK.wood;
  return l.inks.M ?? INK.slate;
}

/** A person's tool as cubes in the grid's two right columns (its hand is at row 15, column 11). */
function toolCells(tool: FigureLook["tool"]): readonly (readonly [number, number, Part])[] {
  switch (tool) {
    case "pick":
      return [[10, 9, "T"], [11, 9, "T"], [12, 9, "T"], [13, 10, "T"], [9, 10, "T"], [11, 10, "W"], [11, 11, "W"], [11, 12, "W"], [12, 13, "W"], [12, 14, "W"]];
    case "maul":
      return [[11, 9, "T"], [12, 9, "T"], [13, 9, "T"], [11, 10, "T"], [12, 10, "T"], [13, 10, "T"], [12, 11, "W"], [12, 12, "W"], [12, 13, "W"], [12, 14, "W"]];
    case "trowel":
      return [[12, 10, "T"], [13, 11, "T"], [12, 11, "T"], [12, 12, "W"], [12, 13, "W"], [12, 14, "W"]];
    default:
      return [];
  }
}

/** The cubes of a figure: column, row and part, the tool laid in its hand. */
function cellsOf(l: FigureLook): { readonly cols: number; readonly rows: number; readonly cells: readonly (readonly [number, number, Part])[] } {
  const grid: readonly string[] = GRIDS[l.family];
  const cells: [number, number, Part][] = [];
  grid.forEach((row, y) => [...row].forEach((c, x) => void (c !== "." && cells.push([x, y, c as Part]))));
  const taken = new Set(cells.map(([x, y]) => `${x},${y}`));
  for (const [x, y, p] of toolCells(l.tool)) if (!taken.has(`${x},${y}`)) cells.push([x, y, p]);
  return { cols: Math.max(...grid.map((r) => r.length)), rows: grid.length, cells };
}

/** The margin round a grid that the keyline takes. */
const PAD = 0.6;

/** The family a figure's stand-in is drawn from (`person`, `beast`, `bear`...), for the tests. */
export const standInFamily = (key: string): string => lookOf(key).family;

/** The drawing that stands in for a figure with no final: the same for its key every time, in every pose. */
function silhouette(key: string): Drawn {
  const l = lookOf(key);
  const { cols, rows, cells } = cellsOf(l);
  // the keyline: every cube a little larger in the keyline's ink, under the cubes, so it runs round the whole figure
  let body = cells.map(([x, y]) => rect(x - 0.24, y - 0.24, 1.48, 1.48, INK.key)).join("");
  for (const [x, y, p] of cells) {
    body += rect(x, y, 1.02, 1.02, partInk(l, p));
    if (p === "m" || p === "s") body += veil(x, y, 1.02, 1.02, INK.key, 0.22);
    else body += shadeOf(`${key}:${x}:${y}`, x, y, 1.02, 1.02, 0.1);
  }
  // A person is drawn facing right; Wren faces the foes, and every foe faces her (packet section 5).
  const faceLeft = l.family === "person" && key !== "hero";
  const inner = faceLeft ? `<g transform="translate(${cols} 0) scale(-1 1)">${body}</g>` : body;
  return (size) => svg(size, inner, `${-PAD} ${-PAD} ${n(cols + 2 * PAD)} ${n(rows + 2 * PAD)}`);
}

/**
 * A kept final's idle, width over height of its alpha box (the shell's: alpha over 16), measured on the art run's file
 * (2026-12-11: the style's six, and the Great Tor and the Thaw of round 9's built batch). A figure the built route adds
 * is measured the same way, and the look test fails until its line is here.
 */
// T7 r11 fixer (2026-12-11, looker-first-timer F1): Act 1's Risen Stone, Digger and Woken Bear, built from their models.
// G1 (2026-12-11): the cast of Acts 2 and 3 and the two people the cast stage built, measured the same way.
const FINAL_ASPECT: Readonly<Record<string, number>> = {
  player: 0.681, delve_wolf: 1.321, delve_crawler: 1.464, delve_household: 0.449, delve_stowe: 0.518, smith: 0.373, delve_tor: 0.783, delve_thaw: 1.253, delve_stone: 0.5, delve_noonman: 0.519, delve_bear: 1.132,
  delve_eel: 1.263, delve_shell: 1.139, delve_watch: 0.386, delve_serpent: 1.12, delve_maren: 0.721, delve_tender: 0.832, delve_tender2: 0.845, delve_hungry: 0.576, trader: 0.624, surveyor: 0.654,
};

/** A stand-in's, width over height of its grid with the keyline's margin. */
const familyAspect = (f: Family): number => {
  const g: readonly string[] = GRIDS[f];
  return (Math.max(...g.map((r) => r.length)) + 2 * PAD) / (g.length + 2 * PAD);
};

/**
 * How wide a figure's idle stands for its height, so the fight sizes a foe to the room it has (T7 integrator,
 * 2026-12-09: two wolves given a person's height stood twice as wide as their places and read as one beast). A kept
 * final's is its idle's; a stand-in's is its grid's; a final with no measure yet takes its stand-in's until one is added.
 */
export function figureAspect(key: string): number {
  const fin = finalOf(key);
  if (fin !== null && FINALS[`char.${fin}.idle`] !== undefined && FINAL_ASPECT[fin] !== undefined) return FINAL_ASPECT[fin];
  return familyAspect(lookOf(key).family);
}

/** The kept finals' measured aspects, for the test that every kept figure has one. */
export const FINAL_ASPECTS = FINAL_ASPECT;

// ---- places, the run, panels, relics and cards with no final: blocks of their inks ---------------------------------

/** Rows of blocks across a width, each block its own shade (no keyline: a ground's blocks carry none). */
function blockRows(w: number, y0: number, y1: number, s: number, inkAt: (row: number) => string, seed: string, offset = true): string {
  let out = "";
  for (let r = 0, y = y0; y < y1; r++, y += s) {
    const off = offset && r % 2 === 1 ? -s / 2 : 0;
    const ink = inkAt(r);
    for (let c = 0, x = off; x < w; c++, x += s) out += rect(x, y, s + 0.5, Math.min(s, y1 - y) + 0.5, ink) + shadeOf(`${seed}:${r}:${c}`, x, y, s, Math.min(s, y1 - y));
  }
  return out;
}

/** The sky as flat bands from overhead to the horizon, the far band lightest. */
function sky(w: number, h: number, top: string, low: string): string {
  return rect(0, 0, w, h, top) + veil(0, h * 0.45, w, h * 0.55, low, 0.35) + veil(0, h * 0.75, w, h * 0.25, low, 0.45);
}

/**
 * A place's plate drawn in code for a stage of a size, while its final is missing: its air, a far shape of blocks, the
 * floor's top at the stage's foot, where the feet stand.
 */
function plateStandIn(place: Place): Drawn {
  return (size) => {
    const { w, h } = size;
    const g = GROUND[place];
    const s = h / 7.5;
    const yF = h - 8;
    let body = sky(w, yF, g.sky, g.skyLow);
    // the far shape: a stepped ridge of blocks across the back
    for (let c = 0, x = 0; x < w; c++, x += s) {
      const tall = 1 + (hashId(`${place}:far:${c}`) % 3);
      body += rect(x, yF - tall * s * 0.8, s + 0.5, tall * s * 0.8, g.far) + shadeOf(`${place}:far:${c}`, x, yF - tall * s * 0.8, s, tall * s * 0.8, 0.12);
    }
    if (place === "fell") body += `<circle cx="${n(w * 0.3)}" cy="${n(yF * 0.25)}" r="${n(s * 0.45)}" fill="${INK.rime}"/>`;
    body += rect(0, yF - s * 0.25, w, s * 0.25 + 8, g.top);
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** The run's layer while its final is missing (packet section 4, `bg.run.section`): the meadow on top, the strata under it. */
const runStandIn: Drawn = (size) => {
  const { w, h } = size;
  const s = h / 9;
  let body = sky(w, s * 2, RUN.sky, RUN.skyLow) + blockRows(w, s * 2, s * 3, s, () => RUN.turf, "run:turf", false);
  const bands = [RUN.open[0], RUN.open[0], RUN.open[1], RUN.open[1], RUN.open[2], RUN.open[2]];
  body += blockRows(w, s * 3, h, s, (r) => bands[Math.min(r, bands.length - 1)]!, "run:rock");
  return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
};

/**
 * A story panel while its final is missing: a scene of the meadow's blocks under the hour the panel names (morning,
 * dusk, night), with the hill's door and the lampstone on its post; at night the crag stands out of its hole.
 */
function panelStandIn(key: string): Drawn {
  const id = key.slice(key.indexOf("/") + 1);
  const night = id.includes("night");
  const dusk = id.includes("dusk");
  return (size) => {
    const { w, h } = size;
    const s = h / 8;
    const yG = h - s * 2.5;
    let body = night ? sky(w, yG, GROUND.fell.sky, GROUND.fell.skyLow) : dusk ? sky(w, yG, INK.furDeep, INK.gemLight) : sky(w, yG, RUN.sky, RUN.skyLow);
    if (night) body += `<circle cx="${n(w * 0.22)}" cy="${n(s * 1.4)}" r="${n(s * 0.55)}" fill="${INK.rime}"/>`;
    // the hill with its door, and the turf, the soil and the stone under it
    const hx = w * 0.56;
    body += `<g transform="translate(${n(hx)} ${n(yG - s * 3)})">${blockRows(s * 5, 0, s * 3, s, () => INK.turf, `${id}:hill`, false)}</g>`;
    body += rect(hx + s * 2, yG - s * 1.6, s, s * 1.6, INK.hair);
    body += blockRows(w, yG, yG + s, s, () => INK.turf, `${id}:turf`, false) + blockRows(w, yG + s, h, s, (r) => (r < 1 ? GROUND.fell.strata[0]![0] : RUN.open[1]), `${id}:soil`);
    body += rect(w * 0.18, yG - s * 1.5, s * 0.3, s * 1.5, INK.slateDeep) + rect(w * 0.18 - s * 0.2, yG - s * 2.1, s * 0.7, s * 0.6, INK.lamp);
    if (night) body += `<g transform="translate(${n(hx + s * 0.6)} ${n(yG - s * 5.2)}) scale(${n(s * 0.32)})">${silhouetteBody("enemy/delve_tor")}</g>`;
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "xMidYMid slice");
  };
}

/** A figure's cubes alone (no box), for a panel that sets one in its scene. */
function silhouetteBody(key: string): string {
  const l = lookOf(key);
  const { cells } = cellsOf(l);
  return cells.map(([x, y]) => rect(x - 0.24, y - 0.24, 1.48, 1.48, INK.key)).join("") + cells.map(([x, y, p]) => rect(x, y, 1.02, 1.02, partInk(l, p))).join("");
}

/**
 * The house by day while its final is missing (packet section 4, `bg.home.day`): the sky, a green hill of blocks, the
 * house's front of cut blue-grey stone under its flat roof, its door shut and its windows lit, the lampstone on its post
 * by the door, and turf to the foot.
 */
const houseStandIn: Drawn = (size) => {
  const { w, h } = size;
  const s = h / 7.5;
  const yF = h - s * 0.9;
  const cx = w * 0.42;
  let body = sky(w, yF, RUN.sky, RUN.skyLow);
  // the hill: four courses of turf, each wider than the one over it, standing out past the house on both sides
  for (let r = 0; r < 4; r++) {
    const across = 3 + 4 * r;
    for (let c = 0; c < across; c++) body += cube(cx + (c - across / 2) * s, yF - (4.6 - r) * s, s, s, (r + c) % 3 === 0 ? RUN.turfDeep : INK.turf, { seed: `house:hill:${r}:${c}` });
  }
  const hx = cx - 3 * s;
  const hy = yF - 2.4 * s;
  body += cube(hx, hy, 6 * s, 2.4 * s, INK.stone, { key: true, seed: "house:front" }) + cube(hx - 0.3 * s, hy - 0.5 * s, 6.6 * s, 0.5 * s, INK.slateDeep, { key: true });
  body += rect(cx - 0.45 * s, yF - 1.6 * s, 0.9 * s, 1.6 * s, INK.dress) + rect(hx + 0.8 * s, hy + 0.7 * s, 0.7 * s, 0.7 * s, INK.lamp) + rect(hx + 4.5 * s, hy + 0.7 * s, 0.7 * s, 0.7 * s, INK.lamp);
  body += cube(hx + 6.5 * s, yF - 1.4 * s, 0.25 * s, 1.4 * s, INK.slateDeep, { key: true }) + cube(hx + 6.35 * s, yF - 1.9 * s, 0.55 * s, 0.5 * s, INK.lamp, { key: true });
  body += blockRows(w, yF, h, s / 2, (r) => (r === 0 ? INK.turf : RUN.turfDeep), "house:turf");
  return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
};

// ---- a keepsake with no final: an object of cubes, its own for its id (G2, 2026-12-12) ----------------------------

/**
 * The objects a keepsake's stand-in is drawn as, each in a 100 by 100 box with the keyline round it and no ground, as
 * the built relics stand (`relic.keystone`, `relic.horn`). A keepsake is drawn as the object its id names (a keeper's
 * thing of the kit, or the road or the noise a keepsake lifts: mechanic synthesis 7.1), else as one picked by its id,
 * so five keepsakes on the run bar are five things and never one keystone five times.
 */
const KEEPSAKE: { readonly [K in "keystone" | "horn" | "bucket" | "sack" | "shield" | "cairn" | "line" | "wall" | "band" | "hone" | "fleece" | "bell" | "rod" | "lantern"]: (seed: string) => string } = {
  // a block cut to fit a door, stepped narrower down, a vein of gold up its face
  keystone: (seed) => [[14, 12, 72, 20], [20, 32, 60, 20], [26, 52, 48, 20], [32, 72, 36, 18]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.bluesilver, { key: true, seed: `${seed}:${i}` })).join("") + rect(44, 26, 8, 22, INK.gold) + rect(40, 46, 8, 24, INK.gold),
  // a horn of pale bone widening to its bell, bound in the King's green
  horn: (seed) => [[6, 62, 14, 14], [20, 56, 16, 20], [36, 48, 18, 26], [54, 36, 20, 36], [74, 22, 20, 54]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.beard, { key: true, seed: `${seed}:${i}` })).join("") + rect(38, 48, 5, 26, INK.mantle) + rect(62, 36, 5, 36, INK.mantle) + rect(80, 34, 8, 30, INK.paperDim),
  // an iron bucket with glowing mortar to its brim, and its handle
  bucket: (seed) => `<path d="M24 34C24 6 76 6 76 34" fill="none" stroke="${INK.key}" stroke-width="6"/><path d="M24 34C24 6 76 6 76 34" fill="none" stroke="${INK.iron}" stroke-width="3"/>` + cube(20, 30, 60, 12, INK.iron, { key: true, seed }) + rect(24, 30, 52, 6, INK.moss) + cube(24, 42, 52, 48, INK.iron, { key: true, seed: `${seed}:body` }) + rect(24, 58, 52, 5, INK.slate),
  // a cloth sack tied at its neck, the lights it stole glowing through
  sack: (seed) => cube(38, 10, 24, 10, INK.folk, { key: true }) + cube(30, 20, 40, 8, INK.wood, { key: true }) + cube(18, 28, 64, 62, INK.folk, { key: true, seed }) + rect(28, 40, 10, 10, INK.lamp) + rect(56, 50, 12, 12, INK.moss) + rect(36, 66, 10, 10, INK.lamp) + rect(62, 74, 8, 8, INK.lamp),
  // a slab of dark stone as tall as a door, rimmed in iron
  shield: (seed) => cube(24, 6, 52, 88, INK.iron, { key: true }) + cube(31, 13, 38, 74, INK.slateDeep, { seed }) + rect(46, 13, 8, 74, INK.slate),
  // stones stacked smaller up, a cube of lampstone on top
  cairn: (seed) => [[14, 72, 72, 20], [24, 50, 52, 20], [34, 30, 32, 18]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, i % 2 === 0 ? INK.slate : INK.slateDeep, { key: true, seed: `${seed}:${i}` })).join("") + cube(43, 14, 14, 14, INK.lamp, { key: true }),
  // a waller's line: a stake with its cord wound on it, the cord run out to a stone plumb bob
  line: (seed) =>
    `<path d="M32 30H76V56" fill="none" stroke="${INK.key}" stroke-width="6"/><path d="M32 30H76V56" fill="none" stroke="${INK.scarf}" stroke-width="3"/>` +
    cube(18, 8, 14, 84, INK.wood, { key: true, seed }) + [26, 38, 50].map((y) => rect(16, y, 18, 5, INK.scarf)).join("") + cube(68, 56, 16, 20, INK.slate, { key: true }) + cube(72, 76, 8, 8, INK.slate, { key: true }),
  // a drystone wall's stones laid in a bond
  wall: (seed) => [[6, 64, 28, 26], [36, 64, 28, 26], [66, 64, 28, 26], [20, 36, 28, 26], [50, 36, 28, 26], [35, 8, 28, 26]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, i % 2 === 0 ? INK.stone : INK.slate, { key: true, seed: `${seed}:${i}` })).join(""),
  // a band of bluesilver, square cut, lit along its top
  band: (seed) => [[14, 14, 72, 18], [14, 68, 72, 18], [14, 32, 18, 36], [68, 32, 18, 36]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.bluesilver, { key: true, seed: `${seed}:${i}` })).join("") + rect(22, 18, 34, 4, INK.paper),
  // a hone of stone with a bluesilver edge laid across it, its edge bright
  hone: (seed) => cube(10, 62, 80, 24, INK.stone, { key: true, seed }) + `<path d="M18 52L78 10L90 14L34 62Z" fill="${INK.bluesilver}" stroke="${INK.key}" stroke-width="3" stroke-linejoin="miter"/>` + rect(42, 30, 34, 3, INK.paper) + cube(8, 50, 16, 16, INK.wood, { key: true }),
  // a roll of pale fleece, its wool heaped on top, tied round its middle
  fleece: (seed) => [[18, 22, 20, 14], [40, 16, 20, 16], [62, 22, 20, 14]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.furPale, { key: true, seed: `${seed}:${i}` })).join("") + cube(12, 32, 76, 54, INK.furPale, { key: true, seed }) + rect(12, 46, 8, 26, INK.paper) + rect(46, 32, 8, 54, INK.wood),
  // a bell of iron bound in a rose cloth that keeps its ring in
  bell: (seed) => [[42, 8, 16, 10], [32, 18, 36, 22], [24, 40, 52, 26], [16, 66, 68, 12]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.iron, { key: true, seed: `${seed}:${i}` })).join("") + rect(24, 48, 52, 10, INK.scarf) + cube(44, 78, 12, 12, INK.lamp, { key: true }),
  // a forked rod of hazel, a bud of green at one tip
  rod: (seed) => [[44, 50, 12, 44], [32, 36, 12, 16], [20, 22, 12, 16], [10, 8, 12, 16], [56, 36, 12, 16], [68, 22, 12, 16], [78, 8, 12, 16]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.wood, { key: true, seed: `${seed}:${i}` })).join("") + rect(12, 4, 8, 6, INK.turfLit),
  // a lampstone lantern in a frame of dark stone, its heart of moss
  lantern: (seed) => cube(42, 4, 16, 12, INK.slateDeep, { key: true }) + cube(24, 16, 52, 10, INK.slateDeep, { key: true }) + cube(28, 26, 44, 48, INK.lamp, { key: true, seed }) + rect(42, 40, 16, 18, INK.moss) + cube(24, 74, 52, 12, INK.slateDeep, { key: true }),
};

type KeepsakeLook = keyof typeof KEEPSAKE;

/** The words of a keepsake's id that name its object, first match first. */
const KEEPSAKE_WORDS: readonly (readonly [RegExp, KeepsakeLook])[] = [
  [/keystone/, "keystone"],
  [/horn|song/, "horn"],
  [/bucket|dew|mortar/, "bucket"],
  [/sack|colour|thief/, "sack"],
  [/shield|warmth/, "shield"],
  [/waymark|cairn/, "cairn"],
  [/line|plumb|reel/, "line"],
  [/wall|fold|mason|drystone/, "wall"],
  [/band/, "band"],
  [/edge|hone|whet|smith|temper/, "hone"],
  [/fleece|wrap|wool/, "fleece"],
  [/spike|ring|bell|hush|quiet|muffle/, "bell"],
  [/rod|hazel|fork/, "rod"],
  [/rim|lamp|lantern|sight|wake/, "lantern"],
];

/** The object a keepsake's stand-in is drawn as, by its art key (`relic/<id>`): named by its id, else picked by it. */
export function keepsakeLook(key: string): KeepsakeLook {
  const id = key.slice(key.indexOf("/") + 1);
  const named = KEEPSAKE_WORDS.find(([words]) => words.test(id));
  if (named !== undefined) return named[1];
  const all = Object.keys(KEEPSAKE) as KeepsakeLook[];
  return all[hashId(id) % all.length]!;
}

/** A keepsake while its final is missing: its object of cubes, shaded by its id. */
function relicStandIn(key: string): Drawn {
  const body = KEEPSAKE[keepsakeLook(key)](key);
  return (size) => svg(size, body, "0 0 100 100", "xMidYMid meet");
}

/** A card's picture while its final is missing: a block of a metal on the meadow's turf, in a slab of the night's sky. */
function cardStandIn(key: string): Drawn {
  const metals = Object.values(METAL);
  const metal = metals[hashId(key) % metals.length]!;
  return (size) => {
    const { w, h } = size;
    const s = Math.min(w, h) * 0.5;
    const body = rect(0, 0, w, h, GROUND.fell.sky) + rect(0, h * 0.72, w, h * 0.28, INK.turf) + cube((w - s) / 2, h * 0.72 - s, s, s, metal, { key: true, seed: key });
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const missing: Drawn = (size) => svg(size, rect(1, 1, size.w - 2, size.h - 2, INK.panelHi, ` stroke="${INK.key}" stroke-width="2"`) + `<path d="M0 0L${n(size.w)} ${n(size.h)}" stroke="${INK.key}" stroke-width="1"/>`);

/** The place whose plate a key draws, if it is one. */
const placeOfKey = (key: string): Place | null => (Object.keys(PLATE) as Place[]).find((p) => PLATE[p] === finalOfKey(key)) ?? null;

/**
 * The ground's cut face under the stage, drawn in code (packet sections 3 and 4; `compose/screens.py` `cut_face`): the
 * lip of the floor's front, then rows of blocks of `block` px in the place's strata, each block its own shade, the last
 * stratum running to the foot. It is the page behind the plates, the course and the hand; no two places share the ink
 * under the hand.
 */
/**
 * A plate's size in its own pixels and one world block in them (packet section 3; `compose/world.py` BLOCK 6 voxels at
 * FIGHT_PX 12.5): the cut face's blocks are the plate's blocks at the scale the stage covers it.
 */
export const PLATE_PX = { w: 1672, h: 941, block: 75 } as const;

/** The cut face's block on a stage of a size, the plate covering it as the shell draws a picture (`coverRect`). */
export const cutFaceBlock = (stage: { readonly w: number; readonly h: number }): number => Math.max(8, Math.round(PLATE_PX.block * Math.max(stage.w / PLATE_PX.w, stage.h / PLATE_PX.h)));

export function cutFace(place: Place, block: number): Drawn {
  return (size) => {
    const { w, h } = size;
    const g = GROUND[place];
    const s = Math.max(8, block);
    const lip = Math.max(3, s * 0.3);
    const inkAt = (row: number): string => {
      let at = row;
      for (const [ink, rows] of g.strata) {
        if (at < rows) return ink;
        at -= rows;
      }
      return g.under;
    };
    const body = rect(0, 0, w, lip, g.lip) + blockRows(w, lip, h, s, inkAt, `cut:${place}`);
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

// ---- a scene with no final: its place, and who its lines name, from the cast's own finals (G2 r1 p1) ---------------

/**
 * The finals a scene's stand-in is made of, each inlined as data: a stand-in is an SVG drawn as an image, which loads
 * nothing of its own. The places' plates and the house, and the idle of each figure a scene sets in its place.
 */
const INLINE: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(
      [
        "../../../../art-runs/yard-delve/final/voxel/char.{player,surveyor,smith,trader,delve_stone,delve_tor,delve_maren,delve_stowe,delve_household}.idle.webp",
        "../../../../art-runs/yard-delve/final/voxel/bg.{meadow.night,caves.stair,oldcountry.hall,home.day}.webp",
      ],
      { eager: true, query: "?inline", import: "default" },
    ),
  ).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** A scene's place (its backdrop's final) and who stands in it, the player's side first, then what they face. */
export type SceneCast = { readonly ground: string; readonly place: Place | null; readonly friends: readonly string[]; readonly foes: readonly string[]; readonly thing?: "lamp" | "door" };

/**
 * Each scene of the story with no final of its own (`scene/<id>`, content/map.ts and acts.ts), by its picture's id: the
 * place it happens in and the people and things its lines name (bible/story.ts), each drawn from the cast stage's own
 * figure (G1). Regression (G2 r1 p1, looker-first-timer F3): every scene drew one empty meadow by day with a lamp post,
 * and the old man the lines named, the rocks round him, Marl speaking and Wren were in none of them.
 */
export const SCENE_CAST: Readonly<Record<string, SceneCast>> = {
  // An old tunnel: an old man with a lamp, and the rocks have him cornered; then Marl speaks.
  "a1.mid": { ground: "bg.meadow.night", place: "fell", friends: ["player", "surveyor"], foes: ["delve_stone", "delve_stone"] },
  // The bottom of the hole: rocks in a ring round something much bigger.
  "a1.late": { ground: "bg.meadow.night", place: "fell", friends: ["player"], foes: ["delve_stone", "delve_tor", "delve_stone"] },
  // After the fight in the old tunnel: the rocks are down, and Marl speaks (G2 r2, looker-rules 4: the scene after the
  // fight drew the before scene's picture, the rocks still cornering him; drawn once content/map.ts gives it this id,
  // ask G2-after-scene).
  "a1.mid.after": { ground: "bg.meadow.night", place: "fell", friends: ["player", "surveyor"], foes: [] },
  // The caves, and the stair: Marl says what is coming up.
  "a2.open": { ground: "bg.caves.stair", place: "salt", friends: ["player", "surveyor"], foes: [] },
  // Far down the stair, the Mason sets one stone on another.
  "a2.call": { ground: "bg.caves.stair", place: "salt", friends: ["player", "surveyor"], foes: ["delve_maren"] },
  // Marl's lamp on the stair, and Marl gone; the door in the floor at the stair's foot.
  "a2.mid": { ground: "bg.caves.stair", place: "salt", friends: ["player"], foes: [], thing: "lamp" },
  // After it: Marl's chalk on the step, and Wren alone on the stair.
  "a2.mid.after": { ground: "bg.caves.stair", place: "salt", friends: ["player"], foes: [] },
  "a2.late": { ground: "bg.caves.stair", place: "salt", friends: ["player"], foes: [], thing: "door" },
  // No roof: Keld held the cellar.
  "a3.open": { ground: "bg.home.day", place: null, friends: ["player", "smith"], foes: [] },
  // The King in his hall with his keepers round him.
  "a3.call": { ground: "bg.oldcountry.hall", place: "hall", friends: ["player", "surveyor"], foes: ["delve_household", "delve_stowe", "delve_household"] },
  // Marl finds the keystone, and the King's folk come for it.
  "a3.mid": { ground: "bg.oldcountry.hall", place: "hall", friends: ["player", "surveyor"], foes: ["delve_household", "delve_household"] },
  // After it: the folk are beaten, and Wren carries the keystone on.
  "a3.mid.after": { ground: "bg.oldcountry.hall", place: "hall", friends: ["player", "surveyor"], foes: [] },
  // His folk in rows before his hall, and the King behind them.
  "a3.late": { ground: "bg.oldcountry.hall", place: "hall", friends: ["player"], foes: ["delve_household", "delve_stowe", "delve_household"] },
};

/** How tall a figure stands in a scene, as a share of the picture's height: a person, and the big ones. */
const SCENE_TALL: Readonly<Record<string, number>> = { surveyor: 0.44, smith: 0.46, trader: 0.46, delve_tor: 0.66, delve_stowe: 0.62, delve_maren: 0.6, delve_stone: 0.4 };

/** A figure set in a scene: its idle final where the cast stage built it, else its stand-in's cubes. */
function sceneFigure(id: string, x: number, foot: number, h: number, flip: boolean): string {
  const url = INLINE[`char.${id}.idle`];
  const aspect = FINAL_ASPECT[id] ?? familyAspect(lookOf(id === "player" ? "hero" : `enemy/${id}`).family);
  const w = h * aspect;
  const at = `x="${n(x - w / 2)}" y="${n(foot - h)}" width="${n(w)}" height="${n(h)}"`;
  const turn = flip ? ` transform="translate(${n(2 * x)} 0) scale(-1 1)"` : "";
  if (url !== undefined) return `<g data-figure="${id}"${turn}><image href="${url}" ${at} preserveAspectRatio="xMidYMax meet"/></g>`;
  const key = id === "player" ? "hero" : `enemy/${id}`;
  const { cols, rows } = cellsOf(lookOf(key));
  const k = h / (rows + 2 * PAD);
  return `<g data-figure="${id}"${turn}><g transform="translate(${n(x - ((cols + 2 * PAD) * k) / 2 + PAD * k)} ${n(foot - h + PAD * k)}) scale(${n(k)})">${silhouetteBody(key)}</g></g>`;
}

/**
 * A scene with no final, made of the cast's finals: its place's plate behind, the player's side standing at the left
 * facing right, what they face at the right facing left, their feet near one line.
 */
function sceneStandIn(cast: SceneCast): Drawn {
  return (size) => {
    const { w, h } = size;
    const ground = INLINE[cast.ground];
    let body = ground !== undefined ? `<image href="${ground}" x="0" y="0" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMidYMid slice"/>` : cast.place !== null ? "" : rect(0, 0, w, h, RUN.sky);
    if (ground === undefined && cast.place !== null) body += `<image href="data:image/svg+xml;utf8,${encodeURIComponent(plateStandIn(cast.place)(size))}" x="0" y="0" width="${n(w)}" height="${n(h)}"/>`;
    const foot = h * 0.94;
    const person = h * 0.52;
    const tall = (id: string): number => h * (SCENE_TALL[id] ?? person / h);
    const step = w * 0.13;
    // The stage draws every figure as built: Wren facing right, a foe facing left; the people the cast stage built face
    // left too, so on Wren's side they are turned to face what she faces.
    cast.friends.forEach((id, i) => (body += sceneFigure(id, w * 0.2 + i * step, foot - i * h * 0.02, tall(id), id !== "player")));
    cast.foes.forEach((id, i) => (body += sceneFigure(id, w * 0.8 - (cast.foes.length - 1 - i) * step, foot - i * h * 0.02, tall(id), false)));
    // A thing the lines name where no one stands: Marl's lamp left lit on the stair, the door set flat in the floor.
    const s = h / 10;
    if (cast.thing === "lamp") body += `<g data-thing="lamp">${cube(w * 0.68, foot - s * 1.4, s * 0.9, s * 0.9, INK.lamp, { key: true })}${rect(w * 0.68 + s * 0.3, foot - s * 0.5, s * 0.3, s * 0.5, INK.slateDeep)}</g>`;
    if (cast.thing === "door") body += `<g data-thing="door">${cube(w * 0.6, foot - s * 0.7, s * 3.2, s * 0.7, INK.hair, { key: true })}${rect(w * 0.6 + s * 1.45, foot - s * 0.55, s * 0.3, s * 0.3, INK.lamp)}</g>`;
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "xMidYMid slice");
  };
}

// ---- the tables -----------------------------------------------------------------------------------------------------

export const art: ArtTable = {
  picture: (key) => FINALS[finalOfKey(key)] ?? null,
  figure: figureUrl,
  hero: HERO_ART,
  standIn: (key) => {
    if (key === "hero" || key.startsWith("enemy/")) return silhouette(key);
    const place = placeOfKey(key);
    if (place !== null) return plateStandIn(place);
    if (finalOfKey(key) === ALIAS[RUN_ART]) return runStandIn;
    if (finalOfKey(key) === ALIAS[HOUSE_ART]) return houseStandIn;
    // A row's scene and an act's opening (`scene/<id>`, content/map.ts and acts.ts) are panels too: the art run's (LN47).
    if (key.startsWith("scene/")) {
      const cast = SCENE_CAST[key.slice("scene/".length)];
      return cast === undefined ? panelStandIn(key) : sceneStandIn(cast);
    }
    if (key.startsWith("panel/")) return panelStandIn(key);
    if (key.startsWith("relic/")) return relicStandIn(key);
    if (key.startsWith("card/")) return cardStandIn(key);
    return missing;
  },
};

/**
 * A foe's picture as a page draws it beside its name (the lost ending's foe that took Wren): its idle final where the
 * cast stage built it, else its stand-in's silhouette.
 */
export const portraitArt = (enemy: string): string => (FINALS[`char.${enemy}.idle`] === undefined ? `enemy/${enemy}` : `char/${enemy}/idle`);

/** A figure's poses in the order the shell reads them, idle first (packet section 9). */
const POSES = ["idle", "attack", "contact", "hit", "recover", "defeat"] as const;

/** How each kin goes down once it is in its defeat pose: a stone thing back to stone, everything else fades. */
const DEFEAT: { readonly [K in Kin]: DefeatLook } = { stone: "stone", person: "fade", beast: "fade" };

export const stage: StageTable = {
  // Every pose the style built for the figure, idle first; a stand-in leans its one drawing as idle, attack and hit.
  poses: (key) => (figureUrl(key, "idle") === null ? ["idle", "attack", "hit"] : POSES.filter((p) => figureUrl(key, p) !== null)),
  // A struck figure flashes toward the skin's pale rime, never red (packet section 7).
  looks: (key) => ({ hit: "flash", defeat: DEFEAT[lookOf(key).kin] }),
  // The plate's art key, which the shell reads through the art table, its stand-in included (T7 r9 integrator,
  // 2026-12-11: the URL passed here was looked up again as a key, found nothing, and every fight stood on the missing
  // picture's box).
  backdrop: (key) => ({ picture: key }),
  pool: "rings",
};

export const look: Look = {
  block: courseBlock,
  built: (kind, place) => (size) => svg(size, builtBody(kind, place), "0 0 100 100"),
  rings: (heard, of, place) => (size) => {
    const R = Math.min(size.w, size.h) / 2 - 2;
    const cx = size.w / 2;
    const cy = size.h / 2;
    const width = Math.max(1.5, R * 0.1);
    let body = "";
    for (let i = Math.max(0, of); i >= 1; i--) {
      const r = (R * i) / of;
      const part = Math.max(0, Math.min(1, heard - (i - 1)));
      const ring = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none"`;
      if (part >= 1) body += `${ring} stroke="${INK.key}" stroke-width="${n(width + 2)}"/>${ring} stroke="${INK.rose}" stroke-width="${n(width)}" data-ring="heard"/>`;
      else {
        // a ring not yet heard is a faint dashed line in the place's ground; a part ring is its arc, from the top round
        body += `${ring} stroke="${place === "hall" ? INK.paperDim : INK.paper}" stroke-opacity="0.6" stroke-width="${n(Math.max(1, R * 0.04))}" stroke-dasharray="${n(Math.max(2, R * 0.12))} ${n(Math.max(2, R * 0.1))}"/>`;
        if (part > 0) {
          const a = part * 2 * Math.PI;
          const x1 = cx + r * Math.sin(a);
          const y1 = cy - r * Math.cos(a);
          const arc = `d="M${n(cx)} ${n(cy - r)}A${n(r)} ${n(r)} 0 ${part > 0.5 ? 1 : 0} 1 ${n(x1)} ${n(y1)}" fill="none" stroke-linecap="butt"`;
          body += `<path ${arc} stroke="${INK.key}" stroke-width="${n(width + 2)}"/><path ${arc} stroke="${INK.rose}" stroke-width="${n(width)}" data-ring="part"/>`;
        }
      }
    }
    return svg(size, body, `0 0 ${n(size.w)} ${n(size.h)}`, "none");
  },
  figureArt: (enemy) => `enemy/${enemy}`,
  backdrop: (place) => PLATE[place].replaceAll(".", "/"),
  cardArt: (card) => (FINALS[`card.${card}`] === undefined ? null : `card/${card}`),
};
