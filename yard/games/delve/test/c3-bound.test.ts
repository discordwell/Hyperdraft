// The rollouts rung's work in one decision (A5 r2, 2026-12-21; late note LN748). Its runs on four Hard confirm seeds did
// not end in 15 minutes, where the rest took 9 to 509 seconds. On confirm 2000759 one decision made 3,367,742 engine
// steps: its rollouts reach a turn where one foe stands at 40 health against thirteen cards, every row wins, and the
// course's growth walks the orders of those rows until it has scored 200,000 payloads, once in every rollout. The rollout
// policy's turn search now stops at its own steps, and a decision starts no further round of rollouts past its own
// (packages/sim/src/encounter-search.ts C3_DEFAULTS).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { C3_DEFAULTS, EncounterSearchBot, botOptions, makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { rungsOf } from "../../../harness/jobs/ladder.ts";
import { game as pack } from "../content/index.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** The rollouts rung's flags, with its run policy read from `yard/`. */
function rungSpec() {
  const flags = rungsOf(readManifest("delve")).rungs.find((r) => r.id === "rollouts")!.flags;
  const at = flags.indexOf("--policy");
  return parseFlags(["--game", "delve", ...flags.map((f, i) => (i === at + 1 && f.includes("/") ? `${YARD}${f}` : f))]).spec;
}

const saved = JSON.parse(readFileSync(new URL("./fixtures/a5r2-c3-wide-won.json", import.meta.url), "utf8")) as { readonly what: string; readonly state: GameState };

describe("the rollouts rung's work in one decision", () => {
  it("a rollout turn that would walk 200,000 rows stops at the rollout policy's steps", () => {
    const o = botOptions(rungSpec());
    // One candidate and two rollouts: the second rollout's second turn is the walk (214,054 steps in all before).
    const bot = new EncounterSearchBot(pack, o, { ...C3_DEFAULTS(o.t2), width: 1, rollouts: 2 });
    const d = bot.decide(observe(pack, saved.state), publicModel(pack, saved.state));
    expect(d.steps).toBeLessThan(50_000);
  }, 120_000);

  it("the rung's own decision there makes fewer steps than its bound (3,367,742 before)", () => {
    const bot = makeBot(pack, rungSpec());
    const d = bot.decide(observe(pack, saved.state), publicModel(pack, saved.state));
    expect(d.steps).toBeLessThan(C3_DEFAULTS(botOptions(rungSpec()).t2).maxSteps);
  }, 120_000);
});
