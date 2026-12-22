// A seventh joins: her floor has six places and is never a wall. Whoever joins stands there, is answered, does its own
// line, and only then, if they are more than six, one sinks to make room: a fry, or the smallest where there is none, or
// the last to have joined of two alike; so it may be the newcomer itself. One at a time, each through to its end before
// the next. Every step is kept with the fight as it left it, so what is shown before she lets go and what then plays out
// are the same steps.

import type { StrikeRef } from "../../client/shape.tsx";
import type { Ended, Fight, Fish, Held } from "../base/fight.ts";
import { FLOOR, Run, endTurn, figOf, paid, powerOf, shuffled, takeOut, toughOf } from "../base/fight.ts";
import { cardDef } from "../base/cards.ts";

export type Seventh = {
  /** How often each card has joined this fight. */
  times: Record<number, number>;
  /** How many Blooms were played this turn. */
  bloom: number;
  /** Who goes back to her hand as END TURN is pressed. */
  rises: number[];
};
export type Flow = Fight<Seventh>;

export type Did =
  | { readonly t: "join"; readonly id: number; readonly by: number | null }
  | { readonly t: "food"; readonly by: number; readonly n: number }
  | { readonly t: "draw"; readonly by: number | null; readonly uid: number }
  /** It made room for `to`. */
  | { readonly t: "sink"; readonly id: number; readonly food: number; readonly to: number }
  /** What the hunter takes for `of` that sank: from a crab, or from the card (null). */
  | { readonly t: "hit"; readonly by: number | null; readonly of: number; readonly n: number }
  | { readonly t: "grow"; readonly id: number }
  /** All of it, and what answers a trick once it is over. */
  | { readonly t: "done" };
/** `turn`: which joining this belongs to, from 0. */
export type Step = Did & { readonly turn: number; readonly f: Flow };

/** Hers in the order they stand, the last of them the first to make room: a fry before anyone, then the smallest, then the last to have joined (rules.md 4 and 1). */
export function lineOf(fish: readonly Fish[]): readonly Fish[] {
  const size = (x: Fish): number => powerOf(x) + toughOf(x);
  return [...fish].sort((a, b) => Number(a.key === "fry") - Number(b.key === "fry") || size(b) - size(a) || a.id - b.id);
}

export class Flood extends Run<Seventh> {
  readonly steps: Step[] = [];
  private joins = 0;
  /** The joining that goes on now, and who brings whoever joins next. */
  private turn = 0;
  private by: number | null = null;

  did(d: Did): void {
    this.steps.push({ ...d, turn: this.turn, f: structuredClone(this.f) });
  }

  override join(key: string, card: Held | null = null): Fish {
    const { f } = this;
    const def = cardDef(key);
    const [power, toughness] = def.body ?? [0, 1];
    const [outer, by] = [this.turn, this.by];
    this.turn = this.joins++;
    const others = [...f.fish];
    const x: Fish = { id: f.next++, card, key, name: def.name, art: def.figure ?? def.art, power, toughness, grown: 0, pump: 0, damage: 0, fresh: true, tapped: false, order: { kind: "w" } };
    f.fish.push(x);
    f.joined++;
    if (card !== null) f.x.times[card.uid] = (f.x.times[card.uid] ?? 0) + 1;
    this.say({ t: "join", who: figOf(x) });
    this.did({ t: "join", id: x.id, by });
    for (const y of others) if (f.fish.includes(y)) HEARS[y.key]?.(this, y);
    this.by = x.id;
    def.joins?.(this as Run, x);
    this.by = by;
    if (f.fish.length > FLOOR) this.room(x);
    this.turn = outer;
    return x;
  }

  /** One sinks. */
  private room(x: Fish): void {
    const { f } = this;
    const dead = lineOf(f.fish).at(-1)!;
    f.fish.splice(f.fish.indexOf(dead), 1);
    if (dead.card !== null) f.spent.push(dead.card);
    if (!this.before.has(dead.id)) this.passed.push(dead);
    f.sunk++;
    const food = Math.min(3, dead.toughness);
    f.food += food;
    this.say({ t: "sink", who: figOf(dead), food });
    this.did({ t: "sink", id: dead.id, food, to: x.id });
    for (const y of [...f.fish, dead]) cardDef(y.key).sinks?.(this as Run, dead, y);
  }
  private readonly before = new Set(this.f.fish.map((x) => x.id));

