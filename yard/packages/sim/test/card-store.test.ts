// What keeps the worths of cards honest between commands: the lock on a file of rows (src/hold-file.ts), and the folder
// of what was found (src/card-store.ts), which knows a finding that ended from one under way or broken off.

import { spawnSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CardStore } from "../src/card-store.ts";
import { FIND, TAKE, worthsOf } from "../src/find-cards.ts";
import { holdFile, isHeld } from "../src/hold-file.ts";
import type { KnownCards } from "../src/known-cards.ts";
import { drawnRuns } from "./drawn-runs.ts";
import { testDir } from "../../tmp/src/test.ts";

describe("a file of rows", () => {
  it("is one command's at a time, and free again once the process that held it is gone", () => {
    const file = join(testDir("yard-hold-"), "rows.jsonl");
    expect(isHeld(file)).toBe(false);
    const gone = spawnSync(process.execPath, ["-e", ""]).pid;
    writeFileSync(`${file}.lock`, String(gone));
    expect(isHeld(file)).toBe(false);
    expect(holdFile(file)).toBe(null);
    expect(isHeld(file)).toBe(true);
    expect(holdFile(file)).toEqual({ heldBy: process.pid });
  });
});

describe("the worths found so far", () => {
  const rows = drawnRuns(FIND.runs + 50, TAKE, (c) => (c === "card7" ? 1 : 0));
  const text = (from: number, to: number): string => rows.slice(from, to).map((r) => `${JSON.stringify(r)}\n`).join("");
  const held = (file: string): KnownCards => JSON.parse(readFileSync(file, "utf8")) as KnownCards;

  // Stays: worths of a finding broken off were read as found, 22 December 2026.
  it("are not taken for found while runs are only there: a finding must have ended, or all its runs be played", () => {
    const store = new CardStore(testDir("yard-store-"));
    expect(store.isFound("a")).toBe(false);
    writeFileSync(store.drawnFile("a"), text(0, FIND.least + 30));
    expect(store.isFound("a")).toBe(false);
    store.write("a", "made-up", FIND.least + 30);
    expect(store.isFound("a")).toBe(true);
    // Worths whose runs are gone cannot be made again, for this build or beside another.
    writeFileSync(store.drawnFile("a"), text(0, 10));
    expect(store.isFound("a")).toBe(false);
    writeFileSync(store.drawnFile("b"), text(0, FIND.runs));
    expect(store.isFound("b")).toBe(true);
  });

  it("are no worths where a finding too short left some", () => {
    const store = new CardStore(testDir("yard-store-"));
    writeFileSync(store.drawnFile("a"), text(0, 62));
    store.write("a", "made-up", 62);
    expect(store.isFound("a")).toBe(false);
  });

  // Stays: two builds were set side by side on unlike numbers of runs, 22 December 2026.
  it("are made from the same number of runs for all builds, the fewest any has and never more than a finding wants, and say how many", () => {
    const store = new CardStore(testDir("yard-store-"));
    writeFileSync(store.drawnFile("a"), text(0, rows.length));
    writeFileSync(store.drawnFile("b"), text(100, 100 + 150));
    expect(store.runsForAll(["a"])).toBe(FIND.runs);
    expect(store.runsForAll(["a", "b"])).toBe(150);
    const file = store.write("a", "made-up", 150);
    expect(held(file)).toEqual(worthsOf("made-up", rows.slice(0, 150)));
    expect(held(file).runs).toBe(150);
    // More runs are another file: what a table was played by stays as it was.
    appendFileSync(store.drawnFile("b"), text(0, 100));
    expect(store.runsForAll(["a", "b"])).toBe(250);
    expect(store.write("a", "made-up", 250)).not.toBe(file);
    expect(held(file).runs).toBe(150);
  });
});
