// Drinking's third design (bible part 1 rules 13, 81, 83, 143, 165-174; the
// owner's numbers, BRIEF 5.3, 2026-12-04), through the real noir rules and the
// real `step`. Rolls are stated where a test needs one fall: a forced index
// just under a chance lands only at that chance or more, so it also proves
// which Drunk was read.

import { describe, expect, it } from "vitest";
import type { Effect, ForcedRoll, GameState, RelicDef, RngKey } from "@yard/core";
import { spendableCards } from "@yard/mechanics";
import { cardId, cardUid, caseDef, caseId, cloneState, contentHash, createLog, drunkChances, encounterKey, encSim, endTurnThroughEnemyTurn, finishEndedEncounters, initialRun, legalActions, observe, parseSpendPayload, progressSteps, relicId, rngKeys, SCHEMA, seed, spendAction, startEncounter, step } from "@yard/core";
import { act, BARTENDER, caseOf, edit, enc, end, flatEvents, gameWith, play, POST, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(60, ...ALL)] as never };
const relic = (id: string, effect: Effect): RelicDef => ({
  id: relicId(id),
  name: id,
  rarity: "common",
  passives: { triggers: [{ on: "turnStart", when: null, effect }], statics: [] },
});
const G = gameWith({
  cases: [caseOf("d_post", { enemies: [POST], steps: [big] }), caseOf("d_bar", { enemies: [BARTENDER], steps: [big] }), caseOf("d_two", { enemies: [POST, POST], steps: [big] })],
  relics: [relic("d_morning", [{ op: "draw", n: 1 }])],
});
const tuning = G.content.tuning;

const PLAIN = ["duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk", "duck", "snoop", "sweet_talk"];
const begin = (deck: string[], relics: string[] = [], c = "d_post") => start(G, { case: c, deck: [...deck, ...PLAIN].slice(0, Math.max(deck.length, 12)), relics });
const NONE = 9999;
const withDrunk = (s: GameState, drunk: number) => edit(s, (c) => void (enc(c).player.drunk = drunk));

/** States the next turn's rolls for each place of its rule 13 draw, as forced indices in [0, 10000): `miss` and `dead`; a place left out never lands. */
function rolls(s: GameState, miss: readonly number[], dead: readonly number[]): GameState {
  const pad = (xs: readonly number[]) => Array.from({ length: 6 }, (_, i) => xs[i] ?? NONE);
  return edit(s, (c) => {
    const e = enc(c);
    const next = e.turn + 1;
    const forced: Partial<Record<RngKey, ForcedRoll>> = { ...c.run.forced };
    pad(miss).forEach((index, place) => void (forced[rngKeys.miss(e.key, next, place)] = { forced: "index", index }));
    pad(dead).forEach((index, place) => void (forced[rngKeys.dead(e.key, next, place)] = { forced: "index", index }));
    c.run = { ...c.run, forced };
  });
}

const missing = (s: GameState) => enc(s).piles.hand.filter((h) => h.miss === true).map((h) => h.uid as number);
const dead = (s: GameState) => enc(s).piles.hand.filter((h) => h.dead === true).map((h) => h.uid as number);
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const five = (n: number) => Array<number>(5).fill(n);
const JABS = ["jab", "jab", "jab", "jab", "jab"];
const DUCKS = ["duck", "duck", "duck", "duck", "duck"];

describe("rule 165: the owner's numbers (BRIEF 5.3, 2026-12-04)", () => {
  it("nothing up to 2; from 3 the miss and then the dead symbols rise 20 points in turn, to 80/80 at 10", () => {
    const table = Array.from({ length: 11 }, (_, d) => {
      const c = drunkChances(d, tuning);
      return [c.miss / 100, c.dead / 100];
    });
    expect(table).toEqual([[0, 0], [0, 0], [0, 0], [20, 0], [20, 20], [40, 20], [40, 40], [60, 40], [60, 60], [80, 60], [80, 80]]);
  });
});

