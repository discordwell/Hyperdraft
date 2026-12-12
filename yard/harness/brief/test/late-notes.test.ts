// The late-notes file and `yard note` (DESIGN 1.4): append, place, list; where each row stands from the journal and
// the results alone; and what a result leaves unlisted.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { main as note } from "../../cmd/note.ts";
import { appendJournal, type JournalRow, readJournal } from "../../run/journal.ts";
import { initRun, readState, Tx, writeState } from "../../run/state.ts";
import { lateNotesStep, noteStates, notesStatusLine, readLateNotes, redLines } from "../late-notes.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-n3-notes-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
// Each game a runs folder of its own: one counter numbers every game's notes in a folder (late-notes.ts `nextId`), and
// these tests read one game's numbering.
const runsOf = (game: string): string => join(scratch, game, "runs");

function fresh(game: string): string {
  const dir = join(runsOf(game), game);
  initRun(dir, { game, theme: "a test", stops: [], created: "2026-12-07T00:00:00.000Z" });
  return dir;
}

/** Quiet `yard note`: its exit code and what it printed. */
async function yardNote(...argv: string[]): Promise<{ code: number; out: string }> {
  const out: string[] = [];
  const { log, error } = console;
  console.log = (...a: unknown[]) => void out.push(a.join(" "));
  console.error = console.log;
  try {
    return { code: await note(argv), out: out.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

describe("yard note", () => {
  it("appends rows with the next free id, each with who, when, its rule and its mark; the file reads back the same", async () => {
    const dir = fresh("notes-a");
    const a = await yardNote("--game", "notes-a", "--runs", runsOf("notes-a"), "--by", "owner", "--now", "2026-12-07T01:00:00Z", "--quote", "Every new monster needs a new skin.", "--mark", "instruction", "--binding", "kept", "Every enemy has a picture of its own.");
    expect(a.code).toBe(0);
    expect(a.out).toMatch(/^LN1 appended to/);
    const b = await yardNote("--game", "notes-a", "--runs", runsOf("notes-a"), "--now", "2026-12-07T02:00:00Z", "--by", "maintainer", "--placed", "G3", "The art lane redraws the sandhog.");
    expect(b.out).toMatch(/^LN2 appended/);
    expect(readLateNotes(dir)).toEqual([
      { id: "LN1", at: "2026-12-07T01:00:00.000Z", by: "owner", rule: "Every enemy has a picture of its own.", quote: "Every new monster needs a new skin.", mark: "instruction", binding: "kept", placed: null },
      { id: "LN2", at: "2026-12-07T02:00:00.000Z", by: "maintainer", rule: "The art lane redraws the sandhog.", quote: null, mark: null, binding: null, placed: "G3" },
    ]);
    const md = readFileSync(join(dir, "late-notes.md"), "utf8");
    expect(md).toContain("before you start, at each append to your notes file, and before you finish");
    expect(readJournal(dir).filter((r) => r.event === "note").map((r) => r.key)).toEqual(["note|LN1", "note|LN2"]);
  });

  it("places a row, once; refuses a mark that is not one, a row with no rule, and a game with no run", async () => {
    const dir = fresh("notes-b");
    await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--by", "owner", "--now", "2026-12-07T01:00:00Z", "Tune the elites on Hard first.");
    expect((await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--place", "LN1=A6")).out).toBe("LN1 placed at A6");
    await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--place", "LN1=A6");
    expect(readLateNotes(dir)[0]!.placed).toBe("A6");
    expect(readJournal(dir).filter((r) => r.key.startsWith("note-placed|"))).toHaveLength(1);
    expect((await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--by", "owner", "--mark", "hunch", "A rule with a bad mark.")).code).toBe(2);
    expect((await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--by", "owner", "short")).code).toBe(2);
    expect((await yardNote("--game", "no-such-game", "--runs", runsOf("no-such-game"), "--by", "owner", "A rule for a game with no run.")).code).toBe(2);
    expect((await yardNote("--game", "notes-b", "--runs", runsOf("notes-b"), "--place", "LN9=A6")).code).toBe(2);
  });
});

// Regression (the third game's slice, 2026-12-11): LN42, placed at T5 while its round 4 ran, said the round "does one
// thing", and the round's fixer left about twenty findings "Not taken (LN42)". A note adds work and never narrows a round.
describe("a note placed at a round under way that reads as narrowing it", () => {
  it("is written, with a warning that names the round and what read as narrowing", async () => {
    const dir = fresh("notes-narrow");
    const s = readState(dir);
    s.stages["T5"]!.status = "running";
    s.stages["T5"]!.round = 4;
    writeState(dir, s);
    const at = (rule: string, placed = "T5") => yardNote("--game", "notes-narrow", "--runs", runsOf("notes-narrow"), "--by", "maintainer", "--now", "2026-12-11T10:00:00Z", "--placed", placed, rule);
    const narrow = await at("Round 4 does one thing in the game and files one ask: it reads the route decks against the strongest plain decks.");
    expect(narrow.code).toBe(0);
    expect(narrow.out).toContain('yard note: warning: LN1 is placed at T5 round 4, which is under way, and reads as narrowing it ("does one thing"). A note adds work to a round and never narrows it');
    expect(readLateNotes(dir).map((r) => r.id)).toEqual(["LN1"]);
    // A note that adds work, or one placed at a stage not under way, is written with no warning.
    expect((await at("The fixer also reads the pot deck beside the plain decks of its size.")).out).not.toContain("warning");
    expect((await at("Round 4 does one thing.", "T7")).out).not.toContain("warning");
  });
});

describe("where a row stands", () => {
  const at = (h: number) => new Date(Date.parse("2026-12-07T00:00:00Z") + h * 3_600_000).toISOString();
  const started = (stage: string, h: number, work = "build"): JournalRow => ({ at: at(h), key: `started|${stage}|r1|p0|wf`, event: "started", stage, round: 1, part: 0, work, run: "wf" });
  function returned(dir: string, stage: string, h: number, notes: unknown[]): JournalRow {
    const file = `results/${stage}/r1/p0.json`;
    mkdirSync(join(dir, "results", stage, "r1"), { recursive: true });
    writeFileSync(join(dir, file), JSON.stringify({ late_notes: notes }));
    return { at: at(h), key: `result|${stage}|r1|p0`, event: "result", stage, round: 1, part: 0, work: "build", result: file };
  }
  const states = (dir: string) => Object.fromEntries(noteStates(dir, readJournal(dir)).map((n) => [n.row.id, n.state]));

  it("open while a stage that was running when it came is still out; taken once a result takes it", async () => {
    const dir = fresh("states-a");
    appendJournal(dir, [started("T1", 1), started("T6", 1)]);
    await yardNote("--game", "states-a", "--runs", runsOf("states-a"), "--by", "owner", "--now", at(2), "A row the research takes.");
    appendJournal(dir, [returned(dir, "T6", 3, [{ id: "LN1", status: "not mine", by: ["looker: not mine"] }])]);
    expect(states(dir)).toEqual({ LN1: "open" });
    appendJournal(dir, [returned(dir, "T1", 4, [{ id: "LN1", status: "taken", by: ["unit: taken"] }])]);
    expect(states(dir)).toEqual({ LN1: "taken" });
  });

  it("red after one cycle: every stage running when it came is back, and none took it; a placement clears it", async () => {
    const dir = fresh("states-b");
    appendJournal(dir, [started("T1", 1), started("T6", 1)]);
    await yardNote("--game", "states-b", "--runs", runsOf("states-b"), "--by", "owner", "--now", at(2), "A row nobody owns.");
    // T1 comes back without it: written after its last read, so it is owed by the next round (N6), not red yet.
    appendJournal(dir, [returned(dir, "T6", 3, [{ id: "LN1", status: "not mine" }]), returned(dir, "T1", 4, [])]);
    expect(states(dir)).toEqual({ LN1: "open" });
    expect(noteStates(dir, readJournal(dir))[0]!.owed).toBe(true);
    appendJournal(dir, [started("T2", 5), returned(dir, "T2", 6, [])]);
    expect(states(dir)).toEqual({ LN1: "red" });
    expect(redLines(dir, readJournal(dir), "states-b")[0]).toMatch(/^red: late note LN1 \("A row nobody owns\."\) was taken by no stage in one cycle \(not mine: T6 r1 p0\)/);
    expect(notesStatusLine(dir, readJournal(dir))).toBe("Late notes: 1 rows; 0 taken, 0 placed, 0 open, 1 red (LN1: back to intake).");
    await yardNote("--game", "states-b", "--runs", runsOf("states-b"), "--place", "LN1=T3");
    expect(states(dir)).toEqual({ LN1: "placed" });
  });

  it("with nothing running when it came, the first stages launched after it make its cycle; a job reads no notes", async () => {
    const dir = fresh("states-c");
    await yardNote("--game", "states-c", "--runs", runsOf("states-c"), "--by", "owner", "--now", at(1), "A row before any launch.");
    appendJournal(dir, [started("T5", 2, "job")]);
    expect(states(dir)).toEqual({ LN1: "open" });
    appendJournal(dir, [started("T1", 3), started("T6", 3), started("T2", 5)]);
    appendJournal(dir, [returned(dir, "T1", 4, [{ id: "LN1", status: "not mine" }])]);
    expect(states(dir)).toEqual({ LN1: "open" });
    appendJournal(dir, [returned(dir, "T6", 6, [{ id: "LN1", status: "not mine" }])]);
    expect(states(dir)).toEqual({ LN1: "red" });
  });

  it("advance's step journals a row taken, and a row red, once each", async () => {
    const dir = fresh("states-d");
    appendJournal(dir, [started("T1", 1)]);
    await yardNote("--game", "states-d", "--runs", runsOf("states-d"), "--by", "owner", "--now", at(2), "A row the research takes.");
    await yardNote("--game", "states-d", "--runs", runsOf("states-d"), "--by", "owner", "--now", at(2), "A row nobody owns.");
    appendJournal(dir, [returned(dir, "T1", 3, [{ id: "LN1", status: "taken" }, { id: "LN2", status: "not mine" }])]);
    for (let i = 0; i < 2; i++) {
      const t = new Tx(at(4));
      lateNotesStep(dir, readJournal(dir), t);
      appendJournal(dir, t.rows);
    }
    expect(readJournal(dir).filter((r) => r.key.startsWith("note-")).map((r) => r.key)).toEqual(["note-taken|LN1", "note-red|LN2"]);
  });
});
