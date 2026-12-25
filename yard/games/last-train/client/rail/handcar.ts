// The handcars the men on the line stand on (ride.ts gait `trolley`). A car lies on its rail where its man has his place,
// whatever a blow does with him: it goes down on its springs as he leaps off it, rolls on, and goes down again as he is
// back on it; a knock pushes it along under his boots, and a scratch sets it nodding (stumble.ts). One whose man has fallen, or has gone aboard the train, rolls on
// empty and is left behind with the land, until it is past the page's edge or the train stands.
//
// Regression (a stranger's look, 2026-12-24): it faded in half a second, in the grass beside the man it had carried, and
// the rail under it a moment after.

import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DEPTH } from "./land.ts";
import type { Point } from "./marks.ts";
import { SHOVED } from "./parts.ts";
import type { Going, Standing } from "./parts.ts";
import { TROLLEY_DECK } from "./ride.ts";

/** Px of the stage: how thick the deck is, how far its top lies behind his soles, whose painting ends a little over his feet's row, its wheels' size, how far they stand in from its ends, and how far it lies out past his boots. */
const DECK = { thick: 6, under: 3, wheel: 12, in: 13, past: 18, lamp: 9 } as const;
/** How far the deck goes down under a man who leaps off or comes down, and how it springs back, a second. */
const DIP = { by: 6, dies: 11, swings: 26, ms: 420 } as const;
/** He is off it once he is so high over it, or so far along from it, as shares of his height. */
const OFF = { up: 0.05, along: 0.3 } as const;
/** How soon it is under him after a knock, and back in its place without him (ms, to a third of the way). */
const FOLLOWS = { him: 45, home: 150 } as const;
/** How long until an empty one goes by as the land does, ms. */
const SLOWS = 260;

export type Parts = Readonly<Record<"plank" | "lamp" | "flange" | "silver", Texture>>;
/** Where the deck of the man whose place is `at` lies: its wheels are on the rail, at his row of the ground, whatever lifts him off it. */
const deckOf = (at: Standing): number => (at.row === undefined ? at.y : at.row - TROLLEY_DECK);
/** The man as he is drawn this frame: where his feet are, his boots' middle from there where he stands at rest (null in another pose), and their span; `behind`: how far the car has yet to roll to be under him, px; `struck`: when he was last scratched, or null. */
export type Man = { readonly x: number; readonly y: number; readonly boots: number | null; readonly span: number; readonly behind?: number; readonly struck?: number | null };

class Handcar {
  readonly root = new Container();
  private readonly deck = this.root.addChild(new Container());
  private readonly wheels: readonly { readonly side: number; readonly rim: Sprite; readonly mark: Sprite }[];
  private readonly plank: Sprite;
  private readonly lamp: Sprite;
  private rolled = 0;
  private way = Number.NaN;
  /** Px it stands off its place, and when a weight last came on it or went. */
  private off = 0;
  private dipped = Number.NEGATIVE_INFINITY;
  private manned = true;
  private struck: number | null = null;
  /** His boots' middle, from his feet, as he stands on it at rest. */
  private boots = 0;
  private readonly long: number;
  /** Where it stood last, and when it was left. */
  private at = { x: 0, y: 0 };
  private left = Number.NaN;
  /** Whether its man was drawn since the frame before. */
  seen = true;

  constructor(parts: Parts, at: Standing, man: Man) {
    const part = (name: keyof Parts, on: Container): Sprite => {
      const s = on.addChild(new Sprite(parts[name]));
      s.anchor.set(0.5);
      return s;
    };
    this.long = Math.max(man.span + 2 * DECK.past, 0.85 * at.w);
    this.lamp = part("lamp", this.deck);
    this.plank = part("plank", this.deck);
    this.lamp.scale.set(0.25);
    this.lamp.position.set(DECK.lamp - this.long / 2, -9 - DECK.under);
    this.plank.setSize(this.long, DECK.thick);
    this.plank.position.set(0, DECK.thick / 2 - DECK.under);
    this.wheels = [-1, 1].map((side) => ({ side, rim: part("flange", this.root), mark: part("silver", this.root) }));
    for (const { side, rim, mark } of this.wheels) {
      for (const s of [rim, mark]) {
        s.setSize(DECK.wheel);
        s.position.set(side * (this.long / 2 - DECK.in), TROLLEY_DECK - DECK.wheel / 2);
      }
    }
  }

