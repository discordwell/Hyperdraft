// The look distance between two facts folders, page by page (same frame id and size), and whether each page's reader
// key held. node lookdist.ts <yard> <factsA> <factsB> [frame-id-regex]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [Y, A, B, RX] = process.argv.slice(2) as [string, string, string, string?];
const { lookDistance } = await import(pathToFileURL(join(Y, "harness/readers/look.ts")).href);
const { frameKey } = await import(pathToFileURL(join(Y, "harness/readers/frames.ts")).href);
// The index's own files: the folder keeps other builds' files beside them.
const read = (d: string) => { const ix = JSON.parse(readFileSync(join(d, "index.json"), "utf8")); return new Map(ix.frames.flatMap((f: { id: string; files: Record<string, string> }) => Object.entries(f.files).map(([size, file]) => [`${f.id}@${size}`, JSON.parse(readFileSync(join(d, file), "utf8"))]))); };
const a = read(A), b = read(B);
const rows: string[] = [];
let most = 0, keyed = 0, n = 0;
for (const [k, x] of a) {
  const y = b.get(k);
  if (!y || (RX && !new RegExp(RX).test(k))) continue;
  n++;
  const d = lookDistance(x.look, y.look);
  const sameKey = frameKey(x.frame.hash, `${x.size.w}x${x.size.h}`, x) === frameKey(y.frame.hash, `${y.size.w}x${y.size.h}`, y);
  if (sameKey) keyed++;
  most = Math.max(most, d);
  rows.push(`${k.padEnd(34)} look ${String(d).padStart(4)}  key ${sameKey ? "same" : "changed"}`);
}
console.log(rows.sort().join("\n"));
console.log(`${n} pages; keys held ${keyed}; largest look distance ${most}`);
