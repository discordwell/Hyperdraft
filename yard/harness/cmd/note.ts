// `pnpm yard note --game <id> "<the row, one sentence>"`: appends an owner's or a maintainer's note to the run's
// late-notes file (DESIGN 1.4, step 5), where every running stage reads it before it finishes and every pending
// stage's brief carries it. The session has done the steps before: recorded the message outside git, restated it,
// split it into rows and marked each. A note reaches a running stage without a restart.
//
//   pnpm yard note --game <id> [--by owner|maintainer] [--quote "<the owner's words about the game>"]
//                  [--mark <mark>] [--binding kept|loose] [--placed <stage, check or path>] [--id <row id>]
//                  "<the row, one sentence>"
//   pnpm yard note --game <id> --place <row id>=<stage, check or path>   where intake or the sweep placed a row
//   pnpm yard note --game <id> --list                                    every row, and where it stands
//
// --runs <dir>  the runs folder (default yard/runs)    --now <iso>  the clock    --json

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { MARKS } from "../ledger/schema.ts";
import { readJournal } from "../run/journal.ts";
import { readState } from "../run/state.ts";
import { backHint } from "./back.ts";
import { appendLateNote, lateNotesFile, noteStates, placeLateNote } from "../brief/late-notes.ts";

export const about = '--game <id> "<row>" | --place <id>=<where> | --list | apply: a late note for every running stage; apply is intake';

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export async function main(argv: readonly string[]): Promise<number> {
  if (argv[0] === "apply") return ((await import("../intake/cli.ts")) as { main(a: readonly string[]): Promise<number> }).main(argv.slice(1));
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: {
      game: { type: "string" },
      by: { type: "string", default: "owner" },
      quote: { type: "string" },
      mark: { type: "string" },
      binding: { type: "string" },
      placed: { type: "string" },
      id: { type: "string" },
      place: { type: "string" },
      list: { type: "boolean" },
      runs: { type: "string" },
      now: { type: "string" },
      json: { type: "boolean" },
    },
  });
  const usage = () => {
    console.error('usage: pnpm yard note --game <id> [--by owner|maintainer] [--quote "<words>"] [--mark <mark>] [--binding kept|loose] [--placed <where>] "<the row>" | --place <id>=<where> | --list');
    return 2;
  };
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) return usage();
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard note: no run at ${dir}; \`pnpm yard new\` starts one`);
    return 2;
  }
  const now = new Date(values.now ?? new Date().toISOString());
  if (Number.isNaN(now.getTime())) return usage();
  const at = now.toISOString();

  try {
    if (values.list) {
      const states = noteStates(dir, readJournal(dir));
      if (values.json) console.log(JSON.stringify(states));
      else if (states.length === 0) console.log("no late notes");
      else for (const n of states) console.log(`${n.row.id}\t${n.state}\t${n.row.rule}${n.taken.length ? `\ttaken by ${n.taken.join(", ")}` : ""}${n.waiting.length ? `\twaiting on ${n.waiting.join(", ")}` : ""}${n.row.placed ? `\tplaced at ${n.row.placed}` : ""}`);
      return 0;
    }
    if (values.place !== undefined) {
      const m = /^([^=]+)=(.+)$/.exec(values.place);
      if (!m || positionals.length > 0) return usage();
      const row = placeLateNote(dir, game, m[1]!.trim(), m[2]!, at);
      console.log(`${row.id} placed at ${row.placed}`);
      return 0;
    }
    const rule = positionals.join(" ").trim();
    if (!rule) return usage();
    if (values.by !== "owner" && values.by !== "maintainer") return usage();
    if (values.mark !== undefined && !(MARKS as readonly string[]).includes(values.mark)) {
      console.error(`yard note: '${values.mark}' is not a mark; the marks are ${MARKS.join(", ")}`);
      return 2;
    }
    if (values.binding !== undefined && values.binding !== "kept" && values.binding !== "loose") return usage();
    const row = appendLateNote(dir, game, {
      ...(values.id ? { id: values.id } : {}),
      at,
      by: values.by,
      rule,
      quote: values.quote ?? null,
      mark: values.mark ?? null,
      binding: (values.binding as "kept" | "loose" | undefined) ?? null,
      placed: values.placed ?? null,
    });
    // The owner's kept row or complaint placed on a stage already done reaches nobody there: say so, and how the run goes back.
    const back = row.by === "owner" ? backHint(readState(dir), game, [{ id: row.id, mark: row.mark, binding: row.binding, stages: row.placed === null ? [] : [row.placed] }]) : [];
    if (values.json) console.log(JSON.stringify({ ...row, back }));
    else {
      console.log(`${row.id} appended to ${lateNotesFile(dir)}. Running stages read it before they finish and list it as taken or not mine; pending stages carry it in their briefs.`);
      for (const l of back) console.log(l);
    }
    return 0;
  } catch (e) {
    console.error(`yard note: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}
