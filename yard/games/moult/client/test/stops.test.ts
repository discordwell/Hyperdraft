// The rest of a card that had broken a shell struck whoever climbed out of it, for 0 each time, and over a door that had
// shut the sign of its blow stood on till the card was told (2026-12-23).

import { describe, expect, it } from "vitest";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";

/** What the page shows of All Four at Once (four hits for 7) at the first foe of a room that has so much health left; or else for 20, at one that is about to butt. */
function shows(room: string, hp: number | null): readonly Beat[] {
  const state = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular" })) as never as { run: { deck: Record<string, { card: string }> }; screen: { enc: { player: { energy: number; statuses: { grit: number } }; enemies: { hp: number; block: number; cursor: { taken: number }; intent: { action: string } }[] } } };
  for (const c of Object.values(state.run.deck)) c.card = "four";
  startEncounter({ game, state: state as never, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  Object.assign(state.screen.enc.player, { energy: 9 });
  const [first] = state.screen.enc.enemies;
  state.screen.enc.player.statuses.grit = hp === null ? 19 : 6;
  if (hp !== null) first!.hp = hp;
  else Object.assign(first!, { block: 0, cursor: { ...first!.cursor, taken: 2 }, intent: { ...first!.intent, action: "butts" } });
  const before = observe(game, state as never), play = legalActions(game, state as never).find((x) => x.action.t === "play")!;
  const done = step(game, state as never, play.action);
  if (!done.ok) throw new Error("no such play");
  const at = { before, obs: observe(game, done.state), view: {}, level: "full" } as never;
  return cuesOf(done.events as never).flatMap((c) => cues.beats(c as never, at));
}
const told = (all: readonly Beat[]): readonly string[] => all.flatMap((b) => (b.beat === "hit" ? [`hit ${b.amount}`] : b.beat === "guard" ? ["guard"] : b.beat === "own" ? [`${b.move.split(":")[0]!}${b.n === undefined ? "" : ` ${b.n}`}`] : []));

describe("a blow that is stopped", () => {
  it("ends in the shell it breaks, and nobody who climbs out of it is struck", () => {
    for (const room of ["a3_dowager", "a3_loy"]) {
      const all = told(shows(room, 9));
      expect(all.filter((x) => x.startsWith("hit"))).toEqual(["hit 7", "hit 7"]);
      expect(all.indexOf("last 300")).toBeLessThan(all.indexOf("becomes"));
    }
  });
  it("is drawn back for again where a door has shut on it, and the door's own blow is off", () => {
    const all = told(shows("a3_embrasure", null)), shut = all.indexOf("guard");
    expect(all.filter((x) => x.startsWith("hit"))).toEqual(["hit 20", "hit 20", "hit 15", "hit 20"]);
    expect(all.indexOf("means")).toBeLessThan(shut);
    expect(all.indexOf("again 3")).toBeGreaterThan(shut);
    expect(all.slice(all.indexOf("again 3")).filter((x) => x.startsWith("hit"))).toHaveLength(3);
  });
});
