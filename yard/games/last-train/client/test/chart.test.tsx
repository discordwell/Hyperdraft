// The run page between fights: the act's chart, the shell's RunMap drawn from the run's own map (chart.tsx;
// B5.27-run-page), and what the stop stood on offers under it. Drawn here from board states a seeded run of the pack
// reaches, each over a store that holds the page's legal actions, so every control a page draws is held to its key.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/chart.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, GlyphSet, Legal } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { METRICS } from "../../../../packages/shell/src/theme/css.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { spokenName } from "../../../../packages/protocol/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { offerPrice } from "../../mechanics/train/runstate.ts";
import { BAR_LAYER, FITTING_LINE, RunPage, UNKNOWN_SAYS, bossName, chartWords, goldOfStop, layerOf, mapGlyphs, paysLine, pickedWords, runParts, troubleOfMark } from "../chart.tsx";
import { FIG, GLYPHS } from "../shape.tsx";
import type { Model, Shape } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { terms } from "../../wiki/terms.ts";
import { thingPage } from "../wiki.tsx";
import { BLOCK_WORDS, KINDS } from "../words.tsx";

// ---- fixtures: board states of the pack, and a store that holds a page's legal actions -------------------------------

/** The game's own glyphs (glyphs.tsx), so a glyph's title is read as a player reads it. */
const GLYPH_SET: GlyphSet = glyphs;

/** The page's model over a pack's state: its observation as the client's engine wraps it. */
function modelOf(s: GameState, more: Partial<Model> = {}): Model {
  const inner = observe(game, s);
  const legal: Legal<Shape>[] = inner.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  const obs = { inner, lays: [], seam: [], fight: null, legal };
  return { obs, shown: null, view: null, legal, aim: null, rest: null, seamAt: 0, shell: undefined as never, ...more };
}

/** A store of the shell's fixture game that answers with this page's model and legal actions, and this game's words. */
function storeFor(m: Model): Store<GameShape> {
  const real = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const snap = { ...real.getSnapshot(), legal: m.legal, model: m };
  const client = { ...tiny, words: { ...tiny.words, keywords: {}, terms, kinds: KINDS, block: BLOCK_WORDS }, glyphs: GLYPH_SET, art: { picture: () => null, figure: () => null, standIn: () => () => '<svg xmlns="http://www.w3.org/2000/svg"/>' }, wiki: { thingPage } };
  return new Proxy(real as unknown as Store<GameShape>, {
    get(t, p) {
      if (p === "game") return client;
      if (p === "getSnapshot") return () => snap;
      // The engine's own name for each action, as the client's engine gives it (protocol spokenName).
      if (p === "nameOf") return (k: string) => (m.obs === null ? k : spokenName(m.obs.inner, k));
      const v = Reflect.get(t, p, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  });
}

const box = (w: number, h: number) => {
  const r = boxFor({ w, h }, "desk", true);
  if (!r.ok) throw new Error("no box");
  return r.box;
};

/** The run page drawn over a model, at a window's size. */
function draw(m: Model, w = 1440, h = 900): string {
  const shell = { ...storeFor(m).getSnapshot().shell };
  const model = { ...m, shell };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeFor(model) }, createElement(RunPage, { box: box(w, h), model, send: () => undefined }))).replace(/<!-- -->/g, "");
}

/** The kind of a stop of the run's map as the state holds it (a stop hidden on the map included). */
const kindOf = (s: GameState, stop: string): string | undefined => s.run.map?.stops.find((x) => x.id === stop)?.kind;

/**
 * A seeded run of the pack to the first board `want` takes, Daisy kept at full health: each fight by its first play else
 * the plain end of the turn; a reward's card or fitting taken; the shop and the engine shed left; on the board a stop of
 * the kind `prefer` names where one is open (else the `i`th by seven), Water's first offer, a stop's first offer.
 */
function boardWhere(want: (o: Observation, s: GameState) => boolean, opts: { readonly seeds?: readonly number[]; readonly prefer?: string } = {}): GameState {
  for (const n of opts.seeds ?? [7, 8, 9, 10, 11, 12]) {
    const found = boardOn(n, want, opts.prefer);
    if (found !== null) return found;
  }
  throw new Error("no such board");
}

