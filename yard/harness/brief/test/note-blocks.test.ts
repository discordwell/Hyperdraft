// A block of note numbers for each trunk (ledger/blocks.ts; found 2026-12-19): three trunks worked at once, each with
// the one counter of note-ids.test.ts, and two that read the same owner's message numbered their rows alike, so a merge
// of one trunk into another held two notes under one id. A trunk the blocks file names numbers from its own start, and
// a trunk that has merged another's notes goes on from its own highest number.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { applyIntake, ledgerRows } from "../../intake/apply.ts";
import { blockFor, blockOf, blocksBeside, nextIn, notesNameAt, readBlocks, trunkAt, WHOLE } from "../../ledger/blocks.ts";
import { initRun } from "../../run/state.ts";
import { appendLateNote, nextId } from "../late-notes.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-note-blocks-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const AT = "2026-12-19T01:00:00.000Z";
const STARTS = new Map([
  ["second-trunk", 2001],
  ["third-trunk", 4001],
]);

function game(runs: string, id: string, ids: readonly string[]): string {
  const dir = join(runs, id);
  initRun(dir, { game: id, theme: "a test", stops: [], created: AT });
  for (const n of ids) appendLateNote(dir, id, { id: n, at: AT, by: "maintainer", rule: `The note ${n} of ${id}, for a stage.`, quote: null, mark: null, binding: null, placed: "T3" }, null);
  return dir;
}

/** A repository on `branch` with a ledger of `ids` and the blocks file beside it; the ledger's path. */
function repo(name: string, branch: string, ids: readonly string[]): string {
  const root = join(scratch, name);
  const folder = join(root, "harness", "ledger");
  mkdirSync(folder, { recursive: true });
  const git = (...args: string[]) => expect(spawnSync("git", ["-C", root, ...args], { encoding: "utf8" }).status).toBe(0);
  git("init", "-q", "-b", branch);
  const ledger = join(folder, "rows.json");
  writeFileSync(ledger, JSON.stringify(ids.map((id) => ({ id }))));
  writeFileSync(blocksBeside(ledger), JSON.stringify({ _: "a test's", ...Object.fromEntries(STARTS) }));
  return ledger;
}

