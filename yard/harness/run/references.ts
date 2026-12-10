// The research's measured references, recorded for the art check by the harness when research ends (ask T1-refs,
// 2026-12-10). A research stage measures its visual references with the art check's own measure.py into
// `<docs>/research/references/references.json`; the art check reads a game with no picked style from
// `yard/tools/art/check/references/<game>.json` (tools/art/check/game.ts `referencesAt`), which record.ts makes from that
// file. Before, a maintainer ran record.ts by hand on an ask, and the style stage's gate read the first game's list
// until one did.
//
// Now T1's gate records it in the lane (`recordReferences`), with the round's records, so the stage's end merges it into
// the trunk with the research. The file is on the check-files list (3.7), so the guard lets T1 change it only when it is
// the record the harness makes from the research at the stage's head (`recordFaults`): never a file written by hand.

import { join } from "node:path";
import { asReferences, referencesText } from "../../tools/art/check/references.ts";
import type { Fault } from "./guard.ts";
import { gitTry } from "./lanes.ts";
import { runTimed } from "./push.ts";

/** The stage that records the references: the research. */
export const RECORD_STAGE = "T1";

/** Where the art check reads a game's references before its style stage names its own. From the repository's root. */
export const recordedPath = (game: string): string => `yard/tools/art/check/references/${game}.json`;

/** The game's documents folder at a commit, from its manifest there; null when it names none. */
function docsAt(repo: string, rev: string, game: string): string | null {
  const m = gitTry(repo, ["show", `${rev}:yard/games/${game}/game.json`]);
  if (m.code !== 0) return null;
  try {
    const docs = (JSON.parse(m.out) as { docs?: unknown }).docs;
    return typeof docs === "string" ? docs : null;
  } catch {
    return null;
  }
}

/** The research's measured references, from the repository's root. */
export const measuredPath = (docs: string): string => `${docs}/research/references/references.json`;

/**
 * Why the recorded references at `head` are not the harness's record of the research's measures at `head`; empty when
 * they are, or when the diff does not touch them. A stage other than T1 never reaches here: its diff is refused at the
 * check-files list.
 */
export function recordFaults(repo: string, head: string, game: string, touched: readonly string[]): readonly Fault[] {
  const path = recordedPath(game);
  if (!touched.includes(path)) return [];
  const fault = (message: string): Fault[] => [{ code: "references.not-recorded", path, message }];
  const docs = docsAt(repo, head, game);
  if (docs === null) return fault(`${game}'s manifest names no documents folder, so no research measures to record`);
  const research = gitTry(repo, ["show", `${head}:${measuredPath(docs)}`]);
  if (research.code !== 0) return fault(`${measuredPath(docs)} is not at the stage's head: there is nothing it could be recorded from`);
  const recorded = gitTry(repo, ["show", `${head}:${path}`]);
  if (recorded.code !== 0) return fault("is removed; only the harness's record of the research's measures may stand here");
  let want: string;
  try {
    want = referencesText(asReferences(JSON.parse(research.out), game, measuredPath(docs)));
  } catch (e) {
    return fault(`the research's measures do not record: ${e instanceof Error ? e.message : String(e)}`);
  }
  return recorded.out === want ? [] : fault(`is not the record record.ts makes from ${measuredPath(docs)} at the stage's head; the harness records it at T1's gate, and no stage writes it by hand (3.7)`);
}

/**
 * Records the research's measures in the lane (`node tools/art/check/record.ts --game <id> --from <measures>`, run by
 * the lane's own tree), for the gate's records checkpoint to commit. Nothing for a game with no measures yet: T1's own
 * gate fails it (research.tags).
 */
export async function recordReferences(worktree: string, game: string, recordTs = join(worktree, "yard", "tools", "art", "check", "record.ts")): Promise<{ readonly lines: readonly string[]; readonly faults: readonly Fault[] }> {
  const head = gitTry(worktree, ["rev-parse", "HEAD"]).out.trim();
  const docs = docsAt(worktree, head, game);
  if (docs === null) return { lines: [`references: ${game}'s manifest names no documents folder; nothing recorded`], faults: [] };
  const from = measuredPath(docs);
  if (gitTry(worktree, ["cat-file", "-e", `HEAD:${from}`]).code !== 0) return { lines: [`references: no ${from} at the lane's head; nothing recorded`], faults: [] };
  const r = await runTimed(process.execPath, [recordTs, "--game", game, "--from", join(worktree, from), "--out", join(worktree, recordedPath(game))], join(worktree, "yard"), 5 * 60_000);
  if (r.hung || r.code !== 0)
    return { lines: [], faults: [{ code: "references.record", path: recordedPath(game), message: `record.ts ${r.hung ? "ran past 5 min" : `failed (exit ${r.code})`}: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ")}` }] };
  return { lines: [`references: ${r.out.trim().split("\n").at(-1) ?? ""}`], faults: [] };
}
