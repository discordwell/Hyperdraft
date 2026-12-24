// Fire on a carriage (the train's `alight`, by card). A carriage with two turn ends left burns along its deck and over what
// it carries, the flames licking back as fast as the train goes; one that goes this turn burns higher, its load black and
// cracked with light. A carriage whose time is up goes in one blow: a burst, its load thrown back over the train in burning
// pieces, a roll of smoke, and the light it threw is gone.
//
// The flames (flames.ts) stand on the carriage's own outline (outline.ts). What is behind the carriage is drawn in `back`;
// what is on it goes in its figure's own layer (`dress`), so a foe before the train is before its fire too. A frame that is
// not moving draws the state at rest.

import { Container, Geometry } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Beds, Kit } from "./flames.ts";
import { Flames, Scorch } from "./flames.ts";
import type { Light } from "./light.ts";
import type { Outline, Outlines } from "./outline.ts";
import { topAt } from "./outline.ts";
import type { Going, Load, Standing } from "./parts.ts";
import { pool, seed } from "./smoke.ts";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** How long a carriage takes to catch, and to go from its first fire to its last. */
const CATCH_MS = 420;
const WORSE_MS = 700;
/** How long a fire stands up when it is fanned. */
const FAN_MS = 850;
/** How long a carriage's going lasts: the burst, the pieces in the air, and the smoke after them. */
const GUST_MS = 300;
const FLY_MS = 700;
const WRECK_MS = 1150;
/** How long the eye takes to find the night again once the last fire is gone. */
const DARK_MS = 1500;
/** The most of the sparks one carriage throws. */
const SPARKS = 11;
/** The clock a fire at rest is drawn at. */
const STILL = 2600;

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** Where a carriage is drawn: its middle on the rail, its turn, and px of the stage to one of its drawing's. */
type Place = { x: number; y: number; turn: number; k: number };

type Fire = {
  readonly card: number;
  who: FigureId;
  left: number;
  readonly own: number;
  /** When it caught on the motion's clock, and when it was last seen to have one turn end left. */
  readonly since: number;
  hot: number;
  /** When it was last fanned (`flare`). */
  fanned: number;
  art: string;
  readonly place: Place;
  readonly behind: Container;
  readonly over: Flames;
  readonly deck: Flames;
  scorch: Scorch | null;
  /** How much of its light is on its own drawing this frame, and how it flickers. */
  lit: number;
  flicker: number;
};

/** A carriage's load cut in pieces that fly apart: one mesh, its points moved each frame. */
class Wreck {
  readonly root = new Container();
  private readonly at: Float32Array;
  private readonly rest: Float32Array;
  private readonly bits: readonly { readonly x: number; readonly y: number; readonly vx: number; readonly vy: number; readonly spin: number }[];
  private readonly geometry: Geometry;
  private readonly scorch: Scorch;
  private readonly fire: Flames;
  private readonly bed: Beds;
  readonly o: Outline;
  readonly place: Place;
  readonly since: number;
  readonly own: number;
  /** How far the land has gone by since it went. */
  way = 0;

