// Sentence is a wall of twelve square blocks, six long and two high, that hangs over her and is a step nearer each turn (asked for
// so, 2026-12-24). One stone, as long as nothing is missing: a block comes loose for each twelfth of its hull, the light in it
// is seen where that was, and the joint of the next one to go is lit for as much of it as is done. Then it lets go and falls on
// her, all of it. The first time it lies there for a moment, lifts off and draws itself up to where it began; the second time it
// breaks on her, and that is its coming turned round: its lines go out one after the other, and without them nothing holds the stone. The stage says when; where it hangs and how large it is, is said here.

import { url } from "../../look/art.ts";
import { fetched, isHere } from "../../look/fetched.ts";
import type { Spot } from "./arms-types.ts";
import { write } from "./ink.ts";
import type { Fight, Foe } from "./seam.ts";

/** Whose wall it is. */
export const HANGS = "sentence";
export const slabIn = (v: Fight): Foe | undefined => v.foes.find((f) => f.kind === HANGS);

/** Its picture has a block in each cell, with as much of its left side and its underside as is seen; the lengths are pixels of a page 1728 wide on the last turn. */
const COLS = 6, ROWS = 2, CELL = { w: 240, h: 196, left: 18, right: 4, top: 4, low: 42 } as const, MANY = COLS * ROWS;
/** Which comes loose after which, as row and column: from its ends to the middle, where its number stands. The last are of the lower row, for that is where hands hold it. */
const ORDER = [[1, 0], [0, 5], [1, 5], [0, 0], [1, 4], [0, 1], [1, 1], [0, 4], [0, 3], [0, 2], [1, 3], [1, 2]] as const;
/** The turns it waits before each fall, the light in it, and how large it is on the first turn for what it is on the last. */
const WAITS = 3, GOLD = "255,214,138", FAR = 0.56, /** So much lower it hangs on the last. */ LOWERS = 58;
/** Seconds: it moves a step nearer and stands; it draws back, and is down on her; it lies there. */
export const STEPS = 0.34, RISES = 0.26, FALLS = 0.9, LIES = 0.5;
/** It breaks: so long its lines take to go out, one after the other; then its blocks slide off, from the outside in, each column so long after the one before and its upper block first, so that none hangs over a gap; and each is so long on its way out of the page. */
const DARKENS = 1, COLUMN = 0.5, SLIDES = 1.9;
/** After the first fall it lies there, and has lifted off her; and is up again where it began. */
export const RESTS = 0.6, LIFTS = 0.55, CLIMBS = 0.8;

/** How large the page is, where it ends at the top, and how low the wall may hang on its last turn. */
export type Room = { readonly w: number; readonly h: number; readonly bar: number; readonly k: number; readonly foot: number };
/** As it comes: how much is seen of its lowest edge, of its joints and of the stone, each from 0 to 1. */
export type Drawn = { readonly line: number; readonly joints: number; readonly stone: number };
const WHOLE: Drawn = { line: 0, joints: 0, stone: 1 };

const share = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };
const hash = (n: number): number => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
/** How many turns are left before it falls; 0: in this one. As long as somebody keeps it from striking it does not fall. */
export const left = (f: Foe): number => Math.max(0, f.still ?? 0, ...f.acts.map((a) => a.in ?? 0));
/** How many of its blocks have come loose, and how far the next one is. */
const loose = (f: Foe): number => Math.min(MANY - 1, Number(f.memo?.["loose"] ?? 0));
const next = (f: Foe): number => share(((f.max - f.hull) * MANY) / Math.max(1, f.max) - loose(f));

/** A number that stood at it as it broke, and where: it goes with the first block. */
export type Said = { readonly text: string; readonly at: Spot; readonly px: number };
type Piece = { readonly cell: number; readonly x: number; readonly y: number; readonly k: number; readonly lean: number; /** Seconds after it broke: its lines go out, and it slides. */ readonly dark: number; readonly slides: number };
export class Blocks {
  /** How near it is, 0 on the first turn to 1 on the last; and the step it is just making. */
  private near: number | null = null; private step: { readonly from: number; readonly to: number; readonly t: number } | null = null; private sets = false;
  /** Since when it falls, and since when what is left of it drifts off. */
  private fell: number | null = null; private rose: number | null = null; /** So far under its place it is now. */ private under = 0; private landed = false; private apart: { readonly t: number; readonly all: readonly Piece[]; readonly room: Room; readonly said: readonly Said[]; readonly over: number } | null = null;
  /** When each block came loose. */
  private readonly went = new Map<number, number>();
  /** Only a fight that has it asks for it: every other one waited for it too (measured 2026-12-24). */
  private get art(): HTMLImageElement | null { const src = url("sentence-blocks"), im = isHere(src); if (im === null) void fetched(src).catch(() => undefined); return im; }

