// Rule 182's bound (Her Mark 4a, D, 2026-12-09). An elite's or boss's last wave came in again every time its room was
// cleared, with no end, so a player who fought and never filled the case's last steps fought for ever: the trace's
// expert in Ashworth's Mirrors (run expert regular 1063010, toward the 20,000-action cap), greedy in 3 runs of 100 on
// Regular, the expert on dev 1000157 for four hours. Here a deck that can only fight (one boot, no key, lens or book)
// clears both rooms again and again: the last wave comes back LAST_WAVE_AGAIN times, and the next clearing passes the
// case (rule 181), as cracking it would pay. At b1635c50 neither fight ended.
//
// Her Mark 5 (2026-12-12) gave the first game its own form of the rule (Tuning.lastWaveGrows; the owner: what repeats
// costs more each time it repeats, so a fight nobody finishes comes to an end one way or the other): a return in a row
// with no step filled since the last comes with 2 more Grit and half again the health; after a fill it comes as it first
// came. The bound is read on the game without the growth (the chassis's rule, which every other game plays), the growth
// on the first game as it is.

import { describe, expect, it } from "vitest";
import type { CardDef, EventBlock, Game, GameEvent, GameState } from "../../src/index.ts";
import { buildExampleState, cardId, caseId, enemyDef, enemyId, legalActions, step } from "../../src/index.ts";
import { grownHealth } from "../../src/engine/waves.ts";
import { LAST_WAVE_AGAIN } from "../../src/mechanic.ts";
import { noir } from "../../../content-noir/src/index.ts";

const WIPE = cardId("test_wipe");
const wipeFace = { cost: 0, keywords: [], effect: [{ op: "damage", amount: 999, times: 1, target: { sel: "allEnemies" } }] } as const;
const wipe = { id: WIPE, name: "Wipe", rarity: "common", archetype: "neutral", type: "attack", symbols: ["boot"], base: wipeFace, upgraded: wipeFace } as unknown as CardDef;
const grown: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [WIPE]: wipe } } };
const { lastWaveGrows: _grows, ...chassisTuning } = grown.content.tuning;
/** The game with the chassis's rule 182: its returns come as the wave first came. */
const game: Game = { ...grown, content: { ...grown.content, tuning: chassisTuning } };

function events(blocks: readonly EventBlock[]): GameEvent[] {
  return blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? events([c]) : [c])));
}

/** Plays every Wipe in hand, then ends the turn spending nothing, until the encounter ends or `cap` actions pass. */
function fightOnly(kase: string, cap: number, g: Game = game): { readonly state: GameState; readonly again: number; readonly returns: readonly GameEvent[][] } {
  let state = buildExampleState(g, {
    case: caseId(kase), difficulty: "regular", hp: 70, gold: 99,
    deck: Array.from({ length: 10 }, (_, i) => ({ label: `c${i + 1}`, card: WIPE, upgraded: false })),
    relics: [], flags: [], shuffles: [], picks: [], enemies: {},
  });
  let again = 0;
  // Each return's own events: its waveIn, the arrivals, the Grit they came with.
  const returns: GameEvent[][] = [];
  for (let n = 0; n < cap && state.screen.screen === "encounter"; n++) {
    const legal = legalActions(g, state);
    const pick = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.key === "endTurn:")!;
    const r = step(g, state, pick.action, { events: true });
    if (!r.ok) throw new Error(`refused ${pick.key}`);
    for (const e of events(r.events)) {
      if (e.e === "waveIn") {
        if (e.why === "again") again++;
        if (e.why === "again") returns.push([]);
      } else if (returns.length > 0 && (e.e === "arrived" || (e.e === "status" && e.status === "grit"))) returns[returns.length - 1]!.push(e);
    }
    state = r.state;
  }
  return { state, again, returns };
}

