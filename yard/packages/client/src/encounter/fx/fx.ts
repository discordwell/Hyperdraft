// The encounter's effects (SPEC §5.9 "the effects overlay", §8.5): card flights
// between regions, symbol tokens flying from the clip to the case, stamps and
// number pops. Nothing here keeps time of its own. Each effect is laid on the
// stage's clock (stage/clock.ts), in ms at Normal: it starts at
// its cue's start and lasts a share of its cue's `dur`, so Fast halves it, a
// skip at 4 times speed speeds it up and a frozen clock freezes it. What has
// begun runs on under the next deed, past the end of its replay; a skip to the
// end begins nothing.
//
// The fold already moved every number when a cue starts; these effects are
// decoration over it. The few places a component waits for an effect (a ring
// fills when its token lands, a drawn card slides in from the pile) read it
// from here.
//
// Positions come from the page (`locate`), in design pixels, because the
// effects fly between elements React placed. In Node there is no page, and
// every effect that needs one is skipped.

import type { CardFaceView, CardId, CardSymbol, CardUid, EncounterView, GameEvent, RelicId, StepKey, StepView, UnitRef, View } from "@yard/core";
import type { Store } from "../../shared/app/store.ts";
import { leaves } from "../../shared/app/air.ts";
import { sound } from "../../audio/door.ts";
import type { Delivered } from "../../shared/timeline/cue.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { runEventCue, runMarkCue } from "../../shared/timeline/cue.ts";
import { encounterCues, encounterMarkCues } from "../cues.ts";
import type { FxRequest } from "../cues.ts";
import { stepsOf } from "../beats.ts";
import { BOSS, BREATH, CLOSED_AT, COIN, DOWN, FILE, FLASH, HAND_OUT_EVERY, LAID, LOST_MS, QUIET, STAMP, SYMBOL_FLIGHT, SYMBOL_PRESS, coinsOf, homecomings } from "../../shared/timeline/durations.ts";
import { endsOnStamp } from "../../shared/timeline/blows.ts";
import { StageClock } from "../../stage/clock.ts";
import { lossSize } from "../../shared/theme/weight.ts";
import type { Chest } from "../../stage/reach.ts";
import { paced } from "../../shared/app/pace.ts";
import { stageReach, wayIn } from "../../stage/reach.ts";
import { dragOf } from "../drag.ts";

/** A played card in Augie's hand, against its size in yours. */
const IN_HAND = 0.33;
/** The card of a blow is in his hand by `there` and closed into it by `gone`, ms at Normal: as he draws back and strikes he has no paper on him. */
const INTO_FIST = { half: 25, there: 60, gone: 90 } as const;
/** A card in a closed hand, or behind his back, against its size in yours: no larger, it is not seen. */
export const SHUT = 0.04;

type Size = { readonly w: number; readonly h: number };

/** A pile whose count waits for what flies to it. */
export type Pile = "draw" | "discard";

export type Point = { readonly x: number; readonly y: number };

/** A pose of a flying thing at one moment of the replay. */
export type Key = { readonly t: number; readonly r: Rect; readonly rot?: number; /** In Augie's hand, wherever that has gone, so large against its size. */ readonly held?: number };

export type Item =
  /** `size`: the size its face is printed at, which `keys` scale. */
  | { readonly kind: "card"; readonly id: string; readonly uid: CardUid; readonly face: CardFaceView | null; readonly size: Size; readonly keys: Key[]; until: number; burn?: { readonly from: number; readonly to: number }; mini: boolean; /** The pile it lands on, as `cards` of it. */ pile?: Pile; readonly cards?: number; /** Its back is up. */ readonly back?: true; /** It goes with the rest of a hand that is gathered, from when. */ readonly gathered?: number }
  /** A symbol: it peels off its card (`keys`), waits in its row, and flies (`flight`) into its ring at `lands`. */
  | { readonly kind: "token"; readonly id: string; readonly sym: CardSymbol; readonly keys: Key[]; until: number; step: StepKey | null; lands: number; lost: boolean; flight: Flight | null; /** Which of its row it is. */ readonly nth: number; /** It does not stir as it waits. */ readonly still: boolean }
  | { readonly kind: "stamp"; readonly id: string; readonly text: string; readonly at: Rect; readonly from: number; readonly until: number; readonly size: "sm" | "lg" }
  | { readonly kind: "pop"; readonly id: string; readonly text: string; readonly at: Point; readonly from: number; readonly until: number; readonly dir: Rises; /** A slip of paper out of his notebook. */ readonly slip?: true; /** What it tells of, and over how many others there it stands. */ readonly of?: string; readonly line?: number }
  | { readonly kind: "light"; readonly id: string; /** The thing that lights, which it stays on as that moves, and where it lay. */ readonly on: readonly string[]; readonly at: Rect; readonly from: number; readonly until: number; /** How often it has lit in this one light. */ readonly times: number; readonly relic?: string | undefined }
  /** What a blow took, `size` px high, from the place it struck (`starts`, known once the stage has drawn its mark) to where it is read (`at`); `his`: Augie's own; `blocked`: a shield where it was stopped, which stays there. */
  | { readonly kind: "loss"; readonly id: string; readonly who: "augie" | number; readonly n: number; readonly size: number; readonly blocked: boolean; readonly his: boolean; starts: Point; at: Point; readonly from: number; readonly until: number }
  /** Block on its way from one to the other: from `starts`, to the shield on the plate of `who`, which counts it as it lands. */
  | { readonly kind: "shield"; readonly id: string; readonly who: "augie" | number; readonly n: number; readonly starts: Point; to: Rect; readonly from: number; readonly until: number }
  /** What stood for a symbol on its step, torn off it: it flies off the man it is hit with. */
  | { readonly kind: "disc"; readonly id: string; readonly keys: Key[]; readonly until: number }
  /** The energy's number on its way to the spend slots (`energy`), or theirs to it. */
  | { readonly kind: "trade"; readonly id: string; readonly what: "energy" | "spends"; readonly n: number; readonly starts: Point; readonly ends: Point; readonly from: number; readonly until: number }
  /** A relic that has just become his, on its way to his others: from `starts` to `to`, where the shelf has it from `until` on (`getLanded`). */
  | { readonly kind: "relic"; readonly id: string; readonly relic: RelicId; readonly starts: Rect; readonly to: Rect; readonly from: number; readonly until: number }
  /** One of the coins a closed case pays, on its way to the purse. */
  | { readonly kind: "coin"; readonly id: string; readonly from: Point; readonly to: Point; readonly t0: number; until: number; readonly lands: () => void };

/** How large a relic is seen in the middle of its way, px at 1440 wide; and how long it is on it, in parts of its event's time. */
export const RELIC_SIZE = 110;
const RELIC_FLIES = 1.6;

/** Where a relic on its way is, and how large: off the sign it lay on, large and slow in the middle, and small among his others. Both ends are at the top of the page, so it hangs below them to be seen whole. */
export function relicAt(it: Extract<Item, { readonly kind: "relic" }>, t: number, size: number): Rect {
  const f = Math.min(1, Math.max(0, (t - it.from) / Math.max(1, it.until - it.from)));
  const s = f + (0.8 * Math.sin(2 * Math.PI * f)) / (2 * Math.PI), mid = Math.sin(Math.PI * f);
  const [a, b] = [center(it.starts), center(it.to)];
  const w = it.starts.h + (it.to.h - it.starts.h) * s;
  const wide = w + Math.max(0, size - w) * mid;
  return around({ x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s + 0.9 * size * mid }, wide, wide);
}

/** How long two numbers take to change places, ms at Normal. */
const TRADE_MS = 460;

/** The symbols in the fist fly off the man it hits: out to this far, then down, in this long, ms at Normal. */
const BURST = { out: 210, down: 260, ms: 720 } as const;

/** How the number of a loss moves: up from the chest over `up` (Augie's own the longer way over his shoulder, `his`), there for `stays`, and gone in `goes`, ms at Normal. */
export const LOSS = { rise: 40, up: 160, his: 240, stays: 420, goes: 120 } as const;

type LossItem = Extract<Item, { kind: "loss" }>;

/** How far the number of a loss has shrunk away, 0 to 1, `t` ms after it began to rise for `rises`. A late frame still draws it after its end. */
export function lossGoing(t: number, rises: number): number {
  return Math.min(1, Math.max(0, (t - rises - LOSS.stays) / LOSS.goes));
}

/** What the number of a loss covers of the page, with its rim (FxLayer.tsx `Loss`), and its shield where it was stopped. */
export function lossBox({ at, n, size, blocked }: Pick<LossItem, "at" | "n" | "size" | "blocked">): Rect {
  const edge = Math.max(5, size * 0.13);
  const w = blocked ? 1.7 * size : 0.5 * size * String(n).length + edge;
  const h = blocked ? 1.7 * size : 0.8 * size + edge;
  return { x: at.x - w / 2, y: at.y - h / 2, w, h };
}

