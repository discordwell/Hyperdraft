// Closing a case and card offers (rules 96, 98, 100-102, 118, 123-125, 133, 186).
// Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GameEvent, RewardGrant } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { playCase } from "../../src/run/leads.ts";
import { rewardAction, rewardActions, rollCardOffer, rollRarity } from "../../src/run/rewards.ts";
import { outcomesSeen, resetFakes, script } from "./fakes.ts";
import { C, F, L, economy, mkAct, mkCase, mkLead, sim, skipRewards, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const twoActs = () => [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })];

function game2() {
  return world({
    cases: [
      mkCase("x", { followUps: ["f1"] }),
      mkCase("sal", { tier: "elite", onClose: [{ op: "setFlag", flag: F("sal_closed") }] }),
      mkCase("cold2", { act: 2 }),
      mkCase("boss2", { tier: "boss", act: 2 }),
      mkCase("f1"),
    ],
    leads: [mkLead("f1", { kind: "followUp", lifespan: 2 })],
    acts: twoActs(),
  });
}

function closeOn(s: TestSim, c: string, opts: { soured?: boolean; bonus?: RewardGrant[]; day?: number } = {}) {
  s.state.run.day = opts.day ?? 5;
  playCase(s, C(c), opts.soured ?? false);
  const enc = encSim(s).enc;
  enc.bonusRewards.push(...(opts.bonus ?? []));
  win(s);
  return enc;
}

const kinds = (events: GameEvent[], keep: readonly string[]) =>
  events.filter((e) => keep.includes(e.e)).map((e) => (e.e === "hp" ? `hp+${e.delta}` : e.e === "gold" ? `gold+${e.delta}` : e.e));

