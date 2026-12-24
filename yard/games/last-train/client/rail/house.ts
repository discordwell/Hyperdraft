// The house the Company Town throws in front of her train (content foes.ts `throws`; beats.tsx has how long the page waits
// for it). The Town squats, its houses rattle, and it springs up as its front house goes off it like a cork, over the whole
// train and out at the top of the page. Under it runs its shadow, that stops where it will come down and lies there small
// and pale until her next pass, and grows with every carriage of that. Then the house falls into it, crooked, and earth
// flies. It is pushed along the line from there on, until it is shot to bits or run into (falls.ts).

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { DRAW } from "../skin.tsx";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import type { Marks, Point } from "./marks.ts";
import { out, over, scrap, thud } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import { seed } from "./smoke.ts";

/** Where a house on its way will stand: its figure's own feet and height. */
export type HouseUp = { readonly who: FigureId; readonly x: number; readonly y: number; readonly h: number };

const ART = "enemy/company_house";
/** Whether a figure is the house. */
export const isHouse = (art: string): boolean => art === ART;

/** How long the Town gathers itself before the house goes, how long that flies, and how long it falls, ms (beats.tsx holds the page for them). */
export const HOUSE_MS = { heaves: 600, flies: 650, falls: 230, lands: 600 } as const;
/** When the Town is back on its wheels, from the start of its heave. */
export const TOWN_DROPS_MS = 1340;

/** The Town's own heave: how far it is turned, degrees, nose up; and how high it stands, by its height. */
const HEAVE: { readonly turn: Track; readonly high: Track } = {
  turn: [[150, 0], [560, -2.4, "in"], [600, -2.4], [720, 7.5, "out"], [1180, 5.5], [TOWN_DROPS_MS, 0, "in"], [1420, 1.5, "out"], [1500, 0, "in"]],
  high: [[150, 0], [560, -0.025], [600, -0.025], [700, 0.05, "out"], [1180, 0.025], [TOWN_DROPS_MS, 0, "in"]],
};
/** Half the way from its front wheel to its back one, by its height: it stands on one of them as it tips. */
const AXLE = 0.5;

/** The house coming down: how high it still is, by the way it falls, and how far it is turned, degrees. */
const FALL: { readonly high: Track; readonly turn: Track } = {
  high: [[0, 1], [HOUSE_MS.falls, 0, "in"], [320, 0.035, "out"], [410, 0, "in"], [470, 0.01, "out"], [530, 0, "in"]],
  turn: [[0, -34], [HOUSE_MS.falls, 10], [320, -4, "out"], [410, 3, "in"], [530, 0]],
};

/** The Town's painting, px of it: how tall the Town stands in it, and the middle of the front house from the middle of its foot. */
const TOWN = { high: 499, x: -261, y: -400 } as const;
/** The house's own: its width, how high it is at rest, and its middle in the picture it flies in. */
const HOUSE = { width: 470, high: 225, x: 216, y: 200 } as const;

export class House {
  /** Under the figures: its shadow. Over them: the house itself, and the earth at its foot. */
  readonly ground = new Graphics();
  readonly front = new Container();
  private readonly sprite = new Sprite(Texture.EMPTY);
  private readonly earth = new Graphics();
  private readonly outlines: Outlines;
  private readonly marks: Marks;
  private up: HouseUp | null = null;
  private heave: { readonly who: FigureId; readonly at: number; dropped: boolean } | null = null;
  private flight: { readonly at: number; readonly from: Point; readonly k: number } | null = null;
  /** The turn it was thrown in, and how far her next pass has gone, 0 to 1. */
  private turn = 0;
  private pass: { readonly cars: number; fired: number } | null = null;
  private near = 0;
  private fall: { readonly who: FigureId; readonly at: number; readonly high: number; landed: boolean } | null = null;
  private drawn = false;

  constructor(outlines: Outlines, marks: Marks) {
    this.outlines = outlines;
    this.marks = marks;
    this.sprite.visible = false;
    this.front.addChild(this.earth, this.sprite);
  }

  /** What the page has of it, each time that changes. `t`: the stage's time; `now`: it is there at once, with no way to it. */
  place(up: HouseUp | null, turn: number, t: number, now: boolean): void {
    if (up !== null) {
      void this.outlines.load(ART, "attack");
      if (this.up === null) {
        this.turn = turn;
        this.near = 0;
        this.fall = null;
      }
    } else if (this.up !== null && !now) this.falls(this.up, t);
    if (now) this.flight = this.fall = null;
    if (up === null) this.pass = null;
    this.up = up;
  }

  /** The Town gathers itself to throw it. */
  heaves(who: FigureId, t: number): void {
    this.heave = { who, at: t, dropped: false };
  }

  /** It goes off the Town, that stands at `town`. */
  flies(town: Standing | null, t: number): void {
    if (town === null) return;
    const k = town.h / TOWN.high;
    this.flight = { at: t, from: { x: town.x + TOWN.x * k, y: town.y + TOWN.y * k }, k };
  }

