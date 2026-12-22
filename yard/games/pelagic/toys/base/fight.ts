// A made-up fight, small enough to read: Maren, a hunter and its kin, her followers, a hand, and what END TURN does to
// them by the game's own rules (blocks, guards, strikes, food). Pure: a play and the end of the turn are each run on a
// copy, and the same run is what the page shows before she lets go and what then happens, so the two cannot differ.
//
// Left out, since no card here needs it: Through, Beckon, Gape, Sting, dark strikes, a kin that eats or Calls.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { OrderChoice, StrikeRef } from "../../client/shape.tsx";
import type { BlockWhy } from "../../mechanics/types.ts";
import type { CardDef, Colour } from "./cards.ts";
import { COLOURS, cardDef } from "./cards.ts";

/** A card with an identity of its own: `uid` for as long as the fight lasts. */
export type Held = { readonly uid: number; readonly key: string };

export type Fish = {
  readonly id: number;
  /** The card it came from, or null: a fry, a ghost. */
  readonly card: Held | null;
  /** What it is, by its key in cards.ts: its picture, and what it does. */
  readonly key: string;
  readonly name: string;
  readonly art: string;
  power: number;
  toughness: number;
  grown: number;
  /** Power this turn alone. */
  pump: number;
  damage: number;
  fresh: boolean;
  tapped: boolean;
  order: OrderChoice;
};

export type Kin = { readonly uid: number; readonly name: string; readonly art: string; power: number; toughness: number; grown: number; damage: number; tapped: boolean; dazzled: boolean; readonly moves: readonly ("strike" | "wait")[]; at: number };
export type Hunter = { readonly uid: number; readonly name: string; readonly art: string; hp: number; readonly max: number; readonly strikes: readonly number[]; at: number; /** How many of its next strikes are halved. */ dazzled: number };
export type Arrival = Pick<Kin, "name" | "art" | "power" | "toughness" | "moves"> & { readonly grown?: number };
export type Source = { readonly card: Held; readonly colours: readonly Colour[] };

/** The fight, all of it; `X` is what a toy keeps beside it. Plain data, so a copy of it is a step back. */
export type Fight<X = unknown> = {
  readonly key: string;
  turn: number;
  maren: { hp: number; readonly max: number };
  hunter: Hunter;
  kin: Kin[];
  fish: Fish[];
  food: number;
  hand: Held[];
  deck: Held[];
  spent: Held[];
  sources: Source[];
  mana: Record<Colour, number>;
  laid: boolean;
  /** This turn's counts, and this fight's. */
  joined: number;
  tricks: number;
  vented: boolean;
  sunk: number;
  /** Who comes, by turn; past its end, from the start again. */
  readonly arrivals: readonly (readonly Arrival[])[];
  over: "wins" | "dies" | null;
  next: number;
  x: X;
};

/** Something that happened, in its order, with the lives as it left them. The page plays it (play.ts). */
export type Event =
  | { readonly t: "join"; readonly who: FigureId }
  | { readonly t: "eat"; readonly who: FigureId; readonly n: number }
  | { readonly t: "lunge"; readonly who: FigureId; readonly to: FigureId; readonly n: number }
  | { readonly t: "land"; readonly who: FigureId; readonly to: FigureId; readonly n: number }
  | { readonly t: "hurt"; readonly who: FigureId; readonly n: number }
  | { readonly t: "sink"; readonly who: FigureId; readonly food: number }
  | { readonly t: "food"; readonly n: number }
  | { readonly t: "hunt" }
  | { readonly t: "wind"; readonly who: FigureId; readonly to: FigureId; readonly n: number }
  | { readonly t: "fell"; readonly who: FigureId }
  /** A toy's own, told to it as it plays (table.ts `Toy.sees`); what comes after it waits `secs`. */
  | { readonly t: "own"; readonly what: string; readonly who: FigureId; readonly n: number; readonly secs: number };
export type Happened = Event & { readonly lives: { readonly maren: number; readonly hunter: number; readonly food: number } };

export const figOf = (x: { readonly id: number } | { readonly uid: number }): FigureId => ("id" in x ? `f${x.id}` : `e${x.uid}`);
export const HERO = "hero" as FigureId;