/** Where the numbers of one deed go round Augie, or before whoever stopped them, the first straight out from him: how far a turn up from it (radians), and how far out. The first that is free is taken. */
const FAN: readonly (readonly [turn: number, far: number])[] = [1, 1.65, 2.3].flatMap((far) => [0, 1, -1, 2, -2, 3].map((k) => [(k * Math.PI) / 5, far] as const));

/** Where they stand on the wall behind a foe, the first at his chest: so many of their own height up from it. The first that is free is taken. */
const COLUMN = [0, 1, -1, 2, 3] as const;
/** How far off his back a number stands there, px at 1440 wide. */
const OFF_HIS_BACK = 6;

/** The stage draws a blow's mark within this long of its number. */
const MARKED = 60;

/** How large a step stands out over the place while its symbols come home in it, from its own corner. */
export const STANDS = 1.5;

/** The discard pile coming back: this many backs at most, `apart` and each `fly` on its way, ms at Normal. */
const SQUARED = { most: 6, apart: 20, fly: 160 } as const;

/** How a fight ends: the case is closed, or he goes down in it. */
export type Ending = "won" | "lost";

/** How far a boss's entrance is (encounter/BossComes.tsx). */
export type BossPhase = "dark" | "steps" | "light" | "name" | "table";

/** What has become of a foe's intent as his side takes its turn: he does it, it is done, and his next one comes. */
export type Deed = "does" | "done" | "next";

/** What lies on the table comes back over this long as his name goes. */
const TABLE = 160;

/** A symbol's way home: up the side it is on and over the heads (a curve bent toward `by`), full size until it is over its ring, then pressed into it. */
export type Flight = { readonly from: Point; readonly by: Point; readonly to: Rect; readonly t0: number; readonly t1: number };

/** How a drawn card enters the hand: from this rectangle, over this window of the replay. */
export type Arrival = { readonly from: Rect; readonly t0: number; readonly t1: number; readonly faceDown: boolean };

/** How long a symbol the closed case had no room for takes to fall, ms. */
const SPARE = 300;

export function lerpRect(a: Rect, b: Rect, f: number): Rect {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w: a.w + (b.w - a.w) * f, h: a.h + (b.h - a.h) * f };
}

/** easeOutCubic: fast start, gentle landing (skin's --ease-out in spirit). */
export function ease(f: number): number {
  const c = Math.min(1, Math.max(0, f));
  return 1 - (1 - c) ** 3;
}

/** The pose of a keyed item at replay time t. */
export function poseAt(keys: readonly Key[], t: number): Key {
  const first = keys[0]!;
  if (t <= first.t) return first;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t <= b.t) {
      const a = keys[i - 1]!;
      const f = b.t === a.t ? 1 : ease((t - a.t) / (b.t - a.t));
      return { t, r: lerpRect(a.r, b.r, f), rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * f };
    }
  }
  return keys[keys.length - 1]!;
}

/** A symbol where it is at `t`: on its card, waiting in its row (it moves a little, so it is seen to wait), on its way, or in its ring. */
export function tokenAt(it: Extract<Item, { readonly kind: "token" }>, t: number): Key {
  const f = it.flight;
  if (f === null || t < f.t0) {
    const p = poseAt(it.keys, t);
    const waits = t - it.keys[it.keys.length - 1]!.t;
    return it.lost || it.still || waits <= 0 ? p : { ...p, r: { ...p.r, y: p.r.y + WAVER * Math.sin(waits / 90 + it.nth) } };
  }
  const press = ((f.t1 - f.t0) * SYMBOL_PRESS) / SYMBOL_FLIGHT;
  const s = Math.min(1, (t - f.t0) / Math.max(1, f.t1 - f.t0 - press));
  const u = s * s * (3 - 2 * s);
  const on = center(f.to);
  const at = (a: number, b: number, c: number): number => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * b + u * u * c;
  const into = Math.min(1, Math.max(0, (t - f.t1 + press) / Math.max(1, press))) ** 2;
  const whole = it.keys.at(-1)!.r.w;
  const size = whole + (Math.min(f.to.w, whole) - whole) * into;
  return { t, r: around({ x: at(f.from.x, f.by.x, on.x), y: at(f.from.y, f.by.y, on.y) }, size, size) };
}

const unitOf = (u: UnitRef): "augie" | number => (u.unit === "player" ? "augie" : u.uid);

/** A shield on its way, as tall as this where it sets out. */
const SHIELD = 62;

/** Where a shield on its way is, and how tall: up off the one it leaves, over, and small into the plate it is for. */
export function shieldAt(it: Extract<Item, { readonly kind: "shield" }>, t: number): { readonly at: Point; readonly size: number } {
  const f = Math.min(1, Math.max(0, (t - it.from) / Math.max(1, it.until - it.from)));
  const s = f * f * (3 - 2 * f);
  // The rest of a plate that has no shield yet is not its mark: its left end is.
  const w = Math.min(it.to.w, it.to.h);
  const to = { x: it.to.x + w / 2, y: it.to.y + it.to.h / 2 };
  const rises = Math.min(120, Math.abs(to.x - it.starts.x) * 0.2);
  return { at: { x: it.starts.x + (to.x - it.starts.x) * s, y: it.starts.y + (to.y - it.starts.y) * s - rises * 4 * f * (1 - f) }, size: SHIELD + (w - SHIELD) * s * s };
}

