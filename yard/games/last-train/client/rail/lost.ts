// A carriage coming onto the train and one going off it, whole. As a card couples, its carriage comes down out of a puff
// of steam onto the flatcar that waits for it (ride.ts `drops`). One that a blow takes breaks as the blow lands: its load
// flies up in pieces cut out of its own painting (broken.ts), the rest goes up and over after them, before whoever took it
// as they rise and behind the train as they fall, and all of it is down behind the track within half a second, while its
// flatcar goes on empty. One a hook takes is held askew on its rail, reeled in on the chain (drives.ts), and
// hangs from the hook until the hook lets it go. The page's train has already changed when
// any of this is seen, so each is a second drawing of the carriage, off the picture the stage has in hand.

import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DROPS_MS, HANGS_MS } from "../blow.ts";
import { ART } from "../shape.tsx";
import { DRAW } from "../skin.tsx";
import type { Broken } from "./broken.ts";
import { broken } from "./broken.ts";
import type { Hurled } from "./flies.ts";
import type { Point } from "./marks.ts";
import { Marks, out, over, scrap, star, thud } from "./marks.ts";
import type { Outline, Outlines } from "./outline.ts";
import type { Standing } from "./parts.ts";

/** Whether a picture is a bare flatcar's: there is no carriage to tear off it. */
const bare = (art: string): boolean => art === ART.flat || art === ART.empty;
/** One torn off is held in the blow, and goes over and down behind the track. */
const HELD_MS = 70;
const OVER_MS = 390;
/** When it goes under the rail there, as a share of its way. */
const UNDER = 0.8;
const SCRAPS_MS = 620;
/** How far it is turned over by then, how far along the train it gets, as a share of its length, and how high it goes and how far down, of its height. */
const TURNED = 3;
const ALONG = 0.6;
const HIGH = 1.1;
const DOWN = 1.3;
/** Its pieces: how long they fly, each a little longer than the one before, and how high, how far apart and how fast turning. */
const PIECES = { ms: 400, more: 25, high: [1.15, 1.6, 1.3, 0.95], apart: 0.3, turns: [-3.4, 2.2, -2.7, 4.1] } as const;

/** How fast something thrown sets out to rise so high, and come down so far under where it set out, in one way. */
const setsOut = (high: number, down: number): number => 2 * high + 2 * Math.sqrt(high * (high + down));
/** How far down something thrown is, `u` (0 to 1) of its way: `high` over where it set out at the most, and `down` under it at the end. */
export function thrownTo(u: number, high: number, down: number): number {
  const a = setsOut(high, down);
  return (a + down) * u * u - a * u;
}
/** The share of its way at which it is highest. */
const topOf = (high: number, down: number): number => setsOut(high, down) / (2 * (setsOut(high, down) + down));
/** A hook jerks a carriage so far along its rail, px at scale 1, and it hangs so far askew; then so long until it is in, and how large it hangs there, by the hook's own breadth. */
const JERK = 20;
const ASKEW = 0.13;
const REELS_MS = 240;
const HANGS = 0.5;
const HUNG = 0.62;

/** One the crane lets go of falls so fast, px at scale 1 a ms²; it jumps once, so high and so far along in so long, and how it is turned as it lands and as it lies. */
const GRAVITY = 0.0016;
const JUMPS = { ms: 190, high: 11, along: 16, lands: 0.2, lies: 0.07 } as const;

/** Where what a hook holds hangs from, by the picture shown: shares of the whole picture's width and height. */
const HOOKS: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>> = {
  "enemy/hook_car": { idle: [0.259, 0.771], attack: [0.173, 0.82], hit: [0.605, 0.262] },
  "enemy/her_hook": { idle: [0.181, 0.485], attack: [0.137, 0.806], contact: [0.137, 0.806], hit: [0.078, 0.111] },
};
export const holdsOn = (art: string): boolean => HOOKS[art] !== undefined;

