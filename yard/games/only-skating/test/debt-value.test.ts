// The debt's worth at a search's leaf (unit debt-hub; mechanics/debt/value.ts; 11.2 `value`; HS-a `runWorth`): its
// debts and gifts by the weighing's own terms, each Bailiff by where he is, Winded and Speed's energy next turn; what
// the parts that lean into debts are worth a fight. Sized by behaviour: the searching player with it refuses a debt
// the player without it takes for nothing.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cardId, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { PART_KEYS, STARTER, part } from "../content/keys.ts";
import { bringBailiff } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { CARD_WORTH, ENERGY_WORTH, debtRelicWorth, debtValue } from "../mechanics/debt/value.ts";
import { weighGift } from "../mechanics/debt/weigh.ts";
import type { Debt, DebtRun, DebtState, Gift, LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, edit, fightOf, read } from "./helpers/fight.ts";
import { FX, fixture, plantHand, withTuning } from "./helpers/fixture.ts";

const owing = (gifts: readonly (Gift | null)[]): Debt[] => gifts.map((gift, i) => ({ id: i + 1, gift, from: "rest" }));

/** A fight of the fixture whose run owes these debts and holds these gifts free. */
function fightOwing(game: Game, gifts: readonly (Gift | null)[], free: readonly Gift[] = [], deck: readonly CardKey[] = STARTER): GameState {
  return fightOf(game, FX.rail, deck, { debt: (r) => ({ ...r, owed: owing(gifts), free: [...free], nextId: gifts.length + 1 }) });
}

/** The debt's value in a state, at a price of the run's resource. */
const valueIn = (game: Game, s: GameState, runWorth = 1): number => {
  const es = read(game, s);
  return debtValue(es, es.enc.mech![DEBT] as unknown as DebtState, runWorth);
};

/** A copy with the debt's fight state changed. */
const plantDebt = (game: Game, s: GameState, change: (d: DebtState, es: EncSim) => void): GameState =>
  edit(game, s, (es) => change(es.enc.mech![DEBT] as unknown as DebtState, es));

/** Takes `uid`'s steps in a turn: the searching player's plays until the turn ends. Whether it played the card. */
function playsIt(game: Game, s0: GameState, uid: number): boolean {
  const bot = makeBot(game, { bot: "t2" });
  let s = s0;
  const turn = read(game, s).enc.turn;
  for (let k = 0; k < 40 && s.screen.screen === "encounter" && read(game, s).enc.turn === turn; k++) {
    const d = bot.decide(observe(game, s), publicModel(game, s));
    if (d.key === `play:${uid}` || d.key.startsWith(`play:${uid}:`)) return true;
    const l = legalAction(game, s, d.key);
    if (l === null) throw new Error(`${d.key} is not legal`);
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`${d.key} was refused`);
    s = r.state;
  }
  return false;
}

