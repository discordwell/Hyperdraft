// The shell's frame facts (gfx/facts.ts, version 2): the verdicts the frames pass prints and the screen checks read,
// each on a small hand-made page; the walker, which `page.evaluate` sends into the page as source, names nothing of its
// module and reads only what the page contract (src/page.ts) writes; and the frames a page hands over. The walker on a
// real page drawn on the contract is gfx/input/contract.spec.ts (a browser), and `node loops/facts.ts --contract`.

import { describe, expect, it } from "vitest";
import { ATTR } from "../../src/page.ts";
import type { CardFact, ControlFact, Hit, PageRead, TextRun } from "../facts.ts";
import * as facts from "../facts.ts";
import { checkFrames, hasTags } from "../frames.ts";

const { collectFacts, cutLabels, moveOnProblems, offScreenProblems, outsideWindow, reachCards, reachProblems, untrueNumbers, wordsProblems } = facts;

const W = 1024;
const H = 768;
const BUDGET = 30;

function page(over: Partial<PageRead> & { readonly kind?: PageRead["page"]["kind"]; readonly over?: string | null; readonly pending?: string | null; readonly budget?: number | null; readonly reach?: readonly string[] } = {}): PageRead {
  const { kind = "fight", over: panel = null, pending = null, budget = null, reach = ["hand"], ...rest } = over;
  return {
    page: { kind, over: panel, pending, busy: false, inert: false, window: { w: W, h: H }, app: { x: 0, y: 0, w: W, h: H, k: 1 }, turnMarks: [] },
    game: { budget, reach, truth: {} },
    controls: [],
    cards: [],
    text: [],
    overlays: [],
    intents: [],
    statuses: [],
    plates: [],
    numbers: [],
    ...rest,
  };
}

function control(over: Partial<ControlFact>): ControlFact {
  return { i: 0, id: "control:x", tag: "button", role: null, kind: "button", text: "GO", aria: null, attrs: {}, box: { x: 100, y: 100, w: 120, h: 40 }, seen: { x: 100, y: 100, w: 120, h: 40 }, clip: "none", shown: true, rendered: true, scroller: false, gallery: false, inert: false, disabled: false, ariaDisabled: false, href: null, moveOn: null, labelCut: false, misses: [], coveredBy: [], why: null, font: 16, ...over };
}

const hit = (over: Partial<Hit> = {}): Hit => ({ tag: "div", region: "planted-overlay", label: "", control: null, veil: false, overlay: 0, ...over });

function card(uid: number, zone: string, over: Partial<CardFact> = {}): CardFact {
  return { uid, zone, ghost: false, name: `Card ${uid}`, box: { x: 100 * uid, y: 600, w: 90, h: 130 }, rendered: true, edge: { at: [100 * uid + 12, 665], by: hit({ region: null, overlay: null }), own: true }, coveredBy: [], ...over };
}

function run(text: string, over: Partial<TextRun> = {}): TextRun {
  return { text, tokens: text.split(/\s+/).filter((w) => /\p{L}/u.test(w)), kind: "screen", block: null, clock: false, regions: ["app"], box: { x: 0, y: 0, w: 10, h: 10 }, clip: "none", over: null, font: 16, colour: "rgb(0, 0, 0)", contrast: 7, ...over };
}

