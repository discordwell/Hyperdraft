// Where what a landing and its reading found goes (run/found.ts; BRIEF 5.89): each finding to the stage that can mend it,
// one late note a stage, worst first, told once, and closed by a later reading that passes it or by its note being taken.

import { rmSync } from "node:fs";
import { testDir } from "../../packages/tmp/src/test.ts";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../brief/late-notes.ts";
import { readAsks } from "../run/asks.ts";
import { type FileArgs, closeTaken, fileFound, foundLine, openFound } from "../run/found.ts";
import type { JournalRow } from "../run/journal.ts";
import type { Seen } from "../run/seen.ts";
import { type RunState, Tx, initRun, readState } from "../run/state.ts";
import { CONFIG_DIR, run as git, write } from "./stage/scratch.ts";

const root = testDir("yard-found-");
afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});
const AT = "2026-12-21T10:00:00.000Z";
const CHECKS: FileArgs["checks"] = new Map([
  ["mechanic.growth-three", { stages: ["T4", "A3"] }],
  ["screen.text-size", { stages: ["T7", "G2", "G4"] }],
  ["fights.win-rate", { stages: ["T5", "A6", "F3"], measures: ["strength"] }],
  ["fights.act-two", { stages: ["A4"], measures: ["strength"] }],
] as unknown as [string, never][]);

