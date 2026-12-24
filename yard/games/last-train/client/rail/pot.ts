// What the Riverboat Queen has bet, as chips on her croupier's rake: one at a start, and twice as many each time she
// doubles (foe-words/bets.ts `Bet.chips`). They lie on the rake in each of her pictures. Lost, they go over onto her own
// deck; won, they go at the train with her blow (shots.ts); and the next lot is set down one by one. How many there are is
// the scene's word (scene.tsx `Running.pot`), so a page that comes back to an earlier moment has that moment's chips.

import { Container, Sprite } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { figureSheet } from "../art.tsx";
import { DRAW, INK } from "../skin.tsx";
import type { Marks, Pen, Point } from "./marks.ts";
import { over } from "./marks.ts";
import type { Outlines } from "./outline.ts";

/** The chip's picture, and how much of its width the stack grows by for each: its edge, seen from a little above. */
const CHIP = "bet_chip";
const THICK = 0.19;
/** The most that are drawn. */
const MOST = 8;
/** One comes down onto the rake in so long, from so many of its own widths above it, and the next so long after. */
const SETS = { ms: 170, high: 2.2, each: 75 } as const;
/** The rake's flat head by her picture: its middle and its upper side as shares of the painted part, how wide a chip on it is, and how it leans there, radians. */
const RAKE: Readonly<Record<string, { readonly u: number; readonly v: number; readonly w: number; readonly turn: number }>> = {
  idle: { u: 0.074, v: 0.46, w: 0.105, turn: 0 },
  hit: { u: 0.067, v: 0.35, w: 0.11, turn: -0.25 },
  attack: { u: 0.05, v: 0.86, w: 0.092, turn: -2.35 },
};

type Bet = { readonly chips: number; readonly n: number };
/** What a scene says of it: her chips by her figure and the bet they stand for; and while a turn is played over, those of the bet that comes after it. */
export type Pots = Readonly<Record<FigureId, Bet & { readonly then?: Bet }>>;

/** `at`: the stage's time the first of them comes down. `gone`, `back`: when they leave the rake, and when the next are set down. */
type Lying = Bet & { readonly at: number; then?: Bet | undefined; gone: number; back: number };
const NEVER = Number.POSITIVE_INFINITY;
/** How long the rake is empty once a bet has landed on one side or the other. */
export const EMPTY_MS = 450;

/** One chip as it flies, `r` half its width, by its pen: a flat round, its edge and its light top. */
export function chip(pen: Pen, x: number, y: number, r: number, line: number): void {
  const round = (dy: number, k: number): number[] => Array.from({ length: 16 }, (_, i) => [x + Math.cos((i * Math.PI) / 8) * r * k, y + dy + Math.sin((i * Math.PI) / 8) * r * k * 0.42]).flat();
  pen.poly([x + r, y, ...round(0.34 * r, 1).slice(0, 18), x - r, y], DRAW.devil, line).poly(round(0, 1), INK.bone, line).poly(round(0, 0.6), DRAW.devil).poly(round(0, 0.42), INK.steel);
}

/** `n` chips tip off the rake and go over onto her deck, in one arc one behind another, the last landing at `lands`. */
export function tipsBack(marks: Marks, o: { readonly n: number; readonly from: () => Point; readonly to: () => Point; readonly r: number; readonly starts: number; readonly lands: number }): void {
  const n = Math.min(MOST, o.n);
  const gap = n < 2 ? 0 : Math.min(55, (0.45 * (o.lands - o.starts)) / (n - 1));
  const air = o.lands - o.starts - gap * (n - 1);
  marks.add(o.starts, o.lands + 40, (pen, t) => {
    const [a, b] = [o.from(), o.to()];
    for (let i = n - 1; i >= 0; i--) {
      const since = t - o.starts - gap * (n - 1 - i);
      if (since < 0 || since > air) continue;
      const u = since / air;
      const [x, y] = [a.x + (b.x - a.x) * u + (i % 2 === 0 ? 0.3 : -0.3) * o.r * u, a.y - 2 * THICK * o.r * i * (1 - u) + (b.y - a.y) * u - 4 * 1.9 * o.r * (1 + 0.1 * n) * u * (1 - u)];
      pen.at(x, y, 7 * u + i);
      chip(pen, 0, 0, o.r, Math.max(1.5, 0.09 * o.r));
    }
  });
}

