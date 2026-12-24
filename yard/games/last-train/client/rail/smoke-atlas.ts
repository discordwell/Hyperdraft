// Little painted rolls of smoke. The lit scallops face the wind, the shade curls underneath.
import { CanvasSource, Rectangle, Texture } from "pixi.js";
import { DRAW, NIGHT, PAINT } from "../skin.tsx";

type Brush = CanvasRenderingContext2D;
const rolls = [
  "M12 87 C0 69 9 49 29 46 C28 25 52 12 72 21 C89 -1 125 8 134 30 C162 22 185 36 185 57 C201 75 180 101 156 98 C146 119 116 119 106 110 C90 127 55 123 49 106 C30 112 12 102 12 87Z",
  "M6 75 Q4 50 27 48 C28 21 50 9 69 16 C95 0 133 15 132 39 C171 16 199 46 181 73 C190 93 165 106 141 100 C127 120 98 126 77 108 C57 119 36 113 33 97 Q7 99 6 75Z",
  "M8 77 C3 55 16 37 41 39 C43 17 71 0 99 16 C118 3 146 16 150 38 C172 33 193 46 184 67 C190 86 179 100 156 96 C145 115 125 118 104 111 C80 130 45 112 45 103 C26 107 11 96 8 77Z",
];

function wash(c: Brush, path: string, color: string | CanvasGradient, alpha = 1) {
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.fill(new Path2D(path));
  c.globalAlpha = 1;
}

function roll(c: Brush, shape: number, light: string, middle: string, shade: string) {
  const cloud = new Path2D(rolls[shape]!);
  const tone = c.createLinearGradient(93, 15, 107, 120);
  tone.addColorStop(0, light);
  tone.addColorStop(0.45, middle);
  tone.addColorStop(0.79, shade);
  tone.addColorStop(1, middle);
  c.fillStyle = tone;
  c.fill(cloud);
  c.save();
  c.clip(cloud);
  const turn = (x: number, y: number, r: number) => {
    const side = c.createRadialGradient(x - r * 0.6, y - r * 0.7, 0, x, y, r);
    side.addColorStop(0, light);
    side.addColorStop(0.7, middle);
    side.addColorStop(1, middle);
    c.globalAlpha = 0.72;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = side;
    c.fill();
    c.save();
    c.translate(x, y);
    c.scale(r / 40, r / 40);
    wash(c, "M-39 7 C-47 -28 -5 -58 28 -29 Q-2 -42 -21 -18 Q-13 -35 8 -34 Q-29 -33 -39 7", light, 0.5);
    wash(c, "M-34 -2 Q-23 -31 10 -25 Q-21 -24 -34 -2", light, 0.32);
    c.restore();
  };
  turn(144, 59, 42);
  turn(100 - 9 * shape, 46, 42);
  turn(58 + 8 * shape, 63, 33);
  turn(32, 79, 29);
  wash(c, "M-8 102 Q12 80 33 90 Q52 62 83 76 Q119 51 140 67 Q168 43 198 68 L200 125 H0Z", shade, 0.27);
  wash(c, "M24 111 Q51 123 80 95 Q77 103 66 108 Q88 101 102 103 Q135 111 159 82 Q155 91 146 98 L195 72 V137 H12Z", light, 0.26);
  c.globalCompositeOperation = "destination-in";
  const tail = c.createLinearGradient(52, 60, 185, 60);
  tail.addColorStop(0, light);
  tail.addColorStop(1, "transparent");
  c.fillStyle = tail;
  c.fillRect(0, 0, 192, 128);
  c.restore();
}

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
  const puffs = (row: number, light: string, mid: string, shade: string) =>
    rolls.map((_, i) => tile(i * 208, row * 140, 192, 128, () => roll(c, i, light, mid, shade)));
  const smoke = {
    1: puffs(0, DRAW.paper, DRAW.wash, NIGHT[1].sky),
    2: puffs(1, DRAW.white, PAINT.ash, DRAW.line),
    3: puffs(2, DRAW.hide, DRAW.steel, NIGHT[3].low),
  };
  const steam = puffs(3, DRAW.white, DRAW.white, DRAW.steel);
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
