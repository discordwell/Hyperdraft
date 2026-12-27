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
//
// A card played goes to where it acts, with no beat of the game's (`Delivered.plays`): it left the hand between one frame
// and the next and was seen nowhere (filmed in four games, 2026-12-23).

import type { Beat, CardPlayed, Clock, Delivered, FigureId, GameEvent, GameShape, MotionLevel, Point, Rect, Replayer, Size } from "../../game.ts";
import { ATTR, attrIs } from "../../page.ts";
import { setWhole, wholeOf } from "../../ui/card/faces.ts";
import type { HandMoves } from "../../ui/hand/way.ts";
import { turnedBack } from "../../ui/hand/way.ts";
import { CROSSES, HOME_MS } from "../timing.ts";
import type { NumberLook, NumberOf, NumberSaid, StampLook } from "./numbers.ts";

/** A pose of a flying card at one moment of the replay. */
export type Key = { readonly t: number; readonly r: Rect };

export type Item =
  /**
   * A card in flight, drawn as `clone` (a copy of the card the page draws, `size` large as it was seen there). `keys` is
   * null while where it lands is not drawn yet (`wait`: a card drawn from a pile lands in a hand drawn after its cue).
   * `goes`: when it sets out; till then it stands. `lands`: the card's own place it flies to, which moves as the page lays
   * out more beside it. `played`: it is flown for its play, with no beat of its own. `fades`: it goes out from then on, where
   * no pile takes it. `turns`: it sets out face down, and how many ms after `goes` it is turned up over (`turnedUp`). `free`: no replay's, or its replay was cut
   * short by the next one: its times are the page's clock's.
   */
  | { readonly kind: "card"; readonly id: string; readonly uid: number; readonly keys: readonly Key[] | null; readonly clone: Element | null; readonly size: Size; readonly goes: number; readonly lands: string | null; readonly wait: { readonly at: string; readonly from: Rect; readonly t0: number; readonly dur: number } | null; readonly until: number; readonly played?: true; readonly fades?: number; readonly turns?: number; readonly free?: true }
  /**
   * A number over a plate: it rises and fades, or at motion off (`still`) stands where it is until it goes.
   * `blocked`: what Block took of a blow it stopped, n spent. `force` (a hit's, 0 to 1, less over a phone's small
   * plate) draws it bigger. `room`: it stands on the figure itself (`ATTR.blowsOn`), its middle at `at`, or, `over`
   * its head, its foot, in so much width: it is hit in, stands, and then rises and goes. `own`: where a game that
   * draws its own numbers has it (numbers.ts), `pace` ms of the clock to one at Normal; it stands its time out, `free`
   * once its replay is over, while the page is still `page`.
   */
  | { readonly kind: "pop"; readonly id: string; readonly of: NumberOf; readonly who: FigureId; readonly n: number; readonly at: Point; readonly room: number | null; readonly over?: true; readonly from: number; readonly until: number; readonly still: boolean; readonly force: number; readonly own?: { readonly r: Rect; readonly pace: number; readonly page: string | null }; readonly free?: true }
  /** A status's mark. `comes`: where it crosses over from, there `lands` after `from`. `own`: a game draws it (numbers.ts `StampLook`), `pace` ms of the clock to one at Normal. */
  | { readonly kind: "stamp"; readonly id: string; readonly glyph: string; readonly at: Rect; readonly comes: Point | null; readonly lands: number; readonly from: number; readonly until: number; readonly own?: { readonly who: FigureId; readonly delta: number; readonly pace: number } }
  /** One piece of what crosses over from one figure to `who`, and is gone there: `to` is on that one in its place, and it goes to where it is drawn (stage/director.ts `strays`). */
  | { readonly kind: "piece"; readonly id: string; readonly who: FigureId; readonly glyph: string; readonly at: Point; readonly to: Point; readonly from: number; readonly until: number };

type CardBeat = Extract<Beat, { readonly beat: "card" }>;

/** Finds an element on the page by selector, in design pixels; null without a page or element. */
export type Locate = (selector: string) => Rect | null;

/**
 * A copy of a card on the page to fly in its place, or null: to be drawn in a box as large as the card is seen, with the
 * page's marks taken off, so no reader counts it.
 */
export type Capture = (selector: string) => Element | null;

/** What the page and its readers find a thing by: the contract's marks, and those of the shell's own that say what a thing does or is of. */
const FOUND_BY = new Set<string>([...Object.values(ATTR), "data-selected", "data-flies", "data-thing", "data-term", "data-setting", "data-offer", "data-opens", "data-raised", "id", "role", "tabindex"]);
const FOUND_UNDER = ["aria-", "data-tip", "data-hand", "data-peek", "data-drag"] as const;

