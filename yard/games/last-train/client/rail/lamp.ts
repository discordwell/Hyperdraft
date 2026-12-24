// The moon the Devil fights from, behind her train and over it (layout.tsx `MOON`). He has it on a cord as one has a lamp:
// dark, half and full, a turn each, and the land takes the light it gives. In the moon he is a shadow (shade.ts), and in the
// dark two lime eyes. What he strikes with is a shadow too: the dog's head his two hands make, that runs along her train
// from the caboose and bites, twice as large at full moon; in the dark it only snaps, over the back carriage. Each time the
// moon has come round one more of them runs behind it, to three. At half his health he pulls the cord there and then, and the
// dark goes out from him over the moon, and over the land after it. Struck for the last time he is off his feet, and hangs from the cord before her engine in his own colours; it gives, he drops beside the
// line, the moon comes down on it, and her train goes over the moon, engine first, as the cow did. Behind her it goes up
// again without him, two hoofprints in it where it had one.
//
// All of it goes by the stage's time from the cue it is told by (beats.tsx), so Fast has every part of it, sooner.

import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { ArtTable, FigureId } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { ART, FIG } from "../shape.tsx";
import { LAMP_OUT_MS } from "../blow.ts";
import { DRAW, INK } from "../skin.tsx";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import { moonPicture } from "./heaven.ts";
import { goesBy } from "./land.ts";
import { HANGS, LEAPS, leapOf } from "./leaps.ts";
import { out, over } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Going } from "./parts.ts";
import { makeShade } from "./shade.ts";

/** Dark, half and full. */
export type Light = 0 | 1 | 2;
/** What the scene says of it (scene.tsx `Running.moon`): the moon's middle and radius, who stands in it, the row his feet are on and how tall he is; its light; and for as long as he is on his way, how long that takes. */
export type LampUp = { readonly who: FigureId; readonly x: number; readonly y: number; readonly r: number; readonly feet: number; readonly h: number; readonly light: Light; readonly comes?: number };

/** How long the light takes to go from one to the next, and his pull of the cord: how far down his fist goes, by his height. */
const TURNS = { ms: 260, pull: 420, down: 0.035 } as const;
/** He puts it out: how far up his fist goes and then down with the cord, by his height; and the share of the dark's way at which the land begins to go. */
const OUT = { up: 0.05, down: 0.13, land: 0.35 } as const;
/** How dark the land is by the light, and how much of her train's own colour that leaves. */
const DUSK = [0.9, 0.4, 0] as const;
const DIM = 0.26;
/** The dark side of the moon is seen, and its rim, so that he has a place to stand in; and how much of his own colour he has left in the dark. */
const EARTHSHINE = { side: 0.6, rim: 0.32, his: 0.5 } as const;
/** He comes: the moon is up by this share of the time, he sets out into it from its right rim then, and stands as it ends. */
const RISES = { up: 0.62, from: 0.56 } as const;

/** The dog's head: how high it is by her engine's height, small and large; how wide open its mouth is; how long it is seen after it has bitten. */
const DOG = { small: 0.95, large: 1.9, after: 240, alpha: 0.72 } as const;
/** The pack, the first of it first: how far behind the first one's nose each has its own, by the first one's width; how large it is by the first; and how long after it, by the whole way there, it shuts its mouth. */
const PACK = [{ behind: 0, size: 1, late: 0 }, { behind: 0.64, size: 0.86, late: 0.06 }, { behind: 1.2, size: 0.74, late: 0.12 }] as const;
/** How long before its bite lands the one in the dark is there. */
const SNAPS_FROM = 0.35;

/** The moon as it lies on the track, by its own size in the sky. */
const SMALL = 0.44;

/** Where the eyes and the fist that has the cord are in each picture of him, px of the painting (766 by 888). */
const PAINTED = { w: 766, h: 888 } as const;
const EYES = { idle: [275, 238], attack: [247, 345], hit: [366, 349] } as const;
const FIST = { idle: [208, 124], hangs: [325, 14] } as const;
type Pose = "idle" | "attack" | "hit" | "hangs" | "sits";

/** The print the moon has, by its middle and its radius: where it is, and where the second comes; the size of the piece of the picture that shows it. */
const PRINT = { at: [0.443, -0.623], second: [0.3, -0.47], size: 0.24 } as const;

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

