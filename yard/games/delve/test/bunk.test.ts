// A night at the bunk (2026-12-22; content/map.ts `bunk`, mechanics/course/bunk.ts): one night spent one way, asleep, up
// at the forge for a raise that costs no ore, or with a card burned; through the core's own run layer.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, endDay, legalActions, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../mechanics/course/kinds.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

/** A run come to its bunk in act `act`, off the row before it: `health` of its health, `ore` held, each card at `tier`. */
function atBunk(act: 1 | 2 | 3, o: { readonly health?: number; readonly ore?: Readonly<Record<string, number>>; readonly tier?: number } = {}): GameState {
  const s = cloneState(intoFirstFight(game, newRun(game, { seed: seed(5), difficulty: "regular" })));
  s.screen = { screen: "board" };
  s.run.act = act;
  s.run.day = 5;
  const map = makeMap(game, s.run, act);
  // Not an event's stop, whose choices would stand on the board after it.
  map.at = map.stops.find((x) => x.row === 4 && x.kind !== "bench")!.id;
  s.run.map = map;
  s.run.hp = Math.floor(s.run.maxHp * (o.health ?? 0.5));
  s.run.mech = { ...s.run.mech, course: { ore: { ...o.ore } } };
  if (o.tier !== undefined) for (const c of Object.values(s.run.deck)) Object.assign(c, { tier: o.tier });
  endDay({ game, state: s, log: createLog(false) });
  // With ore for a raise the run waits on the map before it, where the forge is open too.
  const on = waysOn(s)[0];
  const come = on === undefined ? s : take(s, on.action);
  if (come.run.map!.stops.find((x) => x.id === come.run.map!.at)?.kind !== "bunk") throw new Error(`act ${act}: the run did not come to the bunk`);
  return come;
}