describe("the words at rest", () => {
  it("holds a fight at rest to the owner's count, with no block of five words and no turn number", () => {
    const words = Array.from({ length: 31 }, (_, i) => run(`w${i}x`, { block: i }));
    expect(wordsProblems(page({ text: words }), BUDGET)).toEqual([`31 words at rest (screen 31 + cards 0): ${words.map((r) => r.text).join(" ")}`]);
    expect(wordsProblems(page({ text: [run("one two three four five", { block: 0 })] }), BUDGET)).toEqual(["a block of 5 words: one two three four five"]);
    expect(wordsProblems(page({ text: [run("Turn 3", { clock: true })] }), BUDGET)).toEqual(['a turn number or Heat: "Turn 3"']);
  });

  // Ask T6-heat-word: the reader called the word Heat a clock in every game, and one game's Heat is a colour of mana.
  it("reads a clock by the game's own words where the game names them, and by Heat where it names none", () => {
    const heat = run("Heat 2", { clock: true });
    const game = (clockWords?: readonly string[]) => ({ budget: null, reach: ["hand"], truth: {}, ...(clockWords === undefined ? {} : { clockWords }) });
    expect(wordsProblems(page({ text: [heat] }), BUDGET)).toEqual(['a turn number or Heat: "Heat 2"']);
    expect(wordsProblems(page({ text: [heat], game: game([]) }), BUDGET)).toEqual([]);
    expect(wordsProblems(page({ text: [run("Turn 3", { clock: true })], game: game([]) }), BUDGET)).toEqual(['a turn number or Heat: "Turn 3"']);
    expect(wordsProblems(page({ text: [heat, run("Tide: 4")], game: game(["tide"]) }), BUDGET)).toEqual(['a turn number or Heat: "Tide: 4"']);
    expect(wordsProblems(page({ text: [run("Tide 4", { kind: "rules" }), run("Riptide")], game: game(["tide"]) }), BUDGET)).toEqual([]);
  });

  it("holds any other page to the budget its game gives its kind, and a page with no budget to none", () => {
    const text = [run("pick one of these three cards to keep for the rest of the run")];
    expect(wordsProblems(page({ kind: "reward", budget: 8, text }), BUDGET)).toEqual([`14 words on reward over 8: ${text[0]!.tokens.join(" ")}`]);
    expect(wordsProblems(page({ kind: "reward", budget: null, text }), BUDGET)).toEqual([]);
    // A panel laid over a fight is not the fight at rest: the panel's budget, by its name.
    expect(wordsProblems(page({ over: "opening", budget: 4, text }), BUDGET)[0]).toMatch(/^14 words on opening over 4/);
  });
});

describe("a control that moves the game on", () => {
  const end = control({ id: "move-on:end", moveOn: "end", text: "END", box: { x: 954, y: 704, w: 140, h: 48 }, clip: "window" });

  it("stands whole inside the window: pushed past its edge, every reading says so", () => {
    const f = page({ controls: [end] });
    expect(outsideWindow(f).map((c) => c.id)).toEqual(["move-on:end"]);
    expect(moveOnProblems(f)).toEqual(["end stands outside the window (954,704 to 1094,752 in 1024 by 768)"]);
    expect(offScreenProblems(f)).toEqual(['"END" stands off the window (954,704 to 1094,752)']);
  });

  // Regression (ask delve T5-offscreen-marks, 2026-12-11): the fire mark beside the course, with a tooltip, stood at x -24
  // and passed: only buttons, controls and links were read.
  it("holds a mark with a tooltip inside the window too, as a player reaches it by hover or Tab", () => {
    const mark = control({ id: "fire", tag: "span", kind: "focusable", text: "", aria: "The fire", attrs: { tip: "The fire beside the course" }, box: { x: -24, y: 300, w: 20, h: 20 } });
    expect(offScreenProblems(page({ controls: [mark] }))).toEqual(['"The fire" stands off the window (-24,300 to -4,320)']);
    expect(offScreenProblems(page({ controls: [{ ...mark, box: { x: 4, y: 300, w: 20, h: 20 } }] }))).toEqual([]);
  });

  // Regression (ask beast T7-fx-words, 2026-12-11): a card flying from the hand was read as words at rest.
  it("reads no words of what the effects overlay draws: a card in flight is not at rest", () => {
    expect(collectFacts.toString()).toContain('el.closest("script, style, noscript, [data-fx]")');
  });

  // Regression (2026-12-08, the X5 check): a label cut inside its own control.
  it("has its words whole inside it: one cut is named, one hidden is not", () => {
    const cut = control({ id: "move-on:end", moveOn: "end", text: "END TURN", labelCut: true });
    expect(cutLabels(page({ controls: [cut, control({})] })).map((c) => c.id)).toEqual(["move-on:end"]);
    expect(cutLabels(page({ controls: [{ ...cut, shown: false }] }))).toEqual([]);
  });

  it("is no fault under a panel pressed anywhere, or when it is disabled", () => {
    expect(moveOnProblems(page({ controls: [end], over: "opening" }))).toEqual([]);
    expect(moveOnProblems(page({ controls: [{ ...end, disabled: true }] }))).toEqual([]);
  });
});