export const powerOf = (f: Fish): number => f.power + f.grown + f.pump;
export const toughOf = (f: Fish): number => f.toughness + f.grown - f.damage;
export const kinPower = (k: Kin): number => k.power + k.grown;
export const kinTough = (k: Kin): number => k.toughness + k.grown - k.damage;
export const moveOf = (k: Kin): "strike" | "wait" => k.moves[k.at % k.moves.length]!;
export const strikeOf = (h: Hunter): number => h.strikes[Math.min(h.at, h.strikes.length - 1)]!;

/** How many followers her floor holds. */
export const FLOOR = 6;

/** One thing after another, on a copy of a fight. */
export class Run<X = unknown> {
  readonly f: Fight<X>;
  private readonly first: number;
  readonly events: Happened[] = [];
  /** Who joined and sank again in the same breath: in neither fight, before or after, and still to be seen. */
  readonly passed: Fish[] = [];
  constructor(f: Fight<X>) {
    this.f = structuredClone(f);
    this.first = f.next;
  }
  say(e: Event): void {
    const { f } = this;
    this.events.push({ ...e, lives: { maren: f.maren.hp, hunter: f.hunter.hp, food: f.food } });
  }

  hurtHunter(n: number, say = true): void {
    const { f } = this;
    if (n <= 0) return;
    f.hunter.hp = Math.max(0, f.hunter.hp - n);
    if (say) this.say({ t: "hurt", who: figOf(f.hunter), n });
    if (f.hunter.hp === 0) f.over ??= "wins";
  }
  hurtKin(k: Kin, n: number): void {
    if (n <= 0) return;
    k.damage += n;
    this.say({ t: "hurt", who: figOf(k), n });
  }
  /** The end of it: whoever this left with no health falls. */
  done(): this {
    const { f } = this;
    if (f.over !== null) this.say({ t: "fell", who: f.over === "dies" ? HERO : figOf(f.hunter) });
    return this;
  }
  /** The kin with no toughness left sink. */
  sweep(): void {
    const { f } = this;
    for (const k of f.kin.filter((x) => kinTough(x) <= 0)) {
      f.kin.splice(f.kin.indexOf(k), 1);
      this.shed(figOf(k), Math.min(3, k.toughness));
    }
    for (const x of f.fish.filter((q) => toughOf(q) <= 0)) this.sink(x);
  }
  private shed(who: FigureId, food: number): void {
    this.f.food += food;
    this.say({ t: "sink", who, food });
  }
  sink(x: Fish): void {
    const { f } = this;
    const i = f.fish.indexOf(x);
    if (i < 0) return;
    const def = cardDef(x.key);
    const whole = f.fish.some((y) => cardDef(y.key).wholeFood === true);
    f.fish.splice(i, 1);
    if (x.id >= this.first) this.passed.push(x);
    if (x.card !== null) f.spent.push(x.card);
    f.sunk++;
    this.shed(figOf(x), def.noFood === true ? 0 : whole ? x.toughness + x.grown : Math.min(3, x.toughness));
    for (const y of [...f.fish, x]) cardDef(y.key).sinks?.(this as Run, x, y);
  }
  drop(n: number): void {
    this.f.food += n;
    this.say({ t: "food", n });
  }
  /** Burns up to `n` food: 3 to the hunter for each. */
  vent(n: number): void {
    const { f } = this;
    const burned = Math.min(n, f.food);
    if (burned === 0) return;
    f.food -= burned;
    f.vented = true;
    this.say({ t: "food", n: -burned });
    this.hurtHunter(3 * burned);
  }
  /** Something joins her floor: a card's follower, or a body with no card (`fry`, `ghost`). A seventh does what it does, then a fry sinks for it, or the smallest there is (rules.md 7). */
  join(key: string, card: Held | null = null): Fish {
    const { f } = this;
    const def = cardDef(key);
    const [power, toughness] = def.body ?? [0, 1];
    const x: Fish = { id: f.next++, card, key, name: def.name, art: def.figure ?? def.art, power, toughness, grown: 0, pump: 0, damage: 0, fresh: true, tapped: false, order: { kind: "w" } };
    f.fish.push(x);
    this.say({ t: "join", who: figOf(x) });
    def.joins?.(this as Run, x);
    f.joined++;
    if (f.fish.length > FLOOR) {
      const size = (y: Fish): number => powerOf(y) + toughOf(y);
      this.sink(f.fish.find((y) => y.key === "fry") ?? [...f.fish].sort((a, b) => size(a) - size(b))[0]!);
    }
    return x;
  }
}

