// The game's cover (games/delve/cover.webp), what a shelf shows of it: a photograph of its own figures, so that who stands on
// it is who one plays. 2026-12-23, as asked: her meadow at night, seen as the fights and the title are; her house on its hill;
// the wolf comes into the light of her lamp, and behind him, half in the dark, one of the King's miners, for somebody sends
// them. Light draws it: dark where no lamp reaches, warm where one does, and nothing has an outline. No words: the shelf writes
// the title. It is read on a tile 320 wide. The file is this picture: test/cover.test.tsx writes it.

import { GROUND, INK as I, ramp, tinted, tone } from "../skin.tsx";
import { modelOf } from "./cast.ts";
import { groundAt, headland, heights, land, star } from "./land.ts";
import { Model, Raster, noise } from "./voxels.ts";
import { REST, wren } from "./wren.ts";

const W = 240, H = 150, U = 24, MOON = { x: 74, y: 118 } as const;
/** What gives light of its own, and the sky: no night falls on it. */
const BRIGHT = new Set([GROUND.fell.sky, ...[I.lamp, I.moon, I.mist, I.litEye, I.bluesilver, I.rime].flatMap(ink => ramp(ink).slice(8))]);
/** How many steps darker than on the stage a figure is where no lamp reaches it. */
const NIGHT = -5;

/** Stands `m` with its middle over a place on the floor, `k` times its size, so that the lamps light it as they do the floor. `right`: it looks to the right. */
function stand(r: Raster, m: Model, at: { readonly x: number; readonly z: number }, k: number, right: boolean, light: number) {
  const blocks = m.blocks(), [cx, cz] = [0, 2].map(n => { const all = blocks.map(b => b.middle[n]!); return (Math.min(...all)+Math.max(...all))/2; }) as [number, number], way = right ? -1 : 1;
  for (const b of blocks) r.turned(
    [at.x+way*(b.middle[0]-cx)*k, b.middle[1]*k, at.z+(b.middle[2]-cz)*k],
    [[way*b.axes[0][0],b.axes[0][1],b.axes[0][2]],[way*b.axes[1][0],b.axes[1][1],b.axes[1][2]],[way*b.axes[2][0],b.axes[2][1],b.axes[2][2]]],
    [b.half[0]*k,b.half[1]*k,b.half[2]*k], b.ink, b.grain, b.light+(b.grain === "glass" ? 0 : light), b.seed);
}

/** The meadow with all who stand in it; not `lit`, as no lamp burned. */
function meadow(lit: boolean): Raster {
  const r = land(W, H);
  r.fill(0, 0, W, H, GROUND.fell.sky);
  for (let i = 0; i < 60; i++) star(r, noise(i, 5)%W, H-1-noise(i)%80, i%5 ? I.mist : I.moon);
  for (let j = -21; j <= 21; j++) for (let k = -21; k <= 21; k++) if (j*j+k*k < 450) r.fill(MOON.x+j, MOON.y+k, 1, 1, I.moon);
  heights(r, false);
  const hill = groundAt(r, W*.56, 70, 4);
  if (lit) r.lamp(hill.x-6, 27, hill.z-20, 34, 5);
  headland(r, W*.56, 70, 1.6);
  for (let i = 0; i < 9; i++) r.fill(Math.round(W*.56)+21+Math.round(3*Math.sin(i*.9))+i, 124+3*i, 5-(i>>2), 3, tone(I.slateLight, -2-i));
  r.layer();
  const her = groundAt(r, 62, 44, 1), wolf = groundAt(r, 176, 44, 1), miner = groundAt(r, 218, 60, 1);
  // Her lamp, and where its light falls on the way to the wolf.
  if (lit) {
    r.lamp(her.x+16, 62, her.z-22, 48, 9);
    for (const [u, reach, most] of [[92,30,6],[118,34,8],[146,38,9]] as const) { const at = groundAt(r, u, 42, 1); r.lamp(at.x, 8, at.z, reach, most); }
    r.lamp(wolf.x-18, 28, wolf.z-14, 46, 9);
  }
  for (let i = -16; i <= 16; i++) for (let j = -14; j <= 16; j++) {
    const x = i*12, z = 12*(j+Math.floor(i/2)), seed = noise(i, j, 2);
    if (z/2-x/4 < 68) r.box(x, -12, z, 12, 12, 12, seed%5 === 0 ? I.hill : GROUND.fell.top, "rock", -6-seed%3, seed);
  }
  const m = new Model();
  wren(m, { ...REST, look: 24, yaw: 10 }, { lead: { kind: "pick" }, off: null });
  stand(r, m, her, 2.25, true, NIGHT);
  stand(r, modelOf("enemy/delve_wolf", "attack"), wolf, 1.7, false, NIGHT);
  stand(r, modelOf("enemy/delve_hallminer", "idle"), miner, 1.75, false, NIGHT-2);
  return r.contact();
}

/** The row she lays, along the picture's foot: blocks `U` across, and in two of them ore that glows on the stone about it. */
function row(r: Raster) {
  for (let i = 0; i < 10; i++) {
    const one = new Raster(U+U/2, U+U/2), ore = i === 3 || i === 6;
    one.box(0, 0, 0, U, U, U, GROUND.fell.course, "rock", ore ? 0 : -3, i);
    if (ore) for (let k = 0; k < 5; k++) {
      const x = 2+k*4, y = 3+[4,8,6,10,14][k]!;
      one.fill(x, y-2, 6, 8, I.coal);
      one.fill(x, y, 6, 4, I.bluesilver);
      one.fill(x, y+3, 4, 2, I.rime);
    }
    one.pixels.forEach((ink, at) => {
      const x = i*(U+3)-9+at%one.w, y = H+5-one.h+Math.floor(at/one.w);
      if (ink && x >= 0 && x < W && y < H) r.pixels[y*W+x] = ore && !BRIGHT.has(ink) ? tinted(ink, I.bluesilver, .25) : ore ? ink : tinted(ink, I.deep, .35);
    });
  }
}

export function cover(): Raster {
  const r = meadow(true), dark = meadow(false);
  r.pixels.forEach((ink, i) => {
    if (BRIGHT.has(ink)) return;
    r.pixels[i] = ink === dark.pixels[i] ? tinted(ink, I.deep, .4) : tinted(ink, I.gemLight, .16);
  });
  row(r);
  return r;
}
