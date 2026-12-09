// Frame facts (src/shared/facts.ts; docs/yard/harness/BUILD.md S1): the verdicts a screen check reads from a fact
// file, with no browser. Each is the graphics loop's own check (hooks/checks.ts) reproduced to the sentence;
// `loops/facts.ts` holds them equal to the live page on every recorded frame at every size of the grid. These tests
// hold what each verdict says about a small hand-made page: the clipped move-on control the owner found (BRIEF 5.12),
// an overlay over the hand during a choice, the words at rest. And the walker, which `page.evaluate` sends into the
// page as source, names nothing of its module.

import { describe, expect, it } from "vitest";
import type { ControlFact, HandFact, Hit, PageRead, TextRun } from "../../src/shared/facts.ts";
import { collectFacts, compareVerdict, handCovers, handProblems, moveOnProblems, offScreenProblems, outsideWindow, untrueNumbers, wordsProblems } from "../../src/shared/facts.ts";

const W = 1024;
const H = 768;

function page(over: Partial<PageRead> & { readonly screen?: string; readonly hub?: string | null; readonly pressAnywhere?: boolean } = {}): PageRead {
  const { screen = "encounter", hub = null, pressAnywhere = false, ...rest } = over;
  return {
    page: { screen, hub, over: null, pressAnywhere, window: { w: W, h: H }, app: { x: 0, y: 0, w: W, h: H, k: 1 }, turnMarks: [] },
    engine: { view: screen === "encounter" ? "encounter" : screen, pending: null, hand: [], leads: 0 },
    controls: [],
    hand: [],
    text: [],
    overlays: [],
    intents: [],
    statuses: [],
    numbers: [],
    ...rest,
  };
}

function control(over: Partial<ControlFact>): ControlFact {
  return {
    i: 0,
    id: "control:x",
    tag: "button",
    role: null,
    kind: "button",
    text: "GO",
    aria: null,
    attrs: {},
    box: { x: 100, y: 100, w: 120, h: 40 },
    seen: { x: 100, y: 100, w: 120, h: 40 },
    clip: "none",
    shown: true,
    rendered: true,
    scroller: false,
    gallery: false,
    inert: false,
    disabled: false,
    ariaDisabled: false,
    href: null,
    moveOn: null,
    misses: [],
    coveredBy: [],
    why: null,
    font: 16,
    ...over,
  };
}

const hit = (over: Partial<Hit> = {}): Hit => ({ tag: "div", region: "planted-overlay", label: "", control: null, veil: false, overlay: 0, ...over });

function run(text: string, over: Partial<TextRun> = {}): TextRun {
  return { text, tokens: text.split(/\s+/).filter((w) => /\p{L}/u.test(w)), kind: "screen", block: null, clock: false, regions: ["encounter", "app"], box: { x: 0, y: 0, w: 10, h: 10 }, clip: "none", over: null, font: 16, colour: "rgb(0, 0, 0)", contrast: 7, ...over };
}

describe("a control pushed off the window (the owner's clipped move-on button)", () => {
  const endTurn = control({ id: "move-on:end-turn", moveOn: "end-turn", text: "END TURN", attrs: { "move-on": "end-turn" }, box: { x: 954, y: 704, w: 140, h: 48 }, clip: "window" });

  it("shows a box outside the window, and both checks say so", () => {
    const f = page({ controls: [endTurn] });
    expect(outsideWindow(f).map((c) => c.id)).toEqual(["move-on:end-turn"]);
    expect(moveOnProblems(f)).toEqual(["end-turn stands outside the window (954,704 to 1094,752 in 1024 by 768)"]);
    expect(offScreenProblems(f)).toEqual(['"END TURN" stands off the window (954,704 to 1094,752)']);
  });

  it("is no fault while a press-anywhere card covers the screen, or when it is disabled", () => {
    expect(moveOnProblems(page({ controls: [endTurn], pressAnywhere: true }))).toEqual([]);
    expect(moveOnProblems(page({ controls: [{ ...endTurn, disabled: true }] }))).toEqual([]);
  });

  it("leaves a control inside a scroller to its scroller, as the live check does", () => {
    const f = page({ controls: [{ ...endTurn, moveOn: null, scroller: true }] });
    expect(offScreenProblems(f)).toEqual([]);
    expect(outsideWindow(f)).toHaveLength(1);
  });

  it("names what covers a move-on control at the first point that is not its own", () => {
    const covered = control({ moveOn: "end-turn", misses: [{ at: [0.92, 0.15], by: hit({ tag: "span", region: "scry-panel" }), own: false }] });
    expect(moveOnProblems(page({ controls: [covered] }))).toEqual(["end-turn is covered at 92%,15% by <span in scry-panel>"]);
    const cut = control({ moveOn: "end-turn", misses: [{ at: [0.5, 0.5], by: null, own: false }] });
    expect(moveOnProblems(page({ controls: [cut] }))).toEqual(["end-turn is covered at 50%,50% by nothing (cut by its box)"]);
  });
});

