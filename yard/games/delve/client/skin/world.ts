import { INK as I, tone } from "../skin.tsx";
import { Raster, noise } from "./voxels.ts";
import { lantern } from "./rooms.ts";

function pillar(r: Raster, x: number, y: number) {
  r.layer();
  for (let j = y; j < r.h; j += 12) {
    r.box(x,j,0, 12,12,12, I.tile, "rock", -3, j/12);
    r.fill(x,j,12,1,I.peat);
  }
  for (const z of [y, y+7, r.h-34, r.h-26]) {
    r.box(x-3,z,0, 18,6,16, I.brass, "bed", -4);
    r.box(x+4,z+1,0, 4,4,2, I.copper, "steel", -2);
  }
}

// A rough cut into the near wall. Darken the blocks nearest the copy.
function outcrop(r: Raster, edge: number, side: number, width: number) {
  r.layer();
  for (let y = 0; y < r.h; y += 12) {
    const span = width + (noise(y)%3) + (y < 25 ? 1 : 0);
    for (let i = 0; i < span; i++) {
      const x = edge + i*12*side;
      const seed = noise(i,y);
      const light = -(seed%2)-5-i*2;
      r.box(x,y,0,12,12,12,I.granite,"rock",light,seed);
      if (seed%4 === 1 && i < 2) {
        for (let j = 0; j < 3; j++)
          r.box(x+1+j*3,y+3+j*2,0, 3,2,1, j===2 ? I.gold : I.copper, "steel", light+4);
      }
    }
  }
}

// The mine entrance. Leave the left wall in shadow for the title. The
// gold crown in the lintel, above Wren, recurs on the door in the Hall.
export function entrance(w: number, h: number) {
  const r = new Raster(w, h);
  const c = Math.round(w*.735), half = Math.round(w*.19);
  const floor = 24;
  r.fill(0, 0, w, h, I.coal);
  for (let x = 0; x < w; x += 12) {
    for (let y = 0; y < h; y += 12) {
      const seed = noise(x,y);
      const dark = x < w*.46;
      r.box(x,y,0, 12,12,12, dark ? I.tile : I.granite, "bed", dark ? -10+seed%2 : -(seed%3)-6, seed);
    }
  }
  r.layer();
  for (let i = 0; i < 6; i++) {
    const a = half-i*4;
    r.box(c-a,0,0, a*2,h-42+i*6,8, I.copper, "bed", -4+i%2);
    r.box(c-a+3,0,0, a*2-6,h-45+i*6,8, I.wine, "grain", -6);
  }
  r.fill(c-1, floor, 2, h-floor-31, I.amber);
  for (let i = -2; i <= 2; i++) {
    r.box(c+i*6-3,h-31,0, 6, i%2===0 ? 13 : 6,4, I.crown, "steel");
  }
  r.fill(c-1,h-28,3,3,I.scarf);
  pillar(r,c-half-14,floor);
  pillar(r,c+half,floor);
  for (const x of [c-half-9,c+half+1]) lantern(r,x,floor+10,2);
  // Contact seams and rectangular stones across the threshold.
  r.layer();
  for (let x = -12; x < w; x += 12) for (let y = 0; y < floor; y += 12) {
    const seed = noise(x,y);
    const light = Math.max(-10, -Math.floor(Math.abs(x-c)/12)-seed%2-3);
    r.box(x,y,0, 12,12,12, I.stone, "rock", light, seed);
    r.fill(x,y,12,1,I.soot);
    r.fill(x,y,1,12,tone(I.stone,light-3));
  }
  outcrop(r,-6,1,0);
  return r;
}

// Only the edges of the reward room are dressed. The uninterrupted central
// wall has to work for one to three cards, a keepsake or a long row of offers.
export function chamber(w: number, h: number) {
  const r = new Raster(w,h);
  r.fill(0,0,w,h,I.bar);
  outcrop(r,-6,1,1);
  outcrop(r,w-6,-1,1);
  for (const x of [8,w-25]) {
    pillar(r,x,0);
    lantern(r,x+2,Math.floor(h*.48),2);
  }
  return r;
}