describe("the debt's value", () => {
  it("prices a debt held as the weighing priced taking it: a gift is worth the same at the offer and in a fight", () => {
    const none = fightOwing(fixture, []);
    const r: DebtRun = debtRunInit(fixture, read(fixture, none).run);
    for (const g of ["nerve", "speed", "air"] as const) {
      const one = fightOwing(fixture, [g]);
      expect(valueIn(fixture, one) - valueIn(fixture, none)).toBeCloseTo(weighGift(fixture, read(fixture, none).run, r, g, 0), 9);
    }
  });

  it("promise 12's worth: a 720 that lets a debt go raises the value, its debt gone and its gift hers for good", () => {
    expect(valueIn(fixture, fightOwing(fixture, [], ["nerve"]))).toBeGreaterThan(valueIn(fixture, fightOwing(fixture, ["nerve"])));
    // And a bare debt let go is worth the Bailiff who never comes.
    expect(valueIn(fixture, fightOwing(fixture, []))).toBeGreaterThan(valueIn(fixture, fightOwing(fixture, [null])));
  });

  it("prices a Bailiff told or queued in this fight at his whole cost and his gift at none, and one a bail has called before the debt has read it the same", () => {
    const later = fightOwing(fixture, ["nerve"]);
    const told = plantDebt(fixture, later, (d) => void (d.told = [1]));
    const queued = plantDebt(fixture, later, (d) => void (d.queued = [1]));
    expect(valueIn(fixture, told)).toBeLessThan(valueIn(fixture, later));
    expect(valueIn(fixture, queued)).toBe(valueIn(fixture, told));
    const bailed = edit(fixture, later, (es) => void ((es.enc.mech![LINE] as unknown as LineState).bails = 1));
    expect(valueIn(fixture, bailed)).toBe(valueIn(fixture, told));
  });

  it("prices a Bailiff standing at nothing beyond the foe the leaf counts: the debt is his to collect and his gift goes with him", () => {
    const s = plantDebt(fixture, fightOwing(fixture, ["nerve"]), (d, es) => void bringBailiff(es, d, 1));
    expect(debtIn(fixture, s).standing).toHaveLength(1);
    // Nothing carried: the value is the same at any price of the run's resource, the card Winded takes next turn.
    expect(valueIn(fixture, s, 1)).toBe(valueIn(fixture, s, 0));
    expect(valueIn(fixture, s, 0)).toBe(-CARD_WORTH);
  });

  it("prices Winded next turn at a card: she owed at her turn's end and their turn took her health", () => {
    const s = fightOwing(fixture, ["nerve"]);
    const hp = read(fixture, s).run.hp;
    const hurt = plantDebt(fixture, s, (d) => {
      d.owedAtEnd = true;
      d.hpAtEnd = hp + 1;
    });
    const covered = plantDebt(fixture, s, (d) => {
      d.owedAtEnd = true;
      d.hpAtEnd = hp;
    });
    expect(valueIn(fixture, hurt, 0)).toBe(-CARD_WORTH);
    expect(valueIn(fixture, covered, 0)).toBe(0);
    expect(valueIn(fixture, hurt, 1) - valueIn(fixture, covered, 1)).toBeCloseTo(-CARD_WORTH, 9);
  });

  it("prices Speed's energy next turn where her line rides through their turn, and every turn under round 1's sizes", () => {
    const s = fightOwing(fixture, [], ["speed"]);
    const riding = edit(fixture, s, (es) => void (es.enc.mech![LINE] as unknown as LineState).tricks.push({ uid: 1, key: "ollie", tier: 0, kind: null, adds: 6 }));
    expect(valueIn(fixture, s, 0)).toBe(0);
    expect(valueIn(fixture, riding, 0)).toBe(ENERGY_WORTH);
    const r1 = withTuning({}, fixture, { gifts: "round1" });
    expect(valueIn(r1, fightOwing(r1, [], ["speed"]), 0)).toBe(ENERGY_WORTH);
  });

  it("multiplies its debts and gifts by runWorth and nothing else", () => {
    const s = plantDebt(fixture, fightOwing(fixture, ["nerve", "luck"], ["speed"]), (d) => {
      d.owedAtEnd = true;
      d.hpAtEnd = 999;
    });
    const at = (w: number) => valueIn(fixture, s, w);
    expect(at(0)).toBe(-CARD_WORTH);
    expect(at(3) - at(2)).toBeCloseTo(at(1) - at(0), 9);
    expect(at(1) - at(0)).not.toBe(0);
  });

  it("in a won fight, nothing told comes and there is no next turn", () => {
    const s = plantDebt(fixture, fightOwing(fixture, ["nerve"]), (d, es) => {
      d.told = [1];
      d.owedAtEnd = true;
      d.hpAtEnd = 999;
      es.enc.outcome = "victory";
    });
    expect(valueIn(fixture, s)).toBe(valueIn(fixture, fightOwing(fixture, ["nerve"])));
  });

  it("reads its state and writes nothing", () => {
    const s = plantDebt(fixture, fightOwing(fixture, ["nerve", null], ["air"]), (d) => void (d.told = [2]));
    const before = JSON.stringify(s);
    valueIn(fixture, s, 2);
    expect(JSON.stringify(s)).toBe(before);
  });

  it("prices the parts that lean into debts a fight, and no other part", () => {
    const worth = (k: string) => debtRelicWorth(fixture, part(k as never));
    for (const k of ["cracked_deck", "hook_bearings", "bailiffs_receipt"]) expect(worth(k), k).toBeGreaterThan(0);
    for (const k of PART_KEYS.filter((x) => !["cracked_deck", "hook_bearings", "bailiffs_receipt"].includes(x))) expect(worth(k), k).toBe(0);
    // Bailiff's Receipt is worth the health it takes off a Bailiff.
    expect(debtRelicWorth(withTuning({}, fixture, { receipt: 1 }), part("bailiffs_receipt"))).toBe(0);
    expect(DEBT_TUNING.receipt).toBeLessThan(1);
  });

  it("is sized by behaviour: the searching player with it does not take a debt for nothing (Ask Them), where the player without it does", () => {
    const deck: CardKey[] = [...STARTER, "ask_them", "heelflip", "heelflip"];
    const start = fightOf(fixture, FX.rail, deck);
    const planted = (game: Game): { readonly s: GameState; readonly uid: number } => {
      const s = plantHand(game, start, ["ask_them", "ollie"], 1);
      const es = read(game, s);
      const flips = Object.values(es.run.deck).filter((c) => c.card === cardId("heelflip")).map((c) => c.uid);
      const piles = es.enc.piles;
      piles.unseen = piles.unseen.filter((u) => !flips.includes(u));
      piles.discard = piles.discard.filter((u) => !flips.includes(u));
      piles.window = [...flips];
      const ask = piles.hand.find((h) => es.run.deck[h.uid]?.card === cardId("ask_them"))!.uid;
      return { s, uid: ask };
    };
    const blind: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, risk: { ...(debt as unknown as Mechanic), value: () => 0 } } } };
    const without = planted(blind);
    expect(playsIt(blind, without.s, without.uid)).toBe(true);
    const withValue = planted(fixture);
    expect(playsIt(fixture, withValue.s, withValue.uid)).toBe(false);
  });
});