export class Pot {
  private readonly outlines: Outlines;
  private readonly lying = new Map<FigureId, Lying>();
  private readonly stacks = new WeakMap<Container, Container>();

  constructor(outlines: Outlines) {
    this.outlines = outlines;
  }

  /** The scene's word. `still`: they lie there at once; else what is new is set down from `at`. */
  place(pots: Pots, still: boolean, at: number): readonly Promise<void>[] {
    for (const who of this.lying.keys()) if (pots[who] === undefined) this.lying.delete(who);
    for (const [who, { n, chips, then }] of Object.entries(pots)) {
      const was = this.lying.get(who);
      const set = (from: number): void => void this.lying.set(who, { n, chips, then, at: from, gone: NEVER, back: NEVER });
      if (still || was === undefined) set(still ? Number.NEGATIVE_INFINITY : at);
      else if (was.n === n) was.then = then;
      // Settled in the turn just played over: the next were set down then.
      else set(was.then?.n === n && was.back < NEVER ? was.back : at);
    }
    return this.lying.size === 0 ? [] : [this.outlines.load(CHIP)];
  }

  /** They leave the rake at `at`, and the next are set down once these have landed, at `lands`. How many went. */
  goes(who: FigureId, at: number, lands: number): number {
    const l = this.lying.get(who);
    if (l === undefined || l.gone < NEVER) return 0;
    l.gone = at;
    l.back = lands + EMPTY_MS;
    return l.chips;
  }

  clear(): void {
    this.lying.clear();
  }

  /** The middle of the rake's head in her picture `pose`, by where she stands. */
  static rake(at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, pose: string): Point & { readonly r: number } {
    const r = RAKE[pose] ?? RAKE["idle"]!;
    return { x: at.x + (r.u - 0.5) * at.w, y: at.y - (1 - r.v) * at.h, r: (r.w * at.w) / 2 };
  }

  /** Lays the chips on her drawing, in the drawing's own px. */
  dress(who: FigureId, at: { readonly art: string; readonly pose: string; readonly w: number; readonly h: number }, layer: Container, t: number, moving: boolean): void {
    const l = this.lying.get(who);
    let stack = this.stacks.get(layer);
    const pose = RAKE[at.pose] === undefined ? "idle" : at.pose;
    const sheet = figureSheet(at.art.replace(/^enemy\//, ""), pose);
    const pic = l === undefined ? null : this.outlines.of(CHIP);
    const next = l !== undefined && moving && t >= l.back;
    const bet = next ? l.then : l;
    if (l === undefined || bet === undefined || sheet === null || pic === null || (moving && t >= l.gone && !next)) {
      if (stack !== undefined) stack.visible = false;
      return;
    }
    if (stack === undefined) this.stacks.set(layer, (stack = layer.addChild(new Container())));
    stack.visible = true;
    const k = at.w / sheet.w;
    const [x0, y0, x1, y1] = sheet.box;
    const seat = RAKE[pose]!;
    const wide = seat.w * (x1 - x0) * k;
    stack.position.set((x0 + seat.u * (x1 - x0)) * k, (y0 + seat.v * (y1 - y0)) * k);
    stack.rotation = seat.turn;
    const [n, from] = [Math.min(MOST, bet.chips), next ? l.back : l.at];
    const { art } = pic;
    const size = wide / (art.right - art.left);
    for (let i = 0; i < MOST; i++) {
      let s = stack.children[i] as Sprite | undefined;
      if (s === undefined) {
        if (i >= n) break;
        s = stack.addChild(new Sprite(art.texture));
      }
      s.visible = i < n && (!moving || t >= from + i * SETS.each);
      if (!s.visible) continue;
      s.anchor.set((art.left + art.right) / 2 / art.texture.width, art.bottom / art.texture.height);
      s.scale.set(size);
      const down = moving ? over(t, from + i * SETS.each, SETS.ms) : 1;
      // Laid by hand, no two quite over each other.
      s.position.set((i === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * 0.035 * wide), 0.13 * wide - i * THICK * wide - SETS.high * wide * (1 - down * down));
    }
  }
}
