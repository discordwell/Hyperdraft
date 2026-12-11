// A stage's lane that holds an older round's work at a send-back (found 2026-12-10): after the second game's run was sent
// back, its slice stage's lane held an earlier round's fixes that never reached the trunk; the next round's launch merged
// the trunk into it, the merge conflicted on what the earlier stages had redone, and the runner said to merge by hand.
//
// A stage caught at a send-back keeps its work on its branch, and its next round starts from it (run/state.ts goRound).
// That stands. What the runner does now, at the first launch of a round a send-back opened (the owner's `yard back`, or a
// step back that sent a stage round again: its role is "again", "following" or "rerun"), when the stage's branch holds
// commits the trunk does not and the launch's merge of the trunk into the lane conflicts (cmd/advance.ts, the launch):
//
// 1. Lists them: `results/<stage>/r<round>/carried.md`, each commit's subject and the files the work changes.
// 2. Carries them as a patch, from where the branch met the trunk to its head: `results/<stage>/r<round>/carried.patch`.
// 3. Keeps the branch, renamed `<branch>-carried-r<round>` (a branch is never thrown away), and lets the stage start
//    afresh from the trunk, so the launch's merge of the trunk has nothing to conflict with.
//
// Where the trunk merges in cleanly, the older work stays in the lane, as before: the least change that leaves the next
// send-back needing no hand.
// 4. Writes a late note placed at the stage, which its round's first agent reads: apply the patch, or drop it, part by
//    part, and say which and why. The note's cycle holds the round to answering it, as any late note's does.
//
// Run twice for the same round, it does nothing: the patch is there, and the branch holds the trunk's work alone.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { StageId } from "../graph.ts";
import { appendLateNote } from "../brief/late-notes.ts";
import * as L from "./lanes.ts";

/** The roles of a round a send-back opened (run/state.ts `backRole`, `reopen`). */
export const SENT_BACK_ROLES: ReadonlySet<string> = new Set(["again", "following", "rerun"]);

export type Carried = { readonly patch: string; readonly listing: string; readonly kept: string; readonly commits: readonly string[]; readonly note: string };

const carriedDir = (dir: string, id: StageId, round: number): string => join(dir, "results", id, `r${round}`);

/**
 * At the first launch of round `round` of stage `id`, opened by a send-back, once the trunk did not merge into its lane:
 * carries the work the stage's branch holds that the trunk does not, as above. Null when there is none, the round is not
 * a send-back's, or it was carried already.
 */
export function carryOlderRound(a: { readonly repo: string; readonly game: string; readonly dir: string; readonly id: StageId; readonly round: number; readonly role: string; readonly part: number; readonly now: string }): Carried | null {
  if (!SENT_BACK_ROLES.has(a.role) || a.part !== 0) return null;
  const out = carriedDir(a.dir, a.id, a.round);
  if (existsSync(join(out, "carried.patch"))) return null;
  const c = L.readConfig(a.repo);
  const branch = L.branchOf(a.game, a.id);
  const head = L.sha(a.repo, `refs/heads/${branch}`);
  const trunk = L.sha(a.repo, c.trunk);
  if (head === null || trunk === null || L.isAncestor(a.repo, head, trunk)) return null;
  const base = L.git(a.repo, ["merge-base", trunk, head]).trim();
  // The stage's own commits, not the trunk's merged into its lane: what it did that the trunk does not hold.
  const commits = L.git(a.repo, ["log", "--no-merges", "--format=%h %s", `${trunk}..${head}`]).split("\n").filter((l) => l.trim() !== "");
  const patch = L.git(a.repo, ["diff", "--binary", base, head]);
  const files = L.git(a.repo, ["diff", "--stat=200", base, head]).trimEnd();
  if (patch.trim() === "") return null;
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "carried.patch"), patch.endsWith("\n") ? patch : `${patch}\n`);
  const kept = `${branch}-carried-r${a.round}`;
  writeFileSync(
    join(out, "carried.md"),
    [
      `# ${a.id} round ${a.round}: an older round's work, carried`,
      "",
      `The run was sent back while ${a.id}'s lane held work that never reached the trunk. It is carried as a patch, \`carried.patch\`, from where the branch met the trunk (${base.slice(0, 12)}) to its head (${head.slice(0, 12)}); the branch is kept as \`${kept}\`. The round's first agent applies it, or drops it, part by part, and says which and why.`,
      "",
      "## Its commits",
      "",
      ...(commits.length === 0 ? ["- (merges only)"] : commits.map((x) => `- ${x}`)),
      "",
      "## What it changes",
      "",
      "```",
      files,
      "```",
      "",
    ].join("\n"),
  );
  // The branch, kept under its new name; the lane's worktree follows it if it has it checked out. The stage then starts
  // from the trunk (stage.ts `startStage`: a stage with no branch takes one from the trunk).
  L.git(a.repo, ["branch", "-m", branch, kept]);
  const rel = relative(a.dir, join(out, "carried.patch"));
  const row = appendLateNote(a.dir, a.game, {
    at: a.now,
    by: "maintainer",
    rule: `When the run was sent back, ${a.id}'s lane held ${commits.length === 1 ? "a commit" : `${commits.length} commits`} of an earlier round that never reached the trunk (${commits.slice(0, 3).map((x) => x.split(" ")[0]).join(", ")}${commits.length > 3 ? ", ..." : ""}), carried as the patch run/${rel} and listed beside it in carried.md, and ${a.id} round ${a.round} starts from the trunk: its first agent applies that patch or drops it, part by part, and says which and why in its decisions.`,
    quote: null,
    mark: null,
    binding: null,
    placed: a.id,
  });
  return { patch: join(out, "carried.patch"), listing: join(out, "carried.md"), kept, commits, note: row.id };
}
