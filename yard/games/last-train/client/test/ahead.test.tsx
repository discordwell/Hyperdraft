// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; ask delve T7-map-gate-zero): on the
// lead board the chart hands the board's view of the act ahead to its run layer (`RunLayer.ahead`, which the page's facts
// carry as `GamePageFacts.ahead`) and draws each day of it by name, the boss by his picture and his name. Without it,
// `screen.map-shows-ahead` fails every run page that offers two ways on. And the harder way is marked by the game's word
// for it with what it pays (B5.24-harder-shown). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/ahead.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step, wordsOf } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, GlyphSet, Legal } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { spokenName } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { RunPage, layerOf } from "../chart.tsx";
import type { Model, Shape } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { BLOCK_WORDS, KEYWORDS, KINDS } from "../words.tsx";

/** The game's own glyphs (glyphs.tsx), so a glyph's title is read as a player reads it. */
const GLYPH_SET: GlyphSet = glyphs;
const SHELL = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer }).getSnapshot().shell;

function modelOf(s: GameState): Model {
  const inner = observe(game, s);
  const legal: Legal<Shape>[] = inner.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { obs: { inner, lays: [], seam: [], fight: null, legal }, shown: null, view: null, legal, aim: null, rest: null, seamAt: 0, taken: [], shell: SHELL };
}

function draw(m: Model): string {
  const real = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const snap = { ...real.getSnapshot(), legal: m.legal, model: m };
  const client = { ...tiny, words: { ...tiny.words, keywords: KEYWORDS, kinds: KINDS, block: BLOCK_WORDS }, glyphs: GLYPH_SET, art: { picture: () => null, figure: () => null, standIn: () => () => '<svg xmlns="http://www.w3.org/2000/svg"/>' } };
  const store = new Proxy(real as unknown as Store<GameShape>, {
    get(t, p) {
      if (p === "game") return client;
      if (p === "getSnapshot") return () => snap;
      // The engine's own name for each action, as the client's engine gives it (protocol spokenName).
      if (p === "nameOf") return (k: string) => (m.obs === null ? k : spokenName(m.obs.inner, k));
      const v = Reflect.get(t, p, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  });
  const r = boxFor({ w: 1024, h: 768 });
  if (!r.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(RunPage, { box: r.box, model: m, send: () => undefined }))).replace(/<!-- -->/g, "");
}

const follows = (o: Observation) => o.legal.filter((l) => l.action.t === "follow");

/** The first board of a seeded run the test takes, each fight by its first play else the plain end of the turn. */
function boardWhere(difficulty: "regular" | "hard", want: (o: Observation) => boolean): GameState {
  let s = newRun(game, { seed: seed(70_001), difficulty });
  for (let i = 0; i < 4000; i++) {
    const o = observe(game, s);
    if (o.screen.view === "board" && want(o)) return s;
    if (o.screen.view === "over") break;
    const legal = legalActions(game, s);
    const pick = (t: string) => legal.find((l) => l.action.t === t);
    const a: Action = (o.screen.view === "encounter" ? (pick("play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")) : o.screen.view === "fence" ? pick("leaveFence") : o.screen.view === "study" ? pick("finishStudy") : o.screen.view === "reward" ? (pick("takeCard") ?? pick("takeRelic")) : (pick("follow") ?? pick("offDuty")))?.action ?? legal[0]!.action;
    const r = step(game, s, a, { events: false });
    if (!r.ok) throw new Error("refused");
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no such board");
}

describe("the run page's view of the act ahead", () => {
  it("hands the board's ahead to the run layer and draws each of its days by name, on each difficulty", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const m = modelOf(boardWhere(difficulty, (o) => o.legal.length >= 2));
      const o = m.obs!.inner;
      const layer = layerOf(m);
      expect(o.screen.view === "board" && layer.ahead).toEqual(o.screen.view === "board" ? o.screen.ahead : null);
      expect(layer.ahead!.days.map((d) => d.kind)).toContain("boss");
      const html = draw(m);
      for (const d of layer.ahead!.days) expect(html, `${difficulty}: ${d.name}`).toContain(`>${d.name}<`);
    }
  });

  it("draws the harder fight Hard fixes by its day, by name", () => {
    const m = modelOf(boardWhere("hard", (o) => o.screen.view === "board" && (o.screen.ahead?.days ?? []).some((d) => d.kind === "harder" && d.day > o.run.day)));
    const html = draw(m);
    const harder = (m.obs!.inner.screen as { readonly ahead: { readonly days: readonly { readonly kind: string; readonly day: number; readonly name: string }[] } }).ahead.days.find((d) => d.kind === "harder")!;
    expect(html).toContain(`data-day-name="${harder.day}"`);
    expect(html).toContain(`>${harder.name}<`);
  });
});

