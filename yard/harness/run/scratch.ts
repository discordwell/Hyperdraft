// Scratch folders (HM, 2026-12-10). A workflow's agents shared one session scratch folder, and nothing told a seat
// where its scratch went: two games' outside-model drafts, in the same minutes, wrote the same event, exit and
// last-message files there, and one could read the other's "finished" marker. So every seat has a folder of its own,
// outside every checkout, keyed by game, stage, round, part and seat:
//
//   <the lanes' folder>/<game>/scratch/<stage>/r<round>/p<part>/<seat>
//
// beside the game's lanes (run/lanes.ts). The brief names the command that prints it (`pnpm yard stage scratch`), as it
// names the lane's: a tracked file names no folder of this machine. `yard check` run in a lane with no `--runs` writes
// its verdicts under `<the lanes' folder>/<game>/scratch/checks`, so a seat's check leaves the lane's tree the stage's
// work only (T2-lane-verdict).

import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as L from "./lanes.ts";

const GAME = /^[a-z0-9][a-z0-9-]*$/;
const PART = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

/** The folder every scratch folder of a game is in: beside its lanes when this machine has lanes, else in the OS temp
 * folder. Outside every checkout either way. */
export function gameScratch(repo: string | null, game: string): string {
  if (!GAME.test(game)) throw new Error(`'${game}' is not a game id`);
  if (repo !== null)
    try {
      return join(L.readConfig(repo).folder, game, "scratch");
    } catch {
      // no lanes on this machine: the temp folder's
    }
  return join(tmpdir(), "yard-scratch", game, "scratch");
}

export type SeatKey = { readonly game: string; readonly stage: string; readonly round: number; readonly part: number; readonly seat: string };

/** A seat's own scratch folder. Two seats differ in at least one of game, stage, round, part and seat, so in their folder. */
export function seatScratch(repo: string | null, k: SeatKey): string {
  if (!Number.isInteger(k.round) || k.round < 1 || !Number.isInteger(k.part) || k.part < 0) throw new Error(`round ${k.round}, part ${k.part}: not a round and part`);
  if (!PART.test(k.seat)) throw new Error(`'${k.seat}' is not a seat's name`);
  if (!/^[A-Za-z0-9][A-Za-z0-9:-]*$/.test(k.stage)) throw new Error(`'${k.stage}' is not a stage`);
  return join(gameScratch(repo, k.game), k.stage.replace(":", "-"), `r${k.round}`, `p${k.part}`, k.seat);
}

/** Makes a seat's scratch folder and returns it. */
export function makeSeatScratch(repo: string | null, k: SeatKey): string {
  const dir = seatScratch(repo, k);
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** The command a brief names: it prints the seat's scratch folder, and makes it. `<your name>` for a fanned seat. The
 * round and the part are written `r1` and `p0`, as a brief writes them, so a brief states no number. */
export const scratchCommand = (k: SeatKey): string => `pnpm yard stage scratch ${k.stage} --game ${k.game} --round r${k.round} --part p${k.part} --seat ${k.seat}`;

/**
 * Where `yard check` writes its verdicts when no `--runs` says: from a lane, under the lane's game's scratch
 * (`checks/`), never in the lane's tree, which holds the stage's work only (T2-lane-verdict, 2026-12-10: every seat
 * that ran the check its brief names left `runs/<game>/verdicts/<stage>.json` in the lane, and the stage's end refused
 * it as work not in a checkpoint); anywhere else, the yard's own `runs/`. The gate names its run folder always.
 */
export function verdictsHome(yard: string): string {
  try {
    const repo = L.topOf(yard);
    const lane = L.laneAt(repo, repo);
    if (lane !== null) return join(gameScratch(repo, lane.game), "checks");
  } catch {
    // not a checkout, or no lanes on this machine
  }
  return join(yard, "runs");
}
