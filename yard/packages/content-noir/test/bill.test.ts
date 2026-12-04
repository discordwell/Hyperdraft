// The bill (bible part 1 rules 13, 83, 143, 165-174; the owner's "play now,
// pay later", 2026-12-03), through the real noir rules and the real `step`.
// Rolls are stated where a test needs one fall: a forced index just under a
// chance lands only at that chance or more, so it also proves the bill read.

import { describe, expect, it } from "vitest";
import type { Effect, ForcedRoll, GameState, RelicDef, RngKey } from "@yard/core";
import {
  SCHEMA,
  billChances,
  billOf,
  caseDef,
  caseId,
  cardId,
  cloneState,
  contentHash,
  createLog,
  encSim,
  encounterKey,
  endTurnThroughEnemyTurn,
  finishEndedEncounters,
  initialRun,
  legalActions,
  observe,
  progressSteps,
  relicId,
  rngKeys,
  seed,
  startEncounter,
  step,
} from "@yard/core";
import { act, BARTENDER, caseOf, edit, enc, end, gameWith, play, POST, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(60, ...ALL)] as never };
const relic = (id: string, effect: Effect, when: "reeling" | null = null): RelicDef => ({
  id: relicId(id),
  name: id,
  rarity: "common",
  passives: { triggers: [{ on: "turnStart", when: when === null ? null : { cond: "reeling" }, effect }], statics: [] },
});
const G = gameWith({
  cases: [caseOf("b_post", { enemies: [POST], steps: [big] }), caseOf("b_bar", { enemies: [BARTENDER], steps: [big] })],
  relics: [relic("b_steady", [{ op: "block", amount: 3 }], "reeling"), relic("b_morning", [{ op: "draw", n: 1 }])],
});
const tuning = G.content.tuning;

const PLAIN = ["duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk"];
const begin = (deck: string[], relics: string[] = [], c = "b_post") => start(G, { case: c, deck: [...deck, ...PLAIN].slice(0, Math.max(deck.length, 12)), relics });
const withDrunk = (s: GameState, drunk: number) => edit(s, (c) => void (enc(c).player.drunk = drunk));

/** States the rolls of the next turn: each place of its rule 13 draw, and its Reeling, as forced indices in [0, 10000). */
function rolls(s: GameState, blur: readonly number[], reel: number | null): GameState {
  return edit(s, (c) => {
    const e = enc(c);
    const next = e.turn + 1;
    const forced: Partial<Record<RngKey, ForcedRoll>> = { ...c.run.forced };
    blur.forEach((index, place) => void (forced[rngKeys.blur(e.key, next, place)] = { forced: "index", index }));
    if (reel !== null) forced[rngKeys.reeling(e.key, next)] = { forced: "index", index: reel };
    c.run = { ...c.run, forced };
  });
}

const blurred = (s: GameState) => enc(s).piles.hand.filter((h) => h.blurred === true).map((h) => h.uid as number);
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const ALL_LAND = Array<number>(10).fill(0);

describe("rule 13 (order): the bill is read before Drunk drops, Blur on the draw, Reeling before start-of-turn effects", () => {
  it("Drunk 3 is a bill of 1: rolls just under 20% and 25% land, so the read came before the drop to 2", () => {
    const s = end(G, rolls(withDrunk(begin([]), 3), Array<number>(5).fill(1999), 2499));
    expect([enc(s).player.drunk, blurred(s).length, enc(s).turnState.reeling]).toEqual([2, 5, true]);
  });

  it("the same rolls at Drunk 2 (no bill) land on nothing", () => {
    const s = end(G, rolls(withDrunk(begin([]), 2), ALL_LAND, 0));
    expect([enc(s).player.drunk, blurred(s), enc(s).turnState.reeling]).toEqual([1, [], false]);
  });

  it("a start-of-turn effect sees the Reeling, and a card it draws is never Blurred (rule 168)", () => {
    const s = end(G, rolls(withDrunk(begin([], ["b_steady", "b_morning"]), 4), ALL_LAND, 0));
    expect([enc(s).player.block, hand(s).length, blurred(s).length]).toEqual([3, 6, 5]);
    expect(enc(s).piles.hand[5]!.blurred).toBeUndefined();
  });
});

