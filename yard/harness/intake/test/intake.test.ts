// Intake over the four fixture messages of DESIGN 1.5 (BUILD.md N5's check, first line), and the table of 1.5 that
// binds whatever the judge reads. The judge is a recorded one: no model call runs here.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NO_REASON, parseRows } from "../../ledger/schema.ts";
import { CAREFUL, CARELESS, FIXTURES, checkFixture } from "../fixtures.ts";
import { intake } from "../intake.ts";
import { commandJudge, parseReading, promptFor, recordedJudge } from "../judge.ts";
import { bind, forbidden, isGate } from "../rules.ts";
import type { Remark } from "../types.ts";

const HARNESS = join(import.meta.dirname, "..", "..");
const { rows } = parseRows(JSON.parse(readFileSync(join(HARNESS, "ledger", "rows.json"), "utf8")));
const careful = recordedJudge("careful", CAREFUL);
const careless = recordedJudge("careless", CARELESS);
const message = (text: string) => ({ game: "four-dollars", at: "2026-12-07T10:00:00.000Z", text });

describe("intake over the four fixture messages of DESIGN 1.5", () => {
  for (const f of FIXTURES)
    it(`${f.id} (${f.source}): ${f.must}`, async () => {
      const result = await intake(message(f.text), careful, rows);
      expect(checkFixture(f, result)).toEqual([]);
      // Every row intake makes is one the ledger's schema reads.
      const { faults } = parseRows(result.bound.map((b, i) => ({ id: `LN${i + 1}`, ...b.row })));
      expect(faults).toEqual([]);
    });

  for (const f of FIXTURES)
    it(`${f.id}: the first game's reading fails the fixture`, async () => {
      expect(checkFixture(f, await intake(message(f.text), careless, rows)).length).toBeGreaterThan(0);
    });

  it("summons: the instance named is the fix item, and the census holds the class", async () => {
    const r = await intake(message(FIXTURES[0]!.text), careful, rows);
    const b = r.bound.find((x) => x.row.mark === "complaint")!;
    expect(b.fixes).toEqual(["Fix the instance the owner named: the enemies that called in others of their own power"]);
    expect(b.row.holder).toMatchObject({ kind: "pending", then: "check:advisory:content.summons-census" });
  });

  it("drinking: the table is a brief line built first as given, with no number pinned; ten is pinned", async () => {
    const r = await intake(message(FIXTURES[1]!.text), careful, rows);
    const table = r.bound.find((x) => x.row.mark === "example")!;
    expect(table.row.holder.kind).toBe("brief");
    expect(table.carry).toEqual(["A1", "A3", "A6"]);
    const ten = r.bound.find((x) => x.row.mark === "owner-number")!;
    expect(ten.row.holder).toMatchObject({ then: "check:gate:content.owner-numbers" });
  });
});

describe("the judge behind its interface", () => {
  it("a command judge gets the prompt on stdin and its JSON back, wrapped as a model's output (a stand-in, no model)", async () => {
    const reading = CAREFUL.get(FIXTURES[2]!.text)!;
    const script = `let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{if(!t.includes("The message:")||!t.includes("I don't want a timer."))process.exit(3);process.stdout.write(JSON.stringify({type:"result",result:"Here it is:\\n"+${JSON.stringify(JSON.stringify(reading))}}))})`;
    const r = await intake(message(FIXTURES[2]!.text), commandJudge([process.execPath, "-e", script]), rows);
    expect(checkFixture(FIXTURES[2]!, r)).toEqual([]);
    expect(r.judge).toBe(`command:${process.execPath}`);
  });

  it("the prompt carries 1.5's table, the six gate kinds, the every-game rows and the message", () => {
    const p = promptFor(message("Make the river longer."), { game: "four-dollars", everyGame: rows.filter((r) => r.scope === "every-game"), stages: ["T1", "A3"] });
    for (const s of ["- example:", "- philosophy:", "6. machine hygiene", "L124 (philosophy, kept)", "from this list: T1 research, A3 the pool", "Make the river longer.", "- `alone`: null when the remark is a lesson for every game, which is the default"]) expect(p).toContain(s);
  });

  it("a recorded judge makes nothing up for a message it has no reading of", async () => {
    await expect(intake(message("Something new."), careful, rows)).rejects.toThrow(/no reading is recorded/);
  });
});

