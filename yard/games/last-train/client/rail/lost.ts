// A carriage coming onto the train and one going off it, whole. As a card couples, its carriage comes down out of a puff
// of steam onto the flatcar that waits for it (ride.ts `drops`). One that a blow takes is torn off as the blow lands: it
// goes up and over to the train's far side, comes down there on its roof, and the land carries it away behind the others,
// while its flatcar goes on empty. One a hook takes is held askew on its rail, reeled in on the chain (drives.ts), and
// hangs from the hook until the hook lets it go. The page's train has already changed when
// any of this is seen, so each is a second drawing of the carriage, off the picture the stage has in hand.

import { Container, Graphics, Sprite } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DROPS_MS, HANGS_MS } from "../blow.ts";
import { ART } from "../shape.tsx";
import { DRAW } from "../skin.tsx";
import type { Point } from "./marks.ts";
import { Marks, out, over, scrap, star, thud } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Standing } from "./parts.ts";

/** Whether a picture is a bare flatcar's: there is no carriage to tear off it. */
const bare = (art: string): boolean => art === ART.flat || art === ART.empty;
/** One torn off is held in the blow, and goes over. */
const HELD_MS = 70;
const OVER_MS = 330;
const SCRAPS_MS = 620;
/** How far it is turned over as it comes down, and how high it went, as a share of its height. */
const TURNED = 2.9;
const HIGH = 1.7;
/** A hook jerks a carriage so far along its rail, px at scale 1, and it hangs so far askew; then so long until it is in, and how large it hangs there, by the hook's own breadth. */
const JERK = 20;
const ASKEW = 0.13;
const REELS_MS = 240;
const HANGS = 0.5;
const HUNG = 0.62;
/** Where a bare flatcar's deck is, as a share of its height, and more px than a window has. */
const DECK = 0.7;
const WIDEST = 4000;
/** A load goes down into its flatcar for so long, each so long after the one before it; the page's own ms, at any pace. */
const SINKS = { ms: 120, apart: 40 } as const;

/** Where what a hook holds hangs from, by the picture shown: shares of the whole picture's width and height. */
const HOOKS: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>> = {
  "enemy/hook_car": { idle: [0.195, 0.6], attack: [0.08, 0.88], contact: [0.08, 0.88], hit: [0.39, 0.485] },
  "enemy/her_hook": { idle: [0.265, 0.64], attack: [0.05, 0.71], contact: [0.05, 0.71], hit: [0.1, 0.6] },
};
export const holdsOn = (art: string): boolean => HOOKS[art] !== undefined;

/** `lay` says no once it is off the page. */
type Copy = { readonly s: Sprite; readonly from: number; readonly to: number; readonly lay: (s: Sprite, t: number) => boolean | void };

/** What each crane holds: the carriages' pictures, and when the last is in, or null for one it holds as the page comes. */
type Held = { readonly arts: readonly string[]; readonly came: number | null };

export class Lost {
  /** Behind the figures, and before them. */
  readonly back = new Container();
  readonly front = new Container();
  /** The loads going down behind their flatcars' sides, drawn over the decks alone. */
  private readonly sinking = new Container();
  private readonly decks = new Graphics();
  /** What comes off on the far side of the train. */
  private readonly beyond = new Marks();
  /** Where each crane's hook is drawn this frame, and how many stage px one of its drawing's is. */
  private readonly hooks = new Map<FigureId, Point & { readonly unit: number; readonly w: number }>();
  private readonly outlines: Outlines;
  private readonly marks: Marks;
  private copies: Copy[] = [];
  private readonly idle: Sprite[] = [];
  private held = new Map<FigureId, Held>();
  private readonly loads = new WeakMap<Container, Container>();

  constructor(outlines: Outlines, marks: Marks) {
    this.outlines = outlines;
    this.marks = marks;
    this.sinking.mask = this.decks;
    this.back.addChild(this.decks, this.sinking, this.beyond.root);
  }

  /** Where `crane`'s hook hangs, on the stage. */
  hangs(crane: FigureId): Point | null {
    return this.hooks.get(crane) ?? null;
  }

