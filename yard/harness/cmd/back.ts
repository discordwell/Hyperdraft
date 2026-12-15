// `pnpm yard back --game <id> --to <stage>[,<stage>] --note <row id>...`: the owner's "this is wrong, go back"
// (DESIGN 1.4). The session runs it on his words, after intake has written them as late-note rows; no stage runs it.
// A done stage reads no new note, so without it his words about a stage already done would reach nobody.
//
//   --to <stages>    the stages his words bear on: each is done again, a new round whose brief holds his words, its last
//                    result as what is being replaced, and what in it he did not fault. A panel draws fresh drafts.
//   --note <row>     a late-note row that holds his words (repeat it, or join with commas); one at least is the owner's
//   --keep <stages>  stages whose kept result his words say stands: they only follow, even when named in --to
//   --stands "<w>"   something in the named stages' last results he did not fault (repeat it)
//   --why "<line>"   one line of what he said, for the rounds and the decision (default: the rows' rules)
//   --dry            print what it would do, stage by stage, and write nothing
//
// With --keep and no --to, nothing is sent back: his words keep those stages' results from now on (LN192: the third
// game's story, style and look stand, said after its send-back). A kept stage's end holds each file of its result it
// changes until a checkpoint names the finding that made it false (run/guard.ts `keptFaults`).
//
// Every stage after a named one that has run goes round "following": its last result is its base; it changes what
// follows from the change and keeps the rest. A panel that follows draws no drafts. A following stage waits for the
// stages before it as the graph's needs say, the stops between are reached again, and no step-back bound binds the
// owner. A stage caught running has its lane's uncommitted work committed on its branch as its round's, and its next
// round starts from it. The journal and decisions.tsv say who sent the run back and why. Run twice, the second does
// nothing. Then: `pnpm yard advance --game <id>`.
//
// --runs <dir>  --repo <dir> (the trunk's checkout, whose lanes the stages run in)  --now <iso>  --json

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { ownerBacks } from "../brief/back.ts";
import { readLateNotes } from "../brief/late-notes.ts";
import { STAGES, type StageId, needsOf, stageOf } from "../graph.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal, readJournal } from "../run/journal.ts";
import { dirtyFiles, laneWorktree, readConfig, topOf } from "../run/lanes.ts";
import { checkpoint, laneStateOf, stagePaths } from "../run/stage.ts";
import { keepPlayable } from "../run/keep.ts";
import { type BackPlan, type BackStage, type RunState, Tx, backKey, backPlan, haltsRun, readRun, readState, sendBack, writeState } from "../run/state.ts";

export const about = '--game <id> --to <stage>[,..] --note <row> [--keep <stage>] [--dry]: the owner\'s "go back": a done stage again, those after it following';

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

const list = (values: readonly string[] | undefined): string[] => [...new Set((values ?? []).flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean))];

/** What each moved stage does, in words, one line a stage. */
function stageLine(s: RunState, b: BackStage): string {
  const g = stageOf(b.id);
  const replaces = `round ${b.round} ${b.how === "again" ? "replaces" : "builds on"} round ${b.from} (${b.was})`;
  const panel = g.work.includes("several");
  const how =
    b.how === "again"
      ? `again: ${replaces}. A new round of the whole stage${panel ? ", drafted fresh" : ""}; its brief holds his words, round ${b.from}'s result as what is replaced, and what he did not fault.`
      : `following${b.kept ? ", kept" : ""}: ${replaces}. Its last result is its base: it changes what follows from the change and keeps the rest${panel ? "; no drafts: its synthesis seat revises the standing synthesis and its critics read the revision" : ""}${b.kept ? "; his words keep its result" : ""}.`;
  const stop = g.stop !== undefined ? ` Stop ${g.stop} is reached again.` : "";
  const st = s.stages[b.id]!;
  const atWork = ["ready", "running", "gating"].includes(b.was) && st.started !== null;
  // LN384: only a stage his words name to be made again has its round set aside; a following one keeps it.
  const caught = !atWork ? "" : b.how === "again" ? ` It was ${b.was}: his words name it to be made again, so its result is not read${st.run && st.run !== "job" && st.run !== "session" ? ` (stop its workflow ${st.run} if this session launched it)` : ""}.` : ` It is ${b.was}: its round goes on, its result is read and its gate is read, and the round it opens next follows.`;
  return `  ${b.id.padEnd(3)} ${g.title}: ${how}${stop}${caught}`;
}

