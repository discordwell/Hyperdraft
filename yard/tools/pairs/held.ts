// held.ts: in what share of whole runs both halves of a pair are held, and by when. Run in yard/:
//
//   node tools/pairs/held.ts LIST ROWS...     LIST as for pairs.ts, ROWS as runs.ts wrote them
//
// A run holds a half from the fight it got it at. The first line is the runs: how they ended, and the share that held any
// pair of the list, and the first half of one, at each of the four marks.

import { readFileSync } from "node:fs";
import { listIn, nameOf } from "./pairs.ts";

type Run = { readonly row: string; readonly s: number; readonly end: "won" | "lost"; readonly act: number; readonly hp: number; readonly fights: number; readonly got: readonly { readonly is: string; readonly id: string; readonly act: number; readonly fights: number }[] };

const [list, ...files] = process.argv.slice(2) as [string, ...string[]];
const pairs = listIn(list);
const runs = files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Run));

/** What a run holds as its third fight starts, as its first act and its second are over, and in the end. */
const MARKS: readonly (readonly [string, (g: Run["got"][number]) => boolean])[] = [["3rd fight", (g) => g.fights < 3], ["Act 1", (g) => g.act === 1], ["Act 2", (g) => g.act <= 2], ["ever", () => true]];
const holds = runs.map((r) => MARKS.map(([, by]) => new Set(r.got.filter(by).map((g) => g.id))));
const share = (n: number, of: number): string => `${Math.round((100 * n) / Math.max(1, of))}%`;

for (const row of [...new Set(runs.map((r) => r.row)), "all"]) {
  const at = runs.map((_, i) => i).filter((i) => row === "all" || runs[i]!.row === row); const n = at.length;
  const won = at.filter((i) => runs[i]!.end === "won").length;
  const any = MARKS.map((_, m) => at.filter((i) => pairs.some(([a, b]) => holds[i]![m]!.has(a) && holds[i]![m]!.has(b))).length);
  const halves = MARKS.map((_, m) => at.reduce((s, i) => s + pairs.filter(([a, b]) => holds[i]![m]!.has(a) !== holds[i]![m]!.has(b)).length, 0) / Math.max(1, n));
  console.log(`# ${row}: ${n} runs, won ${won} (${share(won, n)}), past Act 1 ${share(at.filter((i) => runs[i]!.act > 1).length, n)}, past Act 2 ${share(at.filter((i) => runs[i]!.act > 2).length, n)}; both halves of a pair held by ${MARKS.map(([m], k) => `${m} ${share(any[k]!, n)}`).join(", ")}; just one half of a pair, pairs a run: ${halves.map((h) => h.toFixed(1)).join(", ")}`);
}
for (const [a, b] of pairs) console.log(`${a} ${b}  # ${nameOf(a)} + ${nameOf(b)}  ${MARKS.map((_, m) => share(holds.filter((h) => h[m]!.has(a) && h[m]!.has(b)).length, runs.length)).join(" / ")}`);
