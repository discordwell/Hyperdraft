// A late note bound in the ledger (T1-ln12-rows and T1-census-holders, 2026-12-10). Before, `yard note` wrote the
// late-notes file alone: a maintainer's note had no ledger row, so once the stage it was placed at took it nothing held
// it (the third game's LN12); and intake bound a game's census to the game's stage, which writes no check, so those rows
// stayed pending for ever (its LN6, LN9 and LN10). On a fixture run (the probe) and copies of the ledger and carry.json.

import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { appendLateNote, readLateNotes } from "../../brief/late-notes.ts";
import { type Registry, loadRegistry, openHarness } from "../../checks/registry.ts";
import { readGraph } from "../../cmd/ledger.ts";
import { DESIGN_READINGS, ledgerCheck } from "../../ledger/check.ts";
import { JUDGE, parseHeld } from "../../ledger/held.ts";
import { type LedgerRow, parseRows } from "../../ledger/schema.ts";
import { readJournal } from "../../run/journal.ts";
import { type FixtureRun, hoursLater, runAtStop } from "../../stop/test/fixture.ts";
import { bindRow, readIntakeLog } from "../apply.ts";
import { readCarry } from "../carry.ts";

const HARNESS = join(import.meta.dirname, "..", "..");
let registry: Registry;
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
}, 60_000);
const made: FixtureRun[] = [];
afterEach(() => made.splice(0).forEach((f) => f.remove()));

/** A run at stop 1 with one maintainer's note in four parts, LN9090, and copies of the ledger and carry.json. The id is far
 * past any the live ledger holds: the fixture copies that ledger, and at LN90 it met the second game's own row of
 * that id (2026-12-10), which failed two tests here and refused a stage's end. */
function run() {
  const f = runAtStop(1);
  made.push(f);
  const ledger = join(f.root, "rows.json");
  const carry = join(f.root, "carry.json");
  copyFileSync(join(HARNESS, "ledger", "rows.json"), ledger);
  copyFileSync(join(HARNESS, "intake", "carry.json"), carry);
  appendLateNote(f.dir, "probe", { id: "LN9090", at: hoursLater(2), by: "maintainer", rule: "The lines this game is built within: a send-up, its licence, a cage, and the tone.", quote: null, mark: "instruction", binding: "kept", placed: "T3" });
  return { f, p: { dir: f.dir, ledger, carry } };
}
const rows = (ledger: string): readonly LedgerRow[] => parseRows(JSON.parse(readFileSync(ledger, "utf8"))).rows;

// The trunk's ledger, 2026-12-10: a note's row (LN25) was written from a stale copy of rows.json, and six rows HN had
// bound went back to waiting, two of them on the very check that names them (LN22, L20 on screen.map-shows-ahead). The
// ledger check listed them as "ready to bind" and passed. A row waiting on a registered check that names it fails now.
describe("a row put back to waiting on the check that holds it", () => {
  it("fails the ledger check, with the command that binds it", async () => {
    const h = await openHarness(HARNESS);
    const input = (raw: unknown) => ({ raw, targets: h.targets, limits: h.limits, registry, exists: () => true, graph: null, sources: null, readings: [] });
    const real = JSON.parse(readFileSync(join(HARNESS, "ledger", "rows.json"), "utf8")) as { id: string; holder: unknown }[];
    expect(ledgerCheck(input(real)).fails.filter((f) => f.includes("which is registered and names it"))).toEqual([]);
    const stale = real.map((r) => (r.id === "LN22" ? { ...r, holder: { kind: "pending", unit: "harness", then: "check:gate:screen.map-shows-ahead" } } : r));
    expect(ledgerCheck(input(stale)).fails).toContain('LN22: waits on check screen.map-shows-ahead, which is registered and names it: it is held, so bind it (pnpm yard note --game <game> --bind LN22 --held "check:screen.map-shows-ahead")');
  });
});