  /** Its man is drawn at `man`, and has his place at `at`. */
  under(g: Going, at: Standing, man: Man): void {
    this.seen = true;
    this.boots = man.boots ?? this.boots;
    const along = man.x - at.x;
    const { behind = 0 } = man;
    const deck = deckOf(at);
    const on = behind < 1 && deck - man.y < OFF.up * at.h && Math.abs(along - this.off) < OFF.along * at.h;
    const struck = man.struck ?? null;
    if (on !== this.manned || (struck !== null && struck !== this.struck)) this.dipped = g.clock;
    this.struck = struck;
    this.manned = on;
    const to = on ? along : 0;
    this.off += (to - this.off) * (1 - Math.exp(-g.dt / (on ? FOLLOWS.him : FOLLOWS.home)));
    this.at = { x: at.x + this.boots + this.off + behind, y: deck };
    this.draw(g, this.off + behind);
  }

  /** Nobody stands on it. False once it is past the page's edge. */
  empty(g: Going): boolean {
    if (Number.isNaN(this.left)) {
      this.left = g.clock;
      this.dipped = g.clock;
    }
    const land = g.speed * g.scale * (1 + (DEPTH * (this.at.y - g.rail)) / (g.view.height - g.rail));
    this.at = { ...this.at, x: this.at.x + g.dt * land * Math.min(1, (g.clock - this.left) / SLOWS) ** 2 };
    this.draw(g, this.off);
    return this.at.x - this.long / 2 < g.view.right + SHOVED;
  }

  /** Where the hinder of its wheels stands on the rail: they all run her way, to the left. */
  get hindWheel(): Point {
    return { x: this.at.x + this.long / 2 - DECK.in, y: this.at.y + TROLLEY_DECK };
  }

  private draw(g: Going, off: number): void {
    const s = (g.clock - this.dipped) / 1000;
    this.deck.y = s * 1000 > DIP.ms ? 0 : DIP.by * Math.exp(-DIP.dies * s) * Math.cos(DIP.swings * s);
    this.root.position.set(this.at.x, this.at.y);
    // The rail runs under it as fast as the land goes by, less what it goes along itself.
    if (!Number.isNaN(this.way)) this.rolled += (g.way - this.way) * g.scale;
    this.way = g.way;
    for (const { side, mark } of this.wheels) {
      mark.rotation = ((off - this.rolled) * 2) / DECK.wheel + side;
      mark.alpha = 0.8 / g.pace;
    }
  }
}

export class Handcars {
  readonly root = new Container();
  private readonly cars = new Map<FigureId, Handcar>();
  /** The ones nobody came back to, on their way out of the page. */
  private readonly gone = new Set<Handcar>();
  private readonly parts: Parts;

  constructor(parts: Parts) {
    this.parts = parts;
  }

  /** The man `at.id` is drawn at `man` this frame, and has his place at `at`. */
  under(g: Going, at: Standing, man: Man): void {
    let car = this.cars.get(at.id);
    if (car === undefined) {
      car = new Handcar(this.parts, at, man);
      this.cars.set(at.id, car);
      this.root.addChild(car.root);
    }
    car.under(g, at, man);
  }

  /** Where the hind wheel of the car `who` stands on is; null where he has none. */
  hindWheel(who: FigureId): Point | null {
    return this.cars.get(who)?.hindWheel ?? null;
  }

  /** Each frame, before the figures are drawn: the ones nobody came back to go. */
  draw(g: Going): void {
    this.root.visible = g.moving;
    const fight = g.page === "fight";
    for (const [who, car] of this.cars) {
      if (fight && (car.seen || !g.moving)) car.seen = false;
      else {
        this.cars.delete(who);
        this.gone.add(car);
      }
    }
    for (const car of this.gone) {
      if (fight && car.empty(g)) continue;
      car.root.destroy({ children: true });
      this.gone.delete(car);
    }
  }
}