describe("rules 166 and 169: the odds", () => {
  /** Ends turn 1 at `drunk` on `trials` run seeds: the share of drawn cards Blurred and of turns Reeling. */
  function measure(drunk: number, trials: number): { blur: number; reel: number } {
    const base = withDrunk(begin([]), drunk);
    let cards = 0;
    let blurs = 0;
    let reels = 0;
    for (let k = 1; k <= trials; k++) {
      const s = end(G, edit(base, (c) => void (c.run = { ...c.run, seed: seed(9_100_000 + k) })));
      cards += enc(s).piles.hand.length;
      blurs += blurred(s).length;
      if (enc(s).turnState.reeling) reels++;
    }
    return { blur: blurs / cards, reel: reels / trials };
  }

  it.each([
    [2, 0, 0],
    [3, 0.2, 0.25],
    [4, 0.4, 0.5],
  ])("at Drunk %i about %f of drawn cards are Blurred and %f of turns Reeling", (drunk, blur, reel) => {
    const { blur: b, reel: r } = measure(drunk, 600);
    expect(billChances(billOf(drunk, tuning), tuning)).toEqual({ blur: blur * 10000, reel: reel * 10000 });
    // 3000 cards and 600 turns: a binomial standard error of under 1% and 2%.
    expect(Math.abs(b - blur)).toBeLessThan(0.03);
    expect(Math.abs(r - reel)).toBeLessThan(0.06);
  });
});

describe("rule 168: only rule 13's draw is Blurred", () => {
  it("a Pocket card kept from the turn before is clear, and cards drawn later in the turn are clear", () => {
    // Sleeve Card is Pocket: unplayed and unspent, it stays in the hand (rule 8). Turn 2 draws cards 6 to 10: the first
    // four come up Blurred on stated rolls, Case File (10) does not, and the two Snoops it draws are clear.
    const deck = ["sleeve_card", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "case_file", "snoop", "snoop", "snoop"];
    const s = end(G, rolls(withDrunk(begin(deck), 4), [0, 0, 0, 0, 9999], null));
    expect([hand(s), blurred(s)]).toEqual([[1, 6, 7, 8, 9, 10], [6, 7, 8, 9]]);
    const after = play(G, s, 10);
    expect([hand(after), blurred(after)]).toEqual([[1, 6, 7, 8, 9, 11, 12], [6, 7, 8, 9]]);
  });
});

describe("rules 169-170: Reeling and the miss", () => {
  const reeling = (deck: string[]) => end(G, rolls(withDrunk(begin(["duck", "duck", "duck", "duck", "duck", ...deck]), 3), Array<number>(5).fill(9999), 0));

  it("a Skill neither misses nor ends the Reeling; the first Attack misses and ends it; the next Attack lands", () => {
    let s = reeling(["duck", "jab", "jab", "duck", "duck"]);
    expect([hand(s), enc(s).turnState.reeling]).toEqual([[6, 7, 8, 9, 10], true]);
    s = play(G, s, 6);
    expect(enc(s).turnState.reeling).toBe(true);
    s = play(G, s, 7, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).turnState.reeling, enc(s).turnState.played]).toEqual([200, false, 2]);
    s = play(G, s, 8, 1);
    expect(enc(s).enemies[0]!.hp).toBe(200 - 6);
  });

  it("a missed Flurry lands none of its 3 hits", () => {
    const s = play(G, reeling(["flurry", "duck", "duck", "duck", "duck"]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).player.energy]).toEqual([200, 2]);
  });

  it("a missed Cheap Shot deals nothing and still applies its 2 Bleeding", () => {
    const s = play(G, reeling(["cheap_shot", "duck", "duck", "duck", "duck"]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).enemies[0]!.statuses.bleeding]).toEqual([200, 2]);
  });

  it("a missed Needle Beer still gives its energy and its Drink", () => {
    const s = play(G, reeling(["needle_beer", "duck", "duck", "duck", "duck"]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).player.energy, enc(s).player.drunk]).toEqual([200, 4, 3]);
  });
});