describe("closing a case (rules 96, 98, 100)", () => {
  it("rule 96 (order): the case's closing effect, heal, gold, the relic choice, then the card choice, and the follow-ups join only after it", () => {
    const game = world({
      cases: [mkCase("sal", { tier: "elite", onClose: [{ op: "setFlag", flag: F("sal_closed") }], followUps: ["f1"] }), mkCase("f1")],
      leads: [mkLead("f1", { kind: "followUp", lifespan: 2 })],
    });
    const s = sim(game, { hp: 50 });
    const enc = closeOn(s, "sal");
    expect(kinds(s.log.events, ["flag", "hp", "gold", "relic", "leadArrived"])).toEqual(["flag", "hp+5", "gold+30"]);
    // Rule 39 stops effects once the case has closed; the closing effect ran anyway, and the outcome stands.
    expect(outcomesSeen).toEqual([null]);
    expect(enc.outcome).toBe("victory");
    expect(s.state.run.closed).toEqual([C("sal")]);
    expect(s.state.screen.screen).toBe("reward");
    expect(s.state.run.leads).toEqual([]);
    const relics = rewardActions(game, s.state);
    expect(relics.map((a) => a.t)).toEqual(["takeRelic", "takeRelic", "leaveRelic"]);
    rewardAction(s, relics[0]!);
    expect(kinds(s.log.events, ["relic"])).toEqual(["relic"]);
    const offer = rewardActions(game, s.state);
    expect(offer.map((a) => a.t)).toEqual(["takeCard", "takeCard", "takeCard", "skipCard"]);
    rewardAction(s, offer[0]!);
    // Day 5's follow-up is open days 6 and 7; day 6 has then started and may have brought its own new lead.
    expect(s.state.run.day).toBe(6);
    expect(s.state.run.leads[0]).toEqual({ lead: L("f1"), lastDay: 7, soured: false });
  });

  it("rule 98: healing after a case never goes above max HP", () => {
    const s = sim(game2(), { hp: 68 });
    closeOn(s, "x");
    expect(s.state.run.hp).toBe(70);
  });

  it("rule 100: a case pays 15 gold, an elite case 30 gold and a relic of 2, a boss case 100 gold", () => {
    const s = sim(game2(), { gold: 0 });
    closeOn(s, "x");
    expect(s.state.run).toMatchObject({ gold: 15, relics: [] });
    skipRewards(s);
    closeOn(s, "sal");
    expect(s.state.run.gold).toBe(45);
    skipRewards(s);
    expect(s.state.run.relics).toHaveLength(1);
    expect(["rc1", "rc2", "ru1", "rr1"]).toContain(s.state.run.relics[0]);
    closeOn(s, "boss", { day: 12 });
    expect(s.state.run.gold).toBe(145);
  });

  // The maintainer's ruling 23, 2026-12-04: "An elite's relic is a choice of two (the boss's is a choice of three), not
  // one at random."
  it("rule 100 (ruling 23): an elite's relic is a choice of 2 drawn as rule 100 drew one, the first being the one it drew, and either can be taken", () => {
    const relicChoice = (pick: number) => {
      const s = sim(game2(), { gold: 0 });
      closeOn(s, "sal");
      const screen = s.state.screen;
      if (screen.screen !== "reward" || screen.queue[0]?.choice !== "eliteRelic") throw new Error("expected an elite relic choice");
      const options = screen.queue[0].options;
      expect(new Set(options).size).toBe(2);
      for (const r of options) expect(["rc1", "rc2", "ru1", "rr1"]).toContain(r);
      rewardAction(s, { t: "takeRelic", relic: options[pick]! });
      return { options, relics: s.state.run.relics };
    };
    const first = relicChoice(0);
    expect(first.relics).toEqual([first.options[0]]);
    const second = relicChoice(1);
    expect(second.options).toEqual(first.options);
    expect(second.relics).toEqual([first.options[1]]);
  });

  it("rules 118 and 148: a soured lead's case pays its gold but no card", () => {
    const s = sim(game2(), { gold: 0 });
    closeOn(s, "x", { soured: true });
    expect(s.state.run.gold).toBe(15);
    // No choice is left, so the follow-ups join and the day ends at once.
    expect(s.state.screen.screen).toBe("board");
    expect(s.state.run.leads[0]?.lead).toBe(L("f1"));
  });

  it("a `reward` operation's card and relic grants are given when the case closes", () => {
    const s = sim(game2());
    closeOn(s, "x", { bonus: [{ grant: "relic", tier: "normal" }, { grant: "card", tier: "rare" }] });
    expect(s.state.run.relics).toHaveLength(1);
    const screen = s.state.screen;
    if (screen.screen !== "reward") throw new Error("expected the reward screen");
    // The case's own card choice is open; the bonus card choice is rolled when it comes up.
    expect([...screen.queue, ...screen.later].map((c) => c.choice)).toEqual(["card", "card"]);
    rewardAction(s, { t: "skipCard" });
    const bonusCards = rewardActions(s.game, s.state).flatMap((a) => (a.t === "takeCard" ? [a.card] : []));
    expect(bonusCards).toHaveLength(3);
    expect(bonusCards.every((c) => c.startsWith("r"))).toBe(true);
  });

  it("takeCard adds the offered card, upgraded as offered, to the deck", () => {
    const s = sim(game2(), { deck: [] });
    closeOn(s, "x");
    const take = rewardActions(s.game, s.state)[1]!;
    if (take.t !== "takeCard") throw new Error("expected takeCard");
    rewardAction(s, take);
    expect(Object.values(s.state.run.deck).map((c) => c.card)).toEqual([take.card]);
    expect(s.log.events.some((e) => e.e === "cardGained" && e.def === take.card)).toBe(true);
  });
});

