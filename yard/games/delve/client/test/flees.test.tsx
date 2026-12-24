// A foe that flees as its boss falls (core `bossFallEnds`): before Work its tag says that, as the log then does.
// Regression (a first player, 2026-12-22): the tag over the Great Tor's second wolf said 0, and the log that it flees.

import { describe, expect, it } from "vitest";
import type { Action, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, payloadsOf, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { NOISE } from "../../mechanics/types.ts";
import { afterLine } from "../fight.tsx";
import { turnOf } from "../turn.tsx";

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const act = (s: GameState, action: Action) => {
  const r = step(game, s, action, { events: true });
  if (!r.ok) throw new Error("refused");
  return r;
};

/** The Great Tor's fight with a wolf that waited for her standing in front of him, and Sledgehammers, which strike every foe, in hand. */
function beside(wolf: number): GameState {
  const caseId = fightId(7);
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("sledge"), upgraded: true }));
  let s: GameState = { ...cloneState(encounterState(game, { caseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 5000 }, 7)), screen: { screen: "board" } };
  s.run.mech = { ...s.run.mech, [NOISE]: { act: 1, count: 0, waits: { kind: "delve_wolf", level: 1 } } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId, soured: false, street: null });
  for (let t = 0; t < 4 && s.screen.screen === "encounter" && s.screen.enc.enemies.length < 2; t++) s = act(s, legalAction(game, s, `endTurn:${payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }))}`)!.action).state;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) [e.hp, e.block] = [e.enemy === "delve_tor" ? 1 : wolf, 0];
  return s;
}

describe("a foe that flees as its boss falls", () => {
  it.each([[1000, "flees"], [1, "falls"]] as const)("a wolf of %i beside the Great Tor %s, and its tag before Work says so", (health, how) => {
    const s = beside(health);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const row = [{ uid: s.screen.enc.piles.hand[0]!.uid as unknown as number, at: 0 }];
    const { won, foes } = turnOf(game, s, row)!.after;
    expect(won).toBe(true);
    const wolf = foes.find((f) => f.uid === (s.screen.screen === "encounter" ? (s.screen.enc.enemies.find((e) => e.enemy === "delve_wolf")!.uid as unknown as number) : -1))!;
    expect(wolf.flees === true).toBe(how === "flees");
    expect(afterLine(wolf, won)).toBe(how === "flees" ? "It flees as the boss falls, and the fight is won." : "It falls, and the fight is won.");
    const gone = flat(act(s, { t: "endTurn", payload: payloadOf(row) }).events).flatMap((e) => (e.e === "defeated" && (e.enemy as unknown as number) === wolf.uid ? [e.how] : []));
    expect(gone).toEqual([how === "flees" ? "fled" : "killed"]);
  });
});
