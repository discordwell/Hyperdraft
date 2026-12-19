import { INK as I } from "../skin.tsx";
import { Raster, noise } from "./voxels.ts";
import { lantern } from "./rooms.ts";

// The mine entrance. The overburden on the left holds the shell's title
// and controls. Across the shaft the crown is cut into a monumental door.
export function entrance(w: number, h: number) {
  const r = new Raster(w, h);
  const c = Math.round(w*.64);
  const floor = 24;
  r.fill(0, 0, w, h, I.coal);
  for (let x = 0; x < w; x += 12) {
    const dark = x < w*.46;
    for (let y = 0; y < h; y += 12) {
      const seed = noise(x,y);
      r.box(x,y,0, 12,12,12, dark ? I.tile : I.granite, "bed", dark ? -10 : -(seed%3)-6, seed);
    }
  }
  r.layer();
  for (let i = 0; i < 6; i++) {
    const a = 49-i*6;
    r.box(c-a,0,0, a*2,h-52+i*6,8, I.copper, "bed", -5+i%2);
    r.box(c-a+3,0,0, a*2-6,h-55+i*6,8, I.wine, "grain", -6);
  }
  r.fill(c-1, floor, 2, h-floor-30, I.amber);
  for (let i = -2; i <= 2; i++) {
    r.box(c+i*6-3,h-51,0, 6, i%2===0 ? 14 : 6,4, I.crown, "steel", -1);
  }
  // Tapered columns and shoring timbers, in front of the portal.
  r.layer();
  for (const x of [c-57, w-19]) {
    for (let y = floor; y < h; y += 12) {
      r.box(x,y,0, 12,12,12, I.tile, "rock", -3, y/12);
    }
    for (const y of [floor, floor+7, h-34, h-26])
      r.box(x-3,y,0, 18,6,16, I.brass, "bed", -4);
  }
  for (const x of [c-42, w-47]) lantern(r, x, floor+6, 2);
  r.layer();
  for (let x = -12; x < w; x += 12) {
    for (let y = 0; y < floor; y += 12) {
      const seed = noise(x,y);
      const level = x < w*.45 ? -9 : -(seed % 3)-4;
      r.box(x,y,0, 12,12,12, I.stone, "rock", level, seed);
      if (level > -8 && seed%4 === 1) {
        for (let j = 0; j < 3; j++)
          r.box(x+1+j*3,y+3+j*2,0, 3,2,1, j===2 ? I.gold : I.copper, "steel");
      }
    }
  }
  return r;
}
