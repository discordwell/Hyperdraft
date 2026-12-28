// What the fight's page and its stage share while a fight is on (the stage draws under the page, as a layer of its own):
// the scene that moves, the fish in the hand, where the player let each fish go, whether MATH is on, and the page's own
// elements that ride on the animals. Nothing here is the game's state: an order is a key the engine takes, and all of
// this is made again from the observation.

import type { Beat, Input, Point } from "../../../../packages/shell/src/game.ts";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import type { Colour } from "../../mechanics/types.ts";
import type { Held, Msg, OrderChoice, StrikeRef } from "../shape.tsx";
import { actKey, riseKey } from "./act.ts";
import { givenBy } from "./blows.ts";
import type { Board } from "./board.ts";
import { sameHunt } from "./board.ts";
import { isIn } from "./looms.ts";
import { WRITTEN, comeIn, setsOut } from "./onward.ts";
import type { Measure, Pt } from "./measure.ts";
import { along } from "./measure.ts";
import type { Pin } from "./pins.ts";
import { livePins } from "./pins.ts";
import type { Does, Refusal } from "./hold.ts";
import { overHand, placeAt, refusedAt, spotAt } from "./hold.ts";
import type { Hand } from "./scene.ts";
import { Scene } from "./scene.ts";
import type { Act } from "../../skin/palette.ts";
import { actOf, strikeUnder } from "./shield.ts";
import { sameOrder } from "../turn.tsx";
import { diving } from "../turns.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { Spot } from "./stand.ts";

const MATH_KEY = "yard.pelagic.math";

/** Whether MATH was left on, on this browser. */
function mathKept(): boolean {
  try {
    return globalThis.localStorage?.getItem(MATH_KEY) === "on";
  } catch {
    return false;
  }
}

/** Once in a browser the page says how a follower rises: the turn it is said on (`<fight>:<turn>`), or "done" once one has. */
const RISE_KEY = "yard.pelagic.riseSaid";
let riseSaid: string | null | undefined;
/** Whether it is to be said on this turn. */
export function saysRise(turn: string): boolean {
  if (riseSaid === undefined)
    try {
      riseSaid = globalThis.localStorage?.getItem(RISE_KEY) ?? null;
    } catch {
      riseSaid = null;
    }
  return riseSaid === null || riseSaid === turn;
}
export function risesSaid(turn: string): void {
  if (riseSaid === turn || riseSaid === "done") return;
  riseSaid = turn;
  try {
    globalThis.localStorage?.setItem(RISE_KEY, turn);
  } catch {
    // A browser that keeps nothing: it is said once for as long as the page stands.
  }
}

/** Why a hand was refused, said where it was, and gone again in a moment. `on`: whose units `x` and `y` are, the water's or the page's. */
export type Word = { readonly id: number; readonly text: string; readonly on: "water" | "page"; readonly x: number; readonly y: number };
const WORD_MS = 2400;
/** How long a fish is held where it may not go before it is said why. */
const HELD_MS = 260;

/** What a fish let go where it may not act is told. */
export const REFUSED: Readonly<Record<Exclude<Refusal, Does> | "taken", string>> = {
  never: "It eats nothing",
  new: "New this turn: it can guard or wait",
  tired: "Tired this turn: it can only wait",
  stays: "No Rise: it cannot go back to your hand",
  last: "It leaves before the hunt strikes",
  empty: "Nothing to eat yet: what dies leaves food",
  taken: "The food is already spoken for",
  ahead: "That strike comes next turn",
};

/** The engine's own reason, as a sentence. */
export const sentence = (why: string | null | undefined): string => {
  const x = why ?? "It cannot do that now";
  return `${x.charAt(0).toUpperCase()}${x.slice(1)}`.replace(/\.$/, "");
};

type May = (fish: number, order: OrderChoice) => boolean;
/** The order a fish takes put at a place: one that can strike or eat and still guard keeps the one when it is given the other, or goes home from it (turn.tsx `putAt`). */
type Put = (fish: number, place: OrderChoice) => OrderChoice;

