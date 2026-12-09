// Writes the trace record from per-item lines (trace-scan.txt and single-item logs), in the gate's item order, in the
// format bin/trace.ts --write writes: node assemble-trace.ts <yard dir> <out> <lines file>...
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [dir, out, ...files] = process.argv.slice(2) as [string, string, ...string[]];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const byLabel = new Map<string, string>();
for (const f of files) for (const raw of readFileSync(f, "utf8").split("\n")) {
  const l = raw.replace(/^\d+ s: /, "");
  if (l.startsWith("TIMEOUT") || l.trim() === "") continue;
  byLabel.set(l.slice(0, l.indexOf(":")), l);
}
const labels: string[] = sim.traceItems().map((it: any) => sim.traceLabel(it));
const missing = labels.filter((k) => !byLabel.has(k));
if (missing.length > 0) console.log(`left out (no line): ${missing.join("; ")}`);
writeFileSync(out, `# The trace gate (packages/sim/src/trace.ts), recorded by bin/trace.ts --write. Never re-record for a speed-up.\n${labels.filter((k) => byLabel.has(k)).map((k) => byLabel.get(k)).join("\n")}\n`);
console.log(`${labels.length} items written to ${out}`);
