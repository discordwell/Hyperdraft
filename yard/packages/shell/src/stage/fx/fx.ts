// The effects over the page, from beats: a card flying between zones (`card`), a number popping from a figure's plate
// as a blow lands, Block is gained or health comes back (`hit`, `guard`, `heal`), and a status's stamp slamming onto
// the plate and settling (`status`). Nothing here keeps time of its own: each effect is laid on the replay's clock (its
// cue's `at` and `dur`) and drawn at the replay's `progress().t`, so a skip at 4 times speed speeds it up, a frozen
// clock freezes it, and a skip to the end (snaps) clears it. The fold already moved every number when a cue lands;
// these are decoration over it.
//
// Positions come from the page (`locate`), in design pixels, because the effects fly between elements the views placed
// (page.ts: `data-card-uid`/`data-card-zone`, `data-zone`, `data-plate-of`). With no page (Node) nothing is drawn. A
// card flies as a copy of the card the page draws (`capture`): from where it is drawn into the zone it goes to (a
// discard into its pile), or, when it is drawn nowhere where it starts (a card drawn from a pile), from the pile's zone
// to its place, once its place is drawn; the card itself is hidden while it flies (`flying`). At motion off nothing
// flies, and a number is a mark that does not move: the plate's number changes, and the mark says by how much.

import type { Beat, Clock, Delivered, GameEvent, GameShape, MotionLevel, Point, Rect, Replayer } from "../../game.ts";
import { ATTR, attrIs } from "../../page.ts";

/** A pose of a flying card at one moment of the replay. */
export type Key = { readonly t: number; readonly r: Rect };

export type Item =
  /**
   * A card in flight, drawn as `clone` (a copy of the card the page draws). `keys` is null while where it lands is not
   * drawn yet (`wait`: a card drawn from a pile lands in a hand drawn after its cue).
   */
  | { readonly kind: "card"; readonly id: string; readonly uid: number; readonly keys: readonly Key[] | null; readonly clone: Element | null; readonly wait: { readonly at: string; readonly from: Rect; readonly t0: number; readonly dur: number } | null; readonly until: number }
  /**
   * A number over a plate: it rises and fades, or at motion off (`still`) stands where it is until it goes.
   * `blocked`: what Block took of a blow it stopped, n spent. `force` (a hit's, 0 to 1, less over a phone's small
   * plate) draws it bigger.
   */
  | { readonly kind: "pop"; readonly id: string; readonly of: "hit" | "blocked" | "guard" | "heal"; readonly n: number; readonly at: Point; readonly from: number; readonly until: number; readonly still: boolean; readonly force: number }
  | { readonly kind: "stamp"; readonly id: string; readonly glyph: string; readonly at: Rect; readonly from: number; readonly until: number };

/** Finds an element on the page by selector, in design pixels; null without a page or element. */
export type Locate = (selector: string) => Rect | null;

/** A copy of an element on the page to fly in its place, or null: with every page attribute taken off, so no reader counts it. */
export type Capture = (selector: string) => Element | null;

/** Takes every page attribute off an element and all in it, so no reader counts what is only a picture of a thing. */
export function unmark(el: Element): void {
  for (const x of [el, ...el.querySelectorAll("*")]) for (const a of [...x.attributes]) if (a.name.startsWith("data-") || a.name === "role" || a.name === "tabindex" || a.name === "id" || a.name.startsWith("aria-")) x.removeAttribute(a.name);
}

export function domCapture(selector: string): Element | null {
  if (typeof document === "undefined") return null;
  const el = document.querySelector(selector);
  if (el === null) return null;
  const copy = el.cloneNode(true) as Element;
  unmark(copy);
  // Hidden where it stands while it flies (`flying`): the copy is what is seen.
  if (copy instanceof HTMLElement || copy instanceof SVGElement) copy.style.visibility = "visible";
  return copy;
}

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

/**
 * Whether an item is still drawn at replay time `t`: until it ends, or, for a card waiting for its place, until it takes
 * off (X5b check, 2026-12-08: under a long frame a draw's cue ended before the hand drew its card, the waiting flight was
 * dropped, and the card stood in the hand with no flight).
 */
const standing = (it: Item, t: number): boolean => it.until > t || (it.kind === "card" && it.wait !== null);

/** A card by uid in a zone, and a zone. */
const cardIn = (uid: number, zone: string): string => `${attrIs(ATTR.cardUid, String(uid))}${attrIs(ATTR.cardZone, zone)}`;
const zoneOf = (zone: string): string => attrIs(ATTR.zone, zone);

export type EffectsOptions = {
  readonly locate?: Locate;
  readonly capture?: Capture;
  /** How much the stage moves, read as each beat is laid: at off nothing flies and numbers stand still. */
  readonly level?: () => MotionLevel;
  /** Where the pointer let a card go, for the one a drop is playing: its flight sets out from there. */
  readonly letGo?: (uid: number) => Rect | null;
};