/** Takes off an element and all in it what a reader or the page finds it by, for a picture of a thing. What a sheet draws it by stays: its kind, a mark's colour. */
export function unmark(el: Element): void {
  for (const x of [el, ...el.querySelectorAll("*")]) for (const a of [...x.attributes]) if (FOUND_BY.has(a.name) || FOUND_UNDER.some((p) => a.name.startsWith(p))) x.removeAttribute(a.name);
}

/** What flies with a card: the element round it that a page marks `data-flies`, for a card whose face is drawn beside it. */
const FLIES = "[data-flies]";

export function domCapture(selector: string): Element | null {
  if (typeof document === "undefined") return null;
  const card = document.querySelector<HTMLElement>(selector);
  const at = domLocate(selector);
  if (card === null || at === null) return null;
  const el = card.closest<HTMLElement>(FLIES) ?? card;
  const seen = placeIn(el) ?? at;
  const copy = el.cloneNode(true) as HTMLElement;
  // Hidden where they stand while the card flies (`flying`): the card, and what its page draws beside it. Here they are seen.
  for (const x of el === card ? [copy] : [copy, ...copy.children, copy.querySelector(selector)]) if (x instanceof HTMLElement && (x === copy || x.style.visibility === "hidden")) x.style.visibility = "visible";
  // A place stands empty while its card is dragged.
  if (copy.style.opacity === "0") copy.style.opacity = "";
  unmark(copy);
  // Laid out as it was, however its place scales it, and drawn at the size it was seen at.
  const [w, h] = [el.offsetWidth || seen.w, el.offsetHeight || seen.h];
  Object.assign(copy.style, { position: "absolute", inset: "auto", left: "0", top: "0", width: `${w}px`, height: `${h}px`, margin: "0", boxSizing: "border-box", transform: "none", translate: "none", scale: "none", rotate: "none", transition: "none" });
  const box = document.createElement("div");
  Object.assign(box.style, { position: "absolute", left: `${seen.x - at.x}px`, top: `${seen.y - at.y}px`, width: `${w}px`, height: `${h}px`, transform: `scale(${seen.w / w}, ${seen.h / h})`, transformOrigin: "0 0" });
  box.append(copy);
  // One the row showed a strip of flies whole. Regression (the owner's trailer, 2026-12-26): thrown out of a hand of eight, its picture and its name lay in the left third of a white card.
  const whole = el === card ? wholeOf(card) : null;
  if (whole !== null) setWhole(box, whole);
  return box;
}

/** Where an element is seen on the page, in design pixels. */
export function placeIn(el: Element): Rect | null {
  const app = document.querySelector<HTMLElement>(attrIs(ATTR.region, "app"));
  if (app === null) return null;
  const a = app.getBoundingClientRect();
  const scale = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  const r = el.getBoundingClientRect();
  return { x: (r.left - a.left) / scale, y: (r.top - a.top) / scale, w: r.width / scale, h: r.height / scale };
}

export function domLocate(selector: string): Rect | null {
  if (typeof document === "undefined") return null;
  const el = document.querySelector(selector);
  return el === null ? null : placeIn(el);
}