/** The plan's stages in launch order, as the graph's needs say: each wave waits for the one before it. */
export function launchOrder(plan: BackPlan): string[][] {
  const ids = plan.stages.map((b) => b.id);
  const wave = new Map<StageId, number>();
  for (const id of ids) wave.set(id, Math.max(0, ...ids.filter((o) => o !== id && needsOf(id).has(o)).map((o) => (wave.get(o) ?? 0) + 1)));
  const out: string[][] = [];
  for (const id of ids) (out[wave.get(id)!] ??= []).push(id);
  return out.filter(Boolean);
}

/** The plan, stage by stage, then the order the stages launch in. */
export function planLines(s: RunState, plan: BackPlan, words: { readonly notes: readonly string[] }): string[] {
  const moved = new Set(plan.stages.map((b) => b.id));
  const before = STAGES.filter((g) => !moved.has(g.id) && !plan.notYet.includes(g.id)).map((g) => g.id);
  return [
    `Back to ${plan.to.join(", ")} on the owner's words (${words.notes.join(", ")})${plan.keep.length ? `, keeping ${plan.keep.join(", ")}` : ""}:`,
    ...plan.stages.map((b) => stageLine(s, b)),
    ...(plan.notYet.length ? [`  Not run yet, left as they are: ${plan.notYet.join(", ")}. Their briefs carry his rows when they launch.`] : []),
    `  Untouched: ${before.join(", ") || "none"}.`,
    `Launch order, as the graph's needs say: ${launchOrder(plan).map((w) => w.join(" and ")).join("; then ")}.`,
    ...(s.halt !== null && haltsRun(s) ? [`The run is halted (${s.halt.reason}): nothing launches until the halt is answered with \`advance --resume\`.`] : []),
  ];
}

/**
 * The line intake prints when the owner's kept words or complaint bear on stages already done (DESIGN 1.4): which done
 * stages, the earliest of them, and the one command that takes the run back. Nothing when no such row bears on one.
 */
export function backHint(s: RunState, game: string, rows: readonly { readonly id: string; readonly mark: string | null; readonly binding: string | null; readonly stages: readonly string[] }[]): string[] {
  const held = rows.filter((r) => r.binding === "kept" || r.mark === "complaint");
  const done = STAGES.map((g) => g.id).filter((id) => s.stages[id]?.status === "done" && held.some((r) => r.stages.includes(id)));
  if (done.length === 0) return [];
  const bearing = held.filter((r) => r.stages.some((x) => done.includes(x)));
  return [
    `${bearing.map((r) => `${r.id} (${[r.mark, r.binding].filter(Boolean).join(", ")})`).join(" and ")} ${bearing.length === 1 ? "bears" : "bear"} on stages already done: ${done.join(", ")}. The earliest is ${done[0]}. A done stage reads no new note, so these words reach nothing there unless the run goes back. On the owner's word, the session runs: pnpm yard back --game ${game} --to ${done.join(",")} ${bearing.map((r) => `--note ${r.id}`).join(" ")} (with --keep <stage> for a stage his words say stands; --dry first prints what it would do).`,
  ];
}

export type BackOptions = {
  readonly dir: string;
  /** The trunk's checkout, whose lanes the stages run in; null for a run with no lanes on this machine. */
  readonly repo: string | null;
  readonly to: readonly StageId[];
  readonly keep: readonly StageId[];
  readonly notes: readonly string[];
  readonly stands: readonly string[];
  readonly why: string | null;
  readonly now: string;
  readonly dry: boolean;
};

export type BackOut = { readonly done: "sent back" | "already" | "dry"; readonly plan: BackPlan; readonly lines: readonly string[] };

/**
 * Why a send-back on no note of the owner's is refused, and what to do (harness unit HR-C): only his words send the run
 * back, so it names his notes placed at the stages it was asked to move, with the command that gives one, or, with
 * none, intake, which takes his words in as his. Before, the refusal said only that none was his.
 */
export function notHisWords(game: string, rows: readonly { readonly id: string; readonly by: string; readonly rule: string; readonly placed: string | null }[], o: Pick<BackOptions, "notes" | "to" | "keep">): string {
  const given = o.notes.map((id) => `${id} is the ${rows.find((r) => r.id === id)?.by ?? "unknown"}'s`).join(", ");
  const his = rows.filter((r) => r.by === "owner" && r.placed !== null && o.to.includes(r.placed));
  const short = (rule: string): string => (rule.length > 90 ? `${rule.slice(0, 87).trimEnd()}...` : rule);
  const keep = o.keep.length === 0 ? "" : ` --keep ${o.keep.join(",")}`;
  if (his.length === 0)
    return `${given}: only the owner's words send the run back, and no note of his is placed at ${o.to.join(", ")}. If he said it, take his words in through intake first (pnpm yard note apply), which writes them as his rows and prints the send-back for the done stages they bear on; a maintainer's note cannot send it back`;
  return `${given}: only the owner's words send the run back. His notes placed at ${o.to.join(", ")}: ${his.map((r) => `${r.id} at ${r.placed} ("${short(r.rule)}")`).join("; ")}. Give the ones he means: pnpm yard back --game ${game} --to ${o.to.join(",")}${keep} ${his.map((r) => `--note ${r.id}`).join(" ")} --dry`;
}