describe("the table of DESIGN 1.5, whatever the judge says", () => {
  const base: Remark = { quote: "words", rule: "A rule for a test.", mark: "example", why: "a test", name: "thing", gate: null, alone: "a test of this game's own", instances: [], stages: ["A3"], conflicts: [] };

  it("an example never becomes a kept rule or a gate, though the judge names a gate kind", () => {
    const b = bind({ ...base, mark: "example", gate: 1 }, "g", "2026-12-07");
    expect(b.row.binding).toBe("loose");
    expect(isGate(b.row.holder)).toBe(false);
    expect(b.row.holder.kind).toBe("brief");
    expect(b.row.scope).toBe("game:g");
  });

  // Harness unit HW (HW-intake): a row no measure reads was bound to a census check named after it, which no unit
  // wrote; the fourth and sixth games' theme, story and look rows waited on the harness, seventeen asks. Such a row is
  // held as it is made by the seats of the stages that decide it, and told to them; a verdict is asked again at each stop.
  it("a guideline is held by the seats of its stages and told to them, though the judge names a gate kind", () => {
    const b = bind({ ...base, mark: "guideline", gate: 4, stages: ["T2", "T6"] }, "g", "2026-12-07");
    expect(b.row.binding).toBe("loose");
    expect(b.row.holder).toEqual({ kind: "none", proxy: "a judge, no check: T2's referee and T6's referee read their stage's result against it, row by row", told: base.rule });
    expect(b.carry).toEqual(["T2", "T6"]);
  });

  it("an instruction gets a gate only with one of the six kinds; else the seats of its stages hold it", () => {
    expect(isGate(bind({ ...base, mark: "instruction", gate: 3 }, "g", "d").row.holder)).toBe(true);
    expect(bind({ ...base, mark: "instruction", gate: null, stages: ["T0", "T7"] }, "g", "d").row.holder).toEqual({ kind: "none", proxy: "a judge, no check: the session at T0 and T7's lookers read their stage's result against it, row by row", told: base.rule });
  });

  it("a verdict is asked again at each stop, never anchored on a band no unit writes", () => {
    expect(bind({ ...base, mark: "verdict", stages: ["T0"] }, "g", "d").row.holder).toEqual({ kind: "stop", part: "Questions" });
  });

  it("a complaint fixes its instance and holds the class by a census, unless the class is mechanical", () => {
    const census = bind({ ...base, mark: "complaint", instances: ["the clipped button"], stages: ["G4"] }, "g", "d");
    expect(census.fixes).toHaveLength(1);
    expect(census.row.holder).toMatchObject({ then: "check:advisory:screen.thing-census" });
    expect(isGate(bind({ ...base, mark: "complaint", gate: 3 }, "g", "d").row.holder)).toBe(true);
  });

  // BRIEF 5.27 (row LN20): the mark decided the scope, so an example, a complaint, an owner number and a verdict were
  // one game's whatever the judge read, and every other remark was one game's unless the judge said otherwise. The first
  // game's 82 rows reached no later game. A remark is every game's lesson unless the reading says why it is not.
  it("a remark is every game's lesson unless the judge says why it is this game's alone, whatever its mark; design philosophy is every game's", () => {
    for (const mark of ["example", "complaint", "instruction", "guideline", "owner-number", "verdict", "direction", "question"] as const) {
      const every = bind({ ...base, mark, alone: null }, "g", "d").row;
      expect([mark, every.scope, every.alone]).toEqual([mark, "every-game", undefined]);
      const mine = bind({ ...base, mark, alone: "its theme" }, "g", "d").row;
      expect([mark, mine.scope, mine.alone]).toEqual([mark, "game:g", "its theme"]);
    }
    const philosophy = bind({ ...base, mark: "philosophy", alone: "its theme" }, "g", "d").row;
    expect([philosophy.scope, philosophy.alone]).toEqual(["every-game", undefined]);
  });

  it("a judge's reading with no word on `alone` is refused: it has not decided", () => {
    const reading = CAREFUL.get(FIXTURES[2]!.text)!;
    const { alone: _, ...undecided } = reading.remarks[0]!;
    expect(() => parseReading({ ...reading, remarks: [undecided] }, { stages: ["T3", "A1", "A4", "A6"] })).toThrow(/remarks\[0\]\.alone is missing/);
    expect(() => parseReading({ ...reading, remarks: [{ ...undecided, alone: " " }] }, { stages: ["T3", "A1", "A4", "A6"] })).toThrow(/alone is missing/);
  });

  it("a kept remark whose own words hedge keeps the judge's mark and carries the other reading", () => {
    const b = bind({ ...base, mark: "instruction", quote: "Maybe around turn 5, more show up.", gate: 1 }, "g", "d");
    expect(b.row.mark).toBe("instruction");
    expect(b.row.otherReading).toMatch(/Or an example: "Maybe"/);
    expect(bind({ ...base, mark: "owner-number", quote: "About one in four." }, "g", "d").row.otherReading).toBeUndefined();
  });

  it("nothing bind makes breaks 1.5, for every mark and every gate kind", () => {
    for (const mark of ["example", "complaint", "instruction", "guideline", "owner-number", "verdict", "philosophy", "direction", "question"] as const)
      for (const gate of [null, 1, 2, 3, 4, 5, 6] as const) expect(forbidden(bind({ ...base, mark, gate }, "g", "d").row)).toEqual([]);
  });

  it("forbidden() names what 1.5 forbids", () => {
    const gate = { kind: "pending", unit: "A3", then: "check:gate:content.x" } as const;
    expect(forbidden({ mark: "example", binding: "kept", holder: gate, scope: "game:g", alone: "its theme" })).toEqual(["an example is never kept", "an example has no check: it is built first as given"]);
    expect(forbidden({ mark: "guideline", binding: "loose", holder: gate, scope: "game:g", alone: "its theme" })).toContain("a loose row never gets a gate");
    // A row of one game with no reason why it is that game's alone, and an every-game row with one.
    expect(forbidden({ mark: "instruction", binding: "kept", holder: gate, scope: "game:g" })).toEqual([NO_REASON]);
    expect(forbidden({ mark: "instruction", binding: "kept", holder: gate, scope: "every-game", alone: "its theme" })).toEqual(["an every-game row is no game's alone: it has no `alone`"]);
  });
});
