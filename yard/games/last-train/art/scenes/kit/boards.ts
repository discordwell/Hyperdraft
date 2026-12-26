// Letters on a board: a banner, a sign over a door, a name sticker. The words are drawn in the game's own type and
// then stand on the stage as any other thing does, in its light.

import * as THREE from "three";
import type { Face } from "./faces.ts";
import type { Solid } from "./solids.ts";

export type Board = {
  /** Its lines, from the top. */
  readonly words: readonly string[];
  /** Metres. */
  readonly w: number;
  readonly h: number;
  readonly ground: string;
  readonly letters: string;
  /** How high a line of type is, metres. */
  readonly size: number;
  /** A line round the inside of the board. */
  readonly border?: { readonly color: string; readonly in: number; readonly wide: number };
  /** The type: tall and narrow as a painted sign, or the game's own words. How wide it is drawn, 1 as it is cut. */
  readonly face?: Face;
  readonly wide?: number;
  readonly space?: number;
};

/** Px of a board for each of its metres. */
const FINE = 900;

export function board(b: Board, fine = FINE): THREE.Texture {
  const c = document.createElement("canvas");
  [c.width, c.height] = [Math.round(b.w * fine), Math.round(b.h * fine)];
  const pen = c.getContext("2d")!;
  pen.scale(fine, fine);
  pen.fillStyle = b.ground;
  pen.fillRect(0, 0, b.w, b.h);
  if (b.border !== undefined) {
    pen.strokeStyle = b.border.color;
    pen.lineWidth = b.border.wide;
    pen.strokeRect(b.border.in, b.border.in, b.w - 2 * b.border.in, b.h - 2 * b.border.in);
  }
  pen.fillStyle = b.letters;
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  // Type is set at 100 px and brought down: a font a fraction of a pixel high is set badly.
  pen.font = `${b.face === "words" ? 700 : 400} 100px ${b.face ?? "sign"}`;
  // Words too long for the board are set smaller, all of them.
  const room = b.w - 2 * ((b.border?.in ?? 0) + (b.border?.wide ?? 0)) - b.size * 0.3;
  pen.letterSpacing = `${(b.space ?? 0) * 100}px`;
  const size = Math.min(b.size, ...b.words.map((line) => (room * 100) / (pen.measureText(line).width * (b.wide ?? 1))));
  const k = size / 100;
  const lead = size * 1.02;
  const top = (b.h - lead * b.words.length) / 2;
  b.words.forEach((line, i) => {
    pen.save();
    // A line's tails hang lower than its heads stand high: two lines or more are set so that both leave the same room.
    pen.translate(b.w / 2, top + lead * (i + 0.5) + size * (b.words.length > 1 ? 0.28 : 0.35));
    pen.scale(k * (b.wide ?? 1), k);
    pen.fillText(line, 0, 0);
    pen.restore();
  });
  const map = new THREE.CanvasTexture(c);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  return map;
}

/** Anything drawn flat by hand, `w` by `h` metres. */
export function drawing(w: number, h: number, draw: (pen: CanvasRenderingContext2D) => void, fine = FINE): THREE.Texture {
  const c = document.createElement("canvas");
  [c.width, c.height] = [Math.round(w * fine), Math.round(h * fine)];
  const pen = c.getContext("2d")!;
  pen.scale(fine, fine);
  draw(pen);
  const map = new THREE.CanvasTexture(c);
  map.minFilter = THREE.LinearFilter;
  map.generateMipmaps = false;
  return map;
}

/** One letter of a sign that stands by itself, `tall` metres high: its body, and where the bulbs go along the middle of its strokes, `apart` metres from each other. `narrow`: how wide it is drawn, 1 as it is cut. */
export function letter(char: string, tall: number, face: Face, apart: number, narrow = 1): { readonly wide: number; readonly body: (thick: number, by: number) => Solid; readonly bulbs: readonly (readonly [x: number, y: number])[] } {
  const px = 130;
  const c = document.createElement("canvas");
  const pen = c.getContext("2d", { willReadFrequently: true })!;
  const font = `${face === "words" ? 700 : 400} ${px * 1.4}px ${face}`;
  pen.font = font;
  const size = pen.measureText(char);
  const pad = 26;
  const [w, h] = [Math.ceil((size.actualBoundingBoxLeft + size.actualBoundingBoxRight) * narrow) + 2 * pad, Math.ceil(size.actualBoundingBoxAscent + size.actualBoundingBoxDescent) + 2 * pad];
  [c.width, c.height] = [w, h];
  pen.font = font;
  pen.setTransform(narrow, 0, 0, 1, pad, pad);
  pen.fillText(char, size.actualBoundingBoxLeft, size.actualBoundingBoxAscent);
  pen.setTransform(1, 0, 0, 1, 0, 0);
  const a = pen.getImageData(0, 0, w, h).data;
  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3]! > 127;
  const edge: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) edge.push([x, y]);
  const far = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let least = Infinity;
      for (const [ex, ey] of edge) least = Math.min(least, (x - ex) ** 2 + (y - ey) ** 2);
      far[y * w + x] = Math.sqrt(least) * (inside(x, y) ? -1 : 1);
    }
  // A letter's own height is what its box holds, so that round ones and straight ones stand on one line.
  const m = tall / (h - 2 * pad);
  const at = (x: number, y: number): number => {
    const [u, v] = [Math.max(0, Math.min(w - 1.01, x / m + w / 2)), Math.max(0, Math.min(h - 1.01, h - pad - y / m))];
    const [i, j] = [u | 0, v | 0];
    const [fu, fv] = [u - i, v - j];
    const p = j * w + i;
    return ((far[p]! * (1 - fu) + far[p + 1]! * fu) * (1 - fv) + (far[p + w]! * (1 - fu) + far[p + w + 1]! * fu) * fv) * m;
  };
  const middle: [number, number, number][] = [];
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      const d = far[y * w + x]!;
      if (d > -5) continue;
      let higher = 0;
      for (const [i, j] of [[2, 0], [0, 2], [2, 2], [2, -2]] as const) if (far[(y + j) * w + x + i]! >= d + 0.9 && far[(y - j) * w + x - i]! >= d + 0.9) higher++;
      if (higher > 0) middle.push([(x - w / 2) * m, (h - pad - y) * m, d]);
    }
  const bulbs: [number, number][] = [];
  for (const [x, y] of middle) if (bulbs.every(([i, j]) => Math.hypot(i - x, j - y) > apart)) bulbs.push([x, y]);
  const wide = (w - 2 * pad) * m;
  return {
    wide,
    body: (thick, by) => ({
      d: (x, y, z) => {
        const [e, f] = [at(x, y) - by, Math.abs(z) - thick / 2];
        return Math.max(e, f);
      },
      lo: [-wide / 2 - by, -by, -thick / 2],
      hi: [wide / 2 + by, tall + by, thick / 2],
      soft: 0.01,
    }),
    bulbs,
  };
}
