// The Devil's dining train (mechanics/train/foe-words/beside.ts), on the near line beside hers: he sits at his table on the
// last carriage, which is his figure, and before it run his kitchens and his engine, drawn here. They go wherever his
// carriage goes: past her as he comes, a place on or back as the lever moves them. When his dinner is served the hatches of
// the kitchens fly up, front to back, one for each of her places beside him, and a pan comes out of each. Once, at half his
// health, he drops back along her whole train, and they fly up all the way. As he falls the pin behind the last kitchen
// jumps out, and his train goes on without him.
//
// Every time here is the stage's own, so Fast has all of it, sooner.

import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { HATCH_MS } from "../blow.ts";
import { reachOf } from "../reach.ts";
import { SIZES } from "../sizes.tsx";
import { DRAW, INK } from "../skin.tsx";
import type { Marks, Point } from "./marks.ts";
import { Pen, out, over, scrap } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import STANDS from "./stands.json" with { type: "json" };

const TABLE = "enemy/devil_table";
const KITCHEN = "enemy/devil_kitchen";
const ENGINE = "enemy/devil_diner_engine";
/** Kitchens between his table and his engine: enough to run off the page wherever his table stands. */
const KITCHENS = 6;
/** How far one buffer lies over the next, in px of the paintings, which are all painted at one size. */
const COUPLED = 10;
/** The three hatches of a kitchen, front to back: where they are in the painting with them open, flap and all, and the pan over the last. */
const HATCHES = [[103, 218, 186, 214], [300, 218, 186, 214], [495, 218, 186, 214]] as const;
const PAN = [580, 18, 122, 136] as const;
/** How long the hatches stand open once the pans have landed. */
const SHUTS_MS = 420;
/** How long a pan is on its way, and how often it turns over. */
const FLIES_MS = 230;
const TURNS = 1.4;
/** He is left behind so long after the pin has jumped, and his train is off at this many px a ms, more each ms (at the paintings' size on a desk, 0.6). */
const RUNS_OFF = { from: 160, faster: 0.0016 } as const;
const PIN_MS = 620;

type Box = readonly [number, number, number, number];
const painted = (art: string, pose = "idle"): Box => SIZES[`char.${art.replace(/^enemy\//, "")}.${pose}`]!.box as Box;
const wideOf = (art: string): number => painted(art)[2] - painted(art)[0];
const WHEELS = (STANDS.wheels as unknown as Readonly<Record<string, Readonly<Record<string, readonly (readonly number[])[]>>>>)["devil_kitchen"]!["idle"]!;

type Kitchen = { readonly root: Container; readonly shut: Sprite; readonly open: readonly Sprite[] };
/** The hatches that fly up: how many, when the first does, so long after each the next, and by when all have. `to`: where their pans land then, null where none come out. */
type Dinner = { readonly n: number; readonly at: number; readonly every: number; readonly lands: number; readonly to: (() => Point) | null };
/** He drops back along her train: from where his carriage stood, from when, and by when he is there. */
type Drop = { readonly from: number; readonly at: number; readonly until: number };

/** A piece of a painting, by its px, as the page was sent it. */
function piece(art: PoseArt, id: string, pose: string, [x, y, w, h]: readonly [number, number, number, number]): Texture {
  const [l, t, r] = painted(id, pose);
  const k = (art.right - art.left) / (r - l);
  return new Texture({ source: art.texture.source, frame: new Rectangle(art.left + (x - l) * k, art.top + (y - t) * k, w * k, h * k) });
}

export class Diner {
  /** On the ground behind the figures: the kitchens and the engine. */
  readonly back = new Container();
  /** Over the figures: the pans. */
  readonly front = new Container();
  private readonly shade = new Graphics();
  private readonly turning = new Graphics();
  private readonly spokes = new Pen(this.turning);
  private readonly outlines: Outlines;
  private readonly marks: Marks;
  private readonly engine = new Sprite();
  private readonly kitchens: readonly Kitchen[];
  private readonly pans: Sprite[] = [];
  private readonly cut: Texture[] = [];
  private pan: Texture | null = null;
  private who: FigureId | null = null;
  private feet: Standing | null = null;
  private dinner: Dinner | null = null;
  private drop: Drop | null = null;
  /** When the pin jumped. */
  private left: number | null = null;

  constructor(outlines: Outlines, marks: Marks) {
    this.outlines = outlines;
    this.marks = marks;
    this.kitchens = Array.from({ length: KITCHENS }, () => {
      const root = new Container();
      return { root, shut: root.addChild(new Sprite()), open: HATCHES.map(() => root.addChild(new Sprite())) };
    });
    this.back.addChild(this.shade, this.engine, ...this.kitchens.map((k) => k.root), this.turning);
    this.back.visible = false;
  }

  /** Whose train it is, or null for nobody's. */
  get of(): FigureId | null {
    return this.who;
  }