type Bite = { readonly at: number; readonly lands: number; readonly light: Light; readonly dogs: number; readonly to: () => { readonly x: number; readonly y: number; readonly w: number } | null };

/** The picture of his two hands with the sleeves thinned out to nothing from the wrists on: what is thrown on her train is a head, and no arm. */
function thinned(art: PoseArt): Texture {
  const from = art.texture.source.resource as HTMLCanvasElement;
  const c = document.createElement("canvas");
  c.width = from.width;
  c.height = from.height;
  const g = c.getContext("2d")!;
  g.drawImage(from, 0, 0);
  const thin = g.createLinearGradient(mix(art.left, art.right, 0.52), 0, art.right, 0);
  thin.addColorStop(0, INK.plumDeep);
  thin.addColorStop(1, "transparent");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = thin;
  g.fillRect(0, 0, c.width, c.height);
  return Texture.from(c);
}

export class Lamp {
  /** Behind her train: the moon, and he in it. */
  readonly back = new Container();
  /** Over it: the dog's shadow, and he as he hangs from the cord and drops. */
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly picture: ReturnType<typeof moonPicture>;
  /** The moon's own: its halo, its dark side, its lit one under `lit`, and the second print. */
  private readonly moon = new Container();
  private readonly halo = new Graphics();
  private readonly dark = new Sprite(Texture.EMPTY);
  private readonly bright = new Sprite(Texture.EMPTY);
  private readonly lit = new Graphics();
  private readonly print = new Sprite(Texture.EMPTY);
  private readonly round = new Graphics();
  /** The sky's own edge: the moon comes up from behind the ground. */
  private readonly sky = new Graphics();
  private readonly him = new Container();
  private readonly man = new Sprite(Texture.EMPTY);
  private readonly shade = makeShade();
  private readonly eyes = new Graphics();
  private readonly cord = new Graphics();
  private readonly dogs = PACK.map(() => new Sprite(Texture.EMPTY));
  private hands: Texture | null = null;
  private readonly dogsEyes = new Graphics();
  private readonly freed = new Container();
  private readonly loose = new Sprite(Texture.EMPTY);
  private readonly rope = new Graphics();

  private up: LampUp | null = null;
  /** The light there is, 0 to 2, and the one it goes to since when. */
  private light: { readonly from: number; readonly to: Light; readonly at: number } = { from: 0, to: 0, at: Number.NEGATIVE_INFINITY };
  /** He puts it out: since when he reaches for the cord, and by how much the stage's time runs behind Normal's. */
  private outs: { readonly at: number; readonly pace: number } | null = null;
  private rise: { readonly at: number; readonly ms: number } | null = null;
  private bites: Bite[] = [];
  private pose: Pose = "idle";
  /** How far the shell has thrown him off his place: a blow's knock. */
  private knock = { x: 0, y: 0, turn: 0 };
  private hangs: number | null = null;
  private falls: number | null = null;
  /** The land has taken him: how far. */
  private taken = 0;
  /** Her train, as the last frame had it. */
  private train = { nose: 0, height: 200 };
  /** The page's two sides. */
  private sides = { left: 0, right: 1440 };
  /** When each vehicle is down again behind the moon, ms from the cord's giving. */
  private readonly downs = new Map<number, number>();

  constructor(art: ArtTable, outlines: Outlines) {
    this.outlines = outlines;
    this.picture = moonPicture(art, (t) => {
      this.dark.texture = this.bright.texture = t;
      this.print.texture = new Texture({ source: t.source, frame: new Rectangle((0.5 + (PRINT.at[0] - PRINT.size) / 2) * t.width, (0.5 + (PRINT.at[1] - PRINT.size) / 2) * t.height, PRINT.size * t.width, PRINT.size * t.height) });
    });
    for (const s of [this.dark, this.bright, this.print]) s.anchor.set(0.5);
    this.dark.tint = INK.plumDeep;
    this.bright.mask = this.lit;
    this.print.mask = this.round;
    this.him.addChild(this.man);
    this.him.filters = [this.shade.filter];
    this.moon.addChild(this.halo, this.dark, this.bright, this.lit, this.print, this.round);
    this.back.addChild(this.moon, this.sky, this.cord, this.him, this.eyes);
    this.freed.addChild(this.loose);
    for (const s of this.dogs) s.tint = INK.plumDeep;
    this.front.addChild(...this.dogs, this.dogsEyes, this.rope, this.freed);
    this.hide();
  }