  constructor(kit: Kit, o: Outline, place: Place, since: number, own: number) {
    this.o = o;
    this.place = { ...place };
    this.since = since;
    this.own = own;
    this.bed = kit.bed(o);
    const { width: w, height: h, feetX, bottom } = o.art;
    const high = Math.max(...o.tops);
    const cols = 5;
    const rows = high > 2.4 * o.deck ? 3 : 2;
    const foot = 0.62 * o.deck;
    // A net over all it carries, its knots pulled about, so no two pieces are cut alike.
    const knot = (c: number, r: number): readonly [number, number] => {
      const s = own * 997 + c * 31 + r * 7;
      const inner = c > 0 && c < cols ? 0.62 : 0;
      const within = r > 0 && r < rows ? 0.55 : 0;
      return [o.left + (o.long * (c + inner * (seed(s) - 0.5))) / cols, foot + ((high * 1.02 - foot) * (r + within * (seed(s + 5) - 0.5))) / rows];
    };
    const rest: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const bits: { x: number; y: number; vx: number; vy: number; spin: number }[] = [];
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        const q = [knot(c, r), knot(c + 1, r), knot(c + 1, r + 1), knot(c, r + 1)];
        if (topAt(o, (c + 0.5) / cols) < Math.min(q[0]![1], q[1]![1]) + 2) continue;
        const mx = q.reduce((n, p) => n + p[0], 0) / 4;
        const my = q.reduce((n, p) => n + p[1], 0) / 4;
        const s = bits.length * 13 + own * 301;
        const from = mx / o.long;
        bits.push({
          x: mx,
          y: -my,
          vx: o.long * (1.5 + 2.6 * seed(s) + 2.4 * from + 0.8 * (r / rows)),
          vy: -o.long * (1.35 + 2.3 * seed(s + 1) + 1.1 * (r / rows)),
          spin: (seed(s + 2) - 0.35) * 17,
        });
        const a = rest.length / 2;
        for (const [x, y] of q) {
          rest.push(x - mx, -(y - my));
          uv.push((x + feetX) / w, (bottom - y) / h);
        }
        index.push(a, a + 1, a + 2, a, a + 2, a + 3);
      }
    this.bits = bits;
    this.rest = Float32Array.from(rest);
    this.at = new Float32Array(rest.length);
    this.geometry = new Geometry({ attributes: { aPosition: { buffer: this.at, format: "float32x2" }, aUV: { buffer: Float32Array.from(uv), format: "float32x2" } }, indexBuffer: new Uint16Array(index) });
    this.scorch = new Scorch(kit, o.art.texture);
    this.scorch.on(this.root, this.geometry, o.art.texture);
    this.fire = new Flames(kit);
    this.fire.on(this.root, this.bed.over);
  }

  draw(t: number, rush: number): void {
    const { place: p, o } = this;
    this.root.position.set(p.x, p.y);
    this.root.rotation = p.turn;
    this.root.scale.set(p.k);
    const u = t / 1000;
    const life = t / FLY_MS;
    const flies = life < 1;
    this.scorch.mesh!.visible = flies;
    if (flies) {
      const shrink = 1 - 0.45 * life;
      const fall = 5.6 * o.long;
      for (let i = 0; i < this.bits.length; i++) {
        const b = this.bits[i]!;
        const x = b.x + b.vx * (1 + 0.4 * rush) * u * (1 - 0.18 * u);
        const y = b.y + b.vy * u + 0.5 * fall * u * u;
        const c = Math.cos(b.spin * u) * shrink;
        const s = Math.sin(b.spin * u) * shrink;
        for (let j = i * 8; j < i * 8 + 8; j += 2) {
          const dx = this.rest[j]!;
          const dy = this.rest[j + 1]!;
          this.at[j] = x + dx * c - dy * s;
          this.at[j + 1] = y + dx * s + dy * c;
        }
      }
      this.geometry.getBuffer("aPosition").update();
      this.scorch.set(o, 1.2 * (1 - smooth(life * 2.4)), 0.72 + 0.3 * smooth(life * 1.6), smooth((life - 0.45) / 0.55) * 0.95, this.own, 1);
    }
    // The fire it had goes up all at once, and is blown off the deck and back.
    const blown = t / GUST_MS;
    this.fire.mesh!.visible = blown < 1;
    if (blown < 1) this.fire.set(u * 1.5 + this.own * 31, this.own, 1.25, 1, o.long * (0.36 + 0.5 * smooth(blown * 3.4)), 0.8 + 1.7 * blown, 1.1, 0.13, 0, 1.15 * smooth((blown - 0.2) / 0.8) ** 1.3);
  }

  /** How many pieces it went in. */
  get pieces(): number {
    return this.bits.length;
  }

  /** Where piece `i` is `t` ms on, and which way it goes, for the fire it trails. */
  bit(i: number, t: number, rush: number): { readonly x: number; readonly y: number; readonly way: number } {
    const b = this.bits[i]!;
    const u = t / 1000;
    const { place: p, o } = this;
    const vx = b.vx * (1 + 0.4 * rush);
    return { x: p.x + p.k * (b.x + vx * u * (1 - 0.18 * u)), y: p.y + p.k * (b.y + b.vy * u + 2.8 * o.long * u * u), way: Math.atan2(b.vy + 5.6 * o.long * u, vx * (1 - 0.36 * u)) };
  }

  destroy(): void {
    this.fire.destroy();
    this.scorch.destroy();
    this.geometry.destroy(true);
    this.root.destroy({ children: true });
  }
}

export class Fires {
  /** Behind the train, and over it: what has left its carriage. */
  readonly back = new Container();
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly atlas: SmokeAtlas;
  private readonly kit: Kit;
  private readonly fires = new Map<number, Fire>();
  private readonly wrecks: Wreck[] = [];
  private readonly strips = new Container();
  private readonly rolls;
  private readonly sparks;
  private clock = 0;
  /** The fires' own time, in seconds: they burn quicker as the train does. */
  private time = 0;
  /** When the last carriage went, for the dark after it; how deep the night is now. */
  private wentAt = Number.NEGATIVE_INFINITY;
  private night = 0;

