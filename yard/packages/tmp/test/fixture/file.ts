// The body of a.fixture.ts and b.fixture.ts, which tmp.test.ts runs one after the other in one worker. Each makes
// folders at its top, in a beforeAll and in a test, still has them in its last test, and finds the other's gone.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { testDir } from "../../src/test.ts";

const OUT = process.env["TMP_FIXTURE_OUT"]!;

/** The folders `file` wrote to OUT: lines "<file> <folder>". */
const foldersOf = (want: (file: string) => boolean): string[] =>
  readFileSync(OUT, "utf8")
    .split("\n")
    .map((l) => l.split(" "))
    .filter(([file, dir]) => dir !== undefined && want(file!))
    .map(([, dir]) => dir!);

export function madeFile(name: "a" | "b"): void {
  const top = testDir("yard-tmp-top-");
  let early = "";
  beforeAll(() => {
    early = testDir("yard-tmp-before-");
  });

  it("finds the other file's folders gone", () => {
    for (const d of foldersOf((f) => f !== name && f !== "killed")) expect(existsSync(d), d).toBe(false);
  });

  it("makes its folders", () => {
    appendFileSync(OUT, [top, early, testDir("yard-tmp-test-")].map((d) => `${name} ${d}\n`).join(""));
  });

  it("still has them in a later test", () => {
    const mine = foldersOf((f) => f === name);
    expect(mine).toHaveLength(3);
    for (const d of mine) expect(existsSync(d), d).toBe(true);
  });
}
