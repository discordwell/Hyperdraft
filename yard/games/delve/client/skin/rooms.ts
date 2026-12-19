// The front course is twelve texels to a block. At a distance, reduce the
// whole grid by integer steps. Silhouettes use the same heights as the masonry.
import type { Drawn, Size } from "../../../../packages/shell/src/game.ts";
import type { BlockLook, Place } from "../shape.tsx";
import { GROUND, INK as I, METAL, RUN, tone } from "../skin.tsx";
import { Raster, cached, noise } from "./voxels.ts";

import { BLOCK, land, room, court } from "./land.ts";
export { BLOCK, room };
// A cell is always a whole number of design pixels on a fight stage.
export const unitOf = (size: Size) => Math.max(1, Math.round(size.h / 88));
export const pitch = (size: Size) => BLOCK * unitOf(size);
const column = (w: number, fraction: number) => Math.round(w * fraction / 4) * 4;

function air(r: Raster, day: boolean) {
  const { w, h } = r;
  const g = GROUND.fell;
  r.fill(0, 0, w, h, day ? RUN.skyLow : g.skyLow);
  const bands = day ? [I.cloud, I.mist, RUN.sky] : [g.far, tone(g.sky, 1), g.sky];
  bands.forEach((ink, i) => r.fill(0, Math.round(h * (.56 + i * .15)), w, h, ink));
  for (let i = 0; i < w / 3; i++) {
    const x = noise(i, 8) % w;
    const y = h - 2 - noise(i, 7) % Math.ceil(h * .46);
    if (i % 7 === 1) {
      r.fill(x, y, 6 + i % 18, 1, day ? RUN.skyLow : g.far);
      r.fill(x + 6, y + 1, i % 12, 2, day ? RUN.skyLow : g.far);
    } else if (!day) r.fill(x, y, 1, 1, i % 4 ? I.mist : I.moon);
  }
  if (!day) {
    // A cut crescent above the fold.
    const x = column(w, .34), y = Math.round(h * .81);
    for (let j = -9; j <= 9; j++) for (let k = -9; k <= 9; k++) {
      if (j*j + k*k < 84 && (j - 4)**2 + (k - 3)**2 > 59) r.fill(x + j, y + k, 1, 1, I.moon);
    }
  }
}

function ridge(r: Raster, base: number, ink: string, seed: number, trees: boolean) {
  for (let x = 0; x < r.w; x += 4) {
    const y = base + Math.round(2 * Math.cos(x / 19 + seed) + Math.sin(x / 8) + (noise(x, seed) % 3) / 2) * 3;
    r.fill(x, 0, 4, y, ink);
    if (trees && noise(x, 9) % 3) {
      const n = 2 + noise(x, 4) % 5;
      for (let a = 0; a < n; a++) r.fill(x + a, y + 2 * a, 2 * (n - a) - 1, 3, ink);
    }
  }
}

/** A lamp with a mineral core, dark iron cap and four timber feet. */
export function lantern(r: Raster, x: number, y: number, size = 1) {
  r.layer();
  const box = (a: number, b: number, w: number, h: number, ink: string) =>
    r.box(x + a * size, y + b * size, 0, w * size, h * size, 4 * size, ink, ink === I.lamp ? "glass" : "steel");
  box(2, 0, 2, 10, I.bark);
  box(-1, 9, 8, 2, I.brass);
  box(0, 11, 6, 7, I.amber);
  box(1, 12, 4, 5, I.lamp);
  box(-1, 18, 8, 2, I.peat);
  box(2, 20, 2, 1, I.brass);
}