function boardOn(n: number, want: (o: Observation, s: GameState) => boolean, prefer: string | undefined): GameState | null {
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 6000; i++) {
    const o = observe(game, s);
    if (o.screen.view === "board" && want(o, s)) return s;
    if (o.screen.view === "over") break;
    const legal = legalActions(game, s);
    let a: Action = legal[0]!.action;
    if (o.screen.view === "encounter") a = (legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal[0]!).action;
    else if (o.screen.view === "reward") a = (legal.find((l) => l.action.t === "takeCard") ?? legal.find((l) => l.action.t === "takeRelic") ?? legal[0]!).action;
    else if (o.screen.view === "fence") a = legal.find((l) => l.action.t === "leaveFence")!.action;
    else if (o.screen.view === "study") a = (legal.find((l) => l.action.t === "finishStudy") ?? legal[0]!).action;
    else if (o.screen.view === "board") {
      const ways = legal.filter((l) => l.action.t === "travel");
      const preferred = ways.find((l) => l.action.t === "travel" && kindOf(s, l.action.stop) === prefer);
      a = (preferred ?? ways[(i * 7) % Math.max(1, ways.length)] ?? legal[0]!).action;
    }
    const r = step(game, s, a, { events: false });
    if (!r.ok) throw new Error(`refused ${JSON.stringify(a)}`);
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  return null;
}

const travels = (o: Observation) => o.legal.filter((l) => l.action.t === "travel");

/** What a player reads on a page: its text, and every tooltip's words and label. */
function readable(html: string): string {
  const attrs = [...html.matchAll(/(?:data-tip|data-tip-line|aria-label)="([^"]*)"/g)].map((m) => m[1]!);
  return [html.replace(/<[^>]*>/g, " "), ...attrs].join(" \n ");
}

/** Every legal key of a page drawn as a control with that key. */
function expectEveryKey(m: Model, html: string): void {
  expect(m.legal.length).toBeGreaterThan(0);
  for (const l of m.legal) expect(html, l.key).toContain(`data-action-key="${l.key}"`);
}

/** HTML's own escapes undone, as a player reads an attribute. */
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

// ---- the board states ----------------------------------------------------------------------------------------------

const ways = boardWhere((o) => travels(o).length >= 2);
const water = boardWhere((o) => o.legal.some((l) => l.action.t === "offDuty"), { prefer: "water" });
const act2 = boardWhere((o) => o.run.act === 2 && travels(o).length >= 2);
const offer = boardWhere((o) => o.legal.some((l) => l.action.t === "mech" && l.action.payload.startsWith("offer:")), { prefer: "deal" });

