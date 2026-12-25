// No fight may be stood out for ever (2026-12-24): two of forty beginner's runs on Hard stood before SCP-939 for more than
// a hundred turns, since it bit only for Loud cards and they played none. So every room and every boss, on Regular and on
// Hard, must be won or lost within 60 turns by whoever only waits: one who ends every turn at once, and one who plays
// nothing but quiet cards that protect him. Rooms one hand long are left out. Whole fights, so all of it stands in this
// one file. From yard/: node_modules/.bin/vitest run --project game games/beast/test/stood-out.test.ts

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";

const TURNS = 60;
/** The quiet cards that protect him: what he starts with, and nine more a run can bring, each made better. */
const STARTS: readonly KindKey[] = ["put_up_bars", "duck"];
const PICKS: readonly KindKey[] = ["put_up_bars", "duck", "take_cover", "take_cover", "lean_in_hard", "brace", "gift_card", "clear_shelves", "steel_bars"];
const PROTECTS: ReadonlySet<string> = new Set([...STARTS, ...PICKS].map(kindId));

/**
 * Rooms one who only protects himself still stands out, each waiting for a word on what is to end it. Whoever gives one
 * its end takes it off this list, and this test holds it from then on.
 */
const STANDS_STILL: readonly string[] = ["beast_drains", "beast_catcher", "beast_tenant", "beast_a2_filing", "beast_years", "beast_good_time"];

const rooms = Object.values(game.content.cases).filter((c) => !ONE_HAND.flat().includes(c.id));

/** Whether a fight is still open after its 60th turn. */
function open(room: (typeof rooms)[number], difficulty: Difficulty, picks: readonly KindKey[], plays: boolean): boolean {
  const deck = [...game.content.starterDeck.map((card) => ({ card, upgraded: false, tier: 0 })), ...picks.map((k) => ({ card: kindId(k), upgraded: true, tier: 1 }))];
  let s: GameState = encounterState(game, { caseId: room.id, difficulty, soured: false, deck, relics: [], flags: [], hp: 70, act: room.act }, 1);
  while (s.screen.screen === "encounter" && s.screen.enc.outcome === null) {
    if (s.screen.enc.turn > TURNS) return true;
    const { run } = s, legal = legalActions(game, s);
    // A choice a card of his asks for is answered with the first there is.
    const next = (plays ? legal.find(({ action: a }) => (a.t === "play" ? PROTECTS.has(run.deck[a.card]!.card) : a.t !== "endTurn")) : undefined) ?? legal.find(({ action: a }) => a.t === "endTurn" && a.payload === "press") ?? legal[0]!;
    const r = step(game, s, next.action, { events: false });
    if (!r.ok) throw new Error(`${next.key} was refused`);
    s = r.state;
  }
  return false;
}
const stoodOut = (picks: readonly KindKey[], plays: boolean): string[] => rooms.flatMap((c) => (["regular", "hard"] as const).filter((d) => open(c, d, picks, plays)).map((d) => `${c.id}, ${d}`));

describe("no fight can be stood out for ever", () => {
  it("by one who ends every turn at once", () => {
    expect(rooms.length).toBeGreaterThan(60);
    expect(stoodOut([], false)).toEqual([]);
  });

  it.each([["the cards he starts with", []], ["nine more he has picked", PICKS]] as const)("by one who plays only quiet cards that protect him: %s", (_, picks) => {
    expect(stoodOut(picks, true).filter((x) => !STANDS_STILL.includes(x.split(",")[0]!))).toEqual([]);
  });

  it("lists as still open only rooms the game has", () => {
    expect(STANDS_STILL.filter((id) => !rooms.some((c) => c.id === id))).toEqual([]);
  });
});
