// Block, seen on the train: iron plates riveted over the engine's side, one for every few points of it (blow.ts
// `platesFor`), from the cab where Daisy stands on along the boiler. They drop into place as Block is gained and stand as
// long as it does, with motion off too. A blow they hold shakes them and rings off them; the ones it uses up fly off; and
// what is left as a turn starts falls away behind, one after another, once the number of the last blow is gone: under it
// they would be taken for beaten off. Drawn on the engine's own drawing (scenery.ts `dress`), in the px of
// its painting.

import { Graphics } from "pixi.js";
import type { Container } from "pixi.js";
import { PLATES, PLATE_SITS_MS, platesFor } from "../blow.ts";
import { NUMBER_MS } from "../numbers.tsx";
import { DRAW } from "../skin.tsx";
import type { Marks, Point } from "./marks.ts";
import { Pen } from "./marks.ts";
import type { Standing } from "./parts.ts";

/** The engine's painting: how large it is, and where the plates stand on it. */
const PAINTED = { w: 1547, h: 505 } as const;
const WIDE = 152;
const HIGH = 176;
/** The ones under the cab, and how high they are: they hang from its floor, so that Daisy stands over them, whole. */
const CAB = { plates: 2, high: 118 } as const;
const highOf = (i: number): number => (i < CAB.plates ? CAB.high : HIGH);
/** Each plate's middle, the cab's first; they lap a little, and all end at one height. */
const AT: readonly Point[] = Array.from({ length: PLATES }, (_, i) => ({ x: 1070 - i * (WIDE - 8), y: 400 - highOf(i) / 2 + (i % 2) * 5 }));
/** How each hangs: none quite true. */
const HANGS = [0.014, -0.02, 0.01, -0.012, 0.022, -0.008] as const;
/** How far over its place a plate comes from, how long it falls, and how long after the one before it. */
const FALLS = { from: 260, ms: PLATE_SITS_MS, apart: 45 } as const;
/** It hangs still once it has fallen this many times as long as its fall. */
const RESTS = 2.4;
/** How long after one of the plates left over the next falls away. */
const LEAVES_APART_MS = 40;
/** How long a plate takes to come to rest after a blow. */
const SHAKES_MS = 380;
/** A blow just landed on Daisy, for so long: what Block goes then, it took. */
const JUST_MS = 120;

/** Plate `i`, round the pen's place. */
function plate(pen: Pen, i: number, line: number): void {
  const [w, h] = [WIDE / 2, highOf(i) / 2];
  const c = 14;
  pen.poly([-w + c, -h, w - c, -h, w, -h + c, w, h - c, w - c, h, -w + c, h, -w, h - c, -w, -h + c], DRAW.steel, line);
  pen.poly([-w + 8, h * 0.32, w - 8, h * 0.02, w - 8, h - c, w - c, h - 8, -w + c, h - 8, -w + 8, h - c], DRAW.iron);
  pen.poly([-w + 18, -h + 10, w - 34, -h + 10, w - 44, -h + 24, -w + 18, -h + 24], DRAW.white);
  for (const x of [-w + 22, w - 22]) for (const y of i < CAB.plates ? [-h + 38, h - 24] : [-h + 40, 2, h - 26]) pen.dot(x, y, 8, DRAW.steel, line * 0.6);
}

type Up = { readonly since: number };
/** One left over, which hangs in its place `i` until it falls away. */
type Left = Up & { readonly i: number; readonly from: number };
type Sees = () => Standing | null;

export class Plates {
  private readonly marks: Marks;
  private up: Up[] = [];
  private left: readonly Left[] = [];
  private blow: { readonly at: number; readonly size: number; readonly toward: 1 | -1 } | null = null;
  private readonly drawn = new WeakMap<Container, { readonly g: Graphics; readonly pen: Pen; key: string }>();

  constructor(marks: Marks) {
    this.marks = marks;
  }

  /** A blow lands on Daisy, held or not. */
  struck(at: number, size: number, toward: 1 | -1): void {
    this.blow = { at, size, toward };
  }

