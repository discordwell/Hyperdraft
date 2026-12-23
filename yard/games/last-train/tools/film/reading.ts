// What a film shows, read from its pictures alone: how much of each differs from the one before, what appeared or went in
// a single frame with nothing leading to it (a jump), where nothing moved though the page was at work (a dead stretch),
// and which frames are worth a place on the sheet.
//
// A fight is never still: smoke, wheels and the land go by. So a film of one has another beside it, of the same start with
// nobody's hand on it, and only what changes in the one and not alike in the other is the moment's doing (`fresh`).

/** A picture as it comes from the film: three bytes a pixel. */
export type Picture = { readonly w: number; readonly h: number; readonly rgb: Uint8Array };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** One frame against the one before it. Shares are of the picture, 0 to 1. */
export type Change = {
  /** How much of the picture is not what it was. */
  readonly changed: number;
  /** The part of that which the page does not do by itself. */
  readonly fresh: number;
  /** What came or went in this one frame, each piece by itself, the largest first. */
  readonly jumps: readonly (Box & { readonly share: number })[];
};
export type Dead = { readonly from: number; readonly to: number };

/** A pixel differs when a channel of it does by more than this, of 255: less is the picture's own grain. */
const PIXEL = 10;
/** The picture is read in squares of this many pixels. */
export const SQUARE = 24;
/** A square jumps when it changes by at least this much, and the frames before and after by less than a quarter of that. */
const JUMP = { least: 16, calm: 4, share: 0.006 } as const;
/** Nothing seen for this long while the page is at work is a dead stretch. */
export const DEAD_MS = 300;
/** Less of the picture than this is nothing seen. */
export const STILL = 0.0002;

/** By square: how far it changed on average, of what the moment did; how many of its pixels did, and how many of any cause. */
type Squares = { readonly mean: Float32Array; readonly fresh: number; readonly changed: number };

/** How much of a picture is not as in another: 0 for two that look the same. */
export function unlike(a: Picture, b: Picture): number {
  let n = 0;
  for (let i = 0; i < a.rgb.length; i += 3) if (Math.abs(a.rgb[i]! - b.rgb[i]!) > PIXEL || Math.abs(a.rgb[i + 1]! - b.rgb[i + 1]!) > PIXEL || Math.abs(a.rgb[i + 2]! - b.rgb[i + 2]!) > PIXEL) n++;
  return n / (a.w * a.h);
}

/** Reads the pictures of a film one after another; `changes` gives what was read once the last is in. */
export class Reading {
  private last: { readonly own: Uint8Array; readonly alone: Uint8Array | null } | null = null;
  private readonly all: Squares[] = [];
  private w = 0;
  private h = 0;

  /** The next picture, and the one of the same time from the film nobody's hand was on. */
  add(p: Picture, alone: Picture | null = null): void {
    [this.w, this.h] = [p.w, p.h];
    const across = Math.ceil(p.w / SQUARE);
    const mean = new Float32Array(across * Math.ceil(p.h / SQUARE));
    let [fresh, changed] = [0, 0];
    const [now, by, was, before] = [p.rgb, alone?.rgb ?? null, this.last?.own ?? null, this.last?.alone ?? null];
    if (was !== null)
      for (let y = 0, i = 0; y < p.h; y++) {
        const row = Math.floor(y / SQUARE) * across;
        for (let x = 0; x < p.w; x++, i += 3) {
          const [r, g, b] = [now[i]! - was[i]!, now[i + 1]! - was[i + 1]!, now[i + 2]! - was[i + 2]!];
          if (Math.abs(r) <= PIXEL && Math.abs(g) <= PIXEL && Math.abs(b) <= PIXEL) continue;
          changed++;
          // The same change in both films is the page's own.
          if (by !== null && before !== null && Math.abs(r - by[i]! + before[i]!) <= PIXEL && Math.abs(g - by[i + 1]! + before[i + 1]!) <= PIXEL && Math.abs(b - by[i + 2]! + before[i + 2]!) <= PIXEL) continue;
          fresh++;
          mean[row + ((x / SQUARE) | 0)]! += Math.abs(r) + Math.abs(g) + Math.abs(b);
        }
      }
    for (let at = 0; at < mean.length; at++) mean[at]! /= Math.min(SQUARE, p.w - (at % across) * SQUARE) * Math.min(SQUARE, p.h - Math.floor(at / across) * SQUARE) * 3;
    this.last = { own: p.rgb.slice(), alone: by?.slice() ?? null };
    this.all.push({ mean, fresh, changed });
  }