describe("rule 13 (order): Drunk is read before it drops, and each card of the draw is rolled as it joins the hand", () => {
  it("Drunk 3: miss rolls just under 20% land on the Attack cards, dead rolls at 0 land on nothing, and Drunk drops to 2", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, ...JABS]), 3), five(1999), five(0)));
    expect([enc(s).player.drunk, enc(s).turnState.drunkRead, missing(s), dead(s)]).toEqual([2, 3, [6, 7, 8, 9, 10], []]);
  });

  it("Drunk 4: dead rolls just under 20% land, one at 20% does not", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, ...JABS]), 4), five(NONE), [1999, 2000, 1999, 2000, 1999]));
    expect([missing(s), dead(s)]).toEqual([[], [6, 8, 10]]);
  });

  it("the same rolls at Drunk 2 land on nothing", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, ...JABS]), 2), five(0), five(0)));
    expect([enc(s).player.drunk, missing(s), dead(s)]).toEqual([1, [], []]);
  });

  it("a Skill is never marked to miss, only an Attack card", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, "duck", "snoop", "jab", "sweet_talk", "case_file"]), 9), five(0), five(NONE)));
    expect(missing(s)).toEqual([8]);
  });

  it("a card a start-of-turn effect draws is never marked (rule 169)", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, ...JABS, "jab"], ["d_morning"]), 10), five(0), five(0)));
    expect([hand(s).length, missing(s).length, dead(s).length]).toEqual([6, 5, 5]);
    expect([enc(s).piles.hand[5]!.miss, enc(s).piles.hand[5]!.dead]).toEqual([undefined, undefined]);
  });
});

describe("rule 165's chances against 2,000 keyed rolls at each Drunk", () => {
  /** Ends turn 1 at `drunk` on 400 run seeds, 5 cards each: the share of Attack cards marked to miss and of cards with dead symbols. */
  function measure(drunk: number): { miss: number; dead: number } {
    const base = withDrunk(begin([...JABS, ...JABS, ...JABS]), drunk);
    let cards = 0;
    let misses = 0;
    let deads = 0;
    for (let k = 1; k <= 400; k++) {
      const s = end(G, edit(base, (c) => void (c.run = { ...c.run, seed: seed(9_100_000 + k) })));
      cards += enc(s).piles.hand.length;
      misses += missing(s).length;
      deads += dead(s).length;
    }
    return { miss: misses / cards, dead: deads / cards };
  }

  it.each([3, 4, 5, 6, 7, 8, 9, 10])("at Drunk %i the marks fall within 3 points of the stated chances", (drunk) => {
    const want = drunkChances(drunk, tuning);
    const got = measure(drunk);
    // 2,000 rolls: a binomial standard error of 0.9 points at most, so 3 points is past 3 errors.
    expect(Math.abs(got.miss - want.miss / 10000)).toBeLessThan(0.03);
    expect(Math.abs(got.dead - want.dead / 10000)).toBeLessThan(0.03);
  });
});

describe("rule 169: only rule 13's draw is rolled", () => {
  it("a Pocket card kept from the turn before is clear, and cards drawn later in the turn are clear", () => {
    const deck = ["sleeve_card", "duck", "duck", "duck", "duck", "jab", "jab", "jab", "jab", "case_file", "jab", "jab", "snoop"];
    const s = end(G, rolls(withDrunk(begin(deck), 10), [0, 0, 0, 0, NONE], [0, 0, 0, 0, NONE]));
    expect([hand(s), missing(s), dead(s)]).toEqual([[1, 6, 7, 8, 9, 10], [6, 7, 8, 9], [6, 7, 8, 9]]);
    const after = play(G, s, 10);
    expect([hand(after), missing(after), dead(after)]).toEqual([[1, 6, 7, 8, 9, 11, 12], [6, 7, 8, 9], [6, 7, 8, 9]]);
  });
});

