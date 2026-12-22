// The toy as it is played: the fight, the steps that can be taken back, the card in the hand and what it would do where
// it is, and the turn as it plays out. The page (page.tsx) draws it and hands it the pointer; a toy gives it its rule
// (`Toy`). No clock of its own: `tick` is told the time by the stage.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import type { Figure } from "../../client/board/cast.ts";
import { live } from "../../client/board/live.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import type { OrderChoice } from "../../client/shape.tsx";
import type { ReactNode } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { View } from "./board.ts";
import { viewOf } from "./board.ts";
import { cardDef } from "./cards.ts";
import type { Ended, Fight, Fish, Happened, Held, Run } from "./fight.ts";
import { canPlay, endTurn, figOf, playCard } from "./fight.ts";

/** Where a card may be let go, and what it does there. `key`: the same way again is not worked out again. `word`: what UNDO says it takes back. */
export type Way<X> = {
  readonly key: string;
  readonly word: string;
  readonly run: () => Run<X>;
  /** How long the page waits before what happened is played, in seconds: the toy's own moment (`Table.playing`). */
  readonly lead?: number;
  /** Shown, but not yet for good: the numbers stay what they are. */
  readonly hint?: boolean;
  /** Where whoever joins comes from; else from under the card. */
  readonly from?: Pt;
  /** Let go here, it is where it was: nothing has happened, and there is nothing to take back. */
  readonly stays?: boolean;
};
/** Where a card stands that is not in the hand: its middle in the stage's units, its size (1 is 120 by 170 of the page's pixels: hand.tsx `CARD`), its turn. */
export type Pose = Pt & { readonly s: number; readonly rot: number; readonly alpha?: number; /** Still in her hand as it is there: it follows the pointer as closely as any, and casts its shade. */ readonly close?: true };
export type G = CanvasRenderingContext2D;