describe("a block of note numbers for each trunk", () => {
  it("a named trunk has its start to the next start, and any other has 1 to the lowest start", () => {
    expect(blockOf("second-trunk", STARTS)).toEqual({ floor: 2000, ceil: 4001 });
    expect(blockOf("third-trunk", STARTS)).toEqual({ floor: 4000, ceil: Number.POSITIVE_INFINITY });
    expect(blockOf("first-trunk", STARTS)).toEqual({ floor: 0, ceil: 2001 });
    expect(blockOf(null, STARTS)).toEqual({ floor: 0, ceil: 2001 });
    expect(blockOf("first-trunk", new Map())).toEqual(WHOLE);
  });

  it("counts inside the block alone, and says when a block is full", () => {
    expect(nextIn({ floor: 2000, ceil: 4001 }, [455, 4003])).toBe(2001);
    expect(nextIn({ floor: 2000, ceil: 4001 }, [455, 2007, 4003])).toBe(2008);
    expect(nextIn({ floor: 0, ceil: 2001 }, [455, 2007, 4003])).toBe(456);
    expect(() => nextIn({ floor: 0, ceil: 2001 }, [2000])).toThrow(/is full/);
  });

  // The regression: two trunks at LN455 each took LN456 for a different row.
  it("two trunks that hold the same notes number their next note apart, before and after one merges the other", () => {
    const first = repo("first", "first-trunk", ["LN455"]);
    const second = repo("second", "second-trunk", ["LN455"]);
    expect(trunkAt(join(scratch, "first"))).toBe("first-trunk");
    const a = game(join(scratch, "first", "runs"), "north", ["LN454"]);
    const b = game(join(scratch, "second", "runs"), "south", ["LN454"]);
    expect(nextId(a, first)).toBe("LN456");
    expect(nextId(b, second)).toBe("LN2001");
    // Each merges the other's rows: neither counter moves into the other's block.
    writeFileSync(first, JSON.stringify([{ id: "LN455" }, { id: "LN456" }, { id: "LN2001" }, { id: "LN2002-part" }]));
    writeFileSync(second, JSON.stringify([{ id: "LN455" }, { id: "LN456" }, { id: "LN457" }, { id: "LN2001" }]));
    expect(nextId(a, first)).toBe("LN457");
    expect(nextId(b, second)).toBe("LN2002");
  });

  it("a lane answers as the trunk its machine's lanes are cut from", () => {
    const ledger = repo("laned", "second-trunk-gameplay", ["LN2003"]);
    const root = join(scratch, "laned");
    mkdirSync(join(root, ".git", "yard"), { recursive: true });
    writeFileSync(join(root, ".git", "yard", "lanes.json"), JSON.stringify({ trunk: "second-trunk" }));
    expect(trunkAt(root)).toBe("second-trunk");
    expect(blockFor(ledger)).toEqual({ floor: 2000, ceil: 4001 });
  });

  it("a ledger with no blocks file beside it, or none at all, counts as before", () => {
    const ledger = join(scratch, "plain", "rows.json");
    mkdirSync(join(scratch, "plain"), { recursive: true });
    writeFileSync(ledger, JSON.stringify([{ id: "LN120" }]));
    expect(blockFor(ledger)).toEqual(WHOLE);
    expect(blockFor(null)).toEqual(WHOLE);
    expect(nextId(game(join(scratch, "plain", "runs"), "north", ["LN6"]), ledger)).toBe("LN121");
  });

  it("intake's rows take the trunk's block", () => {
    const ledger = repo("intake", "second-trunk", []);
    writeFileSync(ledger, "[]\n");
    const dir = game(join(scratch, "intake", "runs"), "north", ["LN455"]);
    const row = { date: "2026-12-19", quote: "make it blue", rule: "The sea is blue.", mark: "direction" as const, binding: "kept" as const, scope: "every-game" as const, holder: { kind: "none" as const, proxy: "a judge, no check: the stage's panel" }, proposed: [] };
    const remark = { quote: row.quote, rule: row.rule, mark: row.mark, why: "a test", name: "blue", gate: null, alone: null, instances: [], stages: [], conflicts: [] };
    const out = applyIntake({ judge: "test", restate: ["blue"], bound: [{ remark, row, fixes: ["The palette is checked."], carry: null, held: "a judge, no check", flags: [] }], conflicts: [] }, { game: "north", at: AT, text: "make it blue" }, { dir, ledger, carry: join(scratch, "intake", "carry.json") });
    expect(out.rows.map((r) => r.id)).toEqual(["LN2001"]);
    expect(out.fixes).toEqual(["LN2002"]);
    expect(ledgerRows(ledger).map((r) => r.id)).toEqual(["LN2001"]);
  });

  it("the blocks file of the live ledger reads, and no two trunks share a start", () => {
    const starts = readBlocks(join(import.meta.dirname, "..", "..", "ledger", "blocks.json"));
    expect(starts.size).toBeGreaterThan(0);
    expect(new Set(starts.values()).size).toBe(starts.size);
  });
});

// The regression (2026-12-21): two machines worked on one trunk, each with that trunk's one block, and between two
// pushes each gave a note LN749, for different games. A machine that names itself in its lanes file numbers in a
// block of its own, and the other machine on the same trunk keeps the trunk's.
describe("a second machine on one trunk", () => {
  function machine(name: string, notes: string | null): string {
    const ledger = repo(name, "first-trunk", ["LN748"]);
    const root = join(scratch, name);
    const shared = join(root, ".git", "yard");
    mkdirSync(shared, { recursive: true });
    writeFileSync(join(shared, "lanes.json"), JSON.stringify({ trunk: "first-trunk", remote: "origin", folder: join(root, "lanes"), ...(notes === null ? {} : { notes }) }));
    return ledger;
  }

  it("numbers under its own name when its lanes file gives one, and under its trunk's when it gives none", () => {
    const first = machine("m-first", null);
    const second = machine("m-second", "second-trunk");
    expect(trunkAt(join(scratch, "m-second"))).toBe("first-trunk");
    expect(notesNameAt(join(scratch, "m-first"))).toBe("first-trunk");
    expect(notesNameAt(join(scratch, "m-second"))).toBe("second-trunk");
    expect(blockFor(first)).toEqual({ floor: 0, ceil: 2001 });
    expect(blockFor(second)).toEqual({ floor: 2000, ceil: 4001 });
  });

  it("gives the two machines different ids for notes written from the same ledger", () => {
    const first = machine("m-a", null);
    const second = machine("m-b", "second-trunk");
    const runsA = join(scratch, "m-a", "runs");
    const runsB = join(scratch, "m-b", "runs");
    const a = nextId(game(runsA, "north", ["LN748"]), first);
    const b = nextId(game(runsB, "south", ["LN748"]), second);
    expect(a).toBe("LN749");
    expect(b).toBe("LN2001");
  });
});