describe("bosses (rules 101, 102, 133)", () => {
  it("rule 101: after an Act 1 boss you choose 1 of 3 boss relics, then 1 of 3 rares, and then heal 75% of missing HP rounded down between the acts (rule 186)", () => {
    const s = sim(game2(), { hp: 30 });
    closeOn(s, "boss", { day: 12 });
    // Rule 96's 5 as the case closes; the heal between acts waits for the rewards.
    expect(s.state.run.hp).toBe(35);
    const relicChoice = rewardActions(s.game, s.state);
    expect(relicChoice.map((a) => a.t)).toEqual(["takeRelic", "takeRelic", "takeRelic", "leaveRelic"]);
    expect(relicChoice.every((a) => a.t !== "takeRelic" || a.relic.startsWith("rb"))).toBe(true);
    rewardAction(s, relicChoice[2]!);
    const cards = rewardActions(s.game, s.state).filter((a) => a.t === "takeCard");
    expect(cards).toHaveLength(3);
    expect(cards.every((a) => a.t === "takeCard" && a.card.startsWith("r"))).toBe(true);
    rewardAction(s, { t: "skipCard" });
    // 75% of the 35 missing is 26.25, so 26.
    expect(s.state.run).toMatchObject({ act: 2, day: 1, hp: 61 });
  });

  it("rule 133: on Hard you heal 3 after a case and 50% of missing HP between acts", () => {
    const s = sim(game2(), { hp: 30, difficulty: "hard" });
    closeOn(s, "x");
    expect(s.state.run.hp).toBe(33);
    skipRewards(s);
    closeOn(s, "boss", { day: 12 });
    expect(s.state.run.hp).toBe(36);
    skipRewards(s);
    // 33 + 3 = 36; 50% of the 34 missing is 17.
    expect(s.state.run).toMatchObject({ act: 2, day: 1, hp: 53 });
  });

  it("rule 102 (run-whole.md R9, 2026-12-06): closing the last act's boss case wins the run at once and pays nothing", () => {
    const s = sim(game2(), { hp: 30 });
    s.state.run.act = 2;
    const gold = s.state.run.gold;
    closeOn(s, "boss2", { day: 12 });
    expect(s.state.run.hp).toBe(30);
    expect(s.state.run.gold).toBe(gold);
    expect(s.state.screen).toEqual({ screen: "over", result: "won" });
    expect(s.log.events.at(-1)).toEqual({ e: "runEnded", result: "won" });
  });
});