describe("rule 167: a miss", () => {
  const marked = (deck: string[], miss: number[]) => end(G, rolls(withDrunk(begin([...DUCKS, ...deck]), 3), miss, five(NONE)));

  it("an Attack card marked to miss deals no damage and still counts as played; an unmarked one lands; a Skill plays as written", () => {
    let s = marked(["duck", "jab", "jab", "duck", "duck"], [NONE, 0, NONE, NONE, NONE]);
    expect(missing(s)).toEqual([7]);
    s = play(G, s, 6);
    s = play(G, s, 7, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).turnState.played]).toEqual([200, 2]);
    s = play(G, s, 8, 1);
    expect(enc(s).enemies[0]!.hp).toBe(200 - 6);
  });

  it("a missed Flurry lands none of its hits", () => {
    const s = play(G, marked(["flurry", "duck", "duck", "duck", "duck"], [0]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).player.energy]).toEqual([200, 2]);
  });

  it("a missed Cheap Shot deals nothing and still applies its Bleeding: the rest of its text happens", () => {
    const s = play(G, marked(["cheap_shot", "duck", "duck", "duck", "duck"], [0]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).enemies[0]!.statuses.bleeding]).toEqual([200, 3]);
  });

  it("a missed Needle Beer still gives its energy and its Drink", () => {
    const s = play(G, marked(["needle_beer", "duck", "duck", "duck", "duck"], [0]), 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).player.drunk]).toEqual([200, 3]);
  });

  it("a missed Brass Tacks defeats nothing, so it draws nothing", () => {
    let s = marked(["brass_tacks", "duck", "duck", "duck", "duck"], [0]);
    s = edit(s, (c) => void (enc(c).enemies[0]!.hp = 5));
    s = play(G, s, 6, 1);
    expect([enc(s).enemies.length, hand(s).length]).toEqual([1, 4]);
  });

  it("an Attack card marked to miss can still be spent", () => {
    const s = marked(["jab", "duck", "duck", "duck", "duck"], [0]);
    expect(spendableCards(encSim({ game: G, state: s, log: createLog(false) }))).toContain(6);
  });

  it("the marks end with the turn: a missed Attack drawn again next turn on a roll that does not land hits", () => {
    let s = marked(["jab", "duck", "duck", "duck", "duck"], [0]);
    s = rolls(s, five(NONE), five(NONE));
    s = end(G, s);
    expect(missing(s)).toEqual([]);
  });
});

