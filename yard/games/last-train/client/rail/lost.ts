// A carriage coming onto the train and one going off it, whole. As a card couples, its carriage comes down out of a puff
// of steam onto the flatcar that waits for it (ride.ts `drops`). One that a blow takes is torn off as the blow lands: it
// goes up and over behind the train, breaks where it comes down, and the land carries its scraps away, while its flatcar
// goes on empty. One a hook takes hangs from the hook until the hook lets it go. The page's train has already changed when
// any of this is seen, so each is a second drawing of the carriage, off the picture the stage has in hand.

import { Container, Sprite } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DROPS_MS } from "../blow.ts";
import { ART } from "../shape.tsx";
import { DRAW } from "../skin.tsx";
import type { Marks } from "./marks.ts";
import { out, over, scrap, star } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Standing } from "./parts.ts";

/** Whether a picture is a bare flatcar's: there is no carriage to tear off it. */
const bare = (art: string): boolean => art === ART.flat || art === ART.empty;
/** One torn off is held in the blow, goes over, and is broken where it comes down. */
const HELD_MS = 70;
const OVER_MS = 330;
const SCRAPS_MS = 620;
/** How long a carriage takes from its place on the train onto the hook, and how large it hangs, by the hook's own breadth. */
const ONTO_HOOK_MS = 240;
const HANGS = 0.5;

/** Where what a hook holds hangs from, by the picture shown: shares of the whole picture's width and height. */
const HOOKS: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>> = {
  "enemy/hook_car": { idle: [0.195, 0.6], attack: [0.08, 0.88], contact: [0.08, 0.88], hit: [0.39, 0.485] },
  "enemy/her_hook": { idle: [0.265, 0.64], attack: [0.05, 0.71], contact: [0.05, 0.71], hit: [0.1, 0.6] },
};
export const holdsOn = (art: string): boolean => HOOKS[art] !== undefined;

type Copy = { readonly s: Sprite; readonly from: number; readonly to: number; readonly lay: (s: Sprite, t: number) => void };

/** What each crane holds: the carriages' pictures, and when and from where the last came, or null for one it holds as the page comes. */
type Held = { readonly arts: readonly string[]; readonly came: { readonly at: number; readonly from: Standing } | null };

export class Lost {
  /** Behind the figures, and before them. */
  readonly back = new Container();
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly marks: Marks;
  private copies: Copy[] = [];
  private readonly idle: Sprite[] = [];
  private held = new Map<FigureId, Held>();
  private readonly loads = new WeakMap<Container, Container>();

