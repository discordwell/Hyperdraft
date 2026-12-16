// The briefs of the rounds the owner's send-back moves (`yard back`, DESIGN 1.4). The send-back is one journal row
// (`step-back`, by the owner), and the run's state holds it while it is not finished (`RunState.sentBack`): every round
// of a stage it moved, from the round it opened, says why the stage goes round, a fix round and a round the runner's
// own step back opens among them:
//
//   again      a stage his words bear on is done again: his words, the last result as what is being replaced, and
//              what in it he did not fault
//   following  a stage after it goes round on what changed: his words, each earlier stage's old result beside its new
//              one once that exists, and the rule that its own last result is its base
//
// A brief restates no number: an owner's words that hold one are named by their row only.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { STAGES, needsOf, stageOf, type StageId } from "../graph.ts";
import { type JournalRow, readJournal } from "../run/journal.ts";
import { type BackStage, readState, type RunState } from "../run/state.ts";
import { numbersIn } from "./generate.ts";
import { readLateNotes } from "./late-notes.ts";

export type OwnerBack = {
  readonly at: string;
  readonly key: string;
  readonly to: readonly StageId[];
  readonly keep: readonly StageId[];
  readonly notes: readonly string[];
  readonly stands: readonly string[];
  readonly why: string;
  readonly stages: readonly BackStage[];
  readonly notYet: readonly StageId[];
};

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

/** Every send-back of the owner's in the journal, oldest first. */
export function ownerBacks(journal: readonly JournalRow[]): OwnerBack[] {
  return journal
    .filter((r) => r.event === "step-back" && r["by"] === "the owner")
    .map((r) => ({
      at: r.at,
      key: r.key,
      to: strings(r["to"]),
      keep: strings(r["keep"]),
      notes: strings(r["notes"]),
      stands: strings(r["stands"]),
      why: String(r["why"] ?? ""),
      stages: Array.isArray(r["stages"]) ? (r["stages"] as BackStage[]) : [],
      notYet: strings(r["notYet"]),
    }));
}

const code = (s: string): string => `\`${s}\``;
const one = (s: string): string => s.replace(/\s+/g, " ").trim();
const results = (id: StageId, round: number): string => code(`run/results/${id}/r${round}/`);
const named = (id: StageId): string => `${code(id)} (${stageOf(id).title})`;

/** The owner's rows: his words quoted, and how they were read, each where it holds no number. */
function words(dir: string, notes: readonly string[]): string[] {
  const rows = new Map(readLateNotes(dir).map((r) => [r.id, r]));
  return notes.map((id) => {
    const r = rows.get(id);
    if (r === undefined) return `- ${code(id)}: read it in \`run/late-notes.md\`.`;
    const said = r.quote ?? r.rule;
    if (numbersIn(said).length) return `- ${code(id)}: his words name a number: read them in \`run/late-notes.md\`.`;
    const read = r.quote === null ? "" : numbersIn(r.rule).length ? " How they were read is the row's rule, in `run/late-notes.md`." : ` Read as: ${one(r.rule)}`;
    return `- ${code(id)}: "${one(said)}"${read}`;
  });
}

/** Where an earlier stage of the same send-back stands: its old result, and its new one once that exists. */
function earlier(s: RunState, b: BackStage): string {
  const st = s.stages[b.id];
  const now = st !== undefined && st.status === "done" && st.round >= b.round ? `its new one is ${results(b.id, st.round)}` : "its new one is not written yet: this stage launches after it";
  return `- ${named(b.id)}, ${b.how === "again" ? "done again" : b.kept ? "following, kept (his words keep its result: it stands)" : "following"}: its last result was ${results(b.id, b.from)}; ${now}.`;
}

/** The owner's words a stage's rounds carry: every send-back in `keys`, folded, oldest first. */
function wordsOf(dir: string, keys: readonly string[]): OwnerBack | null {
  const backs = ownerBacks(readJournal(dir)).filter((b) => keys.includes(b.key));
  if (backs.length === 0) return null;
  const union = (f: (b: OwnerBack) => readonly string[]): string[] => [...new Set(backs.flatMap(f))];
  const to = union((b) => b.to) as StageId[];
  return { ...backs.at(-1)!, to, keep: union((b) => b.keep).filter((k) => !to.includes(k as StageId)) as StageId[], notes: union((b) => b.notes), stands: union((b) => b.stands), notYet: union((b) => b.notYet) as StageId[] };
}

/**
 * The section a brief carries while the owner's send-back that moved its stage is not finished, from the round it
 * opened on; nothing otherwise. A later round (a fix, the runner's own step back) says the stage went round on his
 * words already, and its base is the last of those rounds.
 */
/**
 * A following round the runner opened (LN384): a stage before this one changed after this stage ran, or while it worked.
 * Its brief says what changed, in the round's own words (`why` in state.json), and that its base is its own last result.
 * The owner's send-back says it in its own section (`backSection`).
 */