  /** How far before his carriage's front his engine's nose is, where that is `w` px wide. */
  static before(w: number): number {
    return (w / wideOf(TABLE)) * (KITCHENS * (wideOf(KITCHEN) - COUPLED) + wideOf(ENGINE) - COUPLED);
  }

  /** The scene says who dines, and where his carriage stands; `now`: it stands so at once. */
  place(who: FigureId | null, feet: Standing | null, now: boolean): readonly Promise<void>[] {
    if (who === null) {
      if (this.left === null) this.clear();
      return [];
    }
    if (now) this.clear();
    this.who = who;
    if (feet !== null) this.feet = feet;
    return [this.outlines.load(KITCHEN), this.outlines.load(KITCHEN, "attack"), this.outlines.load(ENGINE)];
  }

  /** Dinner for `n` of her places: the first hatch opens at `t`, and every pan lands at `lands`. */
  serves(n: number, t: number, lands: number, to: () => Point): void {
    this.dinner = { n: Math.min(n, KITCHENS * HATCHES.length), at: t, every: HATCH_MS, lands, to };
  }

  /** From `t` to `until` he drops back from `from` to where the scene has him by then, past `n` of her places. */
  dropsBack(t: number, until: number, from: number, n: number): void {
    this.drop = { from, at: t, until };
    const hatches = Math.min(2 * n, KITCHENS * HATCHES.length);
    this.dinner = { n: hatches, at: t, every: (0.8 * (until - t)) / hatches, lands: until, to: null };
  }

  /**
   * How far off his carriage is drawn while he drops back, where the stage has it at `now` on its way to `goal`: the stage
   * takes it to any new place in the third of a second a single one takes, and he has the whole of her train to go by.
   */
  behind(t: number, goal: number, now: number): number {
    const { drop } = this;
    if (drop === null || t >= drop.until) return 0;
    const u = over(t, drop.at, drop.until - drop.at);
    return drop.from + (goal - drop.from) * u * u * (3 - 2 * u) - now;
  }

  /** The pin jumps out, and his train goes on without him. */
  leaves(t: number): void {
    if (this.left !== null || this.who === null) return;
    this.left = t;
    const f = this.feet;
    if (f === null || !Number.isFinite(t)) return;
    const k = f.w / wideOf(TABLE);
    const from = { x: f.x - reachOf(TABLE, "left").left * f.w, y: f.y - 100 * k };
    this.marks.add(t, t + PIN_MS, (pen, now) => {
      const u = over(now, t, PIN_MS);
      const at = { x: from.x + 150 * k * u, y: from.y - 900 * k * u * (1 - u) * 1.2 + 90 * k * u * u };
      pen.at(at.x, at.y, 11 * u, k).poly([-7, -34, 7, -34, 7, 30, 0, 40, -7, 30], DRAW.steel, 4 * k).poly([-20, -46, 20, -46, 20, -32, -20, -32], DRAW.devil, 4 * k);
      if (u < 0.3) for (let i = 0; i < 6; i++) pen.at(from.x + Math.cos(i * 1.05) * 90 * k * out(u / 0.3), from.y + Math.sin(i * 1.05) * 70 * k * out(u / 0.3), i, k).poly(scrap(i, 13), i % 2 === 0 ? DRAW.lamp : DRAW.white, 3 * k);
    });
  }

  /** The stage has the replay skipped: all of it is as it ends. */
  snap(): void {
    this.dinner = this.drop = null;
    if (this.left !== null) this.clear();
  }

  clear(): void {
    this.who = this.feet = this.dinner = this.drop = this.left = null;
    this.back.visible = false;
    for (const p of this.pans) p.visible = false;
  }

  private dress(): boolean {
    if (this.pan !== null) return true;
    const [shut, open, engine] = [this.outlines.of(KITCHEN), this.outlines.of(KITCHEN, "attack"), this.outlines.of(ENGINE)];
    if (shut === null || open === null || engine === null) return false;
    const whole = (o: { readonly art: PoseArt }): Texture => {
      const { texture, left, top, right, bottom } = o.art;
      return new Texture({ source: texture.source, frame: new Rectangle(left, top, right - left, bottom - top) });
    };
    const [closed, front, ...flaps] = [whole(shut), whole(engine), ...HATCHES.map((h) => piece(open.art, KITCHEN, "attack", h))];
    this.pan = piece(open.art, KITCHEN, "attack", PAN);
    this.cut.push(closed!, front!, ...flaps, this.pan);
    this.engine.texture = front!;
    this.engine.anchor.set(1, 1);
    for (const k of this.kitchens) {
      k.shut.texture = closed!;
      k.shut.anchor.set(1, 1);
      k.open.forEach((s, i) => (s.texture = flaps[i]!));
    }
    return true;
  }

