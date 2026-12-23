// The rooms between fights on G2's whole screen list (the rooms unit, 2026-12-17; run/results/G2/r1/p0/architect.md):
// a boss's trophies under its room's name, with a leave of their own; the Rest room while Ruth is held, his own
// reading; the ending, the last act's own pictures or Act 1's close, then the
// video's end card, which is his block, and his block pinned on a lost run's last page; the deck drawer sorted, with the raised faces on
// a toggle and no mark for where a copy lies; and every card these pages draw open to its raised face.
//
// raised.tsx is the fight unit's: here it stands in as a wrapper that marks each card it is given, and a raised face for
// every card that has one, so what these pages hand it is read whatever its own drawing is.

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CardFaceView, EndingPanel, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalAction, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { STUDY_LEAST } from "../study.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { queueOf } from "../../mechanics/cage/data.ts";
import { CAPTION_LINES, speakerName } from "../dress.tsx";
import { RUTH_HELD } from "../acts.ts";
import client from "../index.tsx";
import { foeId } from "../../content/act3/index.ts";
import { seats } from "../skin/back_in.ts";
import type { BeastObs, BeastState, BlockCell, Model, Shape } from "../shape.tsx";
import { ART, CONTROL } from "../shape.tsx";
import type { CardNumber } from "../table.tsx";
import { cardNumbers } from "../table.tsx";
import { bareMarks, packMarks } from "../fight.tsx";
import { OPEN_TAKE_OUT, studyTip, WON_WORDS, AGAIN_WORDS, ENDING_TIPS, caughtAtGate, deckGroups, endingLines, endingPagesOf, gateTip, leaveTip, offerWords, raisedTip, rewardHeading, rewardParts, studyAll, viewsOf } from "../views.tsx";
import { lightsAt } from "../lights-up.tsx";

vi.mock("../raised.tsx", () => ({
  raisedOf: (c: CardFaceView, uid: number) =>
    c.upgrade === null ? null : { face: { uid, title: `${c.name} raised`, text: "Its raised rules.", kind: c.type, rarity: c.rarity, art: null, glyph: null, cost: null, loud: null, upgraded: true }, said: { title: c.name, line: "" } },
  RaisedFace: (p: { readonly uid: number; readonly shown?: boolean; readonly children: ReactNode }) => createElement("span", { "data-raised-of": p.uid, "data-raised-shown": p.shown === true ? "true" : "false" }, p.children),
}));

const html2text = (x: string): string => x.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const obsOf = (s: GameState): BeastObs => client.engine.observe(s as BeastState);
const legalOf = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action }));
/** The shell as the store hands it to a page, its settings with it: the ending's pictures come in by its motion. */
const SHELL: ShellState = storeWith().getSnapshot().shell;
const modelOf = (o: BeastObs, more: Partial<Model> = {}): Model => ({ obs: o, shown: o, view: null, legal: legalOf(o), aim: null, rest: null, scene: 0, shell: SHELL, ...more });
const count = (markup: string, attr: string): number => markup.split(attr).length - 1;

function storeWith(): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}

function storeOf(state: GameState): Store<Shape> {
  const store = storeWith();
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  return store;
}

function boxAt(w: number, h: number): DesignBox {
  const b = h < 500 ? boxFor({ w, h }, "phone") : boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

/** A run's state drawn as the shell draws it. */
function renderPage(state: GameState, w = 1440, h = 900, opened = false): string {
  const store = storeOf(state);
  // His deck opened over the Shop, as a press on its take-out offer opens it (LN539).
  if (opened) store.send({ kind: "local", msg: OPEN_TAKE_OUT });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));
}

/** A view of the client's drawn alone with a model of its own, in the store of `state`. */
function renderView(state: GameState, View: unknown, m: Model, w = 1440, h = 900): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state) as unknown as Store<GameShape> }, createElement(View as never, { model: m, send: () => {}, box: boxAt(w, h) } as never)));
}

type Seen = "card" | "fence" | "choice" | "study";