describe("rules 83 and 143: a bill never paid, and one an enemy runs up", () => {
  it("a case closed on the drinking turn clears Drunk: the next case starts at Drunk 0 with no bill", () => {
    let s = start(G, { case: "wine_cellar", deck: ["sweet_talk", "bathtub_gin", "bathtub_gin", "duck", "duck", "duck", "duck", "duck", "duck", "duck"] });
    s = edit(s, (c) => {
      for (const st of progressSteps(enc(c).progress).slice(0, 3)) st.filled = true;
    });
    s = play(G, play(G, s, 2), 3);
    expect(enc(s).player.drunk).toBe(4);
    // Sweet Talk's lips fills the last step: the case closes on the drinking turn.
    s = end(G, s, [1]);
    expect(s.run.lastEncounter).toEqual({ case: caseId("wine_cellar"), result: "victory", way: "cracked", turns: 1 });
    s = act(G, s, { t: "skipCard" }).state;
    const follow = legalActions(G, s).find((a) => a.action.t === "follow");
    s = act(G, s, follow!.action).state;
    const v = observe(G, s).screen;
    expect([enc(s).player.drunk, v.view === "encounter" && v.bill.next, blurred(s), enc(s).turnState.reeling]).toEqual([0, null, [], false]);
  });

  it("an enemy's Pour takes Drunk 2 to 3 for a bill of 1: a roll just under 20% lands, one at 20% does not", () => {
    const s = end(G, rolls(withDrunk(begin([], [], "b_bar"), 2), [1999, 2000, 1999, 2000, 1999], null));
    expect([enc(s).player.drunk, blurred(s)]).toEqual([2, [hand(s)[0], hand(s)[2], hand(s)[4]]]);
  });
});

/** A fresh encounter of a case with stated rolls from its very start: the deck in order, and forced blur and Reeling rolls. */
function startWith(caseName: string, deck: string[], relics: string[], forced: Partial<Record<RngKey, ForcedRoll>>): GameState {
  const run = initialRun(G, { seed: seed(1), difficulty: "regular", forced, deck: deck.map((card) => ({ card: cardId(card), upgraded: false })), hp: 70, gold: 99, relics: relics.map(relicId), flags: [] });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(G.content), run, screen: { screen: "board" } };
  const sim = { game: G, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(caseName), soured: false, street: caseDef(G.content, caseId(caseName)).street ? { act: 1, day: 2 } : null });
  finishEndedEncounters(sim);
  return state;
}

describe("Gin Mill (rules 13, 165): turn 1 reads its Drunk 4, a bill of 2, and turn 2 a bill of 1", () => {
  it("turn 1: rolls just under 40% and 50% land, one at 40% does not; turn 2: one just under 20% lands, one at 20% does not", () => {
    const encKey = encounterKey(caseId("b_post"), null);
    const forced: Partial<Record<RngKey, ForcedRoll>> = {
      [rngKeys.blur(encKey, 1, 0)]: { forced: "index", index: 3999 },
      [rngKeys.blur(encKey, 1, 1)]: { forced: "index", index: 4000 },
      [rngKeys.reeling(encKey, 1)]: { forced: "index", index: 4999 },
      [rngKeys.blur(encKey, 2, 0)]: { forced: "index", index: 1999 },
      [rngKeys.blur(encKey, 2, 1)]: { forced: "index", index: 2000 },
      [rngKeys.reeling(encKey, 2)]: { forced: "index", index: 2500 },
    };
    const s1 = startWith("b_post", PLAIN, ["gin_mill"], forced);
    expect([enc(s1).player.drunk, enc(s1).piles.hand.map((h) => h.blurred === true).slice(0, 2), enc(s1).turnState.reeling]).toEqual([3, [true, false], true]);
    const s2 = end(G, s1);
    expect([enc(s2).player.drunk, enc(s2).piles.hand.map((h) => h.blurred === true).slice(0, 2), enc(s2).turnState.reeling]).toEqual([2, [true, false], false]);
  });
});

