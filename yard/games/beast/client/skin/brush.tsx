// The hand that paints the places: the strokes the walls (world.ts) and the things that stand before them
// (low-security.tsx, machine.tsx) are made of, and the inks of the Deep Cells. Plain 2D canvas, no three.

import { useLayoutEffect, useRef } from "react";

export type Pen = CanvasRenderingContext2D;
export type Inks = { readonly deep: string; readonly steel: string; readonly light: string; readonly signal: string };
type Paint = string | CanvasGradient;
type At = readonly [x: number, y: number];

/** The Deep Cells: their dark, their steel, their lamps and their warning paint. */
export const DEEP_CELLS: Inks = { deep: "#071626", steel: "#245069", light: "#4af3ff", signal: "#ff973e" };

export function brush(paint: Pen, inks: Inks) {
  const { deep, signal } = inks;
  function rect(left: number, top: number, width: number, height: number, color: Paint): void {
    paint.fillStyle = color;
    paint.fillRect(left, top, width, height);
  }
  /** A gradient down from `top` to `bottom`, its colours evenly apart. */
  function shade(top: number, bottom: number, ...colors: string[]): CanvasGradient {
    return blend(0, top, 0, bottom, colors);
  }
  /** A gradient across, as `shade` is down. */
  function across(left: number, right: number, ...colors: string[]): CanvasGradient {
    return blend(left, 0, right, 0, colors);
  }
  function blend(x0: number, y0: number, x1: number, y1: number, colors: readonly string[]): CanvasGradient {
    const gradient = paint.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
    return gradient;
  }
  /** Light about a point, added to what is under it; `color` with its strength, as #rrggbbaa. */
  function glow(left: number, top: number, width: number, height: number, color: string): void {
    paint.save();
    paint.translate(left, top);
    paint.scale(width, height);
    const gradient = paint.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    paint.globalCompositeOperation = "lighter";
    rect(-1, -1, 2, 2, gradient);
    paint.restore();
  }
  function text(value: string, left: number, top: number, size: number, color: string): void {
    paint.fillStyle = color;
    paint.font = `900 ${size}px Arial, sans-serif`;
    paint.textAlign = "center";
    paint.fillText(value, left, top);
  }
  function caution(left: number, top: number, width: number, height: number): void {
    paint.save();
    paint.beginPath();
    paint.rect(left, top, width, height);
    paint.clip();
    paint.translate(left, top);
    rect(0, 0, width, height, deep);
    paint.transform(1, 0, -0.65, 1, 0, 0);
    for (let offset = height * -0.4; offset < width + height; offset += height * 1.55) rect(offset, 0, height * 0.8, height, signal);
    paint.restore();
  }
  /** A flat shape through its points. */
  function shape(color: Paint, ...points: readonly At[]): void {
    paint.fillStyle = color;
    paint.beginPath();
    for (const [x, y] of points) paint.lineTo(x, y);
    paint.closePath();
    paint.fill();
  }
  function round(left: number, top: number, width: number, height: number, radius: number, color: Paint): void {
    paint.fillStyle = color;
    paint.beginPath();
    paint.roundRect(left, top, width, height, radius);
    paint.fill();
  }
  function oval(x: number, y: number, rx: number, ry: number, color: Paint): void {
    paint.fillStyle = color;
    paint.beginPath();
    paint.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint.fill();
  }
  function stroke(color: Paint, width: number, ...points: readonly At[]): void {
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.lineCap = paint.lineJoin = "round";
    paint.beginPath();
    for (const [x, y] of points) paint.lineTo(x, y);
    paint.stroke();
  }
  /** What `draw` paints, inside `path` alone. */
  function within(path: Path2D, draw: () => void): void {
    paint.save();
    paint.clip(path);
    draw();
    paint.restore();
  }
  return { rect, shade, across, glow, text, caution, shape, round, oval, stroke, within };
}
export type Brush = ReturnType<typeof brush>;

/** The most pixels a painted thing has to a CSS pixel: more is not seen, and costs memory. */
const SHARPEST = 2;

/** A picture `w` by `h` painted by `draw`, in CSS pixels, as sharp as the screen. `of` names all it is painted from. */
export function Painted(props: { readonly w: number; readonly h: number; readonly of: string; readonly draw: (b: Brush, pen: Pen) => void }) {
  const el = useRef<HTMLCanvasElement>(null);
  const { w, h, of, draw } = props;
  const k = Math.min(SHARPEST, globalThis.devicePixelRatio || 1);
  useLayoutEffect(() => {
    const pen = el.current?.getContext("2d");
    if (pen == null) return;
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.clearRect(0, 0, w, h);
    draw(brush(pen, DEEP_CELLS), pen);
    // `draw` is new at every render; what it paints is named by the rest.
  }, [w, h, k, of]);
  return <canvas ref={el} width={Math.round(w * k)} height={Math.round(h * k)} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none" }} />;
}
