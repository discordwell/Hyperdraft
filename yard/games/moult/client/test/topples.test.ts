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

// It was drawn on its back at her feet for a third of a second and only then thrown up in the air to fall on it: a pose that
// has no picture of its own was drawn as the one it was about to take (2026-12-23). The snail shut itself up the same way.
describe.each([["watchman", "charge", "back"], ["wallfish", "", "shut"]] as const)("the %s", (foe, was, pose) => {
  it(`is seen as it was until it turns: ${pose}`, () => {
    const one = { height: 400, weight: "medium", kind: "fighter", dark: false } as const, c = new Company();
    c.place({ rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "wood", acting: null, bandTop: 0, figures: [
      { ...one, id: "player", art: "hero", faces: "right", feet: { x: 415, y: 560 }, mood: {} },
      { ...one, id: enemyId(1), art: `enemy/${foe}`, faces: "left", feet: { x: 1120, y: 560 }, mood: {} },
    ] } as unknown as StageScene, 0, true);
    const seen = (t: number): string => c.at(t).looks.find((l) => l.who === enemyId(1))!.pic;
    const poses = (to: string, t: number): void => c.beat({ beat: "own", who: enemyId(1), move: `poses:${to}` } as never, t, 200);
    if (was !== "") poses(was, 2000);
    const before = seen(2990);
    poses(pose, 3000);
    expect(seen(3010)).toBe(before);
    expect(seen(3080)).toBe(before);
    expect(seen(4500)).toBe(`foe/${foe}/${pose}`);
    expect(before).not.toBe(`foe/${foe}/${pose}`);
  });
});
