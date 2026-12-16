// `pnpm yard go --game <id>`: leaves the stop that waits (DESIGN 1.1). The owner has played and read the page. Each
// question the page asked that the owner did not answer takes the default stated beside it, and the run carries on
// (L63: "An unanswered question means the recommended answer stands"; silence is consent, and nobody asks again).
//
//   pnpm yard go --game <id> [--answer Q1="<the owner's answer>"]...
//
// An answer goes to the run's late notes as the owner's words, placed at the stage that asked; a default taken goes
// to decisions.tsv, with how to overrule it. Run twice, the second does nothing. Then: `pnpm yard advance`.
//
// --runs <dir>  --now <iso>  --json

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal } from "../run/journal.ts";
import { type StopNo, Tx, haltsRun, leaveStop, readRun, readState, writeState } from "../run/state.ts";
import { readAsked } from "../stop/write.ts";

export const about = '--game <id> [--answer Q1="..."]: leaves the stop; each unanswered question takes its default (L63)';

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export type GoOut = { readonly left: StopNo | null; readonly answered: readonly string[]; readonly defaults: readonly string[]; readonly line: string };

export function go(dir: string, answers: Readonly<Record<string, string>>, now: string): GoOut {
  const run = readRun(dir);
  const s = readState(dir);
  // A halt that holds one stage alone at its gate leaves the rest of the run, its stops included, to go on.
  if (s.halt !== null && haltsRun(s)) throw new Error(`the run is halted (${s.halt.message}); the owner's answer goes in with \`pnpm yard advance --game ${run.game} --resume "<said>"\``);
  const n = ([1, 2, 3] as const).find((k) => s.stops[`${k}`].reached !== null && s.stops[`${k}`].left === null);
  if (n === undefined) {
    const last = ([3, 2, 1] as const).find((k) => s.stops[`${k}`].left !== null);
    return { left: null, answered: [], defaults: [], line: last === undefined ? "No stop is waiting: the run has not reached one." : `No stop is waiting: stop ${last} was left at ${s.stops[`${last}`].left}.` };
  }
  const asked = readAsked(dir, n);
  const unknown = Object.keys(answers).filter((id) => !asked.some((q) => q.id === id));
  if (unknown.length) throw new Error(`stop ${n}'s page asked ${asked.length ? asked.map((q) => q.id).join(", ") : "no questions"}; no ${unknown.join(", ")}`);
  const visit = s.stops[`${n}`].visits;
  const t = new Tx(now);
  const answered: string[] = [];
  const defaults: string[] = [];
  const taken = new Set(readLateNotes(dir).map((r) => r.id));
  for (const q of asked) {
    const said = answers[q.id];
    if (said !== undefined) {
      const id = `S${n}-${q.id}`;
      if (!taken.has(id)) appendLateNote(dir, run.game, { id, at: now, by: "owner", rule: `${q.ask} The owner's answer: ${said}`, quote: said, mark: "question", binding: "loose", placed: q.from });
      answered.push(q.id);
    } else {
      t.decide(`stop ${n}`, "owner-seat", `${q.ask} No answer at stop ${n}: the default stands, ${q.default}`, "the owner's answer", `stops/${n}/asked.json`, `answer it in a note: pnpm yard note --game ${run.game} --by owner "<the answer>"`, `go|${n}|${visit}|${q.id}`);
      defaults.push(q.id);
    }
  }
  leaveStop(s, t, n);
  appendJournal(dir, t.rows);
  appendDecisions(dir, t.decisions);
  writeState(dir, s);
  const parts = [`Left stop ${n}.`, answered.length ? `Answered: ${answered.join(", ")}.` : "", defaults.length ? `Defaults taken: ${defaults.join(", ")}.` : "", `Next: pnpm yard advance --game ${run.game}`];
  return { left: n, answered, defaults, line: parts.filter(Boolean).join(" ") };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, answer: { type: "string", multiple: true }, runs: { type: "string" }, now: { type: "string" }, json: { type: "boolean" } } });
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) {
    console.error('usage: pnpm yard go --game <id> [--answer Q1="<answer>"]... [--runs <dir>] [--now <iso>]');
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard go: no run at ${dir}`);
    return 2;
  }
  const answers: Record<string, string> = {};
  for (const a of values.answer ?? []) {
    const m = /^(Q\d+)=(.+)$/s.exec(a.trim());
    if (!m) {
      console.error(`yard go: '${a}' is not Q<n>="<answer>"`);
      return 2;
    }
    answers[m[1]!] = m[2]!.trim();
  }
  try {
    const out = go(dir, answers, new Date(values.now ?? new Date().toISOString()).toISOString());
    console.log(values.json ? JSON.stringify(out) : out.line);
    return 0;
  } catch (e) {
    console.error(`yard go: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