/** The cards the page draws in a zone, each once. */
export function domDrawn(zone: string): readonly number[] {
  if (typeof document === "undefined") return [];
  return [...new Set([...document.querySelectorAll(`${attrIs(ATTR.cardZone, zone)}[${ATTR.cardUid}]`)].map((el) => Number(el.getAttribute(ATTR.cardUid))))];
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
/** A blow's number on the figure it hit, ms at Normal: it is hit in over `lands`, stands from the blow for `stands`, one that `ends` whoever took it as long as that blow holds them (game.ts Beat "hit"), and goes over `goes`. It stands on the middle of it, and that last one over its head, so that the blow is seen. */
export const ON_BODY = { lands: 90, stands: 350, goes: 140 } as const;
/** A stamp slams on over its first 30%, holds, and drops to the plate over its last 25%. */
export const STAMP_MS = 460;

/** Cards that leave one place no further apart than this go as one: each stands where it was seen till its own time (ms at Normal). */
const BREATH_MS = 150;
/** A card whose place moves while it flies has at least this long left to get there (ms at Normal). */
const TURNS_MS = 90;
/** How much of its way a card drawn from a pile is turned up over. It is edge on half way through that. */
export const TURNS_BY = 0.7;

/**
 * How far a card that sets out face down is turned up at `t`: 0 its back, 1 its face. By when it set out, whatever its way
 * has become since. Regression (a game's first ten minutes as film, 2026-12-24): one nearly home lay on its back again as
 * the next card made the row close up, for its way begins anew there (`resolve`).
 */
export function turnedUp(it: { readonly goes: number; readonly turns: number }, t: number): number {
  return Math.min(1, Math.max(0, (t - it.goes) / Math.max(1, it.turns)));
}

/** How large a played card is where it acts, beside its size in the hand, and the least it is wide there. */
const ACTS_AT = { scale: 0.4, least: 40 } as const;

/** A card's size there. */
function slip(card: Rect): Size {
  const k = Math.min(1, Math.max(ACTS_AT.scale, ACTS_AT.least / Math.max(1, card.w)));
  return { w: card.w * k, h: card.h * k };
}

/** Where a card stands on whom it acts: under the middle of them. */
function actsAt(card: Rect, on: readonly Rect[]): Rect {
  const { w, h } = slip(card);
  const mean = (of: (r: Rect) => number): number => on.reduce((sum, r) => sum + of(r), 0) / on.length;
  return { x: mean((r) => r.x + r.w / 2) - w / 2, y: mean((r) => r.y + r.h * 0.6) - h / 2, w, h };
}

/** Where a card strikes the one it is aimed at, as shares of his width in from the side the blow comes from and of his height; and, before that, how far back and up it is held, in its own sizes, and how much larger. */
const STRIKES = { in: 0.18, down: 0.44, back: 0.9, up: 0.35, larger: 1.2 } as const;
/** How long it takes from there to him, ms at Normal. */
const STRIKES_MS = 70;

/** All of them. */
function around(on: readonly Rect[]): Rect {
  const [x, y] = [Math.min(...on.map((r) => r.x)), Math.min(...on.map((r) => r.y))];
  return { x, y, w: Math.max(...on.map((r) => r.x + r.w)) - x, h: Math.max(...on.map((r) => r.y + r.h)) - y };
}

/** A card aimed at one figure strikes with the blow it is: held before him while whoever plays it winds up, and on him as the blow lands, or `short` of him, beside him. */
function strikesAt(card: Rect, him: Rect, from: Rect | null, short: boolean): { readonly held: Rect; readonly on: Rect } {
  const { w, h } = slip(card);
  const side = from === null || from.x + from.w / 2 <= him.x + him.w / 2 ? 1 : -1;
  const at = { x: him.x + him.w / 2 - side * (short ? (him.w + w) / 2 : him.w * (0.5 - STRIKES.in)), y: him.y + him.h * STRIKES.down };
  const back = { x: at.x - side * w * STRIKES.back, y: at.y - h * STRIKES.up };
  const put = (c: Point, k: number): Rect => ({ x: c.x - (w * k) / 2, y: c.y - (h * k) / 2, w: w * k, h: h * k });
  return { held: put(back, STRIKES.larger), on: put(at, 1) };
}

/** How far a card is raised out of its place in the hand to wait there for its blow, in its own heights. */
const RAISED = 0.3;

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

/** Whether one number is drawn over another: the middle of either is on the other, for a game may draw one smaller than its place. */
const covers = (a: Rect, b: Rect): boolean => Math.abs(a.x + a.w / 2 - b.x - b.w / 2) < Math.max(a.w, b.w) / 2 && Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < Math.max(a.h, b.h) / 2;

export type EffectsOptions = {
  readonly locate?: Locate;
  readonly capture?: Capture;
  readonly drawn?: (zone: string) => readonly number[];
  /** How much the stage moves, read as each beat is laid: at off nothing flies and numbers stand still. */
  readonly level?: () => MotionLevel;
  /** Where the pointer let a card go, for the one a drop is playing: its flight sets out from there. */
  readonly letGo?: (uid: number) => Rect | null;
  /** Where a figure stands on the page. Absent, or null for one no stage stands: over its plate. */
  readonly stands?: (who: FigureId) => Rect | null;
  /** How long a card played flies to where it acts, ms at Normal (ui/hand/way.ts `HandMoves.plays`). Absent: none flies. */
  readonly plays?: () => number;
  /** Where it waits for a blow that comes later than that (`HandMoves.waits`). Absent: there. */
  readonly waits?: HandMoves["waits"];
  /** Where one that strikes is as its blow lands (`HandMoves.strikes`). Absent: on whom it strikes. */
  readonly strikes?: HandMoves["strikes"];
  /** A game's own numbers (`GameClient.numbers`), and the page drawn now, which one that outlives its replay stands on. */
  readonly numbers?: Pick<NumberLook, "stands" | "place" | "then">;
  readonly page?: () => string | null;
  /** A game's own picture of a status gained (`GameClient.stamps`). */
  readonly stamps?: Pick<StampLook, "stands">;
};

/** The effects of one page: what flies and pops now, laid from the beats the replay delivers. */
export class Effects {
  private readonly replay: Pick<Replayer<GameShape>, "subscribe" | "progress"> & Partial<Pick<Replayer<GameShape>, "coming">>;
  private readonly clock: Clock;
  private readonly locate: Locate;
  private readonly capture: Capture;
  private readonly drawn: (zone: string) => readonly number[];
  private readonly level: () => MotionLevel;
  private readonly letGo: (uid: number) => Rect | null;
  private readonly stands: (who: FigureId) => Rect | null;
  private readonly waits: HandMoves["waits"];
  private readonly short: boolean;
  private readonly numbers: EffectsOptions["numbers"];
  private readonly page: () => string | null;
  private readonly stamps: EffectsOptions["stamps"];
  private items: Item[] = [];
  /** The replay's clock and the page's as they were last read together: a number goes on from there by the page's. */
  private read: { readonly t: number; readonly clock: number } | null = null;
  private replayId = -1;
  private seq = 0;
  private version = 0;
  private looping = false;
  private readonly listeners = new Set<() => void>();
  private readonly off: () => void;

  constructor(replay: Pick<Replayer<GameShape>, "subscribe" | "progress"> & Partial<Pick<Replayer<GameShape>, "coming" | "setPlays">>, clock: Clock, opts: EffectsOptions = {}) {
    this.replay = replay;
    this.clock = clock;
    this.locate = opts.locate ?? domLocate;
    this.capture = opts.capture ?? domCapture;
    this.drawn = opts.drawn ?? domDrawn;
    this.level = opts.level ?? (() => "light");
    this.letGo = opts.letGo ?? (() => null);
    this.stands = (who) => opts.stands?.(who) ?? this.locate(attrIs(ATTR.plateOf, who));
    this.waits = opts.waits ?? "there";
    this.short = opts.strikes === "short";
    this.numbers = opts.numbers;
    this.page = opts.page ?? (() => null);
    this.stamps = opts.stamps;
    this.off = replay.subscribe((d) => this.onCue(d));
    const { plays } = opts;
    // Only a card seen in the hand flies out of it.
    if (plays !== undefined) replay.setPlays?.((uid) => (this.level() === "off" || this.locate(cardIn(uid, "hand")) === null ? 0 : plays()));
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

  /** What a ms at Normal lasts on that clock. */
  factor(): number {
    return this.replay.progress()?.factor ?? 1;
  }

  /**
   * What is drawn now: what has not ended on the replay's clock, and nothing between replays. A card still waiting for
   * its place stays until it takes off, however long the page takes to draw that place.
   */
  active(): readonly Item[] {
    return this.items.filter((it) => {
      const t = this.timeOf(it);
      return t !== null && standing(it, t) && !(it.kind === "pop" && it.free === true && it.own?.page !== this.page());
    });
  }

  /** The time an item's own times are told by, now; null once its replay is over. */
  timeOf(it: Item): number | null {
    return "free" in it && it.free === true ? this.clock.now() : this.now();
  }

  /** Whether the card is in flight now: the page hides the card itself, and its copy is drawn flying. */
  flying(uid: number): boolean {
    return this.active().some((it) => it.kind === "card" && it.uid === uid && (it.free !== true || it.lands !== null));
  }

  /**
   * The next step cuts this replay short: a card on its way to a pile goes on there by the page's clock. A player who played
   * the next card at once saw the last one gone half way.
   */
  flyOn(): void {
    const now = this.clock.now();
    const t = this.now();
    if (t === null) return;
    this.standOn({ t, clock: now });
    if (this.level() === "off") return;
    this.items = this.items.map((it) => {
      if (it.kind !== "card" || it.free === true || it.keys === null || it.lands !== null || it.goes > t) return it;
      const at = (x: number): number => now + x - t;
      return { ...it, free: true, keys: it.keys.map((k) => ({ t: at(k.t), r: k.r })), goes: at(it.goes), until: at(it.until), ...(it.fades === undefined ? {} : { fades: at(it.fades) }) };
    });
  }

  /** The page is about to change to one its hand has no part in: the cards drawn there drop out of the picture, in `ms` of the page's clock. */
  handDrops(ms: number): void {
    if (this.level() === "off") return;
    const goes = this.clock.now();
    for (const uid of this.drawn("hand")) {
      const here = cardIn(uid, "hand");
      const r = this.locate(here);
      if (r === null) continue;
      this.items.push({ kind: "card", id: this.id("card"), uid, keys: [{ t: goes, r }, { t: goes + ms, r: { ...r, y: r.y + r.h * 1.5 } }], clone: this.capture(here), size: r, goes, lands: null, wait: null, until: goes + ms, free: true, fades: goes });
    }
    this.loop();
    this.bump();
  }

  /**
   * The page goes back to where a turn began (`draw` puts it there): the cards of the hand it leaves go into the pile they
   * were drawn from, and those the turn began with come out of the one they had gone to, within `ms` of the page's clock.
   * A card in both hands stays in the hand.
   */
  handTurns(draw: () => void, ms: number): void {
    if (this.level() === "off" || ms <= 0) return draw();
    const seen = (): ReadonlyMap<number, { readonly r: Rect; readonly clone: Element | null }> =>
      new Map(this.drawn("hand").flatMap((uid) => {
        const r = this.locate(cardIn(uid, "hand"));
        return r === null ? [] : [[uid, { r, clone: this.capture(cardIn(uid, "hand")) }] as const];
      }));
    const had = seen();
    const drawPile = this.locate(zoneOf("draw"));
    draw();
    const has = seen();
    const discard = this.locate(zoneOf("discard"));
    const leave = [...had].filter(([uid]) => !has.has(uid));
    const come = [...has].filter(([uid]) => !had.has(uid));
    const at = turnedBack(ms, leave.length, come.length);
    const now = this.clock.now();
    // With no pile on the page a card goes down out of the hand, and comes up into it.
    const pileAt = (r: Rect, pile: Rect | null): Rect => (pile === null ? { ...r, y: r.y + r.h } : landIn(r, pile));
    const card = (uid: number, clone: Element | null, size: Rect, keys: readonly Key[], goes: number, lands: string | null): Item => ({ kind: "card", id: this.id("card"), uid, keys, clone, size, goes, lands, wait: null, until: goes + at.flies, free: true, ...(lands === null && drawPile === null ? { fades: goes } : {}) });
    this.items.push(
      ...leave.map(([uid, { r, clone }], i) => {
        const goes = now + at.leave[i]!;
        return card(uid, clone, r, [{ t: now, r }, { t: goes, r }, { t: goes + at.flies, r: pileAt(r, drawPile) }], goes, null);
      }),
      ...come.map(([uid, { r, clone }], i) => {
        const goes = now + at.come[i]!;
        return card(uid, clone, r, [{ t: goes, r: pileAt(r, discard) }, { t: goes + at.flies, r }], goes, cardIn(uid, "hand"));
      }),
    );
    this.loop();
    this.bump();
  }

  /** Nothing is in the air any more: a page that is put still (`Store.settleNow`). */
  clear(): void {
    if (this.items.length === 0) return;
    this.items = [];
    this.bump();
  }

  /** The game's own numbers go on by the page's clock, from where both stood at `read`: no replay's end cuts one short. */
  private standOn(read: { readonly t: number; readonly clock: number } | null): void {
    if (read === null) return;
    const d = read.clock - read.t;
    this.items = this.items.map((it) => (it.kind === "pop" && it.own !== undefined && it.free !== true ? { ...it, free: true, from: it.from + d, until: it.until + d } : it));
  }

  /** Those of the items no replay's end takes away. */
  private freed(): Item[] {
    return this.items.filter((it) => "free" in it && it.free === true);
  }

  /**
   * A card waiting for its place to be drawn takes off once it is, from the pile's zone at the card's size there: from
   * now, if its cue has started, so it is first seen in the pile, never halfway. One on its way to a place that has moved
   * since (the next card drawn makes the row close up) turns to where it is now, from where it is seen.
   */
  private resolve(): void {
    const factor = this.replay.progress()?.factor ?? 1;
    this.items = this.items.map((it) => {
      if (it.kind !== "card") return it;
      const now = this.timeOf(it);
      if (it.wait !== null) {
        const w = it.wait;
        const to = this.locate(w.at);
        if (to === null) return it;
        const t0 = Math.max(w.t0, now ?? w.t0);
        return { ...it, keys: [{ t: t0, r: landIn(to, w.from) }, { t: t0 + w.dur, r: to }], clone: this.capture(w.at), size: to, goes: t0, lands: w.at, wait: null, until: t0 + w.dur };
      }
      const to = it.lands === null || it.keys === null || now === null ? null : this.locate(it.lands);
      const end = it.keys?.at(-1);
      if (to === null || end === undefined || now === null || Math.max(Math.abs(to.x - end.r.x), Math.abs(to.y - end.r.y), Math.abs(to.w - end.r.w), Math.abs(to.h - end.r.h)) < 1) return it;
      // Not on its way there yet, it sets out for there.
      if (now < it.keys!.at(-2)!.t) return { ...it, keys: [...it.keys!.slice(0, -1), { t: end.t, r: to }] };
      const until = Math.max(end.t, now + TURNS_MS * factor);
      // Laid out in another shape, it is that shape that lands.
      const drawn = Math.abs(to.w / it.size.w - to.h / it.size.h) < 0.02 ? {} : { clone: this.capture(it.lands!) ?? it.clone, size: to };
      return { ...it, ...drawn, keys: [{ t: now, r: poseAt(it.keys!, now) }, { t: until, r: to }], until };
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
      // A waiting card takes off before anything ends: a place drawn after its cue still sees it fly from the pile.
      this.resolve();
      const t = this.now();
      if (t === null) this.standOn(this.read);
      this.read = t === null ? null : { t, clock: this.clock.now() };
      this.items = [...this.active()];
      this.bump();
      return (this.looping = this.items.length > 0);
    });
  }

  private onCue(d: Delivered<GameEvent>): void {
    if (d.replay !== this.replayId) {
      this.standOn(this.read);
      this.read = null;
      this.replayId = d.replay;
      // A hand on its way back is there as the next step begins.
      this.items = this.freed().filter((it) => it.kind !== "card" || it.lands === null);
    }
    if (d.snap) {
      if (this.items.length > 0) {
        this.items = this.freed();
        this.bump();
      }
      return;
    }
    const before = this.items.length;
    if (d.plays !== undefined) this.played(d.plays, d.at);
    for (const b of d.beats) this.lay(b, d.at, Math.max(1, d.dur));
    const t = this.now();
    if (t !== null) this.read = { t, clock: this.clock.now() };
    if (this.items.length !== before) {
      this.loop();
      this.bump();
    }
  }

  private id(prefix: string): string {
    return `${prefix}${++this.seq}`;
  }

  /** A played card, from where it is seen: to whom it acts on, there until it does, and on to its pile or back to the hand. */
  private played(p: CardPlayed, t0: number): void {
    const here = cardIn(p.uid, "hand");
    const place = this.locate(here);
    if (place === null) return;
    // Shown large over the row, it is that one that goes.
    const large = `[data-peek][data-peek-of="${p.uid}"]`;
    const shown = this.locate(large);
    const held = this.letGo(p.uid);
    const size = shown ?? place;
    const k = held === null ? 1 : Math.abs((held.w * size.h) / (held.h * size.w) - 1) < 0.1 ? held.w / size.w : 1;
    const from = held === null ? size : { x: held.x + (held.w - size.w * k) / 2, y: held.y + (held.h - size.h * k) / 2, w: size.w * k, h: size.h * k };
    const on = p.on.map((who) => this.stands(who)).filter((r) => r !== null);
    const by = p.by === null ? null : this.stands(p.by);
    // Whoever strikes and is not told of stands toward the middle of the page.
    const strikes = p.acts?.blow === true && (on.length === 1 || (this.short && on.length > 1)) ? strikesAt(place, around(on), by ?? this.locate(attrIs(ATTR.region, "app")), this.short) : null;
    const there = strikes?.on ?? (on.length > 0 ? actsAt(place, on) : by !== null ? actsAt(place, [by]) : null);
    const back = p.to === "hand";
    if (back && there === null) return;
    const pile = p.to === null || back ? null : this.locate(zoneOf(p.to));
    const factor = this.replay.progress()?.factor ?? 1;
    const homes = HOME_MS * factor;
    const goes = there === null ? t0 : t0 + (strikes !== null && this.short && !back ? p.acts!.at : p.leaves);
    const at = there ?? from;
    const until = goes + homes;
    // With no pile to lie in it goes into whom it acts on. The hand has it back where it draws it by then (`resolve`).
    const last = back ? place : pile === null ? { x: at.x + at.w / 4, y: at.y + at.h / 4, w: at.w / 2, h: at.h / 2 } : landIn(at, pile);
    // With time for it, it waits for the blow: in the hand, or held before him.
    const blow = p.acts?.at ?? 0, late = blow - p.there >= 2 * STRIKES_MS * factor, sets = blow - p.there;
    const raised = shown ?? { ...place, y: place.y - place.h * RAISED };
    const comes =
      there === null ? []
      : late && this.waits === "hand" ? [{ t: t0 + Math.min(p.there, sets), r: raised }, { t: t0 + sets, r: raised }, { t: t0 + blow, r: there }]
      : late && strikes !== null ? [{ t: t0 + p.there, r: strikes.held }, { t: t0 + blow - STRIKES_MS * factor, r: strikes.held }, { t: t0 + blow, r: strikes.on }]
      : [{ t: t0 + p.there, r: there }];
    const keys = [{ t: t0, r: from }, ...comes, ...(there === null ? [] : [{ t: goes, r: there }]), { t: until, r: last }];
    this.items.push({ kind: "card", id: this.id("card"), uid: p.uid, keys, clone: this.capture(shown === null ? here : large), size, goes: t0, lands: back ? here : null, wait: null, until, played: true, ...(pile === null && !back ? { fades: goes } : {}) });
  }

  /**
   * Lays the flight of a card drawn where it starts: into its place where it goes, else its zone. Until it goes, at `at`,
   * its copy stands where it was seen from `t0` on. False: it is drawn nowhere there.
   */
  private flight(b: CardBeat, t0: number, at: number, dur: number): boolean {
    // Laid when the first of its hand went.
    if (this.items.some((it) => it.kind === "card" && it.uid === b.uid && it.goes === at)) return true;
    const here = cardIn(b.uid, b.from);
    const drawn = this.locate(here);
    if (drawn === null) return false;
    // One let go over the page flies from under the pointer, at the size it is drawn at, not from the place it left.
    const held = this.letGo(b.uid);
    const from = held === null ? drawn : { ...drawn, x: held.x + (held.w - drawn.w) / 2, y: held.y + (held.h - drawn.h) / 2 };
    const place = cardIn(b.uid, b.to);
    const own = this.locate(place);
    const zone = this.locate(zoneOf(b.to));
    // A place of another shape (a line's chip) takes it in; one of its own has it whole.
    const alike = own !== null && Math.abs((own.w * drawn.h) / Math.max(1, own.h * drawn.w) - 1) < 0.1;
    const into = own ?? zone;
    const to = alike ? own : into === null ? null : landIn(from, into);
    if (to === null) return true;
    const stands = at > t0 ? [{ t: t0, r: from }] : [];
    this.items.push({ kind: "card", id: this.id("card"), uid: b.uid, keys: [...stands, { t: at, r: from }, { t: at + dur, r: to }], clone: this.capture(here), size: drawn, goes: at, lands: alike ? place : null, wait: null, until: at + dur });
    return true;
  }

  /**
   * The cards that leave a place after the one that leaves it now, each within a breath of the one before. A hand put away
   * card by card was laid out anew for each, so the cards still to go grew and slid as they went (filmed 2026-12-23).
   */
  private after(from: string, t0: number): readonly { readonly b: CardBeat; readonly at: number; readonly dur: number }[] {
    const out: { b: CardBeat; at: number; dur: number }[] = [];
    let last = t0;
    for (const c of this.replay.coming?.() ?? []) {
      if (c.at - last > BREATH_MS * (this.replay.progress()?.factor ?? 1)) break;
      for (const b of c.beats) if (b.beat === "card" && b.from === from) out.push({ b, at: (last = c.at), dur: Math.max(1, c.dur) });
    }
    return out;
  }

  /** A number of the game's own, where the game has it among those that stand still. */
  private own(look: Pick<NumberLook, "stands" | "place">, said: NumberSaid, from: number, dur: number, still: boolean, pace: number): void {
    const r = look.place(said, this.active().flatMap((it) => (it.kind === "pop" && it.own !== undefined ? [{ ...it.own.r, who: it.who, of: it.of }] : [])));
    if (r === null) return;
    // One that outlives its replay is told by the page's clock.
    const late = this.clock.now() - (this.now() ?? this.clock.now());
    this.items = this.items.map((it) => (it.kind === "pop" && it.own !== undefined && it.who === said.who && it.of === said.of && covers(r, it.own.r) ? { ...it, until: Math.min(it.until, it.free === true ? from + late : from) } : it));
    this.items.push({ kind: "pop", id: this.id("pop"), of: said.of, who: said.who, n: said.n, at: said.at, room: null, from, until: from + Math.max(dur, look.stands * pace), still, force: 0, own: { r, pace, page: this.page() } });
  }

  /** The middle of a figure, where a blow's number stands on it, else its plate's top; null for one not on the page. */
  private bodyOf(who: FigureId): Point | null {
    const on = this.locate(attrIs(ATTR.blowsOn, who)), r = on ?? this.locate(attrIs(ATTR.numbersOf, who)) ?? this.locate(attrIs(ATTR.plateOf, who));
    return r === null ? null : { x: r.x + r.w / 2, y: on === null ? r.y : r.y + r.h / 2 };
  }

  private lay(b: Beat, t0: number, dur: number): void {
    switch (b.beat) {
      case "card": {
        if (this.level() === "off") return;
        if (this.items.some((it) => it.kind === "card" && it.uid === b.uid && it.played === true && it.free !== true)) return;
        if (this.flight(b, t0, t0, dur)) {
          for (const next of this.after(b.from, t0)) this.flight(next.b, t0, next.at, next.dur);
          return;
        }
        // Drawn nowhere where it starts (a card drawn from a pile): from the pile's zone to its place, once that is drawn.
        const pile = this.locate(zoneOf(b.from));
        if (pile === null) return;
        this.items.push({ kind: "card", id: this.id("card"), uid: b.uid, keys: null, clone: null, size: pile, goes: t0, lands: null, wait: { at: cardIn(b.uid, b.to), from: pile, t0, dur }, until: t0 + dur, ...(b.turns === true ? { turns: dur * TURNS_BY } : {}) });
        return;
      }
      case "hit":
      case "guard":
      case "heal": {
        // A figure with no plate (a train's carriage) has its number over the card drawn for it, in the zone of
        // its own name. Regression (last-train, 2026-12-21): a blow on one said nothing.
        const body = b.beat === "hit" ? this.locate(attrIs(ATTR.blowsOn, b.who)) : null;
        const plate = body ?? this.locate(attrIs(ATTR.numbersOf, b.who)) ?? this.locate(attrIs(ATTR.plateOf, b.who)) ?? this.locate(attrIs(ATTR.cardZone, b.who));
        if (plate === null) return;
        const blocked = b.beat === "hit" && b.blocked && b.amount > 0;
        // A blow that takes nothing away (a carriage hooked off a train) has no number to show.
        if (b.beat === "hit" && b.amount === 0 && !b.blocked) return;
        const n = b.beat === "hit" && b.blocked && !blocked ? 0 : b.amount;
        // At off the mark stands for its cue, as long as its number takes to read: the next on the same plate takes
        // its place, never over it (ask T7-off-pace).
        const still = this.level() === "off";
        const pace = this.factor();
        const from = t0 + (still || b.beat !== "hit" ? 0 : (b.after ?? 0) * pace);
        const id = this.id("pop"), of = blocked ? "blocked" : b.beat, who = b.who;
        if (this.numbers !== undefined) {
          const at = { x: plate.x + plate.w / 2, y: plate.y }, held = b.beat === "hit" ? (b.held ?? (blocked ? n : 0)) : 0;
          if (held > 0) this.own(this.numbers, { who, of: "blocked", n: held, at }, from, dur, still, pace);
          if (!blocked) this.own(this.numbers, { who, of: b.beat, n, at }, from + (held > 0 && !still ? (this.numbers.then ?? 0) * pace : 0), dur, still, pace);
          return;
        }
        if (body !== null) {
          // The next blow's number takes the place of the last one's on the same body.
          this.items = this.items.map((it) => (it.kind === "pop" && it.room !== null && it.who === who && it.until > from ? { ...it, until: from } : it));
          const ends = b.beat === "hit" && b.ends === true;
          this.items.push({ kind: "pop", id, of, who, n, at: { x: body.x + body.w / 2, y: ends ? body.y : body.y + body.h / 2 }, room: body.w, ...(ends ? { over: true as const } : {}), from, until: from + (still ? dur : ((ends ? (b.pause ?? ON_BODY.lands) : ON_BODY.stands) + ON_BODY.goes) * pace), still, force: b.beat === "hit" ? (b.force ?? 0) : 0 });
          return;
        }
        this.items.push({ kind: "pop", id, of, who, n, at: { x: plate.x + plate.w / 2, y: plate.y }, room: null, from, until: from + (still ? dur : Math.max(dur, POP_MS)), still, force: b.beat === "hit" ? (b.force ?? 0) * Math.min(1, plate.h / 64) : 0 });
        return;
      }
      case "status": {
        if (b.delta <= 0 || this.level() === "off") return;
        const late = (b.after ?? 0) * this.factor();
        if (this.stamps !== undefined) {
          const pace = this.factor();
          this.items.push({ kind: "stamp", id: this.id("stamp"), glyph: b.glyph, at: { x: 0, y: 0, w: 0, h: 0 }, comes: null, lands: 0, from: t0 + late, until: t0 + late + this.stamps.stands * pace, own: { who: b.who, delta: b.delta, pace } });
          return;
        }
        // Over the figure where its numbers are: one that has just run off left its plate where it was. A mark a game puts
        // off the page hides the numbers alone.
        const born = this.locate(attrIs(ATTR.numbersOf, b.who));
        const plate = born !== null && born.x + born.w > 0 ? born : this.locate(attrIs(ATTR.plateOf, b.who));
        if (plate === null) return;
        const factor = this.factor(), by = b.by === undefined ? null : this.bodyOf(b.by);
        if (b.pieces !== undefined) {
          const to = this.bodyOf(b.who);
          if (by === null || to === null) return;
          for (let i = 0; i < b.pieces; i++) {
            const from = t0 + late + CROSSES.apart * i * factor;
            this.items.push({ kind: "piece", id: this.id("piece"), who: b.who, glyph: b.glyph, at: by, to, from, until: from + CROSSES.piece * factor });
          }
          return;
        }
        const lands = by === null ? 0 : CROSSES.stamp * factor;
        this.items.push({ kind: "stamp", id: this.id("stamp"), glyph: b.glyph, at: plate, comes: by, lands, from: t0 + late, until: t0 + late + lands + (by === null ? Math.max(dur, STAMP_MS) : STAMP_MS * factor) });
        return;
      }
      default:
        return;
    }
  }
}
