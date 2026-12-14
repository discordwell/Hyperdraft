// What an open item waits on (state.ts placeOpen, afterGate). The second game's slice, 2026-12-09: a fixer left items open
// that only another lane, the harness or the band loop could fix, and each still opened another look-fix round. The
// HG check's finding 5 had the runner read the item's words for ask ids; the HH check's finding 2 showed that misreads
// both ways. Now an item says it by two fields the shapes require: `ask` (filed asks' ids) and `band` (a band check's
// id). Both empty, it is the lane's own. The words are never read for an id.

import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import type { GateInput, RunState } from "../run/state.ts";
import { ASKS_HOLD, BLOCKS_PLAY, Tx, afterGate, initState, noteExcuses, parseResult, placeOpen } from "../run/state.ts";
import { DUTIES } from "../brief/roles.ts";
import { commonText } from "../brief/shapes.ts";
import type { VerdictFile } from "../run/verdict.ts";

const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
const ID = "T7";
type Filed = readonly { readonly id: string; readonly status: string; readonly to?: string }[];

/** A gate with every gate check green; `band` set, `art.screens` fails on that many composed screens, or is not read. */
function verdicts(band: number | null | "untrusted"): VerdictFile {
  const screens = band === "untrusted" ? { check: "art.screens", state: "untrusted", examined: 20, evidence: "its record names no card" } : band === null ? { check: "art.screens", state: "pass", examined: 20, evidence: "ok" } : { check: "art.screens", state: "fail", examined: 20, evidence: `${band} of 20 out`, faults: Array.from({ length: band }, (_, i) => ({ code: "art.busy", message: `screen ${i}` })) };
  return { game: "x", ran: { stage: ID }, at: run.created, classes: { "screen.glyphs": "gate", "art.screens": "band" }, verdicts: [{ check: "screen.glyphs", state: "pass", examined: 5, evidence: "ok" }, screens], refused: [] } as unknown as VerdictFile;
}

const FILED: Filed = [
  { id: "T7-card-name-ink", status: "open" },
  { id: "T7-unread-chip", status: "closed" },
];

