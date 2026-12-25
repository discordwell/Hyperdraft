// The people whose places numbers of the wiki took on 2026-12-24 (mechanics/cage/foes): no room deals them, and a run saved with one of
// them in a fight goes on, so each still does what his page said, which is what the number that has his rule now does.

import { describe, expect, it } from "vitest";
import type { EnemyId, EnemyOrigin, GameState } from "../../../../packages/core/src/index.ts";
import { addEnemy, legalActions, step } from "../../../../packages/core/src/index.ts";
import { encounterState, rand, randomPolicy } from "../../../../packages/sim/src/index.ts";
import { ACT_TWO, ACT_TWO_PIECES, pieceCaseId } from "../../content/act2/index.ts";
import { game } from "../../content/index.ts";
import { edit } from "../helpers/cage-fixture.ts";

describe("those whose places the numbers took", () => {

  // A save keeps who stands there and how many waves were still to come, and finds the rest by the room's key.
  it("a fight saved with them in it is played to its end in the room as it is now, with the waves its room has since lost", () => {
    const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false, tier: 0 }));
    const gone = ["clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "white"].map((k) => `beast_a2_${k}` as EnemyId);
    for (const [i, p] of ACT_TWO_PIECES.filter((x) => x.oneHand === undefined && !["hard", "boss"].includes(x.kind)).entries()) {
      let s: GameState = edit(encounterState(game, { caseId: pieceCaseId(p), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, i + 1), (es) => {
        es.enc.enemies.splice(0);
        for (const [n, id] of [gone[i % gone.length]!, gone[(i + 3) % gone.length]!].entries()) addEnemy(es, id, { origin: `s${n}` as EnemyOrigin, cast: null, ownStep: null, from: null });
        es.enc.waves = [{ due: null, came: 0 }, { due: 2, came: 0 }, { due: 3, came: 0 }];
      }, game);
      const r = rand(i + 1);
      for (let n = 0; n < 3000 && s.screen.screen === "encounter"; n++) {
        const next = step(game, s, randomPolicy(r, legalActions(game, s)).action, { events: false });
        if (!next.ok) throw new Error(`${p.key}: not legal`);
        s = next.state;
      }
      expect([p.key, s.screen.screen]).not.toEqual([p.key, "encounter"]);
    }
    expect(ACT_TWO.enemies.filter((e) => gone.includes(e.id))).toHaveLength(gone.length);
  });
});