describe("the act's chart", () => {
  it("draws every stop of the act and every path between them, the stops open now each the control of its travel", () => {
    for (const s of [ways, act2]) {
      const m = modelOf(s);
      const html = draw(m);
      expectEveryKey(m, html);
      const map = layerOf(m).map!;
      expect(map.stops.length).toBeGreaterThan(10);
      for (const x of map.stops) expect(html, x.id).toContain(`data-stop="${x.id}"`);
      for (const [a, b] of map.paths) expect(html).toContain(`data-path="${a}&gt;${b}"`);
      for (const l of travels(m.obs!.inner)) expect(html).toMatch(new RegExp(`data-action-key="${l.key}"[^>]*data-stop-been="next"|data-stop-been="next"[^>]*data-action-key="${l.key}"`));
    }
  });

  it("draws every kind of stop by a glyph of the game's own, the end of the line and a hidden stop's among them", () => {
    const g = mapGlyphs();
    for (const k of [...Object.keys(game.content.map!.kinds), LAST_STOP, UNKNOWN_STOP]) expect((GLYPHS as readonly string[]).includes(g[k]!), k).toBe(true);
  });

  // LN360: a case's trouble mark is carried on each map stop's view before it is chosen.
  it("hangs each fight's trouble marks under its stop by the trouble's sign, and says each in the key over the map", () => {
    const m = modelOf(ways);
    const html = draw(m);
    const marked = layerOf(m).map!.stops.filter((x) => ((x as { marks?: readonly string[] }).marks ?? []).length > 0);
    expect(marked.length).toBeGreaterThan(0);
    for (const x of marked) {
      const under = new RegExp(`data-marks-of="${x.id}"[\\s\\S]*?</span></div>`).exec(html)?.[0] ?? "";
      for (const mark of (x as { marks?: readonly string[] }).marks ?? []) {
        expect(troubleOfMark(mark), mark).not.toBeNull();
        expect(under, `${x.id} ${mark}`).toContain(`data-mark="${mark}"`);
      }
    }
    const key = /data-region="chart-key"[\s\S]*?<\/span><\/span><\/div>/.exec(html)?.[0] ?? "";
    for (const t of ["ahead", "alongside", "aboard"] as const) {
      const words = story.strings!.find((x) => x.path === `chart/mark/${t}`)!.text;
      if (marked.some((x) => x.been === undefined && ((x as { marks?: readonly string[] }).marks ?? []).includes(words))) expect(key, t).toContain(words);
    }
  });

  it("says each fight's pay in money as the reward page does, never the trade's word, and what a fitting is in the key", () => {
    expect(paysLine({ gold: 30, relic: true, card: true })).toBe("pays 30, a fitting and a card");
    expect(paysLine({ gold: 15, relic: false, card: true })).toBe("pays 15 and a card");
    expect(paysLine({ gold: 15, relic: false, card: true }, [], { lo: 10, hi: 20 })).toBe("pays 10 to 20 and a card");
    for (const s of [ways, water, act2]) {
      const html = draw(modelOf(s));
      // The key under the map says each kind of stop in the wiki's own words, where scrip is a word with its own page.
      const page = html.replace(/<div[^>]*data-region="map-key"[\s\S]*?<\/div>/, "");
      expect(page).not.toBe(html);
      const tips = [...page.matchAll(/data-tip="([^"]*)"(?: data-tip-line="([^"]*)")?/g)].map((x) => `${x[1]} ${x[2] ?? ""}`);
      expect(tips.filter((t) => /\bscrip\b/i.test(t))).toEqual([]);
      if (layerOf(modelOf(s)).map!.stops.some((x) => x.been === undefined && x.pays?.relic === true)) expect(unescape(html)).toContain(`data-tip-line="${FITTING_LINE}"`);
    }
  });

  // Regressions (2026-12-22, the wiki's check at a desk): the key under the map said nothing to a player who pointed at a
  // kind of stop, and an Unknown said only that a press marks it, with no page behind either.
  it("says what each kind of stop is in the key under the map, and that an Unknown shows itself when reached, each with its page", () => {
    const tips = (html: string) => [...html.matchAll(/<[a-z][^>]* data-tip="[^>]*>/g)].map(([tag]) => {
      const at = (n: string) => unescape(new RegExp(` ${n}="([^"]*)"`).exec(tag)?.[1] ?? "");
      return { title: at("data-tip"), line: at("data-tip-line"), page: at("data-thing"), stop: at("data-stop-kind") };
    });
    for (const s of [ways, act2]) {
      const html = draw(modelOf(s));
      const map = chartWords(layerOf(modelOf(s)).map!, s.run.act);
      const key = tips(/<div[^>]*data-region="map-key"[\s\S]*?<\/div>/.exec(html)![0]);
      expect(key.map((x) => x.title).sort()).toEqual([...new Set(map.stops.map((x) => map.kinds[x.kind]!))].sort());
      for (const x of key) expect([x.title, terms.terms.find((t) => `t:${t.id}` === x.page)?.short]).toEqual([x.title, x.line]);
    }
    // The line's end says who waits there too (a player's look, 2026-12-21: "End of the line" alone on the Devil's own chart).
    for (const [s, act] of [[ways, 1], [act2, 2]] as const) {
      const end = tips(draw(modelOf(s))).find((x) => x.stop === LAST_STOP)!;
      expect([end.title.startsWith("End of the line: "), end.line]).toEqual([true, expect.stringMatching(new RegExp(`^${bossName(act)}\\. `))]);
    }
    const unknown = tips(draw(modelOf(act2))).filter((x) => x.stop === UNKNOWN_STOP);
    expect(unknown.length).toBeGreaterThan(0);
    for (const x of unknown) expect([x.title, thingPage(x.title)]).toEqual([`Unknown: ${UNKNOWN_SAYS}`, "t:map"]);
  });

  // LN540: a fight's gold is drawn from its tier's range, so the map says the range a fight there pays, as core's own
  // words do (`rewardText`), never the middle alone.
  it("says the range of gold each fight ahead pays, the boss's at the end of the line", () => {
    const eco = game.content.economy;
    const map = chartWords(layerOf(modelOf(ways)).map!);
    const fights = map.stops.filter((x) => x.pays !== undefined && goldOfStop(x.kind) !== null);
    expect(fights.length).toBeGreaterThan(0);
    for (const x of fights) {
      const g = goldOfStop(x.kind)!;
      expect([x.kind, g.lo < g.hi, x.says]).toEqual([x.kind, true, expect.stringContaining(`pays ${g.lo} to ${g.hi}`)]);
    }
    const boss = eco.gold.boss;
    if (typeof boss !== "number") throw new Error("the pack states the boss's gold flat, with a spread each way");
    expect(goldOfStop(LAST_STOP)).toEqual({ lo: boss - eco.goldSpread!.boss, hi: boss + eco.goldSpread!.boss });
  });

  it("draws Water's choice under the map: the drink with what it heals, the engine shed, each its control", () => {
    const m = modelOf(water);
    const html = draw(m);
    expectEveryKey(m, html);
    const heal = m.obs!.inner.screen.view === "board" ? m.obs!.inner.screen.restHeals : -1;
    const drink = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "offDuty" && l.action.action.what === "rest")!;
    expect(html).toContain('data-region="stop-choice"');
    expect(html).toContain(`data-says="gains" data-says-of="${valueField.hp(FIG.hero)}" data-says-n="${heal}" data-says-on="${encodeURIComponent(drink.key)}"`);
    expect(runParts(m).choice.map((c) => c.what).sort()).toEqual(m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "offDuty" ? [l.action.action.what] : [])).sort());
  });

  it("draws The Offer's cards under the map at their prices, each the control that sells it, beside the stops on", () => {
    const m = modelOf(offer);
    const html = draw(m);
    expectEveryKey(m, html);
    expect(html).toContain('data-region="offer"');
    const o = m.obs!.inner;
    for (const x of runParts(m).offer) {
      const c = o.run.deck.find((d) => (d.uid as unknown as number) === x.card)!;
      expect(x.price).toBe(offerPrice(game, c.card));
      expect(html).toContain(`data-says="gains" data-says-of="gold" data-says-n="${x.price}" data-says-on="${encodeURIComponent(x.key)}"`);
      expect(html).toContain(`data-says="costs" data-says-of="deck" data-says-n="1" data-says-on="${encodeURIComponent(x.key)}"`);
    }
    expect(runParts(m).offer.length).toBeGreaterThan(0);
    // Regression (the wiki's check, 2026-12-22): the price under a card, pointed at, said nothing.
    for (const x of runParts(m).offer) expect(html).toContain(`data-tip="Pays ${x.price}" data-tip-line="${x.tip.line.replace(/'/g, "&#x27;")}"`);
    // Rolling on is a stop of the next row on the map, beside the cards.
    expect(travels(o).length).toBeGreaterThan(0);
  });

  it("draws a Berth's card as a row of the deck's cards, each the control of its act", () => {
    const s: GameState = { ...ways, run: { ...ways.run, relics: [...ways.run.relics, "berth_2" as never] } };
    const m = modelOf(s);
    expect(m.legal.some((l) => l.key.startsWith("mech:train:berth_2"))).toBe(true);
    const html = draw(m);
    expectEveryKey(m, html);
    expect(html).toContain('data-region="berth"');
  });

  // A1 r1: a Pick-up is a stop of the chart, entered as the run travels on; its step comes back to the chart.
  it("says the Pick-up just made under the map, a carriage picked up or the fare paid at the cap", () => {
    for (const n of [4, 0]) {
      const html = draw(modelOf(ways, { picked: n }));
      expect(html).toContain('data-region="picked"');
      expect(unescape(html)).toContain(`aria-label="${pickedWords(n).title}"`);
    }
    expect(pickedWords(4).title).toBe("A carriage picked up: 4 now");
  });

  it("says nothing a player reads in the workshop's words", () => {
    for (const s of [ways, water, act2, offer]) {
      const words = readable(draw(modelOf(s)));
      expect(words.match(/.{0,60}(cold open|day off|\blead\b|lead_|\bcase\b|\belite\b|\bgold\b).{0,60}/i)?.[0] ?? null).toBeNull();
    }
  });

  it("draws the money and the run bar over the chart", () => {
    const m = modelOf(water);
    const html = draw(m);
    expect(html).toContain(`data-value-of="gold">${m.obs!.inner.run.gold}<`);
    expect(html).toContain('data-control="deck"');
  });

  it("draws the chart at the narrowest page too, every control by its key", () => {
    for (const s of [ways, offer]) {
      const m = modelOf(s);
      expectEveryKey(m, draw(m, 1024, 768));
    }
  });
});

