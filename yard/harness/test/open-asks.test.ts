// What an open item waits on (state.ts placeOpen, afterGate). The second game's slice, 2026-12-09: a fixer left items open
// that only another lane, the harness or the band loop could fix, and each still opened another look-fix round. The
// HG check's finding 5 had the runner read the item's words for ask ids; the HH check's finding 2 showed that misreads
// both ways. Now an item says it by two fields the shapes require: `ask` (filed asks' ids) and `band` (a band check's
// id). Both empty, it is the lane's own. The words are never read for an id.

import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import type { GateInput, RunState } from "../run/state.ts";
import { Tx, afterGate, initState, parseResult, placeOpen } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-09T00:00:00.000Z" };
const ID = "T7";
type Filed = readonly { readonly id: string; readonly status: string }[];

/** A gate with every gate check green; `band` set, `art.screens` fails on that many composed screens. */
function verdicts(band: number | null): VerdictFile {
  const screens = band === null ? { check: "art.screens", state: "pass", examined: 20, evidence: "ok" } : { check: "art.screens", state: "fail", examined: 20, evidence: `${band} of 20 out`, faults: Array.from({ length: band }, (_, i) => ({ code: "art.busy", message: `screen ${i}` })) };
  return { game: "x", ran: { stage: ID }, at: run.created, classes: { "screen.glyphs": "gate", "art.screens": "band" }, verdicts: [{ check: "screen.glyphs", state: "pass", examined: 5, evidence: "ok" }, screens], refused: [] } as unknown as VerdictFile;
}

const FILED: Filed = [
  { id: "T7-card-name-ink", status: "open" },
  { id: "T7-unread-chip", status: "closed" },
];

async function gate(open: readonly Record<string, unknown>[], o: { filed?: Filed; band?: number | null; look?: number; bandRounds?: number } = {}): Promise<{ readonly s: RunState; readonly t: Tx }> {
  const s = initState(run, run.created);
  const st = s.stages[ID]!;
  st.status = "running";
  st.loop.look = o.look ?? 0;
  st.loop.band = o.bandRounds ?? 0;
  const t = new Tx("2026-12-09T01:00:00.000Z");
  const input: GateInput = { run, id: ID, file: verdicts(o.band ?? null), gateError: null, results: [parseResult({ open })], asks: [], filed: o.filed ?? FILED, lineOf: () => null, flatGame: async () => null, evidence: "verdicts/T7.json", commit: "abc" };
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

  it("fails the round when it names a band that passed here, a check that is no band, or asks beside a band", async () => {
    const passed = await gate([{ what: "busy screens", worst: 2, ask: [], band: "art.screens" }], { band: null });
    expect([passed.s.stages[ID]!.round, passed.s.stages[ID]!.loop.fix]).toEqual([2, 1]);
    expect(passed.s.stages[ID]!.why).toBe("open items name what is not there: busy screens (names band art.screens, which did not fail at this gate)");
    const gateCheck = await gate([{ what: "glyphs", worst: 2, ask: [], band: "screen.glyphs" }], { band: 14 });
    expect(gateCheck.s.stages[ID]!.why).toBe("open items name what is not there: glyphs (names band screen.glyphs, which is not a band check at this stage)");
    const both = await gate([{ what: "busy screens and a stamp", worst: 2, ask: ["T7-card-name-ink"], band: "art.screens" }], { band: 14 });
    expect(both.s.stages[ID]!.why).toBe("open items name what is not there: busy screens and a stamp (names both asks and a band: one defect an item)");
  });
});

// The journal's real rounds (the second game's T7, results/T7/r*/p*.json): each fixer's items, word for word but for
// the game's name, with the fields a fixer now sets under the FIX duty (harness/brief/roles.ts). An item the old fixer
// wrote about several things at once is split as the duty says: one defect an item. Asks as they stood at each gate.
describe("the slice's own rounds", () => {
  const ALL_OPEN = (ids: readonly string[]): Filed => ids.map((id) => ({ id, status: "open" }));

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
    expect([s.stages[ID]!.role, s.stages[ID]!.why]).toEqual(["look-fix", `1 defects still open: ${r4[2]!.what}`]);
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
});
