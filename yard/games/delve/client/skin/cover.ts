// The game's cover (games/delve/cover.webp), the first thing the shelf shows of it: a photograph of its own figures, so that
// who stands on it is who one plays. 2026-12-23, as asked: at night, Wren before her house; what no lamp reaches is down in
// the blue, the moon edges her and the roof, the windows lie on the grass, and her lamp finds the wolf. No words: the shelf
// writes the title. It is read on a tile 320 wide. The file is this picture, five of its pixels to a cell.

import { INK as I } from "../skin.tsx";
import { Scene, seen, type Behind, type Eye, type Light } from "./eye.ts";
import { fir, house } from "./land.ts";
import { noise, type Raster, type V3 } from "./voxels.ts";

const W = 240, H = 150;
const EYE: Eye = { at: [10,35,-186], to: [10,19,0], high: 52 };
/** Behind her head, which is seen against it. */
const MOON: V3 = [-20,38,150], MOON_WIDE = 88;
const BEHIND: Behind = [I.deep, I.unread, I.pine, I.hill];
const LIGHT: Light = { dark: 6, moon: { at: MOON, ink: I.moon } };

/** What the pages' painters (land.ts) draw on, laid into a scene. */
function into(s: Scene): Pick<Raster, "box" | "lives"> {
  return { box: (x, y, z, w, h, d, ink, grain, light) => { s.box(ink, [x+w/2,y+h/2,z+d/2], [w,h,d], grain, light); }, lives: () => {} };
}

/** The row she lays, in front of all: blocks, and in some of them ore that glows. */
function row(s: Scene) {
  const u = 6.4, z = -34;
  for (let i = 0; i < 12; i++) {
    const x = -34+i*u*1.14;
    s.box(i%3 ? I.stone : I.slateLight, [x,u/2,z], [u,u,u], "rock", noise(i, 3)%2);
    if (![3,4,8].includes(i)) continue;
    for (const [a, b, size] of [[-.2,.12,.3],[.12,-.1,.34],[.26,.22,.2]] as const) s.box(I.bluesilver, [x+a*u,u/2+b*u,z-u/2-.3], [size*u,size*u,1.4], "glass");
    s.lamp([x,u/2,z-u/2-3], 8, 6, { ink: I.bluesilver });
  }
}

export function cover(): Raster {
  const s = new Scene(), land = into(s) as Raster;
  s.level(I.hill, 0, { unit: 8, reach: 300 }).ridge(I.pine, 280, 22).halo(MOON, MOON_WIDE, I.moon);
  for (let i = 0; i < 40; i++) {
    const x = noise(i, 9)%250-90, y = 48+noise(i, 4)%60;
    if (Math.hypot(x+30, y-50) >= 62) s.box(i%5 ? I.mist : I.moon, [x,y,230], [1.1,1.1,1], "glass");
  }
  house(land, 7,0,62, 1.6);
  for (const x of [14.2,31.8]) s.lamp([x,10,60], 80, 24, { toward: [0,-.5,-1], half: 11, pane: true, ink: I.amber });
  fir(land, -84,0,90, 5, 1); fir(land, 62,0,96, 5, 3); fir(land, 96,0,120, 6, 4);
  s.her({ yaw: 14, look: 30, hx: 11, hy: 11, ta: 14 }, { lead: { kind: "pick" } }, { at: [-12,0,0] });
  // On her face, which is what is read first.
  s.lamp([-3,29,-22], 28, 15);
  s.figure("enemy/delve_wolf", "attack", [46.5,0,-10], [-1,0,-.35], 1.05);
  s.lamp([-7,33,-14], 110, 10, { toward: [46,-14,-2], half: 11 }).beam([-7,31.5,-8], [41,17,-14], 22, I.lamp);
  row(s);
  const parts = seen(s, EYE, { w: W, h: H, tall: H, under: 0 }, BEHIND, LIGHT);
  for (;;) {
    const next = parts.next();
    if (next.done) return next.value;
  }
}