export type Toy<X> = {
  /** Its folder's name. */
  readonly name: string;
  readonly backdrop: string;
  readonly start: () => Fight<X>;
  /** What a card held at `at` would do: asked first. `undefined`: as any card (laid, cast, joining); null: nothing. */
  readonly over?: (t: Table<X>, card: Held, at: Pt) => Way<X> | null | undefined;
  /** Cards out of the hand and not spent (in an arm): drawn, and dragged as any other. */
  readonly out?: (f: Fight<X>) => readonly Held[];
  readonly poseOf?: (t: Table<X>, uid: number) => Pose | null;
  /** The fight with a card put back in the hand from where `out` had it. */
  readonly back?: (f: Fight<X>, uid: number) => Fight<X>;
  /** The fight as END TURN takes it, and as her next turn starts. */
  readonly closing?: (f: Fight<X>) => Fight<X>;
  readonly opening?: (f: Fight<X>) => Fight<X>;
  /** Every frame, once the scene has moved, before anything is drawn. */
  readonly tick?: (t: Table<X>, s: Scene, dt: number) => void;
  /** Painted over the water and under the animals; over the animals; and over the numbers and the cards. In the stage's units. */
  readonly under?: (g: G, s: Scene, t: Table<X>) => void;
  readonly over_?: (g: G, s: Scene, t: Table<X>) => void;
  readonly front?: (g: G, s: Scene, t: Table<X>) => void;
  /** An animal's figure changed, or with others over it, or null to leave it to the toy's own painters. */
  readonly figure?: (a: Actor, fig: Figure, s: Scene) => Figure | readonly Figure[] | null;
  /** A follower that may take an order its body would not say: false forbids it. */
  readonly may?: (f: Fight<X>, id: number, o: OrderChoice) => boolean;

  // For a toy whose rule reaches into the turn itself. All may be left out.
  /** END TURN by the toy's own rules, in place of the base's (fight.ts `endTurn`): what is shown and what is played. */
  readonly end?: (f: Fight<X>) => Ended<X>;
  /** The fight with an order given, where an order means more here than the base knows; undefined: as any. */
  readonly order?: (f: Fight<X>, id: number, o: OrderChoice) => Fight<X> | undefined;
  /** Whether it may take an order, asked before the base is; undefined leaves it to the base. */
  readonly allows?: (f: Fight<X>, id: number, o: OrderChoice) => boolean | undefined;
  /** The board as it is shown, with what the toy puts on it. `f`: the fight it is of. */
  readonly view?: (t: Table<X>, v: View, f: Fight<X>) => View;
  /** Told of each thing as it plays out. */
  readonly sees?: (t: Table<X>, e: Happened, s: Scene) => void;
  /** The power of each strike of a creature, in its plate; what is said in its plate after its numbers; and the page's own layer over everything but `front`. */
  readonly times?: (t: Table<X>, fig: FigureId) => readonly number[];
  readonly tail?: (t: Table<X>, fig: FigureId, v: View) => ReactNode;
  /** How what a way did plays out, in place of one thing after another (`score`); the next card taken hold of ends it at once. */
  readonly play?: (t: Table<X>, way: Way<X>, from: Fight<X>, run: Run<X>) => { readonly cues: Cue[]; readonly end: number } | undefined;
  /** What a follower in the hand would do where it is, asked before the water is (client/board/hold.ts); undefined: as any. */
  readonly place?: (t: Table<X>, id: number, at: Pt) => OrderChoice | undefined;
  /** The food's numbers, now and after this turn, and where they stand; undefined: the fight's own, under the heap. */
  readonly food?: (t: Table<X>, v: View, m: Measure) => { readonly now: number; readonly after: number; readonly at?: Pt } | undefined;
  /** How far over a follower one may still take hold of it: what it carries. */
  readonly above?: (t: Table<X>, fig: FigureId) => number;
  /** A follower let go over the cards' band: the fight after it; null: it may not. */
  readonly home?: (f: Fight<X>, id: number) => Fight<X> | null;
  /** Where a card that comes to the hand comes from; null: the deck. */
  readonly bornAt?: (t: Table<X>, uid: number) => Pose | null;
  /** Her water laid otherwise: more room behind Maren. */
  readonly lays?: (m: Measure) => Measure;
  /** How many empty places her hand keeps open at its end (`Table.room` says where), and whether a card of it will not stay. */
  readonly room?: (t: Table<X>) => number;
  readonly leaves?: (t: Table<X>, uid: number) => boolean;
  readonly page?: (p: { readonly table: Table<X>; readonly view: View; readonly water: Rect; readonly measure: Measure }) => ReactNode;
};

export type InHand<X> = { readonly card: Held; /** Where it was taken from: the hand, or out of an arm. */ readonly from: "hand" | "out"; at: Pt; readonly touch: boolean; way: Way<X> | null; run: Run<X> | null; readonly since: number };
/** What plays out now: what the way was, since when, and what is still to come. */
export type Playing<X> = { readonly key: string; readonly from: Fight<X>; readonly to: Fight<X>; readonly events: readonly Happened[]; readonly passed: readonly Fish[]; readonly since: number; lives: { maren: number; hunter: number; food: number }; readonly cues: Cue[]; readonly end: number; /** The toy's own (`Toy.play`). */ readonly own?: true };
/** Something that happens `at` seconds after it was let go. */
export type Cue = { readonly at: number; readonly run: (s: Scene) => void };

/** The beats' lengths, in ms (client/beats.tsx). */
const MS = { eat: 210, lunge: 380, land: 340, die: 90, hunt: 60, wind: 520, struck: 260, home: 160, over: 700 } as const;
/** How much faster a press makes what plays. */
const FAST = 3.2;