// ---- a card played ---------------------------------------------------------------------------------------------------

/** What is left of the mana once a cost is paid, its own colours first and the rest from what there is most of; null: it cannot be. */
export function paid(mana: Fight["mana"], def: CardDef): Fight["mana"] | null {
  const left = { ...mana };
  for (const c of COLOURS) {
    left[c] -= def.cost[c] ?? 0;
    if (left[c] < 0) return null;
  }
  for (let i = 0; i < def.cost.generic; i++) {
    const c = [...COLOURS].sort((a, b) => left[b] - left[a])[0]!;
    if (left[c] <= 0) return null;
    left[c]--;
  }
  return left;
}

/** Whether a card can be played now, for its mana or as the turn's one source. */
export const canPlay = (f: Fight, card: Held): boolean => {
  const def = cardDef(card.key);
  return def.kind === "source" ? !f.laid : paid(f.mana, def) !== null;
};

/** Takes a card out of the hand, on a run. */
export function takeOut(r: Run, uid: number): Held {
  const i = r.f.hand.findIndex((x) => x.uid === uid);
  return r.f.hand.splice(i, 1)[0]!;
}

/** A card played: laid, cast on nobody, or on the foe or follower `on`. */
export function playCard<X>(f: Fight<X>, uid: number, on: FigureId | null): Run<X> {
  const r = new Run(f);
  const card = takeOut(r as Run, uid);
  const def = cardDef(card.key);
  if (def.kind === "source") {
    r.f.sources.push({ card, colours: def.colours });
    r.f.laid = true;
    for (const c of def.colours) r.f.mana[c]++;
    return r;
  }
  r.f.mana = paid(r.f.mana, def)!;
  if (def.kind === "follower") {
    r.join(card.key, card);
    return r.done();
  }
  r.f.tricks++;
  r.f.spent.push(card);
  def.cast?.(r as Run, on);
  r.sweep();
  for (const y of r.f.fish) cardDef(y.key).trick?.(r as Run, y);
  return r.done();
}

// ---- the end of the turn ---------------------------------------------------------------------------------------------

export type StrikeFate = { readonly ref: StrikeRef; readonly foe: number; readonly amount: number; readonly comes: boolean; readonly lands: number; reaches: number; readonly guards: { follower: number; takes: number }[] };
export type FishFate = { ate: number; strike: { n: number; at: number | "h"; parts: { by: "power" | "shoal"; n: number }[] } | null; takes: number; dies: "end" | "hunt" | null };
export type Fates = {
  readonly fish: Map<number, FishFate>;
  readonly kin: Map<number, { takes: number; dies: "end" | "hunt" | null; holds: { fish: number; why: BlockWhy } | null }>;
  readonly strikes: StrikeFate[];
};
export type Ended<X> = { readonly f: Fight<X>; readonly events: readonly Happened[]; readonly fates: Fates };

function strikeParts(f: Fight, x: Fish, strikers: readonly Fish[]): { by: "power" | "shoal"; n: number }[] {
  const shoal = cardDef(x.key).shoal === true || f.fish.some((y) => cardDef(y.key).allShoal === true);
  return [{ by: "power" as const, n: powerOf(x) }, ...(shoal && strikers.length > 1 ? [{ by: "shoal" as const, n: strikers.length - 1 }] : [])];
}
const sum = (xs: readonly { readonly n: number }[]): number => xs.reduce((a, x) => a + x.n, 0);

/**
 * Whom each kin blocks (rules.md 5): each untapped one, biggest first, the biggest striker it kills and lives; else one
 * it lives through; else one it trades with. It throws itself in front only where the strikes would fell the hunter.
 */
