// A lab cache names no checkout (harness unit HX-b; builder A's proof of sameness, 2026-12-14): one fixture
// chunk made on the second machine and here held the same results under different keys, because a job's input names
// its game by the pack's absolute file URL. Two checkouts of one commit now make the same keys, and a cache brought
// back from the other is merged by key, a result that differs listed and never written.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { DiskCache, mergeCache, portable, sameCache } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-cache-portable-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const YARD = fileURLToPath(new URL("../../..", import.meta.url));

describe("a key", () => {
  // Bug 2026-12-14: two checkouts of one commit kept the same result under two keys.
  it("is the same in two checkouts of one commit", () => {
    const here = { game: { module: pathToFileURL(join(YARD, "games/stub/pack.ts")).href, export: "stub" }, table: join(YARD, "games/stub/players/run-policy.json"), seeds: [1] };
    const there = { game: { module: "file:///opt/yard-build/wt/hx-b/yard/games/stub/pack.ts", export: "stub" }, table: "/opt/yard-build/wt/hx-b/yard/games/stub/players/run-policy.json", seeds: [1] };
    const box = (s: string) => portable(s, "/opt/yard-build/wt/hx-b/yard/", "file:///opt/yard-build/wt/hx-b/yard/");
    expect(portable(here.game.module)).toBe("yard:games/stub/pack.ts");
    expect(box(there.game.module)).toBe("yard:games/stub/pack.ts");
    expect(portable(here.table)).toBe(box(there.table));
    // A path outside yard/ stays as it is, so a game read from elsewhere keeps a key of its own.
    expect(portable("/elsewhere/games/stub/pack.ts")).toBe("/elsewhere/games/stub/pack.ts");
    expect(DiskCache.key(["salt", "census", here])).toBe(DiskCache.key(["salt", "census", { ...here, game: { ...here.game, module: "yard:games/stub/pack.ts" }, table: "yard:games/stub/players/run-policy.json" }]));
  });
});

describe("a cache brought back", () => {
  // Promise: a kept result is never overwritten by another (2026-12-14, a cache brought back from a second machine).
  it("is merged by key, twice adding nothing, a different result listed and not written", () => {
    const here = join(dir, "here");
    const there = join(dir, "there");
    const a = new DiskCache(here);
    a.put("k1", { won: 1 }, 10);
    const b = new DiskCache(there);
    b.put("k1", { won: 1 }, 40);
    b.put("k2", { won: 0 }, 40);
    b.put("k3", { won: 2 }, 40);
    const rows = `${readFileSync(join(there, "cache.jsonl"), "utf8")}{"k":"half","v":{"won":`;
    expect(mergeCache(here, rows)).toEqual({ added: 2, same: 1, differ: [] });
    expect(mergeCache(here, rows)).toEqual({ added: 0, same: 3, differ: [] });
    expect(new DiskCache(here).get("k3")).toEqual({ won: 2 });
    writeFileSync(join(dir, "other.jsonl"), `${JSON.stringify({ k: "k2", v: { won: 1 }, ms: 5 })}\n`);
    expect(mergeCache(here, readFileSync(join(dir, "other.jsonl"), "utf8"))).toEqual({ added: 0, same: 0, differ: ["k2"] });
    expect(new DiskCache(here).get("k2")).toEqual({ won: 0 });
    expect(sameCache(here, there)).toEqual({ both: 3, differ: [], onlyA: 0, onlyB: 0 });
  });
});
