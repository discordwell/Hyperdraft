// The game's cover (games/delve/cover.webp), what a shelf shows of it: a photograph of its own figures, so that who stands on
// it is who one plays. 2026-12-23, as asked: her meadow at night, seen as the fights and the title are; her house on its hill;
// the wolf comes into the light of her lamp, and behind him, half in the dark, one of the King's miners, for somebody sends
// them. Light draws it: dark where no lamp reaches, warm where one does, and nothing has an outline. No words: the shelf writes
// the title. It is read on a tile 320 wide. The file is this picture: test/cover.test.tsx writes it.

import { GROUND, INK as I, ramp, tinted, tone } from "../skin.tsx";
import { modelOf } from "./cast.ts";
import { groundAt, headland, heights, land, star } from "./land.ts";
import { thingsOf } from "./lives.ts";
import { Model, Raster, noise } from "./voxels.ts";
import { REST, wren } from "./wren.ts";

const W = 240, H = 150, U = 24, MOON = { x: 88, y: 121 } as const;
/** What gives light of its own: on a figure it is as bright at night, and no night falls on its cells. */
const SHINES: ReadonlySet<string> = new Set([I.lamp, I.litEye]);
const BRIGHT = new Set([I.lamp, I.litEye, I.moon, I.mist].flatMap(ink => ramp(ink).slice(8)));
/** How many steps darker than on the stage a figure is where no lamp reaches it. */
const NIGHT = -5;
/** What the night lays over what no lamp reaches. */
const DARK = tone(I.deep, -9);

/** Stands `m` with its middle over a place on the floor, `k` times its size, so that the lamps light it as they do the floor. `right`: it looks to the right. */
function stand(r: Raster, m: Model, at: { readonly x: number; readonly z: number }, k: number, right: boolean, light: number) {
  const blocks = m.blocks(), [cx, cz] = [0, 2].map(n => { const all = blocks.map(b => b.middle[n]!); return (Math.min(...all)+Math.max(...all))/2; }) as [number, number], way = right ? -1 : 1;
  for (const b of blocks) r.turned(
    [at.x+way*(b.middle[0]-cx)*k, b.middle[1]*k, at.z+(b.middle[2]-cz)*k],
    [[way*b.axes[0][0],b.axes[0][1],b.axes[0][2]],[way*b.axes[1][0],b.axes[1][1],b.axes[1][2]],[way*b.axes[2][0],b.axes[2][1],b.axes[2][2]]],
    [b.half[0]*k,b.half[1]*k,b.half[2]*k], b.ink, b.grain, b.light+(SHINES.has(b.ink) ? 0 : light), b.seed);
}

/** The meadow with all who stand in it; not `lit`, as no lamp burned. */
function meadow(lit: boolean): Raster {
  const r = land(W, H);
  r.fill(0, 0, W, H, GROUND.fell.sky);
  for (let i = 0; i < 60; i++) star(r, noise(i, 5)%W, H-1-noise(i)%80, i%5 ? I.mist : I.moon);
  for (let j = -18; j <= 18; j++) for (let k = -18; k <= 18; k++) if (j*j+k*k < 330) r.fill(MOON.x+j, MOON.y+k, 1, 1, I.moon);
  heights(r, false);
  const hill = groundAt(r, W*.585, 70, 4);
  if (lit) r.lamp(hill.x-6, 27, hill.z-20, 34, 5);
  headland(r, W*.585, 70, 1.6);
  // The smoke is the one that lives on the stage, at one of its steps.
  r.living.splice(0, r.living.length, ...r.living.filter(o => o.what === "smoke"));
  for (const o of thingsOf(r)) o.at(5)?.pixels.forEach((ink, i) => { if (ink) r.pixels[(o.y+Math.floor(i/o.w))*W+o.x+i%o.w] = ink; });
  r.layer();
  const her = groundAt(r, 60, 44, 1), wolf = groundAt(r, 176, 44, 1), miner = groundAt(r, 218, 60, 1);
  // Her lamp, and where its light falls on the way to the wolf.
  if (lit) {
    r.lamp(her.x+20, 58, her.z-24, 62, 10);
    for (const [u, reach, most] of [[76,26,6],[96,32,7],[118,34,8],[146,38,9]] as const) { const at = groundAt(r, u, 42, 1); r.lamp(at.x, 8, at.z, reach, most); }
    r.lamp(wolf.x-18, 28, wolf.z-14, 46, 9);
    // The edge of his hat, his shoulder and his pick: on a tile 320 wide one sees that somebody stands there.
    r.lamp(miner.x-24, 62, miner.z-16, 56, 8);
    r.lamp(miner.x-16, 38, miner.z-22, 40, 9);
  }
  for (let i = -16; i <= 16; i++) for (let j = -14; j <= 16; j++) {
    const x = i*12, z = 12*(j+Math.floor(i/2)), seed = noise(i, j, 2);
    if (z/2-x/4 < 68) r.box(x, -12, z, 12, 12, 12, seed%5 === 0 ? I.hill : GROUND.fell.top, "rock", -6-seed%3, seed);
  }
  const m = new Model();
  wren(m, { ...REST, yaw: 22, look: 33, twist: 5, hx: 14, hy: 22, hz: -3, ta: 14, fx: 2, bx: -1 }, { lead: { kind: "pick" }, off: null });
  stand(r, m, her, 2.4, true, NIGHT);
  stand(r, modelOf("enemy/delve_wolf", "attack"), wolf, 1.85, false, NIGHT);
  stand(r, modelOf("enemy/delve_hallminer", "idle"), miner, 1.75, false, NIGHT);
  return r.contact();
}