export class Table<X = unknown> {
  readonly toy: Toy<X>;
  fight: Fight<X>;
  past: { readonly f: Fight<X>; readonly word: string }[] = [];
  held: InHand<X> | null = null;
  playing: Playing<X> | null = null;
  /** The last thing done, for a toy's painter: its way's key, and when. */
  did: { readonly key: string; readonly at: number } | null = null;
  /** The toy's own clock, in seconds: it runs with the stage. */
  clock = 0;
  measure: Measure | null = null;
  /** The card a tap has raised to be read, on a phone. */
  raised: number | null = null;
  /** The card that is looked at and not held, and where it stands: under a mouse, or raised by a tap. */
  looked: { readonly card: Held; readonly at: Pt } | null = null;
  /** The places her hand keeps open at its end (`Toy.room`): each one's middle in the stage's units, and its size as a card's. */
  room: readonly (Pt & { readonly s: number })[] = [];
  /** The follower in the hand that is over the cards' band, where the toy takes it (`Toy.home`). */
  homing: number | null = null;
  private fast = 1;
  private view: { readonly key: readonly unknown[]; readonly v: View } | null = null;
  private readonly pages = new Set<() => void>();
  private count = 0;

  constructor(toy: Toy<X>) {
    this.toy = toy;
    this.fight = toy.start();
    live.subscribe(() => this.tell());
  }

  subscribe = (fn: () => void): (() => void) => {
    this.pages.add(fn);
    return () => this.pages.delete(fn);
  };
  version = (): number => this.count;
  tell(): void {
    this.count++;
    for (const fn of [...this.pages]) fn();
  }

  // ---- what is shown

  /** The board now: the fight, or as the held card or fish would leave it, or what plays out. */
  shown(): View {
    const { playing: p, held: h } = this;
    const fish = live.held();
    const key = [this.fight, p, p?.lives, h?.run, h?.way?.hint, fish, this.homing];
    if (this.view !== null && key.every((x, i) => x === this.view!.key[i])) return this.view.v;
    let v: View;
    let of: Fight<X>;
    const end = this.toy.end as ((f: Fight) => Ended<unknown>) | undefined;
    if (p !== null) v = viewOf((of = p.key === "end" ? p.from : p.to), { was: p.from, events: p.events, passed: p.passed, playing: true, lives: p.lives, end });
    else if (h?.run != null && h.way?.hint !== true && h.way?.stays !== true) v = viewOf((of = this.ending(h.run.f)), { was: this.fight, events: h.run.events, passed: h.run.passed, end });
    else {
      const [id, kind, guards] = fish.split("|");
      const o: OrderChoice = kind === "g" ? { kind, guards: guards === "h" ? "h" : Number(guards) } : { kind: kind as OrderChoice["kind"] };
      const f = fish === "" ? this.fight : this.ordered(Number(id), o);
      // Once it is over, whoever fell stays where it fell: the scene lets nobody rise while a turn plays.
      v = viewOf((of = this.ending(f)), { end, playing: this.fight.over !== null });
    }
    v = this.toy.view?.(this, v, of) ?? v;
    this.view = { key, v };
    return v;
  }
  /** The fight with this order given. */
  private ordered = (id: number, o: OrderChoice): Fight<X> => this.toy.order?.(this.fight, id, o) ?? withOrder(this.fight, id, o);
  private ending = (f: Fight<X>): Fight<X> => this.toy.closing?.(f) ?? f;
  /** What the held card would do, seen but not yet promised (`Way.hint`). */
  hint(): Run<X> | null {
    return this.held?.way?.hint === true ? this.held.run : null;
  }
  /** Whether anything may be done now: what plays out the toy's own way waits for nobody (`finish`). */
  get resting(): boolean {
    return (this.playing === null || this.playing.own === true) && this.fight.over === null;
  }

  // ---- the steps

