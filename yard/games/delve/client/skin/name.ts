// The game's name as a thing that stands in the cellar (2026-12-23): letters built of the yellow blocks WORK is built of,
// on a ledge of the cellar's own stone, with a lantern after the "!" that lights them from its side.

import { INK as I } from "../skin.tsx";
import { lampPost } from "./land.ts";
import { thingsOf } from "./lives.ts";
import { Raster, noise } from "./voxels.ts";

/** The picture's size, and its row where what the page writes under the name begins, in texels from the top. */
export const NAME = { w: 158, h: 122, line: 60 } as const;

/** Each letter by its rows from the top, a block for each mark; the V's two legs lean in, each block a little on from the one over it. */
const LETTERS: readonly (readonly string[])[] = [
  ["###.", "#..#", "#..#", "#..#", "###."],
  ["###", "#..", "##.", "#..", "###"],
  ["#..", "#..", "#..", "#..", "###"],
  ["#...#", "#...#", "#...#", "#...#", "..#.."],
  ["###", "#..", "##.", "#..", "###"],
  ["#", "#", "#", ".", "#"],
];
/** A block's side, and how deep the letters are. */
const SIDE = 5, DEEP = 6;
/** The stone they stand on: how far back it goes, and how many courses of `COURSE` it is high. */
const LEDGE = { deep: 17, courses: 4, end: 146 } as const, COURSE = 12;
/** The V among the letters, and how far (texels) each row of its legs has leaned in. */
const V = 3, LEANS = [0, 2, 4, 6, 0] as const;
const INKS = [I.work, I.work, I.gold, I.work, I.flame] as const;

/** How many steps (lives.ts `STEP`) the lantern's light goes before it begins again, and which of a lamp's steps is its first. */
const TURN = { steps: 96, from: 0 } as const;
/**
 * The lantern's light, for a page that nothing but its rules move, as none does before the script (2026-12-23): how it lies
 * over the name at its brighter and its darker, each as large as the name and beside the last, the first of them nothing, and
 * which one is seen at each step.
 */
export function lantern(of: Raster = name()): { readonly looks: Raster; readonly many: number; readonly seen: readonly number[] } {
  const light = thingsOf(of)[0]!, looks: (Raster | null)[] = [null];
  const seen = Array.from({ length: TURN.steps }, (_, step) => {
    const now = light.at(TURN.from+step), had = looks.indexOf(now);
    return had < 0 ? looks.push(now)-1 : had;
  });
  const all = new Raster(of.w*looks.length, of.h);
  for (const [n, look] of looks.entries()) look?.pixels.forEach((ink, i) => {
    const x = light.x+i%look.w, y = light.y+Math.floor(i/look.w);
    if (ink !== "" && x >= 0 && x < of.w && y >= 0 && y < of.h) all.pixels[y*all.w+n*of.w+x] = ink;
  });
  return { looks: all, many: looks.length, seen };
}

export function name(): Raster {
  const r = new Raster(NAME.w, NAME.h, { x: 1, y: NAME.h-SIDE*5-DEEP-3, cell: 0 });
  const wide = LETTERS.reduce((n, l) => n+l[0]!.length+1, 0)*SIDE, lamp = { x: wide+10, z: 8 };
  r.lamp(lamp.x, 13, lamp.z-6, 74);
  // The ledge, darker to its foot: what the page writes lies on its face.
  for (let j = 0; j < LEDGE.courses; j++) for (let i = 0; i*COURSE < LEDGE.end+6; i++) {
    const x = Math.max(0, i*COURSE-(j%2)*6), end = Math.min(LEDGE.end, (i+1)*COURSE-(j%2)*6), seed = noise(i, j, 5);
    r.box(x,-COURSE*(j+1),0, end-x,COURSE,LEDGE.deep, I.slateDeep, j === 0 ? "rock" : "bed", j === 0 ? -3-seed%2 : -7-seed%2, seed);
  }
  let x = 4;
  for (const [n, letter] of LETTERS.entries()) {
    letter.forEach((row, j) => [...row].forEach((mark, i) => {
      if (mark !== "#") return;
      const seed = noise(i+7*n, j, 9), leans = n === V ? LEANS[j]!*(i === 0 ? 1 : -1) : 0, at = [x+i*SIDE+leans, (4-j)*SIDE] as const;
      // Each block has its own foot and its own edge, as WORK has.
      r.box(...at,5, SIDE,1,DEEP, I.brass, "rock", -1);
      r.box(at[0],at[1]+1,5, 1,SIDE-1,DEEP, I.crown, "rock", -1);
      r.box(at[0]+1,at[1]+1,5, SIDE-1,SIDE-1,DEEP, INKS[seed%INKS.length]!, "hide", -(seed%2), seed);
    }));
    x += (letter[0]!.length+1)*SIDE;
  }
  lampPost(r, lamp.x, 0, lamp.z, 1);
  return r.contact();
}
