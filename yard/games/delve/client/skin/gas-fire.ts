// The Gas Toad's gas as it goes off (2026-12-24, as asked: fire in the game's own blocks from the lit block to the sac, the sac
// bursts with the toad's number, and hers comes back to her). It catches at the block that lit it and runs along the gas both
// ways, leaps from the last of it to the sac, and as that bursts a ball of it goes to her. Drawn over her row where the page
// has a picture for that (../house-over.tsx). All of it is told on the hold the page has for a foe's sign, and adds nothing to it.

import { INK as I, tone } from "../skin.tsx";
import { both, clamp, part, put, sprite, type Hall, type Sprite } from "./boss.ts";
import type { Stamp } from "./batch.ts";
import { chance, chip } from "./pieces.ts";
import { Model, cached } from "./voxels.ts";

/** What burns: the blocks in the order they catch, from `t0` on; the sac bursts `ms` later; and when its blow has landed on her. */
export type GasFire = { readonly t0: number; readonly ms: number; readonly blocks: readonly number[]; readonly hers: number | null; /** That felled the toad, and nothing comes back to her. */ readonly spent: boolean };

/** Of the time to the burst: the last block has caught, and it leaps for the sac. Then, in the same measure: a block burns so long, the ball sets out for her, is at her, and licks at her so long where her number is not there yet; it flares with that. */
const CAUGHT = .55, LEAPS = .5, BURNS = 1.35, SETS_OUT = .1, AT_HER = 1.05, LICKS = 1.9, FLARES = .85;
export const lastsFor = (f: GasFire): number => f.ms * (1 + LICKS + FLARES);

/** A flame's columns are so wide, in cells. */
const COL = 4;
/** A flame of `wide` columns and `high` cells: yellow at its foot, orange over that, and a red tip that has come off. */
function flames(m: Model, wide: number, high: number, seed: number) {
  for (let j = 1; j >= 0; j--) for (let i = 0; i < wide; i++) {
    const middle = 1 - Math.abs((i + .5) / wide - .5) * 1.1, h = Math.max(2, high * middle * (.5 + .6 * chance(seed, i + j * 17))), x = (i - wide / 2) * COL + (j === 0 ? 0 : COL / 2), z = j * COL;
    m.add(I.flame, x, 0, z, COL, h * .46, COL, "glass", 2);
    m.add(I.amber, x + .4, h * .46, z + .4, COL - .8, h * .34, COL - .8, "glass", 1);
    m.add(I.scarf, x + .9, h * .86, z + .9, COL - 1.8, Math.max(1.2, h * .16), COL - 1.8, "glass", 1);
  }
}
/** The same as pictures: a few of each size, as they flicker. */
const flame = cached(60, (key): Sprite => { const [wide, high, seed, k] = key.split(":").map(Number) as [number, number, number, number], m = new Model(); flames(m, wide, high, seed); return sprite(m, k); });
/** The ball of it that flies: a lump with its tongues behind it, away from where it goes (1: to the right). */
const ball = cached(16, (key): Sprite => {
  const [seed, k] = key.split(":").map(Number) as [number, number], m = new Model();
  m.add(I.flame, -4, -4, 0, 8, 8, 6, "glass", 3);
  m.add(I.amber, -5.4, -2.6, 1, 11, 6, 5, "glass", 1);
  for (let i = 0; i < 5; i++) { const long = 4 + 6 * chance(seed, i); m.add(i % 2 ? I.amber : I.flame, 4, -4 + i * 1.8, 1 + (i % 2) * 2, long, 1.8, 2.4, "glass", 1); m.add(I.scarf, 5 + long, -4 + i * 1.8, 1 + (i % 2) * 2, 2, 1.5, 2, "glass"); }
  return sprite(m, k);
});
/** A picture is kept this long before the next flicker, ms. */
const FLICKER = 55;

/** A fire `u` of its time in (0 to 1), its foot at `foot`. One that `bursts` out is at its height at once. */
function burning(v: Hall, x: number, foot: number, wide: number, high: number, u: number, seed: number, bursts = false) {
  if (u <= 0 || u >= 1) return;
  // Up at once, and down in four steps, each narrower.
  const size = u < .16 && !bursts ? .55 : u < .5 ? 1 : Math.ceil((1 - u) / .5 * 4) / 4, cols = Math.max(1, Math.round(wide * (.4 + .6 * size)));
  put(v, flame([cols, Math.round(high * size), seed * 5 + Math.floor(v.t / FLICKER) % 4, v.k].join(":")), x - 2 * v.unit * v.k, foot);
}

