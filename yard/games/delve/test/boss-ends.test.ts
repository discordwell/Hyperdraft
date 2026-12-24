// A boss's fight ends with him (A4 r1, the integrator, 2026-12-18; ask A3-arrivals-long, LN30: "the two boss fights ran
// on after the boss fell"). On whole Hard runs of the reference player the Great Tor's fight ran on up to 5 turns after
// it fell, against the wolves the noise woke, and the Mason's up to 3, against what came in after him. The pack states
// core's `bossFallEnds`: as a boss falls and none stands, every foe left flees. Played through the engine on each act's
// boss fight, with a foe beside the boss that a Sledgehammer, which strikes every foe, does not fell.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { kindId } from "../mechanics/course/kinds.ts";

const SLEDGES = Array.from({ length: 10 }, () => ({ card: kindId("sledge"), upgraded: true }));

function act(g: Game, s: GameState, key: string): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Ends the turn laying nothing. */
const pass = (g: Game, s: GameState): GameState => act(g, s, `endTurn:${payloadsOf(g).none(encSim({ game: g, state: s, log: createLog(false) }))}`);

/**
 * Boss fight `caseId` on `g`, Wren laying nothing until a foe other than the boss stands (his call, his rank or what the
 * noise woke; one is owed on the first turn, as the old noise's count carried in gave it), then the boss at 1
 * health, with no Guard, and every other foe at 1000, and a Sledgehammer laid: the fight's result, and how many foes stood beside him.
 */
function fellTheBossAlone(g: Game, caseId: CaseId): { readonly result: string | undefined; readonly beside: number } {
  let s = encounterState(g, { caseId, difficulty: "regular", soured: false, deck: SLEDGES, relics: [], flags: [], hp: 5000 }, 7);
  const isBoss = (id: string) => g.content.enemies[id as keyof typeof g.content.enemies]!.role === "boss";
  const noise = enc(s).mech?.["noise"] as { owed: number | null } | undefined;
  if (noise !== undefined) noise.owed = 1;
  for (let t = 0; t < 8 && enc(s).enemies.every((e) => isBoss(e.enemy)); t++) s = pass(g, s);
  const beside = enc(s).enemies.filter((e) => !isBoss(e.enemy)).length;
  for (const e of enc(s).enemies) [e.hp, e.block] = isBoss(e.enemy) ? [1, 0] : [1000, e.block];
  const sledge = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId("sledge"))!;
  // On blocks with no cut stone of the Mason's: a card laid on one is spent on it and does not fire.
  const stones = (enc(s).mech?.["course"] as { stones?: Readonly<Record<number, unknown>> } | undefined)?.stones ?? {};
  const free = [0, 1, 2, 3].find((i) => stones[i] === undefined && stones[i + 1] === undefined)!;
  const after = act(g, s, `endTurn:${sledge.uid}@${free}`);
  return { result: after.screen.screen === "encounter" ? undefined : after.run.lastEncounter?.result, beside };
}

describe("a boss's fight ends with him (ask A3-arrivals-long; core bossFallEnds)", () => {
  for (const [n, who] of [[7, "the Great Tor, with the wolves the noise woke"], [14, "the Mason, with what came in after him"], [20, "the King, with his rank"]] as const)
    it(`${who}: the fight is won as he falls`, () => {
      const r = fellTheBossAlone(game, fightId(n));
      expect(r.beside).toBeGreaterThan(0);
      expect(r.result).toBe("victory");
    });

  it("break: a pack without the rule, caught: the Tor's fight runs on after it falls", () => {
    const { bossFallEnds: _ends, ...rest } = game.content;
    const r = fellTheBossAlone({ ...game, content: rest }, fightId(7));
    expect(r.beside).toBeGreaterThan(0);
    expect(r.result).toBeUndefined();
  });
});
