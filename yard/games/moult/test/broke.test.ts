// Who she broke on the way is told by a flag, whoever it was: whose shell Loy has on at the end, and whose pictures the story shows. Of a
// boss that has none of these there is nothing, and never another boss's.

import { describe, expect, it } from "vitest";
import { createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { endingPanels } from "../../../packages/core/src/run/rewards.ts";
import { game } from "../content/index.ts";
import { brokeFlag } from "../content/story.ts";

type Loy = { readonly moult: { readonly beasts: { readonly loy: { readonly shells: readonly string[] } } } };
/** The shells Loy has to hand as the last fight opens on a run with these flags. */
function shells(flags: readonly string[], of = game): readonly string[] {
  const state = newRun(of, { seed: seed(5), difficulty: "hard" });
  Object.assign(state.run, { act: 3, flags: [...flags] });
  startEncounter({ game: of, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  return (state.screen.enc.mech as unknown as Loy).moult.beasts.loy.shells;
}

describe("the bosses she broke on the way", () => {
  it("are whose shells Loy has", () => {
    expect(shells(["robber", "hornet"].map(brokeFlag))).toEqual(["loy_king", "loy_robber", "loy_hornet", "loy_her"]);
  });
  // 2026-12-24: of a boss Loy had no shell of, he took one of the three old ones by chance.
  it("and of one whose shell Loy has not got, there is none, and no other's", () => {
    const { loy_hornet: _, ...enemies } = game.content.enemies as Record<string, never>, less = { ...game, content: { ...game.content, enemies } } as unknown as typeof game;
    expect(shells(["robber", "hornet"].map(brokeFlag), less)).toEqual(["loy_king", "loy_robber", "loy_her"]);
  });
  // 2026-12-24: the first boss's pictures were shown for any the story did not know.
  it("and the story has a boss's own pictures or none", () => {
    const short = { ...game, content: { ...game.content, acts: game.content.acts.slice(0, 1).map((a) => ({ ...a, ending: game.content.map!.scenes!.find((s) => s.id === "to-hasp")!.panels })) } } as unknown as typeof game;
    const told = (flags: readonly string[]): readonly string[] => { const { run } = newRun(game, { seed: seed(1), difficulty: "hard" }); return endingPanels(short, { ...run, flags: flags as never }).map((p) => p.panel); };
    expect(told([brokeFlag("hornet")])).toEqual(["scene/sold-hornet", "scene/loy-hornet", "scene/hasp"]);
    expect(told([brokeFlag("somebody_new")])).toEqual(["scene/hasp"]);
  });
});
