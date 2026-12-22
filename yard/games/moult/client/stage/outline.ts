// A figure with no picture yet: the plain dark outline of the animal it is, drawn once on a canvas of its own.

import { TALL } from "./pictures.ts";

type Outline = { readonly canvas: HTMLCanvasElement; readonly w: number; readonly h: number; readonly foot: readonly [number, number]; readonly tall: number };
const made = new Map<string, Outline>();

const WASP = new Set(["hornet", "ked"]);
const STANDS = new Set(["squire", "annis", "hero", "cast"]);
const SNAIL = new Set(["wallfish"]);

/** The outline for a picture's name (`foe/<id>/<pose>`): the same for each of its poses. */
export function standIn(pic: string): Outline {
  const id = pic.split("/")[1] ?? "";
  const key = pic.startsWith("foe/") ? id : pic.split("/")[0]!;
  const had = made.get(key);
  if (had !== undefined) return had;
  const up = STANDS.has(key), w = up ? 300 : 620, h = up ? 520 : 400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#20282b";
  c.strokeStyle = "#20282b";
  c.lineCap = "round";
  c.lineJoin = "round";
  const limb = (pts: readonly number[], wide: number): void => {
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!);
    c.stroke();
  };
  const round = (x: number, y: number, rx: number, ry: number, turn = 0): void => { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); c.fill(); };
  if (up) {
    round(140, 58, 34, 44, -0.1);
    round(158, 200, 74, 112, 0.05);
    limb([130, 290, 104, 400, 92, 506, 62, 512], 44);
    limb([184, 290, 206, 400, 220, 506, 190, 512], 44);
    limb([112, 140, 60, 220, 34, 300], 30);
  } else if (SNAIL.has(key)) {
    round(380, 190, 178, 176);
    round(250, 350, 236, 44);
    round(86, 290, 60, 74, 0.5);
    limb([70, 240, 36, 130], 14);
    limb([104, 236, 96, 120], 14);
  } else if (WASP.has(key)) {
    round(170, 150, 60, 56);
    round(290, 160, 88, 70);
    round(470, 220, 126, 62, 0.35);
    limb([300, 120, 470, 40, 600, 60], 30);
    for (const x of [240, 290, 340]) limb([x, 210, x - 50, 300, x - 30, 392], 12);
  } else {
    round(400, 170, 196, 128, 0.04);
    round(196, 206, 84, 74);
    round(108, 236, 52, 46);
    limb([80, 260, 34, 290, 50, 316], 16);
    limb([92, 204, 50, 140, 20, 146], 8);
    for (const [x, y] of [[190, 260], [320, 280], [460, 270]] as const) limb([x, y, x - 66, 320, x - 84, 392], 18);
    for (const [x, y] of [[240, 260], [400, 280], [540, 250]] as const) limb([x, y, x + 60, 330, x + 78, 392], 18);
  }
  const out: Outline = { canvas, w, h, foot: [0.5, 0.985], tall: 1 };
  made.set(key, out);
  return out;
}
export const tallOf = (foe: string): number => TALL[foe.replaceAll("_", "-")] ?? 0.8;
