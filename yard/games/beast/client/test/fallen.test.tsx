// The fallen on a room's floor (LN203 to LN208; T7 round 10, the fallen unit, 2026-12-15): the game's data says which
// rooms hold whom (../art/fallen.ts), the same every time, most in the run's first rooms; no rule reads it; the page lays
// each body on the floor behind the fighters and draws a hover over it that says who they were and their viewer status,
// and no word of it says it does nothing. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fallen.test.tsx

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fallenIn } from "../../art/fallen.ts";

const YARD = join(import.meta.dirname, "../../../..");

/** The plan's rows a run fights on (the bible's: 1 the cold open, 12 the stair), and a run's fallen by row over many seeds. */
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12] as const;
const SEEDS = Array.from({ length: 3000 }, (_, i) => 1_000_000 + i * 7919);

describe("which rooms hold whom (art/fallen.ts)", () => {
  it("gives the same people for the same run, act, row and room, and other people in other runs", () => {
    for (const seed of SEEDS.slice(0, 200)) for (const row of ROWS) expect(fallenIn(seed, 1, row, "beast_x")).toEqual(fallenIn(seed, 1, row, "beast_x"));
    const firstRooms = SEEDS.slice(0, 200).map((s) => JSON.stringify(fallenIn(s, 1, 1, "beast_open")));
    expect(new Set(firstRooms).size).toBeGreaterThan(100);
  });

  it("puts most of them in the run's first rooms, and now and then one later (LN203)", () => {
    const perRow = (row: number) => SEEDS.reduce((a, s) => a + fallenIn(s, 1, row, `beast_room_${row}`).length, 0) / SEEDS.length;
    const first = [1, 2, 3].map(perRow);
    const later = ROWS.filter((r) => r > 3).map(perRow);
    expect(Math.min(...first)).toBeGreaterThan(3 * Math.max(...later));
    // Now and then later: about one room in eight past the third.
    for (const n of later) expect(n).toBeGreaterThan(0.05);
    const share = first.reduce((a, b) => a + b, 0) / (first.reduce((a, b) => a + b, 0) + later.reduce((a, b) => a + b, 0));
    expect(share).toBeGreaterThan(0.65);
    expect(share).toBeLessThan(0.9);
    // A later act's first rooms are later rooms of the run.
    const actTwo = SEEDS.reduce((a, s) => a + fallenIn(s, 2, 1, "beast_room_1").length, 0) / SEEDS.length;
    expect(actTwo).toBeLessThan(first[0]! / 3);
  });

  it("is read by no rule: no file of the game's rules or the chassis imports it (LN206, LN208)", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        if (f === "node_modules") return [];
        return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
      });
    const rules = [...["content", "mechanics", "bible", "players", "variants"].map((d) => join(YARD, "games/beast", d)), join(YARD, "packages/core/src"), join(YARD, "packages/sim/src")];
    const readers = rules.flatMap(files).filter((f) => /art\/fallen(\.ts)?["']/.test(readFileSync(f, "utf8")));
    expect(readers).toEqual([]);
  });
});

