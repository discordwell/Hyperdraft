// A stopped discovery starts again where it was: results on disk are read, not played again.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { DiskCache, Lab, Pool, add, startOf } from "../src/index.ts";
import type { Gauntlet, Pilot } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const { game, answers } = plantGame(1);
const REF = { module: "@yard/content-plant", export: "plant1" };
const PILOT: Pilot = { bot: { bot: "greedy" }, rules: [] };
const G: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 1000, death: 20 };
const start = startOf(game, "regular").build;
const dir = testDir("discover-cache-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("the disk cache", () => {
  // Promise: a kept result is the one a play now makes, and is asked for by all it rests on (2026-12-06).
  it("plays a fight once, across pools and across budgets", async () => {
    const first = new Pool(0, new DiskCache(dir), "content-a");
    const a = await new Lab(first, REF, G, PILOT).outs(start);
    expect(first.fights).toBe(4);
    expect(first.cached).toBe(0);

    // A new pool on the same folder: every fight is read.
    const second = new Pool(0, new DiskCache(dir), "content-a");
    const b = await new Lab(second, REF, G, PILOT).outs(start);
    expect(second.fights).toBe(0);
    expect(second.cached).toBe(4);
    expect(b).toEqual(a);
    // What was read is charged at what it cost when it was played.
    expect(second.threadSeconds()).toBe(0);
    expect(second.cachedSeconds).toBeGreaterThan(0);
    expect(second.cachedSeconds).toBeCloseTo(first.threadSeconds(), 1);

    // More shuffles of the same fights: only the new ones are played.
    const third = new Pool(0, new DiskCache(dir), "content-a");
    const c = await new Lab(third, REF, { ...G, shuffles: 3 }, PILOT).outs(start);
    expect(third.fights).toBe(2);
    expect(third.cached).toBe(4);
    expect([c[0], c[1], c[3], c[4]]).toEqual(a);

    // Another build, or another game's content, shares nothing.
    const fourth = new Pool(0, new DiskCache(dir), "content-a");
    await new Lab(fourth, REF, G, PILOT).outs(add(start, answers.spend, 1));
    expect(fourth.cached).toBe(0);
    const fifth = new Pool(0, new DiskCache(dir), "content-b");
    await new Lab(fifth, REF, G, PILOT).outs(start);
    expect(fifth.cached).toBe(0);
  });

  // Promise: a record cut short by a stop still opens (2026-12-06).
  it("reads past a line cut short by a stopped run", () => {
    const file = join(dir, "cache.jsonl");
    const lines = readFileSync(file, "utf8").split("\n").filter((l) => l !== "").length;
    writeFileSync(file, `${readFileSync(file, "utf8")}{"k":"half","v":{"won":tr`);
    expect(new DiskCache(dir).loaded).toBe(lines);
  });

  it("without a cache every fight is played", async () => {
    const pool = new Pool(0);
    await new Lab(pool, REF, G, PILOT).outs(start);
    expect(pool.fights).toBe(4);
    expect(pool.cached).toBe(0);
  });
});