  /** A step taken for good: it can be taken back until END TURN. */
  private step(word: string, f: Fight<X>): void {
    this.past.push({ f: this.fight, word });
    this.fight = f;
  }
  undo(): void {
    if (this.fight.over === null) this.finish();
    if (this.playing !== null) return;
    const was = this.past.pop();
    if (was === undefined) return;
    this.held = null;
    this.raised = null;
    this.fight = was.f;
    this.did = { key: "undo", at: this.clock };
    this.tell();
  }
  again(): void {
    this.playing = null;
    this.held = null;
    this.raised = null;
    this.past = [];
    this.fight = this.toy.start();
    this.did = null;
    this.tell();
  }
  /** Gives a follower its order (client/board/live.ts `drop`). */
  order(id: number, o: OrderChoice): void {
    const own = this.toy.order?.(this.fight, id, o);
    const x = this.fight.fish.find((q) => q.id === id);
    if (own === this.fight || (own === undefined && (x === undefined || (x.order.kind === o.kind && x.order.guards === o.guards)))) return;
    this.step((x ?? own!.fish.find((q, i) => q !== this.fight.fish[i]))?.name ?? "", own ?? withOrder(this.fight, id, o));
    this.tell();
  }
  /** A follower let go over the cards' band (`Toy.home`). */
  sendHome(id: number): void {
    this.homing = null;
    const f = this.toy.home?.(this.fight, id) ?? null;
    if (f === null || f === this.fight) return;
    this.step(this.fight.fish.find((q) => q.id === id)!.name, f);
    this.tell();
  }
  may = (id: number, o: OrderChoice): boolean => {
    const own = this.resting ? this.toy.allows?.(this.fight, id, o) : undefined;
    if (own !== undefined) return own;
    const x = this.fight.fish.find((q) => q.id === id);
    if (x === undefined || !this.resting || this.toy.may?.(this.fight, id, o) === false) return false;
    if (o.kind === "t") return false;
    return o.kind === "w" || o.kind === "g" || !x.fresh;
  };

  // ---- a card in the hand

  take(card: Held, from: "hand" | "out", at: Pt, touch: boolean): void {
    if (!this.resting) return;
    this.held = { card, from, at, touch, way: null, run: null, since: this.clock };
    if (live.scene !== null) live.scene.touched = live.scene.clock;
    this.tell();
  }
  /** Carries it to `at`, or, with null, back over the hand, where it would do nothing. */
  carry(at: Pt, home: boolean): void {
    const h = this.held;
    if (h === null) return;
    h.at = at;
    const way = home ? null : this.wayAt(h.card, h.from, at);
    if (way?.key === h.way?.key) return;
    h.way = way;
    h.run = way?.run() ?? null;
    if (live.scene !== null) live.scene.enterFrom = h.run === null ? null : (way?.from ?? at);
    this.tell();
  }
  private wayAt(card: Held, from: "hand" | "out", at: Pt): Way<X> | null {
    const own = this.toy.over?.(this, card, at);
    if (own !== undefined) return own;
    // A card out of an arm goes back to the hand first, and is played from there.
    const f = from === "out" ? (this.toy.back?.(this.fight, card.uid) ?? this.fight) : this.fight;
    if (!canPlay(f, card)) return null;
    const def = cardDef(card.key);
    const on = def.aim === undefined ? null : this.under(at, def.aim);
    if (def.aim !== undefined && on === null) return null;
    return { key: `play:${card.uid}:${on ?? ""}`, word: def.name, run: () => playCard(f, card.uid, on) };
  }
  /** Who stands under a card: the nearest foe, or follower. */
  under(at: Pt, who: "foe" | "follower"): FigureId | null {
    const s = live.scene;
    if (s === null) return null;
    const ids = who === "foe" ? [figOf(this.fight.hunter), ...this.fight.kin.map(figOf)] : this.fight.fish.map(figOf);
    let best: { readonly id: FigureId; readonly d: number } | null = null;
    for (const id of ids) {
      const a = s.actor(id);
      if (a === undefined) continue;
      const d = Math.hypot((at.x - a.x) / (a.w * 0.5 + 34), (at.y - a.y) / (a.h * 0.5 + 40));
      if (d < 1 && (best === null || d < best.d)) best = { id, d };
    }
    return best?.id ?? null;
  }
  /** Lets it go: what it would do happens, or it goes home. */
  drop(): void {
    const h = this.held;
    if (h === null) return;
    this.held = null;
    if (h.way?.stays === true) this.did = { key: h.way.key, at: this.clock };
    else if (h.way !== null && h.run !== null) this.commit(h.way, h.run);
    else if (h.from === "out" && this.toy.back !== undefined) {
      // Out of an arm and let go anywhere else, it is back in the hand.
      this.step(cardDef(h.card.key).name, this.toy.back(this.fight, h.card.uid));
      this.did = { key: "back", at: this.clock };
    }
    this.tell();
  }
  cancel(): void {
    this.held = null;
    this.tell();
  }
  commit(way: Way<X>, run: Run<X>): void {
    const from = this.fight;
    this.step(way.word, run.f);
    this.did = { key: way.key, at: this.clock };
    const own = this.toy.play?.(this, way, from, run);
    if (own !== undefined) {
      this.fast = 1;
      this.playing = { key: way.key, from, to: run.f, events: run.events, passed: run.passed, since: this.clock, lives: { maren: from.maren.hp, hunter: from.hunter.hp, food: from.food }, ...own, own: true };
      return;
    }
    if (run.events.some((e) => e.t !== "join") || way.lead !== undefined) this.play(way.key, from, run, way.lead ?? 0);
  }