let n = 0;
/** Act 1 at its pool: the theme and the first stop done. */
function at(more: readonly string[] = []): { readonly dir: string; readonly s: RunState; readonly tx: Tx; readonly args: FileArgs } {
  const dir = join(root, `r${++n}`, "x");
  initRun(dir, { game: "x", theme: "x", stops: [], created: AT });
  const s = readState(dir);
  for (const id of ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8", "A1", "A2", ...more]) Object.assign(s.stages[id]!, { status: "done", started: AT, merged: "abc" });
  const tx = new Tx(AT);
  return { dir, s, tx, args: { dir, repo: root, game: "x", s, tx, stage: "T5", round: 2, commit: "aaaaaaaaaaaaaaaa", checks: CHECKS } };
}
const seen = (id: string, over: Partial<Seen> = {}): Seen => ({ id, kind: "rule", what: `${id} says why`, file: null, size: 1, ...over });
const to = (a: ReturnType<typeof at>, x: Seen) => fileFound(a.args, [x], [])[0]!.to;

describe("a finding goes to whoever can mend it", () => {
  it("a check's to the first later stage that holds it; one of the long measures to the next tuning stage", () => {
    expect(to(at(), seen("mechanic.growth-three"))).toBe("A3");
    expect(to(at(["A3"]), seen("mechanic.growth-three"))).toBeNull();
    expect(to(at(), seen("screen.text-size"))).toBe("G2");
    expect(to(at(), seen("fights.win-rate", { kind: "band" }))).toBe("A6");
    expect(to(at(["A6"]), seen("fights.win-rate", { kind: "band" }))).toBe("F3");
    // A measured check no tuning stage holds is still read again by the next one.
    expect(to(at(), seen("fights.act-two", { kind: "band" }))).toBe("A6");
  });

  it("a failing test's or a defect's to the lane that holds its file; with none, to the stage's own lane", () => {
    expect(to(at(), seen("loop:client tests", { kind: "test", file: "yard/games/x/client/test/a.test.tsx" }))).toBe("G1");
    expect(to(at(), seen("loop:pack tests", { kind: "test", file: "yard/games/x/content/test/a.test.ts" }))).toBe("A3");
    expect(to(at(), seen("defect", { kind: "defect", what: "the fourth bird repeats the first" }))).toBe("A3");
  });

  // Regression (the gates verifier, 2026-12-21): the grants in the game's own manifest were not read, so every failing test
  // under games/<id>/test/ (155 files of four games) was filed as nobody's, with no late note, though later stages remained.
  it("a failing test's to the lane the game's manifest grants its file to; a file no lane holds, to the stage's own lane", () => {
    const repo = join(root, "granted");
    git(root, ["init", "-q", repo]);
    write(repo, "yard/games/x/game.json", JSON.stringify({ id: "x", lanes: { graphics: ["yard/games/x/test/story.test.ts"] } }));
    git(repo, ["add", "-A"]);
    git(repo, ["commit", "-qm", "the game's manifest"]);
    const commit = git(repo, ["rev-parse", "HEAD"]).trim();
    const owned = (file: string): string | null => {
      const a = at(["A3", "A4"]);
      const f = fileFound({ ...a.args, repo, commit }, [seen("loop:pack tests", { kind: "test", file })], [])[0]!;
      expect(readLateNotes(a.dir).map((x) => [x.id, x.placed])).toEqual([[f.note, f.to]]);
      return f.to;
    };
    expect(owned("yard/games/x/test/story.test.ts")).toBe("G1");
    expect(owned("yard/games/x/test/deck.test.ts")).toBe("A5");
  });

  it("a picture's to the next stage that makes pictures; a list's and what was not read to the page; a test of the harness's to the harness", () => {
    expect(to(at(), seen("picture", { kind: "picture", what: "card.a: no picture" }))).toBe("G1");
    expect(to(at(), seen("content.words", { kind: "list" }))).toBeNull();
    expect(to(at(), seen("reading:loops", { kind: "not read" }))).toBeNull();
    const a = at();
    expect(to(a, seen("loop:harness tests", { kind: "test", file: "yard/harness/test/graph.test.ts", foreign: true }))).toBe("harness");
    fileFound(a.args, [seen("loop:harness tests", { kind: "test", file: "yard/harness/test/graph.test.ts", foreign: true })], []);
    expect(readAsks(a.dir)).toMatchObject([{ to: "harness", status: "open", path: "yard/harness/test/graph.test.ts" }]);
  });
});

describe("what an owner is told", () => {
  it("is one late note, worst first, and nothing the second time it is found", () => {
    const a = at();
    const all = [seen("fights.win-rate", { kind: "band", size: 3 }), seen("mechanic.growth-three"), seen("defect", { kind: "defect", what: "the pen has no way out in words", size: 2 })];
    fileFound(a.args, all, []);
    const notes = readLateNotes(a.dir);
    expect(notes.map((x) => x.placed).sort()).toEqual(["A3", "A6"]);
    const pool = notes.find((x) => x.placed === "A3")!.rule;
    expect(pool).toMatch(/^T5 round 2 landed at aaaaaaaaaaaa, and this was found there and left to this stage, worst first: \(1\) /);
    expect(pool).toContain("mechanic.growth-three says why");
    expect(pool).toContain("the pen has no way out in words");
    const rows = a.tx.rows.length;
    fileFound(a.args, all, []);
    expect(readLateNotes(a.dir)).toHaveLength(2);
    expect(a.s.found).toHaveLength(3);
    expect(new Set(a.tx.rows.map((r) => r.key)).size).toBe(rows);
    expect(foundLine(openFound(a.s)[0]!)).toMatch(/\[T5 round 2, aaaaaaaaaaaa; to A\d as LN\d+\]$/);
  });

  it("is nothing while the stage's own next round takes it", () => {
    const a = at();
    fileFound({ ...a.args, own: true }, [seen("fights.win-rate", { kind: "band" })], []);
    expect(readLateNotes(a.dir)).toEqual([]);
    expect(a.s.found).toMatchObject([{ to: "T5", note: null }]);
  });
});

// Regression (the gates verifier, 2026-12-21): two errors the page logged had one key, the client's file, and the first was lost.
describe("findings that share a file or a step", () => {
  const file = "yard/games/x/client/index.tsx";
  it("are each kept where they say different things, and are one where they say the same", () => {
    const a = at();
    const logged = (what: string): Seen => seen("page.logged", { kind: "defect", what: `${file} ${what}`, file });
    const crash = (what: string): Seen => seen("playable.no-build", { kind: "unplayable", what: `${file}: ${what}`, file });
    fileFound(a.args, [logged("TypeError: the shop's price is undefined"), logged("Warning: a key is missing on the map"), crash("does not compile"), crash("the client does not build")], []);
    fileFound({ ...a.args, stage: "A1", round: 1 }, [logged("Warning: a key is missing on the map")], []);
    expect(openFound(a.s).map((f) => [f.stage, f.what.slice(file.length)])).toEqual(expect.arrayContaining([["T5", " TypeError: the shop's price is undefined"], ["A1", " Warning: a key is missing on the map"], ["T5", ": does not compile"], ["T5", ": the client does not build"]]));
    expect(a.s.found).toHaveLength(4);
  });

  it("say both in one entry where one check or step names them, so a later reading that passes it closes it", () => {
    const a = at();
    const step = (what: string): Seen => seen("loop:client tests", { kind: "test", what, file, size: 1 });
    fileFound(a.args, [step("the price test fails"), step("the map test fails"), step("the map test fails")], []);
    expect(a.s.found).toMatchObject([{ what: "the price test fails; the map test fails", size: 2 }]);
    fileFound(a.args, [], ["loop:client tests"]);
    expect(openFound(a.s)).toEqual([]);
  });
});

describe("a finding is closed", () => {
  it("by a reading of the same or a later commit that passes it, and by none of an older one", () => {
    const repo = join(root, "repo");
    git(root, ["init", "-q", repo]);
    const commit = (text: string): string => {
      write(repo, "a.txt", text);
      git(repo, ["add", "-A"]);
      git(repo, ["commit", "-qm", text]);
      return git(repo, ["rev-parse", "HEAD"]).trim();
    };
    const [older, found, later] = [commit("one"), commit("two"), commit("three")];
    const a = at();
    const args = { ...a.args, repo };
    fileFound({ ...args, commit: found! }, [seen("mechanic.growth-three")], []);
    fileFound({ ...args, stage: "A1", commit: older! }, [], ["mechanic.growth-three"]);
    expect(openFound(a.s)).toHaveLength(1);
    fileFound({ ...args, stage: "A3", commit: later! }, [], ["mechanic.growth-three"]);
    expect(openFound(a.s)).toEqual([]);
    expect(a.s.found[0]!.closed).toMatchObject({ by: "A3", commit: later });
    // Found again after, it is a new finding with a note of its own.
    fileFound({ ...args, commit: later! }, [seen("mechanic.growth-three")], []);
    expect([a.s.found.length, readLateNotes(a.dir).length]).toEqual([2, 2]);
  });

  it("by its note being taken where no check reads it, and never so where one does", () => {
    const a = at();
    fileFound(a.args, [seen("defect", { kind: "defect", what: "the pen has no way out in words" }), seen("mechanic.growth-three")], []);
    const note = a.s.found[0]!.note!;
    const row = { at: AT, key: `note-taken|${note}`, event: "note", row: note, by: ["A3 r1 p0"] } as unknown as JournalRow;
    closeTaken(a.s, a.tx, [row], new Set(CHECKS.keys()));
    expect(openFound(a.s).map((f) => f.id)).toEqual(["mechanic.growth-three"]);
  });
});