describe("the cards a pending choice must leave in sight", () => {
  it("are the cards in the zones the game names, not a ghost and not another zone", () => {
    const f = page({ pending: "discard", cards: [card(1, "hand"), card(2, "bench:1"), card(3, "hand", { ghost: true })] });
    expect(reachCards(f).map((c) => c.uid)).toEqual([1]);
  });

  it("fails a card covered at its edge or not drawn during the choice, and only during a choice in a fight at rest", () => {
    const tray = hit();
    const covered = card(1, "hand", { edge: { at: [112, 665], by: tray, own: false }, coveredBy: [tray] });
    const hidden = card(2, "hand", { rendered: false });
    const f = page({ pending: "discard", cards: [covered, hidden] });
    expect(reachProblems(f)).toEqual(["card Card 1 is covered during the discard choice (by <div in planted-overlay>)", "card Card 2 is not drawn during the discard choice"]);
    expect(reachProblems({ ...f, page: { ...f.page, pending: null } })).toEqual([]);
    expect(reachProblems({ ...f, page: { ...f.page, kind: "reward" } })).toEqual([]);
    // A veil dims the cards on purpose: what stands under it is not covered.
    expect(reachProblems(page({ pending: "discard", cards: [card(1, "hand", { edge: { at: [112, 665], by: hit({ veil: true }), own: false } })] }))).toEqual([]);
  });
});

describe("the numbers", () => {
  it("are held to the engine's value where the page marks their field", () => {
    const box = { x: 0, y: 0, w: 1, h: 1 };
    const f = page({ numbers: [{ text: "12", shown: 12, field: "e1.hp", engine: 12, box }, { text: "9", shown: 9, field: "hero.hp", engine: 40, box }, { text: "3", shown: 3, field: null, engine: null, box }] });
    expect(untrueNumbers(f).map((n) => n.field)).toEqual(["hero.hp"]);
  });
});

describe("the walker", () => {
  const source = collectFacts.toString();

  it("names nothing of its module, so page.evaluate can send its source into any page", () => {
    for (const name of Object.keys(facts).filter((k) => k !== "collectFacts")) expect(source, name).not.toMatch(new RegExp(`\\b${name}\\b`));
  });

  it("reads only the attributes the page contract names (src/page.ts ATTR)", () => {
    const read = [...new Set(source.match(/data-[a-z][a-z-]*/g) ?? [])].sort();
    const contract = new Set<string>(Object.values(ATTR));
    expect(read.filter((a) => !contract.has(a))).toEqual([]);
    expect(read.length).toBeGreaterThan(20);
  });
});

describe("the frames a page hands over", () => {
  it("are frames, each id once", () => {
    expect(checkFrames([{ id: "a", tags: ["page:title"], save: null }], "test").map((f) => f.id)).toEqual(["a"]);
    expect(() => checkFrames([{ id: "a", tags: [] }], "test")).toThrow("test:1: not a frame (id, tags, save)");
    expect(() => checkFrames([{ id: "a", tags: [], save: 1 }, { id: "a", tags: [], save: 2 }], "test")).toThrow("frame a is in test twice");
  });

  it("are picked by tag: a value, any value, or its absence", () => {
    const f = { id: "f", tags: ["page:fight", "choice:discard"], save: {} };
    expect([hasTags(f, ["page:fight"]), hasTags(f, ["choice:"]), hasTags(f, ["!choice:"]), hasTags(f, ["page:reward"])]).toEqual([true, true, false, false]);
  });
});
