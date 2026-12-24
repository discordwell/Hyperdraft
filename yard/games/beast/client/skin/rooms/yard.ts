// What the Yard's places out of doors have in common (2026-12-23): the hall's own night over them, its stars, its moon and the
// town past the fence.
import type { Brush, Pen } from "../brush.ts";
import { disc } from "./strokes.ts";

/** The moon, where the yard's hall has it. */
const MOON = { x: 470, y: 216, r: 76 } as const;

/** A sky from the top down to `foot`, its colours evenly apart, and `count` stars in it, fewer the lower. */
export function sky(b: Brush, pen: Pen, random: () => number, foot: number, count: number, ...colors: string[]): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, foot, ...colors));
  pen.fillStyle = "#ffffff8c";
  pen.beginPath();
  for (let k = 0; k < count; k++) { const x = random() * 3840 - 1920, y = random() * foot * 0.6, r = random() > 0.85 ? 3.4 : 2; pen.rect(x, y, r, r); }
  pen.fill();
}
/** The town past the fence, along a sky's foot, lower where there is less sky, with a light on here and there. */
export function town(b: Brush, pen: Pen, random: () => number, foot: number, dark: string, light: string): void {
  const lit: (readonly [number, number])[] = [];
  pen.fillStyle = dark;
  pen.beginPath();
  for (let x = -1920; x < 1920;) {
    const w = 58 + random() * 60, h = (70 + random() * 170) * Math.min(1, foot / 360);
    pen.rect(x, foot - h, w + 1, h);
    for (let y = foot - h + 14; y < foot - 20; y += 24) for (let at = x + 10; at < x + w - 12; at += 22) if (random() > 0.72) lit.push([at, y]);
    x += w;
  }
  pen.fill();
  pen.fillStyle = light;
  pen.beginPath();
  for (const [x, y] of lit) pen.rect(x, y, 11, 7);
  pen.fill();
}
/** The hall's night: its sky, its moon, its town; `moon`: how far down that stands. */
export function night(b: Brush, pen: Pen, random: () => number, foot: number, moon: number = MOON.y): void {
  sky(b, pen, random, foot, 260, "#111a32", "#254a62", "#4c8a96");
  b.glow(MOON.x, moon, 330, 330, "#ffe4c538");
  disc(pen, MOON.x, moon, MOON.r, "#ffefd6");
  town(b, pen, random, foot, "#1d3a50", "#ffc385");
}