/** The first state of each page of `want`, from seeds' runs played by the sim's expert, taking a Shop and a Rest room and Ruth's page where offered. */
function pagesOf(want: readonly Seen[]): ReadonlyMap<Seen, GameState> {
  const found = new Map<Seen, GameState>();
  const spec = parseFlags(["--skill", "expert", "--game", "beast"]).spec;
  for (let n = 1; n <= 16 && want.some((w) => !found.has(w)); n++) {
    const bot = makeBot(game, spec);
    bot.reset();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 800 && s.screen.screen !== "over" && want.some((w) => !found.has(w)); i++) {
      const g = gameForRun(game, s.run);
      const o = obsOf(s);
      const v = o.screen.view;
      const choosing = v === "board" && o.legal.some((l) => l.action.t === "offDuty");
      // Ruth's page goes back to the Rest room's choice; a "?" room's prize opens a page of the same view that does not.
      const ruths = o.screen.view === "study" && o.screen.back === true;
      const seen: Seen | null = v === "reward" && o.screen.choice.choice === "card" && o.screen.opening !== true ? "card" : choosing ? "choice" : v === "fence" ? v : ruths ? "study" : null;
      if (seen !== null && !found.has(seen)) found.set(seen, s);
      const kindOf = (l: Legal<Shape>) => o.run.map?.stops.find((x) => x.id === (l.action as { stop?: string }).stop)?.kind;
      const go = legalOf(o).find((l) => l.action.t === "travel" && ["shop", "rest"].includes(kindOf(l) ?? ""));
      const study = o.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
      const key = go?.key ?? study?.key ?? bot.decide(o, publicModel(g, s)).key;
      const a = legalAction(g, s, key as string);
      if (a === null) throw new Error(`seed ${n}: ${key} is not legal`);
      const r = step(g, s, a.action);
      if (!r.ok) throw new Error(`seed ${n}: ${key} was refused`);
      s = r.state;
    }
  }
  const missing = want.filter((w) => !found.has(w));
  if (missing.length > 0) throw new Error(`no run of seeds 1 to 16 came to ${missing.join(", ")}`);
  return found;
}

const PAGES = pagesOf(["card", "fence", "choice", "study"]);

/** The page's observation in Act 2 with Ruth held (acts.ts `ruthHeld`), as a run past Act 2's middle room holds it. */
const held = (o: BeastObs): BeastObs => ({ ...o, run: { ...o.run, act: 2, flags: [...o.run.flags, RUTH_HELD] } });

/** A block of cells as the engine reads it (engine.tsx `blockOf`). */
const BLOCK: readonly BlockCell[] = [
  { heads: 2, kinds: ["beast_moth", "beast_chair"], classes: ["safe", "safe"], days: 4, hundred: false },
  { heads: 1, kinds: ["beast_guard"], classes: ["euclid"], days: 103, hundred: true },
];

describe("a page that leaves", () => {
  /** The first room, as he goes into it. */
  const fight = (() => {
    let s = newRun(game, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 9 && obsOf(s).screen.view !== "encounter"; i++) {
      const r = step(gameForRun(game, s.run), s, obsOf(s).legal[0]!.action);
      if (!r.ok) throw new Error("the way in was refused");
      s = r.state;
    }
    return s;
  })();
  const { run, rest, reward, services } = viewsOf(null);

  // Regression (2026-12-23, filmed): as he went into a fight, the fight's actions stood over the plan as buttons, eleven
  // reading PLAY and one ENDTURN. The run's page is on the choice's board here: one with a way on has the same view.
  it.each([
    ["the plan", "choice", run],
    ["the Rest room", "choice", rest],
    ["the reward", "card", reward],
    ["the shop", "fence", services["fence"]],
    ["Ruth's page", "study", services["study"]],
  ] as const)("%s has none of the next page's actions on it, on a desk and on a phone", (_, at, View) => {
    const next = modelOf(obsOf(fight));
    expect(next.legal.map((l) => l.action.t)).toEqual(expect.arrayContaining(["play", "endTurn"]));
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      const markup = renderView(fight, View, { ...next, shown: obsOf(PAGES.get(at)!) }, w, h);
      expect(markup.length).toBeGreaterThan(1000);
      expect(next.legal.filter((l) => markup.includes(`data-action-key="${l.key}"`)).map((l) => l.key)).toEqual([]);
    }
  });
});

