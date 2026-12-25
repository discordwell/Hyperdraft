// The pictures the stage's smoke, steam, sparks and light are made of: rolls.ts's rolls, and what glows.
import { CanvasSource, Rectangle, Texture } from "pixi.js";
import { DRAW, PAINT } from "../skin.tsx";
import { ROLLS, SMOKE, type Brush, roll, wash } from "./rolls.ts";

function halo(c: Brush, color: string) {
  for (let i = 58; i > 0; --i) {
    c.beginPath();
    c.arc(64, 64, i, 0, Math.PI * 2);
    c.globalAlpha = 0.001 + 0.15 * (1 - i / 58) ** 2;
    c.fillStyle = color;
    c.fill();
  }
  c.globalAlpha = 1;
}

export function smokeAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 560;
  const c = canvas.getContext("2d")!;
  const source = new CanvasSource({ resource: canvas, autoGenerateMipmaps: true });
  const frames: Texture[] = [];
  const tile = (x: number, y: number, w: number, h: number, draw: () => void) => {
    c.save();
    c.translate(x, y);
    draw();
    c.restore();
    const tex = new Texture({ source, frame: new Rectangle(x, y, w, h) });
    frames.push(tex);
    return tex;
  };
  const puffs = (row: number, [light, mid, shade]: readonly [string, string, string]) =>
    ROLLS.map((_, i) => tile(i * 208, row * 140, 192, 128, () => roll(c, i, light, mid, shade)));
  const smoke = {
    1: puffs(0, SMOKE[1]),
    2: puffs(1, SMOKE[2]),
    3: puffs(2, SMOKE[3]),
  };
  const steam = puffs(3, [DRAW.white, DRAW.white, DRAW.steel]);
  const soot = tile(625, 0, 192, 128, () => roll(c, 1, DRAW.wash, DRAW.soot, DRAW.line));
  const glow = tile(626, 140, 128, 128, () => halo(c, DRAW.lamp));
  const haze = tile(626, 280, 128, 128, () => halo(c, PAINT.bone));
  const spark = tile(628, 420, 64, 24, () => {
    wash(c, "M3 12 Q14 0 61 12 Q14 24 3 12", DRAW.lamp);
    wash(c, "M6 12 Q12 5 40 12 Q12 19 6 12", DRAW.white);
  });
  const beam = tile(760, 280, 256, 96, () => {
    const gradient = c.createLinearGradient(256, 0, 0, 0);
    gradient.addColorStop(0, DRAW.lamp);
    gradient.addColorStop(0.18, DRAW.lamp);
    gradient.addColorStop(1, "transparent");
    c.globalAlpha = 0.7;
    c.fillStyle = gradient;
    c.beginPath();
    c.moveTo(256, 48);
    c.lineTo(0, 0);
    c.lineTo(0, 96);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;
  });
  const flame = tile(837, 0, 128, 128, () => {
    halo(c, DRAW.lamp);
    wash(c, "M12 120 Q5 94 30 70 Q20 90 32 93 C28 61 76 46 73 5 C95 40 55 70 71 80 Q79 46 124 41 Q94 65 104 86 Q110 103 94 120Z", DRAW.devil, 0.92);
    wash(c, "M20 120 Q15 95 37 72 Q29 91 40 94 C37 66 77 51 77 18 C91 43 62 71 76 82 Q83 53 116 49 Q91 70 100 88 Q105 105 88 120Z", DRAW.lamp);
    wash(c, "M22 120 Q32 81 70 46 Q47 90 62 89 Q71 81 88 74 Q74 96 84 120Z", DRAW.white);
  });
  return {
    smoke, steam, soot, glow, haze, spark, beam, flame,
    destroy() {
      for (const t of frames) t.destroy();
      source.destroy();
    },
  };
}

/** The pictures smoke, steam, sparks and light are made of, made once a stage for all that burns on it. */
export type SmokeAtlas = ReturnType<typeof smokeAtlas>;
