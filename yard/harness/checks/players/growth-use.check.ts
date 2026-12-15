// Whether the measuring player uses the run's growth as a person does (`pnpm sim:growth`, WHY.md ask 2; the HT check's
// "not built" 6: a command held by no check, which read the owner's runs of a build nobody won on any more beside
// today's player). Read from `runs/<game>/lab/growth-use.json`, written by `pnpm sim:growth --game <game> --hard --out
// ...` with the measuring player: its runs beside a person's recorded runs of the same build alone (the content hash
// it was read on), how often each wins and how many acts of the run's growth each takes. A reading of other content is
// set aside. Advisory: it lists the player a person out-grows, for the stage to read its measures by. With no reading of
// this build, or one that read no person's run, it is untrusted, never a pass (ask beast T5-run-blind: it passed with no
// reading while the measuring player never took two of the game's four kinds of growth).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { Check, Verdict } from "../types.ts";
import { madeRuns } from "./job-result.ts";
import { labStamp } from "../content/lab-result.ts";

/** The reading as this check reads it (sim growth.ts `GrowthRead`, with the build it was read on). */
type GrowthUse = { readonly tool?: string; readonly verdict?: string; readonly reasons?: readonly string[]; readonly build?: string; readonly otherBuilds?: number; readonly people?: { readonly runs: number } | null; readonly player?: { readonly who: string; readonly runs: number; readonly won: number } };

export const growthUsePath = (runs: string, gameId: string): string => join(runs, gameId, "lab", "growth-use.json");

const check: Check = {
  id: "players.growth-use",
  rows: ["B5.29-growth-use"],
  level: "lab",
  cls: "advisory",
  holds: { stage: false, why: "a list" },
  stages: ["T5", "A2", "A3", "A6", "F3"],
  plants: ["players.growth-unused"],
  async run(game, ctx): Promise<Verdict> {
    const file = growthUsePath(madeRuns(ctx), ctx.gameId);
    const shown = join("runs", ctx.gameId, "lab", "growth-use.json");
    const cmd = `pnpm sim:growth --game ${ctx.gameId} --hard --out ${shown} (with the measuring player's flags)`;
    const base = { check: check.id, state: "pass" as const, stamp: labStamp(ctx, null) };
    const unread = { ...base, state: "untrusted" as const, examined: 0 };
    if (!existsSync(file)) return { ...unread, evidence: `untrusted: no reading at ${shown}: ${cmd}` };
    const r = JSON.parse(readFileSync(file, "utf8")) as GrowthUse;
    const now = contentHash(game.content);
    if (r.tool !== "growth-use" || r.build !== now) return { ...unread, evidence: `untrusted: ${shown} was read on ${r.build === undefined ? "no named build" : `content ${r.build}`}, and the game's is ${now}: set aside; ${cmd}` };
    const others = r.otherBuilds ?? 0;
    const blind = r.verdict === "blind" || (r.people?.runs ?? 0) === 0;
    return {
      ...base,
      state: r.verdict === "player" ? "fail" : blind ? "untrusted" : "pass",
      examined: (r.player?.runs ?? 0) + (r.people?.runs ?? 0),
      entries: r.verdict === "player" ? [{ path: shown }] : [],
      evidence: [
        `${r.player?.who ?? "the measuring player"} won ${r.player?.won ?? 0} of ${r.player?.runs ?? 0} runs; a person's runs of this build: ${r.people?.runs ?? 0}${others > 0 ? ` (${others} of other builds left out)` : ""}`,
        r.verdict === "player" ? `a person out-grows the player: ${(r.reasons ?? []).join("; ")}` : r.verdict === "blind" ? `not read: ${(r.reasons ?? []).join("; ")}` : "the player uses the run's growth as a person does",
      ].join("; "),
    };
  },
};

export default check;