describe("properties: the turn can always end, and Blur never outlasts the turn", () => {
  const DRINKS = ["bourbon", "bathtub_gin", "absinthe", "rotgut", "needle_beer", "applejack", "coffee_royale", "sacramental_wine"];
  const OTHERS = ["jab", "flurry", "cheap_shot", "duck", "snoop", "case_file", "sleeve_card", "black_coffee", "haymaker", "sweet_talk", "dutch_courage", "bruise"];
  const RELICS = ["hip_flask", "breath_mints", "iron_liver", "hair_of_the_dog", "rosas_tab", "bootleggers_truck", "gin_mill", "bar_tab", "swizzle_stick", "desk_drawer", "sleeve_holdout"];

  it("over random drink-heavy encounters with the drinking relics", () => {
    let x = 0x2545f491;
    const below = (n: number) => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) % n;
    };
    const bad: string[] = [];
    let turns = 0;
    let marked = 0;
    for (let i = 0; i < 60; i++) {
      const deck = Array.from({ length: 14 }, (_, j) => (j % 2 === 0 ? DRINKS[below(DRINKS.length)]! : OTHERS[below(OTHERS.length)]!));
      const relics = [...new Set(Array.from({ length: 1 + below(3) }, () => RELICS[below(RELICS.length)]!))];
      let s = startWith(i % 2 === 0 ? "b_post" : "b_bar", deck, relics, {});
      s = edit(s, (c) => void (c.run = { ...c.run, seed: seed(8_800_000 + i) }));
      for (let n = 0; n < 200 && s.screen.screen === "encounter" && enc(s).turn <= 12; n++) {
        const legal = legalActions(G, s);
        const e = enc(s);
        if (e.pending === null && !legal.some((l) => l.action.t === "endTurn")) bad.push(`encounter ${i} turn ${e.turn}: no way to end the turn`);
        const plays = legal.filter((l) => l.action.t === "play");
        const ending = e.pending === null && (plays.length === 0 || below(4) === 0);
        if (ending) {
          // Through the enemy turn on a copy: no Blur and no Reeling are left (rules 167, 170).
          const copy = cloneState(s);
          const es = encSim({ game: G, state: copy, log: createLog(false) });
          const ends = legal.filter((l) => l.action.t === "endTurn");
          const choice = ends[below(ends.length)]!.action;
          if (choice.t !== "endTurn") throw new Error("unreachable");
          endTurnThroughEnemyTurn(es, choice.spend, choice.optionalFirst);
          const through = copy.screen.screen === "encounter" ? copy.screen.enc : null;
          if (through !== null && (through.piles.hand.some((h) => h.blurred === true) || through.turnState.reeling)) {
            bad.push(`encounter ${i} turn ${e.turn}: Blur or Reeling outlasted the turn`);
          }
          // The cards still in hand after the enemy turn are kept into the next one (Pocket, Sleeve Holdout, Desk Drawer).
          const kept = new Set((through?.piles.hand ?? []).map((h) => h.uid as number));
          const r = step(G, s, choice, { events: false });
          if (!r.ok) throw new Error("rejected");
          s = r.state;
          turns++;
          if (s.screen.screen !== "encounter") break;
          const now = blurred(s);
          marked += now.length;
          if (now.some((u) => kept.has(u))) bad.push(`encounter ${i} turn ${enc(s).turn}: a card kept from the turn before is Blurred`);
          continue;
        }
        const pick = e.pending === null ? plays[below(plays.length)]! : legal[below(legal.length)]!;
        const r = step(G, s, pick.action, { events: false });
        if (!r.ok) throw new Error("rejected");
        s = r.state;
      }
    }
    expect(turns).toBeGreaterThan(300);
    expect(marked).toBeGreaterThan(100);
    expect(bad.slice(0, 10)).toEqual([]);
  }, 60_000);
});
