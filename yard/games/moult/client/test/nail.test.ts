// Hang It on the Nail was shown as her shell going to pieces, though it goes back on whole as her turn ends (2026-12-23).

import { expect, it } from "vitest";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";

it("her shell is hung up whole, and comes down on her as her turn ends", () => {
  let state = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular" })) as never as { run: { deck: Record<string, { card: string }> }; screen: { enc: { player: { block: number } } } };
  for (const c of Object.values(state.run.deck)) c.card = "nail";
  startEncounter({ game, state: state as never, log: createLog(false) }, { caseId: "a1_watchman" as never, soured: false, street: null });
  state.screen.enc.player.block = 14;
  const told = (t: "play" | "endTurn"): readonly string[] => {
    const before = observe(game, state as never), done = step(game, state as never, legalActions(game, state as never).find((x) => x.action.t === t)!.action);
    if (!done.ok) throw new Error(`no ${t}`);
    state = done.state as never;
    return cuesOf(done.events as never).flatMap((c) => cues.beats(c as never, { before, obs: observe(game, done.state), view: {}, level: "full" } as never)).flatMap((b) => (b.beat === "own" ? [b.move] : b.beat === "guard" ? [`guard ${b.amount}`] : []));
  };
  const up = told("play");
  expect(up).toContain("hangs");
  expect(up).not.toContain("bare");
  const down = told("endTurn");
  expect(down.indexOf("guard 14")).toBe(down.indexOf("unhangs") + 1);
});
