// The briefs of a round the owner's send-back opened (`yard back`, DESIGN 1.4). The send-back is one journal row
// (`step-back`, by the owner); a brief finds its round there and says why the round runs:
//
//   again      a stage his words bear on is done again: his words, the last result as what is being replaced, and
//              what in it he did not fault
//   following  a stage after it goes round on what changed: his words, each earlier stage's old result beside its new
//              one once that exists, and the rule that its own last result is its base
//
// A brief restates no number: an owner's words that hold one are named by their row only.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { needsOf, stageOf, type StageId } from "../graph.ts";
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

/** The send-back that opened this round of this stage, if one did. */
export function backOfRound(journal: readonly JournalRow[], id: StageId, round: number): { readonly back: OwnerBack; readonly stage: BackStage } | null {
  for (const back of ownerBacks(journal).reverse()) {
    const stage = back.stages.find((b) => b.id === id && b.round === round);
    if (stage !== undefined) return { back, stage };
  }
  return null;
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
function earlier(s: RunState | null, b: BackStage): string {
  const st = s?.stages[b.id];
  const now = st !== undefined && st.status === "done" && st.round >= b.round ? `its new one is ${results(b.id, st.round)}` : "its new one is not written yet: this stage launches after it";
  return `- ${named(b.id)}, ${b.how === "again" ? "done again" : "following"}: its last result was ${results(b.id, b.from)}; ${now}.`;
}

/** The section a brief carries when an owner's send-back opened its round; nothing otherwise. */
export function backSection(input: { readonly dir: string; readonly id: StageId; readonly round: number }): string[] {
  const found = backOfRound(readJournal(input.dir), input.id, input.round);
  if (found === null) return [];
  const { back, stage } = found;
  const s = existsSync(join(input.dir, "state.json")) ? readState(input.dir) : null;
  const to = back.to.map(code).join(" and ");
  const kept = back.keep.filter((k) => k !== input.id);
  const panel = stageOf(input.id).work.includes("several");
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
  const before = back.stages.filter((b) => b.id !== input.id && needsOf(input.id).has(b.id));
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
    `Your last result stands as your base: ${results(input.id, stage.from)}, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.`,
    ...(stage.kept ? ["", "The owner's words keep this stage's result: it stands. Change only what the change before it forces, and name each change and what forced it."] : []),
    ...(panel ? ["", "No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision."] : []),
    "",
  ];
}