  constructor(outlines: Outlines, atlas: SmokeAtlas, kit: Kit) {
    this.outlines = outlines;
    this.kit = kit;
    this.atlas = atlas;
    this.rolls = pool(150, atlas.soot);
    this.sparks = pool(190, atlas.spark);
    this.back.addChild(this.rolls.layer, this.strips);
    this.front.addChild(this.sparks.layer);
  }

  /** The carriages alight now. `now`: as they stand, with no moment of catching (a page opened on a fight, motion off). */
  place(loads: readonly Load[], clock: number, now: boolean): void {
    const alight = new Map(loads.filter((l) => l.alight > 0).map((l) => [l.card, l]));
    for (const f of [...this.fires.values()]) {
      const l = alight.get(f.card);
      // A carriage that leaves takes its fire with it.
      if (l === undefined) this.out(f);
      else {
        f.who = l.who;
        f.left = l.alight;
      }
    }
    for (const l of alight.values()) {
      const f = this.fires.get(l.card);
      if (f === undefined) this.fires.set(l.card, this.catches(l, now ? Number.NEGATIVE_INFINITY : clock));
      else if (now) f.hot = f.left <= 1 ? 1 : 0;
    }
  }

  private catches(l: Load, since: number): Fire {
    const behind = new Container();
    this.strips.addChild(behind);
    return { card: l.card, who: l.who, left: l.alight, own: seed(l.card * 53 + 7), since, hot: l.alight <= 1 ? 1 : 0, fanned: Number.NEGATIVE_INFINITY, art: "", place: { x: 0, y: 0, turn: 0, k: 0 }, behind, over: new Flames(this.kit), deck: new Flames(this.kit), scorch: null, lit: 0, flicker: 1 };
  }

  private out(f: Fire): void {
    this.fires.delete(f.card);
    f.over.destroy();
    f.deck.destroy();
    f.scorch?.destroy();
    if (!f.behind.destroyed) f.behind.destroy({ children: true });
  }

  /** A carriage's time is up: it goes, as it stands now. Told before the train without it is placed. */
  burnUp(who: FigureId, clock: number): void {
    const f = [...this.fires.values()].find((x) => x.who === who);
    this.wentAt = clock;
    if (f === undefined || f.place.k === 0) return;
    const o = this.outlines.of(f.art);
    if (o !== null) {
      const w = new Wreck(this.kit, o, f.place, clock, f.own);
      this.wrecks.push(w);
      this.front.addChildAt(w.root, 0);
    }
    this.out(f);
  }

  /** Every fire on the train leaps, one after another down it: the fight is won, and she opens her up. */
  flare(clock: number): void {
    [...this.fires.values()].sort((a, b) => a.place.x - b.place.x).forEach((f, i) => (f.fanned = clock + 45 * i));
  }

  /** How many carriages are alight. */
  get count(): number {
    return this.fires.size;
  }

  /** How far gone a card's fire is: 0 with none, a half while it has turns left, 1 on its last. */
  hotOf(card: number): number {
    const f = this.fires.get(card);
    return f === undefined ? 0 : 0.5 + 0.5 * f.hot;
  }

  /**
   * What burns on `who`'s own drawing, in its figure's layers: `under` its running gear the drawing blackened, `over` it
   * the flames along its deck. Both are laid over the drawing, in its px, its foot at `foot`.
   */
  dress(who: FigureId, art: string, pose: string, under: Container, over: Container, foot: { readonly x: number; readonly y: number }): void {
    for (const f of this.fires.values()) {
      if (f.who !== who || f.place.k === 0) continue;
      const o = this.outlines.of(art);
      const shown = this.outlines.of(art, pose);
      if (o === null || shown === null) return;
      f.scorch ??= new Scorch(this.kit, shown.art.texture);
      f.scorch.on(under, this.kit.bed(shown).sheet, shown.art.texture, foot.x, foot.y);
      f.scorch.set(shown, f.lit, f.hot * 0.98, 0, f.own, f.flicker);
      f.deck.on(over, this.kit.bed(o).deck, foot.x, foot.y);
      return;
    }
  }

