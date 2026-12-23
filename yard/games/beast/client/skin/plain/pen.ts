// A 2D canvas for where there is no page (cards.ts, the wiki's build): as much of one as a card's picture is put together
// with (paint.ts, compose.ts), and no more. Every path is a list of corners, filled three samples by three to a pixel.

type Ink = readonly [r: number, g: number, b: number, a: number];
type Corner = readonly [x: number, y: number];
type Line = { readonly at: Corner[]; shut: boolean };
type Matrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number];

const { ceil, cos, floor, hypot, max, min, round, sin } = Math;
const SAMPLES = 3;

/** "#rgb", "#rrggbb" or "#rrggbbaa", each part 0 to 255. */
function inkOf(color: string): Ink {
  const hex = color.length === 4 ? [...color.slice(1)].map((c) => c + c).join("") : color.slice(1);
  if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) throw new Error(`the plain pen draws in no colour ${color}`);
  const part = (at: number): number => parseInt(hex.slice(at, at + 2), 16);
  return [part(0), part(2), part(4), hex.length === 8 ? part(6) : 255];
}

/** Rings about a point, one ink running into the next. */
class Rings {
  private readonly stops: (readonly [share: number, ink: Ink])[] = [];
  private readonly x: number;
  private readonly y: number;
  private readonly from: number;
  private readonly to: number;
  constructor(x: number, y: number, from: number, to: number) {
    this.x = x;
    this.y = y;
    this.from = from;
    this.to = to;
  }
  addColorStop(share: number, color: string): void {
    this.stops.push([share, inkOf(color)]);
  }
  at(x: number, y: number): Ink {
    const share = (hypot(x - this.x, y - this.y) - this.from) / (this.to - this.from), next = this.stops.findIndex(([s]) => share <= s);
    if (next <= 0) return this.stops.at(next)![1];
    const [s0, a] = this.stops[next - 1]!, [s1, b] = this.stops[next]!, k = (share - s0) / (s1 - s0);
    const mixed = (n: 0 | 1 | 2 | 3): number => a[n] + (b[n] - a[n]) * k;
    return [mixed(0), mixed(1), mixed(2), mixed(3)];
  }
}

export class PlainPen {
  globalAlpha = 1;
  globalCompositeOperation: "source-over" | "source-in" = "source-over";
  fillStyle: string | Rings = "#000000";
  strokeStyle: string | Rings = "#000000";
  lineWidth = 1;
  /** Every line is round at its ends and its corners, as all of paint.ts's are. */
  lineCap = "round";
  lineJoin = "round";
  /** What is on it, four numbers a pixel, rows from the top: the colour 0 to 255, how much of it is there 0 to 1. */
  readonly data: Float32Array;
  private lines: Line[] = [];
  private last: Corner = [0, 0];
  private by: Matrix = [1, 0, 0, 1, 0, 0];
  private readonly kept: (readonly [Matrix, number, string | Rings, string | Rings, number])[] = [];

  readonly canvas: PlainCanvas;

  constructor(canvas: PlainCanvas) {
    this.canvas = canvas;
    this.data = new Float32Array(4 * canvas.width * canvas.height);
  }

  save(): void {
    this.kept.push([this.by, this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth]);
  }
  restore(): void {
    [this.by, this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth] = this.kept.pop()!;
  }
  translate(x: number, y: number): void {
    this.by = [this.by[0], this.by[1], this.by[2], this.by[3], ...this.on(x, y)];
  }
  rotate(turn: number): void {
    const [a, b, c, d, e, f] = this.by, k = cos(turn), s = sin(turn);
    this.by = [a * k + c * s, b * k + d * s, c * k - a * s, d * k - b * s, e, f];
  }

  beginPath(): void {
    this.lines = [];
  }
  moveTo(x: number, y: number): void {
    this.lines.push({ at: [this.on(x, y)], shut: false });
    this.last = [x, y];
  }
  lineTo(x: number, y: number): void {
    if (this.lines.length === 0) return this.moveTo(x, y);
    this.lines.at(-1)!.at.push(this.on(x, y));
    this.last = [x, y];
  }
  closePath(): void {
    const line = this.lines.at(-1);
    if (line !== undefined) line.shut = true;
  }
  rect(x: number, y: number, w: number, h: number): void {
    this.moveTo(x, y);
    for (const [a, b] of [[x + w, y], [x + w, y + h], [x, y + h]] as const) this.lineTo(a, b);
    this.closePath();
  }
  quadraticCurveTo(bentX: number, bentY: number, x: number, y: number): void {
    const [fromX, fromY] = this.last, steps = 16;
    for (let n = 1; n <= steps; n++) {
      const k = n / steps, l = 1 - k;
      this.lineTo(l * l * fromX + 2 * l * k * bentX + k * k * x, l * l * fromY + 2 * l * k * bentY + k * k * y);
    }
  }
  arc(x: number, y: number, r: number, from: number, to: number): void {
    this.ellipse(x, y, r, r, 0, from, to);
  }
  ellipse(x: number, y: number, wide: number, high: number, turn: number, from: number, to: number): void {
    const steps = max(10, ceil(Math.abs(to - from) * 8)), k = cos(turn), s = sin(turn);
    for (let n = 0; n <= steps; n++) {
      const a = from + ((to - from) * n) / steps, across = wide * cos(a), down = high * sin(a);
      this.lineTo(x + across * k - down * s, y + across * s + down * k);
    }
  }

