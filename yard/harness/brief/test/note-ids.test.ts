// One counter for every game's late notes and the ledger (brief/late-notes.ts; found 2026-12-10): `yard note` numbered a
// note within its game, so the second game's LN35 and the third game's LN35 were two notes, and a test fixture that
// copied the live ledger met a real id and refused a stage's end. A new note is one past every game's notes and the
// ledger; the ids numbered within a game before keep their meaning; `yard ledger check` fails a clash past them.

import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { main as ledger } from "../../cmd/ledger.ts";
import { main as note } from "../../cmd/note.ts";
import { initRun } from "../../run/state.ts";
import { PER_GAME_UNTIL, appendLateNote, keptClashes, nextId, noteIdClashes } from "../late-notes.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-note-ids-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const AT = "2026-12-11T01:00:00.000Z";
const HARNESS = join(import.meta.dirname, "..", "..");

function game(runs: string, id: string, ids: readonly string[]): string {
  const dir = join(runs, id);
  initRun(dir, { game: id, theme: "a test", stops: [], created: AT });
  for (const n of ids) appendLateNote(dir, id, { id: n, at: AT, by: "maintainer", rule: `The note ${n} of ${id}, for a stage.`, quote: null, mark: null, binding: null, placed: "T3" }, null);
  return dir;
}