describe("Drunk and Disorderly: a miss hits the whole room", () => {
  const drunkRoom = (deck: string[], miss: number[], up = false, relics: string[] = []) => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, "drunk_and_disorderly", ...deck], relics, "d_two"), 3), [NONE, ...miss], five(NONE)));
    return play(G, up ? edit(s, (c) => void Object.assign(c.run.deck[cardUid(6)]!, { tier: 1 })) : s, 6);
  };
  const card = (s: GameState, uid: number) => { const v = observe(G, s).screen; return v.view === "encounter" ? v.hand.find((h) => h.uid === uid)! : null!; };
  const lost = (s: GameState) => enc(s).enemies.map((e) => 200 - e.hp);

  it("the card marked to miss says what it does to everybody, and does it", () => {
    const s = drunkRoom(["jab", "jab", "duck", "duck"], [0]);
    expect([card(s, 7).miss, card(s, 7).text, card(s, 8).miss, card(s, 8).text]).toEqual(["sweeps", "Deal 6 damage to all enemies.", null, "Deal 6 damage."]);
    expect(lost(play(G, s, 7, 1))).toEqual([6, 6]);
    expect(lost(play(G, s, 8, 1))).toEqual([6, 0]);
  });

  it("upgraded it hits them twice, each of a card's hits; what it lays on its target stays on its target", () => {
    const s = drunkRoom(["flurry", "cheap_shot", "duck", "duck"], [0, 0], true);
    const [one, three] = [card(s, 8).text, card(s, 7).text];
    expect([three, one]).toEqual(["Deal 3 damage to all enemies 8 times.", "Deal 6 damage to all enemies twice. Apply 3 Bleeding."]);
    expect(lost(play(G, s, 7, 1))).toEqual([24, 24]);
    const cheap = play(G, s, 8, 2);
    expect([lost(cheap), enc(cheap).enemies.map((e) => e.statuses.bleeding ?? 0)]).toEqual([[12, 12], [0, 3]]);
  });

  // Regression (played, 2026-12-24): a Called Shot wore the sign and hit one man a turn later.
  it("a blow that lands next turn lands on everybody then", () => {
    for (const up of [false, true]) {
      // The Habit lies in play as the hand is drawn: a card is rolled as it joins the hand.
      let s = edit(begin([...DUCKS, "called_shot", "drunk_and_disorderly", "duck", "duck", "duck"], [], "d_two"), (c) => {
        const { piles } = enc(c);
        piles.unseen = piles.unseen.filter((u) => u !== cardUid(7));
        piles.habits.push(cardUid(7));
        if (up) Object.assign(c.run.deck[cardUid(7)]!, { tier: 1 });
      });
      s = end(G, rolls(withDrunk(s, 3), [0, NONE, NONE, NONE], five(NONE)));
      expect([card(s, 6).miss, card(s, 6).text]).toEqual(["sweeps", `Next turn, deal 18 damage to all enemies${up ? " twice" : ""}.`]);
      const called = play(G, s, 6, 1);
      expect([lost(called), lost(end(G, called))]).toEqual([[0, 0], up ? [36, 36] : [18, 18]]);
    }
  });

  // Regression (played, 2026-12-24): "twice twice more", and symbols that read as men.
  it("upgraded, the hits a condition adds are counted out, and what a card grows by is named", () => {
    const s = edit(drunkRoom(["kick_him_when_down", "the_murder_weapon", "duck", "duck"], [0, 0], true), (c) => void (progressSteps(enc(c).progress)[0]!.placed = 3));
    expect([card(s, 7).text, card(s, 8).text]).toEqual([
      "Deal 6 damage to all enemies twice. If the target has half its health or less, deal 6 damage to all enemies 4 times more.",
      "Take any number of symbols off the open steps. Deal 8 damage to all enemies twice, plus 10 for each symbol.",
    ]);
    const hurt = edit(s, (c) => void (enc(c).enemies[0]!.hp = 100));
    expect(lost(play(G, hurt, 7, 1)).map((n, i) => n - (i === 0 ? 100 : 0))).toEqual([36, 36]);
  });

  it("it pours for itself: sober, laid on the table, it brings the misses it wants; a Drink card in all things", () => {
    for (const [up, relics, drunk] of [[false, [], 5], [true, [], 5], [false, ["hip_flask"], 0]] as const) {
      const s = edit(begin(["drunk_and_disorderly", "jab", "duck", "duck", "duck", ...DUCKS], [...relics], "d_two"), (c) => { if (up) Object.assign(c.run.deck[cardUid(1)]!, { tier: 1 }); });
      const laid = play(G, s, 1);
      expect([enc(laid).player.drunk, card(laid, 2).miss]).toEqual([drunk, null]);
    }
    const full = withDrunk(begin(["drunk_and_disorderly", ...DUCKS], [], "d_two"), 10);
    expect(legalActions(G, full).some((l) => l.action.t === "play" && l.action.card === 1)).toBe(false);
  });

  it("it is still a miss for whatever waits for one, and a second copy hits nobody again", () => {
    const s = drunkRoom(["jab", "drunk_and_disorderly", "duck", "duck"], [0], false, ["bootleggers_truck"]);
    expect(lost(play(G, play(G, s, 8), 7, 1))).toEqual(lost(play(G, s, 7, 1)));
    expect(Math.min(...lost(play(G, s, 7, 1)))).toBeGreaterThan(6);
  });

  it("with Iron Liver nothing misses, so it changes nothing", () => {
    const s = drunkRoom(["jab", "duck", "duck", "duck"], [0], false, ["iron_liver"]);
    expect([card(s, 7).miss, lost(play(G, s, 7, 1))]).toEqual(["paid", [6, 0]]);
  });
});

