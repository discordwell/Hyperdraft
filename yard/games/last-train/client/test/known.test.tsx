// What Ezra tells of the Unknown stops: the name by one on the map, the choices it opens, and its page in the wiki. Each choice
// is said in one wording wherever it is read, nobody else is told, and a press on the name goes to the wiki and never
// down the line. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/known.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { UNKNOWN_STOP, cloneState, createLog, standOnStop } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { answerLocal, pagesTyped } from "../../../../packages/shell/src/wiki/search.ts";
import { askOwn, shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms, pagesAt } from "../../../../packages/wiki/src/registry.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import type { ActNo } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import type { Standing } from "../../mechanics/road/chart.ts";
import { TRAIN } from "../../mechanics/types.ts";
import type { Run } from "../../test/helpers/road-stops.ts";
import { between } from "../../test/helpers/road-stops.ts";
import { runTrain } from "../../test/helpers/chart-walk.ts";
import { wikiData } from "../../wiki/index.ts";
import { stops } from "../../wiki/events.ts";
import { HAPPENINGS } from "../../wiki/road.ts";
import { terms } from "../../wiki/terms.ts";
import { mapGlyphs, mapOf, stopSaid } from "../chart.tsx";
import client from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { WaysTold } from "../told.tsx";
import { TAP } from "../phone/rect.tsx";
import { attr, boxAt, boxOf, drawnAt, esc, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
/** Every thing that can stand at an Unknown stop, in an act it can stand in. */
const STANDS: readonly (readonly [Standing, ActNo])[] = [...EVENT_KEYS.map((k) => [k, EVENTS[k].act] as const), ["deal", 1], ["deal", 2]];
const RICH: Run = { cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };
/** One who can pay for little: what is said of a choice is said as the run stands. */
const POOR: Run = { ...RICH, hp: 6, money: 3 };

/** The start of an act with one thing standing at all its Unknown stops, Ezra aboard or not. */
function before(key: Standing, act: ActNo, run: Run, riders: readonly string[] = ["ezra"]): GameState {
  const s = between({ ...run, act });
  const r = runTrain(s);
  const stands = Object.fromEntries(s.run.map!.stops.filter((x) => x.kind === UNKNOWN_STOP).map((x) => [x.id, key]));
  s.run.mech = { ...s.run.mech, [TRAIN]: { ...r, riders, road: { ...r.road, act, stands } } } as never;
  return s;
}
function pageAt(inner: GameState, form: Form, size: { readonly w: number; readonly h: number }) {
  return drawnAt("run-pickup", size, form, form === "phone" ? "touch" : "mouse", (s) => {
    s.loadFixture({ inner, seam: [] } as unknown as LtState);
    s.settleNow();
  });
}
const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;
/** What the chart is told of each Unknown stop that has a name on it (chart.tsx `stopSaid`). */
function namedAt(inner: GameState) {
  const obs = pageObs(modelOf(pageAt(inner, "desk", SIZES[0][1]).store))!;
  const map = mapOf(obs.inner)!;
  return map.stops.flatMap((x) => {
    const { named } = stopSaid(map, inner.run.act, x.id, "ahead", { marked: false, leaves: 0, taught: false }, undefined, { known: obs.road!.known, hp: inner.run.hp });
    return named === undefined ? [] : [{ id: x.id, named }];
  });
}
/** What gives a happening away: its name, and each of its choices. */
const WORDS = HAPPENINGS.filter((h) => STANDS.some(([k]) => k === h.key)).flatMap((h) => [h.name, ...h.ways.map((w) => w.name)]);
/** What markup says to whoever reads it: its words, and the names of its signs. */
const said = (markup: string): string => [...markup.matchAll(/aria-label="([^"]*)"|<title>([^<]*)<|>([^<]+)</g)].map((m) => (m[1] ?? m[2] ?? m[3])!.trim()).filter((x) => x !== "").join(" ");

describe("an Unknown stop Ezra knows", () => {
  it.each(STANDS)("%s, act %i: the map says every choice as the stop's own page does", (key, act) => {
    for (const run of [RICH, POOR])
      for (const [form, size] of SIZES) {
        const s = before(key, act, run);
        const there = cloneState(s);
        standOnStop({ game, state: there, log: createLog(false) }, UNKNOWN_STOP);
        const { store } = pageAt(s, form, size);
        const at = pageObs(modelOf(store))!.road!.known![there.run.map!.at!]!;
        const map = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt(size, form) }, createElement(WaysTold, { at, hp: s.run.hp }))));
        const lines = map.split(/(?=<div data-way-told=)/).slice(1).map((x) => said(x.split(/<div data-(?:way-bill|ezra-pays)=/)[0]!));
        const page = pageAt(there, form, size).markup.split(/(?=<span data-ticket=)/).slice(1).map(said);
        expect(lines.length).toBe(at.ways.length);
        for (const line of lines) expect(page.filter((x) => x.startsWith(line)).length, `${key} on ${form}: ${line} | ${page.join(" | ")}`).toBe(1);
      }
  });

  it("opens a page the wiki has, before its file is read and after", () => {
    const file = shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData));
    const all = new Map([...file.pages, ...(file.later ?? [])].map((p) => [p.id, p]));
    for (const [key, act] of STANDS)
      for (const { id, named } of namedAt(before(key, act, RICH))) {
        expect(named.page, id).toBe(`v:${key}`);
        const page = all.get(named.page!);
        expect(page?.title, key).toBe(named.name);
        for (const c of key === "deal" ? [] : EVENTS[key].choices) expect(page!.text, `${key}: ${c.name}`).toContain(c.name);
        // One of an act to come is behind a press until she has come to it.
        if (act === 1) expect(termPages(terms).some((p) => p.id === named.page), key).toBe(true);
      }
  });

  it("is found by its name, by what one gets there and by who stands there", () => {
    const file = shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData));
    const pages = parseAskFile(JSON.parse(JSON.stringify(file)))!.pages;
    const found = (typed: string): string[] => pagesTyped(typed, pages).map((p) => p.id);
    for (const [typed, id] of [["company store", "v:a2-store"], ["tally office", "v:a1-form"], ["remove a card", "v:a1-form"], ["heal", "v:a2-bar"], ["the storekeeper", "v:a2-store"], ["cheat death", null], ["rob the till", "v:a2-store"]] as const)
      if (id === null) expect(found(typed), typed).toEqual([]);
      else expect(found(typed), typed).toContain(id);
  });

  // Regression (2026-12-24): with the Milk Bar ahead "heal" was answered with the Station alone, "remove a card" with the Shop
  // and "upgrade a card" with an event of Act 1; and "the auction", which waits in Act 3, with "The rules say nothing on that".
  it("stands under the answer to what one gets there, those of the act she is in first, and one of an act to come is told by its name", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData)))))!;
    const compiled = compileTerms(terms, client.words.title);
    for (const act of [1, 2, 3] as const) {
      const { pages, held } = pagesAt(file, act);
      const ask = (q: string) => answerLocal(q, { ...file, pages, later: held }, compiled, undefined, act);
      const open = HAPPENINGS.filter((h) => pages.some((p) => p.id === `v:${h.key}`));
      for (const q of new Set(open.flatMap((h) => h.gets))) {
        const giving = open.filter((h) => h.gets.includes(q));
        const { pages: said, road = [] } = ask(q);
        for (const h of giving) expect([...said, ...road], `act ${act}: ${q}`).toContain(`v:${h.key}`);
        expect(road.map((id) => open.find((h) => `v:${h.key}` === id)!.act === act), `act ${act}: ${q}`).toEqual(road.map((_, i) => i < road.filter((id) => open.find((h) => `v:${h.key}` === id)!.act === act).length));
      }
      for (const p of held) expect(ask(p.title).held, p.title).toBe(p.id);
    }
    const { pages, held } = pagesAt(file, 2);
    const ask = (q: string) => answerLocal(q, { ...file, pages, later: held }, compiled, undefined, 2);
    expect(["heal", "remove a card", "take a card out of your deck", "upgrade a card"].map((q) => [ask(q).pages[0], ask(q).road![0]])).toEqual([["t:water", "v:a2-bar"], ["t:shop", "v:a2-grill"], ["t:shop", "v:a2-grill"], ["t:upgraded", "v:a2-union"]]);
  });

  it("its page is headed with the painting it stands in, and no other page with one", () => {
    const file = shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData));
    for (const p of [...file.pages, ...(file.later ?? [])]) expect(client.wiki!.page!(p, false)?.sign !== undefined, p.id).toBe(STANDS.some(([key]) => p.id === `v:${key}`));
    const { store } = pageAt(before("a1-form", 1, RICH), "desk", SIZES[0][1]);
    for (const [key] of STANDS) {
      const sign = client.wiki!.page!({ id: `v:${key}` } as never, false)!.sign;
      const drawn = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt(SIZES[0][1], "desk") }, sign)));
      expect(attr(tagsWith(drawn, { "data-art": null })[0]!, "data-art"), key).toBe(HAPPENINGS.find((h) => h.key === key)!.picture);
    }
  });

  it("its stop has one sign on the map and in the wiki", () => {
    const glyphs = mapGlyphs();
    const { kinds } = game.content.map!;
    for (const s of stops) {
      const [id] = Object.entries(kinds).find(([k, d]) => d.word === s.name || (k === "unknown" && s.id === "unknown"))!;
      expect(s.pic, s.name).toBe(`glyph:${glyphs[id]}`);
    }
  });

  it("has a name to press, large enough for a finger, that is no way to go there", () => {
    for (const [key, act] of STANDS)
      for (const [form, size] of SIZES) {
        const { markup, model } = pageAt(before(key, act, RICH), form, size);
        const names = tagsWith(markup, { "data-known": null });
        expect(names.length, `${key} on ${form}`).toBeGreaterThan(0);
        for (const tag of names) {
          expect(tag).toMatch(/^<button /);
          expect(tag).not.toMatch(/ disabled/);
          expect(attr(tag, "data-action-key")).toBeUndefined();
          const r = boxOf(tag);
          expect(Math.min(r.w, r.h), `${key} on ${form}`).toBeGreaterThanOrEqual(form === "phone" ? TAP : 24);
        }
        // Each stop open to her is still pressed at its own middle, the name lying over none.
        for (const id of pageObs(model)!.inner.legal.flatMap((l) => (l.action.t === "travel" ? [l.action.stop] : []))) {
          const p = boxOf(tagsWith(markup, { "data-stop": id })[0]!);
          for (const tag of names) {
            const r = boxOf(tag);
            const [x, y] = [p.x + p.w / 2, p.y + p.h / 2];
            expect(x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h, `${key} on ${form}: a name over ${id}`).toBe(false);
          }
        }
      }
  });

  it("says nothing to a run without her, on the map or in what the page is given", () => {
    for (const riders of [[], ["mabel", "night_shift", "top_pen"]])
      for (const [key, act] of STANDS)
        for (const [form, size] of SIZES) {
          const { markup, model } = pageAt(before(key, act, RICH, riders), form, size);
          expect(pageObs(model)!.road!.known, key).toBeUndefined();
          expect(tagsWith(markup, { "data-known": null }), key).toEqual([]);
          for (const x of WORDS) expect(markup.includes(esc(x)), `${key} on ${form}: ${x}`).toBe(false);
        }
  });
});
