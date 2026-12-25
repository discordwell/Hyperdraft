// The same seed gives the same run on every machine (KEPT.md, promise 2): nothing in core/src reads chance, a clock or the
// machine, and no sort is left to the engine it runs in. That its numbers stay whole is seen in the runs themselves (steps.test.ts).

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const SRC = join(import.meta.dirname, "../src");
const NOT_THERE = [/\bMath\s*\.\s*random\b/, /\b(new Date|Date\.now|performance|hrtime)\b/, /\bglobalThis\b/, /\.(sort|toSorted)\s*\(\s*\)/, /\bfrom\s+["'][^."']/, /\bimport\s*\(/];

it("core reads no chance, no clock and nothing of the machine it runs on", () => {
  const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
  const found = files.flatMap((f) => readFileSync(join(SRC, f), "utf8").split("\n").flatMap((raw, i) => {
    const line = raw.replace(/(^|\s)\/\/.*$|^\s*(\/?\*).*$/, "");
    return NOT_THERE.some((no) => no.test(line)) ? [`${f}:${i + 1}: ${line.trim()}`] : [];
  }));
  expect(files.length).toBeGreaterThan(0);
  expect(found).toEqual([]);
});