  /** The hunter takes `n` for one that sank. */
  bite(n: number, by: number | null, of: Fish): void {
    if (this.f.over !== null) return;
    this.hurtHunter(n);
    this.did({ t: "hit", by, of: of.id, n });
  }
  grow(x: Fish): void {
    x.grown++;
    this.did({ t: "grow", id: x.id });
  }
  shedOf(x: Fish, n: number): void {
    this.drop(n);
    this.did({ t: "food", by: x.id, n });
  }
  draw(by: number | null): void {
    const { f } = this;
    if (f.deck.length === 0) {
      f.deck = shuffled(f.spent, f.turn + f.sunk);
      f.spent = [];
    }
    const c = f.deck.shift();
    if (c === undefined) return;
    f.hand.push(c);
    this.did({ t: "draw", by, uid: c.uid });
  }
}

/** What each does when another joins, once that one stands. */
const HEARS: Readonly<Record<string, (r: Flood, me: Fish) => void>> = {
  "sea-lily": (r, me) => r.shedOf(me, r.f.joined),
};

/** A card played: a follower joins, or the trick does what it says. */
export function play(f: Flow, uid: number): Flood {
  const r = new Flood(f);
  const card = takeOut(r as unknown as Run, uid);
  const def = cardDef(card.key);
  r.f.mana = paid(r.f.mana, def)!;
  if (def.kind === "follower") r.join(card.key, card);
  else {
    r.f.tricks++;
    r.f.spent.push(card);
    def.cast?.(r as unknown as Run, null);
    for (const y of r.f.fish) cardDef(y.key).trick?.(r as unknown as Run, y);
  }
  r.done();
  r.did({ t: "done" });
  return r;
}

// ---- Rise ------------------------------------------------------------------------------------------------------------

export const canRise = (f: Flow, id: number): boolean => f.fish.some((x) => x.id === id && x.key === "nautilus");
/** Told to go home as the turn ends. */
export const riseOf = (f: Flow, id: number): Flow | null =>
  !canRise(f, id) ? null : f.x.rises.includes(id) ? f : { ...f, fish: f.fish.map((x) => (x.id === id ? { ...x, order: { kind: "w" } } : x)), x: { ...f.x, rises: [...f.x.rises, id] } };
/** The fight with those who rise in her hand again: a card, with nothing they grew. */
export function risen(f: Flow): Flow {
  const up = f.fish.filter((x) => f.x.rises.includes(x.id));
  return up.length === 0 ? f : { ...f, fish: f.fish.filter((x) => !up.includes(x)), hand: [...f.hand, ...up.map((x) => x.card!)], x: { ...f.x, rises: [] } };
}

// ---- the turn's end ---------------------------------------------------------------------------------------------------

/** How many cards she keeps as a turn ends (rules.md 2). */
const KEEPS = 8;
/** The cards of her hand that she would not keep: the newest over the limit. One that rises to it is kept. */
export function overOf(f: Flow): readonly Held[] {
  const n = f.hand.length + f.x.rises.length - KEEPS;
  return n <= 0 ? [] : f.hand.slice(Math.max(0, f.hand.length - n));
}
/** END TURN as this toy has it: her Nautilus rises, and what is over the limit is spent. */
export function ending(f: Flow): Ended<Seventh> {
  const gone = overOf(f);
  const g = risen(f);
  return endTurn(gone.length === 0 ? g : { ...g, hand: g.hand.filter((c) => !gone.includes(c)), spent: [...g.spent, ...gone] });
}
/** Whether the strike `ref` comes, with the fight as it is planned. */
export const comes = (f: Flow, ref: StrikeRef): boolean => ending(f).fates.strikes.some((s) => s.ref === ref);
