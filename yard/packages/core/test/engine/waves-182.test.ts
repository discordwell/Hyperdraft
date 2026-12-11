// Rule 182's bound (Her Mark 4a, D, 2026-12-09). An elite's or boss's last wave came in again every time its room was
// cleared, with no end, so a player who fought and never filled the case's last steps fought for ever: the trace's
// expert in Ashworth's Mirrors (run expert regular 1063010, toward the 20,000-action cap), greedy in 3 runs of 100 on
// Regular, the expert on dev 1000157 for four hours. Here a deck that can only fight (one boot, no key, lens or book)
// clears both rooms again and again: the last wave comes back LAST_WAVE_AGAIN times, and the next clearing passes the
// case (rule 181), as cracking it would pay. At b1635c50 neither fight ended.

import { describe, expect, it } from "vitest";
import type { CardDef, EventBlock, Game, GameEvent, GameState } from "../../src/index.ts";
import { buildExampleState, cardId, caseId, legalActions, step } from "../../src/index.ts";
import { LAST_WAVE_AGAIN } from "../../src/mechanic.ts";
import { noir } from "../../../content-noir/src/index.ts";

const WIPE = cardId("test_wipe");
const wipeFace = { cost: 0, keywords: [], effect: [{ op: "damage", amount: 999, times: 1, target: { sel: "allEnemies" } }] } as const;
const wipe = { id: WIPE, name: "Wipe", rarity: "common", archetype: "neutral", type: "attack", symbols: ["boot"], base: wipeFace, upgraded: wipeFace } as unknown as CardDef;
const game: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [WIPE]: wipe } } };

function events(blocks: readonly EventBlock[]): GameEvent[] {
  return blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? events([c]) : [c])));
}

/** Plays every Wipe in hand, then ends the turn spending nothing, until the encounter ends or `cap` actions pass. */
function fightOnly(kase: string, cap: number): { readonly state: GameState; readonly again: number } {
  let state = buildExampleState(game, {
    case: caseId(kase), difficulty: "regular", hp: 70, gold: 99,
    deck: Array.from({ length: 10 }, (_, i) => ({ label: `c${i + 1}`, card: WIPE, upgraded: false })),
    relics: [], flags: [], shuffles: [], picks: [], enemies: {},
  });
  let again = 0;
  for (let n = 0; n < cap && state.screen.screen === "encounter"; n++) {
    const legal = legalActions(game, state);
    const pick = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.key === "endTurn:")!;
    const r = step(game, state, pick.action, { events: true });
    if (!r.ok) throw new Error(`refused ${pick.key}`);
    again += events(r.events).filter((e) => e.e === "waveIn" && e.why === "again").length;
    state = r.state;
  }
  return { state, again };
}

describe("rule 182: an elite's or boss's last wave comes in again a bounded number of times", () => {
  // The Spur, the boss this ran on at first, went with C10 (Her Mark 4c): the boss is the Ashworth House, one case a kit.
  for (const kase of ["ashworths_mirrors", "the_ashworth_house_bell_candle_chant"]) {
    it(`${kase}: a deck that can only fight passes the case once the last wave has come back ${LAST_WAVE_AGAIN} times`, () => {
      const { state, again } = fightOnly(kase, 2000);
      expect(state.screen.screen).not.toBe("encounter");
      expect(again).toBe(LAST_WAVE_AGAIN);
      expect(state.run.lastEncounter).toMatchObject({ case: kase, result: "victory", way: "passed" });
    });
  }
});
