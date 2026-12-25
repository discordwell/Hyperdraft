// The defects T5 round 4's lookers found that the fixer fixed at their causes (the run's results/T5/r4/p0/looker-*.md;
// LN35), one example each, each failing without its fix. Each title names its finding.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionKey, fenceOnlyCards, observe, rewardCards } from "../../../packages/core/src/index.ts";
import type { NamedAction } from "../../../packages/protocol/src/index.ts";
import { parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { applyBatch, newSession } from "../../../packages/players/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { PLACES } from "../mechanics/types.ts";
import { ARCHETYPES, deckFor } from "../players/decks.ts";
import { fightStart } from "../players/record.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

/** Wolves at the Door on Hard with these cards at these tiers, and Hard's Rubble: all drawn on turn 1. */
const fold = (deck: readonly (readonly [KindKey, number])[], difficulty: "regular" | "hard" = "hard"): GameState =>
  fightStart(game, { caseId: fightId(1), deck: deck.map(([k, tier]) => ({ card: kindId(k), tier })), hp: 70, maxHp: 70, mech: null, seed: 1000411, difficulty });

/** The step after a typed command, or its refusal. */
const act = (s: GameState, typed: string): GameState | string => {
  const r = applyBatch(game, s, [typed], 1);
  return r.stop === null ? r.state : r.stop.stop === "rejected" ? r.stop.reason : "interrupted";
};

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
});
