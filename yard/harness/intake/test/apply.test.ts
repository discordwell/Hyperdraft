// Intake's writes: the inbox outside git, the rows in the ledger, the late notes, the stage binding of brief lines;
// one word changes a reading. And N5's edits to other units' files, run from a mirror of the harness with them
// applied: a brief carries only its stage's rows, `yard note apply` reaches intake, a game's row may wait on a stage.

import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { appendLateNote, readLateNotes } from "../../brief/late-notes.ts";
import { openHarness } from "../../checks/registry.ts";
import { readGraph } from "../../cmd/ledger.ts";
import { STAGES } from "../../graph.ts";
import { parseRows } from "../../ledger/schema.ts";
import { readJournal } from "../../run/journal.ts";
import { type FixtureRun, hoursLater, runAtStop } from "../../stop/test/fixture.ts";
import { applyIntake, applyWord, inboxOf, readIntakeLog, record } from "../apply.ts";
import { briefHeld, carriedAt, lineOf, readCarry } from "../carry.ts";
import { CAREFUL, FIXTURES } from "../fixtures.ts";
import { EDITS, applyEdits, carriesEdits, mirrorHarness, withoutEdits } from "../integrate.ts";
import { intake } from "../intake.ts";
import { recordedJudge } from "../judge.ts";

const HARNESS = join(import.meta.dirname, "..", "..");
const YARD = join(HARNESS, "..");
const DOCS = join(YARD, "..", "docs", "yard");
const SOURCES = { ledger: readFileSync(join(DOCS, "harness", "owner-ledger.md"), "utf8"), brief: readFileSync(join(DOCS, "BRIEF.md"), "utf8"), build: readFileSync(join(DOCS, "harness", "BUILD.md"), "utf8") };
const REAL = parseRows(JSON.parse(readFileSync(join(HARNESS, "ledger", "rows.json"), "utf8"))).rows;
/** The ids intake gives next: past every `LN` row a game's intake has already written to the real ledger (`yard new`). */
const TOP = Math.max(0, ...REAL.map((r) => Number(/^LN(\d+)$/.exec(r.id)?.[1] ?? 0)));
const LN = (k: number): string => `LN${TOP + k}`;

const made: FixtureRun[] = [];
const scratch = mkdtempSync(join(tmpdir(), "yard-n5-apply-"));
afterEach(() => made.splice(0).forEach((f) => f.remove()));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** A run, a copy of the ledger and of carry.json, and an inbox, all in the temp folder. */
function places() {
  const f = runAtStop(1);
  made.push(f);
  const ledger = join(f.root, "rows.json");
  const carry = join(f.root, "carry.json");
  copyFileSync(join(HARNESS, "ledger", "rows.json"), ledger);
  copyFileSync(join(HARNESS, "intake", "carry.json"), carry);
  return { f, p: { dir: f.dir, ledger, carry }, inbox: join(f.root, "inbox", "probe") };
}

const drinking = { game: "probe", at: hoursLater(11), text: FIXTURES[1]!.text };