export function center(r: Rect): Point {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function around(p: Point, w: number, h: number): Rect {
  return { x: p.x - w / 2, y: p.y - h / 2, w, h };
}

/** Finds an element on the page by selector, in design pixels; null without a page or element. */
export type Locate = (selector: string) => Rect | null;

export function domLocate(selector: string): Rect | null {
  if (typeof document === "undefined") return null;
  const app = document.querySelector<HTMLElement>("[data-region=app]");
  const el = document.querySelector<HTMLElement>(selector);
  if (app === null || el === null) return null;
  const a = app.getBoundingClientRect();
  const scale = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  const r = el.getBoundingClientRect();
  return { x: (r.left - a.left) / scale, y: (r.top - a.top) / scale, w: r.width / scale, h: r.height / scale };
}

/** A symbol on its card, and off it: a disc of paper as wide as this. */
const ON_CARD = 22;
export const DISC = 52;
/** Symbols that leave their cards together leave one after another, ms. */
const AWAY_EACH = 34;
/**
 * How large they are as they wait, how far apart, how many to a row, and how far over the clip's upper edge the middle of
 * the row is. On a phone they lie on the clip, which is empty by then: over it they hid the health of whoever was being hit.
 */
const WAITS = { desk: { size: DISC, apart: 58, row: 8, over: DISC * 0.7 }, phone: { size: 36, apart: 39, row: 8, over: -20 } } as const;
const WAVER = 3;
/** How far to the side of where it starts a symbol's way is bent. */
const BENT = 400;
/** How long the slip of what his notebook gives stands over his head. */
const SLIP_MS = 800;
/** A word that comes up over somebody stands this long, and a second one over him a line higher. */
export const POP_MS = 420;
const POP_LINE = 40;
/** Where it comes up over somebody, or down; `under`: it stands there and moves no further, below his health on a phone, where he has no room over him. */
export type Rises = "up" | "down" | "under";
const UNDER_LINE = 21;

type Pool = { readonly symbols: readonly CardSymbol[]; readonly wilds: number };

/** The symbols of `a` not in `b`, one for one, then its extra wilds: the glyphs a `held` event moved. */
function poolMinus(a: Pool, b: Pool): CardSymbol[] {
  const rest = [...b.symbols];
  const out: CardSymbol[] = [];
  for (const sym of a.symbols) {
    const i = rest.indexOf(sym);
    if (i === -1) out.push(sym);
    else rest.splice(i, 1);
  }
  for (let i = b.wilds; i < a.wilds; i++) out.push("wild");
  return out;
}

/** The facts the encounter screen keeps from events it saw this session (SPEC §5.6, §5.7). */
export type Seen = {
  /** Temporary cards from `cardGained` (request K6 covers a reload). */
  readonly temporary: Set<CardUid>;
  /** Steps a Rewrite replaced. */
  readonly rewritten: Set<StepKey>;
};

export class EncounterFx {
  private readonly store: Store;
  private readonly locate: Locate;
  private items: Item[] = [];
  /** The relics of this replay that have come down on the shelf. */
  private landed: readonly RelicId[] = [];
  /** The first number of the deed under way on somebody, which the others fan out from. */
  private fan: { readonly who: "augie" | number; readonly away: number; readonly x: number; readonly y: number } | null = null;
  private arrivals = new Map<CardUid, Arrival>();
  private pool: { id: string; sym: CardSymbol }[] = [];
  /** The step its symbols are on their way to, until they are all home and the breath after them is over. */
  private worked: { readonly step: StepKey; readonly from: number; readonly to: number } | null = null;
  /** The step of the case Augie is putting symbols on, before the case itself has moved him there (model.ts `augieOf`). */
  private placing: StepKey | null = null;
  private replay = -1;
  private seq = 0;
  private version = 0;
  private looping = false;
  private readonly time: StageClock;
  /** A boss on his way in as his fight opens; `t0` is his first step, null while others come before him. */
  private boss: { readonly session: number; readonly uid: number; t0: number | null; lit: boolean } | null = null;
  /** Since when the table is being laid under Augie's way into a case (stage/reach.ts `wayIn`), and whether that has been told to the ear. */
  private lays: { readonly t0: number; told: boolean } | null = null;
  private readonly deeds = new Map<number, Deed>();
  /** The fight is ending, and once its case closes, or he is down: when that began, and the words of its stamp, or those under him. */
  private ending: { readonly session: number; readonly how: Ending; closes: { readonly t0: number; readonly words: string } | null } | null = null;
  /** Cards in flight from the clip this replay: the hand row leaves them out (staging was cleared at the press). */
  readonly spending = new Set<CardUid>();
  /** Whose last Block went to somebody else (`wentOver`). */
  private readonly over = new Set<"augie" | number>();
  /** The cards played and in Augie's hand, by uid. */
  private readonly resolving = new Set<CardUid>();
  readonly seen: Seen = { temporary: new Set(), rewritten: new Set() };
  private readonly listeners = new Set<() => void>();
  /** The newest encounter observation, for names, step texts and faces. */
  private enc: EncounterView | null = null;
  /** The held tray as the presented View has it (rule 28), and what its last `held` event moved in or out of it. */
  private tray: Pool = { symbols: [], wilds: 0 };
  private trayMoved: CardSymbol[] = [];
  private faceOf: (uid: number) => CardFaceView | null = () => null;
  /** Augie's hand as he stands, for a page whose stage does not draw him, and the size of a card in yours. */
  private hand: Point | null = null;
  private size: Size = { w: 0, h: 0 };
  private phone = false;
  private page: Size = { w: 1440, h: 810 };
  /** Nothing flies: cards are where they go at once, and a symbol waits over the clip until it is in its ring. */
  private still = false;
  /** How many symbols torn off the case are in the blow that is on its way (The Murder Weapon). */
  private fist = 0;
  /** What the energy did, where that was the last thing to happen. */
  private energy: { readonly delta: number; readonly after: number } | null = null;
  /** The same, as the spend limit moves right after it. */
  private traded: { readonly delta: number; readonly after: number } | null = null;

  constructor(store: Store, locate: Locate = domLocate) {
    this.store = store;
    this.locate = locate;
    this.time = new StageClock(store.clock, store.timeline);
    this.hears(store.timeline.replayId(), store.timeline.view());
    store.timeline.subscribe((d) => this.onCue(d));
    const way = wayIn(store);
    if (!store.timeline.busy()) way.set(null);
    way.heard(() => {
      this.lays = way.get() === "comes" ? { t0: this.now(), told: false } : null;
      if (this.lays !== null) this.loop();
      this.bump();
    });
    store.timeline.onSettle(() => {
      if (!this.still) this.boss = null;
      if (way.get() === "outside") way.set(null);
      dragOf(store).caught(null);
      this.letGo();
    });
    // He went back: the page is another turn's or case's, and nothing told of the one he left is on it. Regression (seen,
    // 2026-12-24): out of a lost run or a reward back into the fight, its table stayed cleared, with no hand and no UNDO.
    store.timeline.onDrop(() => {
      this.letGo();
      this.items = [];
      this.landed = [];
      this.deeds.clear();
      this.ending = null;
      this.boss = null;
      way.set(null);
      this.holds(store.timeline.view());
      this.bump();
    });
  }

  /** The screen tells the effects what it draws now. */
  setScene(enc: EncounterView, faceOf: (uid: number) => CardFaceView | null, hand: Point, size: Size, page: Size = this.page, still = false, phone = false): void {
    this.page = page;
    this.enc = enc;
    this.still = still;
    this.faceOf = faceOf;
    this.hand = hand;
    this.size = size;
    this.phone = phone;
    // Taken back, there is nothing in it; let go, it flies till it hits.
    const tears = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending.tears : undefined;
    if (tears !== undefined) this.fist = tears.held.reduce((n, x) => n + x.n, 0);
    else if (this.fist > 0 && !this.store.getSnapshot().busy) this.fist = 0;
  }

  /** A card in Augie's hand, where the stage draws it now. */
  private inHand(size: number = IN_HAND): Rect | null {
    const at = stageReach(this.store).get()?.hand() ?? this.hand;
    return at === null ? null : around(at, this.size.w * size, this.size.h * size);
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getVersion = (): number => this.version;

  /** Changes only when the cards in flight from the clip change, so the screen re-renders for that and not every frame. */
  getSpendingKey = (): string => [...this.spending].sort((a, b) => a - b).join(",");

  /** The effects' time now, in ms at Normal. */
  now(): number {
    return this.time.now();
  }

  active(): readonly Item[] {
    return this.items;
  }

  /** How many cards are on their way to `pile`: it counts each as it lands. */
  coming(pile: Pile): number {
    const t = this.now();
    let n = 0;
    for (const it of this.items) if (it.kind === "card" && it.pile === pile && it.until > t) n += it.cards ?? 1;
    return n;
  }

  arrival(uid: CardUid): Arrival | null {
    const a = this.arrivals.get(uid);
    return a === undefined || this.now() >= a.t1 ? null : a;
  }

  /** The relics that have come down among his others in what is being shown: the page has them there before it is over. */
  readonly getLanded = (): readonly RelicId[] => this.landed;

  /** How much of the Block of `who` is still on its way to him. */
  inAir(who: "augie" | number): number {
    const t = this.now();
    return this.items.reduce((n, it) => n + (it.kind === "shield" && it.who === who && it.until > t ? it.n : 0), 0);
  }

  /** Whether the last Block `who` lost went to somebody else: it leaves his plate whole, and does not drop off it. */
  wentOver(who: "augie" | number): boolean {
    return this.over.has(who);
  }

  /** Where the shield on a plate lies, or will lie as it lands; the plate where neither is drawn. */
  private shieldOf(who: "augie" | number): Rect | null {
    const plate = who === "augie" ? "[data-region=player-plate]" : `[data-enemy-uid="${who}"]`;
    return this.found([`${plate} [${who === "augie" ? "data-block" : "data-enemy-block"}]`, `${plate} [data-shield-comes]`, plate]);
  }

  /** Rings of `step` whose tokens are still flying: drawn empty until each lands. */
  incoming(step: StepKey): number {
    const t = this.now();
    let n = 0;
    for (const it of this.items) if (it.kind === "token" && it.step === step && !it.lost && t < it.lands) n++;
    return n;
  }

  /** What of the optional step this replay has still to tell: the symbols that have not left for it, and whether its stamp is still to fall. */
  optionalAhead(): { readonly symbols: number; readonly fills: boolean } {
    let symbols = 0;
    let fills = false;
    for (const { cue } of this.store.timeline.pending()) {
      if (cue.t !== "event") continue;
      if (cue.event.e === "placed" && cue.event.optional) symbols += cue.event.n;
      if (cue.event.e === "stepFilled" && cue.event.optional) fills = true;
    }
    return { symbols, fills };
  }

  /** Whether this replay has still to tell that the top of the deck is turned up: until then its panel stays shut. */
  scryAhead(): boolean {
    return this.store.timeline.pending().some(({ cue }) => cue.t === "event" && cue.event.e === "cardMoved" && cue.event.to === "revealed");
  }

  /** What has become of the intent of foe `uid` in this replay; null while it only stands over him. */
  deed(uid: number): Deed | null {
    return this.deeds.get(uid) ?? null;
  }

  /** His intent is his until his blow lands, or his turn is over where he strikes nobody, and gone until all have struck. */
  private follow(c: Delivered["cue"]): void {
    const had = this.deeds.size === 0 ? "" : [...this.deeds].join();
    if (c.t === "block" && c.block === "enemyAct" && typeof c.actor === "number") this.deeds.set(c.actor, c.edge === "start" ? "does" : "done");
    else if (c.t === "event" && c.event.e === "hit" && c.within.includes("enemyAct") && typeof c.actor === "number") this.deeds.set(c.actor, "done");
    else if (c.t === "event" && c.event.e === "intent" && c.event.actor !== null && this.deeds.get(c.event.actor) === "done") this.deeds.set(c.event.actor, "next");
    if ([...this.deeds].join() !== had) this.bump();
  }

  /** Whether nothing moves (motion off). */
  stands(): boolean {
    return this.still;
  }

  /** The boss who is coming in, and how far that is (encounter/BossComes.tsx): `dark` until his first step, `steps`, `light` as he walks in, his `name`, and `table` as all the rest comes back. With motion off his name alone. */
  getBoss = (): BossPhase | null => {
    const b = this.boss;
    if (b === null || b.session !== this.store.getSnapshot().session) return null;
    const t = b.t0 === null ? -1 : this.now() - b.t0;
    if (this.still) return t >= 0 && t < BOSS.name ? "name" : null;
    const named = BOSS.light + BOSS.comes + BOSS.name;
    return t < 0 ? "dark" : t < BOSS.light ? "steps" : t < BOSS.light + BOSS.comes ? "light" : t < named ? "name" : t < named + TABLE ? "table" : null;
  };

  /** His table as he comes into a case: `away` while he is outside it, `laid` under his walk (styles.ts), null once he stands and all of it lies there. */
  getTable = (): "away" | "laid" | null => (this.lays !== null ? "laid" : wayIn(this.store).get() === "outside" ? "away" : null);

  /** His steps out of the room by the case's way out are heard as he takes them, and on the other side of it. */
  private goesOut(): void {
    stageReach(this.store).get()?.leaves().forEach((s, nth) => sound("tread", { inMs: paced(s.ms), less: s.less, nth }));
  }

  /** How the laying of the table goes on: his feet and the case's file are heard with it, and when both he and it are there it is over. */
  private laying(t: number): void {
    const l = this.lays;
    if (l === null) return;
    const walk = stageReach(this.store).get()?.walks() ?? null;
    if (!l.told && (walk !== null || t > l.t0 + LAID.after)) {
      l.told = true;
      walk?.lands.forEach((ms, nth) => sound("tread", { inMs: paced(ms), nth }));
      sound("file", { inMs: paced(Math.max(0, l.t0 + LAID.after - t)) });
    }
    if (walk === null && t > l.t0 + LAID.after + LAID.all) wayIn(this.store).set(null);
  }

  /** How many cards the block he comes in with has, until the case shuffles it; null from then on. */
  blockOf(): number | null {
    for (const { cue } of this.store.timeline.pending()) if (cue.t === "event" && cue.event.e === "shuffled") return cue.event.from === "deck" && cue.within.includes("encounterStart") ? cue.event.order.length : null;
    return null;
  }

  /** Who he is. */
  bossUid(): number | null {
    return this.boss?.uid ?? null;
  }

  /** Whether the fight now opening has a boss still to come. */
  private awaitBoss(): void {
    this.boss = null;
    for (const { cue } of this.store.timeline.pending()) {
      if (cue.t !== "event" || cue.event.e !== "arrived" || !cue.within.includes("encounterStart")) continue;
      if (this.store.game.content.enemies[cue.event.def]?.role !== "boss") continue;
      this.boss = { session: this.store.getSnapshot().session, uid: cue.event.enemy, t0: null, lit: false };
      return;
    }
  }

  /** The fight's last blow or stamp has fallen: its interface leaves the table. Null while it goes on. */
  getEnding = (): Ending | null => (this.ending?.session === this.store.getSnapshot().session ? this.ending.how : null);

  /** The case closing: how far its file has come out of its corner, 0 to 1, and its stamp, how large it still is as it falls; null before it does. */
  closed(): { readonly file: number; readonly stamp: { readonly words: string; readonly scale: number } | null } | null {
    const c = this.getEnding() === "won" ? this.ending!.closes : null;
    if (c === null) return null;
    const t = this.now() - c.t0;
    const f = this.still ? (t >= QUIET ? 1 : 0) : ease((t - QUIET) / FILE);
    const falls = (t - QUIET - FILE) / STAMP;
    const words = c.words;
    return { file: f, stamp: this.still ? (falls >= 1 ? { words, scale: 1 } : null) : falls < 0 ? null : { words, scale: falls >= 1 ? 1 : 1.8 - 0.8 * falls * falls } };
  }

  /** He is down, and the run with him: the words under him while the dark holds round him, how plain they stand, 0 to 1, and over which place of the page; null before and after. */
  down(): { readonly words: string; readonly shows: number; readonly x: number | null } | null {
    const c = this.getEnding() === "lost" ? this.ending!.closes : null;
    if (c === null) return null;
    const t = this.now() - c.t0 - DOWN.dark;
    const shows = this.still ? Number(t >= 0 && t < DOWN.holds) : ease(t / 160) * (1 - ease((t - DOWN.holds) / DOWN.shuts));
    return shows === 0 ? null : { words: c.words, shows, x: stageReach(this.store).get()?.chest("augie")?.x ?? null };
  }

  /** Whether the run ends with what plays. */
  private endsTheRun(): boolean {
    return this.store.timeline.pending().some(({ cue }) => cue.t === "event" && cue.event.e === "runEnded");
  }

  /** What a cue tells of the end: the blow that fells the last man or Augie, the stamp after which the case only closes, or the end itself. */
  private ends(d: Delivered): Ending | null {
    const c = d.cue;
    if (c.t !== "event") return null;
    const e = c.event;
    if (e.e === "encounterEnded") return e.result === "victory" ? "won" : "lost";
    if (e.e === "defeated") return c.blow?.fells === "last" ? "won" : null;
    if (e.e === "stepFilled") return endsOnStamp(this.store.timeline.pending())?.how ?? null;
    if (!(e.e === "hit" && c.blow?.fells === "augie")) return null;
    for (const { cue } of this.store.timeline.pending()) if (cue.t === "event" && cue.event.e === "encounterEnded") return cue.event.result === "victory" ? "won" : "lost";
    return null;
  }

  /** Whether symbols are on their way to `step`, or its stamp is falling: its tile stands out over the place (`STANDS`), and goes back after it. */
  takes(step: StepKey): boolean {
    const t = this.now();
    return (this.worked?.step === step && t >= this.worked.from && t < this.worked.to) || (this.stamped(step) ?? STAMP) < 1 + BREATH / STAMP;
  }

  /** The step Augie sets out for as its first symbol leaves, and null once the case has him there. */
  getPlacing = (): StepKey | null => this.placing;

  /** How large the stamp on a step is as it falls, fastest as it lands; 1 when it lies there. */
  stampOf(step: StepKey): number {
    const p = this.stamped(step);
    return p === null || p >= 1 || this.still ? 1 : 1.8 - 0.8 * p * p;
  }

  /** How long ago the stamp on a step began to fall, in ms at Normal, for what follows it (encounter/Found.tsx); null where none falls or nothing moves. */
  sinceStamp(step: StepKey): number | null {
    const p = this.still ? null : this.stamped(step);
    return p === null ? null : p * STAMP;
  }

  /** How far the band gives, in px, under the stamp that has just hit it. */
  given(): number {
    if (this.still) return 0;
    const t = this.now();
    for (const it of this.items) if (it.kind === "stamp" && it.id.startsWith("done:") && t >= it.from + STAMP && t < it.from + STAMP + 60) return 4;
    return 0;
  }

  /** How far the stamp on `step` has come down, from 0; null where none falls. */
  private stamped(step: StepKey): number | null {
    const t = this.now();
    for (const it of this.items) if (it.kind === "stamp" && it.id === `done:${step}` && t >= it.from && t < it.until) return (t - it.from) / STAMP;
    return null;
  }

  private bump(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  /** A replay is over, or the next one begins: what has begun and has an end of its own runs on, the rest is gone. */
  private letGo(): void {
    const t = this.now();
    // A press past them: what is still in the air is in the purse.
    for (const it of this.items) if (it.kind === "coin") it.lands();
    this.items = this.items.filter((it) => it.kind !== "coin" && it.kind !== "token" && it.until !== Number.POSITIVE_INFINITY && (it.kind === "card" || it.kind === "disc" ? it.keys[0]!.t : it.from) <= t);
    this.arrivals.clear();
    this.pool = [];
    this.worked = null;
    this.placing = null;
    this.spending.clear();
    this.resolving.clear();
    for (const [uid, deed] of this.deeds) if (deed !== "next") this.deeds.delete(uid);
    this.bump();
  }

  private id(prefix: string): string {
    return `${prefix}${++this.seq}`;
  }

  private loop(): void {
    if (this.looping) return;
    this.looping = true;
    this.store.clock.loop(() => {
      const t = this.now();
      for (const it of this.items) if (it.kind === "coin" && it.until <= t) it.lands();
      const landed = this.items.flatMap((it) => (it.kind === "relic" && it.until <= t ? [it.relic] : []));
      if (landed.length > 0) this.landed = [...this.landed, ...landed];
      this.items = this.items.filter((it) => it.until > t);
      for (const it of this.items) {
        if (it.kind === "card") it.keys.forEach((k, i) => k.held !== undefined && (it.keys[i] = { ...k, r: this.inHand(k.held) ?? k.r }));
        // The plate makes room for a shield a frame after it sets out.
        if (it.kind === "shield") it.to = this.shieldOf(it.who) ?? it.to;
        // The mark of a blow is drawn a frame after its number begins.
        const struck = it.kind === "loss" && (it.his || it.blocked) && t - it.from < MARKED ? (stageReach(this.store).get()?.struck(it.who) ?? null) : null;
        if (struck !== null && it.kind === "loss") {
          it.starts = struck;
          if (it.blocked && this.clear({ ...it, at: struck }, it.id)) it.at = struck;
        }
      }
      for (const [uid, a] of this.arrivals) if (t >= a.t1) this.arrivals.delete(uid);
      const boss = this.boss;
      const phase = this.getBoss();
      if (boss !== null && phase === "light" && !boss.lit) {
        boss.lit = true;
        stageReach(this.store).get()?.enters(boss.uid);
      }
      if (phase === null && boss?.t0 !== null) this.boss = null;
      this.laying(t);
      this.goesOut();
      this.bump();
      const closing = this.ending?.closes ?? null;
      if (this.boss === null && this.lays === null && this.items.length === 0 && this.arrivals.size === 0 && (closing === null || t > closing.t0 + (this.getEnding() === "lost" ? LOST_MS : CLOSED_AT + 100))) {
        this.looping = false;
        return false;
      }
      return true;
    });
  }

  /** The tray as `view` has it. */
  private holds(view: View): void {
    const held = view.encounter?.held;
    this.tray = held === undefined ? { symbols: [], wilds: 0 } : { symbols: [...held.symbols], wilds: held.wilds };
  }

  /**
   * From here on it hears this replay, `view` the page as it stands: from its first cue, or in the middle of one where the page draws its
   * first fight. Regression (2026-12-24, somebody who opened the page again on the eve of the boss): made in the middle, it began again
   * at the first cue it heard, his own coming in, and took him for one who had long been there: no dark, no steps, no name.
   */
  private hears(replay: number, view: View): void {
    this.replay = replay;
    this.landed = [];
    this.awaitBoss();
    // A replay starts on a block or its first event, before any `held` has folded: the tray as it stood.
    this.holds(view);
  }

  private onCue(d: Delivered): void {
    if (d.replay !== this.replay) {
      this.ending = null;
      this.deeds.clear();
      this.hears(d.replay, d.view);
      this.letGo();
    }
    const c = d.cue;
    if (!d.snap) this.follow(c);
    if (c.t !== "event" && c.t !== "mark") return;
    if (c.t === "event") this.remember(c.event);
    if (c.t === "event" && (c.event.e === "stepWorked" || c.event.e === "beatOpened")) this.placing = null;
    if (d.snap) {
      this.boss = null;
      wayIn(this.store).set(null);
      return;
    }
    // His first hand is dealt onto a table that lies there, wherever he is.
    if (c.t === "event" && c.event.e === "turnStarted" && wayIn(this.store).get() === "outside") wayIn(this.store).set("comes");
    if (this.boss !== null && c.t === "event" && c.event.e === "arrived" && c.event.enemy === this.boss.uid) {
      this.boss.t0 = this.time.of(d).t;
      this.loop();
      this.bump();
    }
    const ends = this.ends(d);
    if (ends !== null && this.getEnding() === null) this.ending = { session: this.store.getSnapshot().session, how: ends, closes: null };
    if (ends !== null) this.leaves(this.time.of(d).t);
    const req = runEventCue(encounterCues, d) ?? runMarkCue(encounterMarkCues, d);
    if (req === null) return;
    this.apply(req, d);
    if (this.items.length > 0 || this.arrivals.size > 0 || this.ending !== null) this.loop();
    this.bump();
  }

  /**
   * The case is over with symbols still waiting over the clip: no step has room for them and nothing says they are lost, so
   * they drop out with the table. Regression (seen on film, 2026-12-24): a book hung beside Captain Royce under CASE CLOSED.
   */
  private leaves(t: number): void {
    for (const tok of this.pool.splice(0)) {
      const it = this.items.find((x) => x.id === tok.id);
      if (it !== undefined && it.kind === "token") this.drops(it, t, SPARE);
    }
  }

  /** The chest of the man a step puts its symbols on, each worth some of his health; null for every other step, and while no stage draws him. */
  private takesIt(step: StepView | undefined): Point | null {
    const falls = step?.goals.find((g) => g.goal === "defeat");
    if (falls?.goal !== "defeat" || falls.symbolWorth === undefined) return null;
    const him = this.enc?.enemies.find((e) => e.enemy === falls.enemy);
    return him === undefined ? null : (stageReach(this.store).get()?.chest(him.uid) ?? null);
  }

  /** A symbol nothing takes falls from where it waits, small and turning, and is gone after `dur`. */
  private drops(it: Extract<Item, { readonly kind: "token" }>, t: number, dur: number): Rect {
    const here = tokenAt(it, t).r;
    it.lost = true;
    if (!this.still) it.keys.push({ t, r: here }, { t: t + dur, r: { x: here.x + 4, y: here.y + 70, w: here.w * 0.4, h: here.h * 0.4 }, rot: 40 });
    it.until = t + dur;
    return here;
  }

  /** Facts kept for the faces, whatever the speed. */
  private remember(e: GameEvent): void {
    this.traded = e.e === "spendLimit" ? this.energy : null;
    this.energy = e.e === "energy" ? e : null;
    if (e.e === "encounterStarted") {
      // A case that pays nothing to choose from is followed, in the one replay, by the next day's own. Regression (2026-12-24, an act
      // played on the page): the boss's room opened with the last case's CASE CLOSED across it and the hand under the window.
      this.ending = null;
      this.deeds.clear();
      this.seen.rewritten.clear();
    } else if (e.e === "cardGained" && e.lifetime === "encounter") this.seen.temporary.add(e.card);
    else if (e.e === "rewritten") this.seen.rewritten.add(e.step);
    else if (e.e === "block") this.over[e.to === undefined ? "delete" : "add"](unitOf(e.unit));
    else if (e.e === "held") {
      // What went in (held now) or came out (placed as a beat opens): the difference between the tray and its new state.
      const [more, less] = e.added > 0 ? [{ symbols: e.symbols, wilds: e.wilds }, this.tray] : [this.tray, { symbols: e.symbols, wilds: e.wilds }];
      this.trayMoved = poolMinus(more, less);
      this.tray = { symbols: [...e.symbols], wilds: e.wilds };
    }
  }

  private apply(req: FxRequest, d: Delivered): void {
    const { t: t0, dur: lasts } = this.time.of(d);
    const dur = Math.max(1, lasts);
    switch (req.fx) {
      case "play": {
        // From where it was let go, or out of its place in the hand; gone into his hand as the deed begins, which for a blow
        // is his drawing back for it.
        const thrown = dragOf(this.store).caught(req.uid);
        const from = thrown?.r ?? this.locate(`[data-hand-uid="${req.uid}"] > .enc-lift`) ?? this.locate(`[data-hand-uid="${req.uid}"]`);
        const to = this.inHand();
        if (from === null || to === null) return;
        if (this.still) return;
        this.resolving.add(req.uid);
        const face = this.faceOf(req.uid);
        const off: Key = { t: t0, r: from, rot: thrown?.rot ?? 0 };
        const [a, b] = [center(from), center(to)];
        const keys: Key[] = face?.type !== "attack" ? [off, { t: t0 + dur, r: to, held: IN_HAND }] : [off, { t: t0 + INTO_FIST.half, r: around({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, to.w, to.h) }, { t: t0 + INTO_FIST.there, r: to, held: IN_HAND * 0.8 }, { t: t0 + INTO_FIST.gone, r: to, held: SHUT }];
        this.items.push({ kind: "card", id: this.id("play"), uid: req.uid, face, size: this.size, keys, until: keys.at(-1)!.t, mini: false });
        return;
      }
      case "leave": {
        // The deed is done: out from behind his back to a pile or the IN PLAY rail, never between him and whom it was done to; or it burns in his hand.
        if (!this.resolving.delete(req.uid)) return;
        const here = this.inHand();
        if (here === null) return;
        const burns = req.to === "exhausted";
        const hip = burns ? null : (stageReach(this.store).get()?.hip() ?? null);
        const target = burns ? { ...here, y: here.y - here.h } : (this.locate(req.to === "habits" ? "[data-region=in-play]" : `[data-pile="${req.to}"]`) ?? this.locate("[data-pile=discard]"));
        if (target === null) return;
        const small = burns ? 1.4 : 0.8;
        this.items.push({ kind: "card", id: this.id("leave"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys: [{ t: t0, r: hip === null ? here : around(hip, this.size.w * SHUT, this.size.h * SHUT) }, { t: t0 + dur, r: around(center(target), here.w * small, here.h * small) }], until: t0 + dur, mini: false, ...(req.to === "discard" ? { pile: "discard" as const } : {}), ...(burns ? { burn: { from: t0, to: t0 + dur } } : {}) });
        return;
      }
      case "gathered": {
        const from = req.off === "hand" ? (this.locate(`[data-hand-uid="${req.uid}"] > .enc-lift`) ?? this.locate(`[data-hand-uid="${req.uid}"]`)) : (this.locate(`[data-scry-card="${req.uid}"] [data-tip-acts]`) ?? this.locate(`[data-scry-out="${req.uid}"]`));
        if (from === null || this.still) return;
        const burns = req.to === "exhausted";
        // What you know the top of the deck to be lies in the window once it is drawn there; until then on the deck.
        const pile = burns ? { ...from, y: from.y - from.h * 0.3 } : ((req.to === "window" ? this.locate("[data-region=window]") : null) ?? this.locate(`[data-pile="${req.to === "discard" ? "discard" : "draw"}"]`));
        if (pile === null) return;
        const small = burns ? 1 : 0.3;
        this.items.push({ kind: "card", id: this.id("gathered"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys: [{ t: t0, r: from }, { t: t0, r: from }, { t: t0 + dur, r: around(center(pile), from.w * small, from.h * small) }], until: t0 + dur, mini: false, gathered: t0, ...(req.to === "discard" ? { pile: "discard" as const } : {}), ...(burns ? { burn: { from: t0, to: t0 + dur } } : {}) });
        // The one furthest right goes first, over those that still lie there; each waits in its place for its turn.
        const row = this.items.flatMap((it) => (it.kind === "card" && it.gathered === t0 ? [it] : [])).sort((a, b) => b.keys[0]!.r.x - a.keys[0]!.r.x);
        row.forEach((it, i) => {
          const goes = t0 + HAND_OUT_EVERY * i;
          it.keys.splice(1, 2, { ...it.keys[1]!, t: goes }, { ...it.keys[2]!, t: goes + dur });
          it.until = goes + dur;
          if (it.burn !== undefined) it.burn = { from: goes, to: goes + dur };
        });
        return;
      }
      case "squared": {
        const [from, to] = [this.locate("[data-pile=discard]"), this.locate("[data-pile=draw]")];
        if (from === null || to === null || this.still) return;
        const backs = Math.min(SQUARED.most, req.n);
        const w = from.w * 1.3;
        for (let k = 0; k < backs; k++) {
          const goes = t0 + SQUARED.apart * k;
          this.items.push({ kind: "card", id: this.id("squared"), uid: -1 as CardUid, face: null, back: true, size: this.size, keys: [{ t: goes, r: around(center(from), w, w * 1.4), rot: -13 }, { t: goes + SQUARED.fly, r: around(center(to), w, w * 1.4), rot: -90 }], until: goes + SQUARED.fly, mini: false, pile: "draw", cards: Math.floor((req.n * (k + 1)) / backs) - Math.floor((req.n * k) / backs) });
        }
        return;
      }
      case "draw": {
        const from = this.locate(req.from === "window" ? "[data-region=window]" : "[data-pile=draw]");
        if (from === null || this.still) return;
        this.arrivals.set(req.uid, { from, t0, t1: t0 + dur, faceDown: req.from === "unseen" });
        return;
      }
      case "taken": {
        const [from, pile, to] = [this.locate(`[data-hand-uid="${req.uid}"]`), this.locate("[data-pile=draw]"), this.locate(`[data-enemy-uid="${req.by}"]`)];
        if (this.still || to === null || (from === null && pile === null)) return;
        // Out of the draw pile it comes up to its size halfway, to be read, and is as small in his hand as one from yours.
        const keys = from !== null
          ? [{ t: t0, r: from }, { t: t0 + dur, r: around(center(to), from.w * 0.4, from.h * 0.4) }]
          : [{ t: t0, r: around(center(pile!), 60, 84) }, { t: t0 + dur / 2, r: around({ x: (center(pile!).x + center(to).x) / 2, y: center(to).y }, 150, 210) }, { t: t0 + dur, r: around(center(to), 60, 84) }];
        this.items.push({ kind: "card", id: this.id("taken"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys, until: t0 + dur, mini: false });
        return;
      }
      case "back": {
        const from = this.locate(`[data-enemy-uid="${req.by}"]`) ?? this.inHand();
        if (from !== null && !this.still) this.arrivals.set(req.uid, { from, t0, t1: t0 + dur, faceDown: false });
        return;
      }
      case "spent": {
        // The event's symbols are what the case reads (wilds already made wild); each peels off the card that shows it,
        // and any left over (a face not on screen) comes from the clip.
        const left = [...req.symbols];
        for (const uid of req.cards) {
          this.spending.add(uid);
          const lay = this.locate(`[data-staged="true"][data-card-uid="${uid}"]`) ?? this.locate(`[data-both-uid~="${uid}"]`);
          // One spent in the middle of the turn goes from where it was let go, or out of its place in the hand.
          const at = lay ?? dragOf(this.store).caught(uid)?.r ?? this.locate(`[data-hand-uid="${uid}"] > .enc-lift`) ?? this.locate(`[data-hand-uid="${uid}"]`);
          const face = this.faceOf(uid);
          if (at === null) continue;
          this.items.push({ kind: "card", id: `spend:${uid}`, uid, face, size: lay === null ? this.size : { w: at.w, h: at.h }, keys: [{ t: t0, r: at }], until: Number.POSITIVE_INFINITY, mini: lay !== null });
          const shown = (face?.symbols ?? []).filter((sym) => left.includes(sym) && left.splice(left.indexOf(sym), 1).length > 0);
          const over = (k: number, apart: number) => at.x + at.w / 2 + (k - (shown.length - 1) / 2) * apart;
          shown.forEach((sym, k) => this.addToken(sym, { x: over(k, ON_CARD), y: at.y + at.h * 0.82 }, t0, dur, lay === null ? { x: over(k, this.waits.apart), y: at.y + at.h / 2 } : undefined));
        }
        const clip = this.locate("[data-region=clip]");
        if (clip !== null) for (const sym of left) this.addToken(sym, { x: clip.x + clip.w / 2, y: clip.y + 60 }, t0, dur);
        return;
      }
      case "spentLeaves": {
        const it = this.items.find((x) => x.id === `spend:${req.uid}`);
        if (it === undefined || it.kind !== "card") return;
        const pile = this.locate("[data-pile=discard]");
        const here = poseAt(it.keys, t0).r;
        if (pile === null || this.still) {
          it.until = t0;
          return;
        }
        it.keys.push({ t: t0, r: here }, { t: t0 + dur, r: around(center(pile), here.w * 0.3, here.h * 0.3) });
        it.until = t0 + dur;
        it.pile = "discard";
        return;
      }
      case "wilds": {
        // The slip that says so rises over his head, and its symbols come out of the notebook in his hand, or out of the man you pinned it on.
        const him = req.from === undefined ? null : (stageReach(this.store).get()?.chest(req.from) ?? null);
        const at = him === null ? this.inHand() : around(him, this.size.w * IN_HAND, this.size.h * IN_HAND);
        if (at === null) return;
        const over = { x: at.x + at.w / 2, y: at.y + at.h / 2 - this.size.h * 0.95 };
        this.items.push({ kind: "pop", id: this.id("pop"), text: req.label, at: over, from: t0, until: t0 + SLIP_MS, dir: "up", slip: true });
        for (let i = 0; i < req.n; i++) this.addToken("wild", center(at), t0, dur * 0.4, { x: over.x + (i - (req.n - 1) / 2) * this.waits.apart, y: over.y + DISC * 0.9 });
        return;
      }
      case "placed": {
        const steps = stepsOf(this.enc?.beats ?? []);
        const idx = steps.findIndex((s) => s.key === req.step);
        const taken = req.symbols.flatMap((sym) => {
          const i = this.pool.findIndex((p) => p.sym === sym);
          return i === -1 ? [] : this.pool.splice(i, 1);
        });
        const trips = homecomings(req.n, dur);
        this.worked = { step: req.step, from: t0, to: t0 + trips.at(-1)!.home + BREATH };
        if (idx !== -1) this.placing = req.step;
        const him = this.takesIt(steps[idx]);
        trips.forEach((trip, k) => {
          const lands = t0 + trip.home;
          // Each symbol is heard as it goes home, in its own voice and on the step's next note.
          sound("home", { inMs: this.until(lands), sym: taken[k]?.sym ?? "wild", ring: req.after - req.n + k });
          const it = this.items.find((x) => x.id === taken[k]?.id);
          if (it === undefined || it.kind !== "token") return;
          const from = center(tokenAt(it, t0 + trip.away).r);
          const tile = this.locate(`[data-step-key="${req.step}"]`);
          const ring = this.locate(`[data-step-key="${req.step}"] [data-ring-index="${req.after - req.n + k}"]`) ?? tile ?? around(from, ON_CARD, ON_CARD);
          // It is over its ring as the tile has it while it stands out.
          const to = him !== null ? around(him, this.waits.size, this.waits.size) : tile === null || idx === -1 ? ring : { x: tile.x + (ring.x - tile.x) * STANDS, y: tile.y + (ring.y - tile.y) * STANDS, w: ring.w * STANDS, h: ring.h * STANDS };
          if (!this.still) it.flight = { from, by: { x: from.x + BENT, y: to.y + to.h / 2 }, to: around(center(to), Math.min(to.w, to.h, DISC), Math.min(to.w, to.h, DISC)), t0: t0 + trip.away, t1: lands };
          it.step = req.step;
          it.lands = lands;
          it.until = lands;
        });
        return;
      }
      case "lost": {
        let pop: Rect | null = null;
        for (const tok of this.pool.splice(0, req.n)) {
          const it = this.items.find((x) => x.id === tok.id);
          if (it === undefined || it.kind !== "token") continue;
          const here = this.drops(it, t0, dur);
          pop ??= here;
        }
        if (pop !== null) this.items.push({ kind: "pop", id: this.id("pop"), text: `${req.n} LOST`, at: { x: pop.x + pop.w / 2, y: pop.y }, from: t0, until: t0 + dur * 2, dir: this.phone ? "under" : "up" });
        return;
      }
      case "held": {
        // The tray stands in the clip's rows; before its first symbol it is not drawn yet, so the rows' corner stands in.
        const tray = this.locate("[data-held]") ?? this.locate("[data-region=clip-rows]");
        if (tray === null) return;
        const spot = (i: number) => ({ x: tray.x + 14 + (i % 6) * (ON_CARD * 0.7), y: tray.y + tray.h / 2 });
        if (req.added > 0) {
          // Held: each symbol leaves the pool for the tray, where the clip's held chip draws it from now on.
          this.trayMoved.forEach((sym, k) => {
            const i = this.pool.findIndex((p) => p.sym === sym);
            if (i === -1) return;
            const tok = this.pool.splice(i, 1)[0]!;
            const it = this.items.find((x) => x.id === tok.id);
            if (it === undefined || it.kind !== "token") return;
            it.keys.push({ t: t0, r: tokenAt(it, t0).r }, { t: t0 + dur, r: around(spot(k), ON_CARD, ON_CARD) });
            it.until = t0 + dur;
          });
          return;
        }
        // Taken out as a beat opens: each leaves the tray and waits in the pool for the `placed` that carries it to its step.
        this.trayMoved.forEach((sym, k) => this.addToken(sym, spot(k), t0, dur / 2));
        return;
      }
      case "stamp": {
        const at = this.locate(req.target);
        if (at === null) return;
        this.items.push({ kind: "stamp", id: req.id ?? this.id("stamp"), text: req.text, at, from: t0, until: t0 + dur * (req.hold ?? 1), size: req.size });
        return;
      }
      case "pop": {
        if (req.trades !== undefined && this.traded?.delta === -req.trades && !this.still) {
          const [energy, spends] = [this.locate("[data-energy-burst]"), this.locate("[data-region=clip]")];
          if (energy !== null && spends !== null) {
            const { after, delta } = this.traded;
            this.items.push({ kind: "trade", id: this.id("trade"), what: "energy", n: after - delta, starts: center(energy), ends: center(spends), from: t0, until: t0 + TRADE_MS }, { kind: "trade", id: this.id("trade"), what: "spends", n: after, starts: center(spends), ends: center(energy), from: t0, until: t0 + TRADE_MS });
            return;
          }
        }
        const at = this.locate(req.target);
        // Nothing comes up over him once he is out of the room: what the case gives back to his health is seen on his leaf (run/Reward.tsx).
        if (at === null || (req.target === "[data-region=player-plate]" && (stageReach(this.store).get()?.foot("augie") ?? null) !== null)) return;
        // Over him on a phone it lay on the one who is being hit, and on the number of it.
        const dir = this.phone && /enemy-uid|player-plate/.test(req.target) ? "under" : req.dir;
        this.pop(req.target, req.text, { x: at.x + at.w / 2, y: dir === "under" ? at.y + at.h + 2 : at.y + (dir === "up" ? at.h * 0.3 : 0) }, t0, t0 + Math.max(dur, req.hold ?? POP_MS), dir);
        return;
      }
      case "kept": {
        const lay = this.found(["[data-rule-sign]", "[data-region=says]", "[data-region=player-plate]"]);
        const shelf = this.locate(".relic-shelf");
        if (lay === null || shelf === null || this.still) return;
        // The row ends at the same place with one more in it; a phone has one sign for them all.
        const to = this.found([".relic-shelf [data-relic-count]"]) !== null ? shelf : (this.found([".relic-shelf > :last-child [data-relic-id]", ".relic-shelf > :last-child"]) ?? shelf);
        this.items.push({ kind: "relic", id: this.id("relic"), relic: req.relic, starts: around({ x: lay.x + lay.h / 2, y: lay.y + lay.h / 2 }, lay.h, lay.h), to, from: t0, until: t0 + dur * RELIC_FLIES });
        return;
      }
      case "junk": {
        const junk = this.store.game.content.cards[req.card];
        const at = junk?.type === "junk" ? this.locate("[data-region=player-plate]") : null;
        if (junk === undefined || at === null) return;
        this.items.push({ kind: "pop", id: this.id("pop"), text: `+ ${junk.name.toUpperCase()}`, at: { x: at.x + at.w / 2, y: at.y + at.h * 0.3 }, from: t0, until: t0 + 1200, dir: "up" });
        return;
      }
      case "loss": {
        const his = req.unit.unit === "player";
        const who = req.unit.unit === "player" ? "augie" : req.unit.uid;
        const plate = this.locate(his ? "[data-region=player-plate]" : `[data-enemy-uid="${who}"]`);
        const chest = stageReach(this.store).get()?.chest(who) ?? (plate === null ? null : { x: plate.x + plate.w / 2, y: plate.y - 160, w: 60, h: 250, side: his ? (1 as const) : (-1 as const) });
        if (chest === null) return;
        const small = Math.max(0.6, this.page.w / 1440);
        const size = (req.blocked ? 40 : lossSize(req.as ?? req.n, his)) * small;
        const rise = LOSS.rise * small;
        const wide = 0.3 * size * String(req.n).length;
        if (!his && this.fist > 0) this.bursts(chest, t0);
        // On the wall behind a foe; Augie's own up beside his hat; or before whoever's guard stopped it.
        const over = his && !req.blocked;
        const away = (req.blocked ? 1 : -1) * chest.side;
        const out = away * (over ? chest.h * 0.1 + wide : chest.w * 0.35 + size * 0.45);
        const behind = his || req.blocked ? null : this.behind(who, chest, { n: req.n, size, blocked: false }, small);
        const place = (x: number, y: number): Point => {
          const at = { x: Math.min(this.page.w - size, Math.max(size, x)), y: Math.max(size, y) };
          // Never over what one of them is about to do, himself or another: under it.
          for (const e of this.enc?.enemies ?? []) {
            const says = this.locate(`[data-intent-of="${e.uid}"]`);
            if (says !== null && at.x + wide > says.x && at.x - wide < says.x + says.w && at.y + size / 2 > says.y && at.y - size / 2 < says.y + says.h) at.y = says.y + says.h + size / 2 + 4;
          }
          return at;
        };
        // Those of one deed on one man fan out from where the first stands, though he is driven back under them.
        const wing: NonNullable<EncounterFx["fan"]> = req.nth > 0 && this.fan?.who === who && this.fan.away === away ? this.fan : { who, away, x: chest.x + out, y: chest.y - (req.blocked ? 0 : over ? chest.h * 0.3 : rise) };
        this.fan = wing;
        const reach = 1.75 * size * (req.blocked ? 1.7 : 1);
        let at = behind ?? place(wing.x, wing.y);
        for (const [turn, far] of behind === null ? FAN : []) {
          at = place(wing.x + away * reach * (far * Math.cos(turn) - 1), wing.y - reach * far * Math.sin(turn));
          if (this.clear({ at, n: req.n, size, blocked: req.blocked })) break;
        }
        const starts = req.blocked ? at : over ? { x: chest.x + chest.side * chest.w * 0.3, y: chest.y } : { x: at.x, y: Math.max(at.y, Math.min(at.y + rise, chest.y + rise)) };
        this.items.push({ kind: "loss", id: this.id("loss"), who, n: req.n, size, blocked: req.blocked, his, starts, at, from: t0, until: t0 + (over ? LOSS.his : LOSS.up) + LOSS.stays + LOSS.goes });
        return;
      }
      case "shield": {
        const [from, who] = [unitOf(req.from), unitOf(req.to)];
        const to = this.shieldOf(who);
        // Yours leaves your chest; his leaves his plate, where it stood.
        const chest = from === "augie" ? stageReach(this.store).get()?.chest(from) : null;
        const off = this.shieldOf(from);
        if (to === null || off === null || this.still) return;
        this.items.push({ kind: "shield", id: this.id("shield"), who, n: req.n, starts: chest ?? center(off), to, from: t0, until: t0 + dur });
        return;
      }
      case "closed": {
        if (this.ending !== null) this.ending.closes = { t0, words: this.endsTheRun() ? req.last : req.words };
        return;
      }
      case "down": {
        if (this.ending !== null && this.endsTheRun()) this.ending.closes = { t0, words: req.words };
        return;
      }
      case "coins": {
        // Out of the file under the stamp, one after another; the purse counts each as it lands.
        const [from, to] = [this.locate("[data-region=closed-stamp]"), this.locate("[data-region=run-bar] [data-gold]")];
        if (from === null || to === null) return;
        const n = coinsOf(req.gold);
        const land = leaves("purse", req.gold);
        for (let k = 0; k < n; k++) {
          const lands = () => {
            land(Math.round((req.gold * (k + 1)) / n) - Math.round((req.gold * k) / n));
            sound("coin", { nth: k });
          };
          const t = t0 + COIN.apart * k;
          this.items.push({ kind: "coin", id: this.id("coin"), from: { x: from.x + from.w * (0.35 + (0.3 * k) / n), y: from.y + from.h * 0.8 }, to: { x: to.x + 9, y: to.y + to.h / 2 }, t0: t, until: this.still ? t0 : t + COIN.fly, lands });
        }
        return;
      }
      case "light": {
        this.light(req.on, t0, FLASH, d.flash?.times, req.relic);
        return;
      }
    }
  }

  /**
   * Where the number of what `who` loses stands: on the wall behind his back at his chest, or over his far shoulder where
   * the next man or the page's edge leaves no room there; over those of the same deed. Null while no stage tells of him.
   * Over his shoulder it stands high, clear of the face of whoever strikes him, unless a foe's intent is there.
   */
  private behind(who: "augie" | number, chest: Chest, loss: Omit<Parameters<typeof lossBox>[0], "at">, small: number): Point | null {
    const reach = stageReach(this.store).get();
    const { w, h } = lossBox({ ...loss, at: chest });
    const off = OFF_HIS_BACK * small;
    let first: Point | null = null;
    for (const nth of COLUMN) {
      const y = chest.y - nth * h;
      const wall = reach?.wall(who, y - h / 2, y + h / 2 + LOSS.rise * small) ?? null;
      if (wall === null) return first;
      const room = Math.min(wall.room, wall.away === 1 ? this.page.w - wall.from : wall.from);
      const over = (out: number, up: number): Point => ({ x: chest.x + wall.away * out * chest.h, y: y - up * chest.h - h / 2 - off });
      const high = over(0.34, 0.33);
      const at = room >= w + 2 * off ? { x: wall.from + wall.away * (w / 2 + off), y } : this.offWhatTheySay(lossBox({ ...loss, at: high })) ? high : over(0.2, 0.18);
      first ??= at;
      if (this.clear({ ...loss, at })) return at;
    }
    return first;
  }

  /** Whether `a` is on the page and on nothing that a foe is about to do. */
  private offWhatTheySay(a: Rect): boolean {
    return a.y >= 0 && a.x >= 0 && a.x + a.w <= this.page.w && (this.enc?.enemies ?? []).every((e) => {
      const says = this.locate(`[data-intent-of="${e.uid}"]`);
      return says === null || a.x >= says.x + says.w || says.x >= a.x + a.w || a.y >= says.y + says.h || says.y >= a.y + a.h;
    });
  }

  /** What was in the fist flies off him, out over his head and down. */
  private bursts(chest: Point, t0: number): void {
    const { fist } = this;
    this.fist = 0;
    if (this.still) return;
    for (let nth = 0; nth < fist; nth++) {
      const turn = Math.PI * (0.12 + (0.76 * (nth + 0.5)) / fist);
      const out = { x: chest.x + BURST.out * Math.cos(turn), y: chest.y - BURST.out * Math.sin(turn) };
      const spin = (nth % 2 === 0 ? 1 : -1) * 200;
      const keys = [{ t: t0, r: around(chest, DISC * 1.3, DISC * 1.3), rot: 0 }, { t: t0 + BURST.ms * 0.45, r: around(out, DISC, DISC), rot: spin }, { t: t0 + BURST.ms, r: around({ x: out.x + (out.x - chest.x) * 0.5, y: out.y + BURST.down }, DISC * 0.3, DISC * 0.3), rot: spin * 2 }];
      this.items.push({ kind: "disc", id: this.id("disc"), keys, until: t0 + BURST.ms });
    }
  }

  /** Whether the number of a loss would cover no other that is still to be read. */
  private clear(loss: Parameters<typeof lossBox>[0], id = ""): boolean {
    const a = lossBox(loss);
    return this.items.every((it) => {
      if (it.kind !== "loss" || it.id === id || it.until <= this.now()) return true;
      const b = lossBox(it);
      return a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h;
    });
  }

  /**
   * A word comes up at `at`. Two of one kind on the same thing, as two keepsakes give them on each other's heels, are one
   * with their sum ("+3 GRIT"); any other that still stands there is left to be read, and this one comes up over it.
   */
  private pop(of: string, text: string, at: Point, from: number, until: number, dir: Rises): void {
    const there = this.items.flatMap((x, i) => (x.kind === "pop" && x.of === of && x.until > from ? [{ x, i }] : []));
    const [, n, word] = /^\+(\d+)(.*)$/.exec(text) ?? [];
    for (const { x, i } of there) {
      const m = /^\+(\d+)(.*)$/.exec(x.text);
      if (n === undefined || m === null || m[2] !== word) continue;
      this.items[i] = { ...x, text: `+${Number(m[1]) + Number(n)}${word}`, until };
      return;
    }
    const taken = new Set(there.map(({ x }) => x.line ?? 0));
    let line = 0;
    while (taken.has(line)) line++;
    this.items.push({ kind: "pop", id: this.id("pop"), text, at: { x: at.x, y: at.y + { up: -POP_LINE, down: POP_LINE, under: UNDER_LINE }[dir] * line }, from, until, dir, of, line });
  }

  /** Light on the first of these the page draws. One that still stands there begins again: one thing is lit once. */
  private light(on: readonly string[], from: number, lasts: number, times = 1, relic?: string): void {
    const at = this.found(on);
    if (at === null) return;
    const it: Item = { kind: "light", id: this.id("light"), on, at, from, until: from + lasts, times, relic };
    const there = this.items.findIndex((x) => x.kind === "light" && x.at.x === at.x && x.at.y === at.y && x.until > from);
    if (there === -1) this.items.push(it);
    else this.items[there] = it;
  }

  private get waits(): (typeof WAITS)["desk" | "phone"] {
    return WAITS[this.phone ? "phone" : "desk"];
  }

  /** Where the first of these on the page lies now. */
  found(on: readonly string[]): Rect | null {
    return on.reduce<Rect | null>((found, sel) => found ?? this.locate(sel), null);
  }

  /** Several things light at once, now: what belongs together is seen to. */
  lightTogether(things: readonly (readonly string[])[], lasts: number): void {
    for (const on of things) this.light(on, this.now(), lasts);
    this.loop();
    this.bump();
  }

  /** How long from now `t` is, on the player's own clock. */
  private until(t: number): number {
    return Math.max(0, (t - this.now()) / this.store.timeline.playRate());
  }

  /** A symbol comes off what it was printed on at `from` and goes to wait: at `to`, else in the row over the clip, from the right. */
  private addToken(sym: CardSymbol, from: Point, t0: number, dur: number, to?: Point): void {
    const id = this.id("tok");
    const i = this.pool.length;
    const clip = this.locate("[data-region=clip]");
    const { size, apart, row: many, over } = this.waits;
    const row = clip === null ? from : { x: clip.x + clip.w - size / 2 - (i % many) * apart, y: clip.y - over - Math.floor(i / many) * apart };
    const start = t0 + AWAY_EACH * (i % 6);
    this.pool.push({ id, sym });
    sound("away", { sym, inMs: this.until(start) });
    const waits = around(to ?? row, size, size);
    const keys = this.still ? [{ t: start, r: waits }] : [{ t: start, r: around(from, ON_CARD, ON_CARD) }, { t: start + dur, r: waits }];
    this.items.push({ kind: "token", id, sym, keys, until: Number.POSITIVE_INFINITY, step: null, lands: Number.POSITIVE_INFINITY, lost: false, flight: null, nth: i, still: this.still });
  }
}

const byStore = new WeakMap<Store, EncounterFx>();

/** The one effects object of a store, made on first use and kept for the page's life. */
export function fxOf(store: Store): EncounterFx {
  let fx = byStore.get(store);
  if (fx === undefined) {
    fx = new EncounterFx(store);
    byStore.set(store, fx);
  }
  return fx;
}
