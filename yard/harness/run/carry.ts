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
import { type StageId, stageOf } from "../graph.ts";
import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import * as L from "./lanes.ts";
import type { CarriedBack, CarriedCheck, RunState, Tx } from "./state.ts";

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

// ---- what a stage's end carries instead of a round (LN377, LN384, LN385) -------------------------------------------------
//
// A check still failing after its stage's one fix round that does not hold the game (run/state.ts `endCarried`), and a
// step back the runner would have taken and carried instead (`carryBack`), each go to the stage that owns the work as a
// maintainer's late note, once: the same words at the same stage are the note already there. One with no stage left is
// open on the page alone. The note is what reaches the agents; the stage's row and the stop page name it as open.

const flat = (x: string): string => x.replace(/\s+/g, " ").trim();

/** The words of a carried check's late note. */
export function carriedCheckRule(id: StageId, c: Pick<CarriedCheck, "check" | "cls" | "round" | "what">): string {
  const what = flat(c.what).slice(0, 400);
  if (c.cls === "gate") return `${c.check} still failed at ${id}'s gate after its one fix round (round ${c.round}), and its failure leaves the game playable: ${what}. It was carried here (LN385), not sent round again at ${id}: take it with this stage's work, or say why it stands.`;
  return `${c.check} still failed at ${id}'s gate after its fix round (round ${c.round}, a ${c.cls}): ${what}. It was carried here as open tuning (LN377), not sent round again at ${id}: take it with this stage's tuning, or say why it stands.`;
}

/** The words of a carried step back's late note. */
export function carriedBackRule(game: string, c: Pick<CarriedBack, "from" | "round" | "to" | "why" | "cause" | "undoes">): string {
  const asked = c.cause === "asked" ? `asked to send the game back to ${c.to} (${stageOf(c.to).title})` : c.cause === "flat" ? `found the game flat, and its return goes to ${c.to} (${stageOf(c.to).title})` : `ended its fix ladder, whose step back goes to ${c.to} (${stageOf(c.to).title})`;
  return `${c.from} round ${c.round} ${asked}: ${flat(c.why).slice(0, 400)}. The game was not sent back (LN384), since ${c.undoes.join(", ")} had run and would have gone round: it was carried here instead. Take what of it this stage can change, or say why it stands. The owner sends the game back with \`pnpm yard back --game ${game} --to ${c.to} --note <his row>\`.`;
}

/**
 * Files each check and step back a stage carried that has no note yet, as a maintainer's late note placed at the stage
 * that owns it; one with no stage left is listed on the page alone. Returns the notes filed. Run twice, it files nothing.
 */
export function fileCarried(dir: string, game: string, s: RunState, tx: Tx, id: StageId): readonly string[] {
  const st = s.stages[id]!;
  const filed: string[] = [];
  const note = (to: StageId, rule: string): string => {
    const again = readLateNotes(dir).find((n) => n.by === "maintainer" && n.placed === to && flat(n.rule) === flat(rule));
    return (again ?? appendLateNote(dir, game, { at: tx.at, by: "maintainer", rule, quote: null, mark: null, binding: null, placed: to })).id;
  };
  for (const c of st.carried ?? []) {
    if (c.note !== null) continue;
    if (c.to === null) {
      tx.log("listed", `carried-page|${id}|r${c.round}|${c.check}`, { stage: id, round: c.round, check: c.check, what: "no stage left reads it: open on the page" });
      continue;
    }
    c.note = note(c.to, carriedCheckRule(id, c));
    filed.push(c.note);
    tx.log("listed", `carried|${id}|r${c.round}|${c.check}`, { stage: id, round: c.round, check: c.check, cls: c.cls, note: c.note, placed: c.to });
  }
  for (const b of st.backs ?? []) {
    if (b.note !== null || b.closed !== null) continue;
    if (b.at === null) {
      tx.log("listed", `carried-back-page|${id}|r${b.round}|${b.to}`, { stage: id, round: b.round, to: b.to, what: "no stage left owns the work: the stop page asks the owner alone" });
      continue;
    }
    b.note = note(b.at, carriedBackRule(game, b));
    filed.push(b.note);
    tx.log("carried", `carried-back-note|${id}>${b.to}|r${b.round}`, { stage: id, round: b.round, to: b.to, note: b.note, placed: b.at });
  }
  return filed;
}

/** STATUS.md's and the stop page's lines for what every stage carried and each step back carried still open. */
export function carriedLines(s: RunState): readonly string[] {
  const out: string[] = [];
  for (const [id, st] of Object.entries(s.stages)) {
    for (const c of st.carried ?? []) out.push(`- ${id} carried ${c.check} (${c.cls}, round ${c.round}) to ${c.to ?? "the page"}${c.note === null ? "" : ` as late note ${c.note}`}: ${flat(c.what).slice(0, 160)}`);
    for (const b of st.backs ?? []) if (b.closed === null) out.push(`- ${backLine(s.game, b)}`);
  }
  return out;
}

/** One open carried step back, as the owner reads it: who asked, where to, why, and the one command that sends it. */
export function backLine(game: string, b: CarriedBack): string {
  const who = `${stageOf(b.from).title} stage (${b.from})`;
  const where = `its ${stageOf(b.to).title} stage (${b.to})`;
  const what = b.cause === "asked" ? `The ${who} asked to send the game back to ${where}` : b.cause === "flat" ? `The ${who} found the game flat and would have sent it back to ${where}` : `The ${who} failed its gate past its rounds and would have sent the game back to ${where}`;
  return `${what}: ${flat(b.why).slice(0, 240)}. It was carried, not taken: ${b.undoes.join(", ")} had run${b.at === null ? "" : `, and ${b.at} takes it as late note ${b.note ?? "(filed at the stage's end)"}`}. \`pnpm yard back --game ${game} --to ${b.to} --note <your row>\` sends it.`;
}