describe("card offers (rules 123-125)", () => {
  const bands = (odds: { common: number; uncommon: number; rare: number }, pity: number) => {
    const count = { common: 0, uncommon: 0, rare: 0 };
    for (let r = 0; r < 10000; r++) count[rollRarity(odds, pity, r)] += 1;
    return count;
  };

  it("rule 123: 60/37/3% after a normal case and 50/40/10% after an elite case", () => {
    expect(bands(economy.offerOdds.normal, 0)).toEqual({ common: 6000, uncommon: 3700, rare: 300 });
    expect(bands(economy.offerOdds.elite, 0)).toEqual({ common: 5000, uncommon: 4000, rare: 1000 });
  });

  it("rule 124: pity is added to the rare chance and taken from the common chance, never below 0", () => {
    expect(bands(economy.offerOdds.normal, 200)).toEqual({ common: 5800, uncommon: 3700, rare: 500 });
    // The starting -5 points take the rare chance to 0, so common gains only the 3 it had.
    expect(bands(economy.offerOdds.normal, -500)).toEqual({ common: 6300, uncommon: 3700, rare: 0 });
    expect(bands(economy.offerOdds.elite, 6000)).toEqual({ common: 0, uncommon: 4000, rare: 6000 });
  });

  it("rule 124: each common offered raises pity by 1 point before the next card's roll, and a rare resets it to -5", () => {
    const s = sim(game2());
    const run = s.state.run;
    run.rarePity = 200;
    const key = rngKeys.offer(encounterKey(C("x"), null));
    script.set(`${key}#0`, 4999); // common (rare 500, uncommon to 4199); pity 300
    script.set(`${key}#3`, 550); // rare only because pity is now 300 (rare chance 600); pity resets
    script.set(`${key}#6`, 100); // rare chance 0 again: uncommon
    const offer = rollCardOffer(s.game, run, key, "normal");
    const rarity = (id: string) => s.game.content.cards[id as never]!.rarity;
    expect(offer.map((o) => rarity(o.card))).toEqual(["common", "rare", "uncommon"]);
    expect(run.rarePity).toBe(-500);
  });

  it("rule 124: a run starts at -5 points and three commons take it to -2", () => {
    const s = sim(game2());
    const key = rngKeys.offer(encounterKey(C("x"), null));
    for (const n of [0, 3, 6]) script.set(`${key}#${n}`, 9999);
    expect(s.state.run.rarePity).toBe(-500);
    rollCardOffer(s.game, s.state.run, key, "normal");
    expect(s.state.run.rarePity).toBe(-200);
  });

  it("rule 123: an offer is 3 different cards", () => {
    const game = game2();
    for (let n = 0; n < 50; n++) {
      const run = sim(game, { seed: seed(n) }).state.run;
      const offer = rollCardOffer(game, run, rngKeys.offer(encounterKey(C("x"), null)), "elite");
      expect(new Set(offer.map((o) => o.card)).size).toBe(3);
    }
  });

  it("rule 125: commons and uncommons come upgraded 25% of the time in Act 2 and 50% in Act 3, never in Act 1, and rares never", () => {
    const game = game2();
    const key = rngKeys.offer(encounterKey(C("x"), null));
    const upgradedAt = (act: 1 | 2 | 3, upgradeRoll: number, rarityRoll: number) => {
      script.clear();
      const run = sim(game).state.run;
      run.act = act;
      run.rarePity = 0;
      script.set(`${key}#0`, rarityRoll);
      script.set(`${key}#2`, upgradeRoll);
      return rollCardOffer(game, run, key, "normal")[0]!.tier > 0;
    };
    const common = 9999;
    const rare = 0;
    expect([upgradedAt(1, 0, common), upgradedAt(2, 2499, common), upgradedAt(2, 2500, common)]).toEqual([false, true, false]);
    expect([upgradedAt(3, 4999, common), upgradedAt(3, 5000, common), upgradedAt(3, 0, rare)]).toEqual([true, false, false]);
  });

  // A4 r2 (2026-12-18; the second game's LN439, LN440, LN461): a game may give each act the tier its offers arrive at and
  // the share that arrive one below it; rule 125 as it was holds where it gives none (the test above).
  it("rule 125 under `offerTierByAct`: a card arrives at the act's tier or one below at the act's share, rares among them, never below the found tier", () => {
    const base = game2();
    const game = { ...base, content: { ...base.content, economy: { ...base.content.economy, offerTierByAct: { tier: [1, 3, 4] as const, below: [5000, 0, 5000] as const } } } };
    const key = rngKeys.offer(encounterKey(C("x"), null));
    const tierAt = (act: 1 | 2 | 3, tierRoll: number, rarityRoll: number) => {
      script.clear();
      const run = sim(game).state.run;
      run.act = act;
      run.rarePity = 0;
      script.set(`${key}#0`, rarityRoll);
      script.set(`${key}#2`, tierRoll);
      return rollCardOffer(game, run, key, "normal")[0]!.tier;
    };
    const common = 9999;
    const rare = 0;
    // Act 1's tier 1, or one below it, the found tier (0 here); Act 2 shares none below.
    expect([tierAt(1, 0, common), tierAt(1, 9999, common)]).toEqual([0, 1]);
    expect([tierAt(2, 0, common), tierAt(2, 9999, rare)]).toEqual([3, 3]);
    expect([tierAt(3, 4999, common), tierAt(3, 5000, common), tierAt(3, 4999, rare), tierAt(3, 5000, rare)]).toEqual([3, 4, 3, 4]);
  });

  it("rule 101: a boss offers 3 rares and leaves the rolls of rarity alone", () => {
    const game = game2();
    const run = sim(game).state.run;
    const offer = rollCardOffer(game, run, rngKeys.offer(encounterKey(C("boss"), null)), "rare");
    expect(offer.every((o) => game.content.cards[o.card]!.rarity === "rare" && o.tier === 0)).toBe(true);
  });
});