// ---- early slice, verifier r2 ---------------------------------------------------------------------------------------

/** A layer's z-index as the page's CSS resolves it, from the shell's layer table (theme/css.ts `METRICS.layer`). */
function zOf(z: string): number {
  const m = /^calc\(var\(--z-([a-z]+)\) \+ (\d+)\)$/.exec(z) ?? /^var\(--z-([a-z]+)\)$/.exec(z);
  if (m === null) return Number(z);
  return (METRICS.layer as Readonly<Record<string, number>>)[m[1]!]! + Number(m[2] ?? 0);
}

describe("the run's money on the chart (verifier r2 findings 1 and 6)", () => {
  it("stands first on the bar, at its left, clear of the drawers that open from the right", () => {
    for (const s of [ways, water, act2]) {
      const html = draw(modelOf(s));
      const bar = /<div data-region="run-bar"[\s\S]*$/.exec(html)![0]!;
      expect(/data-value-of="([^"]*)"/.exec(bar)?.[1]).toBe("gold");
    }
  });

  it("stands its bar over the run's introduction and the panels over a page, and under the drawers and tooltips", () => {
    const html = draw(modelOf(water));
    const style = /<div data-region="run-bar"[^>]*style="([^"]*)"/.exec(html)![1]!;
    expect(style).toContain(`z-index:${BAR_LAYER}`);
    // The intro and a page's panels stand in the flight layer (App.tsx); the drawers in the dialog layer, tooltips over it.
    expect(zOf(BAR_LAYER)).toBeGreaterThan(METRICS.layer.flight);
    expect(zOf(BAR_LAYER)).toBeLessThan(METRICS.layer.dialog);
  });
});