/** The current that carries back what she holds where it may not go, toward her: a few bubbles that go the same way past it. */
function carries(s: Scene, h: Pt): void {
  if (s.calm) return;
  const d = Math.hypot(s.m.maren.x - h.x, s.m.maren.y - h.y) || 1;
  const [ux, uy] = [(s.m.maren.x - h.x) / d, (s.m.maren.y - h.y) / d];
  for (const i of [-2, -1, 0, 1, 2]) {
    const v = 230 + 40 * (i % 2);
    s.bits.push({ kind: "bubble", x: h.x - ux * 46 - uy * i * 15, y: h.y - uy * 46 + ux * i * 15, vx: ux * v, vy: uy * v, r: 4 + (i & 1) * 2, life: 0.5, age: 0 });
  }
}

/** What a fish was let go to do: the order of the place it was over, or what it does there. `refused`: that place would not have it. */
export type Dropped = { readonly fish: number; readonly order: OrderChoice; readonly does: Does | null; readonly refused: boolean };

/** A source on its way from where its card was let go to its place over the cup (pool.tsx): the page's units. */
export type Laying = { readonly id: number; readonly card: number; readonly colours: readonly Colour[]; readonly from: Point; readonly ms: number };
/** A card that goes from her arm into her ink (../ink.tsx): which arm it is in, of how many, and where it was let go if that was only now. */
export type Wrung = { readonly id: number; readonly card: number; readonly i: number; readonly of: number; readonly from: Point | null; readonly ms: number };
/** How long what is under way is still kept once it is there, for the page that has not drawn it in its place yet. */
const LAID_MS = 400;
/** From a card gone into her ink until what is left of it is with the spent ones, at the most. */
const GONE_MS = 700;

/** What ends the quiet while somebody swims in, and what was said of the move before. */
const PRESSES = ["pointerdown", "keydown"] as const;
/** How long what is written takes to come up after it (../fight.tsx `SWIMS`), in ms; and how long some of the hunt take to swim in, in seconds. */
const RISES_MS = 450;
const COME_IN = 0.9;

class Live {
  scene: Scene | null = null;
  readonly spots = new Map<number, Spot>();
  private math = mathKept();
  private count = 0;
  private readonly pinned = new Map<string, HTMLElement>();
  private readonly pages = new Set<() => void>();
  private stage: (() => void) | null = null;
  private word: Word | null = null;
  private words = 0;
  private put: Put = (_, place) => place;

  // ---- the page's side

  /** A boss is on its way in: nothing of it is written while it is still "dark"; "in", it all comes up with it. Null once it is there. */
  private coming: "dark" | "in" | null = null;
  looming = (): "dark" | "in" | null => this.coming;
  /** The page holds its first turn back for a boss (beats.tsx `looms`), from there on and till a press. The page may have the boss only after that, so the scene is told as it does. */
  private awaited = false;
  cued(d: { readonly beats: readonly Beat[]; readonly snap: boolean }): void {
    if (d.snap) this.awaited = false;
    else if (d.beats.some((b) => b.beat === "own" && b.move === "looms" && b.ms > 0)) this.awaited = true;
  }
  private looks(): void {
    const L = this.scene?.looms ?? null;
    if (this.mute !== null && this.scene !== null && (this.scene.calm || (this.mute.till !== null && this.scene.clock > this.mute.till))) this.speaks();
    const now = L !== null ? (isIn(L, this.scene!.clock) ? "in" : "dark") : this.scene !== null && this.scene.dusks !== null && !this.scene.calm ? "dark" : null;
    if (this.risen !== 0 && performance.now() > this.risen) {
      this.risen = 0;
      this.told();
    }
    if (now === this.coming) return;
    this.coming = now;
    this.told();
  }

