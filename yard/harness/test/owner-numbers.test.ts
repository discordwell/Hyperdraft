// content.owner-numbers (P8, harness unit HN-B): a game's own owner number is named by a dated comment where it is built
// and in a test. It fails its plant (the number built and tested with no such comment), passes the same game marked as
// the first game marks its drink cap, reads only the numbers no other check holds, and reads the first game's sources
// through its manifest's gameplay lane.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import ownerNumbers, { commentBlocks, names, ownerNumbers as rowsRead, sourceDirs } from "../checks/content/owner-numbers.check.ts";
import unmarked, { ownerNumberRoot, PLANTED_ROW } from "../plants/content/owner-number-unmarked.plant.ts";
import { YARD } from "./toy.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
const ctxOf = (gameId: string, at = root): Ctx => ({ gameId, plan: { source: "a test", counts: {} }, root: at, stamp: STAMP, workers: 0, plant: null });
const NO_GAME = {} as Game;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "yard-hnb-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("content.owner-numbers", () => {
  it("fails its plant: the owner's number built and tested with no dated comment naming it", async () => {
    const made = await unmarked.make(NO_GAME, ctxOf("stub"));
    const v = await ownerNumbers.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["content.owner-number-unmarked", "content.owner-number-untested"]);
    expect(v.faults![0]!.message).toMatch(/P8-plant \(At ten drinks the hero refuses another\.\) is built with no dated comment/);
  });

  it("passes the same game with the dated comment that quotes the owner, in its code and its test", async () => {
    const v = await ownerNumbers.run(NO_GAME, ctxOf("stub", ownerNumberRoot(root, "stub", "marked", true)));
    expect(v.faults).toEqual([]);
    expect([v.state, v.examined]).toEqual(["pass", 1]);
  });

  it("names a row by its id or by eight of the owner's words in a row, always with a date", () => {
    const row = { id: "L72-ten", quote: PLANTED_ROW.quote };
    expect(names("2026-12-04 (L72-ten): the cap", row)).toBe(true);
    expect(names("(L72-ten): the cap", row)).toBe(false);
    expect(names("2026-12-04 (L72-tenth): the cap", row)).toBe(false);
    expect(names("2026-12-04, the owner: refuse to drink any more once you've hit ten", row)).toBe(true);
    expect(names("2026-12-04, the owner: refuse to drink any more", row)).toBe(false);
    expect(commentBlocks('const a = "https://x"; // one\n// two\nconst b = 1;\n/**\n * three\n */').map((b) => b.trim().replace(/\s+/g, " "))).toEqual(["one two", "three"]);
  });

  it("reads the game's own kept owner numbers, and none another check holds", () => {
    const row = (id: string, over: Partial<LedgerRow>): LedgerRow => ({ id, date: "2026-12-04", quote: "q", rule: "r", mark: "owner-number", binding: "kept", scope: "game:g", holder: { kind: "pending", unit: "D1", then: "check:gate:content.owner-numbers" }, proposed: [], ...over });
    const rows = [row("a", {}), row("band", { holder: { kind: "pending", unit: "Z2", then: "check:advisory:balance.newcomer-on-regular" } }), row("loose", { binding: "loose", mark: "example" }), row("other", { scope: "game:h" }), row("every", { scope: "every-game" }), row("held", { holder: { kind: "check", id: "content.owner-numbers" } })];
    expect(rowsRead(rows, "g", "content.owner-numbers").map((r) => r.id)).toEqual(["a", "held"]);
  });

  it("reads the first game's code through its manifest's gameplay lane", () => {
    expect(sourceDirs(YARD, "four-dollars")).toEqual(["games/four-dollars", "packages/content-noir"]);
  });
});
