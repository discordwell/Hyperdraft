// The Copy Works' own train (mechanics/train/foe-words/copies.ts): it stands under her engine on the near line and pulls a
// bare iron wagon under each of her carriages. As it casts, its arm goes out over a wagon and pours, and a copy of the
// carriage above grows there white-hot and goes dull: the carriage's own painting in the inks of iron. From then on the
// copy goes as its carriage goes, a beat later. As the copies strike, what each gives back runs up the line into the
// Works; one whose carriage leaves the train goes white-hot again and runs down as slag. Where the Works falls, its train
// is left behind from the back.
//
// Every time here is the stage's own, so Fast has all of it, sooner.

import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { figureSheet } from "../art.tsx";
import { ART, FIG } from "../shape.tsx";
import { DRAW, INK } from "../skin.tsx";
import { HOT, IRON, inked } from "./iron.ts";
import { goesBy } from "./land.ts";
import type { Point } from "./marks.ts";
import { Marks, Pen, out, over, scrap } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import STANDS from "./stands.json" with { type: "json" };

/** Who casts copies, and the card whose carriage each of her flatcars has a copy of, by the flatcar's number (scene.tsx `Running.copies`, in JSON). */
export type Copied = { readonly who: FigureId; readonly cards: Readonly<Record<string, number>> };

const ARM = "enemy/copy_arm";
/** Where the arm is pinned on the Works' roof, from the middle of its foot: shares of its width and of its height. */
const PIN = [-0.277, 0.758] as const;
/** The arm's hub and its spout, by its painting: shares of the painted part from its left and its top. */
const HUB = [0.962, 0.427] as const;
const SPOUT = [0.168, 0.97] as const;
/** Where the arm's painting is cut, as shares of it from its left: its head ends, its bars begin and end, and its hub begins. The bars alone stretch, from the hub to where the head is held. */
const CUT = { head: 0.214, bars: [0.2, 0.95], hub: 0.922 } as const;
const HELD = [0.207, 0.42] as const;
/** How high the arm is drawn, as a share of the Works', folded; its bars grow flatter as it goes out, and no flatter than this. */
const TALL = 0.3;
const FLATTEST = 0.55;

/** One copy cast, as shares of the time its cue has: the arm is over the wagon, and the copy stands. It is dull so long after, ms. */
const CAST = { there: 0.4, stands: 0.95, cools: 620 } as const;
/** The arm folds in this long after its last copy. */
const FOLDS_MS = 180;
/** One that melts: white-hot, then down; its slag is left behind for so long. */
const MELTS = { hot: 110, down: 330, slag: 900 } as const;
/** How long what a copy gives back is on its way to the Works. */
const GIVES_MS = 300;
/** How far behind her carriage's a copy's moves are. */
const LATE_MS = 90;
/** The most a wagon goes up with the carriage over it, as a share of its width. */
const SHAKES = 0.04;
/** One that the page says is there, or is gone, and whose moment is not told: it is there so soon after. */
const UNTOLD_MS = 1400;
/** As the Works falls, each wagon is let go so long after the one behind it. */
const LETS_GO = { first: 1480, each: 110, by: 700 } as const;

/** The wheels of a carriage's painting: each middle and radius, as shares of the painted part's width, from its middle and its foot. */
const WHEELS = STANDS.wheels as unknown as Readonly<Record<string, Readonly<Record<string, readonly (readonly number[])[]>>>>;
const wheels = new Map<string, readonly (readonly [number, number, number])[]>();
function wheelsOf(art: string): readonly (readonly [number, number, number])[] {
  let on = wheels.get(art);
  if (on === undefined) {
    const box = figureSheet(art, "idle")?.box;
    const w = box === undefined ? 1 : box[2] - box[0];
    wheels.set(art, (on = box === undefined ? [] : (WHEELS[art]?.["idle"] ?? []).map(([x, y, r]) => [(x! - box[0]) / w - 0.5, (y! - box[3]) / w, r! / w] as const)));
  }
  return on;
}

type Look = { readonly iron: Texture; readonly hot: Texture };
/** `born`: when it is cast, -Infinity for one that stood as the page came, null until that is told; `goes` the same for its melting. */
type Copy = { readonly card: number; readonly art: string; readonly asked: number; born: { readonly at: number; readonly ms: number } | null; leaves: number | null; goes: number | null; gave: number };
type Wagon = { readonly root: Container; readonly iron: Sprite; readonly hot: Sprite; x: number | null; y: number; w: number };

