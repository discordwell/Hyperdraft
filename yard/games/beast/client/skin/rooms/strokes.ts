// What more than one room's wall is painted with (skin/rooms/), over the places' own brush (../brush.ts).
import type { Pen } from "../brush.ts";
import { FLOOR } from "../room.ts";

export const TAU = Math.PI * 2;

export function disc(pen: Pen, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  pen.fillStyle = fill;
  pen.beginPath();
  pen.arc(x, y, r, 0, TAU);
  pen.fill();
}

/** Light on a round thing from up and left of its middle, its colours evenly apart. */
export function ball(pen: Pen, x: number, y: number, r: number, ...colors: readonly string[]): CanvasGradient {
  const g = pen.createRadialGradient(x - r * 0.32, y - r * 0.42, r * 0.05, x, y, r);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

/** What `draw` paints about a point, turned by `a` and `size` times as large. */
export function placed(pen: Pen, x: number, y: number, a: number, size: number, draw: () => void): void {
  pen.save();
  pen.translate(x, y);
  pen.rotate(a);
  pen.scale(size, size);
  draw();
  pen.restore();
}

/** A picture `w` by `h` for a wall to put down as often as it is wanted: that costs a part of painting it each time. */
export function small(w: number, h: number, draw: (pen: Pen) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  return canvas;
}

/** A lamp of a room: its middle, how far across and down its light reaches, and how much of it there is (1 is all). */
export type Lamp = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly full?: number };
/** How dark a wall falls away from its lamp: up by the ceiling, by its foot, and out at the picture's sides. */
export type Falls = { readonly top: number; readonly low: number; readonly side: number; readonly most: number };

/**
 * The dark the figures stand before (asked for, 2026-12-23): a pale thing, a plate and his words stand out in every room as
 * they do in the hall, so the lamp is left to the one thing on the wall and the rest falls away from it, most of all where
 * heads and plates are. `ink`: "r g b". It is painted small and stretched over the wall: strip by strip across all of it, it
 * was up to half a second of a room's first picture (2026-12-23).
 */
export function dusk(pen: Pen, ink: string, lamp: Lamp | readonly Lamp[], falls: Falls): void {
  const lamps = "x" in lamp ? [lamp] : lamp;
  const across = 160, step = 12, rows = Math.ceil(FLOOR / step), wide = 48;
  const dark = small(across, rows, (pen) => { for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * step, strip = pen.createLinearGradient(0, 0, across, 0), down = Math.min(1, Math.max(0, (y - 60) / 370)), low = down * down * (3 - 2 * down);
    for (let x = -1920; x <= 1920; x += wide) {
      const lit = Math.max(...lamps.map((l) => (l.full ?? 1) * Math.exp(-((((x - l.x) / l.w) ** 2 + ((y - l.y) / l.h) ** 2) ** 1.4)))), side = Math.min(1, Math.max(0, (Math.abs(x) - 900) / 900));
      strip.addColorStop((x + 1920) / 3840, `rgb(${ink} / ${((1 - lit) * Math.min(falls.most, falls.top + falls.low * low + falls.side * side)).toFixed(3)})`);
    }
    pen.fillStyle = strip;
    pen.fillRect(0, row, across, 1);
  } });
  pen.drawImage(dark, -1920, 0, 3840, rows * step);
}