  /** Her Block is `block` from `t` on. `now`: as it stands, with nothing dropped or thrown (a fight come to, a replay skipped, motion off). `engine`: where the plates that go are seen to go from. */
  place(block: number, t: number, now: boolean, engine: Sees): void {
    const want = platesFor(block);
    if (now) {
      this.up = Array.from({ length: want }, () => ({ since: Number.NEGATIVE_INFINITY }));
      this.left = [];
      return;
    }
    const has = this.up.length;
    if (want > has) this.frame(Number.POSITIVE_INFINITY, engine, t);
    for (let i = has; i < want; i++) this.up.push({ since: t + (i - has) * FALLS.apart });
    if (want >= has) return;
    const go = this.up.slice(want).map((p, n) => ({ ...p, i: want + n }));
    this.up = this.up.slice(0, want);
    const { blow } = this;
    if (blow !== null && t - blow.at < JUST_MS) for (const { i } of go) this.goes(i, blow.at, blow, engine);
    else {
      const from = blow === null ? t : Math.max(t, blow.at + NUMBER_MS.gone);
      this.left = [...this.left, ...go.map((p) => ({ ...p, from: from + (has - 1 - p.i) * LEAVES_APART_MS }))];
    }
  }

  /** Before a frame at `t` is drawn: what is left over and due by then falls away, at `at` where it goes sooner than it was to. */
  frame(t: number, engine: Sees, at?: number): void {
    const due = this.left.filter((p) => t >= p.from);
    if (due.length === 0) return;
    this.left = this.left.filter((p) => t < p.from);
    for (const p of due) this.goes(p.i, at ?? p.from, null, engine);
  }

  /** Where plate `i` is on the stage. */
  static on(engine: Standing, i: number): Point & { readonly k: number } {
    const k = engine.h / PAINTED.h;
    const p = AT[i]!;
    return { x: engine.x - engine.w / 2 + p.x * k, y: engine.y - engine.h + p.y * k, k };
  }

  /** Plate `i` goes: thrown the way the blow went, or let fall. */
  private goes(i: number, from: number, by: { readonly size: number; readonly toward: 1 | -1 } | null, engine: Sees): void {
    const stands = engine();
    if (stands === null) return;
    const { x, y, k } = Plates.on(stands, i);
    const ms = by === null ? 420 : 620;
    const vx = by === null ? 0.12 : by.toward * (0.34 + 0.09 * by.size + 0.05 * i);
    const vy = by === null ? -0.05 : -(0.42 + 0.07 * by.size + 0.04 * (i % 3));
    const spin = by === null ? 0.0022 : by.toward * (0.007 + 0.002 * (i % 3));
    this.marks.add(from, from + ms, (pen, t) => {
      const u = t - from;
      // The land carries off what has left the train.
      plate(pen.at(x + vx * u + 0.0003 * u * u, y + vy * u + 0.0013 * u * u, HANGS[i]! + spin * u, k * (1 - 0.35 * (u / ms))), i, 9 * k);
    });
  }

  dress(layer: Container, t: number, moving: boolean): void {
    let on = this.drawn.get(layer);
    if (on === undefined) {
      const g = layer.addChild(new Graphics());
      on = { g, pen: new Pen(g), key: "" };
      this.drawn.set(layer, on);
    }
    const shaken = this.blow !== null && moving && t >= this.blow.at && t < this.blow.at + SHAKES_MS ? this.blow : null;
    const hangs = [...this.up.map((p, i) => ({ ...p, i })), ...this.left].sort((a, b) => b.i - a.i);
    const falling = moving && this.up.some((p) => t < p.since + RESTS * FALLS.ms);
    const key = shaken === null && !falling ? hangs.map((p) => p.i).join() : `${t}`;
    if (key === on.key) return;
    on.key = key;
    on.g.clear();
    // The cab's lies over the next, and that over the one before it.
    for (const { i, since } of hangs) {
      const u = moving ? Math.min(RESTS, (t - since) / FALLS.ms) : RESTS;
      if (u < 0) continue;
      const settles = u - 1;
      const dy = u < 1 ? -FALLS.from * (1 - u * u) : u === RESTS ? 0 : 12 * Math.exp(-settles * 5) * Math.cos(settles * 9);
      let [dx, turn] = [0, HANGS[i]! + (u < 1 ? 0.12 * (1 - u) : 0)];
      if (shaken !== null) {
        const s = (t - shaken.at) / 1000 - i * 0.012;
        if (s >= 0) {
          const ring = Math.exp(-9 * s) * Math.cos(s * 58);
          dx += shaken.toward * (10 + 7 * shaken.size) * ring;
          turn += shaken.toward * 0.02 * (1 + shaken.size) * ring;
        }
      }
      plate(on.pen.at(AT[i]!.x + dx, AT[i]!.y + dy, turn), i, 9);
    }
  }
}
