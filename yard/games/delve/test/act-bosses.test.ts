// An act with several bosses (content/bosses.ts; 2026-12-24, as asked): a run is dealt one of them as it begins, the one
// its player has not met first, and whatever shows who waits at the act's end shows that one. Acts 1 and 2 with a second
// boss each, whether one is built by now or not: a harder fight of the act stands in his place.

import { describe, expect, it } from "vitest";
import type { ActDef, ActNo, CaseId, Game, GameState, Profile } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, bossCase, createLog, ensureMap, newRun, profileAfterRun, seed } from "../../../packages/core/src/index.ts";
import { IDS } from "../content/act1/index.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { endsOn } from "../content/bosses.ts";
import { game } from "../content/index.ts";
import { digOf } from "../mechanics/course/dug.ts";
import { waitingAt } from "../mechanics/course/hard-rooms.ts";

const SECOND: Readonly<Record<number, CaseId>> = { 1: IDS.ice, 2: fightsIn("elite")[0]!.id };
const firstOf = (act: ActNo): CaseId => game.content.acts[act - 1]!.boss.fallback;
const withSecond = (undrawn?: true): Game => ({ ...game, content: { ...game.content, acts: game.content.acts.map((a): ActDef => (SECOND[a.act] === undefined ? a : { ...a, ...endsOn([{ id: a.boss.fallback }, { id: SECOND[a.act]!, ...(undrawn === undefined ? {} : { undrawn }) }]) })) as unknown as Game["content"]["acts"] } });
const two = withSecond();
const begun = (g: Game, n: number, profile: Profile = NEW_PROFILE): GameState => newRun(g, { seed: seed(n), difficulty: "hard", profile });
/** The run at the first step of an act. */
function at(act: ActNo, s: GameState, g: Game = two): GameState {
  const inner: GameState = { ...s, run: { ...s.run, act }, screen: { screen: "board" } };
  delete inner.run.map;
  ensureMap({ game: g, state: inner, log: createLog(false) });
  return inner;
}
const foesOf = (id: CaseId) => game.content.cases[id]!.enemies.map((e) => e.enemy);

describe.each([1, 2] as const)("act %i with a second boss", (act) => {
  it("ends on each of them in turn for one player", () => {
    for (let n = 1; n <= 12; n++) {
      let profile: Profile = NEW_PROFILE;
      const met = [0, 1].map((k) => {
        const s = begun(two, 100 * n + k, profile), boss = bossCase(two, { ...s.run, act });
        s.run.closed.push(boss);
        profile = profileAfterRun(profile, s, two);
        return boss;
      });
      expect(new Set(met), `player ${n}`).toEqual(new Set([firstOf(act), SECOND[act]]));
    }
  });

  it("shows him on its map from the first step on, and under the last page's way", () => {
    for (const boss of [firstOf(act), SECOND[act]!]) {
      const s = Array.from({ length: 40 }, (_, n) => begun(two, n + 1)).find((x) => bossCase(two, { ...x.run, act }) === boss)!, { run } = at(act, s), map = run.map!, stop = map.stops.find((x) => x.kind === LAST_STOP)!;
      expect(waitingAt(two, run, stop)?.foe).toBe(foesOf(boss)[0]);
      // A run lost in its first room.
      expect(digOf(two, { ...run, map: { ...map, at: map.stops[0]!.id } }).ahead.find((x) => x.act === act && x.kind === LAST_STOP)?.foes).toContain(foesOf(boss)[0]);
    }
  });
});