  private hide(): void {
    this.back.visible = this.front.visible = false;
  }

  /** The scene has the moon so, or none; `now`: at once, with nothing on the way. */
  place(up: LampUp | null, t: number, now: boolean): readonly Promise<unknown>[] {
    const was = this.up;
    this.up = up;
    if (up === null) {
      if (was !== null) this.clear();
      return [];
    }
    if (was === null || was.who !== up.who) {
      this.clear();
      this.light = { from: up.light, to: up.light, at: Number.NEGATIVE_INFINITY };
    }
    if (up.comes !== undefined && !now) this.rise ??= { at: t, ms: up.comes };
    // A press has him there at once.
    else this.rise = null;
    if (this.hangs === null && this.falls === null) this.turns(up.light, now ? Number.NEGATIVE_INFINITY : t);
    return [this.picture.load(), ...(["idle", "attack", "hit", "hangs", "sits"] as const).map((pose) => this.outlines.load(ART.foe("devil_moon"), pose)), this.outlines.load(ART.foe("devil_hands"))];
  }

  /** He pulls the cord at `t`: the light goes to `to`. */
  private turns(to: Light, t: number): void {
    if (this.light.to === to) return;
    this.light = { from: this.light.to, to, at: t };
    this.outs = null;
  }
  /** He puts it out, from `t` on for `ms`: the scene has it dark from there on. */
  goesOut(t: number, ms: number): void {
    const from = this.light.to === 0 ? this.light.from : this.light.to;
    const { pulls, goes, stands } = LAMP_OUT_MS;
    this.light = { from, to: 0, at: t };
    this.outs = { at: t, pace: ms / (pulls + goes + stands) };
  }
  /** How far the dark has gone out from him, 0 to 1; null where he has not put it out. */
  private spread(t: number): number | null {
    return this.outs === null ? null : over(t, this.outs.at + LAMP_OUT_MS.pulls * this.outs.pace, LAMP_OUT_MS.goes * this.outs.pace);
  }

  /** What he does, by its cue: the dog's head, and those behind it, on the way to a place on her train; hanging from the cord; and the cord gives. */
  strikes(t: number, lands: number, light: Light, dogs: number, to: Bite["to"]): void {
    this.bites = [...this.bites, { at: t, lands, light, dogs, to }];
  }
  catches(t: number): void {
    this.hangs = t;
    this.turns(2, t + HANGS.caught);
  }
  gives(t: number): void {
    this.hangs ??= t - HANGS.there;
    this.falls = t;
    this.taken = 0;
  }

  clear(): void {
    this.bites = [];
    this.hangs = this.falls = this.rise = this.outs = null;
    this.downs.clear();
    this.taken = 0;
    this.pose = "idle";
    this.knock = { x: 0, y: 0, turn: 0 };
  }

  /** The replay is skipped to its end. */
  snap(): void {
    this.bites = [];
    this.rise = this.outs = null;
    this.light = { from: this.light.to, to: this.light.to, at: Number.NEGATIVE_INFINITY };
    if (this.falls !== null) this.falls = Number.NEGATIVE_INFINITY;
  }

  /** Whether `who` stands in the moon, and is drawn here. */
  has(who: FigureId): boolean {
    return this.up?.who === who;
  }

  /** The shell shows him in `pose`, thrown so far off his place. */
  seen(pose: string, x: number, y: number, turn: number): void {
    if (this.up === null) return;
    this.pose = (pose in EYES ? pose : "idle") as Pose;
    this.knock = { x: x - this.up.x, y: y - this.up.feet, turn };
  }

  private shining(t: number): number {
    const { from, to, at } = this.light, out = this.spread(t);
    return mix(from, to, smooth(out ?? over(t, at, TURNS.ms)));
  }

  /** How dark the land is, 0 to 1. */
  dusk(t: number): number {
    if (this.up === null) return 0;
    const out = this.spread(t);
    const l = this.rise !== null ? 2 * smooth(over(t, this.rise.at, RISES.up * this.rise.ms)) : out !== null ? this.light.from * (1 - smooth((out - OUT.land) / (1 - OUT.land))) : this.shining(t);
    return l < 1 ? mix(DUSK[0], DUSK[1], l) : mix(DUSK[1], DUSK[2], l - 1);
  }