describe("--held, what holds a row", () => {
  it("reads each kind of holder, and a judge is said plainly", () => {
    expect(parseHeld("check:research.names")).toEqual({ kind: "check", id: "research.names" });
    expect(parseHeld("brief:Cage, never kill. | observation:the synthesis's worked encounter")).toEqual({ kind: "brief", line: "Cage, never kill.", observation: "the synthesis's worked encounter" });
    expect(parseHeld("judge:the story's referee")).toEqual({ kind: "none", proxy: `${JUDGE}the story's referee` });
    // A judge-held row told to the stages that judge it (harness unit HW, HW-intake).
    expect(parseHeld("judge:T2's referee and T6's referee read their stage's result against it | told:The hero is a cow.")).toEqual({ kind: "none", proxy: `${JUDGE}T2's referee and T6's referee read their stage's result against it`, told: "The hero is a cow." });
    expect(() => parseHeld("judge: | told:x")).toThrow(/says who reads it/);
    expect(parseHeld("edge:T2>T3")).toEqual({ kind: "edge", from: "T2", to: "T3" });
    expect(parseHeld("pending:harness | then:check:advisory:content.x-census")).toEqual({ kind: "pending", unit: "harness", then: "check:advisory:content.x-census" });
    expect(() => parseHeld("brief:a line with no observation")).toThrow(/observation/);
    expect(() => parseHeld("hunch:maybe")).toThrow(/no kind of holder/);
  });
});