  /** `table`: his carriage as it is drawn this frame, or null once it has gone. */
  draw(g: Going, t: number, table: Standing | null): void {
    this.shade.clear();
    this.turning.clear();
    const { feet } = this;
    this.back.visible = feet !== null && this.who !== null && this.dress();
    if (!this.back.visible || feet === null) return;
    const at = table ?? feet;
    const k = feet.w / wideOf(TABLE);
    const since = this.left === null ? 0 : Math.max(0, t - this.left - RUNS_OFF.from);
    const off = Number.isFinite(since) ? (RUNS_OFF.faster * since * since * k) / 0.6 : Number.POSITIVE_INFINITY;
    let right = (this.left === null ? at.x : feet.x) - reachOf(TABLE, "left").left * feet.w + COUPLED * k - off;
    const [l, , r, b] = painted(KITCHEN);
    const step = (r - l - COUPLED) * k;
    const { dinner } = this;
    const hatchAt = (n: number): Point => {
      // The nearest to his table is the last of them.
      const [i, j] = [Math.floor(n / HATCHES.length), HATCHES.length - 1 - (n % HATCHES.length)];
      const [x, y, w, h] = HATCHES[j]!;
      return { x: right - i * step - (r - x - w / 2) * k, y: at.y - (b - y - 0.6 * h) * k };
    };
    const hatches = Array.from({ length: dinner?.n ?? 0 }, (_, i) => hatchAt(i));
    for (const [i, kitchen] of this.kitchens.entries()) {
      const { root, shut, open } = kitchen;
      const x = right - i * step;
      root.visible = x > g.view.left - 60 && x - step < g.view.right + 60;
      if (!root.visible) continue;
      // Each goes over the joints of the rail on its own.
      const bob = g.moving ? 1.6 * k * Math.sin(g.clock / 190 + i * 1.7) : 0;
      root.position.set(x, at.y + bob);
      shut.scale.set((k * (r - l)) / shut.texture.width);
      open.forEach((s, j) => {
        const n = i * HATCHES.length + (HATCHES.length - 1 - j);
        const opens = dinner === null ? 0 : dinner.at + (dinner.n - 1 - n) * dinner.every;
        s.visible = (dinner !== null && n < dinner.n && t >= opens && t < dinner.lands + SHUTS_MS + 30 * n) || (this.left !== null && g.moving && Math.floor((t - this.left) / 130 + 0.4 * n) % 3 === 0);
        const [hx, hy, w] = HATCHES[j]!;
        s.position.set((hx - r) * k, (hy - b) * k);
        s.scale.set((k * w) / s.texture.width);
      });
      this.shade.ellipse(x - step / 2, at.y, 0.47 * step, 0.05 * step).fill({ color: INK.plumDeep, alpha: 0.5 });
      if (!g.moving) continue;
      const way = g.way * g.scale + off;
      for (const [w, [wx, wy, wr]] of WHEELS.entries()) this.spokes.at(x + (wx! - r) * k, at.y + bob + (wy! - b) * k, -way / (wr! * k) + w * 2.4, wr! * k).poly([0.1, -0.13, 0.68, -0.1, 0.68, 0.1, 0.1, 0.13], DRAW.steel);
    }
    right -= KITCHENS * step;
    this.engine.visible = right > g.view.left - 60;
    this.engine.position.set(right, at.y);
    this.engine.scale.set((k * wideOf(ENGINE)) / this.engine.texture.width);
    if (this.engine.visible) this.shade.ellipse(right - 0.5 * k * wideOf(ENGINE), at.y, 0.47 * k * wideOf(ENGINE), 0.05 * step).fill({ color: INK.plumDeep, alpha: 0.5 });
    this.fly(g, t, k, hatches);
    if (this.left !== null && off > g.view.right - g.view.left + 2 * step) this.clear();
  }

  /** The pans on their way. Out of a hatch that is off the page, from the page's edge. */
  private fly(g: Going, t: number, k: number, hatches: readonly Point[]): void {
    const { dinner } = this;
    const u = dinner === null ? 0 : over(t, dinner.lands - FLIES_MS, FLIES_MS);
    const flies = g.moving && dinner?.to != null && u > 0 && u < 1;
    while (flies && this.pans.length < hatches.length) this.pans.push(this.front.addChild(new Sprite(this.pan!)));
    for (const [i, s] of this.pans.entries()) {
      s.visible = flies && i < hatches.length;
      if (!s.visible) continue;
      const [a, b] = [{ x: Math.max(g.view.left - 40 - 30 * i, hatches[i]!.x), y: hatches[i]!.y }, dinner!.to!()];
      // They fan out over the train and close on her.
      const high = (0.5 + 0.16 * (i % 3)) * 220 * k * 4 * u * (1 - u);
      s.anchor.set(0.5);
      s.scale.set((k * PAN[2]) / s.texture.width);
      s.position.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - high);
      s.rotation = (i % 2 === 0 ? 1 : -1) * 2 * Math.PI * TURNS * u + i;
    }
    if (dinner !== null && t > dinner.lands + SHUTS_MS + 30 * dinner.n) this.dinner = null;
  }

  destroy(): void {
    for (const x of this.cut) x.destroy();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
