// `pnpm yard met --game <id>`: which of a game's written lines and pictures no code uses, which no run met, and how often
// the others came (harness/met/). The first part reads the source and takes seconds; the rest plays the game's rules and
// draws its pages in Node, with no browser. It advises, and holds nothing.
//
//   --unused          the first part alone
//   --runs <n>        how many runs (300)
//   --seconds <n>     how long they may take in all (120): what has been played by then is what is told of
//   --workers <n>     how many threads play (3)
//   --out <file>      the whole list, a line for each written line (loops/.cache/<id>/met.tsv)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { YARD } from "../../loops/steps.ts";
import { playRuns } from "../met/plays.ts";
import { fatesOf, listOf, metSaid, pictureFates, unusedSaid } from "../met/report.ts";
import { writtenIn } from "../met/unused.ts";
import type { Line } from "../met/written.ts";

export const about = "--game <id> [--unused] [--runs 300] [--seconds 120]: the written lines and pictures no code uses, those no run met, and how often the others came";

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, unused: { type: "boolean" }, runs: { type: "string" }, seconds: { type: "string" }, workers: { type: "string" }, out: { type: "string" } } });
  const [runs, seconds, workers] = [Number(v.runs ?? 300), Number(v.seconds ?? 120), Number(v.workers ?? 3)];
  if (v.game === undefined || ![runs, seconds, workers].every((n) => Number.isInteger(n) && n > 0)) {
    console.error(`usage: pnpm yard met ${about}`);
    return 2;
  }
  let m: ReturnType<typeof readManifest>;
  try {
    m = readManifest(v.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`yard met: ${e.message}`);
    return 2;
  }
  const home = join(YARD, "games", m.id);
  const texts = new Map<string, string>();
  const lineAt = ({ file, at }: Line): number => {
    let text = texts.get(file);
    if (text === undefined) texts.set(file, (text = readFileSync(join(home, file), "utf8")));
    return text.slice(0, at).split("\n").length;
  };
  const w = await writtenIn(m);
  for (const l of unusedSaid(m.title, w)) console.log(l);
  const out = v.out === undefined ? join(YARD, "loops/.cache", m.id, "met.tsv") : resolve(v.out);
  mkdirSync(dirname(out), { recursive: true });
  if (v.unused === true) writeFileSync(out, listOf(w, null, null, lineAt));
  else {
    const p = await playRuns({ manifest: m, texts: w.lines.map((l) => l.text), pictures: w.pictures.all.map((x) => x.name), runs, workers, seconds });
    const told = fatesOf(w, p);
    const pictures = pictureFates(w, p);
    for (const l of metSaid(w, p, told, pictures)) console.log(l);
    writeFileSync(out, listOf(w, told, pictures, lineAt));
  }
  console.log(`\nthe whole list: ${out}`);
  return 0;
}
