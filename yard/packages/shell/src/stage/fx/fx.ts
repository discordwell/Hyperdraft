// The effects over the page, from beats: a card flying between zones (`card`), a number popping from a figure's plate
// as a blow lands, Block is gained or health comes back (`hit`, `guard`, `heal`), and a status's stamp slamming onto
// the plate and settling (`status`). Nothing here keeps time of its own: each effect is laid on the replay's clock (its
// cue's `at` and `dur`) and drawn at the replay's `progress().t`, so a skip at 4 times speed speeds it up, a frozen
// clock freezes it, and a skip to the end (snaps) clears it. The fold already moved every number when a cue lands;
// these are decoration over it.
//
// Positions come from the page (`locate`), in design pixels, because the effects fly between elements the views placed
// (page.ts: `data-card-uid`/`data-card-zone`, `data-zone`, `data-plate-of`). With no page (Node) nothing is drawn.

import type { Beat, Clock, Delivered, GameEvent, GameShape, Point, Rect, Replayer } from "../../game.ts";
import { ATTR, attrIs } from "../../page.ts";

/** A pose of a flying card at one moment of the replay. */
export type Key = { readonly t: number; readonly r: Rect };

export type Item =
  | { readonly kind: "card"; readonly id: string; readonly uid: number; readonly keys: readonly Key[]; readonly until: number }
  | { readonly kind: "pop"; readonly id: string; readonly of: "hit" | "guard" | "heal"; readonly n: number; readonly at: Point; readonly from: number; readonly until: number }
  | { readonly kind: "stamp"; readonly id: string; readonly glyph: string; readonly at: Rect; readonly from: number; readonly until: number };

/** Finds an element on the page by selector, in design pixels; null without a page or element. */
export type Locate = (selector: string) => Rect | null;

export function domLocate(selector: string): Rect | null {
  if (typeof document === "undefined") return null;
  const app = document.querySelector<HTMLElement>(attrIs(ATTR.region, "app"));
  const el = document.querySelector<HTMLElement>(selector);
  if (app === null || el === null) return null;
  const a = app.getBoundingClientRect();
  const scale = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  const r = el.getBoundingClientRect();
  return { x: (r.left - a.left) / scale, y: (r.top - a.top) / scale, w: r.width / scale, h: r.height / scale };
}

/** easeOutCubic: fast start, gentle landing. */
export function ease(f: number): number {
  const c = Math.min(1, Math.max(0, f));
  return 1 - (1 - c) ** 3;
}

export function lerpRect(a: Rect, b: Rect, f: number): Rect {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w: a.w + (b.w - a.w) * f, h: a.h + (b.h - a.h) * f };
}

/** The pose of a keyed item at replay time `t`. */
export function poseAt(keys: readonly Key[], t: number): Rect {
  const first = keys[0]!;
  if (t <= first.t) return first.r;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t <= b.t) {
      const a = keys[i - 1]!;
      return lerpRect(a.r, b.r, b.t === a.t ? 1 : ease((t - a.t) / (b.t - a.t)));
    }
  }
  return keys[keys.length - 1]!.r;
}

/** A pop or a stamp stays at least this long (ms of the replay's clock), whatever its cue's length. */
export const POP_MS = 420;
/** A stamp slams on over its first 30%, holds, and drops to the plate over its last 25%. */
export const STAMP_MS = 460;

/** Where a card lands in a zone: its centre, scaled down to fit the zone if the zone is smaller. */
function landIn(card: Rect, zone: Rect): Rect {
  const k = Math.min(1, zone.w / Math.max(1, card.w), zone.h / Math.max(1, card.h));
  const w = card.w * k;
  const h = card.h * k;
  return { x: zone.x + zone.w / 2 - w / 2, y: zone.y + zone.h / 2 - h / 2, w, h };
}

/** The effects of one page: what flies and pops now, laid from the beats the replay delivers. */
export class Effects {
  private readonly replay: Pick<Replayer<GameShape>, "subscribe" | "progress">;
  private readonly clock: Clock;
  private readonly locate: Locate;
  private items: Item[] = [];
  private replayId = -1;
  private seq = 0;
  private version = 0;
  private looping = false;
  private readonly listeners = new Set<() => void>();
  private readonly off: () => void;

  constructor(replay: Pick<Replayer<GameShape>, "subscribe" | "progress">, clock: Clock, locate: Locate = domLocate) {
    this.replay = replay;
    this.clock = clock;
    this.locate = locate;
    this.off = replay.subscribe((d) => this.onCue(d));
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getVersion = (): number => this.version;

  /** The replay's clock now, or null with none playing. */
  now(): number | null {
    const p = this.replay.progress();
    return p === null || p.replay !== this.replayId ? null : p.t;
  }

  /** What is drawn now: what has not ended on the replay's clock, and nothing between replays. */
  active(): readonly Item[] {
    const t = this.now();
    return t === null ? [] : this.items.filter((it) => it.until > t);
  }

  dispose(): void {
    this.off();
    this.listeners.clear();
  }

  private bump(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  /** Runs on the clock while anything is drawn, and stops once the replay has ended or nothing is left. */
  private loop(): void {
    if (this.looping) return;
    this.looping = true;
    this.clock.loop(() => {
      const t = this.now();
      if (t !== null) this.items = this.items.filter((it) => it.until > t);
      this.bump();
      if (t === null || this.items.length === 0) {
        this.items = t === null ? [] : this.items;
        this.looping = false;
        return false;
      }
      return true;
    });
  }

  private onCue(d: Delivered<GameEvent>): void {
    if (d.replay !== this.replayId) {
      this.replayId = d.replay;
      this.items = [];
    }
    if (d.snap) {
      if (this.items.length > 0) {
        this.items = [];
        this.bump();
      }
      return;
    }
    const before = this.items.length;
    for (const b of d.beats) this.lay(b, d.at, Math.max(1, d.dur));
    if (this.items.length !== before) {
      this.loop();
      this.bump();
    }
  }

  private id(prefix: string): string {
    return `${prefix}${++this.seq}`;
  }

  private lay(b: Beat, t0: number, dur: number): void {
    switch (b.beat) {
      case "card": {
        const from = this.locate(`${attrIs(ATTR.cardUid, String(b.uid))}${attrIs(ATTR.cardZone, b.from)}`) ?? this.locate(attrIs(ATTR.cardUid, String(b.uid)));
        const zone = this.locate(attrIs(ATTR.zone, b.to));
        if (from === null || zone === null) return;
        this.items.push({ kind: "card", id: this.id("card"), uid: b.uid, keys: [{ t: t0, r: from }, { t: t0 + dur, r: landIn(from, zone) }], until: t0 + dur });
        return;
      }
      case "hit":
      case "guard":
      case "heal": {
        const plate = this.locate(attrIs(ATTR.plateOf, b.who));
        if (plate === null) return;
        const n = b.beat === "hit" ? (b.blocked ? 0 : b.amount) : b.amount;
        this.items.push({ kind: "pop", id: this.id("pop"), of: b.beat, n, at: { x: plate.x + plate.w / 2, y: plate.y }, from: t0, until: t0 + Math.max(dur, POP_MS) });
        return;
      }
      case "status": {
        if (b.delta <= 0) return;
        const plate = this.locate(attrIs(ATTR.plateOf, b.who));
        if (plate === null) return;
        this.items.push({ kind: "stamp", id: this.id("stamp"), glyph: b.glyph, at: plate, from: t0, until: t0 + Math.max(dur, STAMP_MS) });
        return;
      }
      default:
        return;
    }
  }
}