describe("intake's writes", () => {
  it("keeps the message outside the repository, and refuses an inbox inside it", () => {
    const { inbox } = places();
    const file = record(drinking, inbox);
    expect(readFileSync(file, "utf8")).toContain("once you've hit ten");
    expect(() => inboxOf("probe", { YARD_INBOX: join(YARD, "runs", "inbox") })).toThrow(/inside the repository/);
    expect(inboxOf("probe", { YARD_INBOX: join(scratch, "inbox") })).toBe(join(scratch, "inbox", "probe"));
  });

  it("writes each row to the ledger, the run's late notes placed at its stage, its brief binding, and the record", async () => {
    const { f, p } = places();
    const result = await intake(drinking, recordedJudge("careful", CAREFUL), REAL);
    const applied = applyIntake(result, drinking, p);
    expect(applied.rows.map((r) => r.id)).toEqual([LN(1), LN(2)]);
    const after = parseRows(JSON.parse(readFileSync(p.ledger, "utf8")));
    expect(after.faults).toEqual([]);
    expect(after.rows.length).toBe(REAL.length + 2);
    // Every row of the ledger before is byte for byte as it was.
    expect(JSON.stringify(after.rows.slice(0, REAL.length))).toBe(JSON.stringify(REAL));
    expect(readCarry(p.carry)[LN(1)]).toEqual(["A1", "A3", "A6"]);
    // Ten, an owner number waiting on its gate, is told meanwhile at the stage its reading names (BRIEF 5.27).
    expect(readCarry(p.carry)[LN(2)]).toEqual(["A1"]);
    expect(readLateNotes(f.dir).map((r) => [r.id, r.placed, r.mark])).toEqual([
      [LN(1), "A1", "example"],
      [LN(2), "A1", "owner-number"],
    ]);
    expect(readIntakeLog(f.dir)[0]).toMatchObject({ kind: "message", judge: "careful", rows: [LN(1), LN(2)] });
    expect(readJournal(f.dir).some((r) => r.key === `intake|${drinking.at}`)).toBe(true);
  });

  // Regression (2026-12-11): the maintainer's notes of another game hold ids the ledger has no row for, and intake
  // counted from the ledger and this game's file alone, so the second game's new rows took LN124 to LN127, which the
  // third game's notes held (`yard ledger check`: "an id names one note"). One counter numbers every game's notes.
  it("numbers its rows past every other game's late notes, which the ledger has no rows for", async () => {
    const { f, p } = places();
    const other = join(f.runs, "another");
    mkdirSync(other, { recursive: true });
    appendLateNote(other, "another", { id: LN(4), at: hoursLater(10), by: "maintainer", rule: "A maintainer's note of another game, with no ledger row.", quote: null, mark: null, binding: null, placed: "T7" }, null);
    const applied = applyIntake(await intake(drinking, recordedJudge("careful", CAREFUL), REAL), drinking, p);
    expect(applied.rows.map((r) => r.id)).toEqual([LN(5), LN(6)]);
  });

  it("puts each instance of a complaint in the late notes as a fix item for the stage that owns the place", async () => {
    const { f, p } = places();
    const m = { game: "probe", at: hoursLater(11), text: FIXTURES[0]!.text };
    const applied = applyIntake(await intake(m, recordedJudge("careful", CAREFUL), REAL), m, p);
    expect(applied.fixes).toEqual([LN(3)]);
    expect(readLateNotes(f.dir).find((r) => r.id === LN(3))).toMatchObject({ by: "maintainer", placed: "A4" });
  });

  it("refuses rows that break DESIGN 1.5, whoever made them", async () => {
    const { p } = places();
    const result = await intake(drinking, recordedJudge("careful", CAREFUL), REAL);
    const bad = { ...result, bound: [{ ...result.bound[0]!, row: { ...result.bound[0]!.row, binding: "kept" as const } }] };
    expect(() => applyIntake(bad, drinking, p)).toThrow(/an example is never kept/);
    expect(parseRows(JSON.parse(readFileSync(p.ledger, "utf8"))).rows.length).toBe(REAL.length);
  });

  it("one word changes a reading, and a word that would break 1.5 is refused", () => {
    const { f, p } = places();
    const { row, before } = applyWord("L75 example", p, hoursLater(12), ["four-dollars"]);
    expect(before).toBe("instruction, kept, every-game");
    expect(row).toMatchObject({ mark: "example", binding: "loose", holder: { kind: "brief" } });
    expect(readIntakeLog(f.dir).at(-1)).toMatchObject({ kind: "word", rows: ["L75"], before });
    expect(applyWord("L126 kept", p, hoursLater(12), ["four-dollars"]).row.binding).toBe("kept");
    // A game's name scopes a row to it only with the reason it is that game's alone (BRIEF 5.27).
    expect(() => applyWord("L80 Four Dollars", p, hoursLater(12), ["four-dollars"])).toThrow(/say why it is that game's alone/);
    expect(applyWord("L80 Four Dollars because its parity table is that game's own, because it read one game", p, hoursLater(12), ["four-dollars"]).row).toMatchObject({ scope: "game:four-dollars", alone: "its parity table is that game's own, because it read one game" });
    expect(applyWord("L80 every game", p, hoursLater(12), ["four-dollars"]).row).not.toHaveProperty("alone");
    expect(() => applyWord("L80 kept because it is", p, hoursLater(12), ["four-dollars"])).toThrow(/"because" gives the reason/);
    expect(() => applyWord("L72 kept", p, hoursLater(12), ["four-dollars"])).toThrow(/an example is loose/);
    expect(() => applyWord("L124 Four Dollars", p, hoursLater(12), ["four-dollars"])).toThrow(/every game/);
    expect(() => applyWord("L19 shiny", p, hoursLater(12), ["four-dollars"])).toThrow(/is not a mark/);
  });
});

describe("`yard note apply` with the session's own reading", () => {
  it("records, restates, binds and writes; --dry writes nothing", async () => {
    const { f, p, inbox } = places();
    const { main } = await import("../cli.ts");
    const msg = join(f.root, "message.txt");
    const reading = join(f.root, "reading.json");
    writeFileSync(msg, FIXTURES[2]!.text);
    writeFileSync(reading, JSON.stringify(CAREFUL.get(FIXTURES[2]!.text)));
    const args = ["--game", "probe", "--runs", f.runs, "--ledger", p.ledger, "--carry", p.carry, "--inbox", join(inbox, ".."), "--message", msg, "--reading", reading, "--now", hoursLater(11)];
    const log = console.log;
    const out: string[] = [];
    console.log = (m: string) => void out.push(m);
    try {
      expect(await main([...args, "--dry"])).toBe(0);
      expect(parseRows(JSON.parse(readFileSync(p.ledger, "utf8"))).rows.length).toBe(REAL.length);
      expect(existsSync(inbox)).toBe(false);
      expect(await main(args)).toBe(0);
    } finally {
      console.log = log;
    }
    expect(out.join("\n")).toContain("Read as:\n  No timer: nothing counts down.");
    // A row waiting on a check waits on the harness, which intake asks; never on the game's stage, which writes none
    // (T1-census-holders, 2026-12-10).
    expect(out.join("\n")).toContain(`${LN(1)} · instruction, kept · every game · gate content.no-clock (pending harness; told meanwhile to the stages it bears on)`);
    expect(parseRows(JSON.parse(readFileSync(p.ledger, "utf8"))).rows.length).toBe(REAL.length + 3);
    const asks = readFileSync(join(f.dir, "asks.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { id: string; to: string; what: string });
    // Only a row a measure reads waits on a check; one no measure reads is held by the seats of its stages, and asks the
    // harness for nothing (harness unit HW, HW-intake).
    expect(asks.map((a) => [a.id, a.to])).toEqual([[`${LN(1)}-holder`, "harness"]]);
    expect(parseRows(JSON.parse(readFileSync(p.ledger, "utf8"))).rows.find((r) => r.id === LN(3))!.holder).toMatchObject({ kind: "none", proxy: expect.stringMatching(/^a judge, no check: /) });
    expect(asks[0]!.what).toContain(`pnpm yard note --game <game> --bind ${LN(1)} --held`);
    expect(readFileSync(join(inbox, `${hoursLater(11).replace(/[:.]/g, "-")}.txt`), "utf8")).toContain("I don't want a timer.");
  });
});

describe("the stage binding of brief lines", () => {
  it("binds every brief-held row of the ledger to stages of the graph", () => {
    const carry = readCarry();
    const stages = new Set(STAGES.map((s) => s.id));
    const held = REAL.filter(briefHeld).map((r) => r.id);
    expect(held.filter((id) => carry[id] === undefined)).toEqual([]);
    // A told row a check came to hold keeps its entry: its line stays where its check does not run (DESIGN 1.5).
    const checked = new Set(REAL.filter((r) => r.holder.kind === "check").map((r) => r.id));
    expect(Object.keys(carry).filter((id) => !held.includes(id) && !checked.has(id))).toEqual([]);
    for (const [id, e] of Object.entries(carry)) if (e !== "every") expect(e.filter((s) => !stages.has(s)), id).toEqual([]);
  });

  it("carries a row only in its stages' briefs; an unbound brief line everywhere, as before; a told line only where named", () => {
    const carry = readCarry();
    const row = (id: string, holder: (typeof REAL)[number]["holder"]) => ({ ...REAL[0]!, id, holder });
    const line = { kind: "brief", line: "A line.", observation: null } as const;
    expect(carriedAt(carry, REAL.find((r) => r.id === "L61")!, "G4")).toBe(true);
    expect(carriedAt(carry, REAL.find((r) => r.id === "L61")!, "T2")).toBe(false);
    expect(carriedAt(carry, row("L-not-bound", line), "T2")).toBe(true);
    const told = { kind: "pending", unit: "harness", then: "check:advisory:content.x-census", told: "A line." } as const;
    expect(carriedAt(carry, row("L-told-nowhere", told), "T2")).toBe(false);
    expect(carriedAt({ "L-told": ["T2"] }, row("L-told", told), "T2")).toBe(true);
    expect(carriedAt({ "L-told": ["T2"] }, row("L-told", told), "A3")).toBe(false);
  });
});

describe("N5's edits to other units' files, applied in a mirror", () => {
  let mirror: ReturnType<typeof mirrorHarness>;
  beforeAll(() => {
    mirror = mirrorHarness();
  });
  afterAll(() => mirror.remove());

  it("every edit finds its text exactly once in today's file", () => {
    for (const f of EDITS) {
      const text = readFileSync(join(HARNESS, f.file), "utf8");
      if (!carriesEdits(f, text)) expect(() => applyEdits(f.file, text, f.edits)).not.toThrow();
    }
  });

  it("a file counts as edited only once every edit is in it (regression: a marker matched an old line of the ledger check, so `apply` skipped the edit)", () => {
    for (const f of EDITS) {
      const before = withoutEdits(f, readFileSync(join(HARNESS, f.file), "utf8"));
      expect(carriesEdits(f, before), f.file).toBe(false);
      expect(carriesEdits(f, applyEdits(f.file, before, f.edits)), f.file).toBe(true);
    }
  });

  it("a G4 or W1 brief carries the brief lines the ledger and carry.json bind to it, and no other", async () => {
    const gen = (await import(join(mirror.dir, "brief", "generate.ts"))) as typeof import("../../brief/generate.ts");
    const cast = (await import("../../brief/cast.ts")) as typeof import("../../brief/cast.ts");
    const worker = join(scratch, "worker");
    mkdirSync(worker, { recursive: true });
    writeFileSync(join(worker, "worker.md"), "worker\n");
    const dir = join(scratch, "runs", "four-dollars");
    mkdirSync(dir, { recursive: true });
    const index = await gen.briefIndex(HARNESS);
    const brief = (id: string) => {
      const c = cast.castOf(id, "look-fix", "first");
      const seat = cast.seatsOf("look-fix", c)[0]!;
      const text = gen.briefText({ game: "four-dollars", dir, id, round: 1, part: 0, role: "first", shape: "look-fix", index, worker }, c, seat);
      const a = text.indexOf("## Lines this stage carries");
      return text.slice(a, text.indexOf("\n## ", a + 3));
    };
    // What each stage's brief carries is read from the ledger and carry.json, never a list pinned by hand: the third
    // game's T3 end (2026-12-13) failed on this test's pinned W1 list when a new every-game row (LN238) was bound to W1,
    // and the runner opened a round of the game for it (harness unit HW, gap 5). A row is carried to a stage when
    // carry.json binds it there (or binds it nowhere and it is a brief line), it is in the game's scope, it has a line to
    // say, and the stage's own checks do not print it already.
    const carried = (id: string): string[] => {
      const checks = index.checks[id] ?? [];
      const byCheck = new Set(checks.map((c) => c.id));
      const read = new Set(checks.flatMap((c) => c.rows));
      return index.rows
        .filter((r) => {
          const h = r.holder;
          if (!(r.scope === "every-game" || r.scope === "game:four-dollars")) return false;
          if ((h.kind === "check" && byCheck.has(h.id)) || (h.kind === "edge" && (h.to === id || h.from === id)) || read.has(r.id)) return false;
          return carriedAt(index.carry, r, id) && (lineOf(r) !== null || h.kind === "check");
        })
        .map((r) => r.id)
        .sort();
    };
    for (const id of ["G4", "W1"]) {
      const listed = [...brief(id).matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]!).sort();
      expect(listed, id).toEqual(carried(id));
      // Only lines bound to the stage: a row carry.json binds elsewhere is not in it.
      for (const r of listed) expect(index.carry[r] === undefined || index.carry[r] === "every" || index.carry[r]!.includes(id), `${id}: ${r}`).toBe(true);
    }
    // P7 is head.md's Defects line, in every brief, and not carried twice (HN, 2026-12-10); a row bound to W1 alone is in
    // no G4 brief.
    expect(carried("G4")).not.toContain("P7");
    const w1Only = Object.entries(index.carry).filter(([, e]) => e !== "every" && e.includes("W1") && !e.includes("G4")).map(([r]) => r);
    expect(w1Only.length).toBeGreaterThan(0);
    expect(carried("G4").filter((r) => w1Only.includes(r))).toEqual([]);
  });

  it("a game's row may wait on a stage of the graph; without the edit the ledger check refuses it", async () => {
    const { p } = places();
    const result = await intake(drinking, recordedJudge("careful", CAREFUL), REAL);
    const ours = new Set(applyIntake(result, drinking, p).rows.map((r) => r.id));
    // Intake waits on the harness for a check (T1-census-holders); a stage still holds what it writes itself, a default.
    const rows = JSON.parse(readFileSync(p.ledger, "utf8")) as { id: string; holder: unknown }[];
    rows.find((r) => r.id === LN(2))!.holder = { kind: "pending", unit: "A1", then: "default:the owner's table, with its example" };
    writeFileSync(p.ledger, JSON.stringify(rows));
    // The mirror's ledger reads the copy with intake's rows.
    unlinkSync(join(mirror.dir, "ledger", "rows.json"));
    copyFileSync(p.ledger, join(mirror.dir, "ledger", "rows.json"));
    const edited = (await import(join(mirror.dir, "ledger", "check.ts"))) as typeof import("../../ledger/check.ts");
    // The check as it was before the edit (written beside the mirror's, so it runs once the edit is applied too).
    const before = join(mirror.dir, "ledger", "check-before-n5.ts");
    writeFileSync(before, withoutEdits(EDITS.find((f) => f.file === "ledger/check.ts")!, readFileSync(join(HARNESS, "ledger", "check.ts"), "utf8")));
    const real = (await import(before)) as typeof import("../../ledger/check.ts");
    const h = await openHarness(mirror.dir);
    const input = { raw: h.raw, targets: h.targets, limits: h.limits, registry: h.registry, exists: (x: string) => existsSync(join(YARD, x)), graph: await readGraph(HARNESS), sources: SOURCES, readings: edited.DESIGN_READINGS };
    // This test's own rows: a game started on the trunk may have its own rows waiting on stages.
    const mine = (fails: readonly string[]) => fails.filter((x) => ours.has(x.split(":")[0]!));
    expect(mine(edited.ledgerCheck(input).fails)).toEqual([]);
    expect(mine(real.ledgerCheck(input).fails)).toEqual([`${LN(2)}: is pending on 'A1', which is no unit of BUILD.md`]);
  });

  it("`yard note apply` reaches intake through `yard note`", async () => {
    const note = (await import(join(mirror.dir, "cmd", "note.ts"))) as { main(a: readonly string[]): Promise<number>; about: string };
    expect(note.about).toContain("apply is intake");
    const err = console.error;
    const said: string[] = [];
    console.error = (m: string) => void said.push(m);
    try {
      expect(await note.main(["apply", "--game", "no-such-game", "--runs", scratch])).toBe(2);
    } finally {
      console.error = err;
    }
    expect(said.join("\n")).toMatch(/^yard note apply: no run at/);
  });
});