  draw(g: Going, light: Light): number {
    this.clock = g.clock;
    if (g.moving) this.time += (g.dt / 1000) * (1 + 0.5 * g.rush);
    const t = g.moving ? this.time : STILL / 1000;
    let lit = 0;
    for (const f of this.fires.values()) {
      const s = g.standing.find((x) => x.id === f.who);
      const o = s === undefined ? null : this.outlines.of(s.art);
      f.behind.visible = o !== null;
      if (s === undefined || o === null) {
        f.place.k = 0;
        continue;
      }
      if (g.moving) f.hot += ((f.left <= 1 ? 1 : 0) - f.hot) * (1 - Math.exp((-3.4 * g.dt) / WORSE_MS));
      else f.hot = f.left <= 1 ? 1 : 0;
      this.burns(f, s, o, g, t, light);
      lit++;
    }
    for (let i = this.wrecks.length - 1; i >= 0; i--) {
      const w = this.wrecks[i]!;
      const age = g.clock - w.since;
      if (!g.moving || age > WRECK_MS) {
        w.destroy();
        this.wrecks.splice(i, 1);
        continue;
      }
      w.way += g.speed * g.dt;
      w.draw(age, g.rush);
      this.wrecked(w, age, g, light);
    }
    this.rolls.end();
    this.sparks.end();
    // The night is deeper round a fire; as the last one goes the eye is still full of it, and then finds the land again.
    const since = g.clock - this.wentAt;
    if (!g.moving) this.night = lit > 0 ? 0.3 + 0.026 * lit : 0;
    else if (lit > 0) {
      const goal = Math.max(0.3 + 0.026 * lit, since < 900 ? this.night : 0);
      this.night += (goal - this.night) * (1 - Math.exp(-g.dt / 180));
    } else {
      const goal = 0.68 * (1 - smooth((since - 700) / DARK_MS));
      this.night += (goal - this.night) * (1 - Math.exp(-g.dt / (goal > this.night ? 90 : 160)));
    }
    return this.night;
  }

  private burns(f: Fire, s: Standing, o: Outline, g: Going, t: number, light: Light): void {
    const k = s.h / (o.art.bottom - o.art.top);
    f.art = s.art;
    f.place.x = s.x;
    f.place.y = s.y;
    f.place.turn = s.turn;
    f.place.k = k;
    f.behind.position.set(s.x, s.y);
    f.behind.rotation = s.turn;
    f.behind.scale.set(k);
    const age = g.moving ? g.clock - f.since : Number.POSITIVE_INFINITY;
    // It catches with a gasp: up past its height, and back to it.
    const c = clamp(age / CATCH_MS);
    const fan = g.moving ? clamp((g.clock - f.fanned) / FAN_MS) : 1;
    const gasp = c < 1 ? Math.sin(c * Math.PI) * 0.7 : fan < 1 ? Math.sin(Math.sqrt(fan) * Math.PI) * 0.85 : 0;
    const on = smooth(c * 1.7) + gasp * 0.35;
    const { long } = o;
    const { hot, own } = f;
    const flicker = 0.86 + 0.1 * Math.sin(t * 11 + own * 40) + 0.07 * Math.sin(t * 23.7 + own * 9);
    const lean = 1.15 + 1.15 * g.rush;
    const low = 1 - 0.22 * g.rush;
    f.over.on(f.behind, this.kit.bed(o).over);
    f.over.set(t + own * 31, own, on, hot, long * (0.2 + 0.12 * hot + 0.16 * gasp) * low, lean, 1.5, 0.08, 0);
    f.deck.set(t * 1.13 + own * 17 + 4, own + 0.43, on, hot, long * (0.1 + 0.06 * hot) * low, lean * 1.1, 1.9, 0.05, 0.9);
    f.lit = (0.5 + 0.32 * hot + 0.9 * gasp) * smooth(c * 2);
    f.flicker = flicker;
    const w = long * k;
    light.shine(s.x + 0.12 * w, 0.3 * w, (0.62 + 0.36 * hot + 0.8 * gasp) * on * flicker, 0.62 * w);
    const top = s.y - k * (Math.max(...o.tops) * 0.8);
    this.trail(f, g, t, s.x, top, w, on, hot);
  }