const smooth = (u: number): number => u * u * (3 - 2 * u);

export class Copies {
  /** On the ground behind the figures: the wagons and what stands on them. */
  readonly back = new Container();
  /** Over the figures: the arm, what it pours, and what the copies give. */
  readonly front = new Container();
  private readonly shade = new Graphics();
  private readonly turning = new Graphics();
  private readonly spokes = new Pen(this.turning);
  private readonly arm = new Container();
  private readonly armOf = { bars: this.arm.addChild(new Sprite()), hub: this.arm.addChild(new Sprite()), head: this.arm.addChild(new Sprite()) } as const;
  private readonly marks = new Marks();
  private readonly outlines: Outlines;
  private readonly looks = new Map<string, Look>();
  private readonly wagons = new Map<number, Wagon>();
  private readonly copies = new Map<number, Copy>();
  private who: FigureId | null = null;
  private cars = 0;
  /** Where the Works stands as the scene has it, its ride left out, and how tall. */
  private feet: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null = null;
  /** The arm goes over these, each from when until when. */
  private aims: { readonly n: number; readonly at: number; readonly ms: number }[] = [];
  private falls: number | null = null;
  private gone = 0;
  private way: number | null = null;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.back.addChild(this.shade, this.turning);
    this.front.addChild(this.arm, this.marks.root);
    this.arm.visible = false;
  }

  /** The scene says who casts, what is cast, and how many carriages hers has, by their pictures; `now`: it stands so at once. */
  place(said: Copied | null, arts: ReadonlyMap<number, string>, feet: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null, t: number, now: boolean): readonly Promise<void>[] {
    if (said === null) {
      if (this.falls === null) this.clear();
      return [];
    }
    if (now) this.clear();
    this.who = said.who;
    this.cars = arts.size;
    if (feet !== null) this.feet = feet;
    for (const [n, c] of this.copies)
      if (said.cards[String(n)] !== c.card && c.leaves === null) {
        const moved = Object.entries(said.cards).find(([, card]) => card === c.card);
        // Her carriages have changed places, and the copies with them.
        if (moved !== undefined) this.copies.delete(n);
        else c.leaves = t;
      }
    for (const [f, card] of Object.entries(said.cards)) {
      const n = Number(f);
      const art = arts.get(n);
      if (art === undefined || this.copies.get(n)?.card === card) continue;
      const stood = now || this.stood.has(card);
      this.copies.set(n, { card, art, asked: t, born: stood ? { at: Number.NEGATIVE_INFINITY, ms: 1 } : (this.told.get(n) ?? null), leaves: null, goes: null, gave: Number.NEGATIVE_INFINITY });
      this.stood.add(card);
    }
    this.told.clear();
    return [...new Set([ART.empty, ...arts.values()])].map((art) => this.outlines.load(art)).concat(this.outlines.load(ARM));
  }
  /** The cards that have had a copy in this fight: one of these at another place has only moved. */
  private readonly stood = new Set<number>();
  /** What was told to be cast before the scene had it. */
  private readonly told = new Map<number, { readonly at: number; readonly ms: number }>();

  /** Who casts them, or null for nobody. */
  get of(): FigureId | null {
    return this.who;
  }

  /** The arm goes out over wagon `n` at `t` and casts what stands above it there, in `ms`. */
  cast(n: number, t: number, ms: number): void {
    const c = this.copies.get(n);
    if (c === undefined) this.told.set(n, { at: t, ms });
    else c.born = { at: t, ms };
    this.aims = [...this.aims.filter((a) => a.at + a.ms + FOLDS_MS > t), { n, at: t, ms }];
    const from = t + CAST.there * ms, to = t + CAST.stands * ms;
    this.marks.add(from, to, (pen, now) => {
      const [tip, w] = [this.tip(now), this.wagons.get(n)];
      if (tip === null || w?.x == null) return;
      const u = over(now, from, to - from);
      const [half, foot] = [0.016 * w.w * (1 - 0.5 * u), w.y - 0.16 * w.w];
      const [top, end] = [tip.y + (foot - tip.y) * Math.max(0, (u - 0.8) / 0.2), tip.y + (foot - tip.y) * Math.min(1, u / 0.25)];
      pen.at(tip.x, 0).poly([-half, top, half, top, 1.25 * half, end, -1.25 * half, end], DRAW.lamp, 0.012 * w.w).poly([-0.4 * half, top, 0.3 * half, top, 0.4 * half, end, -0.4 * half, end], DRAW.white);
      const beat = Math.floor((now - from) / 45);
      if (u > 0.2) for (let i = 0; i < 4; i++) pen.at(tip.x + (i - 1.5) * 0.07 * w.w, foot - (0.05 + 0.05 * ((beat + i) % 3)) * w.w, beat + i).poly(scrap(beat + i, 0.018 * w.w), i % 2 === 0 ? DRAW.lamp : DRAW.white, 0.008 * w.w);
    });
  }

  /** The copy on wagon `n` goes with its carriage. */
  melts(n: number, t: number): void {
    const c = this.copies.get(n);
    if (c !== undefined) c.goes = c.leaves = t;
  }

  /** What the copy on wagon `n` gives back sets out for the Works. */
  gives(n: number, t: number): void {
    const c = this.copies.get(n);
    if (c !== undefined) c.gave = t;
    const to = t + GIVES_MS;
    this.marks.add(t, to, (pen, now) => {
      const [w, f] = [this.wagons.get(n), this.feet];
      if (w?.x == null || f === null) return;
      const u = smooth(over(now, t, GIVES_MS));
      const [a, b] = [{ x: w.x - 0.4 * w.w, y: w.y - 0.2 * w.w }, { x: f.x + 0.3 * f.w, y: f.y - 0.3 * f.h }];
      const [x, y] = [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - 0.1 * w.w * Math.sin(Math.PI * u)];
      const r = 0.045 * w.w, tail = Math.min(x < a.x ? a.x - x : 0, 7 * r);
      pen.at(x, y).poly([0, -0.7 * r, tail, 0, 0, 0.7 * r], DRAW.lamp, 0.3 * r).dot(0, 0, r, DRAW.lamp, 0.35 * r).dot(-0.1 * r, 0, 0.55 * r, DRAW.white);
    });
  }

  /** The Works goes: its train is let go, wagon by wagon from the back. */
  falling(t: number): void {
    this.falls ??= t;
  }

  /** The stage has the replay skipped: all of it is as it ends. */
  snap(): void {
    this.marks.clear();
    this.aims = [];
    for (const [n, c] of this.copies) {
      if (c.leaves !== null) this.copies.delete(n);
      else c.born = { at: Number.NEGATIVE_INFINITY, ms: 1 };
    }
  }

  clear(): void {
    this.marks.clear();
    this.aims = [];
    this.copies.clear();
    this.stood.clear();
    this.told.clear();
    this.who = this.falls = this.feet = this.way = null;
    this.gone = 0;
    for (const w of this.wagons.values()) w.root.destroy({ children: true });
    this.wagons.clear();
    this.arm.visible = false;
  }

  private look(art: string): Look | null {
    let on = this.looks.get(art);
    if (on !== undefined) return on;
    const o = this.outlines.of(art);
    if (o === null) return null;
    this.looks.set(art, (on = { iron: inked(o.art, IRON), hot: inked(o.art, HOT) }));
    return on;
  }

  /** Where the arm's hub is, by where the Works is drawn. */
  private pin: Point | null = null;
  /** Where the spout is at `t`, or null while the arm is in. */
  private tip(t: number): Point | null {
    const { pin, feet } = this;
    const last = this.aims.at(-1);
    if (pin === null || feet === null || last === undefined || t < this.aims[0]!.at || t >= last.at + last.ms + FOLDS_MS) return null;
    const home = { x: pin.x + 0.2 * feet.w, y: pin.y - 0.1 * feet.h };
    let at: Point = home;
    for (const a of this.aims) {
      if (t < a.at) break;
      const w = this.wagons.get(a.n);
      if (w?.x == null) continue;
      const to = { x: w.x, y: w.y - 0.62 * w.w };
      const u = smooth(over(t, a.at, CAST.there * a.ms));
      at = { x: at.x + (to.x - at.x) * u, y: at.y + (to.y - at.y) * u };
    }
    const u = smooth(over(t, last.at + last.ms, FOLDS_MS));
    return { x: at.x + (home.x - at.x) * u, y: at.y + (home.y - at.y) * u };
  }

  /** `works`: the Works as it is drawn this frame, or null once it has gone. */
  draw(g: Going, t: number, works: Standing | null): void {
    const passed = g.moving && this.way !== null ? g.way - this.way : 0;
    this.way = g.moving ? g.way : null;
    this.shade.clear();
    this.turning.clear();
    const { feet } = this;
    if (feet === null || this.who === null) return;
    // What the Works does, coming or striking, its whole train does with it.
    const dx = works === null ? 0 : works.x - feet.x;
    this.pin = works === null ? null : { x: works.x + PIN[0] * works.w, y: works.y - PIN[1] * works.h };
    const by = goesBy(feet.y, { rail: g.rail, height: g.view.height, scale: g.scale });
    if (this.falls !== null) this.gone += passed * by;
    let left = 0;
    for (let n = 1; n <= this.cars; n++) {
      const car = g.standing.find((s) => s.id === FIG.car(n)) ?? null;
      let w = this.wagons.get(n);
      if (w === undefined) {
        const root = this.back.addChildAt(new Container(), 1);
        w = { root, iron: root.addChild(new Sprite()), hot: root.addChild(new Sprite()), x: null, y: feet.y, w: 0 };
        this.wagons.set(n, w);
      }
      if (car !== null) {
        // It goes as her carriage goes, a beat later.
        const k = !g.moving || w.x === null || works !== null && Math.abs(dx) > 60 ? 1 : 1 - Math.exp(-g.dt / LATE_MS);
        // A carriage let down onto hers from over the train shakes it, and no more.
        const y = feet.y + 0.6 * Math.max(-SHAKES * car.w, car.y - g.rail);
        w.x = w.x === null || k === 1 ? car.x + dx : w.x + (car.x + dx - w.x) * k;
        w.y += (y - w.y) * k;
        w.w = car.w;
      }
      if (w.x === null) continue;
      if (this.falls !== null) {
        const from = this.falls + LETS_GO.first + (this.cars - n) * LETS_GO.each;
        w.x += passed * by * over(t, from, LETS_GO.by);
        if (g.moving && w.x - w.w > g.view.right) {
          w.root.visible = false;
          left++;
          continue;
        }
      }
      this.wagon(g, t, n, w, car);
    }
    for (const [n, w] of this.wagons) if (n > this.cars) w.root.visible = false;
    this.reach(t);
    this.marks.draw(t, g.moving);
    if (this.falls !== null && left === this.cars && g.moving) this.clear();
  }

  private wagon(g: Going, t: number, n: number, w: Wagon, car: Standing | null): void {
    let c = this.copies.get(n);
    if (c !== undefined && g.moving) {
      if (c.born === null && t - c.asked > UNTOLD_MS) c.born = { at: t, ms: 1 };
      if (c.leaves !== null && c.goes === null && t - c.leaves > UNTOLD_MS) c.goes = t;
      if (c.goes !== null && t >= c.goes + MELTS.hot + MELTS.down) {
        this.slag(w, t, g);
        this.copies.delete(n);
        c = undefined;
      }
    }
    const { born = null, goes = null, gave = Number.NEGATIVE_INFINITY } = c ?? {};
    const up = c === undefined ? 0 : !g.moving ? 1 : born === null ? 0 : out(over(t, born.at + CAST.there * born.ms, (CAST.stands - CAST.there) * born.ms));
    const down = goes === null ? 0 : over(t, goes + MELTS.hot, MELTS.down);
    const bare = up <= 0 || c === undefined;
    const art = bare ? (car !== null && car.art === ART.flat ? ART.flat : ART.empty) : c!.art;
    const look = this.look(art);
    w.root.visible = look !== null;
    if (look === null) return;
    const k = w.w / look.iron.width;
    for (const s of [w.iron, w.hot]) {
      s.texture = s === w.iron ? look.iron : look.hot;
      s.anchor.set(0.5, 1);
      s.scale.set(k * (1 + 0.14 * down), k * (bare ? 1 : (0.16 + 0.84 * up) * (1 - 0.9 * down ** 1.6)));
    }
    const cools = born === null || !g.moving || bare ? 0 : 1 - over(t, born.at + CAST.stands * born.ms, CAST.cools);
    const glows = t >= gave && t < gave + GIVES_MS ? 0.75 * (1 - over(t, gave, GIVES_MS)) : 0;
    w.hot.alpha = goes !== null ? over(t, goes, MELTS.hot) : Math.max(cools, glows);
    w.hot.visible = w.hot.alpha > 0;
    w.root.position.set(w.x!, w.y);
    this.shade.ellipse(w.x!, w.y, 0.5 * w.w, 0.045 * w.w).fill({ color: INK.plumDeep, alpha: 0.5 });
    if (!g.moving || down > 0) return;
    const way = (g.way * g.scale) / w.w;
    for (const [i, [x, y, r]] of wheelsOf(art).entries()) this.spokes.at(w.x! + x * w.w, w.y + y * w.w, -way / r + i * 2.4, r * w.w).poly([0.1, -0.13, 0.68, -0.1, 0.68, 0.1, 0.1, 0.13], DRAW.steel);
  }

  /** What is left of one that has run down: a puddle that the land takes. */
  private slag(w: Wagon, t: number, g: Going): void {
    const [x, y, wide] = [w.x!, w.y, w.w];
    const by = goesBy(y, { rail: g.rail, height: g.view.height, scale: g.scale }) * g.speed;
    this.marks.add(t, t + MELTS.slag, (pen, now) => {
      const u = over(now, t, MELTS.slag);
      pen.at(x + by * (now - t), y + 0.02 * wide, 0, wide * (1 - u)).poly([-0.4, 0, -0.26, -0.035, -0.05, -0.02, 0.12, -0.045, 0.34, -0.015, 0.42, 0.012, 0.1, 0.03, -0.2, 0.025], u < 0.4 ? DRAW.lamp : DRAW.devil, 0.01 * wide);
    });
  }

  /** The arm from its pin to where its spout is: the further out, the flatter. */
  private reach(t: number): void {
    const tip = this.tip(t);
    const o = tip === null ? null : this.outlines.of(ARM);
    this.arm.visible = o !== null;
    if (o === null || tip === null || this.pin === null || this.feet === null) return;
    const { art: a } = o;
    const [w, h] = [a.right - a.left, a.bottom - a.top];
    const { bars, hub, head } = this.armOf;
    if (head.texture === Texture.EMPTY) {
      const cut = (from: number, to: number): Texture => new Texture({ source: a.texture.source, frame: new Rectangle(a.left + from * w, a.top, (to - from) * w, h) });
      [bars.texture, hub.texture, head.texture] = [cut(CUT.bars[0], CUT.bars[1]), cut(CUT.hub, 1), cut(0, CUT.head)];
      bars.anchor.set((HUB[0] - CUT.bars[0]) / (CUT.bars[1] - CUT.bars[0]), HUB[1]);
      hub.anchor.set((HUB[0] - CUT.hub) / (1 - CUT.hub), HUB[1]);
      head.anchor.set(SPOUT[0] / CUT.head, SPOUT[1]);
    }
    const tall = (TALL * this.feet.h) / h;
    // It is painted to the left of its hub, and goes out to the right. Its head hangs level, its spout where it pours.
    head.scale.set(-tall, tall);
    head.position.set(tip.x, tip.y);
    hub.scale.set(-tall, tall);
    hub.position.set(this.pin.x, this.pin.y);
    const [dx, dy] = [tip.x - (HELD[0] - SPOUT[0]) * w * tall - this.pin.x, tip.y + (HELD[1] - SPOUT[1]) * h * tall - this.pin.y];
    const stretch = Math.max(0.2 * tall, Math.hypot(dx, dy) / ((HUB[0] - HELD[0]) * w));
    bars.scale.set(-stretch, tall * Math.max(FLATTEST, Math.min(1, (1.4 * tall) / stretch)));
    bars.rotation = Math.atan2(dy, dx);
    bars.position.set(this.pin.x, this.pin.y);
  }

  destroy(): void {
    for (const s of Object.values(this.armOf)) if (s.texture !== Texture.EMPTY) s.texture.destroy();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
    for (const l of this.looks.values()) for (const x of [l.iron, l.hot]) x.destroy(true);
  }
}