describe("an overlay over the hand during a choice", () => {
  const engine = { view: "encounter", pending: "exhaustFromHand", hand: [{ uid: 3, name: "Jab" }, { uid: 5, name: "Duck" }], leads: 0 };
  const card = (uid: number, edge: HandFact["edge"]): HandFact => ({ uid, ghost: false, box: { x: 200 + uid * 50, y: 600, w: 120, h: 160 }, rendered: true, edge, coveredBy: edge.own || edge.by === null || edge.by.veil ? [] : [edge.by] });
  const own = { at: [0, 0] as const, by: hit({ tag: "span", region: "hand", overlay: null }), own: true };

  it("shows in coveredBy and fails the hand check, card by card", () => {
    const tray = hit({ region: "planted-overlay" });
    const f = page({ engine, hand: [card(3, { at: [0, 0], by: tray, own: false }), card(5, own)] });
    expect([...handCovers(f).keys()]).toEqual([3]);
    expect(handCovers(f).get(3)![0]!.region).toBe("planted-overlay");
    expect(handProblems(f)).toEqual(["hand card Jab is covered during the exhaustFromHand choice (by <div in planted-overlay>)"]);
  });

  it("lets the hand's own veil dim it, and says when a card is not drawn at all", () => {
    const veil = hit({ region: "hand", veil: true, overlay: null });
    const f = page({ engine, hand: [card(3, { at: [0, 0], by: veil, own: false })] });
    expect(handProblems(f)).toEqual(["hand card Duck is not drawn during the exhaustFromHand choice"]);
  });

  it("is no fault with no choice pending", () => {
    const f = page({ engine: { ...engine, pending: null }, hand: [card(3, { at: [0, 0], by: hit(), own: false })] });
    expect(handProblems(f)).toEqual([]);
    expect(handCovers(f).size).toBe(1);
  });
});

describe("the words at rest", () => {
  it("counts the screen's and the cards' words on the fight screen against 30, and a block of five", () => {
    const text = [run("END TURN", { block: 0 }), ...Array.from({ length: 29 }, (_, i) => run(`Card${i}`, { kind: "cards", block: i + 1 })), run("not counted", { kind: "rules" })];
    expect(wordsProblems(page({ text }))[0]).toMatch(/^31 words at rest \(screen 2 \+ cards 29\): END TURN Card0 /);
    expect(wordsProblems(page({ text: [run("one two three four five", { block: 0 })] }))).toEqual(["a block of 5 words: one two three four five"]);
  });

  it("holds a place between cases to its own target, the case file's growing past four leads", () => {
    const words = (n: number) => Array.from({ length: n }, (_, i) => run(`w${i}x`));
    const at = (hub: string, n: number, leads: number) => wordsProblems({ ...page({ screen: "board", hub, text: words(n) }), engine: { view: "board", pending: null, hand: [], leads } });
    expect(at("office", 115, 6)).toEqual([]);
    expect(at("office", 116, 6)[0]).toMatch(/^116 words on office over 115: /);
    expect(at("file", 91, 4)[0]).toMatch(/^91 words on file over 90: /);
    expect(at("file", 108, 5)).toEqual([]);
  });

  it("names a turn number outside a rule", () => {
    expect(wordsProblems(page({ text: [run("Turn 3", { clock: true })] }))).toEqual(['a turn number or Heat: "Turn 3"']);
  });
});

describe("numbers beside the engine", () => {
  it("lists a known field whose shown number is not the engine's, and no number the table does not know", () => {
    const box = { x: 0, y: 0, w: 1, h: 1 };
    const f = page({
      numbers: [
        { text: "2×7", shown: 7, field: "enemy 2 hit 1", engine: 7, box },
        { text: "18/20", shown: 18, field: "enemy 2 hp", engine: 17, box },
        { text: "49", shown: 49, field: null, engine: null, box },
      ],
    });
    expect(untrueNumbers(f).map((n) => n.field)).toEqual(["enemy 2 hp"]);
  });
});

describe("comparing a verdict from facts with the live page's", () => {
  it("reports each sentence one side has and the other lacks, counting repeats", () => {
    expect(compareVerdict(["a", "b", "b"], ["b", "a", "c"])).toEqual({ onlyFacts: ["b"], onlyLive: ["c"] });
    expect(compareVerdict([], [])).toEqual({ onlyFacts: [], onlyLive: [] });
  });
});

describe("the walker", () => {
  // `page.evaluate(collectFacts, ...)` sends only its source: a name of the module inside it is a ReferenceError in the page.
  it("names nothing of its module", () => {
    const src = collectFacts.toString();
    for (const name of ["MAX_AT_REST", "RUN_TARGETS", "runTarget", "FACTS_VERSION", "CUTSCENE_REGIONS", "MATCHED", "wordsProblems", "moveOnProblems", "offScreenProblems", "handProblems", "compareVerdict", "hitWords", "outsideWindow", "handCovers", "untrueNumbers"])
      expect(src, name).not.toMatch(new RegExp(`(?<![.\\w])${name}\\b`));
    expect(src).not.toMatch(/(?<![.\w])round\(/);
    expect(() => new Function(`return (${src});`)).not.toThrow();
  });
});
