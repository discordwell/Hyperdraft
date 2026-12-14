// Breath, what a debt costs between bosses (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 2.5; promise
// 28): while she owes, a turn of theirs that takes her health leaves her Winded on her next turn, one card fewer, and
// Winded is one status that never takes a second card. The example is a function of the game it plays, so the break
// runs it on a planted copy of the debt. The fight is the fixture's trooper, who hits for 6 every turn.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { DUES, DUES_STATUS, bringBailiff } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { debtOf } from "../mechanics/state.ts";
import type { DebtRun } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";
import { FIXTURE_STATUSES, FX, fixture } from "./helpers/fixture.ts";

/** The fixture, with the debt's Dues in its status table once. */
const game: Game = FIXTURE_STATUSES.some((d) => d.id === DUES) ? fixture : { ...fixture, statuses: [...FIXTURE_STATUSES, DUES_STATUS] };

type Turn = {
  /** Bare debts she owes as the fight starts. */
  readonly owed: number;
  /** Her Block as her turn ends: enough to take the whole hit, or none. */
  readonly covered: boolean;
  /** A Bailiff stands for her first debt (planted, as one would after a bail). */
  readonly bailiff?: boolean;
};

/** The cards she draws on the turn after the trooper's, and the Winded events of its start. */
function nextHand(g: Game, t: Turn): { readonly cards: number; readonly winded: number; readonly lost: number } {
  const owe = (r: DebtRun): DebtRun => ({ ...r, owed: Array.from({ length: t.owed }, (_, i) => ({ id: i + 1, gift: null, from: "card" as const })), nextId: t.owed + 1 });
  let s = fightOf(g, FX.rail, STARTER, { debt: owe });
  if (t.bailiff === true) s = edit(g, s, (es) => void bringBailiff(es, debtOf(es)!, 1));
  s = edit(g, s, (es) => (es.enc.player.block = t.covered ? 99 : 0));
  const hp = s.run.hp;
  const r = endTurn(g, s, "");
  const winded = flat(r.events as unknown as LogEntry[]).filter((e: GameEvent) => e.e === "mech" && e.by === DEBT && e.ev === "winded").length;
  return { cards: read(g, r.state).enc.piles.hand.length, winded, lost: hp - r.state.run.hp };
}

/** Promise 28, every case of its test: hit while owing one, covered, owing nothing, owing two, and with a Bailiff standing. */
function breath(g: Game): void {
  const draw = g.content.tuning.draw;
  const fewer = draw - DEBT_TUNING.winded;
  const hit = nextHand(g, { owed: 1, covered: false });
  expect(hit.lost).toBeGreaterThan(0);
  expect(hit.cards).toBe(fewer);
  expect(hit.winded).toBe(1);
  const covered = nextHand(g, { owed: 1, covered: true });
  expect(covered.lost).toBe(0);
  expect(covered.cards).toBe(draw);
  expect(nextHand(g, { owed: 0, covered: false }).cards).toBe(draw);
  // One status, never a second card: owing two, or with a Bailiff standing and a hit through.
  expect(nextHand(g, { owed: 2, covered: false }).cards).toBe(fewer);
  const standing = nextHand(g, { owed: 1, covered: false, bailiff: true });
  expect(standing.cards).toBe(fewer);
  expect(standing.winded).toBe(1);
}

describe("breath (promise 28)", () => {
  it("promise 28: while she owes, a turn of theirs that takes her health leaves her Winded: one card fewer, and never two", () => {
    expect(DEBT_TUNING.winded).toBe(1);
    breath(game);
  });

  it("promise 28: Winded ends with the turn it was drawn in", () => {
    let s = fightOf(game, FX.rail, STARTER, { debt: (r) => ({ ...r, owed: [{ id: 1, gift: null, from: "card" }], nextId: 2 }) });
    s = endTurn(game, s, "").state;
    expect(debtIn(game, s).winded).toBe(true);
    s = edit(game, s, (es) => (es.enc.player.block = 99));
    s = endTurn(game, s, "").state;
    expect(debtIn(game, s).winded).toBe(false);
    expect(read(game, s).enc.piles.hand.length).toBe(game.content.tuning.draw);
  });

  it("fork breath's other arm: no Winded from a hit, and the oldest debt's Bailiff at a hard fight", () => {
    const t = game.content.tuning as unknown as { readonly mech: { readonly debt: typeof DEBT_TUNING } };
    const g: Game = { ...game, content: { ...game.content, tuning: { ...game.content.tuning, mech: { ...t.mech, debt: { ...t.mech.debt, breath: "hardFight" } } } as typeof game.content.tuning } };
    expect(nextHand(g, { owed: 1, covered: false }).cards).toBe(game.content.tuning.draw);
    const hard = fightOf(g, FX.hard, STARTER, { debt: (r) => ({ ...r, owed: [{ id: 1, gift: null, from: "card" }], nextId: 2 }) });
    expect(debtIn(g, hard).standing.map((b) => b.debt)).toEqual([1]);
  });

  it("break: Winded taking a second card, caught by promise 28", () => {
    const greedy = { ...debt, draw: (es, s, n) => debt.draw!(es, s, n) - (s.winded ? 1 : 0) } as typeof debt;
    const planted: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: greedy as unknown as Mechanic } } };
    expect(() => breath(planted)).toThrow();
  });
});