  // ---- the end of the turn, and what plays out

  endTurn(): void {
    if (!this.resting || this.held !== null || live.scene?.hand != null) return;
    this.finish();
    const from = this.ending(this.fight);
    const { f, events } = (this.toy.end ?? endTurn)(from);
    const to = f.over === null ? (this.toy.opening?.(f) ?? f) : f;
    this.past = [];
    this.raised = null;
    this.fight = to;
    this.play("end", from, { f: to, events, passed: [] }, 0);
    this.tell();
  }

  private play(key: string, from: Fight<X>, { f: to, events, passed }: Pick<Playing<X>, "events" | "passed"> & { readonly f: Fight<X> }, lead: number): void {
    const { cues, end } = score(events, lead, (l) => {
      if (this.playing === null) return;
      this.playing.lives = l;
      this.tell();
    }, this.toy.sees === undefined ? undefined : (e, s) => this.toy.sees!(this, e, s));
    this.fast = 1;
    this.playing = { key, from, to, events, passed, since: this.clock, lives: { maren: from.maren.hp, hunter: from.hunter.hp, food: from.food }, cues, end };
  }
  /** A press anywhere puts back the card a tap has raised; one on that card is its own. */
  lower(on: EventTarget | null): void {
    if (this.raised === null || (on instanceof Element && on.closest(`[data-uid="${this.raised}"]`) !== null)) return;
    this.raised = null;
    this.tell();
  }
  /** A press while something plays hurries it. */
  hurry(): void {
    if (this.playing !== null) this.fast = FAST;
  }
  /** What plays out the toy's own way is done at once, for the next card. */
  finish(): void {
    const { playing: p } = this;
    if (p?.own !== true || live.scene === null) return;
    for (const c of p.cues.splice(0)) c.run(live.scene);
    this.playing = null;
    this.tell();
  }
  /** The stage's step: how much of its time has gone, hurried or not. */
  step_(dt: number): number {
    const d = dt * (this.playing === null ? 1 : this.fast);
    this.clock += d;
    const p = this.playing;
    const s = live.scene;
    // No fish stirs to be noticed while a card is in the hand (client/board/scene.ts `nudge`).
    if (s !== null && this.held !== null) s.touched = s.clock;
    if (p === null || s === null) return d;
    const at = this.clock - p.since;
    while (p.cues.length > 0 && p.cues[0]!.at <= at) p.cues.shift()!.run(s);
    if (at >= p.end) {
      this.playing = null;
      this.tell();
    }
    return d;
  }
}

export const withOrder = <X>(f: Fight<X>, id: number, order: OrderChoice): Fight<X> => ({ ...f, fish: f.fish.map((x) => (x.id === id ? { ...x, order } : x)) });

