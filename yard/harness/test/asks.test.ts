// Asks across lanes (harness/run/asks.ts, `yard ask`). Regression (the second game's style stage, 2026-12-08): its gate
// was refused on an ask to its lane that two stages earlier had written and no stage had been told to close, and an
// ask could be closed only by editing asks.jsonl by hand.
//
//   node_modules/.bin/vitest run --config harness/test/vitest.config.ts asks   (from yard/)

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { main as askMain } from "../cmd/ask.ts";
import { readJournal } from "../run/journal.ts";
import { AskError, askLine, asksOf, blockingAsks, harnessAsks, parseAsk, readAsks, unownedAsks, updateAsk } from "../run/asks.ts";

const root = mkdtempSync(join(tmpdir(), "yard-asks-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const LINES = [
  { id: "T1-art-poses", from: "words", to: "graphics", what: "coverage counts one pose", status: "open" },
  { id: "T6-refs", from: "graphics", to: "harness", what: "record the references", status: "open" },
  { id: "G1-x", from: "words", to: "graphics", what: "a named one", status: "open", stage: "G1" },
  { id: "old", from: "words", to: "graphics", what: "done", status: "closed" },
  { id: "hand", from: "words", to: "graphics", what: "written by hand", status: "answered", stage: "G1" },
];

function runDir(name: string): string {
  const dir = join(root, "runs", name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "run.json"), "{}\n");
  writeFileSync(join(dir, "asks.jsonl"), `${LINES.map((l) => JSON.stringify(l)).join("\n")}\n{"torn": \n`);
  return dir;
}

// The referee of the stage texts (ask 3): the shell is the harness's, so a game's stage that finds it short asks the
// harness, and names the shell's file the unit that takes the ask starts from.
describe("an ask that names a file", () => {
  it("keeps the file it names and prints it with the ask", () => {
    const a = parseAsk(JSON.stringify({ id: "G2-peek", from: "graphics", to: "harness", what: "the hand has no peek", path: "yard/packages/shell/src/hand.tsx", status: "open" }))!;
    expect(a.path).toBe("yard/packages/shell/src/hand.tsx");
    expect(askLine(a)).toBe("G2-peek (to harness, about yard/packages/shell/src/hand.tsx): the hand has no peek");
    expect(harnessAsks([a]).map((x) => x.id)).toEqual(["G2-peek"]);
  });
});

describe("which asks block a stage's end", () => {
  const asks = LINES.map((l) => parseAsk(JSON.stringify(l))!);

  it("only an open ask to the stage's lane that names the stage", () => {
    expect(blockingAsks(asks, "T6", ["graphics"]).map((a) => a.id)).toEqual([]);
    expect(blockingAsks(asks, "G1", ["graphics"]).map((a) => a.id)).toEqual(["G1-x", "hand"]);
    expect(blockingAsks(asks, "G1", ["gameplay"]).map((a) => a.id)).toEqual([]);
    expect(asksOf(asks, "G1").map((a) => a.id)).toEqual(["G1-x", "hand"]);
  });

  it("lists the harness's asks and the ones no stage owns, for STATUS.md", () => {
    expect(harnessAsks(asks).map((a) => a.id)).toEqual(["T6-refs"]);
    expect(unownedAsks(asks).map((a) => a.id)).toEqual(["T1-art-poses"]);
  });

  it("reads any status but closed or declined as open, and skips a torn line", () => {
    expect(parseAsk(JSON.stringify(LINES[4]))?.status).toBe("open");
    expect(parseAsk('{"torn": ')).toBeNull();
    expect(readAsks(runDir("read")).map((a) => a.id)).toEqual(LINES.map((l) => l.id));
  });
});

describe("yard ask", () => {
  const quiet = async (argv: string[]): Promise<number> => {
    const { log, error } = console;
    console.log = () => {};
    console.error = () => {};
    try {
      return await askMain(argv);
    } finally {
      console.log = log;
      console.error = error;
    }
  };

  it("answers an ask in place, keeps its other fields and lines, journals it, and a second run changes nothing", async () => {
    const dir = runDir("answer");
    const before = readFileSync(join(dir, "asks.jsonl"), "utf8").split("\n");
    const at = "2026-12-08T12:00:00.000Z";
    expect(await quiet(["--game", "answer", "--runs", join(root, "runs"), "--answer", "T1-art-poses", "--by", "harness HA2", "--how", "coverage reads the pose plan", "--now", at])).toBe(0);
    const after = readFileSync(join(dir, "asks.jsonl"), "utf8").split("\n");
    expect(JSON.parse(after[0]!)).toEqual({ ...LINES[0], status: "closed", by: "harness HA2", how: "coverage reads the pose plan", at });
    expect(after.slice(1)).toEqual(before.slice(1));
    expect(await quiet(["--game", "answer", "--runs", join(root, "runs"), "--answer", "T1-art-poses", "--by", "harness HA2", "--how", "again", "--now", at])).toBe(0);
    expect(readFileSync(join(dir, "asks.jsonl"), "utf8").split("\n")).toEqual(after);
    expect(readJournal(dir).filter((r) => r.event === "ask").map((r) => r.key)).toEqual(["ask|T1-art-poses|closed"]);
  });

  it("names the stage that must close an ask, and refuses a harness ask, a stage of another lane, and a closed ask", async () => {
    const dir = runDir("assign");
    const runs = ["--game", "assign", "--runs", join(root, "runs")];
    expect(await quiet([...runs, "--assign", "T1-art-poses", "--stage", "G1"])).toBe(0);
    expect(readAsks(dir).find((a) => a.id === "T1-art-poses")?.stage).toBe("G1");
    expect(await quiet([...runs, "--assign", "T6-refs", "--stage", "T6"])).toBe(2);
    expect(await quiet([...runs, "--assign", "G1-x", "--stage", "T3"])).toBe(2);
    expect(await quiet([...runs, "--assign", "old", "--stage", "G1"])).toBe(2);
    expect(await quiet([...runs, "--answer", "T6-refs", "--by", "x"])).toBe(2);
  });

  it("refuses an unknown id, and an id on two lines", () => {
    const dir = runDir("twice");
    expect(() => updateAsk(dir, "nope", (a) => a)).toThrow(AskError);
    writeFileSync(join(dir, "asks.jsonl"), `${JSON.stringify(LINES[0])}\n${JSON.stringify(LINES[0])}\n`);
    expect(() => updateAsk(dir, "T1-art-poses", (a) => a)).toThrow(/on 2 lines/);
  });
});
