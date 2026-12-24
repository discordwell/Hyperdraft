// What stands for each section of the wiki (../skin-wiki.tsx; asked for 2026-12-24: "a thing of the game's own for each
// section on the index", so that somebody who cannot read knows which section it is). Out of the blocks everything here is
// made of, and with the tools, the foes and the keepsakes the game has.

import { INK as I } from "../skin.tsx";
import { standIn } from "./cast.ts";
import { keepsake } from "./keepsakes.ts";
import { tool } from "./tools.ts";
import { Model, Raster, cached } from "./voxels.ts";

type Add = Model["add"];

/** What `build` adds, leaning `degrees` to the left about (x, y). */
function lean(m: Model, x: number, y: number, z: number, degrees: number, build: () => void) {
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [x, y, z], axes: [[c, s, 0], [-s, c, 0], [0, 0, 1]] }, build);
}

/** Rows of cells on a face, `#` for each that is filled. */
function drawn(b: Add, ink: string, x: number, y: number, z: number, size: number, rows: readonly string[], light = 0) {
  rows.forEach((row, j) => { for (const { index, 0: run } of row.matchAll(/#+/g)) b(ink, x + index * size, y + (rows.length - 1 - j) * size, z, run.length * size, size, 1, "steel", light); });
}

const ASKS = ["#####", "#...#", "....#", "..###", "..#..", ".....", "..#.."];
const PICK = ["..####...", ".######..", "##...###.", "#.....###", "......#.#", ".....#..#", "....#....", "...#.....", "..#......"];
const WALL = ["..###..", "..###..", ".......", "###.###", "###.###"];
const LAMP = ["#..#..#", "..###..", ".#####.", "#.###.#", "..###..", "#..#..#"];

/** A card standing on its foot at (0, 0): its picture over its two lines. */
function card(b: Add, ground: string, ink: string, sign: readonly string[]) {
  b(I.slateDeep, -1, -1, 1, 20, 28, 1, "steel");
  b(I.paper, 0, 0, 0, 18, 26, 1, "steel");
  b(ground, 1, 11, -1, 16, 13, 1, "steel");
  drawn(b, ink, 9 - sign[0]!.length / 2, 17.5 - sign.length / 2, -2, 1, sign, 2);
  b(I.key, 3, 7, -1, 12, 2, 1, "steel");
  b(I.slate, 3, 3, -1, 9, 2, 1, "steel");
}

const THINGS: Readonly<Record<string, (m: Model, b: Add) => void>> = {
  // The last block of the course, its ore, and the pick in it: what a turn is for.
  how: (m, b) => {
    for (const [x, y, w, h] of [[0, 0, 14, 8], [14, 0, 14, 9], [0, 8, 9, 8], [9, 9, 19, 7]] as const) b(x % 2 ? I.slateLight : I.stone, x, y, 0, w, h, 14, "bed");
    for (const [x, y, w] of [[2, 11, 6], [6, 9, 6], [10, 7, 7], [15, 5, 6], [19, 3, 7], [18, 11, 5], [4, 3, 4]] as const) b(I.bluesilver, x, y, -1, w, 2, 1, "glass", 2);
    lean(m, 21, 32, 4, 142, () => m.sized(1.9, () => tool(m, "pick")));
  },
  cards: (m, b) => {
    lean(m, 2, 2, 5, 14, () => card(b, I.turf, I.slateLight, WALL));
    lean(m, 21, 9, 5, -14, () => card(b, I.pine, I.lamp, LAMP));
    m.joint(12, 6, -4, () => card(b, I.rootsMetal, I.rime, PICK));
  },
  foes: (m) => standIn(m, "enemy/delve_wolf", "attack"),
  // Three that hang from her pack, on a shelf of the house.
  relics: (_, b) => {
    b(I.wood, 0, 0, 0, 64, 4, 12, "grain");
    b(I.oak, 0, 3, -1, 64, 1, 13, "grain");
    for (const x of [6, 52]) b(I.bark, x, -6, 3, 4, 6, 6, "grain");
  },
  // The stone that stands where nobody knows what is coming, as on the map.
  events: (_, b) => {
    b(I.turf, -4, 0, -3, 36, 4, 18, "leaf");
    b(I.turfLit, -2, 4, -2, 9, 1, 5, "leaf"); b(I.turfLit, 22, 4, 1, 8, 1, 6, "leaf");
    for (const [y, w, h] of [[4, 24, 10], [14, 23, 11], [25, 21, 9], [34, 15, 3]] as const) b(y === 14 ? I.slateLight : I.stone, 14 - w / 2, y, 1, w, h, 9, "bed");
    drawn(b, I.key, 6.5, 9, 0, 3, ASKS, -2);
  },
  // Marl's slate with the signs of the cards on it: a hit, guard, light.
  words: (_, b) => {
    b(I.wood, -2, -2, 0, 58, 26, 4, "grain"); b(I.slateDeep, 0, 0, -1, 54, 22, 2, "bed");
    b(I.oak, 4, -8, 2, 4, 7, 4, "grain"); b(I.oak, 46, -8, 2, 4, 7, 4, "grain");
    drawn(b, I.hit, 3, 4, -2, 1.6, PICK, 1);
    drawn(b, I.guard, 22, 4, -2, 1.6, ["#######", "#######", "#######", "#######", ".#####.", ".#####.", "..###..", "...#..."], 1);
    drawn(b, I.lamp, 38, 5, -2, 2, LAMP, 2);
  },
  // Her lamp, lit.
  hints: (m, b) => {
    b(I.slateDeep, 0, 0, 0, 20, 3, 14, "steel"); b(I.brass, 2, 3, 1, 16, 2, 12, "steel");
    b(I.amber, 3, 5, 2, 14, 17, 10, "glass"); b(I.lamp, 5, 7, 1, 10, 13, 1, "glass"); b(I.flame, 8, 8, 0, 4, 8, 1, "glass", 2); b(I.moon, 9, 9, -1, 2, 4, 1, "glass", 3);
    for (const x of [1, 17]) for (const z of [1, 11]) b(I.brass, x, 5, z, 2, 17, 2, "steel");
    b(I.brass, 1, 22, 1, 18, 3, 12, "steel"); b(I.brass, 5, 25, 3, 10, 3, 8, "steel");
    for (const x of [5, 13]) b(I.iron, x, 28, 6, 2, 6, 2, "steel"); b(I.iron, 5, 33, 6, 10, 2, 2, "steel");
    for (const [x, y, d] of [[-10, 11, 90], [-8, 25, 50], [32, 17, 90], [30, 31, -50]] as const) lean(m, x, y, 4, d, () => b(I.flame, -1, -3.5, 0, 2.6, 7, 2, "glass", 1));
  },
  // The hill from the grass down, on Marl's paper: its rooms, the way through them and the King's gold at the foot.
  plan: (_, b) => {
    b(I.beard, 0, 0, 0, 46, 46, 1, "weave");
    for (const y of [-4, 45]) { b(I.ash, -1, y, -2, 48, 5, 4, "weave"); for (const x of [-4, 46]) b(I.wood, x, y, -1, 4, 5, 3, "grain"); }
    for (const [x, y, w, h] of [[3, 37, 40, 3], [8, 40, 28, 2], [13, 42, 16, 2]] as const) b(I.turf, x, y, -1, w, h, 1, "leaf");
    for (const [x, y] of [[22, 34], [22, 31], [17, 26], [14, 23], [13, 14], [17, 11]] as const) b(I.scarf, x, y, -1, 2, 2, 1, "steel");
    for (const [x, y, ink] of [[19, 25, I.slateDeep], [6, 16, I.slateDeep], [31, 16, I.slate]] as const) b(ink, x, y, -2, 9, 7, 1, "steel");
    drawn(b, I.workDeep, 15, 3, -1, 2, ["#.#.#.#", "#######", "#######"]); drawn(b, I.gold, 15.6, 3.6, -2, 2, ["#.#.#.#", "#######", "#######"], 1);
  },
};

/** Where a thing is drawn under `SMALL` px, a group shows its front one alone (as asked, 2026-12-24): the slate the pick, the shelf the bell. */
export const SMALL = 40;
const SMALLER: Readonly<Record<string, (b: Add) => void>> = {
  words: (b) => {
    b(I.wood, -2, -2, 0, 28, 26, 4, "grain"); b(I.slateDeep, 0, 0, -1, 24, 22, 2, "bed");
    b(I.oak, 3, -8, 2, 4, 7, 4, "grain"); b(I.oak, 17, -8, 2, 4, 7, 4, "grain");
    drawn(b, I.hit, 3, 2, -2, 2, PICK, 1);
  },
};

/** What stands on the shelf of the keepsakes, and where: its left end and its foot. */
const SHELVED = [["ropebell", 3, 15], ["glowglass", 27, 11], ["coin", 46, 6]] as const;

const made = cached(16, (key: string): Raster | null => {
  const [section, small] = key.split(" ") as [string, string?], build = THINGS[section];
  if (build === undefined) return null;
  if (small !== undefined && section === "relics") return keepsake(SHELVED[0][0]);
  const m = new Model(), front = small === undefined ? undefined : SMALLER[section];
  if (front === undefined) build(m, m.add.bind(m));
  else front(m.add.bind(m));
  const r = m.project();
  if (section !== "relics") return r;
  const all = new Raster(r.w, r.h + 26);
  const stamp = (pic: Raster, x: number, y: number) => pic.pixels.forEach((ink, i) => { if (ink) all.fill(x + i % pic.w, y + pic.h - 1 - Math.floor(i / pic.w), 1, 1, ink); });
  stamp(r, 0, 0);
  for (const [id, x, y] of SHELVED) { const pic = keepsake(id); if (pic !== null) stamp(pic, x, y); }
  return all;
});

/** The thing of a section, or the front one of a group (`small`); null for a section that has none. */
export const sectionThing = (section: string, small = false): Raster | null => made(small ? `${section} small` : section);

export const SECTION_THINGS = Object.keys(THINGS);
