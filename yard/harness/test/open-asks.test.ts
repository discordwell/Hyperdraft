// Asks out of the look-and-fix loop (state.ts afterGate). The second game's slice, 2026-12-09: a fixer left items open
// that only another lane or the harness could fix, filed their asks, and each item still opened another look-fix round
// up to the limit. An item that names a filed, open ask opens no round and is listed with its ask at the stage's end; one
// that names an ask never filed fails the round; one naming no ask, or an ask since closed, goes round as before.

import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import type { GateInput, RunState } from "../run/state.ts";
import { Tx, afterGate, asksNamedIn, initState, parseResult, waitsOf } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
const ID = "T7";
/** A gate that passed: one check, green. */
const passed = { game: "x", ran: { stage: ID }, at: run.created, classes: { "screen.glyphs": "gate" }, verdicts: [{ check: "screen.glyphs", state: "pass", examined: 5, evidence: "ok" }], refused: [] } as unknown as VerdictFile;
const FILED = [
  { id: "T7-card-name-ink", status: "open" },
  { id: "T7-unread-chip", status: "closed" },
];

async function gate(open: readonly Record<string, unknown>[], filed: readonly { readonly id: string; readonly status: string }[] = FILED): Promise<{ readonly s: RunState; readonly t: Tx }> {
  const s = initState(run, run.created);
  s.stages[ID]!.status = "running";
  const t = new Tx("2026-12-09T01:00:00.000Z");
  const input: GateInput = { run, id: ID, file: passed, gateError: null, results: [parseResult({ open })], asks: [], filed, lineOf: () => ({ value: 0, half: 0 }) as never, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
  await afterGate(s, t, input);
  return { s, t };
}

describe("an open item that waits on an ask", () => {
  it("reads the asks an item names, by its field or its words", () => {
    const filed = new Map(FILED.map((a) => [a.id, a.status]));
    expect(waitsOf(parseResult({ open: [{ what: "titles cut at 1024 until ask `T7-card-name-ink` lands", worst: 2 }] }).open[0]!, filed).on).toEqual(["T7-card-name-ink"]);
    expect(parseResult({ open: [{ what: "titles cut", worst: 2, ask: "T7-card-name-ink" }] }).open[0]!.asks).toEqual(["T7-card-name-ink"]);
    // Several in the field, as a list or with commas between.
    expect(parseResult({ open: [{ what: "x", worst: 2, ask: ["T7-a-b", "T7-c"] }] }).open[0]!.asks).toEqual(["T7-a-b", "T7-c"]);
    expect(parseResult({ open: [{ what: "x", worst: 2, ask: "T7-a-b, T7-c" }] }).open[0]!.asks).toEqual(["T7-a-b", "T7-c"]);
    expect(asksNamedIn("an A3-style wall, the ask is open")).toEqual([]);
  });

  it("opens no round for an item whose ask is filed and open, and lists it with its ask", async () => {
    const { s, t } = await gate([{ what: "card titles cut at 1024", worst: 2, ask: "T7-card-name-ink" }]);
    expect(s.stages[ID]!.round).toBe(1);
    expect(s.stages[ID]!.status).toBe("done");
    expect(s.stages[ID]!.outcome).toBe("listed");
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
    expect(t.rows.some((r) => r.key === `listed|waiting|${ID}|r1`)).toBe(true);
  });

  it("still goes round for an item that names no ask, or an ask since closed; the waiting one is listed beside", async () => {
    const { s } = await gate([
      { what: "card titles cut at 1024", worst: 2, ask: "T7-card-name-ink" },
      { what: "a hidden intent drawn as nothing", worst: 2, ask: "T7-unread-chip" },
      { what: "the wolves touch", worst: 1 },
    ]);
    expect(s.stages[ID]!.round).toBe(2);
    expect([s.stages[ID]!.role, s.stages[ID]!.loop.look]).toEqual(["look-fix", 1]);
    expect(s.stages[ID]!.why).toBe("2 defects still open: a hidden intent drawn as nothing; the wolves touch");
    expect(s.stages[ID]!.listed.defects).toEqual(["card titles cut at 1024 (waits on ask T7-card-name-ink)"]);
  });

  it("reads a filed ask's id in backticks as the item naming it", async () => {
    const { s } = await gate([{ what: "card titles cut at 1024 until `T7-card-name-ink` lands", worst: 2 }, { what: "a `T7-not-an-ask` word", worst: 0 }]);
    expect(s.stages[ID]!.listed.defects).toContain("card titles cut at 1024 until `T7-card-name-ink` lands (waits on ask T7-card-name-ink)");
    expect(s.stages[ID]!.why).toBe("1 defects still open: a `T7-not-an-ask` word");
  });

  it("fails the round for an item that names an ask never filed", async () => {
    const { s } = await gate([{ what: "the plate's shield words", worst: 2, ask: "T7-plate-words" }]);
    expect(s.stages[ID]!.round).toBe(2);
    // A fix round, counted as the gate's failure and not as a look round.
    expect([s.stages[ID]!.loop.fix, s.stages[ID]!.loop.look]).toEqual([1, 0]);
    expect(s.stages[ID]!.why).toBe("open items name asks that are not filed: the plate's shield words (names ask T7-plate-words, which is not filed)");
  });
});

// The HG check's finding 5 (2026-12-09): the rule read an ask only as "ask <id>" or in backticks, so the slice's fixers'
// items, which name asks in parentheses and in lists, still opened rounds; and an item of the stage's own work that
// named a filed ask in passing was read as waiting. The items below are the fixers' own, word for word but for the
// game's name (the second game's T7, r1/p1.json and r2/p0.json), with the asks open as they were at each gate.
describe("the forms fixers write, and an ask named in passing", () => {
  const T7 = ["T7-glyph-break", "T7-card-text-fill", "T7-keyline-walk", "T7-title-pages", "T7-plants-no-choice", "T7-play-off-still", "T7-play-loses-first", "T7-drag-resize", "T7-settings-tip", "T7-play-flash-seed", "T7-tip-nested", "T7-off-pace", "T7-shell-words"];
  const open = T7.map((id) => ({ id, status: "open" }));
  const on = (what: string, ask?: string | readonly string[]) => waitsOf(parseResult({ open: [{ what, worst: 2, ...(ask === undefined ? {} : { ask }) }] }).open[0]!, new Map(open.map((a) => [a.id, a.status]))).on;

  it("reads an id after waiting on, in parentheses and in a list, when the item is about its asks alone", () => {
    expect(on("A glyph and its number can still split across a line on a card face. Browsers break around an inline svg whatever character touches it. Waiting on ask T7-glyph-break.")).toEqual(["T7-glyph-break"]);
    expect(on("A dark keyline double shows behind a walking figure (T7-keyline-walk). Continue after a lost run is a dead control (T7-title-pages). Both are the shell's.")).toEqual(["T7-keyline-walk", "T7-title-pages"]);
    expect(on("pnpm gfx is red on 10 plants that need a pending choice (T7-plants-no-choice). gfx:input play.spec fails at the OFF step (T7-play-off-still), then on T7-play-loses-first. Both as before.")).toEqual(["T7-plants-no-choice", "T7-play-off-still", "T7-play-loses-first"]);
    expect(on("The drag ghost leaves the pointer on a resize (T7-drag-resize). The settings button has no tooltip (T7-settings-tip).")).toEqual(["T7-drag-resize", "T7-settings-tip"]);
    expect(on("pnpm gfx red only on 10 plants needing a pending choice (T7-plants-no-choice); gfx:input red on play.spec at OFF (T7-play-off-still) and, on some seeds, at the motion step's flash (T7-play-flash-seed). Harness asks.")).toEqual(["T7-plants-no-choice", "T7-play-off-still", "T7-play-flash-seed"]);
    expect(on("A card's tooltip is lost after its rarity corner is hovered (screen 3): the shell's Tip.tsx, ask T7-tip-nested.")).toEqual(["T7-tip-nested"]);
    expect(on("Round 1's shell asks still on screen: T7-glyph-break, T7-card-text-fill, T7-keyline-walk, T7-drag-resize, T7-settings-tip, T7-title-pages.")).toHaveLength(6);
  });

  it("does not read an item of the stage's own work as waiting because it names a filed ask in passing", () => {
    expect(on("the game's holds in beats.tsx are long; the shell's share is `T7-off-pace`")).toEqual([]);
    expect(on("Small things: a told wolf that shies shows 'Loses its move' two turns running with no why; the Great Tor's fight opens with 'Something stirs out in the dark' before any card; OFF's pace (T7-off-pace); rarity words and 'ELSEWHERE' (T7-shell-words).")).toEqual([]);
    // An item that names no ask, or only another lane's work with none filed, is the stage's.
    expect(on("Nothing on screen marks the act seam when Act 1 ends (first-timer F4): not built here, as the seams' panels are the story's.")).toEqual([]);
  });

  it("takes the fixer's word in the field, one id or several", () => {
    expect(on("The holds at OFF are the shell's timing table.", "T7-off-pace")).toEqual(["T7-off-pace"]);
    expect(on("Round 1's shell asks still on screen.", ["T7-glyph-break", "T7-card-text-fill"])).toEqual(["T7-glyph-break", "T7-card-text-fill"]);
  });

  it("goes round once one of its asks is answered", async () => {
    const { s } = await gate([{ what: "Round 1's shell asks still on screen: T7-glyph-break, T7-card-text-fill.", worst: 2 }], [
      { id: "T7-glyph-break", status: "closed" },
      { id: "T7-card-text-fill", status: "open" },
    ]);
    expect([s.stages[ID]!.round, s.stages[ID]!.role]).toEqual([2, "look-fix"]);
  });

  it("on round 2's items: the waiting ones are listed, the stage's own go round", async () => {
    const r2 = [
      { what: "art.screens (band) out on 11 of 20 composed screens: the Salt at 1024-1920 and the Hall at 6 blocks at 1024 and 1280 over the busy line; the Hall at 8 blocks under its hues at every size. The band round's work.", worst: 2 },
      { what: "pnpm gfx red only on 10 plants needing a pending choice (T7-plants-no-choice); gfx:input red on play.spec at OFF (T7-play-off-still) and, on some seeds, at the motion step's flash (T7-play-flash-seed). Harness asks.", worst: 2 },
      { what: "A card's tooltip is lost after its rarity corner is hovered (screen 3): the shell's Tip.tsx, ask T7-tip-nested.", worst: 2 },
      { what: "Round 1's shell asks still on screen: T7-glyph-break, T7-card-text-fill, T7-keyline-walk, T7-drag-resize, T7-settings-tip, T7-title-pages.", worst: 2 },
      { what: "the game's holds in beats.tsx are long; the shell's share is `T7-off-pace`", worst: 1 },
    ];
    const { s } = await gate(r2, open);
    const st = s.stages[ID]!;
    expect([st.round, st.role]).toEqual([2, "look-fix"]);
    expect(st.why).toBe(`2 defects still open: ${r2[0]!.what}; ${r2[4]!.what}`);
    expect(st.listed.defects).toHaveLength(3);
  });
});
