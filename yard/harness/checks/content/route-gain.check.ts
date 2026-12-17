// A map's choices matter (BRIEF 5.27, the owner's golden rule: the paths and every stop's kind are seen ahead "so you
// can basically plot your way out through the act"). A map whose route makes no difference keeps the rule's letter and
// breaks it in spirit: planning is idle. Read at the stages that size the fights, from `pnpm sim:route-gain` (packages/
// sim/src/route-gain.ts): one player plays the same Hard seeds twice, routing as it plans and at random, paired by seed.
// It passes when the planned route is shown to beat the random one: the paired gain in runs won, or in the health the
// act's last fight starts with, has its 95% interval above the target's line (`map.route-gain`). It fails:
//
// - a result that is missing, of other content, not on Hard, or on fewer paired seeds than `map.route-seeds`;
// - a gain not shown above the line, by either measure.
//
// A game whose run has no map passes with nothing examined.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { RouteGainMeasured } from "../../../packages/sim/src/route-gain.ts";
import { LIMITS, TARGETS } from "../../targets.ts";
import { runsOf } from "../players/job-result.ts";
import type { Check, Ctx, Fault, Verdict } from "../types.ts";

const ROW = "B5.27-route-matters";

/** Where a game's route gain is kept, and the command that writes it. */
export const routeGainPath = (ctx: Ctx): string => join(runsOf(ctx), ctx.gameId, "lab", "route-gain.json");
const command = (ctx: Ctx): string => `pnpm sim:route-gain --game ${ctx.gameId} --hard --runs ${LIMITS["map.route-seeds"].value} --bot t2 --policy <the game's run policy> --workers 2`;

const check: Check = {
  id: "content.route-gain",
  rows: [ROW],
  level: "reference",
  cls: "band",
  holds: { stage: false, why: "a measure of routes; tuning takes it" },
  stages: ["A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "map.route-gain",
  plants: ["content.route-idle"],
  needs: "Where the run is travelled on a map: `pnpm sim:route-gain --game <id> --hard` run by the reference player (its run policy) on the game as it stands, which writes runs/<id>/lab/route-gain.json.",
  async run(game, ctx): Promise<Verdict> {
    const file = routeGainPath(ctx);
    const stamp = { ...ctx.stamp, player: "the reference, routing as it plans and at random", difficulty: "hard" };
    if (game.content.map === undefined) return { check: check.id, state: "pass", examined: 0, stamp, evidence: "the run has no map" };
    const faults: Fault[] = [];
    const fault = (code: string, message: string, fix: string): void => void faults.push({ code, path: file, message, row: ROW, fix });
    const least = LIMITS["map.route-seeds"].value;
    let m: RouteGainMeasured | null = null;
    if (!existsSync(file)) fault("content.no-route-gain", `no route gain for ${ctx.gameId}`, `run it: ${command(ctx)}`);
    else {
      try {
        m = JSON.parse(readFileSync(file, "utf8")) as RouteGainMeasured;
      } catch (e) {
        fault("content.no-route-gain", `the route gain does not parse: ${e instanceof Error ? e.message : String(e)}`, `run it again: ${command(ctx)}`);
      }
    }
    if (m !== null) {
      if (m.tool !== "sim:route-gain") fault("content.no-route-gain", "the file is not the route gain's result", `run it: ${command(ctx)}`);
      else if (m.contentHash !== contentHash(game.content)) fault("content.stale-route-gain", `the measure played content ${m.contentHash}; the game's is ${contentHash(game.content)}`, `run it again: ${command(ctx)}`);
      else if (m.difficulty !== "hard") fault("content.stale-route-gain", `the measure played ${m.difficulty}; the band reads Hard`, `run it again: ${command(ctx)}`);
      else if (m.gain.runs < least) fault("content.few-route-seeds", `${m.gain.runs} paired seeds, under the ${least} the band reads`, `run it again: ${command(ctx)}`);
    }
    if (m === null || faults.length > 0) return { check: check.id, state: "fail", examined: m?.gain.runs ?? 0, stamp, faults, evidence: m === null ? `no result at ${file}` : `${file}: not read (${faults[0]!.message})` };
    const line = TARGETS["map.route-gain"].value;
    const g = m.gain;
    const pts = (x: number) => (100 * x).toFixed(1);
    const said = `planned ${pts(g.planned.won)}% won against random ${pts(g.random.won)}%, a gain of ${pts(g.gain.won.mean)} points [${pts(g.gain.won.lo)}, ${pts(g.gain.won.hi)}]; ${g.gain.lastFightHp.mean.toFixed(1)} [${g.gain.lastFightHp.lo.toFixed(1)}, ${g.gain.lastFightHp.hi.toFixed(1)}] more health at the last fight`;
    const shown = g.gain.won.lo > line / 100 || g.gain.lastFightHp.lo > line;
    if (!shown)
      fault("content.route-idle", `the route a player plans is not shown to beat a random one on Hard: ${said}, over ${g.runs} seeds (${m.player})`, "make the kinds of stop matter: fights that cost health, rests that win it back before a harder fight that pays more, a shop or a study a deck wants at one time and not another; or read more seeds if the gain is near the line");
    return {
      check: check.id,
      state: shown ? "pass" : "fail",
      value: g.gain.won.mean * 100,
      interval: [g.gain.won.lo * 100, g.gain.won.hi * 100],
      examined: g.runs,
      stamp: { ...stamp, seeds: m.seeds, player: m.player },
      faults,
      evidence: `${file}: ${said}, over ${g.runs} seeds of ${m.player}; shown above ${line} by ${g.gain.won.lo > line / 100 ? "runs won" : shown ? "health at the last fight" : "neither"}`,
    };
  },
};

export default check;