describe("rule 168: dead symbols", () => {
  const deadAt = (deck: string[], deadRolls: number[]) => end(G, rolls(withDrunk(begin([...DUCKS, ...deck]), 4), five(NONE), deadRolls));

  it("a card with dead symbols can be played but not spent", () => {
    const s = deadAt(["snoop", "duck", "duck", "duck", "duck"], [0]);
    const es = encSim({ game: G, state: s, log: createLog(false) });
    expect([dead(s), spendableCards(es).includes(6 as never)]).toEqual([[6], false]);
    expect(legalActions(G, s).some((l) => l.action.t === "play" && l.action.card === 6)).toBe(true);
    expect(legalActions(G, s).some((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.includes(6 as never))).toBe(false);
  });

  it("pairs with nothing: two Ducks side by side are not Paired when the second's symbols are dead", () => {
    const s = deadAt(["duck", "duck", "snoop", "case_file", "sweet_talk"], [NONE, 0]);
    expect([dead(s), enc(s).piles.hand.slice(0, 2).map((h) => h.paired)]).toEqual([[7], [false, false]]);
  });

  it("a Both card played with dead symbols spends nothing at the end of the turn, and does not count for the Floor", () => {
    let s = deadAt(["smoking_gun", "duck", "duck", "duck", "duck"], [0]);
    s = play(G, s, 6, 1);
    const r = act(G, s, spendAction([]));
    const placed = progressSteps(enc(r.state).progress)[0]!.placed;
    expect([placed, enc(s).enemies[0]!.hp]).toEqual([0, 200 - 8]);
  });

  it("a card a Drink Hair of the Dog answers gets its symbols back and can be spent", () => {
    let s = end(G, rolls(withDrunk(begin([...DUCKS, "snoop", "bourbon", "duck", "duck", "duck"], ["hair_of_the_dog"]), 4), five(NONE), [0, NONE, NONE, NONE, NONE]));
    expect(dead(s)).toEqual([6]);
    s = play(G, s, 7);
    expect([dead(s), spendableCards(encSim({ game: G, state: s, log: createLog(false) })).includes(6 as never)]).toEqual([[], true]);
  });
});

describe("the drinking relics under the new costs", () => {
  it("Iron Liver: an Attack card marked to miss costs 1 more and hits", () => {
    let s = end(G, rolls(withDrunk(begin([...DUCKS, "jab", "duck", "duck", "duck", "duck"], ["iron_liver"]), 3), [0], five(NONE)));
    const v = observe(G, s).screen;
    const jab = v.view === "encounter" ? v.hand.find((h) => h.uid === 6) : undefined;
    expect([jab?.miss, jab?.cost]).toEqual(["paid", 2]);
    s = play(G, s, 6, 1);
    expect([enc(s).enemies[0]!.hp, enc(s).player.energy]).toEqual([194, 1]);
  });

  it("Open Tab: a card with dead symbols spends as 1 wild", () => {
    let s = end(G, rolls(withDrunk(begin([...DUCKS, "case_file", "duck", "duck", "duck", "duck"], ["rosas_tab"]), 4), five(NONE), [0]));
    expect(spendableCards(encSim({ game: G, state: s, log: createLog(false) }))).toContain(6);
    const r = act(G, s, spendAction([6 as never]));
    expect(flatEvents(r.events).find((e) => e.e === "spent")?.["symbols"]).toEqual(["wild"]);
    s = r.state;
    expect(progressSteps(enc(s).progress)[0]!.placed).toBe(1);
  });

  it("Bootlegger's Truck: each Attack card that misses deals 5 to every enemy", () => {
    let s = start(G, { case: "d_two", deck: [...DUCKS, "jab", "jab", "duck", "duck", "duck", ...PLAIN], relics: ["bootleggers_truck"] });
    s = end(G, rolls(withDrunk(s, 3), [0, 0], five(NONE)));
    s = play(G, play(G, s, 6, 1), 7, 2);
    expect(enc(s).enemies.map((e) => e.hp)).toEqual([190, 190]);
  });
});

describe("rule 81: at 10 he refuses another drink", () => {
  it("no Drink card can be played at 10, not even Hip Flask's free one; one that is not a drink can", () => {
    const s = withDrunk(begin(["bourbon", "shot_of_rye", "duck", "jab", "snoop"], ["hip_flask"]), 10);
    const plays = legalActions(G, s).flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : []));
    expect(plays.includes(1)).toBe(false);
    expect(plays.includes(2)).toBe(false);
    expect(plays.includes(3)).toBe(true);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && [v.drinking.refuses, v.hand.find((h) => h.uid === 1)?.refused, v.hand.find((h) => h.uid === 1)?.why]).toEqual([true, true, "you refuse another drink at Drunk 10 (rule 81)"]);
  });

  it("a Drink 2 at 9 stops at 10", () => {
    const s = play(G, withDrunk(begin(["bathtub_gin", "duck", "duck", "duck", "duck"]), 9), 1);
    expect(enc(s).player.drunk).toBe(10);
  });
});