describe("a boss's trophies (screens.json 'Boss relic choice': one of three from the boss's own room, or none)", () => {
  /** A reward page offering the boss's three trophies, after the act's boss: the core's own queue with a boss's relic choice at its head. */
  const bossTrophies = (): GameState => {
    const s = structuredClone(PAGES.get("card")!);
    if (s.screen.screen !== "reward") throw new Error("no reward page");
    const boss = game.content.acts[0]!.boss.fallback;
    const three = Object.keys(game.content.relics).filter((r) => !s.run.relics.includes(r as never)).slice(0, 3);
    s.screen.queue = [{ choice: "bossRelic", options: three as never }];
    s.run.lastEncounter = { case: boss, result: "victory", way: null, turns: 9 } as never;
    return s;
  };

  it("heads the page by the boss's room, gives each trophy its control and the leave its own, with what it does", () => {
    const s = bossTrophies();
    const o = obsOf(s);
    const boss = game.content.cases[game.content.acts[0]!.boss.fallback]!.name;
    expect(rewardHeading(o)).toEqual({ glyph: "boss", words: `${boss}'s room: pick a trophy` });
    const parts = rewardParts(modelOf(o));
    expect(parts.trophies).toHaveLength(3);
    for (const t of parts.trophies) expect(t.k, t.name).not.toBeNull();
    expect(parts.plain.map((l) => l.action.t)).toEqual(["leaveRelic"]);
    const markup = renderPage(s);
    // On the page the lockers' sign says whose room; the words name the choice to what reads it.
    expect(html2text(markup)).toContain(`aria-label="${boss}'s room: pick a trophy"`);
    for (const t of parts.trophies) expect(markup).toContain(`data-action-key="${t.k}"`);
    // The leave of three says "them", as the engine's name does, and says what it does behind its hover.
    const leave = new RegExp(`<button[^>]*data-action-key="${parts.plain[0]!.key}"[^>]*>`).exec(markup)?.[0] ?? "";
    expect(html2text(leave)).toContain(`data-tip="${leaveTip(true).title}" data-tip-line="${leaveTip(true).line}"`);
    expect(markup).toContain(">LEAVE THEM<");
    // The boss's close is said over its card reward after these, not here: over three trophies it ran the page past its
    // budget of words.
    expect(markup).not.toContain("data-story-line");
  });

  it("leaves one trophy as 'it'", () => {
    expect(leaveTip(false).title).toBe("Leave it");
    const s = bossTrophies();
    if (s.screen.screen === "reward") s.screen.queue = [{ choice: "prizeRelic", options: [(s.screen.queue[0] as { options: readonly string[] }).options[0]] as never }];
    expect(renderPage(s)).toContain(">LEAVE IT<");
  });
});

describe("the Rest room while Ruth is held (story 6.4: he reads it himself, with the book upside down)", () => {
  it("draws his own reading over Ruth's page, with the same cards, and only while she is held", () => {
    const state = PAGES.get("study")!;
    const o = obsOf(state);
    const study = viewsOf(null).services["study"]!;
    const free = renderView(state, study, modelOf(o));
    const reading = renderView(state, study, modelOf(held(o)));
    expect(free).not.toContain("data-reading");
    expect(count(reading, "data-reading")).toBe(1);
    // The run may hold Reading Glasses, which make it four.
    const said = studyTip(studyAll(o));
    expect(html2text(reading)).toContain(`aria-label="${said.title}"`);
    expect(reading).toContain(`data-tip-line="${said.line}"`);
    // The same cards, each still its control.
    expect(count(reading, "data-was=")).toBe(count(free, "data-was="));
    expect(count(reading, "data-was=")).toBeGreaterThan(0);
    // His reading is no control.
    expect(/<button[^>]*data-reading/.test(reading)).toBe(false);
  });

  // Regression (G2 r1 integrator, 2026-12-17): a deck of 23 on Ruth's page at 1024 by 768, under his reading, laid its
  // cards 72 wide and Duck's rules stood 28 px past their box (screen.clipping, frame study-held).
  it("draws a crowded page's cards no smaller than their words are read at, in a list that scrolls", () => {
    const state = PAGES.get("study")!;
    const o = obsOf(state);
    if (o.screen.view !== "study") throw new Error("no study page");
    const ups = o.screen.upgrades;
    const crowded = { ...held(o), screen: { ...o.screen, upgrades: Array.from({ length: 23 }, (_, i) => ({ ...ups[i % ups.length]!, uid: 5000 + i })) } } as unknown as BeastObs;
    const study = viewsOf(null).services["study"]!;
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
      const markup = renderView(state, study, modelOf(crowded), w, h);
      const each = [...markup.matchAll(/data-card-zone="study"[^>]*style="[^"]*width:(\d+)px/g)].map((m) => Number(m[1]));
      expect(each, `${w}`).toEqual(Array.from({ length: 23 }, () => STUDY_LEAST));
      expect(count(markup, "data-rules-hover"), `${w}`).toBe(0);
      expect(markup, `${w}`).toMatch(/overflow-y:auto[^>]*><div[^>]*data-zone="study"/);
    }
  });

  it("says on the Rest room's choice what it does, and never that Ruth does it", () => {
    const state = PAGES.get("choice")!;
    // The run may hold Reading Glasses, which make it four.
    const said = offerWords("study", 10, studyAll(obsOf(state))).tip;
    expect(`${said.title} ${said.line}`).not.toMatch(/Ruth/);
    const markup = renderView(state, viewsOf(null).rest!, modelOf(held(obsOf(state))));
    const b = /<button[^>]*data-control="choose-study"[^>]*>/.exec(markup)?.[0] ?? "";
    expect(html2text(b)).toContain(`data-tip="${said.title}"`);
  });
});