describe("rule 182: an elite's or boss's last wave comes in again a bounded number of times", () => {
  // The Spur, the boss this ran on at first, went with C10 (Her Mark 4c): the boss is the Ashworth House, one case a kit.
  // Act 3's people get up again (engine/down.ts), so its rooms go quiet and are never cleared: an Act 2 elite stands for the rule.
  it(`the_deacons_furnace: a deck that can only fight passes the case once the last wave has come back ${LAST_WAVE_AGAIN} times`, () => {
    const { state, again } = fightOnly("the_deacons_furnace", 2000);
    expect(state.screen.screen).not.toBe("encounter");
    expect(again).toBe(LAST_WAVE_AGAIN);
    expect(state.run.lastEncounter).toMatchObject({ case: "the_deacons_furnace", result: "victory", way: "passed" });
  });

  it("the_ashworth_house_bell_candle_chant: a deck that can only fight is bled out by the glass before the bound, the fight over all the same", () => {
    // Since Her Mark 5 the glass's reach leaves 4 Bleeding every other turn of the rite, and a deck that never fills the
    // rite never closes the glass: it ends the fight, with the deck beaten, before the 40th return.
    const { state, again } = fightOnly("the_ashworth_house_bell_candle_chant", 2000);
    expect(state.screen.screen).toBe("over");
    expect(again).toBeLessThan(LAST_WAVE_AGAIN);
    expect(state.run.lastEncounter).toMatchObject({ case: "the_ashworth_house_bell_candle_chant", result: "loss" });
  });
});

describe("rule 182's growth, the first game's (Her Mark 5): what repeats with no step filled costs more", () => {
  const man = enemyDef(grown.content, enemyId("torpedo")).hp;
  const { lastWaveGrows } = grown.content.tuning;

  it("the game states it: 2 Grit and half again the health a return in a row", () => {
    expect(lastWaveGrows).toEqual({ grit: 2, healthBps: 15000 });
  });

  it("at The Deacon's Furnace, a deck that only fights meets each return in a row with 2 more Grit and half again the health, and the fight ends before the bound", () => {
    const { state, again, returns } = fightOnly("the_deacons_furnace", 4000, grown);
    // The k-th return with nothing filled since the wave first came (k from 1; the check, 2026-12-12: the first return
    // came as the wave first came, where the rule's words grow it): each man at his health x 1.5^k, with 2k Grit.
    returns.slice(0, 6).forEach((r, i) => {
      const k = i + 1;
      const hps = r.flatMap((e) => (e.e === "arrived" ? [e.hp] : []));
      const grit = r.flatMap((e) => (e.e === "status" ? [e.after] : []));
      expect(hps).toEqual([grownHealth(man, 15000, k), grownHealth(man, 15000, k)]);
      expect(grit).toEqual([2 * k, 2 * k]);
    });
    expect(grownHealth(26, 15000, 3)).toBe(87);
    // The returns outgrow a deck that only fights: the men live through its turn, strike with their Grit, and the
    // fight ends, here with the player beaten, long before the 40 returns that would pass it.
    expect(again).toBeLessThan(LAST_WAVE_AGAIN);
    expect(state.screen.screen).toBe("over");
    expect(state.run.lastEncounter).toMatchObject({ case: "the_deacons_furnace", result: "loss" });
  });

  it("a step filled between two returns puts the next one back as the wave first came", () => {
    // Grind three returns, then fill a step by hand and clear the room once more.
    let state = buildExampleState(grown, {
      case: caseId("the_deacons_furnace"), difficulty: "regular", hp: 70, gold: 99,
      deck: Array.from({ length: 10 }, (_, i) => ({ label: `c${i + 1}`, card: WIPE, upgraded: false })),
      relics: [], flags: [], shuffles: [], picks: [], enemies: {},
    });
    const comesAgain = (s: GameState): { state: GameState; arrived: number[] } => {
      const arrived: number[] = [];
      for (let n = 0; n < 400; n++) {
        const legal = legalActions(grown, s);
        const pick = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.key === "endTurn:")!;
        const r = step(grown, s, pick.action, { events: true });
        if (!r.ok) throw new Error(`refused ${pick.key}`);
        s = r.state;
        const evs = events(r.events);
        const i = evs.findIndex((e) => e.e === "waveIn" && e.why === "again");
        if (i >= 0) {
          for (const e of evs.slice(i)) if (e.e === "arrived") arrived.push(e.hp);
          return { state: s, arrived };
        }
      }
      throw new Error("no return");
    };
    let r = comesAgain(state);
    for (let k = 1; k <= 2; k++) r = comesAgain(r.state);
    expect(r.arrived).toEqual([grownHealth(man, 15000, 3), grownHealth(man, 15000, 3)]);
    state = structuredClone(r.state);
    if (state.screen.screen !== "encounter") throw new Error("not in the fight");
    // Mark the first open step filled, as a spend would: the case has moved since the last return.
    const open = state.screen.enc.progress.beats.flatMap((b) => b.steps).find((x) => !x.filled)!;
    open.filled = true;
    r = comesAgain(state);
    expect(r.arrived).toEqual([man, man]);
  });
});