/** A hook as it is drawn: where, how many stage px one of its drawing's is, and how wide that is. */
type Hook = Point & { readonly unit: number; readonly w: number };
/** Where the middle of the `i`th carriage on a hook is, by its painted part, how it is turned, and the size it is drawn at. */
function hangs(p: Outline["art"], hook: Hook, i: number): Point & { readonly turn: number; readonly size: number } {
  const size = (((HANGS - 0.06 * i) * hook.w) / (p.right - p.left)) * hook.unit;
  const turn = HUNG + 0.1 * i;
  const [mx, my] = [0.34 * (p.right - p.left) * size, -0.12 * (p.bottom - p.top) * size];
  return { x: hook.x + mx * Math.cos(turn) - my * Math.sin(turn), y: hook.y + mx * Math.sin(turn) + my * Math.cos(turn), turn, size };
}

/** `lay` says no once it is off the page. */
type Copy = { readonly s: Sprite; readonly from: number; readonly to: number; readonly lay: (s: Sprite, t: number) => boolean | void };

/** One her own crane has hoisted: what it goes as, and from where, once it is thrown at `now`. */
export interface Slung {
  goes(now: number): { readonly carriage: Hurled; readonly from: () => Point };
}
/** It is up in so long, so high over its rail, of its own height, and hangs there so long at the most, ms: a replay cut short throws nothing. */
const HOISTED = { ms: 130, high: 0.55, most: 1200 } as const;

/** What each crane holds: the carriages' pictures, and when the last is in, or null for one it holds as the page comes. */
type Held = { readonly arts: readonly string[]; readonly came: number | null };

export class Lost {
  /** Behind the figures, and before them. */
  readonly back = new Container();
  readonly front = new Container();
  /** What goes down behind the track, cut off at the rail; and what comes off on the far side of the train. */
  private readonly sinks = new Container();
  private readonly rail = new Graphics();
  private readonly beyond = new Marks();
  private readonly cuts = new Map<Outline, Broken | null>();
  private readonly wholes = new Map<Outline, Texture>();
  /** Where each crane's hook is drawn this frame. */
  private readonly hooks = new Map<FigureId, Hook>();
  private readonly outlines: Outlines;
  private readonly marks: Marks;
  private copies: Copy[] = [];
  private readonly idle: Sprite[] = [];
  private held = new Map<FigureId, Held>();
  private readonly loads = new WeakMap<Container, Container>();

  constructor(outlines: Outlines, marks: Marks) {
    this.outlines = outlines;
    this.marks = marks;
    this.sinks.mask = this.rail;
    this.back.addChild(this.rail, this.sinks, this.beyond.root);
    this.sinks.visible = this.rail.visible = false;
  }

  /** Has the pieces of a carriage cut before a blow can take it. */
  async readies(art: string): Promise<void> {
    await this.outlines.load(art);
    const o = this.outlines.of(art);
    if (o !== null && !bare(art)) this.breaks(o);
  }

  private breaks(o: Outline): Broken | null {
    let b = this.cuts.get(o);
    if (b === undefined) this.cuts.set(o, (b = broken(o)));
    return b;
  }

  /** Where `crane`'s hook hangs, on the stage. */
  hangs(crane: FigureId): Point | null {
    return this.hooks.get(crane) ?? null;
  }

  /** A second drawing of `art` as `at` stands, laid out by its middle; null while its picture is not in. */
  private copy(art: string, at: Standing, layer: Container, from: number, to: number, lay: Copy["lay"]): boolean {
    const o = this.outlines.of(art);
    if (o === null) return false;
    const { art: p } = o;
    this.fly(p.texture, at.h / (p.bottom - p.top), layer, from, to, lay).anchor.set((p.left + p.right) / 2 / p.texture.width, (p.top + p.bottom) / 2 / p.texture.height);
    return true;
  }

  /** A picture drawn from `from` to `to`, laid out by its middle. */
  private fly(texture: Texture, scale: number, layer: Container, from: number, to: number, lay: Copy["lay"]): Sprite {
    const s = this.idle.pop() ?? new Sprite();
    s.texture = texture;
    s.anchor.set(0.5);
    s.scale.set(scale);
    s.rotation = 0;
    s.visible = false;
    layer.addChild(s);
    this.copies.push({ s, from, to, lay });
    return s;
  }