describe("rules 83 and 143: Drunk never read, and Drunk an enemy pours", () => {
  it("a case closed on the drinking turn clears Drunk: the next case starts at Drunk 0 with nothing to read", () => {
    let s = start(G, { case: "wine_cellar", deck: ["sweet_talk", "bathtub_gin", "bathtub_gin", "duck", "duck", "duck", "duck", "duck", "duck", "duck"] });
    s = edit(s, (c) => {
      for (const st of progressSteps(enc(c).progress).slice(0, 3)) st.filled = true;
    });
    s = play(G, play(G, s, 2), 3);
    expect(enc(s).player.drunk).toBe(4);
    s = end(G, s, [1]);
    expect(s.run.lastEncounter).toEqual({ case: caseId("wine_cellar"), result: "victory", way: "cracked", turns: 1 });
    s = act(G, s, { t: "skipCard" }).state;
    const follow = legalActions(G, s).find((a) => a.action.t === "follow");
    s = act(G, s, follow!.action).state;
    const v = observe(G, s).screen;
    expect([enc(s).player.drunk, v.view === "encounter" && v.drinking.next, missing(s), dead(s)]).toEqual([0, null, [], []]);
  });

  it("an enemy's Pour takes Drunk 2 to 3: the next turn reads 3, so a miss roll just under 20% lands", () => {
    const s = end(G, rolls(withDrunk(begin([...DUCKS, ...JABS], [], "d_bar"), 2), [1999, 2000, 1999, 2000, 1999], five(0)));
    expect([enc(s).turnState.drunkRead, missing(s), dead(s)]).toEqual([3, [6, 8, 10], []]);
  });
});

/** A fresh encounter of a case with stated rolls from its very start. */
function startWith(caseName: string, deck: string[], relics: string[], forced: Partial<Record<RngKey, ForcedRoll>>): GameState {
  const run = initialRun(G, { seed: seed(1), difficulty: "regular", forced, deck: deck.map((card) => ({ card: cardId(card), upgraded: false })), hp: 70, gold: 99, relics: relics.map(relicId), flags: [] });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(G.content), run, screen: { screen: "board" } };
  const sim = { game: G, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(caseName), soured: false, street: caseDef(G.content, caseId(caseName)).street ? { act: 1, day: 2 } : null });
  finishEndedEncounters(sim);
  return state;
}