describe("the ending (screens.json 'Death and victory')", () => {
  const over = (result: "won" | "lost", ending: readonly EndingPanel[], block: readonly BlockCell[]): BeastObs => {
    const o = obsOf(PAGES.get("card")!);
    return { ...o, screen: { view: "over", result, ending }, block, inCells: block.reduce((a, c) => a + c.heads, 0), legal: [] } as BeastObs;
  };
  const DAY_ONE: readonly EndingPanel[] = [
    { panel: "scene/a3-end", lines: [{ name: "the Beast", says: "Everybody, this is SCP-3125.", narrated: true }] },
    { panel: "scene/a3-end-2", lines: [{ name: "SCP-3125", says: "Stop looking at me." }, { name: "the Beast", says: "Congratulations! You're famous.", narrated: true }] },
  ];
  const ending = viewsOf(null).ending;
  const draw = (o: BeastObs, scene: number) => html2text(renderView(PAGES.get("card")!, ending, modelOf(o, { scene })));

  it("plays the last act's own pictures as the observation gives them, a page each, then the video's end card", () => {
    const o = over("won", DAY_ONE, BLOCK);
    const pages = endingPagesOf(o);
    expect(pages.map((p) => p.picture)).toEqual(["scene/a3-end", "scene/a3-end-2", ART.endCard]);
    expect(pages[1]!.lines).toEqual([
      { by: "SCP-3125", text: "Stop looking at me." },
      { by: "The Beast", text: "Congratulations! You're famous." },
    ]);
    expect(pages.at(-1)).toEqual({ picture: ART.endCard, lines: [], card: true });
    const first = draw(o, 0);
    expect(first).toContain("Everybody, this is SCP-3125.");
    expect(first).toContain('data-control="ending-continue"');
    // The story's pictures come first: the next video waits on the end card.
    expect(first).not.toContain('data-control="again"');
  });

  // The ending is a page of its own, so screen.dress holds each line over its picture to CAPTION_WORDS;
  // Day One opens on a line of twenty words (bible a3-end), two lines to a picture.
  it("says the last act's lines as captions within a caption's words, a few to a page, each page's first named", () => {
    const words = (s: string) => s.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
    const end = story.scenes.find((s) => s.key === "a3-end")!.lines!;
    const lines = end.map((l) => ({ name: speakerName(l.by), says: l.text }));
    const panels: EndingPanel[] = [];
    for (let i = 0; i < lines.length; i += 2) panels.push({ panel: "scene/a3-end", lines: lines.slice(i, i + 2) });
    const pages = endingPagesOf(over("won", panels, [])).slice(0, -1);
    expect(Math.max(...end.map((l) => words(l.text)))).toBeGreaterThan(CAPTION_WORDS);
    for (const p of pages) {
      expect(p.lines.length).toBeGreaterThan(0);
      expect(p.lines.length).toBeLessThanOrEqual(CAPTION_LINES);
      expect(p.lines[0]!.by).not.toBeNull();
      for (const l of p.lines) expect(words(`${l.by ?? ""} ${l.text}`), l.text).toBeLessThanOrEqual(CAPTION_WORDS);
    }
    // Every word, in order.
    expect(pages.flatMap((p) => p.lines.map((l) => l.text)).join(" ")).toBe(end.map((l) => l.text).join(" "));
    // The picture holds still from page to page: every page keeps the room of the most lines any page says.
    const most = Math.max(...pages.map((p) => p.lines.length));
    for (const n of [0, 1]) expect(/min-height:calc\((\d+) \*/.exec(draw(over("won", panels, []), n))?.[1]).toBe(String(most));
  });

  it("plays Act 1's close where the observation gives no ending, then the end card", () => {
    const pages = endingPagesOf(over("won", [], []));
    const close = endingLines(true);
    expect(pages).toHaveLength(Math.ceil(close.length / 2) + 1);
    expect(pages.slice(0, -1).every((p) => p.picture === ART.close(1))).toBe(true);
    expect(pages.slice(0, -1).flatMap((p) => p.lines)).toEqual(close);
    expect(pages.at(-1)!.card).toBe(true);
  });

  it("ends a won run on the end card: what it was, his block pinned up, the next video and the title, each with what it does", () => {
    const o = over("won", DAY_ONE, BLOCK);
    const card = draw(o, endingPagesOf(o).length - 1);
    expect(card).toContain(`>${WON_WORDS}<`);
    // Regression (G2 r2 p0, the looker-screen 4, 2026-12-17): it stood small at the card's foot under an empty band of
    // lines; it stands in that band, once.
    expect(card.slice(card.indexOf("data-scene-lines="))).toMatch(new RegExp(`^[^]*?data-caption[^>]*>[^]*?>${WON_WORDS}<`));
    expect(card.split(WON_WORDS).length - 1).toBe(1);
    expect(card).toMatch(new RegExp(`data-tip="${AGAIN_WORDS.won}"[^>]*data-control="again"[^>]*>${AGAIN_WORDS.won}, on Regular<`));
    expect(card).toContain('data-control="choose-run"');
    expect(card).toContain(`data-tip="${ENDING_TIPS.title.title}" data-tip-line="${ENDING_TIPS.title.line}"`);
    expect(card).toContain(`data-control="${CONTROL.toTitle}"`);
    expect(card).not.toContain('data-control="ending-continue"');
    // His block, each cell behind its door with its days, as the facts give them; no score.
    expect(count(card, 'data-region="ending-block"')).toBe(1);
    expect(count(card, "data-block-cell=")).toBe(BLOCK.length);
    expect(card).toContain(`data-value-of="cell-days:1">${BLOCK[1]!.days}<`);
    expect(card).not.toMatch(/score/i);
  });

  // The last picture is the run's own block (the coordinator, 2026-12-23): the very things he shut in, each cell theirs.
  it("shows a won run's last picture with the very things he shut in, and nobody who is elsewhere by then", () => {
    const caught = (block: readonly BlockCell[]) => [...draw(over("won", DAY_ONE, block), 2).matchAll(/data-caught="([a-z0-9_]+)"/g)].map((m) => m[1]!);
    expect(caught(BLOCK)).toEqual(BLOCK.flatMap((c) => c.kinds));
    const boss = (kind: string): BlockCell => ({ heads: 1, kinds: [kind], classes: ["keter"], days: 0, hundred: false });
    // The Doorman holds the Beast's own door and SCP-3125 is in its room, so neither has a cell of the block.
    const more = [...BLOCK, boss(foeId("gate_one")), boss(foeId("gate_two")), boss(foeId("scp_3125"))];
    for (const e of ["gate_one", "gate_two", "scp_3125"] as const) expect(game.content.enemies[foeId(e) as never], e).toBeDefined();
    expect(caught(more)).toEqual(BLOCK.flatMap((c) => c.kinds));
    expect(count(draw(over("won", DAY_ONE, more), 2), "data-block-cell=")).toBe(BLOCK.length);
    // The things themselves, not a picture of his block that is the same for every run; none pinned over it.
    expect(caught([])).toEqual([]);
    expect(draw(over("won", DAY_ONE, []), 2)).toContain('data-back-in="0"');
  });

  it("finds every cell of a block a place of its own round his, at the desk and on a phone, however many he shut", () => {
    for (const size of [{ w: 1705, h: 699 }, { w: 1259, h: 508 }, { w: 488, h: 340 }, { w: 420, h: 250 }])
      for (let count = 0; count <= 60; count++) {
        const { his, cells, spare } = seats(count, size);
        const at = `${count} at ${size.w} by ${size.h}`;
        expect(cells.length, at).toBe(count);
        const all = [his, ...cells, ...spare];
        for (const s of all) expect(s.x >= -0.01 && s.y >= 0 && s.x + s.w <= size.w + 0.01 && s.y + s.h <= size.h + 0.01, at).toBe(true);
        for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y + 0.01 || b.y + b.h <= a.y + 0.01, at).toBe(true);
        // Those beside his fill first: on the end card a won run's deals lie over the ones under it.
        const under = (s: { readonly y: number }): boolean => s.y >= his.y + his.h - 0.01;
        if (cells.some(under)) expect(spare.every(under), at).toBe(true);
        // His own stays the largest.
        for (const s of cells) expect(s.h, at).toBeLessThan(his.h);
      }
  });

  it("stops a lost run's video before its end card, his block pinned on its last page where it caged something", () => {
    const lost = over("lost", [], BLOCK);
    expect(endingPagesOf(lost).some((p) => p.card === true)).toBe(false);
    const last = draw(lost, 1);
    expect(count(last, "data-block-cell=")).toBe(BLOCK.length);
    // The next run is one press from either page, on the difficulty just lost on (2026-12-22).
    for (const n of [0, 1]) {
      const hard = draw({ ...lost, run: { ...lost.run, difficulty: "hard" } } as BeastObs, n);
      expect(hard).toMatch(new RegExp(`data-control="again"[^>]*>${AGAIN_WORDS.lost}, on Hard<`));
    }
    expect(last).not.toContain(WON_WORDS);
    expect(draw(over("lost", [], []), 0)).not.toContain("ending-block");
  });

  // The coordinator, 2026-12-23: door after door lights up with whom he shut in, then the line on the wall.
  it("lights his cells up one after another, then the line, and is done in under three seconds however many he shut", () => {
    for (const of of [1, 2, 7, 12, 60]) {
      const at = Array.from({ length: of + 1 }, (_, i) => lightsAt(i, of));
      for (const [i, t] of at.entries()) expect(t, `${i} of ${of}`).toBeGreaterThan(at[i - 1] ?? 0);
      expect(at.at(-1)! + 420, `${of}`).toBeLessThan(3000);
    }
  });

  it("ends either run on its line, large in the room under the picture, once", () => {
    for (const [o, n, line] of [[over("won", DAY_ONE, BLOCK), 2, WON_WORDS], [over("lost", [], BLOCK), 1, endingLines(false)[0]!.text]] as const) {
      const page = draw(o, n);
      expect(page.slice(page.indexOf("data-scene-lines=")), line).toContain(`>${line}<`);
      expect(page.split(line).length - 1, line).toBe(1);
      expect(Number(new RegExp(`data-caption[^>]*font-size:(\\d+)px`).exec(page)?.[1]), line).toBeGreaterThanOrEqual(56);
    }
  });

  it("shows the hard rooms walked past as caught at the gate, by who waited there, and none where the last fight read none", () => {
    // The front gate's queue (story 6.2): the first thing of each Hard room walked past, in the line's order.
    const passed = game.content.map!.passed ?? {};
    const rooms = Object.keys(passed).slice(0, 2);
    const run = (f: readonly string[]) => ({ run: { ...obsOf(PAGES.get("card")!).run, flags: f as never } });
    const names = rooms.map((c) => game.content.enemies[game.content.cases[c as never]!.enemies[0]!.enemy]!.name);
    const flags = rooms.map((c) => passed[c as never]!);
    expect(caughtAtGate(game, run(flags))).toEqual(queueOf(game, flags).map((e) => game.content.enemies[e as never]!.name));
    expect([...caughtAtGate(game, run(flags))].sort()).toEqual([...names].sort());
    expect(caughtAtGate(game, run([]))).toEqual([]);
    // A game whose last fight reads no walked-past room: none caught.
    const last = game.content.acts.at(-1)!.boss.fallback;
    const plain = { ...game, content: { ...game.content, cases: { ...game.content.cases, [last]: { ...game.content.cases[last]!, mech: {} } } } } as typeof game;
    expect(caughtAtGate(plain, run(rooms.map((c) => passed[c as never]!)))).toEqual([]);
    expect(gateTip([names[0]!]).title).toBe("Caught at the gate: 1");
    expect(gateTip([names[0]!]).line).toContain(names[0]!);
  });

  // Regression (the G2 verifier's break gate-caught-hidden, 2026-12-17): with GateCaught drawing nothing, every test and
  // check passed, and the end card never showed the hard rooms caught at the gate (screens.json "Death and victory").
  it("draws the gate's mark and how many it caught on the won run's end card", () => {
    const base = over("won", DAY_ONE, BLOCK);
    const passed = Object.values(game.content.map!.passed ?? {});
    expect(passed.length).toBeGreaterThan(1);
    const won = (flags: readonly string[]): BeastObs => ({ ...base, run: { ...base.run, flags: flags as never } });
    const two = won(passed.slice(0, 2));
    expect(caughtAtGate(game, two).length).toBe(2);
    const card = draw(two, endingPagesOf(two).length - 1);
    expect(card).toContain('data-gate-caught="2"');
    expect(card).toContain(`data-tip="${gateTip(caughtAtGate(game, two)).title}"`);
    // None walked past: no mark.
    expect(draw(won([]), endingPagesOf(won([])).length - 1)).not.toContain("data-gate-caught");
  });
});