  /** A pass begins, in `turn`; each of its carriages brings the house nearer, but in the turn it was thrown in. */
  passes(cars: number, turn: number): void {
    this.pass = this.up !== null && turn > this.turn ? { cars, fired: 0 } : null;
  }
  car(): void {
    if (this.pass !== null) this.pass.fired++;
  }

  /** It comes down now. */
  lands(who: FigureId, t: number): void {
    if (this.fall?.who === who) this.fall = { ...this.fall, at: t };
  }
  private falls(up: HouseUp, t: number): void {
    this.flight = null;
    this.fall = { who: up.who, at: t, high: up.y + up.h, landed: false };
  }

  /** What the Town and the house do of their own on top of how a foe rides, or null. */
  carry(who: FigureId, art: string, h: number, g: Going | null, t: number): Carry | null {
    if (this.heave?.who === who) {
      const now = t - this.heave.at;
      if (now >= 1500) return null;
      const turn = (valueAt(HEAVE.turn, now) * Math.PI) / 180;
      const rattles = now < HOUSE_MS.heaves ? over(now, 100, 400) : 0;
      return { dx: Math.sin(t / 11) * 0.008 * h * rattles, dy: -(valueAt(HEAVE.high, now) + AXLE * Math.abs(Math.sin(turn))) * h, turn, breathes: false, value: 1 };
    }
    if (!isHouse(art)) return null;
    const [clock, goes] = [g?.clock ?? 0, Math.min(1.4, Math.abs(g?.pace ?? 0))];
    // It grinds along the rails before her.
    const grinds = { dx: Math.sin(clock / 210) * 0.008 * h * goes, dy: -Math.abs(Math.sin(clock / 87)) * 0.012 * h * goes, turn: Math.sin(clock / 131) * 0.008 * goes };
    const f = this.fall?.who === who ? this.fall : null;
    const now = f === null ? Number.POSITIVE_INFINITY : t - f.at;
    const settled = over(now, HOUSE_MS.falls, 370);
    return {
      dx: grinds.dx * settled,
      dy: grinds.dy * settled - valueAt(FALL.high, now) * (f?.high ?? 0),
      turn: grinds.turn * settled + (valueAt(FALL.turn, now) * Math.PI) / 180,
      breathes: false,
      value: 1,
    };
  }

  /** Whether her train feels it this frame: the Town is back on its wheels, or the house is down. `at`: where a figure stands. */
  jolts(t: number, at: (who: FigureId) => Standing | null, k: number): boolean {
    let felt = false;
    const [h, f] = [this.heave, this.fall];
    if (h !== null && !h.dropped && t - h.at >= TOWN_DROPS_MS) {
      h.dropped = felt = true;
      thud(this.marks, t, () => at(h.who), 3, 1.4 * k);
      this.steams(t, () => at(h.who));
    }
    if (h !== null && t - h.at > 1600) this.heave = null;
    if (f !== null && !f.landed && t - f.at >= HOUSE_MS.falls) {
      f.landed = felt = true;
      thud(this.marks, t, () => at(f.who), 3, 1.5 * k);
      this.clods(t, () => at(f.who));
    }
    return felt;
  }

  /** The steam the Town lets go as it is down again: a puff under each of its ends. */
  private steams(t: number, at: () => Standing | null): void {
    this.marks.add(t, t + 620, (pen, now) => {
      const s = at();
      if (s === null) return;
      const u = over(now, t, 620);
      for (const side of [-1, 1] as const) {
        const r = 0.11 * s.h * out(Math.min(1, u / 0.35)) * (1 - over(u, 0.35, 0.65));
        if (r > 1) pen.at(s.x + side * (0.62 + 0.22 * out(u)) * s.h, s.y - 0.06 * s.h - 0.1 * s.h * u).puff([[0, 0, r], [side * 0.9 * r, 0.25 * r, 0.7 * r], [-side * 0.8 * r, 0.3 * r, 0.6 * r]], DRAW.white, 0.008 * s.h);
      }
    });
  }

  /** The earth it throws up as it goes in, to both sides. */
  private clods(t: number, at: () => Standing | null): void {
    this.marks.add(t, t + 640, (pen, now) => {
      const s = at();
      if (s === null) return;
      const ms = now - t;
      for (let i = 0; i < 16; i++) {
        const [a, b, c] = [seed(i + 11), seed(i + 97), seed(i + 193)];
        const turn = -Math.PI / 2 + (i % 2 === 0 ? -1 : 1) * (0.25 + 0.75 * a);
        const v = (0.55 + 0.7 * b) * 0.0034 * s.h;
        const fell = Math.min(0.12 * s.h, Math.sin(turn) * v * ms + 0.0000112 * s.h * ms * ms);
        pen.at(s.x + (i % 2 === 0 ? -1 : 1) * 0.3 * s.w + Math.cos(turn) * v * ms, s.y + fell, a * 6 + ms * 0.012 * (b - 0.5), 1 - over(ms, 460, 180)).poly(scrap(i, (0.03 + 0.05 * c) * s.h), i % 3 === 0 ? DRAW.muzzle : DRAW.patch, 1.6);
      }
    });
  }

