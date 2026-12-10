// The check's own replay of the owner's delve runs (check.md): each run log through the shell's replay
// (packages/shell/node/replay.ts), every step's observation before and after, dumped as JSON lines for the check's
// readers. node notes/delve-balance/check/replay.ts <out.jsonl> <run logs...>
import { writeFileSync } from "node:fs";
import { readShellRuns, splitRuns } from "../../../packages/shell/node/runs.ts";

const [out, ...files] = process.argv.slice(2);
const { shell } = splitRuns(files);
const { read, refused } = await readShellRuns(shell, null);
const lines: string[] = [];
for (const r of read) {
  const h = r.run.log.header;
  lines.push(JSON.stringify({ t: "run", runId: h.runId, seed: h.setup.seed, difficulty: h.setup.difficulty, result: r.run.result, steps: r.run.steps.length, start: r.run.start === undefined ? null : null }));
  for (const s of r.run.steps) lines.push(JSON.stringify({ t: "step", runId: h.runId, n: s.entry.n, key: s.entry.key, name: s.name, ms: s.entry.ms ?? null, undo: s.entry.undo ?? null, before: s.before, after: s.after, lines: s.lines }));
}
writeFileSync(out!, lines.join("\n") + "\n");
console.log(`${read.length} read, ${refused.length} refused`, refused);
