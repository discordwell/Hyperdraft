// What the Riverboat Queen has bet, as chips on her croupier's rake: one at a start, and twice as many each time she
// doubles (foe-words/bets.ts `Bet.chips`), red while she bets on damage and blue once she bets on Block. They lie on the
// rake in each of her pictures. Lost or called off, they go over onto her own deck; won, they go at the train with her blow
// (shots.ts); and the next lot is set down one by one. Which bet it is and how many chips is the scene's word (scene.tsx
// `Running.pot`), so a page that comes back to an earlier moment has that moment's chips.

import { Container, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Bet, BetOn } from "../../mechanics/train/foe-words/bets.ts";
import { figureSheet } from "../art.tsx";
import { reachOf } from "../reach.ts";
import { DRAW, INK, PAINT } from "../skin.tsx";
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

type Lot = Pick<Bet, "nth" | "on" | "chips">;
/** What a scene says of it: the chips of the bet that stands, by her figure. `told`: a turn is played over, and what becomes of them is told in it (`goes`). */
export type Pots = Readonly<Record<FigureId, Lot & { readonly told?: true }>>;

/** One bet's chips on the rake, by the stage's time: from when the first of them comes down until they leave it. */
type Lying = Lot & { at: number; gone: number };
/** Hers, the ones that lie there first and any that come after them; `next`: when those are set down, where they are not known yet. */
type Rake = { readonly lots: Lying[]; next: number };
const NEVER = Number.POSITIVE_INFINITY;
/** How long the rake is empty once a bet has landed on one side or the other. */
export const EMPTY_MS = 450;

/** The ink of a flying chip, by what is bet on. */
export const CHIP_INK: Readonly<Record<BetOn, string>> = { damage: DRAW.devil, block: PAINT.azure };

/** One chip as it flies, `r` half its width, by its pen: a flat round, its edge and its light top. */
export function chip(pen: Pen, x: number, y: number, r: number, line: number, ink: string): void {
  const round = (dy: number, k: number): number[] => Array.from({ length: 16 }, (_, i) => [x + Math.cos((i * Math.PI) / 8) * r * k, y + dy + Math.sin((i * Math.PI) / 8) * r * k * 0.42]).flat();
  pen.poly([x + r, y, ...round(0.34 * r, 1).slice(0, 18), x - r, y], ink, line).poly(round(0, 1), INK.bone, line).poly(round(0, 0.6), ink).poly(round(0, 0.42), INK.steel);
}

/** `n` chips tip off the rake and go over onto her deck, in one arc one behind another, the last landing at `lands`. */
export function tipsBack(marks: Marks, o: { readonly n: number; readonly ink: string; readonly from: () => Point; readonly to: () => Point; readonly r: number; readonly starts: number; readonly lands: number }): void {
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
      chip(pen, 0, 0, o.r, Math.max(1.5, 0.09 * o.r), o.ink);
    }
  });
}

/** The chip's picture with its red made blue: what is red in it has its three colours changed round, and its bone, its steel and its line stay. */
function blued(t: Texture): Texture {
  const c = document.createElement("canvas");
  [c.width, c.height] = [t.width, t.height];
  const g = c.getContext("2d", { willReadFrequently: true });
  if (g === null) return t;
  g.drawImage(t.source.resource as HTMLCanvasElement, 0, 0, c.width, c.height);
  const paint = g.getImageData(0, 0, c.width, c.height);
  const { data } = paint;
  for (let i = 0; i < data.length; i += 4) {
    const [r, green, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
    if (r - green > RED) [data[i], data[i + 1], data[i + 2]] = [green, b, r];
  }
  g.putImageData(paint, 0, 0);
  return Texture.from(c);
}
/** So much more red than green in it, of 255, and it is the chip's paint. */
const RED = 48;

export class Pot {
  private readonly outlines: Outlines;
  private readonly rakes = new Map<FigureId, Rake>();
  private readonly stacks = new WeakMap<Container, Container>();
  private blue: Texture | null = null;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
  }

  /** The scene's word. `still`: they lie there at once; else what is new is set down from `at`, or once what lies there has gone. */
  place(pots: Pots, still: boolean, at: number): readonly Promise<void>[] {
    for (const who of this.rakes.keys()) if (pots[who] === undefined) this.rakes.delete(who);
    for (const [who, { told, ...lot }] of Object.entries(pots)) {
      const was = this.rakes.get(who);
      const last = was?.lots.at(-1);
      if (still || was === undefined || last === undefined || lot.nth < last.nth) this.rakes.set(who, { lots: [{ ...lot, at: still ? Number.NEGATIVE_INFINITY : at, gone: NEVER }], next: NEVER });
      else if (lot.nth > last.nth) {
        was.lots.push({ ...lot, at: was.next, gone: NEVER });
        was.next = NEVER;
      }
      // The turn is over and nothing said what became of the ones before.
      const now = this.rakes.get(who)!.lots.at(-1)!;
      if (told === undefined && now.at === NEVER) now.at = at;
    }
    return this.rakes.size === 0 ? [] : [this.outlines.load(CHIP)];
  }

  /** They leave the rake at `at`, and the next are set down at `back`. How many go, and of what; none where they never came down. */
  goes(who: FigureId, at: number, back: number): { readonly n: number; readonly on: BetOn } {
    const rake = this.rakes.get(who);
    const i = rake?.lots.findIndex((l) => l.gone === NEVER) ?? -1;
    if (rake === undefined || i < 0) return { n: 0, on: "damage" };
    const l = rake.lots[i]!;
    const [lay, next] = [l.at < at, rake.lots[i + 1]];
    l.gone = at;
    if (next === undefined) rake.next = back;
    else next.at = back;
    return { n: lay ? l.chips : 0, on: l.on };
  }

  clear(): void {
    this.rakes.clear();
  }

  destroy(): void {
    this.blue?.destroy(true);
  }

  /** The middle of the rake's head in her picture `pose`, by where her feet stand. */
  static rake(at: { readonly art: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number }, pose: string): Point & { readonly r: number } {
    const r = RAKE[pose] ?? RAKE["idle"]!;
    return { x: at.x + (r.u - reachOf(at.art, "left").left) * at.w, y: at.y - (1 - r.v) * at.h, r: (r.w * at.w) / 2 };
  }

  /** Lays the chips on her drawing, in the drawing's own px. */
  dress(who: FigureId, at: { readonly art: string; readonly pose: string; readonly w: number; readonly h: number }, layer: Container, t: number, moving: boolean): void {
    const rake = this.rakes.get(who);
    // The last that has come down; on a stage that stands, the last there is.
    const l = rake?.lots.findLast((x) => !moving || t >= x.at);
    let stack = this.stacks.get(layer);
    const pose = RAKE[at.pose] === undefined ? "idle" : at.pose;
    const sheet = figureSheet(at.art.replace(/^enemy\//, ""), pose);
    const pic = l === undefined ? null : this.outlines.of(CHIP);
    if (l === undefined || sheet === null || pic === null || (moving && t >= l.gone)) {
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
    const [n, from] = [Math.min(MOST, l.chips), l.at];
    const { art } = pic;
    const texture = l.on === "damage" ? art.texture : (this.blue ??= blued(art.texture));
    const size = wide / (art.right - art.left);
    for (let i = 0; i < MOST; i++) {
      let s = stack.children[i] as Sprite | undefined;
      if (s === undefined) {
        if (i >= n) break;
        s = stack.addChild(new Sprite(texture));
      }
      s.texture = texture;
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