  /** Where the moon rolls along the track: from past the page's left side to past its right one. */
  private rolls(): readonly [from: number, to: number] {
    const small = SMALL * this.up!.r;
    return [this.sides.left - 1.1 * small, this.sides.right + 1.1 * small];
  }
  /** When it is at `x` there, ms from the cord's giving. */
  private when(x: number): number {
    const [from, to] = this.rolls();
    return mix(LEAPS.moon[1], LEAPS.under, (x - from) / (to - from));
  }

  /** How a vehicle of her train rides, the `n`th from the engine's 0 on, `w` wide about `x`: dimmed with the land; held back a little while he hangs before her, and over the moon as that rolls under. */
  carries(c: Carry, n: number, x: number, w: number, t: number, moving: boolean): Carry {
    if (this.up === null) return c;
    const value = c.value * (1 - DIM * this.dusk(t));
    if (!moving || this.hangs === null) return { ...c, value };
    const back = this.gap() * smooth(over(t, this.hangs + 120, HANGS.there - 120)) * (this.falls === null ? 1 : 1 - smooth(over(t, this.falls + LEAPS.moon[1] - LEAPS.rises, 800)));
    if (this.falls === null) return { ...c, value, dx: c.dx + back };
    const reach = w / 2 + SMALL * this.up.r;
    const past = this.when(x + reach);
    this.downs.set(n, past + LEAPS.lands);
    const { up, nose } = leapOf(this.when(x - reach), past, t - this.falls);
    return { ...c, value, dx: c.dx + back, dy: c.dy - up * this.high(), turn: c.turn + 0.075 * nose };
  }

  /** How high she leaps: over all of the moon as it lies on the track. */
  private high(): number {
    return 2.12 * SMALL * this.up!.r;
  }
  /** How far her train falls back to leave him room before her. */
  private gap(): number {
    return Math.min(0.5 * this.up!.h, Math.max(0, this.hangsAt().x + 0.46 * this.up!.h - this.train.nose));
  }
  private hangsAt(): { readonly x: number } {
    return { x: Math.max(this.sides.left + 0.2 * this.up!.h, this.train.nose - 0.46 * this.up!.h) };
  }

  /** Which vehicles come down on the rail from `was` until `t`. */
  landed(was: number, t: number): readonly number[] {
    const { falls } = this;
    return falls === null ? [] : [...this.downs].filter(([, at]) => was - falls < at && at <= t - falls).map(([n]) => n);
  }

  /** Puts his picture in `pose` on `s`, its feet at (`x`, `y`) of its layer, as tall as he stands; and gives where a px of its painting comes to be. */
  private dressed(s: Sprite, pose: Pose, x: number, y: number, mirror = false): ((at: readonly [number, number] | readonly number[]) => { readonly x: number; readonly y: number }) | null {
    const o = this.outlines.of(ART.foe("devil_moon"), pose);
    const rest = this.outlines.of(ART.foe("devil_moon"));
    s.visible = o !== null && rest !== null;
    if (o === null || rest === null) return null;
    const k = this.up!.h / (rest.art.bottom - rest.art.top);
    const side = mirror ? -1 : 1;
    s.texture = o.art.texture;
    s.pivot.set(o.art.feetX, o.art.bottom);
    s.scale.set(side * k, k);
    s.position.set(x, y);
    const of = o.art.texture.width / PAINTED.w;
    return ([px, py]) => ({ x: x + side * k * (px! * of - o.art.feetX), y: y + k * (py! * of - o.art.bottom) });
  }

  draw(g: Going, t: number): void {
    const { up } = this;
    this.back.visible = this.front.visible = up !== null;
    if (up === null) return;
    this.sides = { left: g.view.left, right: g.view.right };
    if (this.hangs === null) this.train = { nose: g.engine.x - g.engine.w / 2, height: g.engine.h };
    this.cord.clear();
    this.eyes.clear();
    this.rope.clear();
    this.dogsEyes.clear();
    const fell = !g.moving && this.falls !== null ? Number.POSITIVE_INFINITY : this.falls === null ? null : t - this.falls;
    this.moonAt(g, t, fell);
    this.inIt(g, t);
    this.shadows(g, t);
    this.free(g, t, fell);
  }

