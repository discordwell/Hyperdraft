// `pnpm yard direction --game <id> "looser"`: a direction from the owner builds the asked step and one step beyond,
// both served (DESIGN 5.6; L138: "The game feels tight and I want you to make it loose ... and then ... extra loose.
// And let me play both"). It reads the axis from the words and says which and why, records the two variants for F4
// to build, puts the direction in the run's late notes for every running stage, and logs the reading as a decision
// the owner can overrule in one line.
//
//   pnpm yard direction --game <id> "<the owner's words>" [--axis swing|difficulty|pace] [--check <id>]
//
// --runs <dir>  --now <iso>  --json

import { appendFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { appendLateNote } from "../brief/late-notes.ts";
import { type Axis, readDirection } from "../intake/direction.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal } from "../run/journal.ts";
import { readRun } from "../run/state.ts";
import { readDirections } from "../stop/read.ts";

export const about = '--game <id> "<words>": the asked step and one beyond, both served (DESIGN 5.6, L138)';

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: { game: { type: "string" }, axis: { type: "string" }, check: { type: "string" }, runs: { type: "string" }, now: { type: "string" }, json: { type: "boolean" } },
  });
  const game = values.game;
  const words = positionals.join(" ").trim();
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game) || words === "" || (values.axis !== undefined && !["swing", "difficulty", "pace", "other"].includes(values.axis))) {
    console.error('usage: pnpm yard direction --game <id> "<the owner\'s words>" [--axis swing|difficulty|pace] [--check <id>]');
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard direction: no run at ${dir}`);
    return 2;
  }
  const at = new Date(values.now ?? new Date().toISOString()).toISOString();
  try {
    const d = readDirection(words, { ...(values.axis ? { axis: values.axis as Axis } : {}), ...(values.check ? { check: values.check } : {}) });
    const run = readRun(dir);
    const id = `DIR${readDirections(dir).length + 1}`;
    appendFileSync(join(dir, "directions.jsonl"), `${JSON.stringify({ id, at, words: d.words, axis: d.axis, unit: d.unit, why: d.why, variants: d.variants, status: "open" })}\n`);
    appendLateNote(dir, run.game, {
      id,
      at,
      by: "owner",
      rule: `Build "${d.words}" as two variants, ${d.variants[0]} (the asked step) and ${d.variants[1]} (one step beyond), both served; a step is measured on ${d.unit}.`,
      quote: d.words,
      mark: "direction",
      binding: "kept",
      placed: "F4",
    });
    appendDecisions(dir, [
      { at, stage: "intake", kind: "owner-seat", what: `Read "${d.words}" on the ${d.axis} axis, measured on ${d.unit}: ${d.why}`, alternative: "another axis", evidence: "directions.jsonl", overrule: `pnpm yard direction --game ${game} "${d.words}" --axis <swing|difficulty|pace>`, key: `direction|${id}` },
    ]);
    appendJournal(dir, [{ at, key: `direction|${id}`, event: "note", what: `direction ${id}: ${d.words}`, axis: d.axis, variants: d.variants }]);
    if (values.json) console.log(JSON.stringify({ id, ...d }));
    else console.log(`Read "${d.words}" on the ${d.axis} axis (${d.why}). Two builds: ${d.variants[0]}, the asked step, and ${d.variants[1]}, one beyond. F4 builds them; the play page serves both.`);
    return 0;
  } catch (e) {
    console.error(`yard direction: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
