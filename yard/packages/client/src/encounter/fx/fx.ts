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

import type { CardFaceView, CardId, CardSymbol, CardUid, EncounterView, GameEvent, StepKey } from "@yard/core";
import type { Store } from "../../shared/app/store.ts";
import { sound } from "../../audio/door.ts";
import type { Delivered } from "../../shared/timeline/cue.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { runEventCue, runMarkCue } from "../../shared/timeline/cue.ts";
import { encounterCues, encounterMarkCues } from "../cues.ts";
import type { FxRequest } from "../cues.ts";
import { stepsOf } from "../beats.ts";
import { StageClock } from "../../stage/clock.ts";
import { stageReach } from "../../stage/reach.ts";
import { dragOf } from "../drag.ts";

/** A played card in Augie's hand, against its size in yours. */
const IN_HAND = 0.33;

type Size = { readonly w: number; readonly h: number };

export type Point = { readonly x: number; readonly y: number };

/** A pose of a flying thing at one moment of the replay. */
export type Key = { readonly t: number; readonly r: Rect; readonly rot?: number };

export type Item =
  /** `size`: the size its face is printed at, which `keys` scale. */
  | { readonly kind: "card"; readonly id: string; readonly uid: CardUid; readonly face: CardFaceView | null; readonly size: Size; readonly keys: Key[]; until: number; burn?: { readonly from: number; readonly to: number }; mini: boolean; /** It ends in Augie's hand, wherever that has gone. */ readonly toHand?: true }
  | { readonly kind: "token"; readonly id: string; readonly sym: CardSymbol; readonly keys: Key[]; until: number; step: StepKey | null; lands: number; lost: boolean }
  | { readonly kind: "stamp"; readonly id: string; readonly text: string; readonly at: Rect; readonly from: number; readonly until: number; readonly size: "sm" | "lg" }
  | { readonly kind: "pop"; readonly id: string; readonly text: string; readonly at: Point; readonly from: number; readonly until: number; readonly dir: "up" | "down" }
  | { readonly kind: "light"; readonly id: string; readonly at: Rect; readonly from: number; readonly until: number };

/** How a drawn card enters the hand: from this rectangle, over this window of the replay. */
export type Arrival = { readonly from: Rect; readonly t0: number; readonly t1: number; readonly faceDown: boolean };

const SYMBOL_WORDS: readonly CardSymbol[] = ["boot", "lens", "lips", "key", "book"];

/** Symbols a step's printed text names (a wild is taken anywhere). */
export function acceptsOf(text: string): Set<CardSymbol> {
  const out = new Set<CardSymbol>();
  for (const s of SYMBOL_WORDS) if (new RegExp(`\\b${s}\\b`).test(text)) out.add(s);
  return out;
}

/**
 * Which pooled tokens a placement of `n` on a step takes, for the drawing only:
 * the fold has already counted them. Prefers symbols the step names that the
 * steps after it do not, then wilds, then any; request K8 would make it exact.
 */
export function pickTokens(pool: readonly CardSymbol[], n: number, accepts: ReadonlySet<CardSymbol>, later: ReadonlySet<CardSymbol>): number[] {
  const order = pool.map((sym, i) => ({ i, rank: sym === "wild" ? 2 : accepts.has(sym) ? (later.has(sym) ? 1 : 0) : 3 }));
  order.sort((a, b) => a.rank - b.rank || a.i - b.i);
  return order.slice(0, n).map((o) => o.i);
}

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

