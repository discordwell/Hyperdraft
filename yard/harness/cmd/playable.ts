// `pnpm yard playable --game <id> [--changed <file>] [--out <file>]`: whether the game can be played through as this tree
// holds it (harness/run/playable.ts), the one question that holds a build back. The lines of advice after it hold nothing:
// what its parts met on the way, and how the game plays (harness/run/play-advice.ts).
//
// --changed <file>  the files the work changed, one a line from the repository's root: a type error in shared code holds
//                   only the work that changed it
// --out <file>      the answer as JSON
//
// Exits 0 (it can), 1 (it cannot, and each finding says how to see it again), or 75 (the machine did not let it answer).

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { type Manifest, ManifestError, clientOf, readManifest } from "../../packages/core/node/manifest.ts";
import { seamsSubdir } from "../../loops/cache.ts";
import { MACHINE_EXIT } from "../../loops/steps.ts";
import { unusedAdvice } from "../met/advice.ts";
import { gameRefOf } from "../../packages/sim/src/index.ts";
import { playAdvice } from "../run/play-advice.ts";
import { UNPLAYABLE, playable, writePlayable } from "../run/playable.ts";
import { ownAdvice } from "../run/own.ts";
import { commitOf } from "../run/lanes.ts";
import { YARD } from "../../loops/steps.ts";

export const about = "--game <id> [--cards]: whether the game can be played through as this tree holds it; --cards plays each card once too";

/** How long the lines on how it plays are waited for once the parts have answered: they read for 25 s, beside the drawing of the page. */
const PATIENCE_MS = 30_000;

/** Whether the game's folder holds something git has not: a new game's is all of it, and the commit alone would name another game. */
const uncommitted = (game: string): boolean => spawnSync("git", ["status", "--porcelain", "--", `games/${game}`], { cwd: YARD, encoding: "utf8" }).stdout.trim() !== "";

/** Whether both sides of a run's breaks were shown to a reader who knows nothing (../film/seams.ts) as the game is now: a line to do it by, or null. Every look at them had asked something else (2026-12-27). */
function seamsAdvice(m: Manifest): string | null {
  if (clientOf(m)?.kind !== "shell") return null;
  const told = statSync(join(YARD, seamsSubdir(m.id), "reader.md"), { throwIfNoEntry: false })?.mtimeMs;
  const changed = readdirSync(join(YARD, "games", m.id), { recursive: true, withFileTypes: true }).some((f) => f.isFile() && !/\/(?:test|players|readers|node_modules)(?:\/|$)/.test(f.parentPath) && statSync(join(f.parentPath, f.name)).mtimeMs > (told ?? 0));
  return changed ? `how it opens, and how its fights and runs end, ${told === undefined ? "has not been told here by anybody who knows nothing of it" : "has changed since somebody told it who knows nothing of it"}: pnpm yard film seams ${m.id} (some minutes, beside everything else)` : null;
}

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
  const reads = () => playAdvice(manifest, () => gameRefOf(manifest));
  // Beside the build it would slow it. A game whose page is not drawn here has nothing later to go beside.
  let plays = clientOf(manifest)?.kind === "shell" ? null : reads();
  const p = await playable({ manifest, changed, commit: commitOf(YARD), cards: values.cards, sound: true, hand: true, slow: true, listen: true, say: (l) => console.log(`  ${l}`), drawing: () => void (plays ??= reads()) });
  if (values.out !== undefined) writePlayable(values.out, p);
  for (const f of p.findings) console.log(`  ${UNPLAYABLE[f.kind]}: ${f.where}: ${f.what}\n    see it: ${f.again}`);
  for (const a of p.advice) console.log(`  advice: ${a.path}: ${a.message}`);
  const own = ownAdvice(p.game);
  if (own !== null) console.log(`  advice: ${own}`);
  const seams = seamsAdvice(manifest);
  if (seams !== null) console.log(`  advice: ${seams}`);
  const [lines, played] = await Promise.all([unused(3000), plays?.(PATIENCE_MS) ?? null]);
  if (lines !== null) console.log(`  advice: ${lines}`);
  for (const l of played?.lines ?? []) console.log(`  advice: ${l}`);
  if (played !== null) console.log(`  how it plays was read from ${played.read}: ${played.lines.length === 0 ? "nothing to say of it" : `${played.lines.length} line${played.lines.length === 1 ? "" : "s"} of advice`}`);
  const verdict = p.findings.length > 0 ? "NOT PLAYABLE" : p.machine !== null ? `not answered (${p.machine})` : "playable";
  console.log(`${verdict}: ${p.game} at ${p.commit}${uncommitted(p.game) ? " and what is not committed in its folder," : ""} in ${p.seconds} s: ${p.said}`);
  return p.findings.length > 0 ? 1 : p.machine !== null ? MACHINE_EXIT : 0;
}