  /**
   * Somebody is still swimming in, and what he will do is not said before he is there (the lesson, lesson/look.tsx): `all`,
   * she herself is on her way, and nothing at all is written. `till`, by the scene's clock, once that has the board. Any
   * press ends it.
   */
  private mute: { readonly all: boolean; readonly secs: number; till: number | null } | null = null;
  /** Till when what is written comes up, by the page's clock; 0 when all of it stands there. */
  private risen = 0;
  quiet = (): boolean => this.mute !== null;
  /** She is on her way and nothing is written; or it all comes up, now that she is there (../fight.tsx `SWIMS`). */
  swims = (): "on" | "up" | null => (this.mute?.all === true ? "on" : this.risen !== 0 ? "up" : null);
  private hushes(all: boolean, secs: number): void {
    if (this.mute === null) for (const e of PRESSES) globalThis.window?.addEventListener(e, this.speaks, true);
    this.mute = { all, secs, till: null };
    this.told();
  }
  private readonly speaks = (): void => {
    if (this.mute === null) return;
    for (const e of PRESSES) globalThis.window?.removeEventListener(e, this.speaks, true);
    if (this.mute.all) this.risen = performance.now() + RISES_MS;
    this.mute = null;
    if (this.scene !== null) this.scene.quiet = false;
    this.told();
  };
  /** The next board has more of the hunt in this same water: they swim in before it is said what they do. */
  more(): void {
    this.hushes(false, COME_IN);
  }
  /** The next board is a water further on: she swims there, and this one goes by (onward.ts). */
  onward(): void {
    this.anew();
    this.on = this.was !== null;
    this.hushes(true, WRITTEN);
  }
  private on = false;

  subscribe = (fn: () => void): (() => void) => {
    this.pages.add(fn);
    return () => this.pages.delete(fn);
  };
  private told(): void {
    for (const fn of [...this.pages]) fn();
  }

  /** Food that is told and still in a body that sinks: nobody sees it on the seabed yet. */
  owed = (): number => this.scene?.owed ?? 0;

  private card: Held | null = null;
  private fish: Held | null = null;
  /** The hand's page says what it holds over the water, or that it holds nothing: a card, by the key it would send where it is. */
  hold(h: Held | null): void {
    if (h === this.card || (h?.t === "key" && this.card?.t === "key" && h.key === this.card.key && h.soFar === this.card.soFar && h.guards === this.card.guards)) return;
    this.card = h;
    this.told();
  }
  /** The strikes that the follower of a held card may guard as it joins, and the one it is over: lit as for a fish that is held. */
  guards(g: { readonly may: readonly StrikeRef[]; readonly over: StrikeRef | null } | null): void {
    if (this.scene === null) return;
    this.scene.guards = g;
    this.draw();
  }
  /** A card let go on a strike: whom it brings is told to guard there once it stands in the water (water.tsx). */
  sent: { readonly card: number; readonly guards: StrikeRef } | null = null;
  /** What is in the hand and what it would do where it is, the same object while that is unchanged: the page is drawn again only when it changes. */
  held = (): Held | null => {
    const h = this.scene?.hand ?? null, shield = this.scene?.shield ?? null;
    if (shield !== null) {
      if (this.fish?.t !== "fish" || this.fish.follower !== shield.id || !sameOrder(this.fish.order, shield.order)) this.fish = { t: "fish", follower: shield.id, order: shield.order };
    } else if (h === null) this.fish = null;
    else if (h.does !== null) {
      // Over the hand, or its Act's button, it is asked as that key; where the Act must first be told what it names, the turn stands as it is.
      const key = (h.does === "rise" ? riseKey : actKey)(this.scene!.fish(h.id)?.view ?? null);
      if (key === null) return (this.fish = null);
      if (this.fish?.t !== "key" || this.fish.key !== key) this.fish = { t: "key", key };
    } else {
      const order = this.put(h.id, h.order);
      if (this.fish?.t !== "fish" || this.fish.follower !== h.id || !sameOrder(this.fish.order, order)) this.fish = { t: "fish", follower: h.id, order };
    }
    return this.fish ?? this.card;
  };
  mathOn = (): boolean => this.math;
  setMath(on: boolean): void {
    this.math = on;
    try {
      globalThis.localStorage?.setItem(MATH_KEY, on ? "on" : "off");
    } catch {
      // A browser that keeps nothing: it is on for as long as the page stands.
    }
    this.told();
  }

