// Computes chosen trace items through bin/trace.ts's own path (runJobs("trace", ...)) and compares them with lines from a file.
import { readFileSync } from "node:fs";
import { join } from "node:path";
const [dir, linesFile, ...labels] = process.argv.slice(2) as [string, string, ...string[]];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const ref = sim.gameRefOf(sim.manifestOf("four-dollars"));
const want = new Map<string, string>();
for (const raw of readFileSync(linesFile, "utf8").split("\n")) { const l = raw.replace(/^\d+ s: /, ""); if (l.includes(":") && !l.startsWith("TIMEOUT")) want.set(l.slice(0, l.indexOf(":")), l); }
const items = sim.traceItems().filter((it: any) => labels.includes(sim.traceLabel(it)));
const got = (await sim.runJobs("trace", items.map((it: any) => ({ game: ref, items: [it] })), 2)).flatMap((r: any) => r ?? []);
for (const l of got) console.log(want.get(l.slice(0, l.indexOf(":"))) === l ? "same" : "DIFFERS", l.slice(0, 90));