/** What happened, as the stage's own beats, one after another: the attacks land together, then each foe in its turn. */
function score(events: readonly Happened[], lead: number, tell: (l: Happened["lives"]) => void, see?: (e: Happened, s: Scene) => void): { readonly cues: Cue[]; readonly end: number } {
  const cues: Cue[] = [];
  let at = lead;
  let end = lead;
  const own = (move: string, who: FigureId, ms: number, more: { readonly to?: FigureId; readonly n?: number } = {}): Beat => ({ beat: "own", move, who, ms, ...more });
  const cue = (when: number, run: (s: Scene) => void): void => {
    cues.push({ at: when, run });
    end = Math.max(end, when);
  };
  const beat = (when: number, b: Beat, ms: number): void => {
    cue(when, (s) => s.play(b, ms / 1000));
    end = Math.max(end, when + ms / 1000);
  };
  let landed = 0;
  events.forEach((e, i) => {
    const next = events[i + 1]?.t;
    const lives = (when: number): void => cue(when, () => tell(e.lives));
    if (see !== undefined) cue(at, (s) => see(e, s));
    switch (e.t) {
      case "eat":
        beat(at, own("eat", e.who, MS.eat, { n: e.n }), MS.eat);
        lives(at + 0.12);
        at += MS.eat / 1000 + 0.16;
        return;
      case "lunge":
        beat(at, own("lunge", e.who, MS.lunge, { to: e.to, n: e.n }), MS.lunge);
        if (next !== "lunge") at += MS.lunge / 1000;
        return;
      case "land":
        if (landed++ > 0) at += 0.05;
        beat(at, own("land", e.who, MS.land, { to: e.to, n: e.n }), MS.land);
        lives(at + 0.02);
        if (next === "hunt") at += MS.land / 1000 + 0.1;
        else at += 0.07;
        return;
      case "hurt": {
        cue(at, (s) => {
          const a = s.actor(e.who);
          if (a === undefined) return;
          s.play({ beat: "hit", who: e.who, amount: e.n, blocked: false, by: null }, 0.2);
          if (a.side === "hunt" && e.who === s.board.hunter?.fig) s.drops.push({ x: a.x - a.w * 0.2, y: a.y - a.h * 0.3, s: `−${e.n}`, good: true, age: 0 });
        });
        lives(at + 0.02);
        at += next === "hurt" ? 0.045 : 0.26;
        return;
      }
      case "sink": {
        cue(at + 0.04, (s) => {
          s.play(own("die", e.who, MS.die), MS.die / 1000);
          if (e.food > 0) s.play(own("shed", e.who, 0, { n: e.food }), 0);
        });
        lives(at + 0.3);
        end = Math.max(end, at + 0.9);
        at += next === "sink" ? 0.06 : 0.34;
        if (next === "hunt") at += 0.3;
        return;
      }
      case "food":
        cue(at, (s) => {
          if (e.n > 0) s.shed(s.m.food.x, s.m.food.y - 220, e.n);
          else for (let k = 0; k < -e.n; k++) {
            const q = s.pearls.findLast((x) => !x.gone);
            if (q === undefined) break;
            q.gone = true;
            for (let j = 0; j < 7; j++) s.bits.push({ kind: "bubble", x: q.x + (j % 3) * 8 - 8, y: q.y - j * 14, vx: 0, vy: -170, r: 3 + (j % 3), life: 1.1, age: 0 });
          }
        });
        lives(at + 0.05);
        at += 0.3;
        return;
      case "hunt":
        beat(at, own("hunt", "hero" as FigureId, MS.hunt), MS.hunt);
        at += MS.hunt / 1000;
        return;
      case "wind": {
        beat(at, own("wind", e.who, MS.wind, { to: e.to, n: e.n }), MS.wind);
        at += MS.wind / 1000;
        beat(at, own("struck", e.to, MS.struck, { to: e.who, n: e.n }), MS.struck);
        lives(at + 0.02);
        const home = at + MS.struck / 1000;
        beat(home, own("home", e.who, MS.home), MS.home);
        // Its lane shuts, and its number goes with it.
        lives(home + 0.01);
        at = home + (next === "hurt" || next === "sink" ? -0.14 : MS.home / 1000);
        return;
      }
      case "fell":
        beat(at + 0.15, own("fell", e.who, MS.over), MS.over);
        end += 0.5;
        return;
      case "own":
        at += e.secs;
        return;
      case "join":
        return;
    }
  });
  return { cues: cues.sort((a, b) => a.at - b.at), end: end + 0.12 };
}