async function gate(open: readonly Record<string, unknown>[], o: { filed?: Filed; band?: number | null | "untrusted"; look?: number; bandRounds?: number; notes?: readonly string[] } = {}): Promise<{ readonly s: RunState; readonly t: Tx }> {
  const s = initState(run, run.created);
  const st = s.stages[ID]!;
  st.status = "running";
  st.loop.look = o.look ?? 0;
  st.loop.band = o.bandRounds ?? 0;
  const t = new Tx("2026-12-09T01:00:00.000Z");
  const input: GateInput = { run, id: ID, file: verdicts(o.band ?? null), gateError: null, results: [parseResult({ open })], asks: [], filed: o.filed ?? FILED, ...(o.notes ? { notes: o.notes } : {}), lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
  await afterGate(s, t, input);
  return { s, t };
}

describe("an open item's fields", () => {
  it("reads `ask` as one id or a list, and `band` as a check's id", () => {
    const [a, b, c] = parseResult({ open: [
      { what: "titles cut", worst: 2, ask: "T7-card-name-ink", band: "" },
      { what: "x", worst: 2, ask: ["T7-a-b", "T7-c"], band: "" },
      { what: "y", worst: 2, ask: [], band: "art.screens" },
    ] }).open;
    expect([a!.asks, a!.band]).toEqual([["T7-card-name-ink"], null]);
    expect(b!.asks).toEqual(["T7-a-b", "T7-c"]);
    expect([c!.asks, c!.band]).toEqual([[], "art.screens"]);
  });

  it("never reads an id from the words: an item that names an ask in them, with its fields empty, is the lane's own", async () => {
    const [d] = parseResult({ open: [{ what: "titles cut at 1024 until ask `T7-card-name-ink` lands", worst: 2, ask: [], band: "" }] }).open;
    expect(d!.asks).toEqual([]);
    const { s } = await gate([{ what: "titles cut at 1024 until ask `T7-card-name-ink` lands", worst: 2, ask: [], band: "" }]);
    expect([s.stages[ID]!.round, s.stages[ID]!.role]).toEqual([2, "look-fix"]);
  });

  it("reads a result written before the fields existed as the lane's own", () => {
    const [d] = parseResult({ open: [{ what: "art.screens (band) out on 11 of 20; ask T7-tip-nested", worst: 2 }] }).open;
    expect([d!.asks, d!.band]).toEqual([[], null]);
  });
});

describe("an item that waits on asks", () => {
  it("opens no round while its ask is filed and open, and is listed with it", async () => {
    const { s, t } = await gate([{ what: "card titles cut at 1024", worst: 2, ask: ["T7-card-name-ink"], band: "" }]);
    expect([s.stages[ID]!.round, s.stages[ID]!.status, s.stages[ID]!.outcome]).toEqual([1, "done", "listed"]);
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
    expect(t.rows.some((r) => r.key === `listed|waiting|${ID}|r1`)).toBe(true);
  });

  it("goes round once one of its asks is answered; the waiting one is listed beside", async () => {
    const { s } = await gate([
      { what: "card titles cut at 1024", worst: 2, ask: ["T7-card-name-ink"], band: "" },
      { what: "a hidden intent drawn as nothing", worst: 2, ask: ["T7-unread-chip", "T7-card-name-ink"], band: "" },
      { what: "the wolves touch", worst: 1, ask: [], band: "" },
    ]);
    expect([s.stages[ID]!.round, s.stages[ID]!.role, s.stages[ID]!.loop.look]).toEqual([2, "look-fix", 1]);
    expect(s.stages[ID]!.why).toBe("2 defects still open: a hidden intent drawn as nothing; the wolves touch");
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
  });

  it("fails the round for an ask never filed", async () => {
    const { s } = await gate([{ what: "the plate's shield words", worst: 2, ask: ["T7-plate-words"], band: "" }]);
    // A fix round, counted as the gate's failure and not as a look round.
    expect([s.stages[ID]!.round, s.stages[ID]!.loop.fix, s.stages[ID]!.loop.look]).toEqual([2, 1, 0]);
    expect(s.stages[ID]!.why).toBe("open items name what is not there: the plate's shield words (names ask T7-plate-words, which is not filed)");
  });
});

describe("an item that is a band's own fault", () => {
  const SCREENS = "art.screens (band) is out on 14 of 20 composed screens (round 3: 13). The figure band is over at 1024 on the Fell, the Hall and the Salt, and Hall-8 holds too few hues; the shell's dashed unread stamp adds a little. This is the band round's work.";

  it("opens no look round: the band loop takes it once, with the fixer's words", async () => {
    const { s } = await gate([{ what: SCREENS, worst: 2, ask: [], band: "art.screens" }, { what: "a second item on the same band", worst: 1, ask: [], band: "art.screens" }], { band: 14, look: 2 });
    const st = s.stages[ID]!;
    expect([st.round, st.role, st.loop.look, st.loop.band]).toEqual([2, "band", 2, 1]);
    expect(st.why).toBe(`bands open: art.screens 14 out (the fixer: ${SCREENS} / a second item on the same band)`);
    expect(st.listed.defects).toEqual([]);
  });

  it("at the band's ceiling is listed with the band, the fixer's words beside it", async () => {
    const { s } = await gate([{ what: SCREENS, worst: 2, ask: [], band: "art.screens" }], { band: 14, bandRounds: 3 });
    const st = s.stages[ID]!;
    expect([st.status, st.outcome]).toEqual(["done", "listed"]);
    expect(st.listed.bands).toEqual([`art.screens: 14 out (the fixer: ${SCREENS})`]);
    expect(st.listed.defects).toEqual([]);
  });

  // HI check (2026-12-09): a fixer names the band that failed at the gate before its round; when the round's work, or
  // the records the gate makes again, bring the band in, the item is settled by the gate's own reading. It failed the
  // round, so a band round that brought its band in opened a fix round on nothing.
  it("is settled when its band passed at this gate: no round, a row in the journal", async () => {
    const passed = await gate([{ what: "busy screens", worst: 2, ask: [], band: "art.screens" }], { band: null, bandRounds: 1 });
    const st = passed.s.stages[ID]!;
    expect([st.round, st.status, st.outcome, st.loop.fix, st.loop.look]).toEqual([1, "done", "passed", 0, 0]);
    expect(st.listed.defects).toEqual([]);
    expect(passed.t.rows.find((r) => r.key === `settled|${ID}|r1`)).toMatchObject({ settled: [{ what: "busy screens", band: "art.screens" }] });
    const withOwn = await gate([{ what: "busy screens", worst: 2, ask: [], band: "art.screens" }, { what: "the wolves touch", worst: 1, ask: [], band: "" }], { band: null });
    expect([withOwn.s.stages[ID]!.round, withOwn.s.stages[ID]!.role, withOwn.s.stages[ID]!.why]).toEqual([2, "look-fix", "1 defect still open: the wolves touch"]);
  });

  it("fails the round when it names a check that is no band, or asks beside a band", async () => {
    const gateCheck = await gate([{ what: "glyphs", worst: 2, ask: [], band: "screen.glyphs" }], { band: 14 });
    expect(gateCheck.s.stages[ID]!.why).toBe("open items name what is not there: glyphs (names band screen.glyphs, which is not a band check at this stage)");
    const both = await gate([{ what: "busy screens and a stamp", worst: 2, ask: ["T7-card-name-ink"], band: "art.screens" }], { band: 14 });
    expect(both.s.stages[ID]!.why).toBe("open items name what is not there: busy screens and a stamp (names both asks and a band: one defect an item, unless every ask is to the harness)");
  });
});

// Regression (harness unit HW, gap 1; the third game's T5, 2026-12-13): a failed band whose open faults were the
// harness's reading (asks to the harness) opened band rounds no lane could pass. Such an item names the band beside its
// asks to the harness; a failed band whose every item is such holds the stage at its gate, with no round counted.
describe("a failed band that waits on asks to the harness", () => {
  const TO: Filed = [
    { id: "T7-reading", status: "open", to: "harness" },
    { id: "T7-other-reading", status: "open", to: "harness" },
    { id: "T7-answered", status: "closed", to: "harness" },
    { id: "T7-a-lane", status: "open", to: "graphics" },
  ];
  const item = { what: "the screens read busy until the harness reads the stamp", worst: 2, ask: ["T7-reading"], band: "art.screens", fault: ["art.busy"] };

  it("holds the stage at its gate: no round, no band round counted, the band and its asks recorded", async () => {
    const { s, t } = await gate([item, { ...item, what: "a second", ask: ["T7-other-reading", "T7-reading"] }], { filed: TO, band: 14 });
    const st = s.stages[ID]!;
    expect([st.round, st.hold, st.loop.band, st.loop.fix, st.loop.look, st.outcome]).toEqual([1, ASKS_HOLD, 0, 0, 0, null]);
    expect(st.waitsOn).toEqual({ round: 1, bands: ["art.screens"], asks: ["T7-reading", "T7-other-reading"], since: t.at });
    expect(t.rows.some((r) => r.key === `held-asks|${ID}|r1`)).toBe(true);
    expect(st.listed.defects).toEqual([`${item.what} (waits on ask T7-reading, band art.screens)`, "a second (waits on ask T7-other-reading, T7-reading, band art.screens)"]);
  });

  it("opens the band round where the band also has an item of the lane's own, or an ask is answered", async () => {
    const own = await gate([item, { what: "the figure band is over", worst: 2, ask: [], band: "art.screens" }], { filed: TO, band: 14 });
    expect([own.s.stages[ID]!.round, own.s.stages[ID]!.role, own.s.stages[ID]!.hold]).toEqual([2, "band", null]);
    const answered = await gate([{ ...item, ask: ["T7-answered"] }], { filed: TO, band: 14 });
    expect([answered.s.stages[ID]!.round, answered.s.stages[ID]!.role]).toEqual([2, "band"]);
    expect(answered.s.stages[ID]!.why).toContain(`(the fixer: ${item.what})`);
  });

  // The HW check's "not held" 3 (harness unit HX, HW-NH3): the hold trusted the items, so a band fault no item named
  // waited on asks that could not mend it. Here the band read two kinds of fault, and the fixer's item names one.
  it("opens the band round at once for a fault of the band that no item waiting on the harness names", async () => {
    const two = (n: number): VerdictFile => {
      const v = verdicts(n);
      const screens = v.verdicts[1]!;
      return { ...v, verdicts: [v.verdicts[0]!, { ...screens, faults: [...screens.faults!.slice(0, 1), { code: "art.clip", path: "hand", message: "a card clipped", row: null, fix: null }] }] } as VerdictFile;
    };
    const s = initState(run, run.created);
    s.stages[ID]!.status = "running";
    const t = new Tx("2026-12-09T01:00:00.000Z");
    await afterGate(s, t, { run, id: ID, file: two(2), gateError: null, results: [parseResult({ open: [item] })], asks: [], filed: TO, lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" });
    const st = s.stages[ID]!;
    expect([st.round, st.role, st.hold]).toEqual([2, "band", null]);
    expect(st.why).toContain("art.screens's art.clip hand, which no item that waits on the harness names");
    // Named by code and path, the same band holds.
    const s2 = initState(run, run.created);
    s2.stages[ID]!.status = "running";
    await afterGate(s2, new Tx("2026-12-09T01:00:00.000Z"), { run, id: ID, file: two(2), gateError: null, results: [parseResult({ open: [{ ...item, fault: ["art.busy", "art.clip hand"] }] })], asks: [], filed: TO, lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" });
    expect([s2.stages[ID]!.round, s2.stages[ID]!.hold]).toEqual([1, ASKS_HOLD]);
  });

  it("fails the round for an ask to a lane beside the band: one defect an item", async () => {
    const { s } = await gate([{ ...item, ask: ["T7-a-lane"] }], { filed: TO, band: 14 });
    expect(s.stages[ID]!.why).toContain("names both asks and a band: one defect an item, unless every ask is to the harness");
  });

  it("at the band's ceiling lists the band as before: the run goes on", async () => {
    const { s } = await gate([item], { filed: TO, band: 14, bandRounds: 3 });
    const st = s.stages[ID]!;
    expect([st.status, st.outcome, st.hold]).toEqual(["done", "listed", null]);
    expect(st.listed.defects).toEqual([`${item.what} (waits on ask T7-reading, band art.screens)`]);
  });

  it("is settled once the band passes, whatever its asks", async () => {
    const { s } = await gate([{ ...item, ask: ["T7-answered"] }], { filed: TO, band: null });
    expect([s.stages[ID]!.status, s.stages[ID]!.outcome]).toEqual(["done", "passed"]);
  });
});

// Regression (the third game's slice, 2026-12-11): a band the gate could not read, named beside the open ask it cannot
// be read without, is one defect. It failed the round as "both on one item" and opened a fix round on nothing.
describe("a band this gate could not read, waiting on an ask", () => {
  const item = { what: "the band reads the pack as untrusted until the harness names the card", worst: 3, ask: ["T7-card-name-ink"], band: "art.screens" };

  it("waits with its ask and opens no round", async () => {
    const { s } = await gate([item], { band: "untrusted" });
    const st = s.stages[ID]!;
    expect([st.round, st.status, st.outcome]).toEqual([1, "done", "listed"]);
    expect(st.listed.defects).toEqual([`${item.what} (waits on ask T7-card-name-ink)`]);
  });

  // Regression (the second game's slice, 2026-12-11): the band passed, and the item said the check behind it cannot see
  // the defect until the harness is mended. It failed the round as "both on one item" and opened a round on nothing.
  it("waits the same way when the band passed and the item says its check cannot see the defect", async () => {
    const { s } = await gate([item], { band: null });
    const st = s.stages[ID]!;
    expect([st.round, st.status]).toEqual([1, "done"]);
    expect(st.listed.defects).toEqual([`${item.what} (waits on ask T7-card-name-ink)`]);
  });

  it("still fails the round when the band was read and failed, or the ask is answered", async () => {
    const failed = await gate([item], { band: 14 });
    expect(failed.s.stages[ID]!.why).toBe(`open items name what is not there: ${item.what} (names both asks and a band: one defect an item, unless every ask is to the harness)`);
    const answered = await gate([{ ...item, ask: ["T7-unread-chip"] }], { band: "untrusted" });
    expect(answered.s.stages[ID]!.why).toContain("names both asks and a band");
  });
});

// Regression (the third game's slice, 2026-12-11): a maintainer's note said round 4 "does one thing", and its fixer left
// about twenty of the lookers' findings "Not taken (LN42)" on the stage's last look round, so the stage closed with them
// listed (runs/beast/results/T5/r4/p0). A note adds work to a round and never narrows it: an item that gives one as its
// reason names a reason that is not there, and fails the round as an unfiled ask does.
describe("a late note never excuses a finding", () => {
  const NOTES = ["LN27", "LN37", "LN42", "LN48", "LN108", "LN110"];
  // The live rounds' items, word for word: each gives a note as its reason for leaving the finding.
  const EXCUSES = [
    "S21 (looker-screen): a fight can go on for ever with no control that ends it (stays-arm burst loop past every bar the deck can raise). Not taken: LN42 confines round 4 to the routes.",
    "S23 (looker-screen): when the door will lock at the press the menu still offers 'hold the door'. Not taken (LN42).",
    "M7 (first-timer, LN74 data): the last boss cost a new player's two winning decks 0 and 1 health. Not taken (LN42).",
    "The Fell is easier for the reference player with the new starter: 8.2 health a fight against 15.7, 100% won, and some fights won on turn 1. Not re-sized here, since LN27 limits the change and O4 is A3's.",
    "The smith is all forge: with every edge worked it wins 98.0% of Hard runs with no card taken, so promise 34 fails for it (LN110 sends it to A2's tuning).",
    "12 of 65 figures lose their outline on their ground in the composed screens; left because LN48 sends the figures to a new look at the style stage",
  ];
  // Items that name a note as the work still open, or in passing: no excuse.
  const NAMES_ONLY = [
    "LN37 (1): a deck of only quiet bars and Block is read, not settled; more than one answer is for the next T5 round.",
    "LN37 (4) / r1 O1: each route deck was not read again this round beside the strongest plain decks of its size.",
    "The fight page still draws a built Light the Room as a light that keeps its block (LN108). Since F2 it leaves its block after its Work.",
    "The hundred days give nothing the strongest plain deck does not: its scalers are dead until a thing is held.",
  ];

  it("reads the note an item gives as its reason, and none where it names a note as the work", () => {
    expect(EXCUSES.map((w) => noteExcuses(w, NOTES))).toEqual([["LN42"], ["LN42"], ["LN42"], ["LN27"], ["LN110"], ["LN48"]]);
    expect(NAMES_ONLY.map((w) => noteExcuses(w, NOTES))).toEqual([[], [], [], []]);
    // Only the game's own notes: LN74 is another game's here.
    expect(noteExcuses("M7: the last boss is soft. Not taken (LN74).", NOTES)).toEqual([]);
  });

  it("fails the round on the stage's last look round, where the items were listed: a fix round takes them", async () => {
    const items = [
      { what: EXCUSES[0], worst: 3, ask: [], band: "" },
      { what: EXCUSES[1], worst: 2, ask: [], band: "" },
      { what: "The hundred days give nothing a plain deck does not.", worst: 3, ask: [], band: "" },
    ];
    const { s } = await gate(items, { look: 3, notes: NOTES });
    const st = s.stages[ID]!;
    expect([st.round, st.status, st.role, st.loop.fix, st.loop.look]).toEqual([2, "pending", "look-fix", 1, 3]);
    expect(st.why).toBe(`open items name what is not there: ${EXCUSES[0]} (gives late note LN42 as its reason: a note adds work to a round and never excuses a finding, so take it); ${EXCUSES[1]} (gives late note LN42 as its reason: a note adds work to a round and never excuses a finding, so take it)`);
    expect(st.listed.defects).toEqual([]);
  });

  // The HT check (2026-12-11): the same excuse in other words a fixer may write, each read past the first list.
  it("reads the excuse in other words too", () => {
    const OTHER = [
      "S21: a fight can go on for ever. Out of scope for this round per LN42.",
      "S21: a fight can go on for ever. Not addressed this round (LN42).",
      "S21: a fight can go on for ever. Per LN42 this round does one thing: the routes.",
      "S21: a fight can go on for ever. LN42 says this round only reads the routes.",
      "S21: a fight can go on for ever. Waiting on LN42's routes work first.",
    ];
    expect(OTHER.map((w) => noteExcuses(w, NOTES))).toEqual(OTHER.map(() => ["LN42"]));
    expect(NAMES_ONLY.map((w) => noteExcuses(w, NOTES))).toEqual([[], [], [], []]);
  });

  it("goes as before for an item that names a note only as its work", async () => {
    const { s } = await gate([{ what: NAMES_ONLY[0], worst: 2, ask: [], band: "" }], { look: 3, notes: NOTES });
    expect([s.stages[ID]!.status, s.stages[ID]!.outcome, s.stages[ID]!.listed.defects]).toEqual(["done", "listed", [NAMES_ONLY[0]]]);
  });
});

// Regression (the third game's slice, 2026-12-11): S21, a fight neither side can finish, was open at the last look round
// and the stage closed with it listed among ordinary defects. The ceiling row said "A defect that blocks play is a
// gate", and nothing made it one.
describe("a defect that blocks play", () => {
  const ENDLESS = { what: "S21: a fight can go on for ever with no control that ends it", worst: BLOCKS_PLAY, ask: [], band: "" };
  const CLIPPED = { what: "the end-turn button is clipped at 1024 by 768", worst: 3, ask: [], band: "" };

  it("is the value the lookers' and the fixer's duties name, as the result's schema gives it", () => {
    for (const duty of ["looker", "fixer"]) expect(DUTIES[duty]!.does, duty).toContain("A defect a player cannot go on past (a fight with no end, a blank page, a control that does nothing with no other way on) takes the top value of `worst`");
    expect(commonText()).toContain(`maximum: ${BLOCKS_PLAY}, description: '1 to ${BLOCKS_PLAY - 1}, higher is worse; ${BLOCKS_PLAY} only for a defect a player cannot go on past`);
  });

  it("at the look rounds' ceiling opens the gate's fix ladder instead of going to the page", async () => {
    const { s, t } = await gate([ENDLESS, CLIPPED], { look: 3 });
    const st = s.stages[ID]!;
    expect([st.round, st.status, st.role, st.loop.fix, st.loop.look]).toEqual([2, "pending", "look-fix", 1, 3]);
    expect(st.why).toBe(`a defect blocks play past the look rounds, so the gate fails: ${ENDLESS.what}`);
    expect(st.listed.defects).toEqual([]);
    expect(t.rows.find((r) => r.key === `ceiling|look-fix|${ID}|r1`)).toMatchObject({ then: "Open defects go to the page, worst first. A defect that blocks play is a gate." });
  });

  // The HT check (2026-12-11): named beside an open ask, it waited, was listed, and the stage passed.
  it("never waits on an ask: at the ceiling it opens the fix ladder, its ask still filed", async () => {
    const { s } = await gate([{ ...ENDLESS, ask: ["T7-card-name-ink"] }, CLIPPED], { look: 3 });
    const st = s.stages[ID]!;
    expect([st.round, st.status, st.role, st.loop.fix]).toEqual([2, "pending", "look-fix", 1]);
    expect(st.why).toBe(`a defect blocks play past the look rounds, so the gate fails: ${ENDLESS.what}`);
    expect(st.listed.defects).toEqual([]);
  });

  it("goes round as any defect before the ceiling, and ordinary defects at the ceiling are listed as before", async () => {
    const before = await gate([ENDLESS], { look: 1 });
    expect([before.s.stages[ID]!.role, before.s.stages[ID]!.loop.look, before.s.stages[ID]!.loop.fix]).toEqual(["look-fix", 2, 0]);
    const ordinary = await gate([CLIPPED], { look: 3 });
    expect([ordinary.s.stages[ID]!.outcome, ordinary.s.stages[ID]!.listed.defects]).toEqual(["listed", [CLIPPED.what]]);
  });
});

// The journal's real rounds (the second game's T7, results/T7/r*/p*.json): each fixer's items, word for word but for
// the game's name, with the fields a fixer now sets under the FIX duty (harness/brief/roles.ts). An item the old fixer
// wrote about several things at once is split as the duty says: one defect an item. Asks as they stood at each gate.
describe("the slice's own rounds", () => {
  const ALL_OPEN = (ids: readonly string[]): Filed => ids.map((id) => ({ id, status: "open" }));

  it("round 1's look-fix items (r1/p1): the band and five items on asks leave the look round to the lane's own three", async () => {
    const asks = ALL_OPEN(["T7-glyph-break", "T7-card-text-fill", "T7-keyline-walk", "T7-title-pages", "T7-plants-no-choice", "T7-play-off-still", "T7-play-loses-first", "T7-drag-resize", "T7-settings-tip"]);
    const r1 = [
      { what: "art.screens (band) is out on 11 of 20 composed screens (10 before). Salt is too busy at 1024, 1280, 1440 and 1920, and the Hall at 6 blocks at 1024 and 1280. The Hall at 8 blocks holds 3.56 to 3.73 hues, under 3.83. The marks and the face's chips now stand in the figure band. This is the band round's work.", worst: 2, ask: [], band: "art.screens" },
      { what: "A glyph and its number can still split across a line on a card face. Browsers break around an inline svg whatever character touches it. Waiting on ask T7-glyph-break.", worst: 2, ask: ["T7-glyph-break"], band: "" },
      { what: "Card numbers are the smallest text on the fight screen, and the bottom third of each card is blank. Waiting on ask T7-card-text-fill.", worst: 2, ask: ["T7-card-text-fill"], band: "" },
      { what: "A dark keyline double shows behind a walking figure (T7-keyline-walk). Continue after a lost run is a dead control (T7-title-pages). Both are the shell's.", worst: 2, ask: ["T7-keyline-walk", "T7-title-pages"], band: "" },
      { what: "pnpm gfx is red on 10 plants that need a pending choice (T7-plants-no-choice). gfx:input play.spec fails at the OFF step (T7-play-off-still), then on T7-play-loses-first. Both as before.", worst: 2, ask: ["T7-plants-no-choice", "T7-play-off-still", "T7-play-loses-first"], band: "" },
      { what: "Three foes overlap tail to head by up to 15% of a place (the integrator's spread).", worst: 1, ask: [], band: "" },
      { what: "The Hall's lantern stands behind a foe's intent. On the Fell, tall foes' heads cross the horizon.", worst: 1, ask: [], band: "" },
      { what: "With four foes at 1024x768 and an after tag, a status line can wrap to a third line below its plate. This happens only when an arrival joins a pack of three.", worst: 1, ask: [], band: "" },
      { what: "The drag ghost leaves the pointer on a resize (T7-drag-resize). The settings button has no tooltip (T7-settings-tip).", worst: 1, ask: ["T7-drag-resize", "T7-settings-tip"], band: "" },
    ];
    const { s } = await gate(r1, { filed: asks, band: 11 });
    const st = s.stages[ID]!;
    expect([st.role, st.why]).toEqual(["look-fix", `3 defects still open: ${r1[5]!.what}; ${r1[6]!.what}; ${r1[7]!.what}`]);
    expect(st.listed.defects).toHaveLength(5);
  });

  it("round 3's items: an item on asks answered since goes round, as stage work the lane can do now", async () => {
    const asks: Filed = [{ id: "T7-plants-no-choice", status: "closed" }, { id: "T7-play-off-still", status: "closed" }];
    const r3 = [
      { what: "art.screens (band): 13 of 20 composed screens out, round 2's 11 plus the Fell at 1024 (12.6% edges over 12.1%, from the wave's waiting figure now drawn at the rim) and the Salt at 2560 (10.8% over 10.7%); the band round's work.", worst: 2, ask: [], band: "art.screens" },
      { what: "pnpm gfx red on 10 plants that need a pending choice, and gfx:input's play.spec at the OFF step: both answered on the trunk by HG (T7-plants-no-choice, T7-play-off-still), which this lane has not taken.", worst: 2, ask: ["T7-plants-no-choice", "T7-play-off-still"], band: "" },
      { what: "The lost ending is one line with one button (first-timer F10).", worst: 1, ask: [], band: "" },
    ];
    const { s } = await gate(r3, { filed: asks, band: 13 });
    expect(s.stages[ID]!.why).toBe(`2 defects still open: ${r3[1]!.what}; ${r3[2]!.what}`);
  });

  it("round 2's gate: art.screens and the asks no longer open the look round; the lane's own two do", async () => {
    const asks = ALL_OPEN(["T7-plants-no-choice", "T7-play-off-still", "T7-play-flash-seed", "T7-tip-nested", "T7-glyph-break", "T7-card-text-fill", "T7-keyline-walk", "T7-drag-resize", "T7-settings-tip", "T7-title-pages", "T7-off-pace", "T7-shell-words"]);
    const r2 = [
      { what: "art.screens (band) out on 11 of 20 composed screens: the Salt at 1024-1920 and the Hall at 6 blocks at 1024 and 1280 over the busy line; the Hall at 8 blocks under its hues at every size. The band round's work.", worst: 2, ask: [], band: "art.screens" },
      { what: "pnpm gfx red only on 10 plants needing a pending choice (T7-plants-no-choice); gfx:input red on play.spec at OFF (T7-play-off-still) and, on some seeds, at the motion step's flash (T7-play-flash-seed). Harness asks.", worst: 2, ask: ["T7-plants-no-choice", "T7-play-off-still", "T7-play-flash-seed"], band: "" },
      { what: "Nothing on screen marks the act seam when Act 1 ends (first-timer F4): not built here, as the seams' panels are the story's and a panel over act 2 and 3 fights would cover the encounter frames and play.spec.", worst: 2, ask: [], band: "" },
      { what: "A card's tooltip is lost after its rarity corner is hovered (screen 3): the shell's Tip.tsx, ask T7-tip-nested.", worst: 2, ask: ["T7-tip-nested"], band: "" },
      { what: "Round 1's shell asks still on screen: T7-glyph-break, T7-card-text-fill, T7-keyline-walk, T7-drag-resize, T7-settings-tip, T7-title-pages.", worst: 2, ask: ["T7-glyph-break", "T7-card-text-fill", "T7-keyline-walk", "T7-drag-resize", "T7-settings-tip", "T7-title-pages"], band: "" },
      // "Small things: ..." held two own defects and two asks: four items under the duty.
      { what: "A told wolf that shies shows 'Loses its move' two turns running with no why.", worst: 1, ask: [], band: "" },
      { what: "The Great Tor's fight opens with 'Something stirs out in the dark' before any card.", worst: 1, ask: [], band: "" },
      { what: "OFF's pace.", worst: 1, ask: ["T7-off-pace"], band: "" },
      { what: "Rarity words and 'ELSEWHERE'.", worst: 1, ask: ["T7-shell-words"], band: "" },
    ];
    const { s } = await gate(r2, { filed: asks, band: 11, look: 0 });
    const st = s.stages[ID]!;
    expect([st.round, st.role, st.loop.look, st.loop.band]).toEqual([2, "look-fix", 1, 0]);
    expect(st.why).toBe(`3 defects still open: ${r2[2]!.what}; ${r2[5]!.what}; ${r2[6]!.what}`);
    expect(st.why).not.toMatch(/art\.screens/);
    expect(st.listed.defects).toHaveLength(5);
  });

  it("round 4's gate: the band item leaves the look round; with only the band and an ask left, the band round opens", async () => {
    const r4 = [
      { what: "The cold read asks no line: claude-opus, codex and claude-haiku each pass the long-speech plant made of the game's intro narration, so one reader is seated of the two that must decide, and words.cold-read-list reads examined 0 (twice, the second with --recalibrate).", worst: 2, ask: ["T7-cold-read-seat"], band: "" },
      { what: "art.screens (band) is out on 14 of 20 composed screens (round 3: 13). The figure band is over at 1024 on the Fell, the Hall and the Salt, and Hall-8 holds too few hues; the shell's dashed unread stamp adds a little. This is the band round's work.", worst: 2, ask: [], band: "art.screens" },
      { what: "The last foe's walk to the centre ends after the page reports rest (looker-screen 5): the layout centres the foes still standing, so once a felled foe leaves the page the one left walks. Keeping places would strand a lone foe off-centre, and re-centring during the replay drops the falling figure's place mid-going; it needs a measured design.", worst: 1, ask: [], band: "" },
    ];
    const asks = ALL_OPEN(["T7-cold-read-seat"]);
    const { s } = await gate(r4, { filed: asks, band: 14, look: 1 });
    expect([s.stages[ID]!.role, s.stages[ID]!.why]).toEqual(["look-fix", `1 defect still open: ${r4[2]!.what}`]);
    const without = await gate([r4[0]!, r4[1]!], { filed: asks, band: 14, look: 1 });
    const st = without.s.stages[ID]!;
    expect([st.round, st.role, st.loop.look, st.loop.band]).toEqual([2, "band", 1, 1]);
    expect(st.why).toBe(`bands open: art.screens 14 out (the fixer: ${r4[1]!.what})`);
    expect(st.listed.defects).toEqual([`${r4[0]!.what} (waits on ask T7-cold-read-seat)`]);
  });

  it("the HH check's misreads, now by the fields: two waiting defects joined by ';' wait, an own defect naming an ask in passing goes round", () => {
    const filed = ALL_OPEN(["T7-keyline-walk", "T7-title-pages", "T7-off-pace"]);
    const items = parseResult({ open: [
      { what: "A dark double during a walk; Continue after a loss: `T7-keyline-walk`, `T7-title-pages`.", worst: 2, ask: ["T7-keyline-walk", "T7-title-pages"], band: "" },
      { what: "The game's fire still holds 200 ms at OFF in its client's beats, ... (the shell's part was `T7-off-pace`).", worst: 2, ask: [], band: "" },
    ] }).open;
    const p = placeOpen(items, filed, { bands: [] }, {});
    expect(p.waiting.map((d) => d.asks)).toEqual([["T7-keyline-walk", "T7-title-pages"]]);
    expect(p.defects.map((d) => d.what)).toEqual([items[1]!.what]);
  });

  // Regression (the second game's G2, 2026-12-12; the third game's slice three times before it): a fixer left "check X
  // fails ... it waits on the trunk's fix, which the stage's end merges (LN168)", the stage's end merged the trunk, X
  // passed, and a look round was opened on the item's own words.
  describe("an item that reports a gate check failing, when the check passed at this gate", () => {
    const cells = (state: "pass" | "fail") => [
      { check: "screen.clipping", cls: "gate" as const, state, then: "" },
      { check: "screen.truth", cls: "gate" as const, state: "pass" as const, then: "" },
    ];
    const item = parseResult({ open: [{ what: "screen.clipping fails at 2560x1440 on the shell's card fit: Drystone Wall, 1.33 px past its box. It waits on the trunk's fit, which the stage's end merges (LN168).", worst: 2, ask: [], band: "" }] }).open;

    it("is settled: no round, no list, and its note is not read as an excuse", () => {
      const p = placeOpen(item, [], { bands: [], cells: cells("pass") }, {}, ["LN168"]);
      expect(p.wrong).toEqual([]);
      expect(p.defects).toEqual([]);
      expect(p.settled.map((d) => d.what)).toEqual([item[0]!.what]);
    });

    it("stays the lane's, and its excuse still fails the round, while the check fails or was not read", () => {
      for (const reading of [{ bands: [], cells: cells("fail") }, { bands: [] }]) {
        const p = placeOpen(item, [], reading, {}, ["LN168"]);
        expect(p.settled).toEqual([]);
        expect(p.wrong.length).toBe(1);
      }
      const plain = placeOpen(item, [], { bands: [], cells: cells("fail") }, {}, []);
      expect(plain.defects.map((d) => d.what)).toEqual([item[0]!.what]);
    });

    it("is settled when the asks it waited on are answered, waits while one is open, and is wrong for one never filed", () => {
      const withAsk = parseResult({ open: [{ what: item[0]!.what, worst: 1, ask: ["G2-fit-subpixel"], band: "" }] }).open;
      const at = (status: string | null) => placeOpen(withAsk, status === null ? [] : [{ id: "G2-fit-subpixel", status }], { bands: [], cells: cells("pass") }, {}, ["LN168"]);
      expect(at("closed").settled.length).toBe(1);
      expect(at("closed").wrong).toEqual([]);
      expect(at("open").settled).toEqual([]);
      expect(at("open").waiting.length).toBe(1);
      expect(at(null).settled).toEqual([]);
      expect(at(null).wrong.some((w) => /not filed/.test(w))).toBe(true);
    });

    it("is not settled when it only names a passing check, says another check fails too, or blocks play", () => {
      const of = (what: string, worst = 2) => placeOpen(parseResult({ open: [{ what, worst, ask: [], band: "" }] }).open, [], { bands: [], cells: [...cells("pass"), { check: "screen.dress", cls: "gate", state: "fail", then: "" }] }, {}, []);
      expect(of("The hand's last card is cut at 1024; screen.clipping passes and cannot see it.").settled).toEqual([]);
      expect(of("screen.clipping fails at 2560 and screen.dress fails on the bar.").settled).toEqual([]);
      expect(of("screen.clipping fails at 2560 and the fight cannot be ended.", BLOCKS_PLAY).settled).toEqual([]);
      expect(of("screen.clipping fails at 2560 on three faces.").settled.length).toBe(1);
    });
  });
});
