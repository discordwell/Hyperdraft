// The pilot stage's job, as far as its result allows (DESIGN 2.2's A2 row: "the pilot uses each mechanic action when it is
// plainly right"; L129). The job plays the draft pack with the pilot as it stands (harness/jobs/A2.job.ts) and keeps
// what it did with each card; the count by mechanic action needs a choice log no tool writes, which the job refuses by
// name and the stage's seat makes by hand, so that refusal is listed and not failed. It fails:
//
// - a result that is missing, halted or unfinished;
// - fewer runs than the job's bill names;
// - a run the pilot never ended (capped): a pilot that stalls is read as the game being hard;
// - a card of the pack, not junk, that the pilot drew at least once a run on average and never played: it cannot value
//   it.

import type { Check, Fault, Game, Verdict } from "../types.ts";
import { CHOICE_LOG_LACK } from "../../jobs/A2.job.ts";
import { latestJobResult, resultFaults, runsOf } from "./job-result.ts";

const ROW = "L129";
const STAGE = "A2";

/** The pilot job's fold (A2.job.ts), as far as this check reads it. */
export type PilotRuns = {
  readonly runs: number;
  readonly won: number;
  readonly capped?: number;
  readonly cards: readonly { readonly card: string; readonly drawn: number; readonly played: number }[];
};

/** The faults of the pilot's runs against the seeds its bill names and the game's cards. */
export function pilotFaults(p: PilotRuns | undefined, billSeeds: number | undefined, game: Game, file: string): Fault[] {
  const out: Fault[] = [];
  const fault = (code: string, path: string, message: string, fix: string | null): void => void out.push({ code, path, message, row: ROW, fix });
  if (p === undefined || typeof p.runs !== "number" || !Array.isArray(p.cards)) {
    fault("players.no-runs", file, "the result holds no runs of the pilot (measured.runs and measured.cards)", "run the pilot stage's job");
    return out;
  }
  if (billSeeds !== undefined && p.runs !== billSeeds) fault("players.seeds", file, `the pilot played ${p.runs} of the ${billSeeds} runs its bill names`, "start the job again: it continues from its chunks");
  if (p.capped === undefined) fault("players.no-runs", file, "the result does not say how many runs the pilot never ended (measured.capped)", "run the job again with the harness's job file, which keeps it");
  else if (p.capped > 0) fault("players.stalled", file, `the pilot never ended ${p.capped} of ${p.runs} runs: it stalls`, "find the turn it stalls on (pnpm sim:fights --game <game>) and mend the pilot with a behaviour test");
  const cards = game.content.cards as Readonly<Record<string, { readonly type?: string }>>;
  for (const c of p.cards) {
    if (cards[c.card]?.type === "junk") continue;
    if (c.played === 0 && c.drawn >= p.runs && p.runs > 0) fault("players.unplayed", c.card, `the pilot drew ${c.card} ${c.drawn} times in ${p.runs} runs and never played it`, "a behaviour test where playing it is plainly right; then the leaf or the search's seeds (A2.md)");
  }
  return out;
}

const check: Check = {
  id: "players.pilot",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  holds: { stage: false, why: "the harness's pilot, not the game" },
  stages: [STAGE],
  plants: ["players.pilot-stalled"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const runs = runsOf(ctx);
    const got = latestJobResult(runs, ctx.gameId, STAGE);
    const head = resultFaults(got, { runs, game: ctx.gameId, stage: STAGE, row: ROW, listed: [CHOICE_LOG_LACK.part] });
    const measured = got?.result.measured as PilotRuns | undefined;
    const seeds = got?.result.job?.bill?.seeds;
    const faults = [...head.faults, ...(got === null || head.faults.length > 0 ? [] : pilotFaults(measured, seeds, game, got.file))];
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: measured?.runs ?? 0,
      stamp: { ...ctx.stamp, player: "the pilot as it stands", seeds: seeds === undefined ? "none" : `${seeds} dev` },
      faults,
      evidence: [
        got === null ? `no result of the ${STAGE} job` : `${STAGE}'s job result ${got.file}`,
        measured === undefined ? "no runs" : `${measured.runs} runs, ${measured.won} won, ${measured.capped ?? "?"} never ended; ${measured.cards.length} cards drawn`,
        ...head.listed.map((l) => `not read here: ${l}; the stage's seat counts it`),
        faults.length === 0 ? "no fault" : `${faults.length} faults`,
      ].join("; "),
    };
  },
};

export default check;