  /** Seen by the turn that begins: one step nearer. */
  private steps(f: Foe, now: number, calm: boolean): number {
    const to = Math.max(0, 1 - left(f) / WAITS), is = this.near;
    this.sets = is !== null && to > (this.step?.to ?? is);
    if (is === null || calm) { this.step = null; return (this.near = to); }
    if (to !== (this.step?.to ?? is)) this.step = { from: is, to, t: now };
    if (this.step === null) return is;
    // It sets out slowly, and stops at once, as a weight does that is let down on a chain; up it goes evenly.
    const up = this.step.to < this.step.from, u = share((now - this.step.t) / (up ? CLIMBS : STEPS)); this.near = this.step.from + (this.step.to - this.step.from) * (up ? ease(u) : u * u); if (u >= 1) this.step = null; return this.near;
  }
  /** Its middle, and half as wide and half as high as it is. */
  lies(room: Room): { readonly x: number; readonly y: number; readonly wide: number; readonly high: number; readonly k: number } {
    const near = this.near ?? 0, sky = room.foot - room.bar, /* on its last turn half of the upper row is still in the picture: what is missing there is to be seen, on a phone too */ last = Math.min(room.k, sky / (1.55 * CELL.h)), far = Math.min(FAR * room.k, 0.7 * last), /* and on its first all of it: where there is no room for that it begins less high, and not smaller */ first = room.foot - Math.max(8 * room.k, Math.min(LOWERS * room.k, sky - 10 * room.k - ROWS * CELL.h * far)), k = far + (last - far) * near, high = (ROWS * CELL.h * k) / 2;
    return { x: room.w * 0.475, y: first + (room.foot - first) * near - high, wide: (COLS * CELL.w * k) / 2, high, k };
  }
  /** Where its number stands: in the middle of what is seen of it, over the hands that are on it. */
  middle(room: Room): Spot { const { x, y, high } = this.lies(room), top = Math.max(room.bar, y - high); return { x, y: top + 0.4 * (y + high - top) }; }
  /** Where a block was, and half as wide as it is. */
  cell(n: number, at: Spot, room: Room): Spot & { readonly r: number } { const { k } = this.lies(room), [row, col] = ORDER[Math.min(n, MANY - 1)]!; return { x: at.x + (col + 0.5 - COLS / 2) * CELL.w * k, y: at.y + (row + 0.5 - ROWS / 2) * CELL.h * k, r: 0.5 * CELL.w * k }; }

  /** Its lower edge, from its middle on to both sides and under it, as far as its lowest blocks go: an upper block beside them is at the height of what is said of it, and there no hand has room (asked for so, 2026-12-24). */
  edge(f: Foe, room: Room): { readonly from: number; readonly to: number; readonly low: number } {
    const { high, k } = this.lies(room), w = CELL.w * k, cols = this.there(f).filter((cell) => cell >= COLS).map((cell) => cell - COLS);
    return { from: (Math.min(...cols) - COLS / 2) * w, to: (Math.max(...cols) + 1 - COLS / 2) * w, low: high };
  }

