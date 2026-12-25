// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack). Tier
// 0's invariants on every step of a fight in each place, by the random and greedy policies, as the X4 check's cut did;
// the greedy and searching players finishing a fight of each place; promise 10 on the pack's own fights; and the gate's
// check, `mechanic.contract`, clean on the pack and failing its plant.

import { describe, expect, it } from "vitest";
import type { CaseId, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { caseId, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const STONE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));

function fight(at: number | CaseId, deck = STONE, runSeed = 7, flags: readonly string[] = []): GameState {
  return encounterState(game, { caseId: typeof at === "number" ? fightId(at) : at, difficulty: "regular", soured: false, deck, relics: [], flags: flags as never, hp: 70 }, runSeed);
}

function act(s: GameState, key: string): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return { state: r.state, events: r.events };
}

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

describe("the course says what happened, through the pack", () => {
  const deckOf = (...keys: readonly Parameters<typeof kindId>[0][]) => keys.map((k) => ({ card: kindId(k), upgraded: true }));
  const BRACES = ["brace", "brace", "brace", "brace", "brace"] as const;
  const courseEvents = (events: readonly EventBlock[]) => flat(events).flatMap((e) => (e.e === "mech" && e.by === "course" ? [e.ev] : []));

  // Regression (T4 verifier, finding 4): the Work said `stoned` for every night thing a False Dawn (key `pail`) reached,
  // whether or not it lost its move. It says so once for each foe that did, and that foe does not act.
  it("a False Dawn on the meadow's wolves hits them and stops each still: it says so once a foe, and no wolf bites", () => {
    const s = fight(1, deckOf("pail", ...BRACES));
    const pail = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId("pail"))!.uid;
    const { state, events } = act(s, `endTurn:${pail}@0`);
    const before = enc(s).enemies.map((e) => e.hp);
    // The third wolf of fight 1's wave comes in at the end of the foes' turn (T5 r3), untouched.
    expect(enc(state).enemies.slice(0, before.length).map((e) => e.hp)).toEqual(before.map((hp) => hp - 10));
    expect(courseEvents(events).filter((e) => e === "stoned")).toHaveLength(before.length);
    expect(flat(events).filter((e) => e.e === "hit" && e.target.unit === "player")).toEqual([]);
    expect(state.run.hp).toBe(s.run.hp);
  });
});