function cottage(r: Raster, x: number, y: number, u: number) {
  r.layer();
  const timber = (a: number, b: number, w: number, h: number, ink: string, d = 4) =>
    r.box(x + a*u, y + b*u, 0, w*u, h*u, d*u, ink, "grain", -1, b);
  timber(12, 12, 3, 10, I.granite);
  timber(11, 22, 5, 1, I.slateDeep);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++)
    r.box(x + i*4*u, y + j*4*u, 0, 4*u, 4*u, 8*u, I.stone, "rock", -2, i+j);
  timber(0, 0, 2, 12, I.bark);
  timber(18, 0, 2, 12, I.bark);
  timber(0, 10, 20, 2, I.oak);
  timber(7, 0, 6, 9, I.peat);
  timber(8, 0, 4, 8, I.oak);
  r.box(x+11*u,y+3*u,0,u,u,u,I.brass,"steel");
  for (const i of [3, 14]) {
    timber(i, 4, 3, 4, I.amber);
    r.fill(x + (i + 1)*u, y + 5*u, u, 3*u, I.lamp);
  }
  for (let j = 0; j < 4; j++) {
    r.box(x + (j*3-2)*u, y + (12+j*2)*u, 0, (24-j*6)*u, 2*u, 10*u, I.copper, "bed", -3+j, j);
  }
}

function meadow(r: Raster, day = false) {
  const { w, h } = r;
  air(r, day);
  ridge(r, Math.round(h * (day ? .67 : .52)), day ? I.hill : GROUND.fell.far, 3, false);
  ridge(r, Math.round(h * (day ? .55 : .35)), day ? I.pine : I.deep, 1, true);
  // A homestead on a stepped headland across a still reservoir.
  const x = column(w, .38);
  if (!day) {
    for (let j = -8; j <= 8; j++) {
      const top = Math.max(3, 10 - Math.abs(j) + noise(j, 2) % 2);
      r.box(x + j*4, 0, 0, 4, top*4, 4, I.pine, "bed", -3, j);
    }
    // The cottage rests on a level stone shelf. Keep its lit windows apart
    // from the water even when the two far ridges meet behind the house.
    for (let i = -4; i <= 4; i++) {
      const y = 34 - Math.max(0, Math.abs(i)-2)*3;
      r.box(x+i*4,23,0, 4,y-23,4, I.hill, "bed", -4, i);
      r.box(x+i*4,y,0, 4,2,4, I.turf, "leaf", -5, i);
    }
    cottage(r, x - 9, 36, 1);
    r.fill(0, 0, w, 23, I.deep);
    for (let j = 0; j < w; j++) {
      const a = noise(j, 4) % w;
      r.fill(a, 10 + noise(j, 3) % 13, 1 + j % 6, 1, Math.abs(a - x) < 12 ? I.brass : I.hill);
    }
  }
  r.layer();
  for (const edge of [0, w]) {
    for (let i = 0; i < 7; i++) {
      const a = edge === 0 ? i*8 : w - (i+1)*8;
      const y = 16 + (6-i)*4 + (noise(a) % 3)*4;
      r.box(a, 0, 0, 8, y, 8, I.pine, "rock", -5, i);
      r.box(a, y, 0, 8, 4, 8, I.turf, "leaf", -6, i);
      if (i % 2) continue;
      r.box(a, y, 0, 4, 32, 4, I.bark, "grain", -6);
      for (let n = 0; n < 4; n++)
        r.box(a - 8 + n*2, y + 10 + n*6, 0, 20-n*4, 6, 8, I.pine, "leaf", -4+n, n);
    }
  }
}

