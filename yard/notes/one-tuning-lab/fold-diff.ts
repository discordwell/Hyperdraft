// The fold's lever (one tuning, 2026-12-08): extra loose's content, dumped before the fold, against the content as
// written now. Every path that differs is printed with the value as written and the value it should take, so the fold
// is done when this prints nothing and the hashes agree.
//
//   node notes/one-tuning-lab/fold-diff.ts --dump out/fold-target.json   (once, before the fold: extra loose's content)
//   node notes/one-tuning-lab/fold-diff.ts out/fold-target.json          (after each edit: what is left)

import { readFileSync, writeFileSync } from "node:fs";
import { contentHash, withNamedTuning } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const args = process.argv.slice(2);
if (args[0] === "--dump") {
  const xl = withNamedTuning(noir, "extra-loose").content;
  writeFileSync(args[1]!, JSON.stringify(xl));
  console.log(`extra loose's content (${contentHash(xl)}) written to ${args[1]}`);
  process.exit(0);
}

const target = JSON.parse(readFileSync(args[0]!, "utf8")) as unknown;
const now = JSON.parse(JSON.stringify(noir.content)) as unknown;
const out: string[] = [];
function walk(a: unknown, b: unknown, path: string): void {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a !== null && b !== null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    const keys = [...new Set([...Object.keys(a as object), ...Object.keys(b as object)])];
    const ka = Object.keys(a as object).join(","), kb = Object.keys(b as object).join(",");
    if (!Array.isArray(a) && ka !== kb && keys.every((k) => k in (a as object) && k in (b as object))) out.push(`${path}: keys in another order (${ka} / ${kb})`);
    for (const k of keys) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], path === "" ? k : `${path}.${k}`);
    return;
  }
  out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
}
walk(now, target, "");
for (const line of out) console.log(line);
const same = JSON.stringify(now) === JSON.stringify(target);
console.log(`${out.length} paths differ; content ${contentHash(noir.content)}; the JSON ${same ? "is" : "is not"} the target's`);