function blocks(f: Fight, strikers: readonly Fish[]): Map<Kin, { x: Fish; why: BlockWhy }> {
  const hit = new Map(strikers.map((x) => [x, sum(strikeParts(f, x, strikers))]));
  const size = (a: Fish): number => powerOf(a) + toughOf(a);
  const kin = f.kin.filter((k) => !k.tapped && !k.dazzled).sort((a, b) => kinPower(b) + kinTough(b) - kinPower(a) - kinTough(a));
  const open = strikers.filter((x) => cardDef(x.key).clear?.(f) !== true).sort((a, b) => size(b) - size(a) || a.id - b.id);
  const out = new Map<Kin, { x: Fish; why: BlockWhy }>();
  for (const k of kin) {
    const kills = (x: Fish): boolean => kinPower(k) >= toughOf(x);
    const lives = (x: Fish): boolean => hit.get(x)! < kinTough(k);
    const looks: readonly [BlockWhy, (x: Fish) => boolean][] = [["kills", (x) => kills(x) && lives(x)], ["lives", lives], ["trades", kills]];
    for (const [why, ok] of looks) {
      const x = open.find(ok);
      if (x === undefined) continue;
      out.set(k, { x, why });
      open.splice(open.indexOf(x), 1);
      break;
    }
  }
  const reaches = (): number => open.reduce((n, x) => n + hit.get(x)!, 0) + strikers.filter((x) => cardDef(x.key).clear?.(f) === true).reduce((n, x) => n + hit.get(x)!, 0);
  for (const k of [...kin].reverse()) {
    if (out.has(k) || reaches() < f.hunter.hp || open.length === 0) continue;
    const x = [...open].sort((a, b) => hit.get(b)! - hit.get(a)! || a.id - b.id)[0]!;
    out.set(k, { x, why: "saves" });
    open.splice(open.indexOf(x), 1);
  }
  return out;
}

/** END TURN: her followers act on their orders, then the hunt takes its turn. On a copy; the fight as her next turn starts. */
export function endTurn<X>(f0: Fight<X>): Ended<X> {
  const r = new Run(f0);
  const { f } = r;
  const fates: Fates = { fish: new Map(f.fish.map((x) => [x.id, { ate: 0, strike: null, takes: 0, dies: null }])), kin: new Map(f.kin.map((k) => [k.uid, { takes: 0, dies: null, holds: null }])), strikes: [] };
  const fate = (x: Fish): FishFate => fates.fish.get(x.id)!;
  /** After a blow: who has nothing left sinks, and is told when. */
  const settle = (when: "end" | "hunt"): void => {
    const before = [...f.fish];
    const kin = [...f.kin];
    r.sweep();
    for (const x of before) if (!f.fish.includes(x)) fate(x).dies ??= when;
    for (const k of kin) if (!f.kin.includes(k)) fates.kin.get(k.uid)!.dies ??= when;
  };
  /** A foe's blow on a follower, and what the follower does about it. */
  const struck = (x: Fish, n: number, foe: Kin | Hunter): void => {
    x.damage += n;
    fate(x).takes += n;
    const def = cardDef(x.key);
    if (def.hitBack !== undefined && n > 0) {
      if ("hp" in foe) r.hurtHunter(def.hitBack);
      else {
        foe.damage += def.hitBack;
        fates.kin.get(foe.uid)!.takes += def.hitBack;
      }
    }
    def.hit?.(r as Run, x);
  };

  for (const x of f.fish.filter((q) => q.order.kind === "e")) {
    const n = Math.min(2, f.food);
    x.tapped = true;
    if (n === 0) continue;
    f.food -= n;
    x.grown += n;
    fate(x).ate = n;
    r.say({ t: "eat", who: figOf(x), n });
  }

  const strikers = f.fish.filter((x) => x.order.kind === "s");
  const by = blocks(f, strikers);
  const meets = strikers.map((x) => {
    const parts = strikeParts(f, x, strikers);
    const k = [...by].find(([, b]) => b.x === x)?.[0] ?? null;
    if (k !== null) fates.kin.get(k.uid)!.holds = { fish: x.id, why: by.get(k)!.why };
    fate(x).strike = { n: sum(parts), at: k === null ? "h" : k.uid, parts };
    x.tapped = true;
    return { x, k, n: sum(parts) };
  });
  for (const { x, k, n } of meets) r.say({ t: "lunge", who: figOf(x), to: k === null ? figOf(f.hunter) : figOf(k), n });
  for (const { x, k, n } of meets) {
    if (!f.fish.includes(x) || f.over !== null) continue;
    if (k === null) {
      r.hurtHunter(n, false);
      r.say({ t: "land", who: figOf(x), to: figOf(f.hunter), n });
      continue;
    }
    k.damage += n;
    fates.kin.get(k.uid)!.takes += n;
    r.say({ t: "land", who: figOf(x), to: figOf(k), n });
    struck(x, kinPower(k), k);
    settle("end");
  }

  // The hunt's turn.
  if (f.over === null) r.say({ t: "hunt" });
  for (const k of f.kin) k.tapped = false;
  const blow = (foe: Kin | Hunter, ref: StrikeRef, amount: number, lands: number): void => {
    const size = (x: Fish): number => powerOf(x) + toughOf(x);
    const guard = f.fish.filter((x) => !x.tapped && x.order.kind === "g" && x.order.guards === ref).sort((a, b) => size(a) - size(b))[0];
    const fateOf: StrikeFate = { ref, foe: foe.uid, amount, comes: true, lands, reaches: guard === undefined ? lands : 0, guards: guard === undefined ? [] : [{ follower: guard.id, takes: lands }] };
    fates.strikes.push(fateOf);
    if (guard === undefined) f.maren.hp = Math.max(0, f.maren.hp - lands);
    r.say({ t: "wind", who: figOf(foe), to: guard === undefined ? HERO : figOf(guard), n: lands });
    if (guard === undefined) {
      if (f.maren.hp === 0) f.over = "dies";
      return;
    }
    struck(guard, lands, foe);
    if (!("hp" in foe)) {
      foe.damage += powerOf(guard);
      fates.kin.get(foe.uid)!.takes += powerOf(guard);
    }
    settle("hunt");
  };
  if (f.over === null) {
    const n = strikeOf(f.hunter);
    const cut = f.hunter.dazzled > 0;
    if (cut) f.hunter.dazzled--;
    f.hunter.at++;
    blow(f.hunter, "h", n, cut ? Math.floor(n / 2) : n);
  }
  for (const k of [...f.kin]) {
    if (f.over !== null || !f.kin.includes(k)) continue;
    const does = moveOf(k);
    k.at++;
    if (does !== "strike") continue;
    if (k.dazzled) continue;
    k.tapped = true;
    blow(k, k.uid, kinPower(k), kinPower(k));
  }
  for (const k of f.kin) k.dazzled = false;
  if (f.over !== null) return { f, events: r.done().events, fates };

  begin(r as Run);
  return { f, events: r.events, fates };
}