describe("Gin Mill (rules 13, 165): turn 1 reads its Drunk 5 and turn 2 reads 4", () => {
  it("turn 1: a miss roll just under 40% lands and one at 40% does not; turn 2: a dead roll just under 20% lands and one at 20% does not", () => {
    const encKey = encounterKey(caseId("d_post"), null);
    const f = (index: number) => ({ forced: "index", index }) as const;
    const forced: Partial<Record<RngKey, ForcedRoll>> = {
      [rngKeys.miss(encKey, 1, 0)]: f(3999),
      [rngKeys.miss(encKey, 1, 1)]: f(4000),
      [rngKeys.dead(encKey, 2, 0)]: f(1999),
      [rngKeys.dead(encKey, 2, 1)]: f(2000),
    };
    const s1 = startWith("d_post", [...JABS, ...JABS, ...PLAIN], ["gin_mill"], forced);
    expect([enc(s1).player.drunk, enc(s1).piles.hand.map((h) => h.miss === true).slice(0, 2)]).toEqual([4, [true, false]]);
    const s2 = end(G, s1);
    expect([enc(s2).player.drunk, enc(s2).piles.hand.map((h) => h.dead === true).slice(0, 2)]).toEqual([3, [true, false]]);
  });
});

describe("properties: the turn can always end, and no mark outlasts the turn", () => {
  const DRINKS = ["bourbon", "bathtub_gin", "absinthe", "rotgut", "needle_beer", "applejack", "coffee_royale", "sacramental_wine"];
  const OTHERS = ["jab", "flurry", "cheap_shot", "duck", "snoop", "case_file", "sleeve_card", "black_coffee", "haymaker", "sweet_talk", "dutch_courage", "bruise", "smoking_gun"];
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
      let s = startWith(i % 2 === 0 ? "d_post" : "d_bar", deck, relics, {});
      s = edit(s, (c) => void (c.run = { ...c.run, seed: seed(8_800_000 + i) }));
      for (let n = 0; n < 200 && s.screen.screen === "encounter" && enc(s).turn <= 12; n++) {
        const legal = legalActions(G, s);
        const e = enc(s);
        if (e.pending === null && !legal.some((l) => l.action.t === "endTurn")) bad.push(`encounter ${i} turn ${e.turn}: no way to end the turn`);
        if (e.player.drunk > tuning.drunkCap) bad.push(`encounter ${i} turn ${e.turn}: Drunk ${e.player.drunk} above the cap`);
        const plays = legal.filter((l) => l.action.t === "play");
        const ending = e.pending === null && (plays.length === 0 || below(4) === 0);
        if (ending) {
          // Through the enemy turn on a copy: no mark is left (rule 171).
          const copy = cloneState(s);
          const es = encSim({ game: G, state: copy, log: createLog(false) });
          const ends = legal.filter((l) => l.action.t === "endTurn");
          const choice = ends[below(ends.length)]!.action;
          if (choice.t !== "endTurn") throw new Error("unreachable");
          endTurnThroughEnemyTurn(es, choice.payload);
          const through = copy.screen.screen === "encounter" ? copy.screen.enc : null;
          if (through !== null && through.piles.hand.some((h) => h.miss === true || h.dead === true)) bad.push(`encounter ${i} turn ${e.turn}: a mark outlasted the turn`);
          // The cards still in hand after the enemy turn are kept into the next one (Pocket, Sleeve Holdout, Desk Drawer).
          const kept = new Set((through?.piles.hand ?? []).map((h) => h.uid as number));
          const r = step(G, s, choice, { events: false });
          if (!r.ok) throw new Error("rejected");
          s = r.state;
          turns++;
          if (s.screen.screen !== "encounter") break;
          const now = [...new Set([...missing(s), ...dead(s)])];
          marked += now.length;
          if (now.some((u) => kept.has(u))) bad.push(`encounter ${i} turn ${enc(s).turn}: a card kept from the turn before is marked`);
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