async function quiet(fn: () => Promise<number>): Promise<{ readonly code: number; readonly out: string }> {
  const out: string[] = [];
  const { log, error } = console;
  console.log = (...a: unknown[]) => void out.push(a.join(" "));
  console.error = console.log;
  try {
    return { code: await fn(), out: out.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

describe("one counter for every game's late notes", () => {
  it("numbers a new note past every game's notes in the runs folder and the ledger", () => {
    const runs = join(scratch, "a", "runs");
    const north = game(runs, "north", ["LN6", "LN40"]);
    game(runs, "south", ["LN1", "LN109"]);
    expect(nextId(north, null)).toBe("LN110");
    const ledgerFile = join(scratch, "a", "rows.json");
    writeFileSync(ledgerFile, JSON.stringify([{ id: "LN120" }, { id: "LN121-part" }, { id: "L200" }]));
    expect(nextId(north, ledgerFile)).toBe("LN122");
  });

  // Regression (2026-12-10): a test fixture copied the live ledger and wrote a note in a game of its own; the note was
  // numbered within that game, took an id a real row held, and its binding refused a stage's end. Counted against the
  // ledger it names, it takes an id past every row.
  it("a fixture's note beside a copy of the live ledger takes an id no row holds", async () => {
    const root = join(scratch, "b");
    const runs = join(root, "runs");
    game(runs, "fixture", []);
    const copy = join(root, "rows.json");
    cpSync(join(HARNESS, "ledger", "rows.json"), copy);
    const r = await quiet(() => note(["--game", "fixture", "--runs", runs, "--ledger", copy, "--by", "maintainer", "--now", AT, "--placed", "T3", "A note of the fixture's, for its mechanic stage."]));
    expect(r.code).toBe(0);
    const id = /^(LN\d+) appended/.exec(r.out)?.[1];
    expect(Number(id?.slice(2))).toBeGreaterThan(PER_GAME_UNTIL);
    const rows = JSON.parse((await import("node:fs")).readFileSync(copy, "utf8")) as { id: string }[];
    expect(rows.some((x) => x.id === id)).toBe(false);
  });

  it("finds a clash past the ids numbered within each game, and none among them", () => {
    const runs = join(scratch, "c", "runs");
    game(runs, "north", ["LN20", "LN112", "LN115"]);
    game(runs, "south", ["LN20", "LN115"]);
    const rows = [
      { id: "LN20", scope: "every-game", rule: "x.", quote: "" },
      { id: "LN112", scope: "game:south", rule: "x.", quote: "" },
      { id: "LN113-part", scope: "game:north", rule: "x.", quote: "" },
    ];
    expect(noteIdClashes(runs, rows)).toEqual([
      "LN112 is a ledger row of south, and LN112 is a late note of north: an id names one note",
      "LN115 is a late note of north and south: one counter numbers every game's notes, so two notes never share an id",
    ]);
  });

  // 2026-12-21: LN749 was written by two machines for two games and is cited on both sides, so it stands as it is.
  it("passes a clash that is kept for exactly its two games, and no other", () => {
    const runs = join(scratch, "k", "runs");
    game(runs, "north", ["LN140", "LN141"]);
    game(runs, "south", ["LN140", "LN141"]);
    game(runs, "west", ["LN141"]);
    const file = join(scratch, "k", "clashes-kept.json");
    writeFileSync(file, JSON.stringify({ _: "a test's", LN140: ["south", "north"], LN141: ["north", "south"] }));
    expect(noteIdClashes(runs, [], keptClashes(file))).toEqual(["LN141 is a late note of north and south and west: one counter numbers every game's notes, so two notes never share an id"]);
    expect(noteIdClashes(runs, [])).toHaveLength(2);
    expect(keptClashes(join(scratch, "k", "none.json")).size).toBe(0);
  });

  it("fails the ledger check on a clash past them, and passes the live runs", async () => {
    const runs = join(scratch, "d", "runs");
    game(runs, "north", ["LN130"]);
    game(runs, "south", ["LN130"]);
    const bad = await quiet(() => ledger(["check", "--runs", runs]));
    expect(bad.code).toBe(1);
    expect(bad.out).toContain("note ids: LN130 is a late note of north and south");
    const live = await quiet(() => ledger(["check"]));
    expect(live.out).toMatch(/late-note ids: one counter for every game's notes and the ledger past LN109 .*; 0 clashes past it/);
    expect(live.code).toBe(0);
  }, 120_000);
});

// Harness unit HR's "not built": `yard note` once defaulted to the owner, so a maintainer's steps were written as the
// owner's words, and nothing could say otherwise. Marked the maintainer's, a note keeps its words, time and place.
describe("a late note written as the owner's that is the maintainer's", () => {
  it("is marked the maintainer's, once, its words kept; a note with the owner's words in its quote is refused", async () => {
    const runs = join(scratch, "e", "runs");
    const dir = join(runs, "north");
    initRun(dir, { game: "north", theme: "a test", stops: [], created: AT });
    appendLateNote(dir, "north", { id: "LN33", at: AT, by: "owner", rule: "The map stage writes the hard rooms as a count.", quote: null, mark: null, binding: null, placed: "A1" }, null);
    appendLateNote(dir, "north", { id: "LN34", at: AT, by: "owner", rule: "The map shows every stop ahead.", quote: "you can see roughly what's ahead", mark: "instruction", binding: "kept", placed: "A1" }, null);
    const why = "HP's step for the map stage, filed by the maintainer when yard note defaulted to the owner.";
    const r = await quiet(() => note(["--game", "north", "--runs", runs, "--now", AT, "--maintainers", "LN33", "--why", why]));
    expect([r.code, r.out]).toEqual([0, "LN33 is the maintainer's now: its words, time and place are as written"]);
    const [a] = (await import("../late-notes.ts")).readLateNotes(dir);
    expect(a).toMatchObject({ id: "LN33", by: "maintainer", rule: "The map stage writes the hard rooms as a count.", placed: "A1", at: AT });
    expect((await quiet(() => note(["--game", "north", "--runs", runs, "--now", AT, "--maintainers", "LN33", "--why", why]))).out).toBe("LN33 is the maintainer's already; nothing was written");
    const own = await quiet(() => note(["--game", "north", "--runs", runs, "--now", AT, "--maintainers", "LN34", "--why", why]));
    expect(own.code).toBe(2);
    expect(own.out).toMatch(/LN34 carries the owner's words in its quote/);
    const journal = (await import("../../run/journal.ts")).readJournal(dir).filter((x) => x.key === "note-by|LN33|maintainer");
    expect(journal).toHaveLength(1);
  });
});