/** The fire as it is now, `sac` the middle of the toad's and `wren` where she is; `over`: the page's picture over her row. */
export function gasFire(hall: Hall, over: Stamp | null, f: GasFire, sac: { readonly x: number; readonly y: number }, wren: number) {
  const v: Hall = over === null ? hall : { ...hall, stamp: over }, at = (v.t - f.t0) / f.ms, { unit, her, spots, tread } = v, [lit = 0] = f.blocks;
  if (at < 0) return;
  const most = Math.max(1, ...f.blocks.map((b) => Math.abs(b - lit))), last = Math.max(...f.blocks), cols = Math.max(3, Math.round(tread.w * .86 / unit / v.k / COL));
  for (const b of f.blocks) {
    const caught = CAUGHT * Math.abs(b - lit) / most, x = spots[b];
    if (x !== undefined) burning(v, x, tread.y + tread.w * .62, cols, 26, (at - caught) / BURNS, b + 1);
  }
  const from = { x: spots[last] ?? sac.x, y: tread.y };
  // From the last of the gas up to the sac: one lump after another.
  for (let i = 0; i < 5; i++) {
    const u = (at - LEAPS - i * .035) / (1 - LEAPS - .14);
    if (u > 0 && u < 1) put(v, flame([i === 0 ? 3 : 2, 13 - 2 * i, i * 9 + Math.floor(v.t / FLICKER) % 3, v.k].join(":")), from.x + (sac.x - from.x) * u, from.y + (sac.y - from.y) * u - Math.sin(Math.PI * u) * her.tall * .16);
  }
  const burst = at - 1;
  if (burst <= 0) return;
  // The sac goes to rags, and what was in it burns.
  burning(v, sac.x, sac.y + her.tall * .2, 8, 40, burst / .8, 31, true);
  for (let i = 0; i < 26; i++) {
    const s = burst / (.7 + .5 * chance(61, i)), a = Math.PI * (.05 + 1.15 * chance(62, i)), r = her.tall * (.25 + .6 * chance(63, i));
    if (s < 1) chip(v, i % 3 === 0 ? I.flame : i % 3 === 1 ? I.moss : tone(I.moss, -3), [sac.x - Math.cos(a) * r * (1 - (1 - s) ** 2), sac.y - Math.sin(a) * r * (1 - (1 - s) ** 2) + her.tall * .7 * s * s], 2 + Math.round(3 * chance(64, i) * (1 - s)), 1 - s ** 3);
  }
  // And what comes back of it is hers.
  if (f.spent) return;
  const to = { x: wren + her.tall * .16, y: her.y - her.tall * .42 }, flies = clamp((burst - SETS_OUT) / (AT_HER - SETS_OUT)), landed = f.hers === null ? null : (v.t - f.hers) / f.ms;
  if (burst > SETS_OUT && flies < 1 && landed === null) {
    const u = both(flies) * .5 + flies * .5, x = sac.x + (to.x - sac.x) * u, y = sac.y + (to.y - sac.y) * u - Math.sin(Math.PI * u) * her.tall * .1;
    put(v, ball([Math.floor(v.t / FLICKER) % 4, v.k].join(":")), x, y);
    for (let i = 0; i < 9; i++) { const w = u - .03 * (i + 1); if (w > 0) chip(v, i % 2 ? I.amber : I.scarf, [sac.x + (to.x - sac.x) * w, sac.y + (to.y - sac.y) * w - Math.sin(Math.PI * w) * her.tall * .1 + (chance(71, i) - .5) * her.tall * .14], 3 - Math.floor(i / 4), 1 - i / 10); }
  }
  if (landed !== null) burning(v, wren, her.y + her.tall * .04, 7, 40, part(landed, -.01, FLARES), 41, true);
  else if (flies >= 1 && burst < LICKS) burning(v, wren, her.y + her.tall * .04, 5, 18, .3, 43);
}
