// `pnpm yard note apply`: intake of one owner message (DESIGN 1.4). It records the message outside git, has the judge
// restate and mark it, binds each remark by 1.5's table, and writes the rows to the ledger and the run's late notes.
// `yard note` (N3) hands `apply` here.
//
//   pnpm yard note apply --game <id> --message <file | -> --reading <file>      the session's own reading (the usual way)
//   pnpm yard note apply --game <id> --message <file | -> --judge "<command>"   a model run as a command (words, or a
//                                                                                 JSON array); the prompt is its stdin
//   pnpm yard note apply --game <id> --word "L19 example"                       one word changes a reading (1.3)
//
// --dry  print what would be written, write nothing    --runs <dir>  --ledger <rows.json>  --carry <file>
// --inbox <dir>  (default ~/.yard/inbox)               --now <iso>   --json

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { openHarness } from "../checks/registry.ts";
import { rowLine } from "../ledger/render.ts";
import { parseRows } from "../ledger/schema.ts";
import { backHint } from "../cmd/back.ts";
import { readState } from "../run/state.ts";
import { applyIntake, applyWord, inboxOf, record } from "./apply.ts";
import { CARRY } from "./carry.ts";
import { intake } from "./intake.ts";
import { commandJudge, readingJudge } from "./judge.ts";
import type { Judge } from "./types.ts";

const HARNESS = resolve(import.meta.dirname, "..");
const YARD = resolve(HARNESS, "..");

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      message: { type: "string" },
      reading: { type: "string" },
      judge: { type: "string" },
      word: { type: "string" },
      dry: { type: "boolean" },
      runs: { type: "string" },
      ledger: { type: "string" },
      carry: { type: "string" },
      inbox: { type: "string" },
      now: { type: "string" },
      json: { type: "boolean" },
    },
  });
  const usage = (why: string) => (console.error(`yard note apply: ${why}\nusage: pnpm yard note apply --game <id> --message <file|-> (--reading <file> | --judge "<command>") | --word "<row> <word>"`), 2);
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) return usage("--game <id> is needed");
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  const dir = join(runs, game);
  if (!existsSync(join(dir, "run.json"))) return usage(`no run at ${dir}; \`pnpm yard stage-new\` starts one`);
  const places = { dir, ledger: resolve(values.ledger ?? join(HARNESS, "ledger", "rows.json")), carry: resolve(values.carry ?? CARRY) };
  const at = new Date(values.now ?? new Date().toISOString()).toISOString();

  try {
    if (values.word !== undefined) {
      const games = existsSync(runs) ? readdirSync(runs).filter((g) => existsSync(join(runs, g, "run.json"))) : [game];
      const { row, before } = applyWord(values.word, places, at, [...new Set([...games, "four-dollars"])]);
      console.log(`${row.id}: was ${before}; now ${row.mark}, ${row.binding}, ${row.scope}.`);
      return 0;
    }
    if (values.message === undefined) return usage("--message <file|-> is needed");
    if ((values.reading === undefined) === (values.judge === undefined)) return usage("give one judge: --reading <file> (the session's own) or --judge \"<command>\"");
    const text = values.message === "-" ? readFileSync(0, "utf8") : readFileSync(resolve(values.message), "utf8");
    const message = { game, at, text };
    // A command as a JSON array keeps an argument with spaces whole; plain words are split on spaces.
    const judge: Judge = values.reading !== undefined ? readingJudge(resolve(values.reading)) : commandJudge(values.judge!.trim().startsWith("[") ? (JSON.parse(values.judge!) as string[]) : values.judge!.split(/\s+/).filter(Boolean));
    const h = await openHarness(HARNESS);
    const ledger = parseRows(JSON.parse(readFileSync(places.ledger, "utf8")));
    if (ledger.faults.length > 0) throw new Error(`${places.ledger} has rows that do not read: ${ledger.faults.slice(0, 3).join("; ")}`);
    const result = await intake(message, judge, ledger.rows);
    console.log(["Read as:", ...result.restate.map((l) => `  ${l}`)].join("\n"));
    if (values.dry) {
      for (const b of result.bound) console.log(`  ${rowLine({ id: "LN?", ...b.row }, h.registry)}`);
      return 0;
    }
    const file = record(message, inboxOf(game, values.inbox ? { ...process.env, YARD_INBOX: values.inbox } : process.env));
    const applied = applyIntake(result, message, places);
    // A kept row or a complaint on a stage already done reaches nobody there: say so, and how the run goes back.
    const back = backHint(readState(dir), game, applied.rows.map((r, i) => ({ id: r.id, mark: r.mark, binding: r.binding, stages: applied.bound[i]!.remark.stages })));
    if (values.json) console.log(JSON.stringify({ inbox: file, rows: applied.rows, already: applied.already, fixes: applied.fixes, conflicts: result.conflicts, back }));
    else {
      for (const r of applied.rows) console.log(`  ${rowLine(r, h.registry)}`);
      for (const a of applied.already) console.log(`  ${a.id} holds "${a.rule}" already, in the same words: not written again.`);
      if (applied.fixes.length) console.log(`Fix items: ${applied.fixes.join(", ")}, in late-notes.md.`);
      for (const c of result.conflicts) console.log(`Against ${c.row}: "${c.remark}". Both variants are kept; it is in decisions.tsv.`);
      console.log(`Written: ${applied.rows.length} rows to the ledger and late-notes.md. The message is in the inbox, outside git.`);
      for (const l of back) console.log(l);
    }
    return 0;
  } catch (e) {
    console.error(`yard note apply: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