  /**
   * A carriage couples: steam where it comes from, the flatcar `was` waiting under it, a spark where its coupling closes.
   * `place`: where it stands on the train as each frame is drawn, `high` px over which it comes from.
   */
  couples(was: Standing, place: () => Standing | null, high: number, t: number, k: number): void {
    const lands = t + DROPS_MS;
    this.copy(was.art, was, this.back, t, lands, (s) => {
      const at = place() ?? was;
      s.position.set(at.x, at.y - was.h / 2);
    });
    this.marks.add(t, t + 210, (pen, now) => {
      const at = place();
      if (at === null) return;
      const u = over(now, t, 210);
      const r = 15 * k * (1 - u * u);
      const y = at.y - high - at.h * 0.5;
      for (const [dx, dy] of [[-0.42, 0.06], [-0.16, -0.12], [0.14, 0.02], [0.4, -0.08]] as const) {
        const go = 1 + 0.5 * out(u);
        pen.at(at.x + dx * at.w * go, y + dy * at.h * go).puff([[0, 0, r], [r * 0.9, r * 0.3, r * 0.7], [-r * 0.8, r * 0.35, r * 0.6]], DRAW.white, 2.6 * k);
      }
    });
    this.marks.add(lands, lands + 170, (pen, now) => {
      const at = place();
      if (at === null) return;
      const u = over(now, lands, 170);
      pen.at(at.x - at.w / 2, at.y - 0.16 * at.h, 0, k * (1 - u)).poly(star(24, 0.4, 7, 0.2), DRAW.lamp, 3 * k);
    });
    thud(this.marks, lands, place, 2, k);
  }

  /** What a blow throws off flies before everybody while it rises, and behind them all from its highest on. */
  private rises(s: Sprite, rising: boolean): void {
    const layer = rising ? this.front : this.sinks;
    if (s.parent !== layer) layer.addChild(s);
  }

  /**
   * A carriage is torn off by the blow that lands at `t`: its load breaks, and over it goes, to the far side of the train,
   * so it comes down on none of those beside it; `paint`: its card's own. `way`: how far the land has gone by at the rail,
   * px on the stage: it carries off what is seen where the carriage went down.
   * Regressions (filmed, 2026-12-24): it lay on its roof beside the train for a second and more, over the next foe's blow;
   * and it broke behind whoever took it, so that a Sawyer, who is wider than a carriage, hid the break itself.
   */
  torn(at: Standing, t: number, paint: string, way: () => number, k: number): void {
    const o = bare(at.art) ? null : this.outlines.of(at.art);
    const b = o === null ? null : this.breaks(o);
    if (o === null || b === null) return this.scraps(this.beyond, t, at.x, at.y - 0.4 * at.h, at.y, 4, paint, k);
    this.rail.clear().rect(-1e4, -1e4, 2e4, 1e4 + at.y).fill({ color: DRAW.white });
    const size = at.h / b.wreck.h;
    const highest = topOf(HIGH, DOWN);
    this.fly(b.wreck.texture, size / b.k, this.front, t, t + HELD_MS + OVER_MS, (s, now) => {
      const held = over(now, t, HELD_MS), u = over(now, t + HELD_MS, OVER_MS);
      this.rises(s, u < highest);
      s.position.set(at.x + 9 * k * held + ALONG * at.w * u, at.y - at.h / 2 - 7 * k * held * (1 - u) + at.h * thrownTo(u, HIGH, DOWN));
      s.rotation = 0.07 * held + TURNED * u ** 1.15;
    });
    b.pieces.forEach((p, i) => {
      const ms = PIECES.ms + PIECES.more * i;
      const [x, y] = [at.x + (p.x - b.wreck.w / 2) * size, at.y - at.h + p.y * size];
      const [high, down] = [PIECES.high[i % PIECES.high.length]! * at.h, at.y - y + 0.75 * Math.hypot(p.w, p.h) * size];
      const along = ((i + 0.5) / b.pieces.length - 0.35) * 4 * PIECES.apart * 0.5 * at.w;
      const top = topOf(high, down);
      this.fly(p.texture, size / b.k, this.front, t, t + ms, (s, now) => {
        const u = over(now, t, ms);
        this.rises(s, u < top);
        s.position.set(x + along * u, y + thrownTo(u, high, down));
        s.rotation = PIECES.turns[i % PIECES.turns.length]! * u;
      });
    });
    const lands = t + HELD_MS + UNDER * OVER_MS;
    const far = ALONG * UNDER * at.w;
    let from: number | null = null;
    this.scraps(this.beyond, lands, at.x + far, at.y - 0.3 * at.h, at.y, 6, paint, k);
    this.beyond.add(lands, lands + 260, (pen, now) => {
      const u = over(now, lands, 260);
      const r = 21 * k * (1 - u * u);
      const gone = way() - (from ??= way());
      for (const [dx, dy] of [[-0.42, 0], [-0.14, -0.16], [0.16, -0.08], [0.44, 0.02]] as const) pen.at(at.x + far + gone + dx * at.w * (0.8 + 0.6 * out(u)), at.y - 0.2 * at.h + dy * at.h - 26 * k * u).puff([[0, 0, r], [r, r * 0.3, r * 0.7]], DRAW.wash, 2.6 * k);
    });
  }