  /** A second drawing of `art` as `at` stands, laid out by its middle; null while its picture is not in. */
  private copy(art: string, at: Standing, layer: Container, from: number, to: number, lay: Copy["lay"]): boolean {
    const o = this.outlines.of(art);
    if (o === null) return false;
    const s = this.idle.pop() ?? new Sprite();
    const { art: p } = o;
    s.texture = p.texture;
    s.anchor.set((p.left + p.right) / 2 / p.texture.width, (p.top + p.bottom) / 2 / p.texture.height);
    s.scale.set(at.h / (p.bottom - p.top));
    s.rotation = 0;
    s.visible = false;
    layer.addChild(s);
    this.copies.push({ s, from, to, lay });
    return true;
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

  /**
   * What a train on the road carries goes down into its flatcars as a fight opens, front to back (2026-12-23, as asked:
   * "crates sink into the flatcars one after another from the front, 120 ms each, 40 apart"). It was gone in one picture.
   * `clock`: the page's own time; it counts from the first picture of the fight.
   */
  sinks(loads: readonly { readonly art: string; readonly place: () => Standing | null }[], clock: () => number): void {
    let first: number | null = null;
    loads.forEach(({ art, place }, i) => {
      const at = place(), o = this.outlines.of(art);
      if (at === null || o === null || bare(art)) return;
      const { left, right, top, bottom } = o.art;
      this.copy(art, at, this.sinking, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, (s) => {
        first ??= clock();
        const on = place(), u = over(clock(), first + i * SINKS.apart, SINKS.ms);
        if (on === null || u >= 1) return false;
        const size = on.w / (right - left), h = (bottom - top) * size;
        s.scale.set(size);
        s.position.set(on.x, on.y - h / 2 + u * u * (h - DECK * on.h));
        this.decks.clear().rect(on.x - 4 * WIDEST, on.y - DECK * on.h - WIDEST, 8 * WIDEST, WIDEST).fill(0xffffff);
        return true;
      });
    });
  }

  /**
   * A carriage is torn off by the blow that lands at `t`: over it goes, to the far side of the train, so it comes down on
   * none of those beside it; `paint`: its card's own. `way`: how far the land has gone by at the rail, px on the stage, and
   * `edge` the page's right side, where the land has carried it off.
   */
  torn(at: Standing, t: number, paint: string, way: () => number, edge: number, k: number): void {
    const lands = t + HELD_MS + OVER_MS;
    const far = 0.75 * at.w;
    let from: number | null = null;
    this.scraps(this.beyond, t, at.x, at.y - 0.4 * at.h, at.y, 4, paint, k);
    if (bare(at.art)) return;
    /** How far the land has carried it since it came down. */
    const gone = (now: number): number => (now < lands ? 0 : way() - (from ??= way()));
    this.copy(at.art, at, this.back, t, Number.POSITIVE_INFINITY, (s, now) => {
      const held = over(now, t, HELD_MS), u = over(now, t + HELD_MS, OVER_MS);
      const after = Math.max(0, now - lands);
      const x = at.x + 9 * k * held + far * u + gone(now);
      const hops = after === 0 ? 0 : 0.2 * at.h * Math.exp(-after / 170) * Math.abs(Math.sin(after / 75));
      s.position.set(x, at.y - at.h / 2 - 7 * k * held * (1 - u) - HIGH * at.h * 4 * u * (1 - u) - hops);
      s.rotation = 0.07 * held + TURNED * u ** 1.15 + (after === 0 ? 0 : 0.12 * Math.exp(-after / 170) * Math.sin(after / 60));
      return x < edge + at.w;
    });
    this.scraps(this.beyond, lands, at.x + far, at.y - 0.5 * at.h, at.y, 6, paint, k);
    this.beyond.add(lands, lands + 260, (pen, now) => {
      const u = over(now, lands, 260);
      const r = 21 * k * (1 - u * u);
      for (const [dx, dy] of [[-0.42, 0], [-0.14, -0.16], [0.16, -0.08], [0.44, 0.02]] as const) pen.at(at.x + far + gone(now) + dx * at.w * (0.8 + 0.6 * out(u)), at.y - 0.2 * at.h + dy * at.h - 26 * k * u).puff([[0, 0, r], [r, r * 0.3, r * 0.7]], DRAW.wash, 2.6 * k);
    });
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
      const goes = v * v * (3 - 2 * v), i = had.length;
      const big = (((HANGS - 0.06 * i) * hook.w) / (p.right - p.left)) * hook.unit;
      const [mx, my] = [0.34 * (p.right - p.left) * big, -0.12 * (p.bottom - p.top) * big];
      const hung = HUNG + 0.1 * i;
      const end = { x: hook.x + mx * Math.cos(hung) - my * Math.sin(hung), y: hook.y + mx * Math.sin(hung) + my * Math.cos(hung) };
      return { x: x + (end.x - x) * goes, y: y + (end.y - y) * goes - 60 * k * goes * (1 - goes), turn: turn + (hung - turn) * goes, big: 1 + (big / (at.h / (p.bottom - p.top)) - 1) * goes };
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

  draw(t: number, moving: boolean): void {
    this.beyond.draw(t, moving);
    if (!moving) return this.stop();
    if (this.copies.length === 0) return;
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
  }
}
