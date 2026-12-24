// The defects T5 round 4's lookers found that the fixer fixed at their causes (the run's results/T5/r4/p0/looker-*.md;
// LN35), one example each, each failing without its fix. Each title names its finding.

import { describe, expect, it } from "vitest";
import type { GameState, RngKey } from "../../../packages/core/src/index.ts";
import { actionKey, cloneState, createLog, encSim, fenceOnlyCards, observe, payloadsOf, rewardCards, rollCardOffer } from "../../../packages/core/src/index.ts";
import type { NamedAction } from "../../../packages/protocol/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { applyBatch, forecastText, newSession } from "../../../packages/players/src/index.ts";
import { forecastWork, game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { PLACES } from "../mechanics/types.ts";
import { ARCHETYPES, deckFor } from "../players/decks.ts";
import { fightStart } from "../players/record.ts";
import { deckOf, edit, fightOf, fixture, inHand, raise, work } from "./helpers/course-fixture.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

/** Wolves at the Door on Hard with these cards at these tiers, and Hard's Rubble: all drawn on turn 1. */
const fold = (deck: readonly (readonly [KindKey, number])[], difficulty: "regular" | "hard" = "hard"): GameState =>
  fightStart(game, { caseId: fightId(1), deck: deck.map(([k, tier]) => ({ card: kindId(k), tier })), hp: 70, maxHp: 70, mech: null, seed: 1000411, difficulty });

/** The uid of the first card of a kind in the state's hand. */
const held = (s: GameState, key: KindKey | "rubble"): number => {
  const es = encSim({ game, state: s, log: createLog(false) });
  return es.enc.piles.hand.map((h) => h.uid).find((u) => s.run.deck[u]!.card === kindId(key as KindKey))!;
};

/** The step after a typed command, or its refusal. */
const act = (s: GameState, typed: string): GameState | string => {
  const r = applyBatch(game, s, [typed], 1);
  return r.stop === null ? r.state : r.stop.stop === "rejected" ? r.stop.reason : "interrupted";
};

describe("looker-first-timer F1: after a forge, a row typed as the actions name a card is read", () => {
  // Regression: the action list names a card at bluesilver by its tier's word, "Drive Home (bluesilver) #N" (core
  // cardOnScreen; X4c, ask T4-tier-word; it read "Drive Home++ #N" before); a row that named it so was refused as "not a
  // card in your hand", since the typed name matched only "name" and "name+".
  it("a row naming a forged card as the actions name it (Drive Home (bluesilver) #N) is read as that card", () => {
    const s = fold([["drive", 2], ["pick", 1], ["pick", 1], ["wall", 1]], "regular");
    const drive = held(s, "drive");
    const obs = observe(game, s);
    expect(actionNames(obs).some((n) => n.name.includes(`Drive Home+ #${drive}`))).toBe(true);
    // Two cards, so the list (one-card rows) does not hold the row as a name of its own: the looker's row.
    const pick = held(s, "pick");
    const r = parseCommand(`Work: Pick #${pick} on 1, Drive Home+ #${drive} on 2`, actionNames(obs), obs, game);
    expect(r.ok ? r.legal.key : r.error).toBe(`endTurn:${pick}@0,${drive}@1`);
    // The "+" forms the list used before still read the same row.
    const old = parseCommand(`Work: Pick+ #${pick} on 1, Drive Home++ #${drive} on 2`, actionNames(obs), obs, game);
    expect(old.ok ? old.legal.key : old.error).toBe(`endTurn:${pick}@0,${drive}@1`);
  });
});

describe("looker-screen S24, S25, S26; looker-rules R3, R4; looker-first-timer F5, F7: refused rows say why, by name, in act and in the forecast", () => {
  /** Turn 2 of Wolves at the Door on Hard, a Cairn standing on block 2, the Mattock, Drive Home, a Pick and the Rubble in hand. */
  const turnTwo = (): GameState => {
    const s = fold([["cairn", 1], ["mattock", 1], ["drive", 1], ["pick", 1]]);
    const next = act(s, `endTurn:${held(s, "cairn")}@1`);
    if (typeof next === "string") throw new Error(next);
    return next;
  };

  it("each refusal names the card and what is in its way, and the forecast gives the same reason as act", () => {
    const s = turnTwo();
    const [m, d, p, r] = [held(s, "mattock"), held(s, "drive"), held(s, "pick"), held(s, "rubble")];
    const rows: readonly (readonly [string, string])[] = [
      // T5 r8 F7: with blocks free, the refusal says when a card may go over a thing that stands; T5 r9 looker-screen V7:
      // in two short sentences.
      [`Work: Drive Home #${d} on 2`, "Cairn is on block 2, so lay Drive Home on block 1, 3 or 4"],
      [`Work: Mattock #${m} on 4`, "Mattock is 2 blocks wide, so from block 4 it runs past the last of 4 blocks"],
      [`Work: Pick #${p} on 5`, "there are 4 blocks, so there is no block 5 for Pick"],
      [`Work: Drive Home #${d} on 3, Pick #${p} on 3`, "Drive Home is already on block 3"],
      [`Work: Drive Home #${d} on 3, Drive Home #${d} on 4`, "Drive Home is in the row twice"],
      // S25: Rubble's refusal read "card #11 is not in your hand".
      [`Work: Rubble #${r} on 1`, "Rubble is never laid"],
    ];
    for (const [typed, why] of rows) {
      expect([typed, act(s, typed)]).toEqual([typed, `rejected by the game: ${why}`]);
      expect([typed, forecastText(game, s, typed, forecastWork)]).toEqual([typed, [`No forecast: "${typed}" cannot be done now: ${why}.`]]);
    }
  });

  it("S25: a row that lays Rubble by its number is refused as never laid, not as missing from the hand", () => {
    const s = turnTwo();
    const es = encSim({ game, state: s, log: createLog(false) });
    expect(payloadsOf(game).problem(es, `${held(s, "rubble")}@0`)).toBe("Rubble is never laid");
  });
});

describe("looker-rules R1, R2: a run can build the plan's archetypes, and a card it finds is no weaker than the starter's", () => {
  // Regression (R1): the starter's ten kinds were rarity "starter", which no reward offers: no run could take a second
  // wall, a Once More or a Staircase, or any Brace, and the forks' meadow decks hold them.
  // A3 r1 (LN77, 2026-12-12, the owner's row: "the starter's cards are weak basic attacks and blocks that any deck could
  // hold, so a card taken is better than the cards it sits among"): the pool's starter is six kinds a run starts with
  // and never takes again, rarity "starter"; Once More and Staircase are rewards, and a second wall or Lampstone
  // is Keld's bench's. So every kind is either offered or the starter's, never both, and every card of an archetype's
  // deck that is no starter kind is one a reward can offer. The forks' place decks keep the extra Picks, Braces,
  // Chisels and Mattocks they were measured with (bible/forks.json: settled controls, not a run's build).
  // ADDENDUM-12 (2026-12-19; LN538): the trader's second shelf holds kinds of its own (`fenceOnly`), which neither a
  // reward nor the starter holds; every kind is one of the three. And 2026-12-24: or it has left the game, and is offered nowhere.
  it("R1: every kind is a reward's, the starter's, the trader's own or one that has left, only one, and every other card of every archetype's deck is one a reward can offer", () => {
    const offered = new Set<string>(rewardCards(game).map((c) => c.id));
    const starter = new Set<string>(game.content.starterDeck);
    const own = new Set<string>(fenceOnlyCards(game).map((c) => c.id));
    const gone = new Set<string>(game.content.notOffered);
    for (const k of Object.keys(KINDS) as KindKey[]) expect([k, [offered, starter, own, gone].filter((s) => s.has(kindId(k))).length]).toEqual([k, 1]);
    for (const a of ARCHETYPES) for (const p of PLACES) for (const c of deckFor(a, p, 1)) if (!starter.has(kindId(c.key))) expect([a, p, c.key, offered.has(kindId(c.key))]).toEqual([a, p, c.key, true]);
  });

  // Regression (R2): every offer was tier 0, wood, a tier below the starter's stone, and nothing said so.
  it("R2: a card offered after a fight comes at the starter's tier", () => {
    const run = cloneState(newSession(game, "delve", 1000411, "regular").state).run;
    for (const tier of ["normal", "elite", "boss", "rare"] as const) {
      const offers = rollCardOffer(game, run, `offer/r4-${tier}` as RngKey, tier);
      expect(offers.length).toBeGreaterThan(0);
      for (const o of offers) expect([tier, o.card, o.tier]).toEqual([tier, o.card, game.content.tuning.starterTier]);
    }
  });
});

describe("looker-screen S27; looker-first-timer F9 (c): a Work says what does nothing and what does not fire", () => {
  // Regression (S27): a card that changes the cards to its right, with none there, fired and no line said it did nothing.
  it("S27: a Staircase with nothing to its right, and a Temper with no edge to its right, say so", () => {
    const s = fightOf("tor", ["grain", "brace", "brace", "brace", "brace", "brace"]);
    const { state, events } = work(s, `${inHand(s, "grain")[0]}@3`);
    expect(narrate(events, observe(fixture, s), observe(fixture, state))).toContain("Staircase on block 4: nothing is to its right for it to change.");
    // Temper is set on its block for one Work (round 5): laid on the last block, it has no edge to its right to lift.
    const t = fightOf("tor", ["temper", "brace", "brace", "brace", "brace", "brace", "brace"]);
    const w = work(t, `${inHand(t, "temper")[0]}@3`);
    expect(narrate(w.events, observe(fixture, t), observe(fixture, w.state))).toContain("Temper on block 4: nothing is to its right for it to change.");
  });

  // Regression (F9 (c)): a Pick right of the killing blow never fired, and neither the Work nor the forecast said so.
  it("F9 (c): when the last foe falls mid-Work, the Work says the cards to its right do not fire", () => {
    const s = edit(fightOf("wolf", ["drive", "pick", "pick", "pick", "pick", "pick"]), (es) => void (es.enc.enemies[0]!.hp = 3));
    const [a, b] = inHand(s, "pick");
    const { state, events } = work(s, `${a}@0,${b}@1`);
    expect(narrate(events, observe(fixture, s), observe(fixture, state))).toContain("The fight is over, so the card to the right does not activate.");
  });
});

describe("looker-screen S28: a battered wall's line agrees with the hit line", () => {
  // Regression: "Drystone Wall on block 2 takes 24." beside "12 taken by your walls", with nothing to say why.
  it("a wall a battering hit strikes says the hit's share and that it struck twice as hard", () => {
    const s0 = fightOf("three", ["wall", "brace", "brace", "brace", "brace", "brace"]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 0, { health: 60 }));
    const { state, events } = work(s, "");
    const lines = narrate(events, observe(fixture, s), observe(fixture, state));
    expect(lines).toContain("Drystone Wall on block 1 takes 16: a battering hit of 8 strikes a wall twice as hard.");
  });
});

