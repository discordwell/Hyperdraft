// `pnpm yard playable --game <id> [--changed <file>] [--out <file>]`: whether the game can be played through as this tree
// holds it (harness/run/playable.ts), the one question that holds a stage's work back. A stage's end runs it in the
// stage's lane at the merged head; anyone may run it anywhere.
//
// --changed <file>  the files the stage changed, one a line from the repository's root: a type error in shared code holds
//                   only the stage that changed it
// --out <file>      the answer as JSON
//
// Exits 0 (it can), 1 (it cannot, and each finding says how to see it again), or 75 (the machine did not let it answer).

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { MACHINE_EXIT } from "../../loops/steps.ts";
import { UNPLAYABLE } from "../checks/types.ts";
import { unusedAdvice } from "../met/advice.ts";
import { playable, writePlayable } from "../run/playable.ts";
import { ownAdvice } from "../run/own.ts";
import { commitOf } from "../run/verdict.ts";
import { YARD } from "../../loops/steps.ts";

export const about = "--game <id> [--cards]: whether the game can be played through as this tree holds it; --cards plays each card once too";

/** Whether the game's folder holds something git has not: a new game's is all of it, and the commit alone would name another game. */
const uncommitted = (game: string): boolean => spawnSync("git", ["status", "--porcelain", "--", `games/${game}`], { cwd: YARD, encoding: "utf8" }).stdout.trim() !== "";

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, changed: { type: "string" }, out: { type: "string" }, cards: { type: "boolean", default: false } } });
  if (values.game === undefined) {
    console.error("usage: pnpm yard playable --game <id> [--cards] [--changed <file>] [--out <file>]");
    return 2;
  }
  let manifest: ReturnType<typeof readManifest>;
  try {
    manifest = readManifest(values.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`yard playable: ${e.message}`);
    return 2;
  }
  const changed = values.changed !== undefined && existsSync(values.changed) ? readFileSync(values.changed, "utf8").split("\n").filter(Boolean) : [];
  const unused = unusedAdvice(manifest);
  const p = await playable({ manifest, changed, commit: commitOf(YARD), cards: values.cards, say: (l) => console.log(`  ${l}`) });
  if (values.out !== undefined) writePlayable(values.out, p);
  for (const f of p.findings) console.log(`  ${UNPLAYABLE[f.kind]}: ${f.where}: ${f.what}\n    see it: ${f.again}`);
  for (const a of p.advice) console.log(`  advice: ${a.path}: ${a.message}`);
  const own = ownAdvice(p.game);
  if (own !== null) console.log(`  advice: ${own}`);
  const lines = await unused(3000);
  if (lines !== null) console.log(`  advice: ${lines}`);
  const verdict = p.findings.length > 0 ? "NOT PLAYABLE" : p.machine !== null ? `not answered (${p.machine})` : "playable";
  console.log(`${verdict}: ${p.game} at ${p.commit}${uncommitted(p.game) ? " and what is not committed in its folder," : ""} in ${p.seconds} s: ${p.said}`);
  return p.findings.length > 0 ? 1 : p.machine !== null ? MACHINE_EXIT : 0;
}