/** Her turn starts: wounds wear off, new kin come, the mana is there again, and she draws two, or as many as leave her `most`. */
export function begin(r: Run, most = Infinity): void {
  const { f } = r;
  f.turn++;
  for (const x of f.fish) Object.assign(x, { damage: 0, tapped: false, fresh: false, pump: 0, order: { kind: "w" } });
  for (const k of f.kin) k.damage = 0;
  arrive(f, f.arrivals[(f.turn - 1) % f.arrivals.length] ?? []);
  Object.assign(f, { laid: false, joined: 0, tricks: 0, vented: false });
  f.mana = manaOf(f.sources);
  for (let i = 0; i < 2 && f.hand.length < most; i++) {
    if (f.deck.length === 0) {
      f.deck = shuffled(f.spent, f.turn);
      f.spent = [];
    }
    const c = f.deck.shift();
    if (c !== undefined) f.hand.push(c);
  }
}

/** The kin that come this turn, while there is water for them. */
export function arrive(f: Fight, who: readonly Arrival[]): void {
  for (const a of who) if (f.kin.length < 6) f.kin.push({ uid: f.next++, damage: 0, tapped: false, dazzled: false, at: 0, ...a, grown: a.grown ?? 0 });
}
export const manaOf = (sources: readonly Source[]): Fight["mana"] => Object.fromEntries(COLOURS.map((c) => [c, sources.filter((s) => s.colours.includes(c)).length])) as Fight["mana"];

/** The same shuffle for the same turn. */
export function shuffled<T>(xs: readonly T[], seed: number): T[] {
  const out = [...xs];
  let s = seed * 7919 + 17;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
