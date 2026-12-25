// The Watchman's charge stopped whole by her Shell: it is seen on its back as that happens, and from then on. It walked home
// on its feet and turned over once all of the turn had been told, so that whoever played it said it never did (2026-12-23).

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { cues } from "../beats.tsx";
import { Company } from "../stage/company.ts";
import { enemyId } from "../table.tsx";

const flat = (x: GameEvent | EventBlock): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);

/** The Watchman's fight at the turn it charges on, she with so much Shell; and the beats of the step that ends that turn. */
function charged(shell: number): readonly string[] {
  const state = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular" }));
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as never, soured: false, street: null });
  const ends = (s: typeof state) => step(game, s, observe(game, s).legal.find((l) => l.key.startsWith("end"))!.action);
  const first = ends(state);
  if (!first.ok || first.state.screen.screen !== "encounter") throw new Error("no fight");
  first.state.screen.enc.player.block = shell;
  const before = observe(game, first.state), then = ends(first.state);
  if (!then.ok) throw new Error("the turn does not end");
  const at = { before, obs: observe(game, then.state), level: "full", view: { encounter: null } } as unknown as Parameters<typeof cues.beats>[1];
  return then.events.flatMap(flat).filter((e) => e.e === "mech").flatMap((event) => cues.beats({ t: "event", event, within: [] } as never, at)).flatMap((b) => (b.beat === "own" && b.who === enemyId(1) ? [b.move] : []));
}

describe("the Watchman's charge", () => {
  it("stopped by her Shell, puts it on its back there and then", () => {
    expect(charged(28)).toContain("poses:back");
  });
  it("that gets through leaves it on its feet", () => {
    expect(charged(0)).not.toContain("poses:back");
  });
});