  /** It lets go of the sky. */
  falls(now: number): void { this.fell = now; this.rose = null; }
  /** It does not stay on her this time. */
  rises(now: number): void { this.rose = now; }
  /** So far under its place it is, with its number and the hands that are on it. */
  get drops(): number { return this.under; }
  /** It lies on her, down to her back, and does not lift off yet: what is under it is not seen. */
  flat = false;
  /** It has come down on her, and is not up again. */
  get lying(): boolean { return this.fell !== null && this.under > 0 && (this.rose !== null || this.landed); }
  /** So far above its place, less than 0, or under it, 1 as it lies on her. */
  private down(now: number): number {
    if (this.fell === null) return 0;
    if (this.rose !== null) { const u = (now - this.rose - RESTS) / LIFTS; if (u < 1) return 1 - ease(u); this.fell = this.rose = null; return 0; }
    const t = now - this.fell; this.landed = t >= FALLS; return t < RISES ? -0.06 * ease(t / RISES) : t < FALLS ? -0.06 + 1.06 * ((t - RISES) / (FALLS - RISES)) ** 2.3 : 1; }
  /** It breaks where it is now, on her or where it hangs. */
  breaks(f: Foe, at: Spot, room: Room, now: number, said: readonly Said[], /** What had come loose of it and is in no hand goes with it. */ free: readonly (Spot & { readonly r: number; readonly lean: number })[]): void {
    const { k } = this.lies(room), there = this.there(f), column = (cell: number): number => COLS / 2 - 0.5 - Math.abs((cell % COLS) - (COLS / 2 - 0.5)), rank = (cell: number): number => column(cell) + (cell < COLS ? 0 : 0.5), first = Math.min(...there.map(rank)), row = there.toSorted((a, b) => rank(a) - rank(b));
    const all = [...free.map((q, i): Piece => ({ cell: COLS - 1, k: q.r / (0.5 * CELL.w), x: q.x, y: q.y, lean: q.lean, dark: -1, slides: DARKENS + 0.12 * i })), ...there.map((cell): Piece => ({ cell, k, lean: 0, x: at.x + ((cell % COLS) + 0.5 - COLS / 2) * CELL.w * k, y: at.y + this.under + (Math.floor(cell / COLS) + 0.5 - ROWS / 2) * CELL.h * k, dark: ((DARKENS - 0.25) * row.indexOf(cell)) / Math.max(1, row.length - 1), slides: DARKENS + COLUMN * (rank(cell) - first) }))];
    this.apart = { t: now, all, room, said, over: Math.max(...all.map((q) => q.slides)) + SLIDES }; this.fell = this.rose = null; this.under = 0; this.flat = false;
  }
  private there(f: Foe): readonly number[] { const gone = new Set(ORDER.slice(0, loose(f)).map(([row, col]) => row * COLS + col)); return Array.from({ length: MANY }, (_, i) => i).filter((i) => !gone.has(i)); }