const take = (s: GameState, a: Action): GameState => {
  const r = step(game, s, a);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const SLEEP: Action = { t: "offDuty", what: "rest" };
const nights = (s: GameState, on: "sit" | "burn") => legalActions(game, s).flatMap(({ action: a }) => (a.t === "mech" && a.payload.startsWith(`${on}:`) ? [{ action: a, uid: Number(a.payload.slice(on.length + 1)) }] : []));
const oreHeld = (s: GameState) => (s.run.mech!["course"] as { readonly ore: Readonly<Record<string, number>> }).ore;
const deck = (s: GameState) => Object.values(s.run.deck);
const waysOn = (s: GameState) => legalActions(game, s).filter((l) => l.action.t === "travel");
/** The night is spent: the run stands on its map with a way on, and the bunk offers nothing more. */
const spent = (s: GameState): void => {
  expect(waysOn(s).length).toBeGreaterThan(0);
  expect([...nights(s, "sit"), ...nights(s, "burn"), ...legalActions(game, s).filter((l) => l.action.t === "offDuty")]).toEqual([]);
};

describe("a night at the bunk", () => {
  it("offers sleep, a raise of any card and a card burned, with no way on until one is taken", () => {
    const s = atBunk(1);
    expect(waysOn(s)).toEqual([]);
    expect(legalActions(game, s).filter((l) => l.action.t === "offDuty").map((l) => l.key)).toEqual(["offDuty:rest"]);
    expect(nights(s, "sit").length).toBeGreaterThan(1);
    expect(nights(s, "burn").length).toBeGreaterThan(1);
  });

  it("asleep, gives back what a rest gives, the board's own number, and touches no card", () => {
    const s = atBunk(1);
    const v = observe(game, s).screen;
    if (v.view !== "board") throw new Error("no board");
    const r = take(s, SLEEP);
    expect(r.run.hp - s.run.hp).toBe(v.restHeals);
    expect(v.restHeals).toBeGreaterThan(0);
    expect(deck(r)).toEqual(deck(s));
    spent(r);
  });

  it("at the forge, raises any card a tier with no ore held or spent, and gives back no health", () => {
    for (const ore of [{}, { 2: 1 }]) {
      const s = atBunk(1, { ore });
      const kinds = new Set(deck(s).map((c) => c.card));
      expect(new Set(nights(s, "sit").map((n) => s.run.deck[n.uid as never]!.card))).toEqual(kinds);
      expect(kinds.size).toBe(new Set(STARTER).size);
      const { action, uid } = nights(s, "sit").at(-1)!;
      const r = take(s, action);
      expect(r.run.deck[uid as never]!.tier).toBe(s.run.deck[uid as never]!.tier + 1);
      expect(deck(r).filter((c) => c.uid !== (uid as never))).toEqual(deck(s).filter((c) => c.uid !== (uid as never)));
      expect(oreHeld(r)).toEqual(oreHeld(s));
      expect(r.run.hp).toBe(s.run.hp);
      spent(r);
    }
  });

  it("raises no card past the act's metal, as the forge there does not", () => {
    const top = { 1: "bluesilver", 2: "lake-iron", 3: "roots-metal" } as const;
    for (const act of [1, 2, 3] as const) {
      const tier = TIER_NAMES.indexOf(top[act]);
      expect(nights(atBunk(act, { tier }), "sit"), `act ${act} at ${top[act]}`).toEqual([]);
      expect(nights(atBunk(act, { tier: tier - 1 }), "sit").length, `act ${act} under it`).toBeGreaterThan(0);
    }
  });

  // 2026-12-23, asked for: "All copies of one card at once is a thing only the bunk does, and that is the reason to give a
  // night for it."
  it("by the fire, takes every copy of a card at its tier out of the deck for no gold, and gives back no health", () => {
    const s = atBunk(1);
    const raised = deck(s).find((c) => deck(s).filter((x) => x.card === c.card).length > 2)!;
    Object.assign(raised, { tier: raised.tier + 1 });
    const like = (uid: number) => deck(s).filter((c) => c.card === s.run.deck[uid as never]!.card && c.tier === s.run.deck[uid as never]!.tier);
    const all = nights(s, "burn");
    expect(Math.max(...all.map((n) => like(n.uid).length))).toBeGreaterThan(1);
    for (const { action, uid } of all) {
      const r = take(s, action);
      expect(deck(r)).toEqual(deck(s).filter((c) => !like(uid).includes(c)));
      expect([r.run.gold, r.run.hp]).toEqual([s.run.gold, s.run.hp]);
      spent(r);
    }
    expect(all.some((n) => s.run.deck[n.uid as never]!.card === raised.card && like(n.uid).length === 1), "a copy at another level stays").toBe(true);
  });

  it("by the fire, leaves a deck's last attack in it", () => {
    const s = atBunk(1);
    const attack = (c: { readonly card: string }) => game.content.cards[c.card as never]!.type === "attack";
    const kept = deck(s).find((c) => attack(c) && deck(s).filter((x) => x.card === c.card).length > 1)!;
    for (const c of deck(s)) if (attack(c) && c.card !== kept.card) delete (s.run.deck as Record<string, unknown>)[String(c.uid)];
    const burn = nights(s, "burn").find((n) => s.run.deck[n.uid as never]!.card === kept.card)!;
    expect(deck(take(s, burn.action)).filter(attack).length).toBe(1);
  });

  it("leaves the forge's paid raises open beside the night, and a raise paid for spends no night", () => {
    const s = atBunk(1, { ore: { 2: 9 } });
    const paid = legalActions(game, s).find(({ action: a }) => a.t === "mech" && a.payload.startsWith("raise:"));
    if (paid === undefined) throw new Error("the forge offers no raise");
    const r = take(s, paid.action);
    expect(waysOn(r)).toEqual([]);
    expect(nights(r, "sit").length).toBeGreaterThan(0);
    spent(take(r, SLEEP));
  });

  // The hosted builds before 2026-12-22 slept as the run came to the bunk and went on: their saves stand on a bunk whose
  // night is behind them, and get no second one.
  it("a run standing on a bunk it has slept in, as an earlier build's save does, gets no second night", () => {
    const s = atBunk(1);
    s.run.day += 1;
    spent(s);
  });
});
