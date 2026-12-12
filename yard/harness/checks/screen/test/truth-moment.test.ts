// screen.truth and a frame held at a step's moment (ask beast T7-moment-truth-gate, 2026-12-11). The frames pass stopped
// holding a moment frame to its step's last numbers (shell gfx/run.ts `frameProblems`), and the gate's check went on
// reading it: the third game's burst frame drew the intents the replay had folded by then (6, 5, 5) beside a state
// that held the step's end (10, 7, 7), and failed the gate in three rounds running. A moment frame is not read; the
// same page with no moment tag fails as before.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadGame } from "../../../cmd/check.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { Game } from "../../types.ts";
import type { FrameFactsV2 } from "../facts.ts";
import truth from "../truth.check.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, testRoot } from "./ctx.ts";

/** The contract page's fight with its first intent chip drawn one higher than the state holds, tagged as given. */
function intentOff(tags: readonly string[]): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight") as Mutable<BaseFrame<FrameFactsV2>>;
  const page = f.pages["1440x900"] as Mutable<FrameFactsV2>;
  const chip = page.intents.flatMap((i) => i.chips).find((c) => c.n !== null)!;
  chip.n = chip.n! + 1;
  f.tags = [...f.tags, ...tags];
  return f as BaseFrame<FrameFactsV2>;
}

let t: TestRoot;
let game: Game;
beforeEach(async () => {
  t = testRoot("stub");
  game = await loadGame("stub");
});
afterEach(() => t.remove());

describe("screen.truth and a frame held at a step's moment", () => {
  it("fails an intent drawn off on a frame at rest", async () => {
    const v = await truth.run(game, plantRoot(t.ctx, "truth-at-rest", [intentOff([])]));
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.message)).toEqual(["the intent of e1 holds 2×6 and draws 2×7"]);
  });

  it("does not read the same page when its frame is held at a step's moment, and says how many it left", async () => {
    const v = await truth.run(game, plantRoot(t.ctx, "truth-at-moment", [intentOff(["moment:end"])]));
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/pages held at a step's moment, read at their step's end/);
  });
});
