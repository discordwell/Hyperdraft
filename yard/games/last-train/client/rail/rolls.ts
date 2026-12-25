// Little painted rolls of smoke. The lit scallops face the wind, the shade curls underneath. Drawn for the stage
// (smoke-atlas.ts) and for her engine where it stands in a page's own picture (idles.tsx), so nothing of the stage's is read here.
import { DRAW, NIGHT, PAINT } from "../skin.tsx";

export type Brush = CanvasRenderingContext2D;
/** The three shapes, on 192 by 128. */
export const ROLLS = [
  "M12 87 C0 69 9 49 29 46 C28 25 52 12 72 21 C89 -1 125 8 134 30 C162 22 185 36 185 57 C201 75 180 101 156 98 C146 119 116 119 106 110 C90 127 55 123 49 106 C30 112 12 102 12 87Z",
  "M6 75 Q4 50 27 48 C28 21 50 9 69 16 C95 0 133 15 132 39 C171 16 199 46 181 73 C190 93 165 106 141 100 C127 120 98 126 77 108 C57 119 36 113 33 97 Q7 99 6 75Z",
  "M8 77 C3 55 16 37 41 39 C43 17 71 0 99 16 C118 3 146 16 150 38 C172 33 193 46 184 67 C190 86 179 100 156 96 C145 115 125 118 104 111 C80 130 45 112 45 103 C26 107 11 96 8 77Z",
];

export function wash(c: Brush, path: string, color: string | CanvasGradient, alpha = 1) {
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.fill(new Path2D(path));
  c.globalAlpha = 1;
}

export function roll(c: Brush, shape: number, light: string, middle: string, shade: string) {
  const cloud = new Path2D(ROLLS[shape]!);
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

/** Its light, its middle and its shade in each act's night. */
export const SMOKE: Readonly<Record<1 | 2 | 3, readonly [string, string, string]>> = {
  1: [DRAW.paper, DRAW.wash, NIGHT[1].sky],
  2: [DRAW.white, PAINT.ash, DRAW.line],
  3: [DRAW.hide, DRAW.steel, NIGHT[3].low],
};