describe("LN35 (1): the first act's strings, in words a person would say (looker-rules R5 to R8, looker-screen S29 to S32, looker-first-timer F2 to F4, F6, F8)", () => {
  const screen = (s: GameState) => renderObservation(observe(game, s));

  // Regression (R5): the screen's example, "Work: Pick #1 on 1, Chisel #4 on 2", named cards this hand did not hold.
  it("R5: the screen's example row is this hand's, and it is taken; the seam line names its diggers and their blocks", () => {
    const s = intoFirstFight(game, newSession(game, "delve", 1000411, "hard").state);
    const text = screen(s);
    const example = /type them left to right with their blocks, counted from 1: "([^"]+)"/.exec(text)?.[1];
    expect(example).toBeDefined();
    expect(typeof act(s, example!)).not.toBe("string");
    expect(text).not.toMatch(/#\d+(, #\d+)* reach it/);
    const m = fold([["mattock", 1], ["pick", 1], ["brace", 1], ["brace", 1]], "regular");
    expect(screen(m)).toMatch(/dig it with (Mattock on block 3 or Pick on block 4|Pick on block 4 or Mattock on block 3)\./);
  });

  // Regression (R6, F2): "fires at bluesilver" for a card whose tier changes nothing, and no line said what a tier was.
  it("R6: the screen says what a level is; a fire names a tier only where the card's numbers have one, and how many it gained", () => {
    const s = fightOf("tor", ["cairn", "pick", "brace", "brace", "brace", "brace"]);
    const { state, events } = work(s, `${inHand(s, "cairn")[0]}@0,${inHand(s, "pick")[0]}@1`);
    const lines = narrate(events, observe(fixture, s), observe(fixture, state));
    expect(lines).toContain("Block 1: Cairn activates.");
    expect(lines).toContain("Block 2: Pick activates, a level higher, at level 2.");
    expect(renderObservation(observe(fixture, s))).toContain("A card's numbers grow with its level.");
  });

  // Regression (R7, S29, F3): "Noise: o..; the next mark wakes Starving Wolf at noise level 1", "its tell".
  it("S29: the noise lines give a count and what reaching it does, with no mark, level or tell", () => {
    const s = fold([["pick", 1], ["pick", 1], ["mattock", 1], ["wall", 1]], "regular");
    const text = screen(s);
    expect(text).toMatch(/Noise: 0 of 3\. At 3 the dark hears you, and a Starving Wolf \(\d+ health\) wakes\./);
    expect(text).not.toMatch(/\bmark\b|noise level|\btell\b/);
  });

  it("F3: a fight that opens with noise carried from the act says why who sleeps there is heavier", () => {
    const s = fold([["pick", 1], ["pick", 1], ["mattock", 1], ["wall", 1]], "regular");
    const loud = cloneState(s);
    const es = encSim({ game, state: loud, log: createLog(false) });
    (es.enc.mech!["noise"] as unknown as { level0: number }).level0 = 1;
    expect(screen(loud)).toMatch(/The noise of your earlier fights in this act gives it \d+ more health and 2 more on each hit\./);
    expect(screen(s)).not.toMatch(/earlier fights/);
  });

  // Regression (F4): "rimes the rightmost free block", "4 rime" and "freezes": three words for frost.
  it("F4: frost has one word: the intent and the course line say freeze, never rime", () => {
    const s = fightStart(game, { caseId: fightId(6), deck: (["pick", "pick", "brace", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), tier: 1 })), hp: 70, maxHp: 70, mech: null, seed: 1000411 });
    const frosty = edit(s, (_es, c) => void (c.rime = { n: 2, until: 99 }), game);
    const text = screen(frosty);
    expect(text).toMatch(/\| 3 frozen \| 4 frozen/);
    expect(text).not.toMatch(/\brimes?\b/);
  });

  // Regression (S30, S31, R8, F6): card words a person would not say.
  // A3 r1 (2026-12-12; the pool's synthesis 11, the true-text judge's T2): "edge" (since 2026-12-23 "tool") is a keyword now, worn on every edge's
  // face with its glyph and taught on Temper's first showing, so it is no longer a term the screen has not shown; and
  // Temper (B1) lifts the edges to its right, naming none and Drive Home least of all.
  it("S30, S31: no card's words say a term the screen has not shown; Temper names the cards it raises, Drive Home no longer among them", () => {
    const words = (Object.keys(game.content.cards) as (keyof typeof game.content.cards)[]).map((id) => cardText(game, game.content.cards[id]!, 1) ?? "");
    for (const w of words) expect([w, /in place of the rest|with no top|Used up|shaken loose into the pack|heard as ore is|Rings:|never laid|^Width \d+\. Stands\./.test(w)]).toEqual([w, false]);
    const temper = cardText(game, game.content.cards[kindId("temper")]!, 1);
    expect(temper).toMatch(/[Tt]ools? to its right/);
    expect(temper).not.toMatch(/Drive Home/);
    // The pool's words (synthesis 11, T1): a wall's kind rule is its keyword, "Wall N, +M each turn", with its sentence in
    // the rules and the keyword's tooltip; its numbers and what it does at 0 health stay on its face.
    expect(cardText(game, game.content.cards[kindId("wall")]!, 1)).toMatch(/^Wall 10, \+5 each turn\.$/);
  });

  // Regression (S32, F8): the snap clause said for each of three wolves; the foes had no numbers; "intents are unread".
  it("S32: the foes line numbers foes that share a name and says the snap once", () => {
    const s = fightStart(game, { caseId: fightId(5), deck: (["pick", "pick", "brace", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), tier: 1 })), hp: 70, maxHp: 70, mech: null, seed: 1000411 });
    const text = screen(s);
    expect(text).toMatch(/Foes, front first: Starving Wolf \d+ \(front, lit, night thing\); Starving Wolf \d+ \(in the dark, night thing\); Starving Wolf \d+ \(in the dark, night thing\)\./);
    expect(text.match(/snaps back/g)).toHaveLength(1);
    expect(text).toMatch(/Each Starving Wolf snaps back \d+ when a card you lay hits it and no wall stands, unless that hit fells it or stops it still\./);
    expect(text).not.toMatch(/unread/);
  });
});

