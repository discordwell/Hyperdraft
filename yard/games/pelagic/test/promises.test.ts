// Every promise of the plan (bible/plan.ts `PROMISES`, synthesis 14.2 and the late notes' one) has its example: a test
// in this folder whose title starts with the word and the promise's place in the list, and a colon (T4 unit pack, round
// 1, 2026-12-19). A test that is skipped or left to do is no example. No title names a place past the list's end.
//
// The gate (`engine.promise-examples`) reads every file's text, comments included, so this file names no promise by
// its number anywhere: an example written here would count for one that has none. Its own fixtures build the word.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { promisesNamed } from "../../../harness/checks/engine/promise-examples.check.ts";
import { PROMISES, plan } from "../bible/plan.ts";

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

/** The places named by a running test's title: `it("<word> 7: ...")`, `test('<word> 7: ...')`, never `it.todo`, `it.skip` or `it.fails`. */
function named(text: string): Set<number> {
  const out = new Set<number>();
  for (const m of text.matchAll(new RegExp(`\\b(?:it|test)\\(\\s*["'\`]${WORD} (\\d+):`, "g"))) out.add(Number(m[1]));
  return out;
}

describe("the plan's examples", () => {
  const all = PROMISES.map((_, i) => i + 1);

  it("the plan's promises are the list's, in its order", () => {
    expect(plan.promises).toEqual([...PROMISES]);
  });

  it(`each of the plan's ${PROMISES.length} is named by a running test's title in test/`, () => {
    const seen = new Set<number>();
    for (const f of testFiles(DIR)) for (const n of named(readFileSync(f, "utf8"))) seen.add(n);
    expect(all.filter((n) => !seen.has(n))).toEqual([]);
  });

  it("no file in test/ names a place past the list's end, read as the gate reads it", () => {
    const stale = testFiles(DIR).flatMap((f) => promisesNamed(readFileSync(f, "utf8")).filter((n) => !all.includes(n)).map((n) => `${f.slice(DIR.length)}: ${n}`));
    expect(stale).toEqual([]);
  });

  it("this file names none, as the gate reads it", () => {
    expect(promisesNamed(readFileSync(SELF, "utf8"))).toEqual([]);
  });

  it("finds a place in each way a running title is written, and none in a skipped one, a todo, an expected failure, a describe or a comment", () => {
    const t = (call: string, q: string, n: number) => `${call}(${q}${WORD} ${n}: x${q}, () => {});`;
    expect([...named([t("it", '"', 7), t("test", "'", 2), t("it", "`", 23)].join(" "))]).toEqual([7, 2, 23]);
    expect([...named([t("it.todo", '"', 4), t("it.skip", '"', 5), t("it.fails", '"', 9), t("describe", '"', 6), `// ${WORD} 8: x`].join(" "))]).toEqual([]);
  });

  it("break: an example skipped is no example, caught by the census above", () => {
    const one = `it("${WORD} 3: x", () => {});`;
    expect([...named(one)]).toEqual([3]);
    expect([...named(one.replace("it(", "it.skip("))]).toEqual([]);
  });
});
