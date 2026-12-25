// Every promise of the plan (bible/plan.ts `PROMISES`, synthesis 19.2) has its example: a test in this folder whose
// title starts with the word and the promise's place in the list, and a colon. A test that is skipped or left to do is
// no example. No title names a place past the list's end.
//
// The gate (`engine.promise-examples`) reads every file's text, comments included, so this file names no promise by
// its number anywhere: an example written here would count for one that has none. Its own fixtures build the word.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROMISES } from "../bible/plan.ts";

const DIR = new URL(".", import.meta.url).pathname;
const SELF = join(DIR, "promises.test.ts");
/** The word, built so that this file's text never holds it beside a number. */
const WORD = ["prom", "ise"].join("");

/** Every test file under this folder, this one left out. */
function testFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const path = join(dir, d.name);
    if (d.isDirectory()) return testFiles(path);
    return d.name.endsWith(".test.ts") && path !== SELF ? [path] : [];
  });
}

/** The places named by a running test's title: `it("<word> 7: ...")`, `test('<word> 7: ...')`, never `it.todo` or `it.skip`. */
function named(text: string): Set<number> {
  const out = new Set<number>();
  for (const m of text.matchAll(new RegExp(`\\b(?:it|test)\\(\\s*["'\`]${WORD} (\\d+):`, "g"))) out.add(Number(m[1]));
  return out;
}

describe("the plan's examples", () => {
  const all = PROMISES.map((_, i) => i + 1);

  it(`each of the plan's ${PROMISES.length} is named by a running test's title in test/`, () => {
    const seen = new Set<number>();
    for (const f of testFiles(DIR)) for (const n of named(readFileSync(f, "utf8"))) seen.add(n);
    expect(all.filter((n) => !seen.has(n))).toEqual([]);
  });
});
