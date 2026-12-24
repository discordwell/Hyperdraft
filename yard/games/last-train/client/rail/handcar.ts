// The handcars the men on the line stand on (ride.ts gait `trolley`). A car lies on its rail where its man has his place,
// whatever a blow does with him: it goes down on its springs as he leaps off it, rolls on, and goes down again as he is
// back on it; a knock pushes it along under his boots. One whose man has fallen, or has gone aboard the train, rolls on
// empty and is left behind with the land.

import { Container, Sprite } from "pixi.js";
import type { Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DEPTH } from "./land.ts";
import type { Going, Standing } from "./parts.ts";
import { TROLLEY_DECK, TROLLEY_GOES } from "./ride.ts";
import { STUMBLE_MS } from "../blow.ts";

/** Px of the stage: how thick the deck is, its wheels' size, how far they stand in from its ends, and how far it lies out past his boots. */
const DECK = { thick: 6, wheel: 12, in: 13, past: 18, lamp: 9 } as const;
/** How far the deck goes down under a man who leaps off or comes down, and how it springs back, a second. */
const DIP = { by: 6, dies: 11, swings: 26, ms: 420 } as const;
/** He is off it once he is so high over it or so far along from it, as shares of his height. The car follows his whole stumble. */
const OFF = { up: 0.05, along: 0.3 } as const;
/** How soon it is under him after a knock, and back in its place without him (ms, to a third of the way). */
const FOLLOWS = { him: 45, home: 150 } as const;
/** An empty one: how long until it goes by as the land does, and how long it fades before it is gone. */
const EMPTY = { slows: 260, fades: 200 } as const;

export type Parts = Readonly<Record<"plank" | "lamp" | "flange" | "silver", Texture>>;
/** The man as he is drawn this frame: where his feet are, his boots' middle from there where he stands at rest (null in another pose), and their span; `behind`: how far the car has yet to roll to be under him, px. */
export type Man = { readonly x: number; readonly y: number; readonly boots: number | null; readonly span: number; readonly behind?: number };
export type WheelPlace = { readonly x: number; readonly y: number };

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
  private dipped = Number.NaN;
  private dipsAt: number[] = [];
  private manned = true;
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
    this.lamp.position.set(DECK.lamp - this.long / 2, -9);
    this.plank.setSize(this.long, DECK.thick);
    this.plank.position.set(0, DECK.thick / 2);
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
    const on = behind < 1 && at.y - man.y < OFF.up * at.h && Math.abs(along - this.off) < OFF.along * at.h;
    if (on !== this.manned) this.dipped = g.clock;
    this.manned = on;
    // The old 26 px cap left his boots hanging past the deck. Keep the car under his actual feet for the full stumble.
    const to = on ? along : 0;
    this.off += (to - this.off) * (1 - Math.exp(-g.dt / (on ? FOLLOWS.him : FOLLOWS.home)));
    this.at = { x: at.x + this.boots + this.off + behind, y: at.y };
    this.draw(g, this.off + behind);
  }

  /** The car's springs answer after the man's feet have rolled back. */
  hit(at: number): void {
    this.dipsAt.push(at + STUMBLE_MS.handcar);
  }

  /** The hind wheel's stage place. Scraps use this instead of guessing from the man's painted width. */
  hindWheel(faces: "left" | "right"): WheelPlace {
    const side = faces === "left" ? 1 : -1;
    return { x: this.at.x + side * (this.long / 2 - DECK.in), y: this.at.y + TROLLEY_DECK };
  }

  /** Nobody stands on it. False once it is gone. */
  empty(g: Going): boolean {
    if (Number.isNaN(this.left)) {
      this.left = g.clock;
      this.dipped = g.clock;
    }
    const u = g.clock - this.left;
    const land = g.speed * g.scale * (1 + (DEPTH * (this.at.y - g.rail)) / (g.view.height - g.rail));
    this.at = { ...this.at, x: this.at.x + g.dt * land * Math.min(1, u / EMPTY.slows) ** 2 };
    this.root.alpha = Math.max(0, Math.min(1, (TROLLEY_GOES - u) / EMPTY.fades));
    this.draw(g, this.off);
    return u < TROLLEY_GOES;
  }

  private draw(g: Going, off: number): void {
    let due = false;
    let kept = 0;
    for (const at of this.dipsAt) {
      if (at <= g.clock) due = true;
      else this.dipsAt[kept++] = at;
    }
    this.dipsAt.length = kept;
    if (due) {
      this.dipped = g.clock;
    }
    const s = (g.clock - this.dipped) / 1000;
    this.deck.y = Number.isFinite(this.dipped) && s * 1000 <= DIP.ms ? DIP.by * Math.exp(-DIP.dies * s) * Math.cos(DIP.swings * s) : 0;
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
  private readonly pending = new Map<FigureId, number[]>();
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
      for (const hit of this.pending.get(at.id) ?? []) car.hit(hit);
      this.pending.delete(at.id);
    }
    car.under(g, at, man);
  }

  hit(who: FigureId, at: number): void {
    const car = this.cars.get(who);
    if (car !== undefined) car.hit(at);
    else this.pending.set(who, [...(this.pending.get(who) ?? []), at]);
  }

  hindWheel(who: FigureId, faces: "left" | "right"): WheelPlace | null {
    return this.cars.get(who)?.hindWheel(faces) ?? null;
  }

  /** Each frame, before the figures are drawn: the ones nobody came back to go. */
  draw(g: Going): void {
    this.root.visible = g.moving;
    for (const [who, car] of this.cars) {
      const stays = g.page === "fight" && (car.seen || !g.moving || car.empty(g));
      car.seen = false;
      if (stays) continue;
      car.root.destroy({ children: true });
      this.cars.delete(who);
    }
  }
}