  constructor(outlines: Outlines, marks: Marks) {
    this.outlines = outlines;
    this.marks = marks;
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
      const y = at.y - 0.16 * at.h;
      const x = at.x - at.w / 2;
      pen.at(x, y, 0, k * (1 - u)).poly(star(24, 0.4, 7, 0.2), DRAW.lamp, 3 * k);
      // The dust it knocks out of the bed, to either side.
      for (const side of [-1, 1] as const) for (const i of [0, 1]) pen.at(at.x + side * (at.w * 0.4 + (14 + 34 * out(u)) * k * (1 + i * 0.5)), at.y - 4 * k - i * 9 * k, side < 0 ? Math.PI + 0.25 * i : -0.25 * i).poly([0, -3.4 * k * (1 - u), 26 * k * (1 - u), 0, 0, 3.4 * k * (1 - u)], DRAW.white, 2 * k);
    });
  }

  /** A carriage is torn off by the blow that lands at `t`; `paint`: its card's own. `ground`: where it comes down. */
  torn(at: Standing, t: number, paint: string, ground: number, k: number): void {
    const breaks = t + HELD_MS + OVER_MS;
    const far = 0.62 * at.w;
    if (!bare(at.art))
      this.copy(at.art, at, this.front, t, breaks, (s, now) => {
        const u = over(now, t + HELD_MS, OVER_MS);
        const held = over(now, t, HELD_MS);
        const y0 = at.y - at.h / 2;
        const drop = ground - at.y;
        s.position.set(at.x + 9 * k * held + far * u, y0 - 7 * k * held - (0.55 * at.h + 0.5 * drop) * 4 * u * (1 - u) * 0.62 + drop * u * u);
        s.rotation = 0.07 * held + 1.05 * u ** 1.3;
      });
    // Bits of it at once, and the rest where it breaks.
    this.scraps(t, at.x, at.y - 0.4 * at.h, ground, 3, paint, k);
    if (!bare(at.art)) {
      this.scraps(breaks, at.x + far, ground - 0.2 * at.h, ground, 7, paint, k);
      this.marks.add(breaks, breaks + 230, (pen, now) => {
        const u = over(now, breaks, 230);
        const r = 21 * k * (1 - u * u);
        for (const [dx, dy] of [[-0.34, 0], [-0.1, -0.16], [0.16, -0.04], [0.38, 0.02]] as const) pen.at(at.x + far + dx * at.w * (0.7 + 0.6 * out(u)), ground - 0.12 * at.h + dy * at.h - 14 * k * u).puff([[0, 0, r], [r, r * 0.3, r * 0.7]], DRAW.wash, 2.6 * k);
      });
    }
  }

  /** `n` scraps of iron, wood and paint, thrown up from a place and carried off along the ground. */
  private scraps(t: number, x: number, y: number, ground: number, n: number, paint: string, k: number): void {
    const inks = [DRAW.steel, paint, DRAW.iron, DRAW.wash] as const;
    this.marks.add(t, t + SCRAPS_MS, (pen, now) => {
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

  /** The hook of `crane` takes a carriage off the train at `t`. */
  hooked(crane: FigureId, at: Standing, t: number, paint: string, ground: number, k: number): void {
    const had = this.held.get(crane)?.arts ?? [];
    this.held.set(crane, { arts: [...had, at.art], came: { at: t, from: at } });
    this.scraps(t, at.x, at.y - 0.3 * at.h, ground, 4, paint, k);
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
    const h = this.held.get(who);
    let on = this.loads.get(layer);
    if (h === undefined) {
      if (on !== undefined) on.visible = false;
      return;
    }
    if (on === undefined) this.loads.set(layer, (on = layer.addChild(new Container())));
    on.visible = true;
    const [px, py] = hook[at.pose] ?? hook["idle"]!;
    for (let i = 0; i < Math.max(h.arts.length, on.children.length); i++) {
      const art = h.arts[i];
      const o = art === undefined ? null : this.outlines.of(art);
      const s = (on.children[i] as Sprite | undefined) ?? on.addChild(new Sprite());
      s.visible = o !== null;
      if (o === null) continue;
      const { art: p } = o;
      // Hung by its front end; the one taken before hangs under it.
      s.texture = p.texture;
      s.anchor.set((p.left + (p.right - p.left) * 0.16) / p.texture.width, (p.top + (p.bottom - p.top) * 0.62) / p.texture.height);
      const last = i === h.arts.length - 1 && h.came !== null && moving;
      const u = last ? out(over(t, h.came!.at, ONTO_HOOK_MS)) : 1;
      const big = ((HANGS - 0.06 * i) * at.w) / (p.right - p.left);
      s.scale.set(big * (1 + 0.45 * (1 - u)));
      s.position.set(px * at.w + i * 0.03 * at.w, py * at.h + i * 0.12 * at.h);
      s.rotation = (0.62 + 0.1 * i) * u + (moving ? 0.05 * Math.sin(swing / 420 + i * 2) : 0);
    }
  }

  clear(): void {
    this.held.clear();
    this.stop();
  }

  /** What is on its way is over. */
  stop(): void {
    for (const c of this.copies) this.drop(c);
    this.copies = [];
  }

  private drop(c: Copy): void {
    c.s.removeFromParent();
    this.idle.push(c.s);
  }

  draw(t: number, moving: boolean): void {
    if (!moving) return this.stop();
    if (this.copies.length === 0) return;
    this.copies = this.copies.filter((c) => {
      if (t < c.to) return true;
      this.drop(c);
      return false;
    });
    for (const c of this.copies) {
      c.s.visible = t >= c.from;
      if (c.s.visible) c.lay(c.s, t);
    }
  }
}