/** The effects of one page: what flies and pops now, laid from the beats the replay delivers. */
export class Effects {
  private readonly replay: Pick<Replayer<GameShape>, "subscribe" | "progress">;
  private readonly clock: Clock;
  private readonly locate: Locate;
  private readonly capture: Capture;
  private readonly level: () => MotionLevel;
  private readonly letGo: (uid: number) => Rect | null;
  private items: Item[] = [];
  private replayId = -1;
  private seq = 0;
  private version = 0;
  private looping = false;
  private readonly listeners = new Set<() => void>();
  private readonly off: () => void;

  constructor(replay: Pick<Replayer<GameShape>, "subscribe" | "progress">, clock: Clock, opts: EffectsOptions = {}) {
    this.replay = replay;
    this.clock = clock;
    this.locate = opts.locate ?? domLocate;
    this.capture = opts.capture ?? domCapture;
    this.level = opts.level ?? (() => "light");
    this.letGo = opts.letGo ?? (() => null);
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

  /**
   * What is drawn now: what has not ended on the replay's clock, and nothing between replays. A card still waiting for
   * its place stays until it takes off, however long the page takes to draw that place.
   */
  active(): readonly Item[] {
    const t = this.now();
    return t === null ? [] : this.items.filter((it) => standing(it, t));
  }

  /** Whether the card is in flight now: the page hides the card itself, and its copy is drawn flying. */
  flying(uid: number): boolean {
    return this.active().some((it) => it.kind === "card" && it.uid === uid);
  }

  /**
   * A card waiting for its place to be drawn takes off once it is, from the pile's zone at the card's size there: from
   * now, if its cue has started, so it is first seen in the pile, never halfway.
   */
  private resolve(): void {
    const now = this.now();
    this.items = this.items.map((it) => {
      if (it.kind !== "card" || it.wait === null) return it;
      const to = this.locate(it.wait.at);
      if (to === null) return it;
      const w = it.wait;
      const t0 = Math.max(w.t0, now ?? w.t0);
      return { ...it, keys: [{ t: t0, r: landIn(to, w.from) }, { t: t0 + w.dur, r: to }], clone: this.capture(w.at), wait: null, until: t0 + w.dur };
    });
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
      // A waiting card takes off before anything ends: a place drawn after its cue still sees it fly from the pile.
      this.resolve();
      if (t !== null) this.items = this.items.filter((it) => standing(it, t));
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
        if (this.level() === "off") return;
        const at = cardIn(b.uid, b.from);
        const drawn = this.locate(at);
        if (drawn !== null) {
          // One let go over the page flies from under the pointer, at the size it is drawn at, not from the place it left.
          const held = this.letGo(b.uid);
          const from = held === null ? drawn : { ...drawn, x: held.x + (held.w - drawn.w) / 2, y: held.y + (held.h - drawn.h) / 2 };
          // Drawn where it starts (played or discarded from the hand): into its place where it goes, else its zone.
          const zone = this.locate(zoneOf(b.to));
          const to = this.locate(cardIn(b.uid, b.to)) ?? (zone === null ? null : landIn(from, zone));
          if (to === null) return;
          this.items.push({ kind: "card", id: this.id("card"), uid: b.uid, keys: [{ t: t0, r: from }, { t: t0 + dur, r: to }], clone: this.capture(at), wait: null, until: t0 + dur });
          return;
        }
        // Drawn nowhere where it starts (a card drawn from a pile): from the pile's zone to its place, once that is drawn.
        const pile = this.locate(zoneOf(b.from));
        if (pile === null) return;
        this.items.push({ kind: "card", id: this.id("card"), uid: b.uid, keys: null, clone: null, wait: { at: cardIn(b.uid, b.to), from: pile, t0, dur }, until: t0 + dur });
        return;
      }
      case "hit":
      case "guard":
      case "heal": {
        // A figure with no plate (a train's carriage) has its number over the card drawn for it, in the zone of
        // its own name. Regression (last-train, 2026-12-21): a blow on one said nothing.
        const plate = this.locate(attrIs(ATTR.numbersOf, b.who)) ?? this.locate(attrIs(ATTR.plateOf, b.who)) ?? this.locate(attrIs(ATTR.cardZone, b.who));
        if (plate === null) return;
        const blocked = b.beat === "hit" && b.blocked && b.amount > 0;
        const n = b.beat === "hit" && b.blocked && !blocked ? 0 : b.amount;
        // At off the mark stands for its cue, as long as its number takes to read: the next on the same plate takes
        // its place, never over it (ask T7-off-pace).
        const still = this.level() === "off";
        const from = t0 + (still || b.beat !== "hit" ? 0 : (b.after ?? 0) * (this.replay.progress()?.factor ?? 1));
        this.items.push({ kind: "pop", id: this.id("pop"), of: blocked ? "blocked" : b.beat, n, at: { x: plate.x + plate.w / 2, y: plate.y }, from, until: from + (still ? dur : Math.max(dur, POP_MS)), still, force: b.beat === "hit" ? (b.force ?? 0) * Math.min(1, plate.h / 64) : 0 });
        return;
      }
      case "status": {
        if (b.delta <= 0 || this.level() === "off") return;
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
