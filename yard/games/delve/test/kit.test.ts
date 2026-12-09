// Promise 17 (docs/yard/delve/mechanic/synthesis.md 16.2): each piece of the morning takes one thing off Stowe's side,
// four examples on the last fight (section 12; story 7.4). Each is played through the engine on the pack's own fight 20
// with the starter at slate, once with the piece in the kit and once without, the same seed both times.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import type { Piece } from "../content/kit.ts";
import { KIT } from "../content/kit.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const SLATE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));

/** Fight `n` of the pack with the starter at slate, the kit holding `pieces`. */
function fight(n: number, pieces: readonly Piece[], runSeed = 7): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: SLATE, relics: [], flags: pieces.map((p) => KIT[p]), hp: 70 }, runSeed);
}

function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

/** Ends the turn laying nothing. */
const pass = (s: GameState): GameState => act(s, `endTurn:${payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }))}`);

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Picks laid on the course's first blocks, as many as are in hand, up to four (every place's course holds four). */
function picksLaid(s: GameState): string {
  const picks = enc(s).piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId("pick"));
  return `endTurn:${picks.slice(0, 4).map((u, i) => `${u}@${i}`).join(",")}`;
}

describe("promise 17: each piece of the morning takes one thing off Stowe's side", () => {
  it("promise 17: dew, Stowe's tenders stop mending him", () => {
    // Stowe 50 below his health: his tenders mend him the simulation's 12 at his first blow, and nothing with dew.
    const mended = (pieces: readonly Piece[]) => {
      const s = fight(20, pieces);
      enc(s).enemies[0]!.hp -= 50;
      return enc(pass(s)).enemies[0]!.hp - enc(s).enemies[0]!.hp;
    };
    expect([mended(["warmth"]), mended(["warmth", "dew"])]).toEqual([12, 0]);
  });

  it("promise 17: song, Stowe's call brings no one", () => {
    const households = (pieces: readonly Piece[]) => enc(pass(pass(fight(20, pieces)))).enemies.filter((e) => e.enemy === foeId("household")).length;
    // Turn 1 is his first blow (warmth keeps Wren whole for the count); turn 2 is his call.
    expect([households(["warmth"]), households(["warmth", "song"])]).toEqual([1, 0]);
  });

  it("promise 17: colour, every foe of the last fight is lit as if a lampstone stood, and it takes no block", () => {
    const hidden = (pieces: readonly Piece[]) => {
      const v = observe(game, fight(20, pieces)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return v.enemies.map((e) => e.intentHidden === true);
    };
    // The Noon Hall's glare hides an unlit foe's intent (2.11); with colour Stowe's shows, and nothing was laid.
    expect([hidden([]), hidden(["colour"])]).toEqual([[true], [false]]);
    // No block went to it: the rows the course takes are the same with colour and without.
    const rows = (pieces: readonly Piece[]) => {
      const s = fight(20, pieces);
      return payloadsOf(game).menu(encSim({ game, state: s, log: createLog(false) }));
    };
    expect(rows(["colour"])).toEqual(rows([]));
  });

  it("promise 17: warmth, Stowe's first blow does nothing", () => {
    const lost = (pieces: readonly Piece[]) => {
      const s = fight(20, pieces);
      return s.run.hp - pass(s).run.hp;
    };
    expect(lost(["warmth"])).toBe(0);
    expect(lost([])).toBeGreaterThan(0);
  });
});

describe("the kit in a run, on the chassis's board", () => {
  it("each of four Noon Hall fights gives its piece as it closes, won by clearing the room", () => {
    const picks = Array.from({ length: 10 }, () => ({ card: kindId("pick"), upgraded: true }));
    for (const f of FIGHTS.filter((x) => x.gives !== undefined)) {
      const s = encounterState(game, { caseId: fightId(f.n), difficulty: "regular", soured: false, deck: picks, relics: [], flags: [], hp: 70 }, 7);
      // Every foe at 1 health: each Pick laid fells the front one, so one Work clears the room.
      for (const e of enc(s).enemies) e.hp = 1;
      const after = act(s, picksLaid(s));
      expect(after.run.lastEncounter?.result).toBe("victory");
      expect(after.run.flags).toEqual([KIT[f.gives!]]);
    }
  });
});