  /**
   * Says a few words at a place: why a card or a fish was refused (Pelagic's screen, 2026-12-22: both went back without one). It answers one
   * move, so it goes with the next press or key, and by itself after a moment. `stays`: for as long as she holds it there.
   */
  say(text: string, on: Word["on"], p: Pt, stays = false): void {
    this.hush();
    this.word = { id: ++this.words, text, on, x: p.x, y: p.y };
    this.told();
    if (stays) return;
    this.later = setTimeout(this.hush, WORD_MS);
    for (const e of PRESSES) globalThis.window?.addEventListener(e, this.hush, true);
  }
  /** What is said still, or is about to be. */
  private later: ReturnType<typeof setTimeout> | undefined;
  /** Says why she may not let go what she holds where it is: `stays` for as long as it is held there. */
  private refuses(s: Scene, h: Pick<Hand, "id" | "x" | "y" | "refused">, stays: boolean): void {
    if (h.refused === null) return;
    this.say(h.refused === "act" || h.refused === "rise" ? sentence(s.fish(h.id)?.[h.refused]?.why) : REFUSED[h.refused === "empty" && s.board.food.now > 0 ? "taken" : h.refused], "water", { x: h.x, y: h.y - 58 }, stays);
  }
  /** Why one of hers does not go where a key would have it, said at it: what it is told when it is carried there. */
  denies(id: number, to: OrderChoice["kind"] | "rise"): void {
    const s = this.scene;
    const f = s?.fish(id);
    const a = f === undefined ? undefined : s!.actor(f.fig);
    if (s === null || f === undefined || a === undefined) return;
    const { zone, food, H } = s.m;
    const way = ([...s.lanes.values()][0]?.way ?? [...s.next.values()][0])?.way;
    const there: Readonly<Record<typeof to, Pt | null>> = { s: { x: zone.cx, y: zone.cy }, e: { x: food.x - 80, y: food.y }, g: way === undefined ? null : along(way, way.len * 0.6), w: null, rise: { x: food.x - 80, y: H + 80 } };
    const p = there[to];
    this.refuses(s, { id, x: a.x, y: a.y, refused: p === null ? null : refusedAt(s, p, f) }, false);
  }
  said = (): Word | null => this.word;
  /** Where a card was let go last, in the page's units (hand.tsx `useEnterFrom`). */
  letGo: Point | null = null;
  /** The card let go in the open water while it still wants something named: END TURN says that it has not been played (unmade.tsx). */
  tried: number | null = null;
  private under: readonly Laying[] = [];
  laying = (): readonly Laying[] => this.under;
  /** The source `to` says sets out (beats.tsx `lays`): from where its card was let go, or from the pile it comes out of. */
  lays(to: string, secs: number): void {
    const [card, zone, colours] = to.split("|");
    const pile = zone === "hand" ? null : designRect(globalThis.document?.querySelector(`[data-zone="${zone}"]`) ?? null);
    const from = pile === null ? this.letGo : { x: pile.x + pile.w / 2, y: pile.y + pile.h / 2 };
    if (from === null) return;
    const it: Laying = { id: ++this.words, card: Number(card), colours: colours!.split(",") as Colour[], from, ms: secs * 1000 };
    this.under = [...this.under, it];
    this.told();
    setTimeout(() => {
      this.under = this.under.filter((x) => x !== it);
      this.told();
    }, it.ms + LAID_MS);
  }

  private inked: readonly Wrung[] = [];
  wrung = (): readonly Wrung[] => this.inked;
  /** Her ink draws in the cards it is made of (beats.tsx `ink`): the last of them was let go just now, the others stood in her arms. */
  wrings(cards: string, secs: number): void {
    const all = cards.split("+");
    const its = all.map((c, i): Wrung => ({ id: ++this.words, card: Number(c.split(":")[0]), i, of: all.length, from: i === all.length - 1 ? this.letGo : null, ms: secs * 1000 }));
    this.inked = [...this.inked, ...its];
    this.told();
    setTimeout(() => {
      this.inked = this.inked.filter((x) => !its.includes(x));
      this.told();
    }, secs * 1000 + GONE_MS);
  }

  hush = (): void => {
    clearTimeout(this.later);
    for (const e of PRESSES) globalThis.window?.removeEventListener(e, this.hush, true);
    if (this.word === null) return;
    this.word = null;
    this.told();
  };
  /** What she holds is refused no longer where it is, or no longer held: what was said of it there goes. */
  private forgives(h: Hand): void {
    if (h.refused === null) return;
    h.refused = null;
    h.no = 0;
    this.hush();
  }