export function followSection(input: { readonly dir: string; readonly id: StageId; readonly round: number; readonly role: string }): string[] {
  if (input.role !== "following" || !existsSync(join(input.dir, "state.json"))) return [];
  const st = readState(input.dir).stages[input.id];
  if (st === undefined || st.round !== input.round || st.role !== "following") return [];
  const last = Array.from({ length: input.round - 1 }, (_, i) => input.round - 1 - i).find((r) => existsSync(join(input.dir, "results", input.id, `r${r}`)));
  return [
    "## What this round follows",
    "",
    // A brief restates no number: a why that holds one is named where it is.
    numbersIn(st.why).length > 0 ? `A stage before this one changed after this stage last ran: what changed is this stage's \`why\` in \`run/state.json\`. Read it there first.` : `A stage before this one changed after this stage last ran: ${one(st.why)}.`,
    `Your base is this stage's own last result${last === undefined ? "" : ` (${results(input.id, last)})`} and what its lane holds: mend it for what follows from that change, and keep everything else. Nothing is built again from nothing, and nothing of it is thrown away.`,
    "",
  ];
}

export function backSection(input: { readonly dir: string; readonly id: StageId; readonly round: number }): string[] {
  if (!existsSync(join(input.dir, "state.json"))) return [];
  const s = readState(input.dir);
  const stage = s.sentBack?.find((b) => b.id === input.id);
  if (stage === undefined || input.round < stage.round) return [];
  const back = wordsOf(input.dir, stage.keys);
  if (back === null) return [];
  const to = back.to.map(code).join(" and ");
  const kept = back.keep.filter((k) => k !== input.id);
  const panel = stageOf(input.id).work.includes("several");
  // The rounds this stage ran on his words before this one: the last is this round's base.
  const since = Array.from({ length: input.round - stage.round }, (_, i) => stage.round + i).filter((r) => existsSync(join(input.dir, "results", input.id, `r${r}`)));
  if (since.length > 0) {
    const last = since.at(-1)!;
    const st = s.stages[input.id]!;
    const before = (s.sentBack ?? []).filter((b) => b.id !== input.id && needsOf(input.id).has(b.id));
    return [
      `## Sent back: this stage goes round again on the owner's words`,
      "",
      `The owner sent the run back to ${to} with these words, and this stage ${stage.how === "again" ? "is done again from them" : "follows"}. They still outrank its last result where the two differ:`,
      "",
      ...words(input.dir, back.notes),
      "",
      ...(before.length ? ["What changed before it:", ...before.map((b) => earlier(s, b)), ""] : []),
      `This stage went round on his words in ${since.map((r) => results(input.id, r)).join(", ")}. This round goes on from the last of them${st.round === input.round && numbersIn(st.why).length === 0 ? `: ${one(st.why)}` : ""}. ${stage.how === "again" ? `What his words replace is still the result before them, ${results(input.id, stage.from)}.` : `The result before his words was ${results(input.id, stage.from)}.`}`,
      ...(stage.how === "again" ? ["", "What he did not fault:", ...back.stands.map((x) => `- ${numbersIn(x).length ? "a line of the session's that names a number: read the send-back's row in `run/journal.jsonl`." : one(x)}`), ...kept.map((k) => `- the result of ${named(k)}: his words keep it, and it only follows.`)] : []),
      ...(stage.kept ? ["", "The owner's words keep this stage's result: it stands. Change only what the change before it forces and what a late note asks of this stage, and name each change and what asked for it: a checkpoint that changes or removes a file of the kept result names the finding that made it false (`--kept <path>=\"<the finding>\"`), or the stage's end holds it."] : []),
      "",
    ];
  }
  if (stage.how === "again")
    return [
      "## Sent back: this stage is done again",
      "",
      `The owner sent the run back to ${to} with these words. They are why this round runs, and they outrank the last result:`,
      "",
      ...words(input.dir, back.notes),
      "",
      `What this round replaces: this stage's last result, ${results(input.id, stage.from)}, and what it merged, which the trunk holds now. Read it before you start: it is what is being replaced, not your base.`,
      "",
      "What he did not fault:",
      ...back.stands.map((x) => `- ${numbersIn(x).length ? "a line of the session's that names a number: read the send-back's row in `run/journal.jsonl`." : one(x)}`),
      ...kept.map((k) => `- the result of ${named(k)}: his words keep it, and it only follows.`),
      "- whatever in the last result his words do not name. Carry it over where the change allows, and say in your report what you carried, what you dropped, and why.",
      "",
      `This is a new round of the whole stage${panel ? ", drafted fresh from his words" : ""}, not a revision of the last one. The stages after it go round once it is done, each from its own last result, on what you change here.`,
      "",
    ];
  const before = (s.sentBack ?? []).filter((b) => b.id !== input.id && needsOf(input.id).has(b.id));
  return [
    "## Sent back: this stage follows",
    "",
    `The owner sent the run back to ${to} with these words, and this stage is after ${back.to.length === 1 ? "it" : "them"}, so it goes round again on what changed:`,
    "",
    ...words(input.dir, back.notes),
    "",
    "What changed before it:",
    ...before.map((b) => earlier(s, b)),
    "",
    `Your last result stands as your base: ${results(input.id, stage.from)}, and what it merged, which the trunk holds. Change what follows from the change and what a late note asks of this stage, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.`,
    ...(stage.kept ? ["", "The owner's words keep this stage's result: it stands. Change only what the change before it forces and what a late note asks of this stage, and name each change and what asked for it: a checkpoint that changes or removes a file of the kept result names the finding that made it false (`--kept <path>=\"<the finding>\"`), or the stage's end holds it."] : []),
    ...(panel ? ["", "No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision."] : []),
    "",
  ];
}