describe("a fight's way, how long it waits (verifier r4 finding 2)", () => {
  // On day 3 of a Hard run the Brand Inspector's way gave no last day; a water stop taken that day ran into it on day 4,
  // and only day 4's own station said it must be fought by then.
  it("says on today's way the day a fight fixed ahead must be fought by, and on every other its lead's last day", () => {
    const m = modelOf(boardWhere("hard", (o) => o.screen.view === "board" && (o.screen.ahead?.days ?? []).some((d) => d.kind === "harder" && d.day > o.run.day) && o.screen.leads.some((l) => l.harder === true)));
    const o = m.obs!.inner;
    if (o.screen.view !== "board") throw new Error("no board");
    const harder = o.screen.ahead!.days.find((d) => d.kind === "harder")!;
    const ways = layerOf(m).open.filter((w) => w.place.kind === "fight" || w.place.kind === "hard");
    const hard = ways.find((w) => w.place.name === harder.name);
    expect(hard, `today's ways name ${harder.name}`).toBeDefined();
    expect(hard!.place.tip.line).toContain(`It must be fought by day ${harder.day}.`);
    for (const w of ways.filter((x) => x !== hard)) {
      const lead = o.screen.leads.find((l) => l.title === w.place.name)!;
      expect(w.place.tip.line).toContain(`Open till day ${lead.lastDay}.`);
    }
    // Drawn so on the way's own control.
    expect(draw(m)).toContain(`It must be fought by day ${harder.day}.`);
  });
});

describe("a way on the run page", () => {
  // The HU check on the template's run page: the elite's cell said "A hard fight" and nothing of the game's word for an
  // elite or what it pays, and every game made from the template failed its slice's first gate on it.
  it("names the harder way by the game's word for it and says what each way pays, in its tooltip's title", () => {
    const m = modelOf(boardWhere("regular", (o) => follows(o).length >= 2 && o.screen.view === "board" && o.screen.leads.some((l) => l.harder === true)));
    const fights = layerOf(m).open.filter((w) => w.place.kind === "fight" || w.place.kind === "hard");
    expect(fights.length).toBeGreaterThanOrEqual(2);
    const mark = wordsOf(game).eliteLead ?? "elite";
    expect(fights.filter((w) => w.place.tip.title.includes(mark))).toHaveLength(1);
    // Its pay as the reward page says it was paid, "pays 30, a fitting and a card", never the money's word on the
    // board (T7 r1 p1, looker-screen 12: "30 scrip, a fitting and a card").
    for (const w of fights) expect(w.place.tip.title).toMatch(/: pays \d+/);
    // The hard fight's sign draws the fitting it pays; the tooltip's title is the control's own (`data-tip`).
    const html = draw(m);
    const hard = fights.find((w) => w.place.kind === "hard")!;
    expect(new RegExp(`data-tip="[^"]*${mark}[^"]*"[^>]*data-way="hard"[^>]*data-action-key="${hard.key}"`).test(html)).toBe(true);
  });
});