describe("a late note bound in the ledger", () => {
  it("writes each part of a maintainer's note as its own row, held by a check, a brief line or a judge", async () => {
    const { f, p } = run();
    const at = hoursLater(3);
    bindRow({ id: "LN9090-names", game: "probe", at, held: parseHeld("check:research.names"), rule: "Its words name nothing the research's list says belongs to another work.", alone: "the probe's own list of what belongs to another work" }, p, registry);
    bindRow({ id: "LN9090-cage", game: "probe", at, held: parseHeld("brief:A fight ends in a cage. | observation:the mechanic synthesis"), carry: ["T3", "A3"], rule: "The goal is to cage, not to kill.", alone: "the probe's premise" }, p, registry);
    bindRow({ id: "LN9090-tone", game: "probe", at, held: parseHeld("judge:the story's referee"), rule: "Horror is the place, and comedy is how the hero sees it." }, p, registry);
    const mine = rows(p.ledger).filter((r) => r.id.startsWith("LN9090"));
    // A part with no reason it is the probe's alone is every game's lesson (BRIEF 5.27).
    expect(mine.map((r) => [r.id, r.scope, r.alone, r.mark, r.binding, r.holder.kind, r.date])).toEqual([
      ["LN9090-names", "game:probe", "the probe's own list of what belongs to another work", "instruction", "kept", "check", hoursLater(2).slice(0, 10)],
      ["LN9090-cage", "game:probe", "the probe's premise", "instruction", "kept", "brief", hoursLater(2).slice(0, 10)],
      ["LN9090-tone", "every-game", undefined, "instruction", "kept", "none", hoursLater(2).slice(0, 10)],
    ]);
    expect(readCarry(p.carry)["LN9090-cage"]).toEqual(["T3", "A3"]);
    expect(readIntakeLog(f.dir).map((e) => [e.kind, e.rows[0], e.before])).toEqual([["bind", "LN9090-names", "no row"], ["bind", "LN9090-cage", "no row"], ["bind", "LN9090-tone", "no row"]]);
    expect(readJournal(f.dir).filter((r) => String(r.key).startsWith("bind|")).length).toBe(3);
    // The ledger reads them, and research.names holds its game's row (Check.gameRows).
    const h = await openHarness(HARNESS);
    const withRows = await loadRegistry({ dir: HARNESS, rows: rows(p.ledger), targets: h.targets });
    expect(withRows.checks.get("research.names")?.rows).toContain("LN9090-names");
    const report = ledgerCheck({ raw: JSON.parse(readFileSync(p.ledger, "utf8")), targets: h.targets, limits: h.limits, registry: withRows, exists: () => true, graph: await readGraph(HARNESS), sources: null, readings: DESIGN_READINGS });
    expect(report.fails.filter((x) => x.startsWith("LN9090"))).toEqual([]);
  });

  it("rebinds a row intake left waiting on a stage for a check, keeping its mark, rule and quote; run twice it changes nothing", () => {
    const { f, p } = run();
    const raw = JSON.parse(readFileSync(p.ledger, "utf8")) as Record<string, unknown>[];
    raw.push({ id: "LN9090", date: "2026-12-10", quote: "abilities from the videos, maybe not all", rule: "The hero's abilities send up the videos, most of them.", mark: "guideline", binding: "loose", scope: "game:probe", alone: "the probe's hero", holder: { kind: "pending", unit: "T1", then: "check:advisory:words.abilities-census" }, proposed: [] });
    writeFileSync(p.ledger, JSON.stringify(raw));
    const held = parseHeld("brief:Most abilities send up a format. | observation:the pool's set designs list each ability's format");
    const out = bindRow({ id: "LN9090", game: "probe", at: hoursLater(3), held }, p, registry);
    expect(out.before?.holder).toEqual({ kind: "pending", unit: "T1", then: "check:advisory:words.abilities-census" });
    expect(out.row).toMatchObject({ mark: "guideline", binding: "loose", quote: "abilities from the videos, maybe not all", rule: "The hero's abilities send up the videos, most of them.", scope: "game:probe", alone: "the probe's hero", holder: held });
    expect(readCarry(p.carry)["LN9090"]).toEqual(["T3"]); // its note is placed at T3
    const before = readFileSync(p.ledger, "utf8");
    bindRow({ id: "LN9090", game: "probe", at: hoursLater(4), held }, p, registry);
    expect(readFileSync(p.ledger, "utf8")).toBe(before);
    expect(readIntakeLog(f.dir).filter((e) => e.kind === "bind").length).toBe(1);
  });

  it("refuses what the ledger would not read, and writes nothing", () => {
    const { p } = run();
    const before = readFileSync(p.ledger, "utf8");
    const bind = (id: string, held: string, more: { mark?: "guideline"; rule?: string } = {}) => () => bindRow({ id, game: "probe", at: hoursLater(3), held: parseHeld(held), rule: "A rule of one sentence.", ...more }, p, registry);
    expect(bind("LN9091", "judge:x")).toThrow(/no late note LN9091/);
    expect(bind("LN9090-a", "check:research.nothing")).toThrow(/no check research.nothing is registered/);
    expect(bind("LN9090-a", "check:research.tags")).toThrow(/holds no game's rows/);
    expect(bind("LN9090-a", "check:research.names", { mark: "guideline" })).toThrow(/a loose row never gets a gate/);
    expect(bind("LN9090-a", "pending:T2 | then:check:advisory:content.x-census")).toThrow(/a stage of a game writes no check/);
    expect(bind("LN9090-a", "stop:Somewhere")).toThrow(/no part of the stop page/);
    expect(readFileSync(p.ledger, "utf8")).toBe(before);
  });
});

describe("`yard note`", () => {
  const call = async (args: readonly string[]) => {
    const { main } = await import("../../cmd/note.ts");
    const out: string[] = [];
    const { log, error } = console;
    console.log = (m: string) => void out.push(m);
    console.error = (m: string) => void out.push(m);
    try {
      return { code: await main(args), out: out.join("\n") };
    } finally {
      console.log = log;
      console.error = error;
    }
  };

  it("writes a note with a mark to the ledger with its holder, refuses one with no holder, and says when a note has no row", async () => {
    const { f, p } = run();
    const common = ["--game", "probe", "--runs", f.runs, "--ledger", p.ledger, "--carry-file", p.carry, "--by", "maintainer", "--now", hoursLater(5)];
    const refused = await call([...common, "--held", "judge:the referee", "Every cage has a door the hero can open."]);
    expect([refused.code, refused.out]).toEqual([2, "yard note: --held binds a row, which needs its --mark"]);
    expect((await call([...common, "--mark", "instruction", "--held", "hunch:x", "A rule."])).code).toBe(2);
    expect(readLateNotes(f.dir).map((n) => n.id)).toEqual(["LN9090"]);
    const bound = await call([...common, "--mark", "instruction", "--held", "judge:the mechanic's referee", "Every cage has a door the hero can open."]);
    expect(bound.code).toBe(0);
    expect(bound.out).toContain("LN9091 written to the ledger: instruction, kept, every game's lesson; held by a judge, no check: the mechanic's referee");
    expect(rows(p.ledger).find((r) => r.id === "LN9091")?.rule).toBe("Every cage has a door the hero can open.");
    const bare = await call([...common, "--mark", "instruction", "A note for the next stage alone."]);
    expect(bare.out).toContain("LN9092 has no ledger row: nothing holds it once the stage it is placed at takes it. To hold it: pnpm yard note --game probe --bind LN9092 --held");
    expect(rows(p.ledger).some((r) => r.id === "LN9092")).toBe(false);
    const part = await call([...common, "--bind", "LN9090-door", "--held", "judge:the referee", "A cage's door opens from outside only."]);
    expect([part.code, part.out]).toEqual([0, "LN9090-door written to the ledger: instruction, kept, every game's lesson; held by a judge, no check: the referee"]);
    const alone = await call([...common, "--bind", "LN9090-lock", "--held", "judge:the referee", "--alone", "the probe's own cage", "A cage locks with the hero's key."]);
    expect([alone.code, alone.out]).toEqual([0, "LN9090-lock written to the ledger: instruction, kept, game:probe alone (the probe's own cage); held by a judge, no check: the referee"]);
  });

  // BRIEF 5.27 (row LN20): the third game's LN13 and LN14 were a maintainer's late notes that carried the second game's
  // scaling words into the third by hand, with no ledger row, so no later game had them. The owner's words a maintainer
  // files have no place but an every-game row.
  it("files the owner's words a maintainer carries as an every-game row, and nowhere else", async () => {
    const { f, p } = run();
    const common = ["--game", "probe", "--runs", f.runs, "--ledger", p.ledger, "--carry-file", p.carry, "--by", "maintainer", "--now", hoursLater(5)];
    const ledger = readFileSync(p.ledger, "utf8");
    // LN13's words as they were filed: a note alone, citing the owner, with no quote.
    const ln13 = "Each mechanic draft names its routes to breaking the game and what each asks the player to arrange (the owner, 2026-12-10, on the second game: more than one way, each arranged).";
    const quote = "You want the player to feel like they're breaking the game a little bit but you want them to have more than one way of doing that.";
    for (const [args, said] of [
      [[ln13], /this note cites the owner: name the ledger row that holds his words by its id, or give his words with --quote/],
      [["--quote", quote, ln13], /carries the owner's words is an every-game ledger row: give --mark and --held/],
      [["--quote", quote, "--mark", "instruction", "--held", "judge:the mechanic's referee", "--alone", "the probe's own scaling", ln13], /they reach one game alone only through intake/],
      [["--mark", "instruction", "--alone", "the probe's own", "A rule."], /--alone gives a ledger row's reason: give --mark and --held too/],
    ] as const) {
      const r = await call([...common, ...args]);
      expect([r.code, r.out]).toEqual([2, expect.stringMatching(said)]);
    }
    expect(readLateNotes(f.dir).map((n) => n.id)).toEqual(["LN9090"]);
    expect(readFileSync(p.ledger, "utf8")).toBe(ledger);
    const filed = await call([...common, "--quote", quote, "--mark", "instruction", "--held", "judge:the mechanic's referee", ln13.replace(/ \(the owner.*$/, ".")]);
    expect(filed.code).toBe(0);
    expect(rows(p.ledger).find((r) => r.id === "LN9091")).toMatchObject({ scope: "every-game", quote });
    // A maintainer's own note about this run, with no words of the owner's, is still a late note alone.
    expect((await call([...common, "Round three's work is the referee's five findings."])).code).toBe(0);
  });
  // Harness unit HR-C (2026-12-10): a new check names the row it holds, and the registry refuses it until the row is in
  // the ledger, so `yard note --held check:<the new check>` refused to write that very row ("no check ... is
  // registered") and the row was written by hand. The row a check waits for alone is written now; a check refused for
  // anything else is still refused, with why.
  it("writes the row a new check waits for, and refuses a check refused for anything else", () => {
    const { p } = run();
    const waiting = (reason: string): Registry => ({ ...registry, refused: [...registry.refused, { file: "research/new-one.check.ts", id: "research.new-one", reason }] });
    const bind = (reg: Registry) => bindRow({ id: "LN9090-new", game: "probe", at: hoursLater(3), held: parseHeld("check:research.new-one"), rule: "A rule of one sentence." }, p, reg);
    expect(() => bind(waiting("has no plant (every check has a defect made on purpose that it must catch, DESIGN 3.3)"))).toThrow(/no check research.new-one is registered \(.*\); it is refused: has no plant/);
    expect(rows(p.ledger).some((r) => r.id === "LN9090-new")).toBe(false);
    expect(bind(waiting("names row LN9090-new, which is not in rows.json")).row).toMatchObject({ id: "LN9090-new", holder: { kind: "check", id: "research.new-one" } });
    expect(rows(p.ledger).find((r) => r.id === "LN9090-new")?.holder).toEqual({ kind: "check", id: "research.new-one" });
  });

  // The last merges (harness unit HR-C): harness-HP.md's command list wrote two maintainer's steps for the beast's T3 and
  // T7 as `pnpm yard note --game beast --placed T3 "..."`, and `--by` defaulted to the owner, so the run's late notes
  // hold them as his words. There is no default now: a note with no --by is refused, and its command printed whole.
  it("refuses a note that does not say whose it is, printing its command whole, and writes nothing", async () => {
    const { f, p } = run();
    const args = ["--game", "probe", "--runs", f.runs, "--ledger", p.ledger, "--carry-file", p.carry, "--now", hoursLater(5), "--placed", "T3", "Record the scenes' readings before T7's gate."];
    const refused = await call(args);
    expect(refused.code).toBe(2);
    expect(refused.out).toMatch(/^yard note: say whose note this is with --by: --by maintainer for yours .* There is no default: it was the owner, .*; nothing was written$/);
    expect(refused.out).toContain(`Yours, made whole: pnpm yard note --game probe --by maintainer --runs ${f.runs} --ledger ${p.ledger} --carry-file ${p.carry} --now ${hoursLater(5)} --placed T3 "Record the scenes' readings before T7's gate."`);
    expect(readLateNotes(f.dir).map((n) => n.id)).toEqual(["LN9090"]);
    const whole = await call([...args.slice(0, 2), "--by", "maintainer", ...args.slice(2)]);
    expect(whole.code).toBe(0);
    expect(readLateNotes(f.dir).map((n) => [n.id, n.by])).toEqual([["LN9090", "maintainer"], ["LN9091", "maintainer"]]);
  });

  // Harness unit HR-C: L141 and L142, told at A1 while they waited, were bound to the core's scry, and their carry
  // entries stayed, which the stage binding of brief lines refuses. A told row bound to a default drops its entry.
  it("drops the carry entry of a told row bound to a default, and keeps a check's", () => {
    const { p } = run();
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(3), held: parseHeld("pending:harness | then:check:advisory:content.x-census | told:Every fight ends in a cage."), carry: ["A1"], rule: "The goal is to cage, not to kill.", alone: "the probe's premise" }, p, registry);
    expect(readCarry(p.carry)["LN9090-cage"]).toEqual(["A1"]);
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(4), held: parseHeld("default:packages/core/src/engine/scry.ts | example:a cage closes") }, p, registry);
    expect(readCarry(p.carry)["LN9090-cage"]).toBeUndefined();
    bindRow({ id: "LN9090-names", game: "probe", at: hoursLater(3), held: parseHeld("pending:harness | then:check:gate:research.names | told:No borrowed names."), carry: ["T2"], rule: "Its words name nothing another work owns.", alone: "the probe's list" }, p, registry);
    bindRow({ id: "LN9090-names", game: "probe", at: hoursLater(4), held: parseHeld("check:research.names") }, p, registry);
    expect(readCarry(p.carry)["LN9090-names"]).toEqual(["T2"]);
  });


  it("keeps a rebound brief line's stages when none are named", () => {
    const { p } = run();
    const held = parseHeld("brief:A fight ends in a cage. | observation:the mechanic synthesis");
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(3), held, carry: ["T3", "A3"], rule: "The goal is to cage, not to kill.", alone: "the probe's premise" }, p, registry);
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(4), held: parseHeld("brief:Every fight ends in a cage. | observation:the mechanic synthesis") }, p, registry);
    expect(readCarry(p.carry)["LN9090-cage"]).toEqual(["T3", "A3"]);
  });

  // The HN check (2026-12-10): binding the rows the new checks hold dropped the second reading of L53 and L126. A new
  // holder settles what holds a row, not how it is read; only the owner's one-word change settles a reading.
  it("keeps a rebound row's other reading", () => {
    const { p } = run();
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(3), held: parseHeld("judge:the mechanic's referee"), rule: "The goal is to cage, not to kill.", alone: "the probe's premise" }, p, registry);
    const other = "Kill, if the cage is a jail and not a zoo.";
    const raw = JSON.parse(readFileSync(p.ledger, "utf8")) as Record<string, unknown>[];
    writeFileSync(p.ledger, JSON.stringify(raw.map((r) => (r["id"] === "LN9090-cage" ? { ...r, otherReading: other } : r))));
    bindRow({ id: "LN9090-cage", game: "probe", at: hoursLater(4), held: parseHeld("check:research.names") }, p, registry);
    expect(rows(p.ledger).find((r) => r.id === "LN9090-cage")).toMatchObject({ holder: { kind: "check", id: "research.names" }, otherReading: other });
  });

  // The HL check (2026-12-10): a note whose holder read but which the ledger refused (a check not registered, a gate on
  // a loose row, a game's stage as the unit a check waits on) was appended to late-notes.md first, then refused with
  // exit 2. Running stages read a note with no row, and the corrected command appended the same note again.
  it("refuses a note whose holder the ledger would not take before it writes the note, so the corrected command writes it once", async () => {
    const { f, p } = run();
    const common = ["--game", "probe", "--runs", f.runs, "--ledger", p.ledger, "--carry-file", p.carry, "--by", "maintainer", "--now", hoursLater(5)];
    const ledger = readFileSync(p.ledger, "utf8");
    const journal = readJournal(f.dir).length;
    const rule = "Every cage has a door the hero can open.";
    for (const [mark, held, said] of [
      ["instruction", "check:research.nothing", /no check research\.nothing is registered/],
      ["instruction", "pending:T3 | then:check:advisory:content.door-census", /a stage of a game writes no check: LN9091 cannot wait on T3/],
      ["guideline", "check:research.names", /LN9091 is loose, and research\.names is a gate/],
      // Told meanwhile, and carried to no stage (BRIEF 5.27, HO 2026-12-10).
      ["instruction", "pending:harness | then:check:advisory:content.door-census", /LN9091 is told to the briefs of the stages it bears on until its check is built: give --carry/],
    ] as const) {
      const r = await call([...common, "--mark", mark, "--held", held, rule]);
      expect(r.code).toBe(2);
      expect(r.out).toMatch(said);
      expect(r.out).toMatch(/nothing was written$/);
      expect(r.out).not.toContain("appended");
    }
    expect(readLateNotes(f.dir).map((n) => n.id)).toEqual(["LN9090"]);
    expect(readJournal(f.dir).length).toBe(journal);
    expect(readFileSync(p.ledger, "utf8")).toBe(ledger);
    const fixed = await call([...common, "--mark", "instruction", "--held", "pending:harness | then:check:advisory:content.door-census", "--carry", "T3,A3", rule]);
    expect(fixed.code).toBe(0);
    expect(readLateNotes(f.dir).map((n) => n.id)).toEqual(["LN9090", "LN9091"]);
    expect(rows(p.ledger).find((r) => r.id === "LN9091")?.holder).toEqual({ kind: "pending", unit: "harness", then: "check:advisory:content.door-census", told: rule });
    expect(readCarry(p.carry)["LN9091"]).toEqual(["T3", "A3"]);
  });
});
