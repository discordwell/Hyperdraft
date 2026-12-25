// A real bug (a reader, 2026-12-25): a forfeit owed from the last fight landed before the Block his trophies start a fight with,
// so the Block he had been promised for that fight stopped none of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { CASES } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { dare } from "../mechanics/dare/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { CAGE, DARE, TROPHY_KEYS } from "../mechanics/types.ts";
import { read } from "./helpers/cage-fixture.ts";

/** A fight as it starts with this trophy, some of the run's cells behind it, and these forfeits owed. */
function started(k: TrophyKey, owed: readonly number[]): GameState {
  const state = cloneState(newRun(game, { seed: seed(3), difficulty: "regular" }));
  state.run.map!.at = state.run.map!.stops.find((x) => x.row === 0)!.id;
  state.run.relics.push(trophyId(k) as never);
  const cells = Array.from({ length: 12 }, () => ({ heads: 2, kinds: [], classes: [], row: 1, hundred: false }));
  state.run.mech = { ...state.run.mech, [CAGE]: { ...(state.run.mech![CAGE] as object), cells }, [DARE]: { owed: [...owed] } } as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASES[1]!.id, soured: false, street: { act: 1, day: 1 } });
  return state;
}
const plate = (s: GameState) => ({ hp: s.run.hp, block: read(s, game).enc.player.block });

describe("a forfeit owed from the last fight", () => {
  it("is stopped by the Block each trophy starts a fight with, and the fight says what it took", () => {
    const wrong: string[] = [];
    let stops = 0;
    for (const k of TROPHY_KEYS)
      for (const owed of [[3], [3, 7]]) {
        const all = owed.reduce((a, b) => a + b, 0), free = plate(started(k, [])), s = started(k, owed), es = read(s, game);
        const took = Math.max(0, all - free.block), view = dare.observe!(es, es.enc.mech![DARE]!) as unknown as DareView;
        const want = { hp: free.hp - took, block: Math.max(0, free.block - all), said: took, due: 0 }, is = { ...plate(s), said: view.took, due: view.due.length };
        if (JSON.stringify(is) !== JSON.stringify(want)) wrong.push(`${k}, ${all} owed: ${JSON.stringify(is)}, not ${JSON.stringify(want)}`);
        if (free.block > 0) stops++;
      }
    expect(wrong).toEqual([]);
    expect(stops).toBeGreaterThan(6);
  });
});