  /** The water the lesson has just let go of: who is in the next one too comes from where it was there. */
  private was: Scene | null = null;
  /** Where the page has the keepsake, in the water's units; as it does something it jumps there. */
  private keptAt(key: string, does = false): Pt | null {
    const [el, water] = typeof document === "undefined" ? [null, null] : [document.querySelector(`[data-kept="${key}"]`), document.querySelector('[data-region="water"]')];
    if (el === null || water === null || this.scene === null) return null;
    if (does) {
      el.animate([{ transform: "none" }, { transform: "scale(1.5) rotate(-9deg)", offset: 0.25 }, { transform: "scale(.94) rotate(4deg)", offset: 0.6 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
      // One of a phone's bunch comes out of it a moment: which it is (phone-line.tsx).
      document.querySelector(`[data-out="${key}"]`)?.animate([{ opacity: 0, transform: "translateX(-30px) scale(.4)" }, { opacity: 1, transform: "none", offset: 0.16 }, { opacity: 1, transform: "none", offset: 0.8 }, { opacity: 0, transform: "none" }], { duration: 1100, easing: "ease-out" });
    }
    const [r, w, k] = [designRect(el), designRect(water), this.scene.m.k];
    return { x: (r.x + r.w / 2 - w.x) / k, y: (r.y + r.h / 2 - w.y) / k };
  }

  /** A place of the page's a keepsake gives something to, in the water's units, for it to be seen there: a card in her hand (works.ts `GIVEN`), which gives a little. */
  private cardAt(uid: number): Pt | null {
    const [el, water] = typeof document === "undefined" ? [null, null] : [document.querySelector(`[data-card-uid="${uid}"][data-card-zone="hand"]`), document.querySelector('[data-region="water"]')];
    if (el === null || water === null || this.scene === null) return null;
    const [r, w, k] = [designRect(el), designRect(water), this.scene.m.k];
    return { x: (r.x + r.w / 2 - w.x) / k, y: (r.y + r.h * 0.2 - w.y) / k };
  }
  /** Where the mana that comes next comes from, in the page's units: a keepsake, or one of hers. Null: the card let go. */
  springs: Point | null = null;
  private sprung(p: Pt | null): void {
    const water = p === null || typeof document === "undefined" ? null : document.querySelector('[data-region="water"]');
    if (p === null || water === null || this.scene === null) return void (this.springs = null);
    const [w, k] = [designRect(water), this.scene.m.k];
    this.springs = { x: w.x + p.x * k, y: w.y + p.y * k };
  }

  /** The next board is a water of its own, whatever hunt it says it is of (lesson/look.tsx). */
  anew(): void {
    this.was = this.scene ?? this.was;
    this.scene = null;
  }

  /** The page's board, laid for its stage: the scene takes it, and the stage draws. `atOnce`: a player who asked for no replays meets everyone in their places. */
  show(board: Board, m: Measure, may: May, put: Put, atOnce = false): void {
    this.put = put;
    let s = this.scene;
    if (s === null || !sameHunt(s.board, board)) {
      this.spots.clear();
      s = this.scene = new Scene(board, m, this.spots);
      s.lays = (to, secs) => this.lays(to, secs);
      s.wrings = (cards, secs) => this.wrings(cards, secs);
      s.keptAt = (key, does) => this.keptAt(key, does);
      s.cardAt = (uid) => this.cardAt(uid);
      s.springs = (p) => this.sprung(p);
      s.owes = () => this.told();
      s.settle();
      if (!atOnce && this.on && this.was !== null) {
        setsOut(s, this.was);
        this.was = null;
      } else if (!atOnce && diving()) {
        s.dive();
        // The dark a boss comes out of falls with the page, under the picture of the one that goes: no bright water before it.
        if (board.nears) s.dusks = s.clock;
      }
    } else {
      if (s.m.W !== m.W || s.m.H !== m.H || s.m.k !== m.k || s.m.hunter.y !== m.hunter.y) s.measure(m);
      else s.m = m;
      if (s.board !== board) {
        const had = new Set(s.actors.keys());
        s.set(board);
        if (this.mute?.till === null && !atOnce) comeIn(s, had);
        if (atOnce && s.hand === null) s.settle();
      }
    }
    if (!atOnce && (board.hunter?.boss === true ? this.awaited : diving())) s.meets();
    if (board.hunter !== null) {
      this.awaited = false;
      s.dusks = null;
    }
    // After those that swim in: the rest come from where they were.
    if (!atOnce && this.was !== null) s.ebb(this.was);
    this.was = null;
    this.on = false;
    if (this.mute !== null) {
      this.mute.till ??= s.clock + this.mute.secs;
      if (atOnce) this.speaks();
    }
    const quiet = this.mute?.all === true;
    if (quiet && !s.quiet) s.hush = 1;
    s.quiet = quiet;
    s.glances = this.glances;
    this.looks();
    s.may = may;
    if (s.shield !== null && (!board.planning || !board.fish.some((f) => f.id === s.shield!.id))) this.dropShield(true);
    if (s.hand !== null && (!board.planning || !board.fish.some((f) => f.id === s.hand!.id))) {
      this.forgives(s.hand);
      s.hand = null;
      tips.quiet(false);
    }
    this.draw();
  }

  /** The fight's page is gone. */
  leave(): void {
    if (this.scene?.hand != null) tips.quiet(false);
    this.dropShield(true);
    this.scene = null;
    this.speaks();
    this.risen = 0;
    this.coming = null;
    this.awaited = false;
    this.card = null;
    this.spots.clear();
    this.hush();
  }

  /** An element of the page that rides on the stage at the pin named `key`. */
  pin = (key: string) => (el: HTMLElement | null): void => {
    if (el === null) this.pinned.delete(key);
    else this.pinned.set(key, el);
  };

  // ---- the stage's side

  /** The hand's floor, which goes into the dark with the water (../ground.tsx). */
  floor: HTMLElement | null = null;

  /** What the page paints into the water beside the scene, a frame at a time: Maren's arms (../ink.tsx). */
  painter: { under(g: CanvasRenderingContext2D, s: Scene, act: Act): void } | null = null;
  onStage(draw: (() => void) | null): void {
    this.stage = draw;
  }
  draw(): void {
    this.stage?.();
  }
  /** Puts every pinned element where its animal is now. */
  ride(): void {
    this.looks();
    const s = this.scene;
    if (s === null || this.pinned.size === 0) return;
    const at = livePins(s);
    // They give to a blow as the picture does.
    const give = givenBy(s.blows);
    for (const [key, el] of this.pinned) {
      const p = at.get(key);
      if (p === undefined) continue;
      put(el, { ...p, x: p.x + give.x / s.m.k, y: p.y + give.y / s.m.k }, s.m.k);
      this.layers(el, el.style.transform, s.clock);
    }
  }
  /**
   * What rides has a layer of its own while it moves: without one the page's own, every card of the hand with it, is painted
   * anew at each of its steps, and some fish never lie still. Once it rests its words are the page's again.
   */
  private readonly rode = new WeakMap<HTMLElement, { readonly at: string; readonly since: number | null }>();
  private layers(el: HTMLElement, at: string, clock: number): void {
    const was = this.rode.get(el);
    if (was !== undefined && was.at !== at) {
      if (was.since === null) el.style.willChange = "transform";
      this.rode.set(el, { at, since: clock });
    } else if (was === undefined || (was.since !== null && clock - was.since > 0.3)) {
      el.style.willChange = "";
      this.rode.set(el, { at, since: null });
    }
  }

  // ---- the hand

  /** Takes a fish up at `p`, in the stage's units. `stuck`: by a tap, a click or a key, to be put down by the next. */
  take(id: number, p: Pt | null, o: { readonly touch: boolean; readonly stuck: boolean }): void {
    const s = this.scene;
    const f = s?.fish(id);
    const a = f === undefined ? undefined : s?.actor(f.fig);
    if (s === null || s === undefined || f === undefined || a === undefined || !s.board.planning) return;
    const at = p ?? { x: a.x, y: a.y - 14 };
    this.hush();
    s.hand = { id, x: at.x, y: at.y, order: f.order, does: null, told: f.order, side: this.spots.get(id)?.side ?? 1, no: 0, refused: null, since: s.clock, touch: o.touch, stuck: o.stuck };
    s.hover = null;
    s.touched = s.clock;
    // The water says it all while a fish is in the hand: no card of words opens over it.
    tips.quiet(true);
    this.told();
    this.draw();
  }

  /** Takes the shield of one that strikes or eats up by itself (shield.ts): he goes on with that wherever it is let go. */
  takeShield(id: number, o: { readonly touch: boolean; readonly stuck: boolean }): void {
    const s = this.scene;
    const f = s?.fish(id), x = s?.shields.get(id);
    if (s === null || f === undefined || x === undefined || !s.board.planning) return;
    this.hush();
    s.shield = { id, x: x.x, y: x.y, order: f.order, told: f.order, touch: o.touch, stuck: o.stuck };
    s.hover = null;
    s.touched = s.clock;
    tips.quiet(true);
    if (o.stuck) globalThis.window?.addEventListener("keydown", this.putBack, true);
    this.told();
    this.draw();
  }
  /** Whether a click has a shield up, which the next press puts down. */
  shieldUp = (): boolean => this.scene?.shield?.stuck === true;
  /** Where a shield is now, in the water's units. */
  shieldAt = (id: number): Pt | null => this.scene?.shields.get(id) ?? null;
  private readonly putBack = (): void => void this.dropShield(true);
  private carryShield(s: Scene, p: Pt): void {
    const h = s.shield!;
    h.x = Math.max(20, Math.min(s.m.W - 20, p.x));
    h.y = Math.max(20, Math.min(s.m.H - 20, p.y));
    s.touched = s.clock;
    const ref = strikeUnder(s, h, h);
    const order: OrderChoice = ref === null ? actOf(h.told) : { ...actOf(h.told), guards: ref };
    if (!sameOrder(order, h.order)) {
      h.order = order;
      this.told();
    }
    this.draw();
  }
  /** Lets it go: before the strike it is at, or, with none there, back to the one whose it is, who then guards nothing. */
  private dropShield(back: boolean): Dropped | null {
    const s = this.scene;
    const h = s?.shield ?? null;
    globalThis.window?.removeEventListener("keydown", this.putBack, true);
    if (s === null || h === null) return null;
    s.shield = null;
    tips.quiet(false);
    this.told();
    this.draw();
    return back ? null : { fish: h.id, order: h.order, does: null, refused: false };
  }

  /** Carries it to `p`. `finger`: where the pointer itself is, which may be over the hand, below the water. */
  carry(p: Pt, finger: Pt = p): void {
    const s = this.scene;
    if (s !== null && s.shield !== null) return this.carryShield(s, p);
    const h = s?.hand ?? null;
    const f = h === null ? undefined : s!.fish(h.id);
    if (s === null || h === null || f === undefined) return;
    const { m } = s;
    h.x = Math.max(48, Math.min(m.W - 48, p.x));
    h.y = Math.max(30, Math.min(m.H - 44, p.y));
    s.touched = s.clock;
    const was = h.order;
    const did = h.does;
    const there = placeAt(s, h, f, was, finger);
    const why = h.refused;
    h.refused = refusedAt(s, h, f, finger);
    // Where it is refused, and where no place is near, it takes no order, the one it last passed over neither: let go, it
    // goes back (the owner's rule for all that is carried, 2026-12-24: "Let go anywhere else, it goes home").
    const now = h.refused === null && there !== null ? there : { order: h.told, side: h.side, does: null };
    h.does = now.does;
    h.order = now.order;
    h.side = now.side;
    // From one place it may not go straight into another, each with its own reason: a new one led over the seabed down to the
    // hand said nothing there (a stranger, 2026-12-23: "she stays, no message"). And by the reason, not by how far it is
    // shaken still (`no`, which runs out in half a second): what was said over the food stood on for good (another, the same day).
    if (h.refused !== why) {
      this.hush();
      h.no = h.refused === null ? 0 : 1;
      if (h.refused !== null) {
        carries(s, h);
        // Held there it is said before it is let go, and not to one only on its way across (a stranger's whole run,
        // 2026-12-23, of a new fish and of a ghost led to the food: "goes back; no word").
        this.later = setTimeout(() => this.refuses(s, h, true), HELD_MS);
      }
    }
    if (h.does !== did || now.order.kind !== was.kind || now.order.guards !== was.guards) this.told();
    this.draw();
  }

  /** Holds the fish over a place named, as a key or a pointer over its button does: an order's, or the hand. */
  over(to: OrderChoice | "rise"): void {
    const s = this.scene;
    const h = s?.hand ?? null;
    if (s === null || h === null) return;
    h.does = to === "rise" ? "rise" : null;
    const order = to === "rise" ? h.told : to;
    const p = to === "rise" ? s.places.get("rise") : [...s.places.values()].find((q) => (order.kind === "g" ? q.key === `g>${order.guards}` : order.kind === "e" ? q.key === "bed" : q.key === order.kind));
    h.order = order;
    this.forgives(h);
    if (p !== undefined && !(h.does === null && h.order.kind === "s" && s.fish(h.id)?.order.kind === "s")) {
      h.x = p.cx + (h.does === null && order.kind === "e" ? -90 : 0);
      h.y = p.cy;
    }
    this.told();
    this.draw();
  }

  /** Lets go: where it is, its order, or its Act or its Rise at once; or, `back`, where it was. Gives what it was let go to do, or null for nothing. */
  drop(back = false): Dropped | null {
    const s = this.scene;
    if (s !== null && s.shield !== null) return this.dropShield(back);
    const h: Hand | null = s?.hand ?? null;
    if (s === null || h === null) return null;
    s.hand = null;
    tips.quiet(false);
    if (back) this.forgives(h);
    const a = s.actor(`f${h.id}`);
    if (!back) {
      if (h.refused !== null) {
        carries(s, h);
        this.refuses(s, h, false);
      }
      // One that strikes and is given a guard beside it strikes from where it was.
      if (h.does === null && !(h.order.kind === "g" && this.put(h.id, h.order).kind !== "g")) this.spots.set(h.id, spotAt(s, h, h.side, ++this.count));
      if (a !== undefined) s.bits.push({ kind: "ring", x: a.x, y: a.y, vx: 0, vy: 0, r: a.w * 0.42, life: 0.5, age: 0 });
    }
    this.told();
    this.draw();
    return back ? null : { fish: h.id, order: h.does === null ? this.put(h.id, h.order) : h.order, does: h.does, refused: h.refused !== null };
  }

  /**
   * What a fish's Act sends: its key, or, where it must first be told what it names, that it waits for that (`Local.act`;
   * the water rings what it may name). Null where it has none or cannot now, and then the water says why. For the key `t`,
   * the button and the page's own reader alike.
   */
  act(id: number): Input<Msg> | null {
    const f = this.scene?.fish(id);
    if (f === undefined || f.act === null) return null;
    const a = this.scene!.actor(f.fig);
    if (!f.act.can) {
      if (a !== undefined) this.say(sentence(f.act.why), "water", { x: a.x, y: a.y - 58 });
      return null;
    }
    const key = actKey(f.view);
    return key === null ? { kind: "local", msg: { t: "act", follower: id } } : { kind: "act", key };
  }

  private glances = false;
  glancing = (): boolean => this.glances;
  /** The next turn's strikes stand in the water in place of this one's, for as long as she looks at them. */
  glance(on: boolean): void {
    if (this.glances === on) return;
    this.glances = on;
    if (this.scene !== null) this.scene.glances = on;
    this.told();
    this.draw();
  }

  hover(id: number | null): void {
    const s = this.scene;
    if (s === null || s.hover === id) return;
    s.hover = id;
    s.touched = s.clock;
    this.draw();
  }

  /** The guest the pointer is on, on somebody's back: it comes forward. */
  look(id: number | null): void {
    const s = this.scene;
    if (s === null || s.looked === id) return;
    s.looked = id;
    this.draw();
  }
}

/** Stands an element's middle at a pin, `k` pixels to a unit. */
export function put(el: HTMLElement, p: Pin, k: number): void {
  el.style.transform = placed(p, k);
  if (p.fade !== undefined) el.style.opacity = String(Math.round(Math.max(0, Math.min(1, p.fade)) * 100) / 100);
  if (p.z !== undefined) el.style.zIndex = String(3 + p.z * 5);
}
export const placed = (p: Pin, k: number): string => `translate(${(p.x * k).toFixed(1)}px, ${(p.y * k).toFixed(1)}px) translate(-50%, -50%)${(p.rot ?? 0) > 0.01 ? ` rotate(${p.rot!.toFixed(3)}rad)` : ""}`;

/** The one fight on the page. */
export const live = new Live();