  /** The moon: where it is, how large, and how much of it is lit. */
  private moonAt(g: Going, t: number, fell: number | null): void {
    const up = this.up!;
    let [x, y, r, roll] = [up.x, up.y, up.r, 0];
    let shining = g.moving ? this.shining(t) : this.light.to;
    let behind = false;
    if (this.rise !== null) {
      const u = over(t, this.rise.at, RISES.up * this.rise.ms);
      y = mix(g.rail + 1.05 * r, up.y, out(u));
      shining = 2;
      behind = u < 1;
    }
    const small = SMALL * r;
    const line = g.rail - small;
    const [from, to] = this.rolls();
    if (fell !== null) {
      shining = 2;
      const [goes, down] = LEAPS.moon;
      if (fell >= LEAPS.up) behind = false;
      else if (fell >= LEAPS.under) {
        // Behind her it goes up again.
        const u = out((fell - LEAPS.under) / (LEAPS.up - LEAPS.under));
        [x, y, r] = [mix(to, up.x, u), mix(line, up.y, u), mix(small, up.r, u)];
      } else if (fell >= down) {
        x = mix(from, to, (fell - down) / (LEAPS.under - down));
        [y, r] = [line, small];
        roll = (x - from) / small;
      } else if (fell > goes) {
        const u = (fell - goes) / (down - goes);
        // It comes down ahead of her, over her engine and past the page's edge, and rolls back under her.
        [x, y, r] = [mix(up.x, from, u), mix(up.y, line, u * u), mix(up.r, small, u)];
      }
    }
    this.moon.position.set(x, y);
    this.moon.rotation = roll;
    for (const s of [this.dark, this.bright]) s.width = s.height = 2 * r;
    this.dark.alpha = EARTHSHINE.side;
    // The light goes over it from the left, and the dark out from him.
    const spread = g.moving && fell === null && this.rise === null ? this.spread(t) : null;
    this.lit.clear();
    if (spread === null || spread >= 1) this.lit.rect(-r, -r, Math.max(0.001, r * shining), 2 * r).fill({ color: 0xffffff });
    else this.litRound(r, up.feet - 0.55 * up.h - y, 1.15 * r * spread);
    this.halo.clear();
    if (shining < 2) this.halo.circle(0, 0, 1.008 * r).stroke({ color: INK.lime, alpha: EARTHSHINE.rim * (1 - shining / 2), width: Math.max(1.5, 0.012 * r) });
    if (shining > 1.5) this.halo.circle(0, 0, 1.16 * r).fill({ color: INK.lime, alpha: 0.1 }).circle(0, 0, 1.07 * r).fill({ color: INK.lime, alpha: 0.14 });
    const two = fell !== null && fell >= LEAPS.down;
    this.print.visible = this.round.visible = two;
    if (two) {
      const [px, py] = [PRINT.second[0] * r, PRINT.second[1] * r];
      this.print.position.set(px, py);
      this.print.width = this.print.height = 2 * PRINT.size * r;
      this.round.clear().ellipse(px, py, 0.72 * PRINT.size * r, 0.62 * PRINT.size * r).fill({ color: 0xffffff });
    }
    this.sky.clear();
    this.moon.mask = behind ? this.sky : null;
    this.sky.visible = behind;
    if (behind) this.sky.rect(g.view.left, -g.view.height, g.view.right - g.view.left, g.view.height + g.rail).fill({ color: 0xffffff });
  }

  /** What is still lit of a moon `r` in radius, `gone` px round a middle `cy` below its own: over that and under it, to the right side of what was lit. */
  private litRound(r: number, cy: number, gone: number): void {
    const far = 4 * r, full = this.light.from === 2;
    const side = full ? far : 0;
    const arc = Array.from({ length: 33 }, (_, i) => Math.PI * (full ? i / 32 : 0.5 + i / 64));
    for (const way of [-1, 1]) {
      const edge = arc.flatMap((a) => [gone * Math.cos(a), cy + way * gone * Math.sin(a)]);
      this.lit.poly([side, ...(full ? [cy] : [cy + way * gone]), ...edge, -far, cy, -far, way * far, side, way * far]).fill({ color: 0xffffff });
    }
  }

