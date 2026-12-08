// `yard go` (L63) and `yard direction` (L138).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import { main as direction } from "../../cmd/direction.ts";
import { go } from "../../cmd/go.ts";
import { readDirection } from "../../intake/direction.ts";
import { readDecisions } from "../../run/decisions.ts";
import { readJournal } from "../../run/journal.ts";
import { readState, readyStages, writeState } from "../../run/state.ts";
import { writeStopPage } from "../write.ts";
import { type FixtureRun, HARNESS, hoursLater, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
afterEach(() => made.splice(0).forEach((f) => f.remove()));
const at1 = () => {
  const f = runAtStop(1);
  made.push(f);
  return f;
};

function digest(dir: string): string {
  const h = createHash("sha256");
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else h.update(relative(dir, p)).update(readFileSync(p));
    }
  };
  walk(dir);
  return h.digest("hex");
}

async function pageWithTwoQuestions(f: FixtureRun): Promise<void> {
  const { mkdirSync } = await import("node:fs");
  mkdirSync(join(f.dir, "stops", "1"), { recursive: true });
  writeFileSync(join(f.dir, "stops", "1", "questions.json"), JSON.stringify([{ ask: "Is the river a map or a list?", default: "a map" }, { ask: "Do smugglers call others in?", default: "one at a time" }]));
  await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(10.5), harness: HARNESS });
}

describe("yard go", () => {
  it("leaves the stop; an unanswered question takes its default, logged with how to overrule it; an answer is a late note", async () => {
    const f = at1();
    await pageWithTwoQuestions(f);
    expect(readyStages(readState(f.dir))).toEqual([]);
    const out = go(f.dir, { Q1: "a map, with the tide drawn on it" }, hoursLater(12));
    expect(out).toMatchObject({ left: 1, answered: ["Q1"], defaults: ["Q2"] });
    const s = readState(f.dir);
    expect(s.stops["1"].left).toBe(hoursLater(12));
    const d = readDecisions(f.dir).find((x) => x.key === "go|1|1|Q2")!;
    expect(d.what).toBe("Do smugglers call others in? No answer at stop 1: the default stands, one at a time");
    expect(d.overrule).toMatch(/pnpm yard note --game probe/);
    expect(readLateNotes(f.dir).find((r) => r.id === "S1-Q1")).toMatchObject({ by: "owner", quote: "a map, with the tide drawn on it" });
    expect(readJournal(f.dir).some((r) => r.key === "stop-left|1|1")).toBe(true);
    // The run carries on: the Act 1 stages are no longer held by the stop.
    expect(readyStages(s)).toEqual(expect.arrayContaining(["A1", "G1"]));
  });

  it("run twice, the second changes nothing", async () => {
    const f = at1();
    await pageWithTwoQuestions(f);
    go(f.dir, {}, hoursLater(12));
    const before = digest(f.dir);
    expect(go(f.dir, {}, hoursLater(13)).line).toBe(`No stop is waiting: stop 1 was left at ${hoursLater(12)}.`);
    expect(digest(f.dir)).toBe(before);
  });

  it("leaves a stop whose page asked nothing, and refuses an answer to a question it did not ask", async () => {
    const f = at1();
    expect(() => go(f.dir, { Q3: "yes" }, hoursLater(12))).toThrow(/asked no questions; no Q3/);
    expect(go(f.dir, {}, hoursLater(12))).toMatchObject({ left: 1, defaults: [] });
  });

  it("does not answer for the owner at a halt", () => {
    const f = at1();
    const s = readState(f.dir);
    s.halt = { reason: "disk-floor", stage: "A3", round: 1, message: "The disk floor.", at: hoursLater(11) };
    writeState(f.dir, s);
    expect(() => go(f.dir, {}, hoursLater(12))).toThrow(/halted.*--resume/);
  });
});

describe("yard direction", () => {
  it("reads the axis from the owner's words and says why", () => {
    expect(readDirection("looser")).toMatchObject({ axis: "swing", variants: ["looser-1", "looser-2"] });
    expect(readDirection("make it harder")).toMatchObject({ axis: "difficulty", unit: "the Hard win rate" });
    expect(readDirection("a bit faster")).toMatchObject({ axis: "pace", unit: "median turns" });
    expect(readDirection("looser").why).toBe('"loose" is a word of the swing axis (DESIGN 5.6)');
    expect(() => readDirection("less busy")).toThrow(/no axis of DESIGN 5\.6.*--check/);
    expect(readDirection("less busy", { check: "screen.words-at-rest" })).toMatchObject({ axis: "other", unit: "the check screen.words-at-rest" });
  });

  it("records the asked step and one beyond for F4, as a late note and a decision the owner can overrule", async () => {
    const f = at1();
    const log = console.log;
    console.log = () => {};
    try {
      expect(await direction(["--game", f.game, "--runs", f.runs, "--now", hoursLater(12), "looser"])).toBe(0);
    } finally {
      console.log = log;
    }
    const line = JSON.parse(readFileSync(join(f.dir, "directions.jsonl"), "utf8").trim()) as { variants: string[]; axis: string };
    expect(line).toMatchObject({ axis: "swing", variants: ["looser-1", "looser-2"] });
    expect(readLateNotes(f.dir).find((r) => r.id === "DIR1")).toMatchObject({ mark: "direction", binding: "kept", placed: "F4" });
    expect(readDecisions(f.dir).find((d) => d.key === "direction|DIR1")!.overrule).toMatch(/--axis/);
    expect(existsSync(join(f.dir, "journal.jsonl"))).toBe(true);
  });
});