/** Sends the run back (or, dry, says what it would do). Throws, changing nothing, on a request that does not read. */
export function back(o: BackOptions): BackOut {
  const run = readRun(o.dir);
  const s = readState(o.dir);
  const rows = readLateNotes(o.dir);
  if (o.notes.length === 0) throw new Error("name the late-note rows that hold the owner's words (--note <row id>): intake writes them (`pnpm yard note apply`)");
  const missing = o.notes.filter((id) => !rows.some((r) => r.id === id));
  if (missing.length) throw new Error(`no row ${missing.join(", ")} in late-notes.md: take his words in first (\`pnpm yard note apply\`)`);
  if (!rows.some((r) => o.notes.includes(r.id) && r.by === "owner")) throw new Error(notHisWords(run.game, rows, o));
  // The same words sent back twice do nothing: the send-back is its journal row, applied once the state holds its rounds.
  // A row the state does not hold yet (a kill between the journal and state.json) is applied as recorded.
  const key = backKey({ to: o.to.filter((id) => !o.keep.includes(id)), keep: o.keep }, o.notes);
  const recorded = ownerBacks(readJournal(o.dir)).find((b) => b.key === key);
  if (recorded !== undefined && recorded.stages.every((b) => (s.stages[b.id]?.round ?? 0) >= b.round))
    return { done: "already", plan: recorded, lines: [`Already sent back on these words (${o.notes.join(", ")}) to ${recorded.to.join(", ")}: nothing to do. Next: pnpm yard advance --game ${run.game}`] };
  const plan: BackPlan = recorded ?? backPlan(s, o.to, o.keep);
  const why = o.why ?? rows.filter((r) => o.notes.includes(r.id)).map((r) => r.rule).join(" ");
  const lines = planLines(s, plan, { notes: o.notes });
  if (o.dry) return { done: "dry", plan, lines: [...lines, "Dry: nothing was written."] };

  // A stage caught at work: what its round left in its lane is committed on its branch as that round's, before its
  // state moves, so the next round starts from it. Run again after a kill, the commit finds nothing new.
  const t = new Tx(o.now);
  const said: string[] = [];
  const lanes = o.repo !== null && (() => { try { readConfig(o.repo); return true; } catch { return false; } })();
  for (const b of plan.stages) {
    if (!lanes || stageOf(b.id).lanes.length === 0) continue;
    // A following stage at work keeps its lane and its round (LN384): nothing of it is committed from outside.
    const at = s.stages[b.id]!;
    if (b.how === "following" && ["ready", "running", "gating"].includes(at.status) && at.started !== null) continue;
    const a = { repo: o.repo!, game: run.game, stage: b.id, now: o.now };
    if (laneStateOf(a) !== "held") continue;
    const cp = checkpoint({ ...a, unit: `${b.id} r${b.from} sent back`, paths: stagePaths(a) });
    if (cp.commit !== null) {
      t.log("stale", `back-checkpoint|${b.id}|r${b.from}|${cp.commit}`, { stage: b.id, round: b.from, commit: cp.commit, what: `the owner sent the run back while it held its lane: what round ${b.from} left there is committed on its branch, and round ${b.round} starts from it` });
      said.push(`  ${b.id}: what round ${b.from} left in its lane is committed on its branch (${cp.commit.slice(0, 12)}), and round ${b.round} starts from it.`);
    }
    if (!cp.ok) said.push(`  ${b.id}: its lane's work was not committed (${cp.faults.map((f) => `${f.code} ${f.path}: ${f.message}`).join("; ")}). Commit it on its branch by hand (\`pnpm yard stage where ${b.id} --game ${run.game}\`) before another stage starts in its lane.`);
    // What the checkpoint could not take, being outside the stage's paths: no other stage starts in the lane while it
    // is there (the lane's parking refuses it), so it is named now, not at the next advance (HK check, 2026-12-09).
    else {
      for (const lane of stageOf(b.id).lanes)
        for (const f of dirtyFiles(laneWorktree(o.repo!, run.game, lane)!))
          said.push(`  ${b.id}: ${f} is outside its paths and was not committed. Commit it on its branch by hand or remove it (\`pnpm yard stage where ${b.id} --game ${run.game}\`): no other stage starts in the ${lane} lane while it is there.`);
    }
  }
  sendBack(s, t, plan, { notes: o.notes, stands: o.stands, why });
  appendJournal(o.dir, t.rows);
  appendDecisions(o.dir, t.decisions);
  writeState(o.dir, s);
  return { done: "sent back", plan, lines: [...lines, ...said, `Sent back. Next: pnpm yard advance --game ${run.game}`] };
}