  /** He, in it: a shadow with the cord in his fist, and two eyes in the dark. */
  private inIt(g: Going, t: number): void {
    const up = this.up!;
    const caught = this.hangs !== null && t >= this.hangs + HANGS.caught;
    let [x, y, turn] = [up.x + this.knock.x, up.feet + this.knock.y, this.knock.turn];
    let there = 1;
    if (this.rise !== null) {
      const u = over(t, this.rise.at + RISES.from * this.rise.ms, (1 - RISES.from) * this.rise.ms);
      // He walks into it from its right rim, four steps.
      x += (1 - smooth(u)) * 0.92 * up.r;
      y -= Math.abs(Math.sin(u * 4 * Math.PI)) * 0.018 * up.h;
      there = smooth(4 * u);
    }
    this.him.visible = this.cord.visible = !caught && this.falls === null && there > 0.01;
    this.eyes.visible = this.him.visible;
    if (!this.him.visible) return;
    if (this.hangs !== null) {
      const u = over(t, this.hangs, HANGS.caught);
      [x, y, turn] = [x - 0.1 * up.h * u, y + 0.16 * up.h * u * u, turn - 0.5 * u];
    }
    const pulls = this.outs === null || !g.moving ? 1 : over(t, this.outs.at, (LAMP_OUT_MS.pulls + LAMP_OUT_MS.goes) * this.outs.pace);
    const pose: Pose = this.hangs !== null ? "hit" : pulls < 1 ? "idle" : this.pose;
    const at = this.dressed(this.man, pose, x, y);
    this.man.rotation = turn;
    this.shade.there(there);
    if (at === null) return;
    const light = g.moving ? this.shining(t) : this.light.to;
    this.shade.dims(this.rise !== null ? 1 : mix(EARTHSHINE.his, 1, Math.min(1, light)));
    const pulled = this.outs !== null ? this.reaches(pulls) : g.moving ? TURNS.down * Math.sin(Math.PI * over(t, this.light.at, TURNS.pull)) : 0;
    if (pose === "idle" && this.rise === null) {
      const fist = at(FIST.idle);
      const down = pulled * up.h;
      this.man.y += down * 0.4;
      this.line(this.cord, fist.x, g.view.height * -0.02, fist.x, fist.y + down * 0.4, up.h);
    }
    const e = EYES[pose as keyof typeof EYES];
    const seen = 1 - Math.min(1, light);
    if (e === undefined || seen <= 0.01 || this.rise !== null) return;
    const [near, far] = [at(e), at([e[0]! - 21, e[1]!])];
    const size = 0.011 * up.h;
    // He blinks now and then.
    const shut = g.moving && g.clock % 3700 < 130 ? 0.15 : 1;
    for (const [p, k] of [[near, 1], [far, 0.8]] as const) this.eyes.ellipse(p.x, p.y + this.man.y - y, 1.25 * size * k, size * k * shut).fill({ color: INK.lime, alpha: seen });
  }

  /** Where his fist is with the cord as he puts the light out, by his height: up, down as it clicks, and back. */
  private reaches(u: number): number {
    const click = LAMP_OUT_MS.pulls / (LAMP_OUT_MS.pulls + LAMP_OUT_MS.goes);
    const track: Track = [[0, 0], [0.55 * click, -OUT.up, "out"], [click, OUT.down, "in"], [1, 0, "out"]];
    return u >= 1 ? 0 : valueAt(track, u);
  }

  /** The cord, pale over its own dark line. */
  private line(g: Graphics, x0: number, y0: number, x1: number, y1: number, h: number): void {
    const w = Math.max(1.5, 0.008 * h);
    g.moveTo(x0, y0).lineTo(x1, y1).stroke({ color: DRAW.line, width: 2.4 * w }).moveTo(x0, y0).lineTo(x1, y1).stroke({ color: INK.boneDim, width: w });
  }