export function section(home: boolean): Raster {
  const r = new Raster(288, 162);
  meadow(r, true);
  const y = home ? 24 : 90;
  r.layer();
  for (let row = 0; row <= Math.ceil(y/12); row++) {
    for (let x = 0; x < r.w; x += 12) {
      const layer = Math.min(2, Math.floor(row / 3));
      const seed = noise(x, row);
      const material = RUN.shut[layer]!;
      r.box(x, y-12-row*12, 0, 12, 12, 12, material, row === 0 ? "rock" : "bed", -(seed % 3), seed);
      r.fill(x, y-12-row*12, 1, 12, tone(material,-4));
      r.fill(x, y-12-row*12, 12, 1, tone(material,-5));
      if (row && seed % 8 === 0) {
        for (let i = 0; i < 3; i++) r.fill(x+2+i*3, y-9-row*12+i*2, 3, 2, [I.brass,I.bluesilver,I.lakeIron][layer]!);
      }
    }
  }
  r.layer();
  for (let x = 0; x < r.w; x += 12) {
    const seed = noise(x,3);
    if (x > 84 && x < 180) continue;
    const tall = Math.max(0, Math.floor((Math.abs(x-132)-58)/24)) + seed%2;
    for (let i = 0; i < tall; i++) {
      r.box(x,y+i*12,0, 12,12,12, i === tall-1 ? I.turf : I.pine, "leaf", -(seed%3),seed);
    }
  }
  if (!home) {
    // The map's shaft and gallery, shored every two courses.
    for (let j = 0; j < 7; j++) {
      const x = 132 + (j%4 < 2 ? 0 : 12);
      r.fill(x, y-12-j*12, 24, 12, I.coal);
      r.box(x, y-12-j*12, 0, 3, 12, 2, I.oak, "grain");
      r.box(x+21, y-12-j*12, 0, 3, 12, 2, I.oak, "grain");
      r.fill(x+3, y-12-j*12, 18, 2, I.bark);
      for (const a of [5, 10]) r.fill(x+a,y-12-j*12,1,12,I.oak);
      for (let t = 0; t < 3; t++) r.fill(x+5,y-10-j*12+t*4,6,1,I.wood);
      if (j%2) r.fill(x+17, y-6-j*12, 2, 4, I.lamp);
    }
  }
  cottage(r, home ? 72 : 96, y+2, home ? 5 : 2);
  for (const x of [76, 181]) lantern(r, x, y+4, home ? 2 : 1);
  return r;
}

const painted = cached(6, key => {
  const [place, sw, sh] = key.split(":");
  const size = { w: Number(sw), h: Number(sh) };
  const unit = BLOCK / pitch(size);
  const r = place === "home" || place === "run" ? section(place === "home")
    : room(place as Place, Math.round(size.w * unit), Math.round(size.h * unit));
  return r.svg(size);
});

export function backdrop(place: Place | "home" | "run"): Drawn {
  return ({ w, h }) => painted(`${place}:${Math.round(w)}:${Math.round(h)}`);
}

const cut = cached(6, key => {
  const [name, unit, sw, sh] = key.split(":");
  const place = name as Place, block = Number(unit);
  const size = { w: Number(sw), h: Number(sh) };
  const g = GROUND[place];
  const w = Math.ceil(size.w * BLOCK / block), h = Math.ceil(size.h * BLOCK / block);
  const r = land(w,h,h);
  r.fill(0, 0, w, h, g.under);
  court(r, place);
  return r.svg(size);
});

export function strata(place: Place, block: number): Drawn {
  return size => cut(`${place}:${block}:${size.w}:${size.h}`);
}

export function courseStone(b: BlockLook): Raster {
  const r = new Raster(18, 18);
  const seed = b.index ?? 0;
  r.box(0, 0, 0, 12, 12, 12, GROUND[b.place].course, "rock", 0, seed);
  if (b.face !== null) {
    const metal = b.face === "lampstone" ? I.lamp : METAL[b.face];
    // The zigzag deposit breaks the surface in slabs, with a few isolated flecks.
    for (let i = 0; i < 5; i++) {
      const x = i*2, y = [2, 4, 3, 5, 7][i]!;
      r.fill(x, y-1, 3, 4, I.coal);
      r.fill(x, y, 3, 2, metal);
      r.fill(x, y+2, 2, 1, tone(metal, 4));
    }
    r.fill(1, 8, 2, 1, metal);
    r.fill(9, 2, 1, 1, metal);
  }
  if (b.frozen) {
    r.box(0, 11, 0, 12, 2, 12, I.ice, "glass");
    for (const i of [1, 4, 7, 10]) r.fill(i, 10-i%3, 1, 2+i%3, I.rime);
    r.fill(3, 5, 7, 1, I.rime);
    r.fill(6, 2, 1, 7, I.rime);
    for (const i of [-2, -1, 1, 2]) for (const s of [-1, 1]) r.fill(6+i, 5+s*i, 1, 1, I.rime);
  }
  return r;
}