  /** Her own crane has hold of a carriage at `t`: it is jerked up off its rail and hangs over it till it goes. Null while its picture is not in, and for a bare flatcar. */
  slung(at: Standing, t: number, paint: string, k: number): Slung | null {
    const o = bare(at.art) ? null : this.outlines.of(at.art);
    const breaks = o === null ? null : this.breaks(o);
    if (o === null || breaks === null) return null;
    this.scraps(this.marks, t, at.x, at.y - 0.3 * at.h, at.y, 4, paint, k);
    let went = t + HOISTED.most;
    const lies = (now: number): Point & { readonly turn: number } => {
      const u = over(now, t, HOISTED.ms), since = Math.max(0, now - t - 0.5 * HOISTED.ms);
      return { x: at.x, y: at.y - at.h / 2 - HOISTED.high * at.h * out(u), turn: 0.1 * Math.sin(since / 48) * Math.exp(-since / 260) };
    };
    this.copy(at.art, at, this.front, t, Number.POSITIVE_INFINITY, (s, now) => {
      if (now >= went) return false;
      const l = lies(now);
      s.position.set(l.x, l.y);
      s.rotation = l.turn;
      return true;
    });
    let texture = this.wholes.get(o);
    if (texture === undefined) this.wholes.set(o, (texture = new Texture({ source: o.art.texture.source, frame: new Rectangle(o.art.left, o.art.top, o.art.right - o.art.left, o.art.bottom - o.art.top) })));
    const carriage: Hurled = { texture, breaks, long: (at.h / breaks.wreck.h) * breaks.wreck.w };
    return {
      goes(now) {
        went = now;
        const from = lies(now);
        return { carriage, from: () => from };
      },
    };
  }