  private block(g: CanvasRenderingContext2D, cell: number, x: number, y: number, k: number): void {
    const im = this.art; if (im === null) return; const row = Math.floor(cell / COLS), col = cell % COLS, w = im.naturalWidth / COLS, h = im.naturalHeight / ROWS, s = k * (CELL.w + CELL.left + CELL.right) / w;
    g.drawImage(im, col * w, row * h, w, h, x - CELL.left * k, y - CELL.top * k, w * s, h * s);
  }
  /** `at`: its middle, as it hangs and shakes there; `back`: how high the line of her back is there. True: with this picture it sets out one step nearer. */
  draw(g: CanvasRenderingContext2D, f: Foe | undefined, at: Spot | null, room: Room, back: number, now: number, calm: boolean, how: { readonly alpha: number; readonly comes: Drawn | null }): boolean {
    if (this.apart !== null) this.scatters(g, now, calm);
    if (f === undefined || at === null) { this.under = 0; this.flat = false; return false; }
    const down = this.down(now); this.flat = down === 1; const anew = this.near === null, near = this.steps(f, now, calm), { k } = this.lies(room), w = CELL.w * k, h = CELL.h * k, x0 = at.x - (COLS * w) / 2, under = (this.under = down * Math.max(0, back - room.foot + 0.12 * h)), y0 = at.y - (ROWS * h) / 2 + under, { line, joints, stone } = how.comes ?? WHOLE, gone = loose(f), there = new Set(this.there(f));
    if (gone < this.went.size) this.went.clear(); for (let n = this.went.size; n < gone; n++) this.went.set(n, /* those that were gone before one sees it shine no more */ anew ? -99 : now);
    g.save(); g.globalAlpha = how.alpha * stone;
    // As a block goes the light in it shines out of the gap, and then it is only seen on the stone beside it.
    ORDER.slice(0, gone).forEach(([row, col], n) => {
      const lit = calm ? 0 : Math.exp(-2.2 * (now - (this.went.get(n) ?? now))); if (lit < 0.03) return;
      const x = x0 + (col + 0.5) * w, y = y0 + (row + 0.5) * h, c = g.createRadialGradient(x, y, 0, x, y, 0.8 * w); c.addColorStop(0, `rgba(${GOLD},${0.75 * lit})`); c.addColorStop(0.5, `rgba(${GOLD},${0.28 * lit})`); c.addColorStop(1, `rgba(${GOLD},0)`); g.fillStyle = c; g.fillRect(x - 0.8 * w, y - 0.8 * w, 1.6 * w, 1.6 * w);
    });
    // Each covers the side of the one to its right, and the underside of the one over it.
    for (let row = 0; row < ROWS; row++) for (let col = COLS - 1; col >= 0; col--) if (there.has(row * COLS + col)) this.block(g, row * COLS + col, x0 + col * w, y0 + row * h, k);
    // Its sides are gold where the stone beside them is gone.
    g.globalCompositeOperation = "lighter";
    ORDER.slice(0, gone).forEach(([row, col], n) => {
      const lit = 0.16 + 0.6 * (calm ? 0 : Math.exp(-1.6 * (now - (this.went.get(n) ?? now)))), x = x0 + col * w, y = y0 + row * h, dx = CELL.left * k, dy = CELL.low * k; g.fillStyle = `rgba(${GOLD},${lit})`;
      if (col + 1 < COLS && there.has(row * COLS + col + 1)) { g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w - dx, y + h + dy); g.lineTo(x + w - dx, y + dy); g.fill(); }
      if (row > 0 && there.has((row - 1) * COLS + col)) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w - dx, y + dy); g.lineTo(x - dx, y + dy); g.fill(); }
    });
    // The joint of the one that goes next.
    const soon = next(f), one = ORDER[gone]; if (one !== undefined && soon > 0.02 && this.fell === null) this.joint(g, x0 + one[1] * w, y0 + one[0] * h, w, h, soon, k);
    // Before it lets go, and as it falls, all of its joints are lit.
    const all = Math.max(joints, near >= 1 && this.step === null ? 0.35 : 0, this.fell === null ? 0 : 1); if (all > 0) { g.globalAlpha = how.alpha; for (const cell of there) this.joint(g, x0 + (cell % COLS) * w, y0 + Math.floor(cell / COLS) * h, w, h, 1, k, 0.7 * all); }
    if (line > 0) { const wide = COLS * w * line; g.globalAlpha = how.alpha; g.strokeStyle = `rgba(${GOLD},.95)`; g.lineWidth = Math.max(1.5, 2.4 * k); g.shadowColor = `rgba(${GOLD},.9)`; g.shadowBlur = 16 * k; g.beginPath(); g.moveTo(at.x - wide / 2, y0 + ROWS * h); g.lineTo(at.x + wide / 2, y0 + ROWS * h); g.stroke(); }
    g.restore(); return this.sets;
  }
  /** Round a block, from its lower corner on: so much of it, 0 to 1. */
  private joint(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, how: number, k: number, strong = 1): void {
    const round = 2 * (w + h); g.save(); g.globalAlpha *= strong; g.strokeStyle = `rgba(${GOLD},.95)`; g.lineWidth = Math.max(1.2, 2.6 * k); g.shadowColor = `rgba(${GOLD},.8)`; g.shadowBlur = 10 * k; if (how < 1) g.setLineDash([round * how, round]);
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.closePath(); g.stroke(); g.restore();
  }
  /** The coming turned round: the light goes out of its lines, and then the blocks slide apart along them, over the edge of her on both sides, and down out of the page. None fades, and none is left. */
  private scatters(g: CanvasRenderingContext2D, now: number, calm: boolean): void {
    const it = this.apart!, t = now - it.t; if (calm || t > it.over || this.art === null) { this.apart = null; return; }
    // Drawn as in the wall: each covers the side of the one to its right and the underside of the one over it.
    for (const { cell, x, y, k, lean, dark, slides } of it.all.toSorted((a, b) => Math.floor(a.cell / COLS) - Math.floor(b.cell / COLS) || b.cell - a.cell)) {
      const u = share((t - slides) / SLIDES), side = x < it.room.w * 0.475 ? -1 : 1, w = CELL.w * k, h = CELL.h * k, /* clear of her stern, and of her bow */ goal = it.room.w * (side < 0 ? 0.06 : 0.94), over = Math.max(0, (u - 0.42) / 0.58);
      g.save(); g.translate(x + (goal - x) * ease(u / 0.75), y + (it.room.h + h - y) * over ** 2.2); g.rotate(lean + side * 0.5 * over ** 1.4); this.block(g, cell, -w / 2, -h / 2, k);
      const lit = 1 - ease((t - dark) / 0.25); if (lit > 0.02) { g.globalCompositeOperation = "lighter"; this.joint(g, -w / 2, -h / 2, w, h, 1, k, lit); } g.restore();
    }
    const said = 1 - share((t - DARKENS) / 0.25); if (said > 0) { g.save(); g.globalAlpha = said; for (const { text, at, px } of it.said) write(g, text, at.x, at.y, px); g.restore(); }
  }
}