  changes(): readonly Change[] {
    const across = Math.ceil(this.w / SQUARE);
    const size = this.w * this.h;
    return this.all.map((s, k): Change => {
      const [before, after] = [this.all[k - 1], this.all[k + 1]];
      const leaps = new Set<number>();
      if (k > 0) s.mean.forEach((d, i) => d >= JUMP.least && (before?.mean[i] ?? 0) < d / JUMP.calm && (after?.mean[i] ?? 0) < d / JUMP.calm && leaps.add(i));
      return { changed: s.changed / size, fresh: s.fresh / size, jumps: pieces(leaps, across, this.w, this.h).filter((j) => j.share >= JUMP.share) };
    });
  }
}

/** The squares that touch, together. A piece's share is of its squares, not of the box round them. */
function pieces(squares: Set<number>, across: number, w: number, h: number): (Box & { readonly share: number })[] {
  const out: (Box & { readonly share: number })[] = [];
  const left = new Set(squares);
  for (const first of squares) {
    if (!left.delete(first)) continue;
    const piece = [first];
    for (let i = 0; i < piece.length; i++) {
      const [x, y] = [piece[i]! % across, Math.floor(piece[i]! / across)];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && x + dx < across && left.delete((y + dy) * across + x + dx)) piece.push((y + dy) * across + x + dx);
    }
    const [xs, ys] = [piece.map((i) => i % across), piece.map((i) => Math.floor(i / across))];
    const [x, y] = [Math.min(...xs) * SQUARE, Math.min(...ys) * SQUARE];
    out.push({ x, y, w: Math.min(w, (Math.max(...xs) + 1) * SQUARE) - x, h: Math.min(h, (Math.max(...ys) + 1) * SQUARE) - y, share: (piece.length * SQUARE * SQUARE) / (w * h) });
  }
  return out.sort((a, b) => b.share - a.share);
}

/** A frame of which more than this is new shows another page. */
const TURNED = 0.5;

/**
 * How much of each frame the moment did. A film nobody's hand was on (`beside`) tells the scenery from it for as long as
 * both are of one page. With none, or past a turn to another page, what changes while nothing `stirs` (the page writes
 * nothing, no figure moves, nothing eases) is the scenery's.
 */
export function ofTheMoment(fresh: readonly number[], stirs: readonly boolean[], beside: boolean): readonly number[] {
  const turn = beside ? fresh.findIndex((x) => x > TURNED) : -1;
  return fresh.map((x, i) => (stirs[i]! || (beside && (turn < 0 || i <= turn)) ? x : 0));
}

/** Where nothing is seen for `DEAD_MS` and more though the page is at work: the frames from the first still one to the last. */
export function deadStretches(frames: readonly { readonly at: number; readonly busy: boolean; readonly fresh: number }[]): readonly Dead[] {
  const out: Dead[] = [];
  let from: number | null = null;
  for (let i = 0; i <= frames.length; i++) {
    const f = frames[i];
    if (f !== undefined && f.busy && f.fresh < STILL) {
      from ??= i;
      continue;
    }
    // What stood still stood from the picture before the first that did not differ.
    if (from !== null && frames[i - 1]!.at - frames[Math.max(0, from - 1)]!.at >= DEAD_MS) out.push({ from, to: i - 1 });
    from = null;
  }
  return out;
}

/**
 * The frames a sheet shows: each where something changes, the first where a small thing does, each where the hand does
 * something or a sound starts, and the one before a jump; of a stretch where nothing does, one in `every`.
 */
export function shown(frames: readonly { readonly fresh: number; readonly jumps: readonly unknown[]; readonly told: boolean }[], every = 8): readonly number[] {
  const out: number[] = [];
  frames.forEach((f, i) => {
    const next = frames[i + 1];
    const begins = f.fresh >= STILL && (frames[i - 1]?.fresh ?? 0) < STILL;
    if (i === 0 || i === frames.length - 1 || f.fresh >= STILL * 5 || begins || f.told || (next?.jumps.length ?? 0) > 0 || i - out.at(-1)! >= every) out.push(i);
  });
  return out;
}