  /** The sparks a fire throws back past the carriages behind, and its smoke. */
  private trail(f: Fire, g: Going, t: number, x: number, y: number, w: number, on: number, hot: number): void {
    const wind = 1 + 0.9 * g.rush;
    const size = 0.35 + 0.65 * Math.min(1, w / 230);
    const many = Math.round(SPARKS * (0.55 + 0.45 * hot));
    for (let j = 0; j < many; j++) {
      const cycle = t * (0.62 + 0.09 * (j % 4)) * (1 + 0.5 * g.rush) + seed(j * 17 + f.card);
      const n = Math.floor(cycle);
      const u = cycle - n;
      const a = seed(n * 7 + j * 101 + f.card);
      const b = seed(n * 13 + j * 57 + f.card + 5);
      const far = w * (0.9 + 1.9 * a) * wind;
      const high = w * (0.16 + 0.3 * b) * (1 - 0.4 * g.rush);
      const sway = Math.sin(u * 7 + a * 20) * 0.025 * w;
      const dx = far * (0.25 * u + 0.75 * u * u);
      const dy = high * (1 - (1 - u) ** 2.4) + sway;
      const slope = Math.atan2(-high * 2.4 * (1 - u) ** 1.4, far * (0.25 + 1.5 * u));
      const p = on * (1 - u ** 3) * (0.75 + 0.25 * Math.sin(t * 31 + j * 5));
      this.sparks.put(this.atlas.spark, x + (a - 0.45) * 0.8 * w + dx, y - dy + 0.1 * w, (9 + 9 * b) * size * (1 + 0.6 * g.rush), (3.4 + 2.4 * a) * size, p, slope);
    }
    // Smoke comes off a carriage only once it is far gone.
    if (hot < 0.05) return;
    for (let j = 0; j < 6; j++) {
      const cycle = t * 0.5 * (1 + 0.6 * g.rush) + j / 6 + f.own;
      const n = Math.floor(cycle);
      const u = cycle - n;
      const a = seed(n * 11 + j * 71 + f.card);
      const puff = w * (0.16 + 0.42 * u);
      this.rolls.put(this.atlas.soot, x + w * ((a - 0.5) * 0.6 + 0.35 * u + 1.15 * u * u * wind), y - w * (0.14 + 0.42 * u * (1 - 0.4 * g.rush)), puff, puff * 0.68, 0.62 * hot * on * clamp(u * 5) * (1 - u) ** 1.3, -0.3 + 0.5 * a);
    }
  }

  /** What a carriage leaves as it goes: the light of it, its smoke, and the sparks its pieces trail. */
  private wrecked(w: Wreck, age: number, g: Going, light: Light): void {
    const { x, y, k } = w.place;
    const long = w.o.long * k;
    const flash = 1 - smooth((age - 40) / 320);
    light.shine(x, 0.4 * long, 2.6 * flash, long * (1.1 + 0.9 * flash));
    const size = 0.4 + 0.6 * Math.min(1, long / 230);
    // Every piece burns as it goes: a tail of fire behind it, and a spark it drops.
    for (let i = 0; i < w.pieces; i++) {
      const life = age / FLY_MS;
      if (life >= 1) break;
      const at = w.bit(i, age, g.rush);
      const tail = (30 + 46 * seed(i * 7 + 2)) * size * (1 - 0.7 * life);
      const c = Math.cos(at.way);
      const s = Math.sin(at.way);
      this.sparks.put(this.atlas.spark, at.x - c * tail * 0.45, at.y - s * tail * 0.45, tail, 13 * size * (1 - 0.6 * life), 1 - life ** 3, at.way + Math.PI);
      const then = w.bit(i, age * 0.7, g.rush);
      this.sparks.put(this.atlas.spark, then.x, then.y + 40 * size * life * life, 11 * size, 4 * size, 1 - life, at.way);
    }
    for (let j = 0; j < 9; j++) {
      const u = (age - 30 - j * 13) / (WRECK_MS - 150);
      if (u <= 0 || u >= 1) continue;
      const a = seed(j * 19 + w.own * 771);
      const out = 1 - (1 - u) ** 3;
      const puff = long * (0.22 + 0.5 * out) * (0.7 + 0.5 * a);
      const dx = w.way * g.scale * 0.55 + long * ((a - 0.5) * 0.95 * out);
      const dy = long * (0.16 + (0.16 + 0.5 * seed(j * 7 + 3)) * out);
      const dark = j % 3 !== 1 ? this.atlas.soot : this.atlas.smoke[g.act][j % 3]!;
      this.rolls.put(dark, x + dx, y - dy, puff, puff * 0.7, 0.9 * (1 - u) ** 1.3 * clamp(u * 9), -0.4 + 0.6 * a);
    }
  }

  /** Every fire is out and every wreck is gone, now: the fight is over, or the page was skipped on. */
  clear(): void {
    for (const f of [...this.fires.values()]) this.out(f);
    this.settle();
  }

  /** What was in the air is gone; what burns burns on. */
  settle(): void {
    for (const w of this.wrecks.splice(0)) w.destroy();
    this.wentAt = Number.NEGATIVE_INFINITY;
  }

  destroy(): void {
    this.clear();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
