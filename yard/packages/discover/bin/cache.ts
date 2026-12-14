// node packages/discover/bin/cache.ts merge <from dir> <into dir>
// node packages/discover/bin/cache.ts same <dir a> <dir b>
//
// A lab tool's chunk cache brought back from another machine (harness unit HX-b; src/cache.ts). `merge` adds each row of
// <from>/cache.jsonl whose key <into> lacks, and lists a key both hold with different results; `same` compares two
// caches key by key, the proof that a measure plays the same on two machines. Either exits 2 on a difference.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mergeCache, sameCache } from "../src/cache.ts";

const [mode, a, b] = process.argv.slice(2);
if ((mode !== "merge" && mode !== "same") || a === undefined || b === undefined) {
  console.error("usage: node packages/discover/bin/cache.ts merge <from dir> <into dir> | same <dir a> <dir b>");
  process.exit(1);
}
if (mode === "merge") {
  const m = mergeCache(b, readFileSync(join(a, "cache.jsonl"), "utf8"));
  console.log(`merged ${a} into ${b}: ${m.added} added, ${m.same} already held alike, ${m.differ.length} held differently${m.differ.length === 0 ? "" : ` (${m.differ.slice(0, 5).join(", ")})`}`);
  process.exit(m.differ.length === 0 ? 0 : 2);
}
const s = sameCache(a, b);
console.log(`${s.both} keys in both, ${s.differ.length} with different results${s.differ.length === 0 ? "" : ` (${s.differ.slice(0, 5).join(", ")})`}; ${s.onlyA} only in ${a}, ${s.onlyB} only in ${b}`);
process.exit(s.differ.length === 0 && s.both > 0 ? 0 : 2);
