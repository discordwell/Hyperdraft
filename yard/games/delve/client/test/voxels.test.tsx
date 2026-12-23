import { describe, expect, it } from "vitest";
import { GROUND, INK, RUN, ramp, stageInk } from "../skin.tsx";
import { courseStone, room, section } from "../skin/rooms.ts";
import { chamber, entrance, titleHero } from "../skin/world.ts";
import { Sheet, partitions } from "../skin/batch.ts";
import { figure, onGrid } from "../skin/cast.ts";
import { Model, Raster } from "../skin/voxels.ts";

describe("textured cubes (LN471)", () => {
  function cube(seed = 0) {
    const r = new Raster(18, 17);
    r.box(0, 0, 0, 12, 12, 12, INK.stone, "rock", 0, seed);
    return r;
  }

  it("projects three textured faces in stepped light without filtering", () => {
    const r = cube();
    const steps = (x: number, y: number, w: number, h: number) => {
      const values = r.pixels.flatMap((ink, i) => {
        const u = i % r.w - x, v = Math.floor(i / r.w) - y;
        return u >= 0 && v >= 0 && u < w && v < h ? [ramp(INK.stone).indexOf(ink)] : [];
      });
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(new Set(values).size).toBeGreaterThanOrEqual(3);
      return values.reduce((a, b) => a + b) / values.length;
    };
    const front = steps(0, 5, 12, 12);
    expect(steps(6, 1, 6, 4)).toBeGreaterThan(front + 1);
    expect(steps(12, 5, 6, 7)).toBeLessThan(front - 2);
    expect(r.pixels[0]).toBe("");
    expect(r.pixels.at(-1)).toBe("");
    expect(r.pixels).toEqual(cube().pixels);
    expect(r.pixels).not.toEqual(cube(3).pixels);
  });

  it("occludes a far box even if drawn last, with no gap where two cubes meet", () => {
    const r = cube();
    const before = r.pixels.slice();
    r.box(1, 1, 12, 4, 4, 1, INK.lamp);
    expect(r.pixels).toEqual(before);
    const wall = new Raster(24, 12);
    for (const x of [0, 12]) wall.box(x, 0, 0, 12, 12, 12, INK.iron);
    expect(wall.pixels.every(Boolean)).toBe(true);
  });

  it("shows a stable opaque room after a resize, including narrow stages", () => {
    for (const place of ["fell","salt","hall"] as const) {
      const first = room(place, 288, 84);
      expect(room(place, 204, 84).pixels.every(Boolean)).toBe(true);
      expect(first.pixels.every(Boolean)).toBe(true);
      expect(room(place, 288, 84).pixels).toEqual(first.pixels);
    }
    for (const [r, stands] of [[entrance(224,168), INK.brass], [chamber(224,168,"fell"), INK.oak], [chamber(224,168,"salt"), INK.brass], [chamber(224,168,"hall"), INK.brass]] as const) {
      expect(r.pixels.every(Boolean)).toBe(true);
      expect(r.pixels).toContain(INK.lamp);
      expect(r.pixels).toContain(stands);
    }
  });

  it("varies the rock between adjacent blocks without changing its seam or status", () => {
    const block = (index: number) => courseStone({ place: "hall", face: "roots-metal", index, frozen: true });
    const a = block(0), b = block(1);
    expect(a.pixels).not.toEqual(b.pixels);
    for (const ink of [INK.rootsMetal, INK.rime]) {
      const marks = (r: Raster) => r.pixels.flatMap((p,i) => p === ink ? [i] : []);
      expect(marks(a).length).toBeGreaterThan(5);
      expect(marks(a)).toEqual(marks(b));
    }
  });

  it("steps through the skin for darkness, hit flash and petrification", () => {
    expect(stageInk(INK.coat, 0)).toBe(INK.coat);
    expect(stageInk(INK.coat, -4)).toBe(ramp(INK.coat)[6]);
    expect(stageInk(INK.coat, "flash")).toBe(INK.rime);
    expect(ramp(INK.stone)).toContain(stageInk(INK.coat, "stone"));
    expect(stageInk(INK.coal, "stone")).not.toBe(stageInk(INK.lamp, "stone"));
  });

  it("keeps live tiles intact until the texture sheet is flushed, including successive resized rooms", () => {
    const sheet = new Sheet();
    const uploads: number[][] = [];
    const upload = (x: number, y: number) => { uploads.push([x, y]); };
    const original = { width: 288, height: 84 };
    const actor = { width: 48, height: 37 };
    expect(sheet.locate(original, upload)).toEqual([0, 0]);
    expect(sheet.locate(actor, upload)).toEqual([288, 0]);
    expect(sheet.locate(original, upload)).toEqual([0, 0]);
    expect(uploads).toHaveLength(2);
    for (let i = 1; i < 6; i++) expect(sheet.locate({ width: 288 + i, height: 84 }, upload)).toEqual([0, 84*i]);
    expect(sheet.locate({ width: 300, height: 84 }, upload)).toBeNull();
    expect(sheet.locate(actor, upload)).toEqual([288, 0]);
    expect(uploads).toHaveLength(7);
    sheet.clear();
    expect(sheet.locate(actor, upload)).toEqual([0, 0]);
    expect(uploads).toHaveLength(8);
  });

  it("turns both axes of a block floor, and reflects solids before the camera", () => {
    const cube = new Model();
    cube.add(INK.stone, 0,0,0, 12,12,12);
    const a = cube.project(), b = cube.project(true);
    // Reflection of a symmetrical solid leaves its lit faces on the same sides.
    expect([a.w,a.h]).toEqual([20,21]);
    expect(b.pixels).toEqual(a.pixels);
    const crown = (x: number) => a.pixels.findIndex((ink, i) => i%a.w===x && ink !== "");
    expect(crown(7)).toBeLessThan(crown(1));
    expect(crown(7)).toBeLessThan(crown(18));
    const wren = figure("hero");
    const tall = onGrid("hero","idle",2*wren.h);
    expect(Math.abs(tall.h-2*wren.h)).toBeLessThanOrEqual(2);
    expect(tall.pixels.some((ink,i) => i%2 && ink && ink!==tall.pixels[i-1])).toBe(true);
  });

  it("distinguishes the folk and beasts by silhouette even without their skins", () => {
    for (const group of [
      ["hero","household","tender","tender2","bearer","toll","hornblower","hod","watch","maren","foreman","noonman","delver","hallminer","stowe"],
      ["wolf","dam","bear","thaw","gnawer","hound","hungry","thief"],
    ]) {
      const silhouettes = group.map(key => {
        const r = figure(key);
        return [r.w, r.h, r.pixels.map(p => p ? 1 : 0).join("")].join("/");
      });
      expect(new Set(silhouettes).size).toBe(group.length);
    }
  });

  it("casts local light across joints and darkens only the sheltered edge", () => {
    const wall = (lit: boolean) => {
      const r = new Raster(40,32,{x:0,y:10,cell:12});
      if (lit) r.lamp(4,6,-1,11);
      r.box(0,0,0,36,12,6,INK.granite);
      return r;
    };
    const dark = wall(false), lit = wall(true);
    const at = (x: number, y: number) => (31-y)*40+x;
    expect(lit.pixels[at(4,15)]).not.toBe(dark.pixels[at(4,15)]);
    expect(lit.pixels[at(26,9)]).toBe(dark.pixels[at(26,9)]);
    dark.box(6,0,-6,6,12,6,INK.granite);
    const before = dark.pixels.slice();
    dark.contact();
    expect(dark.pixels).not.toEqual(before);
    expect(dark.pixels[at(28,8)]).toBe(before[at(28,8)]);
  });

  it("fits an oversize room in the sheet without losing border texels", () => {
    const r = room("salt", 1267, 83);
    const count = new Uint8Array(r.w*r.h);
    const sheet = new Sheet();
    const tiles = partitions(r.w,r.h);
    expect(tiles).toHaveLength(3);
    for (const part of tiles) {
      const upload = () => {};
      if (!sheet.locate(part,upload)) sheet.clear();
      expect(sheet.locate(part,upload)).not.toBeNull();
      for (let j=0;j<part.height;j++) for (let i=0;i<part.width;i++) {
        const k = (part.y+j)*r.w+part.x+i;
        count[k] = count[k]!+1;
      }
    }
    expect(count.every(n => n===1)).toBe(true);
    expect(r.pixels.every(Boolean)).toBe(true);
    expect(partitions(512,1025).map(p=>p.height)).toEqual([512,512,1]);
  });

  // Found 2026-12-23: after a fight on the meadow one stood in the blue rock of Act 2, between the pillars of Act 3.
  it("shows the room after a fight in the rock of its own act", () => {
    const inks = (p: "fell" | "salt" | "hall") => chamber(224,168,p).pixels;
    const has = (pixels: readonly (string | null)[], ink: string) => { const r = ramp(ink); return pixels.filter(v => v !== null && r.includes(v)).length; };
    expect(has(inks("fell"), INK.folk)).toBeGreaterThan(1000);
    expect(has(inks("fell"), INK.tile)).toBe(0);
    expect(has(inks("salt"), INK.slate)).toBeGreaterThan(1000);
    expect(has(inks("hall"), GROUND.hall.top)).toBeGreaterThan(1000);
    expect(has(inks("hall"), INK.slate)).toBeLessThan(has(inks("salt"), INK.slate)/4);
  });

  it("keeps the entrance lights beside Wren and the reward pillars outside the five upgrade tiles", () => {
    for (const [w,h] of [[1024,768],[1440,900]] as const) {
      const title = entrance(Math.round(168*w/h),168);
      const hero = onGrid("hero","idle",Math.round(168*titleHero.height));
      const left = Math.round(title.w*titleHero.x-hero.w/2);
      const lamps = title.pixels.flatMap((ink,i) => ink===INK.lamp ? [i%title.w] : []);
      expect(lamps.some(x=>x<left)).toBe(true);
      expect(lamps.some(x=>x>left+hero.w)).toBe(true);
      expect(lamps.filter(x=>x>=left-1 && x<=left+hero.w+1)).toEqual([]);
      const reward = chamber(Math.round(168*w/(h-36)),168,"salt");
      const margin = (w-(5*150+4*10+4))*reward.w/(2*w);
      const posts = reward.pixels.flatMap((ink,i) =>
        ramp(INK.tile).includes(ink) || ink===INK.lamp ? [i%reward.w] : []);
      expect(posts.length).toBeGreaterThan(20);
      expect(posts.every(x=>x<margin || x>reward.w-margin-1)).toBe(true);
    }
  });

  it("leaves the map heading and healing plate a clear sky", () => {
    for (const home of [true,false]) {
      const sky = section(home);
      for (let y=0;y<14;y++) {
        const at = y*sky.w;
        expect(new Set(sky.pixels.slice(at+75,at+173))).toEqual(new Set([RUN.sky]));
      }
    }
  });
});