describe("the deck drawer (screens.json 'Deck view': every card, its raised face on a toggle, sorted)", () => {
  const deck = viewsOf(null).drawers["deck"]!;

  it("shows the cards sorted by name, then by how far each is made better", () => {
    const cards = [
      { card: "b", name: "Bravo", tier: 0, uid: 1 },
      { card: "a", name: "Alpha", tier: 1, uid: 2 },
      { card: "b", name: "Bravo", tier: 0, uid: 3 },
      { card: "a", name: "Alpha", tier: 0, uid: 4 },
    ];
    expect(deckGroups(cards).map((g) => [g.card.name, g.card.tier, g.n])).toEqual([
      ["Alpha", 0, 1],
      ["Alpha", 1, 1],
      ["Bravo", 0, 2],
    ]);
    const state = PAGES.get("fence")!;
    const o = obsOf(state);
    const markup = html2text(renderView(state, deck, modelOf(o)));
    const names = [...markup.matchAll(/<span [^>]*data-tip="([^"]*)"[^>]*data-rules-hover=""/g)].map((x) => x[1]!);
    expect(names).toEqual(deckGroups(o.run.deck).map((g) => g.card.name));
  });

  it("has a toggle with what it does, and turned on stands each card's raised face in its place", () => {
    const state = PAGES.get("fence")!;
    const o = obsOf(state);
    const off = html2text(renderView(state, deck, modelOf(o)));
    const toggle = /<button[^>]*data-control="raised"[^>]*>/.exec(off)?.[0] ?? "";
    expect(toggle).toContain(`data-tip="${raisedTip(false).title}"`);
    expect(toggle).toContain('aria-pressed="false"');
    expect(off).not.toContain('data-raised-shown="true"');
    const on = html2text(renderView(state, deck, modelOf(o, { raised: true })));
    expect(/<button[^>]*data-control="raised"[^>]*>/.exec(on)?.[0]).toContain(`data-tip="${raisedTip(true).title}"`);
    const groups = deckGroups(o.run.deck);
    const raisable = groups.filter((g) => g.card.upgrade !== null);
    expect(raisable.length).toBeGreaterThan(0);
    // Each card with a raised face shows it in its place, its title on the face and its rules behind its hover; one
    // with none stays as it is.
    expect(count(on, 'data-raised-shown=""')).toBe(raisable.length);
    for (const g of raisable) {
      expect(on).toContain(`data-tip="${g.card.name} raised" data-tip-line="Its raised rules."`);
      expect(on).toContain(`>${g.card.name} raised<`);
    }
    expect(count(on, "data-raised-of=")).toBe(groups.length - raisable.length);
  });

  // The cut the deck drawer's narrow faces once had (the lookers, T7 r1 p1): a raised face shown there keeps its rules
  // behind its hover too, never drawn at 104 px.
  it("draws no rules on a raised face it shows, as on any face it shows", () => {
    const state = PAGES.get("fence")!;
    const on = renderView(state, deck, modelOf(obsOf(state), { raised: true }));
    expect(on).not.toContain(">Its raised rules.<");
  });

  it("stands no toggle where no card has a raised face to show", () => {
    const state = PAGES.get("fence")!;
    const o = obsOf(state);
    const flat = { ...o, run: { ...o.run, deck: o.run.deck.map((c) => ({ ...c, upgrade: null })) } } as BeastObs;
    expect(renderView(state, deck, modelOf(flat))).not.toContain('data-control="raised"');
  });

  // B5.15-shuffle-marks: a pile view marks no difference that no longer matters to play.
  it("draws a copy the same wherever it lies in a fight: the drawer marks nothing a shuffle or a pile did", () => {
    const fight = newRun(game, { seed: seed(3), difficulty: "regular", profile: NEW_PROFILE });
    if (fight.screen.screen !== "encounter") throw new Error("a new run opens on no fight");
    const moved = structuredClone(fight);
    if (moved.screen.screen !== "encounter") throw new Error("no fight");
    const piles = moved.screen.enc.piles;
    piles.discard = piles.hand.map((h) => h.uid);
    piles.hand = [];
    const draw = (s: GameState) => renderView(s, deck, modelOf(obsOf(s)));
    expect(draw(moved)).toBe(draw(fight));
  });
});