function center(r: Rect): Point {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function around(p: Point, w: number, h: number): Rect {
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

const TOKEN = 26;
/** Symbols that leave their cards together are heard one after another, ms. */
const AWAY_EACH = 34;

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
  /** Pairs from `paired` events, as "low-high" uid keys, for the ties between hand cards. */
  readonly pairs: Set<string>;
  /** Steps a Rewrite replaced. */
  readonly rewritten: Set<StepKey>;
};

export class EncounterFx {
  private readonly store: Store;
  private readonly locate: Locate;
  private items: Item[] = [];
  private arrivals = new Map<CardUid, Arrival>();
  private pool: { id: string; sym: CardSymbol }[] = [];
  private poolAt: Rect | null = null;
  private replay = -1;
  private seq = 0;
  private version = 0;
  private looping = false;
  private readonly time: StageClock;
  /** Cards in flight from the clip this replay: the hand row leaves them out (staging was cleared at the press). */
  readonly spending = new Set<CardUid>();
  /** The cards played and in Augie's hand, by uid. */
  private readonly resolving = new Set<CardUid>();
  readonly seen: Seen = { temporary: new Set(), pairs: new Set(), rewritten: new Set() };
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

  constructor(store: Store, locate: Locate = domLocate) {
    this.store = store;
    this.locate = locate;
    this.time = new StageClock(store.clock, store.timeline);
    store.timeline.subscribe((d) => this.onCue(d));
    store.timeline.onSettle(() => {
      dragOf(store).caught(null);
      this.letGo();
    });
  }

  /** The screen tells the effects what it draws now. */
  setScene(enc: EncounterView, faceOf: (uid: number) => CardFaceView | null, hand: Point, size: Size): void {
    this.enc = enc;
    this.faceOf = faceOf;
    this.hand = hand;
    this.size = size;
  }

  /** A card in Augie's hand, where the stage draws it now. */
  private inHand(): Rect | null {
    const at = stageReach(this.store).get()?.hand() ?? this.hand;
    return at === null ? null : around(at, this.size.w * IN_HAND, this.size.h * IN_HAND);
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

  arrival(uid: CardUid): Arrival | null {
    const a = this.arrivals.get(uid);
    return a === undefined || this.now() >= a.t1 ? null : a;
  }

  /** Rings of `step` whose tokens are still flying: drawn empty until each lands. */
  incoming(step: StepKey): number {
    const t = this.now();
    let n = 0;
    for (const it of this.items) if (it.kind === "token" && it.step === step && !it.lost && t < it.lands) n++;
    return n;
  }

  /** The stamp scale of a step's DONE (or 1 when not stamping now). */
  stampOf(step: StepKey): number {
    const t = this.now();
    for (const it of this.items) if (it.kind === "stamp" && it.id === `done:${step}` && t >= it.from && t < it.until) return 1 + 0.9 * (1 - ease((t - it.from) / Math.max(1, (it.until - it.from) * 0.5)));
    return 1;
  }

  private bump(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  /** A replay is over, or the next one begins: what has begun and has an end of its own runs on, the rest is gone. */
  private letGo(): void {
    const t = this.now();
    this.items = this.items.filter((it) => it.kind !== "token" && it.until !== Number.POSITIVE_INFINITY && (it.kind === "card" ? it.keys[0]!.t : it.from) <= t);
    this.arrivals.clear();
    this.pool = [];
    this.poolAt = null;
    this.spending.clear();
    this.resolving.clear();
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
      this.items = this.items.filter((it) => it.until > t);
      for (const it of this.items) {
        const hand = it.kind === "card" && it.toHand === true ? this.inHand() : null;
        if (hand !== null && it.kind === "card") it.keys[it.keys.length - 1] = { ...it.keys[it.keys.length - 1]!, r: hand };
      }
      for (const [uid, a] of this.arrivals) if (t >= a.t1) this.arrivals.delete(uid);
      this.bump();
      if (this.items.length === 0 && this.arrivals.size === 0) {
        this.looping = false;
        return false;
      }
      return true;
    });
  }

  private onCue(d: Delivered): void {
    if (d.replay !== this.replay) {
      this.replay = d.replay;
      // A replay starts on a block or its first event, before any `held` has folded: the tray as it stood.
      const held = d.view.encounter?.held;
      this.tray = held === undefined ? { symbols: [], wilds: 0 } : { symbols: [...held.symbols], wilds: held.wilds };
      this.letGo();
    }
    const c = d.cue;
    if (c.t !== "event" && c.t !== "mark") return;
    if (c.t === "event") this.remember(c.event);
    if (d.snap) return;
    const req = runEventCue(encounterCues, d) ?? runMarkCue(encounterMarkCues, d);
    if (req === null) return;
    this.apply(req, d);
    if (this.items.length > 0 || this.arrivals.size > 0) this.loop();
    this.bump();
  }

  /** Facts kept for the faces, whatever the speed. */
  private remember(e: GameEvent): void {
    if (e.e === "encounterStarted") {
      this.seen.pairs.clear();
      this.seen.rewritten.clear();
    } else if (e.e === "cardGained" && e.lifetime === "encounter") this.seen.temporary.add(e.card);
    else if (e.e === "paired") {
      const [a, b] = [...e.cards].sort((x, y) => x - y);
      if (a !== undefined && b !== undefined) this.seen.pairs.add(`${a}-${b}`);
      for (let i = 0; i + 1 < e.cards.length; i++) {
        const x = e.cards[i]!;
        const y = e.cards[i + 1]!;
        this.seen.pairs.add(`${Math.min(x, y)}-${Math.max(x, y)}`);
      }
    } else if (e.e === "rewritten") this.seen.rewritten.add(e.step);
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
        // From where it was let go, or out of its place in the hand; gone into his hand as the deed begins.
        const thrown = dragOf(this.store).caught(req.uid);
        const from = thrown?.r ?? this.locate(`[data-hand-uid="${req.uid}"] > .enc-lift`) ?? this.locate(`[data-hand-uid="${req.uid}"]`);
        const to = this.inHand();
        if (from === null || to === null) return;
        this.resolving.add(req.uid);
        this.items.push({ kind: "card", id: this.id("play"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys: [{ t: t0, r: from, rot: thrown?.rot ?? 0 }, { t: t0 + dur, r: to, rot: 0 }], until: t0 + dur, mini: false, toHand: true });
        return;
      }
      case "leave": {
        // The deed is done: out of his hand to a pile or the IN PLAY rail, or it burns there.
        if (!this.resolving.delete(req.uid)) return;
        const here = this.inHand();
        if (here === null) return;
        const burns = req.to === "exhausted";
        const target = burns ? { ...here, y: here.y - here.h } : (this.locate(req.to === "habits" ? "[data-region=in-play]" : `[data-pile="${req.to}"]`) ?? this.locate("[data-pile=discard]"));
        if (target === null) return;
        const small = burns ? 1.4 : 0.8;
        this.items.push({ kind: "card", id: this.id("leave"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys: [{ t: t0, r: here }, { t: t0 + dur, r: around(center(target), here.w * small, here.h * small) }], until: t0 + dur, mini: false, ...(burns ? { burn: { from: t0, to: t0 + dur } } : {}) });
        return;
      }
      case "draw": {
        const from = this.locate(req.from === "window" ? "[data-region=window]" : "[data-pile=draw]");
        if (from === null) return;
        this.arrivals.set(req.uid, { from, t0, t1: t0 + dur, faceDown: req.from === "unseen" });
        return;
      }
      case "taken": {
        const [from, pile, to] = [this.locate(`[data-hand-uid="${req.uid}"]`), this.locate("[data-pile=draw]"), this.locate(`[data-enemy-uid="${req.by}"]`)];
        if (to === null || (from === null && pile === null)) return;
        // Out of the draw pile it comes up to its size halfway, to be read, and is as small in his hand as one from yours.
        const keys = from !== null
          ? [{ t: t0, r: from }, { t: t0 + dur, r: around(center(to), from.w * 0.4, from.h * 0.4) }]
          : [{ t: t0, r: around(center(pile!), 60, 84) }, { t: t0 + dur / 2, r: around({ x: (center(pile!).x + center(to).x) / 2, y: center(to).y }, 150, 210) }, { t: t0 + dur, r: around(center(to), 60, 84) }];
        this.items.push({ kind: "card", id: this.id("taken"), uid: req.uid, face: this.faceOf(req.uid), size: this.size, keys, until: t0 + dur, mini: false });
        return;
      }
      case "back": {
        const from = this.locate(`[data-enemy-uid="${req.by}"]`) ?? this.inHand();
        if (from !== null) this.arrivals.set(req.uid, { from, t0, t1: t0 + dur, faceDown: false });
        return;
      }
      case "spent": {
        // The step lit as the spend starts: the first one of the open beat the presented View has not filled.
        const shown = stepsOf(this.store.timeline.view().encounter?.beats ?? []);
        const cur = shown.find((s) => !s.filled) ?? null;
        this.poolAt = cur === null ? null : this.locate(`[data-step-key="${cur.key}"]`);
        // The event's symbols are what the case reads (wilds already made wild); each flies from the card that
        // shows it, and any left over (a face not on screen) from the clip.
        const left = [...req.symbols];
        let k = 0;
        for (const uid of req.cards) {
          this.spending.add(uid);
          const at = this.locate(`[data-staged="true"][data-card-uid="${uid}"]`) ?? this.locate(`[data-both-uid="${uid}"]`);
          const face = this.faceOf(uid);
          if (at === null) continue;
          const lifted = { ...at, y: at.y - 14 };
          this.items.push({ kind: "card", id: `spend:${uid}`, uid, face, size: this.size, keys: [{ t: t0, r: at, rot: -4 }, { t: t0 + dur, r: lifted, rot: 0 }], until: Number.POSITIVE_INFINITY, mini: true });
          for (const sym of face?.symbols ?? []) {
            const i = left.indexOf(sym);
            if (i === -1) continue;
            left.splice(i, 1);
            this.addToken(sym, around({ x: at.x + 16 + 22 * (k++ % 6), y: at.y + at.h - 14 }, TOKEN, TOKEN), t0, dur);
          }
        }
        const clip = this.locate("[data-region=clip]");
        if (clip !== null) for (const sym of left) this.addToken(sym, around({ x: clip.x + clip.w / 2, y: clip.y + 60 }, TOKEN, TOKEN), t0, dur);
        return;
      }
      case "spentLeaves": {
        const it = this.items.find((x) => x.id === `spend:${req.uid}`);
        if (it === undefined || it.kind !== "card") return;
        const pile = this.locate("[data-pile=discard]");
        const here = poseAt(it.keys, t0).r;
        if (pile === null) {
          it.until = t0;
          return;
        }
        it.keys.push({ t: t0, r: here }, { t: t0 + dur, r: around(center(pile), here.w * 0.3, here.h * 0.3) });
        it.until = t0 + dur;
        return;
      }
      case "wilds": {
        const clip = this.locate("[data-region=clip]");
        const from = clip === null ? null : around({ x: clip.x + clip.w / 2, y: clip.y + 40 }, TOKEN, TOKEN);
        if (clip !== null) this.items.push({ kind: "stamp", id: this.id("stamp"), text: req.label, at: { x: clip.x + 8, y: clip.y + 30, w: clip.w - 16, h: 48 }, from: t0, until: t0 + dur * 1.6, size: "sm" });
        if (from !== null) for (let i = 0; i < req.n; i++) this.addToken("wild", from, t0, dur);
        return;
      }
      case "placed": {
        const ring = (i: number) => this.locate(`[data-step-key="${req.step}"] [data-ring-index="${i}"]`);
        const steps = stepsOf(this.enc?.beats ?? []);
        const idx = steps.findIndex((s) => s.key === req.step);
        const text = idx === -1 ? (this.enc?.optional?.text ?? "") : steps[idx]!.text;
        const later = new Set<CardSymbol>();
        for (const s of steps.slice(idx + 1)) if (!s.filled) for (const x of acceptsOf(s.text)) later.add(x);
        const picks = pickTokens(
          this.pool.map((p) => p.sym),
          req.n,
          acceptsOf(text),
          later,
        );
        const taken = picks.map((i) => this.pool[i]!);
        this.pool = this.pool.filter((_, i) => !picks.includes(i));
        const slice = dur / (req.n + 1);
        // Each symbol is heard as it goes home, in its own voice and on the step's next note.
        for (let k = 0; k < req.n; k++) sound("home", { inMs: this.until(t0 + (k + 2) * slice), sym: taken[k]?.sym ?? "wild", ring: req.after - req.n + k });
        taken.forEach((tok, k) => {
          const it = this.items.find((x) => x.id === tok.id);
          const target = ring(req.after - req.n + k);
          if (it === undefined || it.kind !== "token") return;
          const start = t0 + k * slice;
          const here = poseAt(it.keys, start).r;
          const to = target === null ? here : around(center(target), TOKEN, TOKEN);
          it.keys.push({ t: start, r: here }, { t: start + slice * 2, r: to });
          it.step = req.step;
          it.lands = start + slice * 2;
          it.until = it.lands + slice;
        });
        return;
      }
      case "lost": {
        const pop = this.poolAt ?? this.locate("[data-region=case-band]");
        for (const tok of this.pool.splice(0, req.n)) {
          const it = this.items.find((x) => x.id === tok.id);
          if (it === undefined || it.kind !== "token") continue;
          const here = poseAt(it.keys, t0).r;
          it.lost = true;
          it.keys.push({ t: t0, r: here }, { t: t0 + dur, r: { x: here.x + 4, y: here.y + 70, w: here.w * 0.4, h: here.h * 0.4 }, rot: 40 });
          it.until = t0 + dur;
        }
        if (pop !== null) this.items.push({ kind: "pop", id: this.id("pop"), text: `${req.n} LOST`, at: { x: pop.x + pop.w / 2, y: pop.y + pop.h }, from: t0, until: t0 + dur * 2, dir: "down" });
        return;
      }
      case "held": {
        // The tray stands in the clip's rows; before its first symbol it is not drawn yet, so the rows' corner stands in.
        const tray = this.locate("[data-held]") ?? this.locate("[data-region=clip-rows]");
        if (tray === null) return;
        const spot = (i: number) => around({ x: tray.x + 14 + (i % 6) * (TOKEN * 0.6), y: tray.y + tray.h / 2 }, TOKEN, TOKEN);
        if (req.added > 0) {
          // Held: each symbol leaves the pool for the tray, where the clip's held chip draws it from now on.
          this.trayMoved.forEach((sym, k) => {
            const i = this.pool.findIndex((p) => p.sym === sym);
            if (i === -1) return;
            const tok = this.pool.splice(i, 1)[0]!;
            const it = this.items.find((x) => x.id === tok.id);
            if (it === undefined || it.kind !== "token") return;
            it.keys.push({ t: t0, r: poseAt(it.keys, t0).r }, { t: t0 + dur, r: spot(k) });
            it.until = t0 + dur;
          });
          return;
        }
        // Taken out as a beat opens: each leaves the tray and waits in the pool for the `placed` that carries it to its step.
        const opened = stepsOf(this.store.timeline.view().encounter?.beats ?? []).find((x) => !x.filled) ?? null;
        this.poolAt = opened === null ? this.poolAt : this.locate(`[data-step-key="${opened.key}"]`);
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
        const at = this.locate(req.target);
        if (at === null) return;
        this.items.push({ kind: "pop", id: this.id("pop"), text: req.text, at: { x: at.x + at.w / 2, y: at.y + (req.dir === "up" ? at.h * 0.3 : 0) }, from: t0, until: t0 + Math.max(dur, req.hold ?? 420), dir: req.dir });
        return;
      }
      case "junk": {
        const card = this.store.game.content.cards[req.card];
        const at = card?.type === "junk" ? this.locate("[data-region=player-plate]") : null;
        if (card === undefined || at === null) return;
        this.items.push({ kind: "pop", id: this.id("pop"), text: `+ ${card.name.toUpperCase()}`, at: { x: at.x + at.w / 2, y: at.y + at.h * 0.3 }, from: t0, until: t0 + 1200, dir: "up" });
        return;
      }
      case "light": {
        const at = req.on.reduce<Rect | null>((found, sel) => found ?? this.locate(sel), null);
        if (at === null) return;
        this.items.push({ kind: "light", id: this.id("light"), at, from: t0, until: t0 + Math.max(dur, 420) });
        return;
      }
    }
  }

  /** How long from now the replay's `t` is, on the player's own clock. */
  private until(t: number): number {
    const { timeline } = this.store;
    return Math.max(0, (t - timeline.progress().t) / timeline.playRate());
  }

  private addToken(sym: CardSymbol, from: Rect, t0: number, dur: number): void {
    const id = this.id("tok");
    const i = this.pool.length;
    const base = this.poolAt;
    const to = base === null ? from : around({ x: base.x + 18 + (i % 8) * (TOKEN + 2), y: base.y + base.h - 18 - Math.floor(i / 8) * (TOKEN + 2) }, TOKEN, TOKEN);
    this.pool.push({ id, sym });
    sound("away", { sym, inMs: this.until(t0) + AWAY_EACH * (i % 6) });
    this.items.push({ kind: "token", id, sym, keys: [{ t: t0, r: from }, { t: t0 + dur, r: to }], until: Number.POSITIVE_INFINITY, step: null, lands: Number.POSITIVE_INFINITY, lost: false });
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