/**
 * `--keep` with no `--to`: the owner's words keep these stages' results from now on, and nothing is sent back. A journal
 * row (`kept`) the stage ends read (guard.ts `keptBy`); run twice, it writes nothing more.
 */
export function keepParts(o: Pick<BackOptions, "dir" | "keep" | "notes" | "now">): readonly string[] {
  const run = readRun(o.dir);
  const rows = readLateNotes(o.dir);
  if (o.notes.length === 0) throw new Error("name the late-note rows that hold the owner's words (--note <row id>): intake writes them (`pnpm yard note apply`)");
  const missing = o.notes.filter((id) => !rows.some((r) => r.id === id));
  if (missing.length) throw new Error(`no row ${missing.join(", ")} in late-notes.md: take his words in first (\`pnpm yard note apply\`)`);
  if (!rows.some((r) => o.notes.includes(r.id) && r.by === "owner")) throw new Error(`${o.notes.join(", ")}: only the owner's words keep a stage's result`);
  for (const id of o.keep) stageOf(id);
  const key = `kept|${[...o.keep].sort().join(",")}|${[...o.notes].sort().join(",")}`;
  const said = `${o.keep.join(", ")} kept on his words (${o.notes.join(", ")}): each file of ${o.keep.length === 1 ? "its" : "their"} result a later round changes names the finding that made it false, or its end holds it`;
  if (readJournal(o.dir).some((r) => r.key === key)) return [`Already kept: ${said}.`];
  appendJournal(o.dir, [{ at: o.now, key, event: "kept", by: "the owner", keep: [...o.keep], notes: [...o.notes] }]);
  return [`${said}. Next: pnpm yard advance --game ${run.game}`];
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      to: { type: "string", multiple: true },
      keep: { type: "string", multiple: true },
      note: { type: "string", multiple: true },
      stands: { type: "string", multiple: true },
      why: { type: "string" },
      dry: { type: "boolean" },
      runs: { type: "string" },
      repo: { type: "string" },
      now: { type: "string" },
      json: { type: "boolean" },
    },
  });
  const usage = (why: string) => (console.error(`yard back: ${why}\nusage: pnpm yard back --game <id> --to <stage>[,<stage>] --note <row id>... [--keep <stage>[,<stage>]] [--stands "<what he did not fault>"]... [--why "<line>"] [--dry] [--runs <dir>] [--repo <dir>] [--now <iso>] [--json]`), 2);
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) return usage("--game <id> is needed");
  const to = list(values.to);
  if (to.length === 0 && list(values.keep).length === 0) return usage("--to names the stage or stages his words bear on (or --keep alone, the stages whose result his words keep)");
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) return usage(`no run at ${dir}`);
  const now = new Date(values.now ?? new Date().toISOString());
  if (Number.isNaN(now.getTime())) return usage("--now is not a time");
  if (to.length === 0)
    try {
      for (const l of keepParts({ dir, keep: list(values.keep) as StageId[], notes: list(values.note), now: now.toISOString() })) console.log(l);
      return 0;
    } catch (e) {
      console.error(`yard back: ${e instanceof Error ? e.message : String(e)}`);
      return 1;
    }
  let repo: string | null = null;
  try {
    repo = topOf(resolve(values.repo ?? YARD));
  } catch {
    repo = null;
  }
  try {
    const o = { dir, repo, to, keep: list(values.keep), notes: list(values.note), stands: values.stands ?? [], why: values.why?.trim() || null, now: now.toISOString() };
    // A playable game stays playable (LN386): before a send-back reworks the client, the build as it stands is kept as a
    // play copy when the run keeps none. Words already sent back send nothing, and keep nothing.
    if (!(values.dry ?? false) && repo !== null && back({ ...o, dry: true }).done !== "already") for (const l of await keepPlayable({ repo, game, now: o.now }, dir, `the owner sent the game back to ${to.join(", ")}`)) console.log(l);
    const out = back({ ...o, dry: values.dry ?? false });
    if (values.json) console.log(JSON.stringify(out));
    else for (const l of out.lines) console.log(l);
    return 0;
  } catch (e) {
    console.error(`yard back: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