  fill(): void {
    this.paint(this.lines.map(({ at }) => at), this.fillStyle);
  }
  /** Each piece of a line and a disc on each of its corners, all of them one way round, so that where they meet is filled once. */
  stroke(): void {
    const r = (hypot(this.by[0], this.by[1]) * this.lineWidth) / 2, parts: Corner[][] = [];
    for (const { at, shut } of this.lines) {
      const line = shut ? [...at, at[0]!] : at;
      for (const [k, [x, y]] of line.entries()) {
        parts.push(Array.from({ length: 14 }, (_, n) => [x + r * cos((n / 7) * Math.PI), y + r * sin((n / 7) * Math.PI)] as const));
        const [toX, toY] = line[k + 1] ?? [x, y], long = hypot(toX - x, toY - y);
        if (long < 1e-6) continue;
        const across = (-(toY - y) / long) * r, down = ((toX - x) / long) * r;
        parts.push([[x + across, y + down], [x - across, y - down], [toX - across, toY - down], [toX + across, toY + down]]);
      }
    }
    this.paint(parts, this.strokeStyle);
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    const was = this.lines;
    this.lines = [];
    this.rect(x, y, w, h);
    this.fill();
    this.lines = was;
  }

  createRadialGradient(_x: number, _y: number, from: number, x: number, y: number, to: number): Rings {
    const size = hypot(this.by[0], this.by[1]);
    return new Rings(...this.on(x, y), from * size, to * size);
  }
  clearRect(): void {
    this.data.fill(0);
  }
  createImageData(width: number, height: number): { readonly width: number; readonly height: number; readonly data: Uint8ClampedArray } {
    return { width, height, data: new Uint8ClampedArray(4 * width * height) };
  }
  putImageData({ data }: { readonly data: Uint8ClampedArray }): void {
    for (let k = 0; k < data.length; k++) this.data[k] = k % 4 === 3 ? data[k]! / 255 : data[k]!;
  }
  /** Another canvas of the same size, moved by whole pixels. */
  drawImage(from: PlainCanvas, x: number, y: number): void {
    const { width, height } = this.canvas, other = from.getContext().data, right = round(x), down = round(y);
    for (let j = max(0, down); j < min(height, height + down); j++)
      for (let i = max(0, right); i < min(width, width + right); i++) {
        const k = 4 * ((j - down) * width + i - right);
        if (other[k + 3]! > 0) this.put(4 * (j * width + i), other[k]!, other[k + 1]!, other[k + 2]!, other[k + 3]!);
      }
  }

  private on(x: number, y: number): Corner {
    const [a, b, c, d, e, f] = this.by;
    return [a * x + c * y + e, b * x + d * y + f];
  }

  /** Lays an ink on a pixel, `share` of it there. It runs a million times a picture, so it takes numbers and makes nothing. */
  private put(k: number, r: number, g: number, b: number, share: number): void {
    const { data } = this, own = share * this.globalAlpha, under = data[k + 3]!, over = this.globalCompositeOperation === "source-over";
    const all = over ? own + under * (1 - own) : own * under, rest = over ? under * (1 - own) : 0, whole = over ? all : own;
    if (whole <= 0) return;
    data[k] = (r * own + data[k]! * rest) / whole;
    data[k + 1] = (g * own + data[k + 1]! * rest) / whole;
    data[k + 2] = (b * own + data[k + 2]! * rest) / whole;
    data[k + 3] = all;
  }

  /** Fills everything the shapes go round, counted by which way they go round it. */
  private paint(shapes: readonly (readonly Corner[])[], style: string | Rings): void {
    const { width, height } = this.canvas, wide = width * SAMPLES, sides: (readonly [x0: number, y0: number, x1: number, y1: number])[] = [];
    let top = Infinity, foot = -Infinity;
    for (const shape of shapes)
      for (const [k, [x0, y0]] of shape.entries()) {
        const [x1, y1] = shape[(k + 1) % shape.length]!;
        if (y0 === y1) continue;
        sides.push([x0 * SAMPLES, y0 * SAMPLES, x1 * SAMPLES, y1 * SAMPLES]);
        top = min(top, y0, y1);
        foot = max(foot, y0, y1);
      }
    const first = max(0, floor(top)), end = min(height, ceil(foot)), flat = typeof style === "string" ? inkOf(style) : null, row = new Uint8Array(width);
    for (let y = first; y < end; y++) {
      row.fill(0);
      for (let s = 0; s < SAMPLES; s++) {
        const at = y * SAMPLES + s + .5, met: (readonly [x: number, way: 1 | -1])[] = [];
        for (const [x0, y0, x1, y1] of sides) if (y0 <= at !== y1 <= at) met.push([x0 + ((at - y0) / (y1 - y0)) * (x1 - x0), y1 > y0 ? 1 : -1]);
        met.sort(([a], [b]) => a - b);
        let round = 0;
        for (let k = 0; k + 1 < met.length; k++) {
          round += met[k]![1];
          if (round !== 0) for (let x = max(0, ceil(met[k]![0] - .5)); x < min(wide, met[k + 1]![0] - .5); x++) row[floor(x / SAMPLES)]!++;
        }
      }
      for (let x = 0; x < width; x++) {
        if (row[x] === 0) continue;
        const [r, g, b, a] = flat ?? (style as Rings).at(x + .5, y + .5);
        this.put(4 * (y * width + x), r, g, b, ((a / 255) * row[x]!) / SAMPLES ** 2);
      }
    }
  }
}

export class PlainCanvas {
  width = 0;
  height = 0;
  private pen: PlainPen | null = null;
  /** Its one pen, made at the size it has when it is first asked for. */
  getContext(): PlainPen {
    return (this.pen ??= new PlainPen(this));
  }
}