  /** The dogs' heads on their way along her train, and biting. */
  private shadows(g: Going, t: number): void {
    this.bites = this.bites.filter((b) => t < b.lands + DOG.after);
    const b = this.bites[0];
    const o = b === undefined || !g.moving ? null : this.outlines.of(ART.foe("devil_hands"));
    const at = b?.to() ?? null;
    for (const s of this.dogs) s.visible = false;
    if (b === undefined || o === null || at === null) return;
    const from = g.standing.find((s) => s.id === FIG.caboose) ?? g.engine;
    const u = over(t, b.at, b.lands - b.at);
    const gone = over(t, b.lands, DOG.after);
    const tall = (b.light === 2 ? DOG.large : DOG.small) * this.train.height;
    const k = tall / (o.art.bottom - o.art.top);
    const [left, wide] = [o.art.left, (o.art.right - o.art.left) * k];
    // Its nose gets to what it bites as the bite lands; the one in the dark is there already, and only shuts its mouth.
    const dark = b.light === 0;
    const start = from.x + from.w / 2 + 0.25 * wide;
    const nose = dark ? at.x - 0.42 * wide : mix(start, at.x - 0.1 * wide, u * u * (1.6 - 0.6 * u));
    const foot = dark ? at.y + 0.1 * tall : g.rail;
    const there = (dark ? smooth(over(u, SNAPS_FROM, 0.3)) : smooth(6 * u)) * (1 - gone);
    this.hands ??= thinned(o.art);
    for (const [i, { behind, size, late }] of PACK.slice(0, b.dogs).entries()) {
      const s = this.dogs[i]!;
      const [high, x] = [size * tall, nose + behind * wide];
      const lope = dark ? 0 : Math.abs(Math.sin((u * 5 - late * 4) * Math.PI)) * 0.07 * high * (1 - u);
      const open = 1 - 0.34 * smooth(over(t, b.lands - 90 + late * (b.lands - b.at), 90)) + 0.2 * smooth(3 * gone);
      const top = foot - lope - high * (0.5 + 0.5 * open);
      s.visible = true;
      s.texture = this.hands;
      s.pivot.set(left, 0);
      s.scale.set(k * size, k * size * open);
      s.position.set(x, top - o.art.top * k * size * open);
      s.alpha = DOG.alpha * there;
      if (!dark) continue;
      // In the dark they have his eyes.
      const [eye, r] = [{ x: x + 0.33 * wide * size, y: top + 0.36 * high * open }, 0.035 * high];
      this.dogsEyes.ellipse(eye.x, eye.y, 1.3 * r, r).ellipse(eye.x + 3.4 * r, eye.y - 0.4 * r, 1.1 * r, 0.85 * r).fill({ color: INK.lime, alpha: there });
    }
  }

  /** He, out of the moon and in his own colours: hanging before her engine, and beside the line. */
  private free(g: Going, t: number, fell: number | null): void {
    const up = this.up!;
    this.freed.visible = this.rope.visible = false;
    if (this.hangs === null || (g.moving && t < this.hangs + HANGS.caught)) return;
    const u = g.moving ? smooth(over(t, this.hangs + HANGS.caught, HANGS.there - HANGS.caught)) : 1;
    const end = this.hangsAt().x;
    const [x, y] = [mix(up.x - 0.1 * up.h, end, u), mix(up.feet + 0.16 * up.h, g.rail - 0.05 * up.h, u) + Math.sin(Math.PI * u) * 0.12 * up.h];
    this.freed.visible = true;
    const swings = g.moving ? 0.06 * Math.sin((t - this.hangs) / 260) * Math.exp(-(t - this.hangs) / 1900) + 0.012 * Math.sin((t - this.hangs) / 520) : 0;
    if (fell === null) {
      const at = this.dressed(this.loose, "hangs", x, y, true);
      this.loose.rotation = -swings;
      if (at === null) return;
      const fist = at(FIST.hangs);
      this.rope.visible = true;
      const [dx, dy] = [fist.x - x, fist.y - y];
      this.line(this.rope, fist.x, -0.02 * g.view.height, x + dx * Math.cos(-swings) - dy * Math.sin(-swings), y + dx * Math.sin(-swings) + dy * Math.cos(-swings), up.h);
      return;
    }
    // Beside the line, on the near side of it, and then behind her with the land.
    const low = g.rail + 0.13 * up.h;
    const drop: Track = [[0, 0], [LEAPS.down, 1, "in"], [LEAPS.down + 70, 0.97, "out"], [LEAPS.down + 140, 1, "in"]];
    const d = valueAt(drop, fell);
    if (g.moving && fell > LEAPS.down + 160) this.taken += Math.max(g.speed * g.dt * goesBy(low, { rail: g.rail, height: g.view.height, scale: g.scale }), ((g.view.right - g.view.left) * g.dt) / 2600);
    this.loose.rotation = 0;
    this.dressed(this.loose, fell < 0.62 * LEAPS.down ? "hangs" : "sits", end + this.taken, mix(y, low, d), fell < 0.62 * LEAPS.down);
    this.freed.visible = end + this.taken < g.view.right + up.h;
  }

  destroy(): void {
    this.picture.stop();
    // Before the sprites go: one that is destroyed has no texture any more.
    this.bright.texture.destroy(true);
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
    this.hands?.destroy(true);
  }
}