  /** `n` scraps of iron, wood and paint, thrown up from a place and carried off along the ground, on this side of the train or `beyond` it. */
  private scraps(marks: Marks, t: number, x: number, y: number, ground: number, n: number, paint: string, k: number): void {
    const inks = [DRAW.steel, paint, DRAW.iron, DRAW.wash] as const;
    marks.add(t, t + SCRAPS_MS, (pen, now) => {
      const u = now - t;
      const f = u / SCRAPS_MS;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * 2.4 + 0.25;
        const v = 0.44 + 0.1 * (i % 3);
        const fall = y + Math.sin(a) * v * u * k + 0.0016 * u * u * k;
        const down = fall > ground;
        pen.at(x + (Math.cos(a) * v + 0.16) * u * k, Math.min(fall, ground - (i % 2) * 5 * k), i + (down ? 2 : u * 0.012 * (i % 2 === 0 ? 1 : -1)), k * (f < 0.7 ? 1 : (1 - f) / 0.3)).poly(scrap(i, 10 + 3 * (i % 3)), inks[i % inks.length]!, 2.6 * k);
      }
    });
  }

  /**
   * The hook of `crane` closes on a carriage at `t`, `pace` ms of the stage's time to one at Normal: it is jerked along its
   * rail and hangs askew, and is reeled in. Gives where the hook has hold of it, when it is off the train and when it is in.
   */
  hooked(crane: FigureId, at: Standing, t: number, paint: string, ground: number, k: number, pace: number): { readonly hold: (now: number) => Point; readonly off: number; readonly there: number } {
    const had = this.held.get(crane)?.arts ?? [];
    const off = t + HANGS_MS * pace, there = off + REELS_MS * pace;
    this.held.set(crane, { arts: [...had, at.art], came: there });
    this.scraps(this.marks, t, at.x, at.y - 0.3 * at.h, ground, 4, paint, k);
    const o = this.outlines.of(at.art);
    const toward = (this.hooks.get(crane)?.x ?? at.x) < at.x ? -1 : 1;
    const lies = (now: number): Point & { readonly turn: number; readonly big: number } => {
      const u = over(now, t, 60 * pace), since = Math.max(0, now - t - 60 * pace) / pace;
      const rings = Math.exp(-since / 90) * Math.sin(since / 26);
      const x = at.x + toward * JERK * k * (out(u) - 0.35 * rings), y = at.y - at.h / 2 - 7 * k * out(u);
      const turn = toward * ASKEW * (out(u) - 0.45 * rings);
      const hook = this.hooks.get(crane);
      const v = over(now, off, there - off);
      if (v <= 0 || hook === undefined || o === null) return { x, y, turn, big: 1 };
      const { art: p } = o;
      const goes = v * v * (3 - 2 * v), end = hangs(p, hook, had.length);
      return { x: x + (end.x - x) * goes, y: y + (end.y - y) * goes - 60 * k * goes * (1 - goes), turn: turn + (end.turn - turn) * goes, big: 1 + (end.size / (at.h / (p.bottom - p.top)) - 1) * goes };
    };
    if (!bare(at.art) && o !== null) {
      const own = at.h / (o.art.bottom - o.art.top);
      this.copy(at.art, at, this.front, t, there, (s, now) => {
        const l = lies(now);
        s.position.set(l.x, l.y);
        s.rotation = l.turn;
        s.scale.set(own * l.big);
      });
    }
    return {
      hold: (now) => {
        const l = lies(now);
        return { x: l.x + 0.34 * at.h * l.big * Math.sin(l.turn), y: l.y - 0.34 * at.h * l.big * Math.cos(l.turn) };
      },
      off,
      there,
    };
  }

  /**
   * `crane` goes over at `t`, and what it holds comes off its hook: each carriage strikes the ground, jumps once and lies
   * there, and the land takes it off the page's right end with the wreck. `way`: how far the land has gone by there, px on the stage.
   * Regression (a film, 2026-12-24): it was gone in one frame as the crane went.
   */
  lets(crane: FigureId, t: number, ground: number, right: number, way: () => number, k: number): void {
    // Where it hangs now: struck, the crane is drawn with its hook flung up, and the frame after that it is in pieces.
    const hook = this.hooks.get(crane);
    if (hook === undefined) return;
    (this.held.get(crane)?.arts ?? []).forEach((art, i) => {
      const o = this.outlines.of(art);
      if (o === null) return;
      const { art: p } = o;
      const { x, y, size, turn } = hangs(p, hook, i);
      const half = (size * (p.bottom - p.top)) / 2;
      const down = Math.max(0, ground - half - y);
      const falls = Math.sqrt(down / (GRAVITY * k));
      let went: number | null = null;
      this.fly(p.texture, size, this.front, t, Number.POSITIVE_INFINITY, (s, now) => {
        const [u, jumps] = [now - t, over(now, t + falls, JUMPS.ms)];
        if (jumps > 0) went ??= way();
        const gone = went === null ? 0 : way() - went;
        s.position.set(x + gone + JUMPS.along * k * out(jumps), jumps === 0 ? y + GRAVITY * k * u * u : y + down - 4 * JUMPS.high * k * jumps * (1 - jumps));
        s.rotation = jumps === 0 ? turn + (JUMPS.lands - turn) * over(now, t, falls) : JUMPS.lands + (JUMPS.lies - JUMPS.lands) * jumps;
        return x + gone < right + 4 * half;
      }).anchor.set((p.left + p.right) / 2 / p.texture.width, (p.top + p.bottom) / 2 / p.texture.height);
    });
  }

  /** What each hook holds, as the fight has it now; what a replay has just hung there stays until the fight says it too. */
  holds(said: Readonly<Record<string, readonly string[]>>, playing: boolean): void {
    const next = new Map<FigureId, Held>();
    for (const [who, arts] of Object.entries(said)) if (arts.length > 0) next.set(who, { arts, came: this.held.get(who)?.came ?? null });
    if (playing) for (const [who, h] of this.held) if (h.arts.length > (next.get(who)?.arts.length ?? 0)) next.set(who, h);
    this.held = next;
    for (const h of next.values()) for (const art of h.arts) void this.outlines.load(art);
  }

  /** Draws what `who` holds on its own drawing, in that drawing's px. */
  dress(who: FigureId, at: { readonly art: string; readonly pose: string; readonly w: number; readonly h: number }, layer: Container, t: number, moving: boolean, swing: number): void {
    const hook = HOOKS[at.art];
    if (hook === undefined) return;
    const [px, py] = hook[at.pose] ?? hook["idle"]!;
    const [tip, beside] = [this.front.toLocal({ x: px * at.w, y: py * at.h }, layer), this.front.toLocal({ x: px * at.w + 100, y: py * at.h }, layer)];
    this.hooks.set(who, { x: tip.x, y: tip.y, unit: Math.hypot(beside.x - tip.x, beside.y - tip.y) / 100, w: at.w });
    const h = this.held.get(who);
    let on = this.loads.get(layer);
    if (h === undefined) {
      if (on !== undefined) on.visible = false;
      return;
    }
    if (on === undefined) this.loads.set(layer, (on = layer.addChild(new Container())));
    on.visible = true;
    for (let i = 0; i < Math.max(h.arts.length, on.children.length); i++) {
      const art = h.arts[i];
      const o = art === undefined ? null : this.outlines.of(art);
      const s = (on.children[i] as Sprite | undefined) ?? on.addChild(new Sprite());
      // The last one hangs there once it is reeled in, and swings on.
      const came = i === h.arts.length - 1 && moving ? h.came : null;
      s.visible = o !== null && (came === null || t >= came);
      if (o === null || !s.visible) continue;
      const { art: p } = o;
      // Hung by its front end; the one taken before hangs under it.
      s.texture = p.texture;
      s.anchor.set((p.left + (p.right - p.left) * 0.16) / p.texture.width, (p.top + (p.bottom - p.top) * 0.62) / p.texture.height);
      s.scale.set(((HANGS - 0.06 * i) * at.w) / (p.right - p.left));
      s.position.set(px * at.w + i * 0.03 * at.w, py * at.h + i * 0.12 * at.h);
      s.rotation = HUNG + 0.1 * i + (moving ? 0.05 * Math.sin(swing / 420 + i * 2) : 0) + (came === null ? 0 : 0.22 * Math.exp(-(t - came) / 200) * Math.sin((t - came) / 60));
    }
  }

  clear(): void {
    this.held.clear();
    this.hooks.clear();
    this.stop();
  }

  /** What is on its way is over. */
  stop(): void {
    this.beyond.clear();
    for (const c of this.copies) this.drop(c);
    this.copies = [];
  }

  private drop(c: Copy): void {
    c.s.removeFromParent();
    this.idle.push(c.s);
  }

  destroy(): void {
    for (const b of this.cuts.values()) b?.wreck.texture.destroy(true);
    for (const w of this.wholes.values()) w.destroy();
  }

  draw(t: number, moving: boolean): void {
    this.beyond.draw(t, moving);
    if (!moving) this.stop();
    this.copies = this.copies.filter((c) => {
      if (t < c.to) return true;
      this.drop(c);
      return false;
    });
    this.copies = this.copies.filter((c) => {
      c.s.visible = t >= c.from;
      if (!c.s.visible || c.lay(c.s, t) !== false) return true;
      this.drop(c);
      return false;
    });
    this.sinks.visible = this.rail.visible = this.sinks.children.length > 0;
  }
}
