// Whole runs played in Node, a line each, to choose one whose act is worth playing on the page (acts.spec.ts):
//
//   node packages/client/e2e/find-run.ts hard 1 40 [dot]
//
// Each is kept in test-results/acts, so that the page's run of it begins at once.

import { nameOf, runOf } from "./legs.ts";
import type { RunName } from "./legs.ts";

const [difficulty, from, to, teller] = process.argv.slice(2);
for (let n = Number(from ?? 1); n <= Number(to ?? 20); n++) {
  const name: RunName = { difficulty: difficulty === "regular" ? "regular" : "hard", seed: n, teller: teller ?? null };
  const began = Date.now();
  try {
    const r = runOf(name);
    const acts = r.acts.map((a, i) => `${a.act}:${(r.acts[i + 1]?.at ?? r.keys.length) - a.at}`).join(" ");
    console.log(`${nameOf(name)} ${r.result} in ${r.last.case} day ${r.last.day}, actions by act ${acts}, ${Date.now() - began} ms, ${r.saw.filter((x) => x.startsWith("choose:") || x.startsWith("reward:")).join(" ")}`);
  } catch (e) {
    console.log(`${nameOf(name)} ${e instanceof Error ? e.message : String(e)}`);
  }
}