describe("looker-screen S33, S34: the forge's lines and its short command", () => {
  const forge = (name: string, uid: number): NamedAction => {
    const action = { t: "mech", id: "course", payload: `raise:${uid}` } as const;
    return { name, legal: { key: actionKey(action), action } };
  };
  const forgeActs: readonly NamedAction[] = [
    forge("Raise Drive Home+ #8 to level 2 (3 bluesilver ore)", 8),
    forge("Raise Pick+ #1 to level 2 (3 bluesilver ore)", 1),
    forge("Raise Pick+ #2 to level 2 (3 bluesilver ore)", 2),
  ];

  // Regression (S34): "Forge Drive Home" and "forge pick" read "unknown command"; so did a card the forge did not offer.
  it("S34: a forge typed by its card's name takes that offer; a card not offered is answered with what is", () => {
    const r = parseCommand("Raise Drive Home", forgeActs);
    expect(r.ok ? r.legal.key : r.error).toBe("mech:course:raise:8");
    const pick = parseCommand("raise pick", forgeActs);
    expect(pick.ok ? pick.legal.key : pick.error).toBe("mech:course:raise:1");
    const cairn = parseCommand("Raise Cairn", forgeActs);
    expect(cairn.ok ? cairn.legal.key : cairn.error).toMatch(/^"Raise Cairn" is not offered now\. Offered: Raise Drive Home\+ #8/);
  });

  // Regression (S33): the forecast's header read "Nothing is changed; the foes' turn is not in it".
  it("S33: the forecast's header says it changes nothing and leaves out the foes' turn, in plain words", () => {
    const s = intoFirstFight(game, newSession(game, "delve", 1000411, "hard").state);
    const example = /type them left to right with their blocks, counted from 1: "([^"]+)"/.exec(renderObservation(observe(game, s)))![1]!;
    expect(forecastText(game, s, example, forecastWork)[0]).toMatch(/^Forecast: Work: .*\. This changes nothing, and it does not show the foes' turn\.$/);
  });
});
