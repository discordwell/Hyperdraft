// Every promise of the plan (bible/plan.ts `PROMISES`, synthesis 16.2) has its example: a test or an `it.todo` in this
// folder whose title starts "promise N: ". A todo is a promise waiting by name (on the chassis operation it says),
// never one forgotten.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROMISES, plan } from "../bible/plan.ts";

const DIR = new URL(".", import.meta.url).pathname;

/** Every test file under this folder, this one left out. */
function testFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const path = join(dir, d.name);
    if (d.isDirectory()) return testFiles(path);
    return d.name.endsWith(".test.ts") && path !== join(DIR, "promises.test.ts") ? [path] : [];
  });
}

/** The promise numbers named by a test's or a todo's title: `it("promise 7: ...")`, `it.todo(\`promise 23: ...\`)`, `test(...)`. */
function named(text: string): Set<number> {
  const out = new Set<number>();
  for (const m of text.matchAll(/\b(?:it|test)(?:\.todo|\.skip)?\(\s*["'`]promise (\d+):/g)) out.add(Number(m[1]));
  return out;
}

describe("the plan's promises", () => {
  // T4 round 4: 16.2's thirty-two, round 6's two more, with LN92's changes to 29, 33 and 34 (2026-12-11). A3 r1 (the
  // integrator, 2026-12-12): the pool's seven, 35 to 41 (synthesis 12.4).
  it("the plan makes forty-one, and its count of them is theirs", () => {
    expect(PROMISES).toHaveLength(41);
    expect(plan.counts["promises"]).toBe(PROMISES.length);
    expect(plan.promises).toEqual([...PROMISES]);
  });

  it("each of them is named by a test or a todo in test/", () => {
    const seen = new Set<number>();
    for (const f of testFiles(DIR)) for (const n of named(readFileSync(f, "utf8"))) seen.add(n);
    const all = PROMISES.map((_, i) => i + 1);
    expect(all.filter((n) => !seen.has(n))).toEqual([]);
    expect([...seen].filter((n) => !all.includes(n))).toEqual([]);
  });

  it("finds a promise in each way a title is written, and no number the plan lacks", () => {
    expect([...named(`it("promise 7: a", () => {}); it.todo(\`promise 23: b\`); it('promise 1: c'); test("promise 2: d")`)]).toEqual([7, 23, 1, 2]);
    expect([...named(`describe("promise 4: the set", () => {}); // promise 5: a comment`)]).toEqual([]);
  });
});