  clear(): void {
    this.up = this.heave = this.flight = this.pass = this.fall = null;
    this.near = 0;
  }

  /** The replay is skipped to its end: nothing is under way, and it is where the page has it. */
  snap(): void {
    this.heave = this.flight = this.fall = null;
  }

  /** `standing`: the house where it is down, or null; `engine`: her engine, over which it goes out. */
  draw(g: Going, t: number, standing: Standing | null): void {
    if (this.drawn) {
      this.ground.clear();
      this.earth.clear();
    }
    this.sprite.visible = false;
    this.drawn = this.up !== null || standing !== null;
    const { up } = this;
    if (up !== null) {
      const now = g.moving && this.flight !== null ? t - this.flight.at : Number.POSITIVE_INFINITY;
      const u = over(now, 0, HOUSE_MS.flies);
      const goal = this.pass === null ? 0 : Math.min(1, this.pass.fired / Math.max(1, this.pass.cars));
      this.near = g.moving ? this.near + (goal - this.near) * (1 - Math.exp(-g.dt / 90)) : goal;
      if (this.flight !== null && u < 1) this.flown(g, this.flight, up, u);
      // It runs along the ground under the house, and slows into its place.
      const from = this.flight?.from.x ?? up.x;
      const wide = up.h * (0.42 + 0.42 * this.near + (u < 1 ? 0.3 * (1 - u) : 0)) * (g.moving ? 1 + 0.03 * Math.sin(g.clock / 240) : 1);
      const x = u < 1 ? from + (up.x - from) * (1 - (1 - u) ** 1.6) : up.x;
      this.ground.ellipse(x, up.y + 2, wide, 0.13 * wide).fill({ color: DRAW.ironDeep, alpha: 0.38 + 0.3 * this.near });
    }
    if (standing !== null && g.moving && !this.inAir(t)) this.ploughs(g, standing);
  }

  private inAir = (t: number): boolean => this.fall !== null && t - this.fall.at < HOUSE_MS.falls;

  /** The house on its way: up off the Town, over the train, once round, and out over the engine. */
  private flown(g: Going, f: NonNullable<House["flight"]>, up: HouseUp, u: number): void {
    const o = this.outlines.of(ART, "attack");
    if (o === null) return;
    const px = HOUSE.width / o.art.width;
    const k = f.k + (up.h / HOUSE.high - f.k) * u;
    const to = { x: g.engine.x - 0.1 * g.engine.w, y: -0.75 * up.h };
    this.sprite.visible = true;
    this.sprite.texture = o.art.texture;
    this.sprite.anchor.set(HOUSE.x / HOUSE.width, (HOUSE.y * o.art.width) / HOUSE.width / o.art.height);
    this.sprite.scale.set(k * px);
    // Off like a cork, then level over the carriages.
    this.sprite.position.set(f.from.x + (to.x - f.from.x) * u, f.from.y - 0.3 * up.h * Math.sin(Math.PI * Math.min(1, u * 1.35)) + (to.y - f.from.y) * u ** 2.4);
    this.sprite.rotation = -2 * Math.PI * out(u) ** 1.2;
  }

  /** What it pushes before it: a heap at its foot, and stones that fall behind with the land. */
  private ploughs(g: Going, s: Standing): void {
    const big = 0.15 * s.h, x = s.x - 0.4 * s.w;
    const at = (corners: readonly number[]): number[] => corners.map((v, i) => (i % 2 === 0 ? x : s.y + 0.02 * s.h) + v * big);
    this.earth.poly(at([-1.6, 0.3, -1.2, -0.16, -0.7, -0.3, -0.35, -0.75, 0.1, -0.55, 0.5, -0.8, 1, -0.3, 1.7, 0.3])).fill({ color: DRAW.patch }).stroke({ color: DRAW.line, width: 2, join: "round" });
    this.earth.poly(at([-0.75, 0, -0.4, -0.45, -0.1, -0.3, -0.35, 0.05])).fill({ color: DRAW.muzzle });
    if (g.pace < 0.05) return;
    for (let i = 0; i < 4; i++) {
      const u = (g.way / (0.9 * s.h) + i / 4) % 1;
      const n = i + 4 * (Math.floor(g.way / (0.9 * s.h) + i / 4) % 7);
      const r = (0.035 + 0.035 * seed(n + 5)) * s.h * (1 - over(u, 0.75, 0.25));
      const [cx, cy] = [x + (-0.4 + 1.5 * u) * 0.55 * s.h, s.y - Math.sin(Math.PI * u) * (0.12 + 0.2 * seed(n + 41)) * s.h];
      this.earth.poly(scrap(n, r).map((v, j) => v + (j % 2 === 0 ? cx : cy))).fill({ color: i % 2 === 0 ? DRAW.patch : DRAW.muzzle }).stroke({ color: DRAW.line, width: 1.4, join: "round" });
    }
  }
}
