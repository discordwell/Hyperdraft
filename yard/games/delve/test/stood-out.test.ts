// No fight may be stood out for ever (2026-12-24; two runs of the Beast stood before one boss for more than a hundred
// turns): every fight, on Regular and on Hard, must be won or lost within 60 turns by whoever only waits: one who works
// with nothing laid, and one who lays nothing but walls and Guard. Whole fights, so all of it stands in this one file.
// From yard/: node_modules/.bin/vitest run --project game games/delve/test/stood-out.test.ts

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, legalActions, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const TURNS = 60;
/** What protects Wren and makes no noise: what she starts with, and nine more a run can bring, each a level up. */
const STARTS: readonly KindKey[] = ["brace", "wall", "lamp"];
const PICKS: readonly KindKey[] = ["wall", "wall", "standing", "rampart", "brace", "behindstones", "digin", "raisecourse", "dowsing"];
const PROTECTS: ReadonlySet<string> = new Set([...STARTS, ...PICKS].map(kindId));
/** More blocks than any course has. */
const BLOCKS = 12;

/**
 * Fights one who only protects herself still stands out, each waiting for a word on what is to end it. Whoever gives one
 * its end takes it off this list, and this test holds it from then on. The Miners: once the Rise of the King's Miner is
 * past the most his pick can be, the pick strikes for nothing (mechanics/course/foes/household.ts `struck`).
 */
const STANDS_STILL: readonly string[] = ["delve_fight_15"];

const fights = Object.values(game.content.cases);

/** The turn's payload: nothing laid, or each card of the hand that protects her on the first block that takes it. */
function laid(s: GameState, lays: boolean): string {
  let row = payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }));
  if (!lays || s.screen.screen !== "encounter") return row;
  for (const { uid } of s.screen.enc.piles.hand.filter((h) => PROTECTS.has(s.run.deck[h.uid]!.card)))
    for (let block = 1; block <= BLOCKS; block++) {
      const next = `${row === "" ? "" : `${row},`}${uid}@${block}`;
      if (legalAction(game, s, `endTurn:${next}`) === null) continue;
      row = next;
      break;
    }
  return row;
}

/** Whether a fight is still open after its 60th turn. */
function open(fight: (typeof fights)[number], difficulty: Difficulty, picks: readonly KindKey[], lays: boolean): boolean {
  const deck = [...STARTER.map((k) => ({ card: kindId(k), upgraded: true, tier: 1 })), ...picks.map((k) => ({ card: kindId(k), upgraded: true, tier: 2 }))];
  let s: GameState = encounterState(game, { caseId: fight.id, difficulty, soured: false, deck, relics: [], flags: [], hp: 70, act: fight.act }, 1);
  while (s.screen.screen === "encounter" && s.screen.enc.outcome === null) {
    if (s.screen.enc.turn > TURNS) return true;
    const next = legalAction(game, s, `endTurn:${laid(s, lays)}`) ?? legalActions(game, s)[0]!;
    const r = step(game, s, next.action, { events: false });
    if (!r.ok) throw new Error(`${next.key} was refused`);
    s = r.state;
  }
  return false;
}
const stoodOut = (picks: readonly KindKey[], lays: boolean): string[] => fights.flatMap((c) => (["regular", "hard"] as const).filter((d) => open(c, d, picks, lays)).map((d) => `${c.id}, ${d}`));

describe("no fight can be stood out for ever", () => {
  it("by one who lays nothing", () => {
    expect(fights.length).toBeGreaterThan(50);
    expect(stoodOut([], false)).toEqual([]);
  });

  it.each([["what she starts with", []], ["nine more she has picked", PICKS]] as const)("by one who lays only walls and Guard: %s", (_, picks) => {
    expect(stoodOut(picks, true).filter((x) => !STANDS_STILL.includes(x.split(",")[0]!))).toEqual([]);
  });

  it("lists as still open only fights the game has", () => {
    expect(STANDS_STILL.filter((id) => !fights.some((c) => c.id === id))).toEqual([]);
  });
});