describe("a face drawn without its rules", () => {
  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the deck drawer, the Shop's deck row and a crowded Ruth's page drew
  // each card as its name, its glyph and an empty words box, which read as a card whose words failed to draw; the deck
  // drawer's "Made better" toggle changed only a "+" on the names.
  it("shows what it does as glyphs and numbers where its words would be, made better on the toggle", () => {
    const state = PAGES.get("fence")!;
    const o = obsOf(state);
    const deck = viewsOf(null).drawers["deck"]!;
    const plain = renderView(state, deck, modelOf(o));
    const faces = plain.split("data-bare-face=").slice(1);
    expect(faces.length).toBeGreaterThan(0);
    expect(count(plain, "data-face-numbers=")).toBeGreaterThan(0);
    // Every face whose card prints a number shows it (with its Loud chip and its copies, among the same marks).
    const numbered = deckGroups(o.run.deck).filter((g) => cardNumbers(o, g.card).length > 0).length;
    expect(count(plain, "data-card-number=")).toBeGreaterThanOrEqual(numbered);
    expect(count(plain, "data-face-numbers=")).toBeGreaterThanOrEqual(numbered);
    // The shop's deck row and a crowded Ruth's page draw their bare faces the same way.
    expect(count(renderPage({ ...state, run: { ...state.run, gold: 999 } }, 1440, 900, true).split('data-region="take-out-deck"')[1] ?? "", "data-face-numbers=")).toBeGreaterThan(0);
    // Made better on the toggle: a number the raised face prints differently is drawn so.
    const raised = renderView(state, deck, { ...modelOf(o), raised: true } as Model);
    const nums = (m: string): string => m.split("data-face-numbers=").slice(1).map((x) => x.split("data-bare-face=")[0]!.replace(/<[^>]*>/g, " ").replace(/[^0-9]+/g, " ").trim()).join("|");
    expect(nums(plain)).not.toBe("");
    expect(nums(raised)).not.toBe(nums(plain));
  });

  // Regression (G2 r2 p0, the looker-screen 1, 2026-12-17): the numbers stood at a fixed height over a Loud chip of their
  // own, so on a face whose name took three lines they covered it (Jump Scare and Hello, Everybody! on the Shop's deck row at
  // 1280 by 720; most names with a deck of 30 at 1024 by 768).
  it("stands its numbers and its Loud chip under its name, small where the name leaves less room, and none where it leaves none", () => {
    const jump: CardNumber[] = [{ glyph: "scare", n: 12 }];
    // A face 56 by 87 (the Shop's row of 25 at 1280 by 720): a name of one line, of two, then of three, ending 46 px down.
    for (const [nameFoot, small, loud] of [
      [24, false, true],
      [34, true, true],
      [46, false, false],
    ] as const) {
      const m = bareMarks([...jump, { loud: 3 }], 56, 87, nameFoot)!;
      expect(m, `${nameFoot}`).not.toBeNull();
      expect([m.small, m.rows.flat().some((x) => "loud" in x)], `${nameFoot}`).toEqual([small, loud]);
      expect(87 - 8 - packMarks(m.rows.flat(), 56, m.small).tall, `${nameFoot}`).toBeGreaterThanOrEqual(nameFoot + 2);
    }
    // A face 44 by 69 (a deck of 30 at 1024 by 768) whose name takes three lines: its marks go behind its hover.
    expect(bareMarks([...jump, { loud: 3 }], 44, 69, 60)).toBeNull();
    // The face's Loud chip stands among its marks, not at a place of its own over them.
    const fence = PAGES.get("fence")!;
    const page = renderPage({ ...fence, run: { ...fence.run, gold: 999 } }, 1280, 720, true);
    const row = page.slice(page.indexOf('data-region="take-out-deck"'));
    expect(row).not.toBe(page.slice(-1));
    expect(count(row, "data-bare-face=")).toBeGreaterThan(0);
    expect(count(row, 'class="card-over"')).toBe(0);
    for (const face of row.split("data-bare-face=").slice(1)) {
      const marks = face.split("data-face-numbers=")[1] ?? "";
      if (face.includes("data-loud=")) expect(marks).toContain("data-loud=");
    }
  });

  // Regression (G2 r2 p0, the looker-screen 2, 2026-12-17): in the deck drawer a card's copies were a badge on its
  // corner, under the next row's rarity tag ("×3" read as a tag and a 3) and over its own last chip.
  it("counts a drawer's copies among the face's marks, never on a corner over the next row", () => {
    const state = PAGES.get("fence")!;
    const o = obsOf(state);
    const drawer = renderView(state, viewsOf(null).drawers["deck"]!, modelOf(o), 1280, 720);
    const groups = deckGroups(o.run.deck).filter((g) => g.n > 1);
    expect(groups.length).toBeGreaterThan(0);
    for (const g of groups) {
      const face = drawer.split(`data-copies="${g.n}"`).slice(1).find((x) => x.includes(`data-card="${g.card.name}`)) ?? "";
      const marks = face.split("data-face-numbers=")[1]?.split("data-copies=")[0] ?? "";
      expect(marks, g.card.name).toContain(`data-copies-chip="${g.n}"`);
    }
    expect(drawer).not.toMatch(/right:-4px;bottom:-4px/);
    expect(packMarks([{ glyph: "block", n: 5 }, { glyph: "calm", n: null }, { copies: 2 }], 126, false).rows).toHaveLength(1);
  });
});

describe("every card the rooms draw opens its raised face (raised.tsx `RaisedFace`)", () => {
  it("hands every card face of the reward, the shop, Ruth's page and the deck drawer to the raised face", () => {
    for (const p of ["card", "fence", "study"] as const) {
      const markup = renderPage(PAGES.get(p)!);
      expect(count(markup, "data-card="), p).toBeGreaterThan(0);
      expect(count(markup, "data-raised-of="), p).toBe(count(markup, "data-card="));
    }
    const state = PAGES.get("fence")!;
    const drawer = renderView(state, viewsOf(null).drawers["deck"]!, modelOf(obsOf(state)));
    expect(count(drawer, "data-raised-of=")).toBe(count(drawer, "data-card="));
  });
});