/** The row she lays, along the picture's foot: blocks `U` across, and in two of them ore that glows on the stone about it. */
function row(r: Raster) {
  for (let i = 0; i < 10; i++) {
    const one = new Raster(U+U/2, U+U/2), ore = i === 3 || i === 6, nuggets = ore ? [0,1,2,3,4].map(k => [4+4*k, 6+[2,7,5,10,14][k]!] as const) : [];
    one.box(0, 0, 0, U, U, U, GROUND.fell.course, "rock", ore ? -2 : -4, i);
    const glow = (at: number) => Math.min(...nuggets.map(([x, y]) => Math.hypot(at%one.w-x, one.h-1-Math.floor(at/one.w)-y)));
    one.pixels.forEach((ink, at) => { if (ink) one.pixels[at] = tinted(tinted(ink, DARK, .62), I.bluesilver, Math.ceil(6*Math.max(0, .55-glow(at)/24))/9); });
    for (const [x, y] of nuggets) {
      one.fill(x-3, y-3, 6, 6, I.coal);
      one.fill(x-3, y-1, 6, 4, I.bluesilver);
      one.fill(x-3, y+1, 4, 2, I.rime);
    }
    one.pixels.forEach((ink, at) => {
      const x = i*(U+3)-9+at%one.w, y = H+5-one.h+Math.floor(at/one.w);
      if (ink && x >= 0 && x < W && y < H) r.pixels[y*W+x] = ink;
    });
  }
}

const bright = (ink: string) => [1, 3, 5].reduce((sum, i) => sum+parseInt(ink.slice(i, i+2), 16), 0);
export function cover(): Raster {
  const r = meadow(true), dark = meadow(false);
  // Blue where no lamp reaches, a warm gold where one does, and between the two by steps, as its light goes out.
  r.pixels.forEach((ink, i) => {
    if (ink === GROUND.fell.sky) {
      // The moon's own light, which goes out by steps, each let into the next.
      const x = i%W, y = H-1-Math.floor(i/W), far = (Math.hypot(x-MOON.x, y-MOON.y)-18)/26+((x+y)%2 ? .12 : -.12);
      r.pixels[i] = tinted(tinted(ink, I.moon, [.14,.06,.02][Math.floor(far)] ?? 0), DARK, Math.min(.72, .2+.13*Math.max(0, Math.floor(far))));
      return;
    }
    if (BRIGHT.has(ink)) return;
    const lit = Math.min(4, Math.floor((bright(ink)-bright(dark.pixels[i]!))/28));
    r.pixels[i] = lit < 2 ? tinted(ink, DARK, .62-.25*lit) : tinted(ink, I.amber, .08*(lit-1));
  });
  row(r);
  return r;
}
