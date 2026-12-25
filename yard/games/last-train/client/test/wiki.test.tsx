// The wiki in the game: every tooltip and every foe and fitting has its page, a question of its own its answer, a card what it
// becomes; and what is hidden from a player stays hidden there.

import { describe, expect, it } from "vitest";
import { cardTextAt, topTier, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { askOwn, shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import { game } from "../../content/index.ts";
import type { ActNo } from "../../content/keys.ts";
import type { Standing } from "../../mechanics/road/chart.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { runTrain } from "../../test/helpers/chart-walk.ts";
import type { Run } from "../../test/helpers/road-stops.ts";
import { between } from "../../test/helpers/road-stops.ts";
import { stops } from "../../wiki/events.ts";
import { wikiData } from "../../wiki/index.ts";
import { HAPPENINGS } from "../../wiki/road.ts";
import { terms } from "../../wiki/terms.ts";
import { mapOf, stopSaid } from "../chart.tsx";
import client from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import type { HandCard } from "../table.tsx";
import { cardFace, foePage, refusal, thingPage, upgradesFor } from "../wiki.tsx";
import { attr, drawnAt, esc, onPhone, PHONES, scripted, tagsWith } from "./page-at.tsx";

const compiled = compileTerms(terms, client.words.title);
const ask = shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData));
/** Every page the file has: open from the start, or once a run has come far enough. */
const held = new Set([ask.pages, ask.later ?? [], ask.met ?? []].flat().map((p) => p.id));
const cards = Object.values(game.content.cards);
const at = { game, combat: null };
const plain = (x: string): string => x.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Every page of the facts' frames once, on a desk and on a phone (a blow's frames draw the page its fight does). */
const PAGES = scripted
  .filter((f) => !f.id.includes("-blow-"))
  .flatMap((f) => [
    { where: `${f.id} on a desk`, form: "desk" as const, drawn: drawnAt(f.id, { w: 1440, h: 900 }, "desk") },
    { where: `${f.id} on a phone`, form: "phone" as const, drawn: onPhone(f.id, PHONES[1]!, "touch") },
  ]);

/** Each tooltip's anchor on a page: its title, its line and the page its anchor or its title names, as ui/Tip.tsx `pageOfOpen` reads them. */
function tipsOf(markup: string): { readonly title: string; readonly line: string; readonly page: string | null }[] {
  return [...markup.matchAll(/<[a-z][^>]* data-tip="[^>]*>/g)].map(([tag]) => {
    const title = plain(attr(tag, "data-tip") ?? "");
    const term = attr(tag, "data-term") ?? attr(tag, "data-term-of");
    return { title, line: plain(attr(tag, "data-tip-line") ?? ""), page: attr(tag, "data-thing") ?? (term === undefined ? thingPage(title) : `t:${term}`) };
  });
}

// LN528, the owner, 5.55: a card shows what it can be made into.
it("a card shows each card it can be made into, equal to the pack's own better card (LN528)", () => {
  for (const d of cards) {
    const up = upgradesFor(cardFace(d.id as string)!)!;
    expect(up.length, d.name).toBe(d.type === "junk" ? 0 : topTier(game));
    up.forEach((f, i) => expect(f, d.name).toMatchObject({ id: d.id, tier: i + 1, upgraded: true, cost: d.type === "junk" ? null : d.upgraded.cost, text: cardTextAt(at, d, i + 1) }));
    if (up.length > 0) expect(upgradesFor(up.at(-1)!), `${d.name} at its top`).toEqual([]);
  }
});

// A promise: whatever stands on the stage can be looked up.
it("every foe and every fitting has a page", () => {
  for (const id of Object.keys(game.content.enemies)) expect(held.has(foePage(id)!), id).toBe(true);
  for (const id of Object.keys(game.content.relics)) expect(held.has(`r:${id}`), id).toBe(true);
});

/** The tooltips with no page of their own: a control that only moves the page on, a count the wiki has no page for. */
const NO_PAGE = /^(Back|Go back|That's everything|Keep rolling|No\.|Close|Continue|Credits|Done|Leave|Leave it|Leave it by the switch, for free|Pick another card|Regular|Take it again|Rules|Settings|Skip|The Slag Run|Title|Tutorial|Undo|Wiki|CowTrain|CowTrans|Common|Uncommon|Rare|attack|skill|junk|The chart's key|Healed \d+|\d+ more|(?:Show|Hide) the details)$/;

// The owner, 5.143: every name can be looked up.
it("every tooltip on every page has its page, but a control's that only moves the page on", () => {
  const lost = new Set<string>();
  for (const p of PAGES)
    for (const t of tipsOf(p.drawn.markup)) {
      if (t.page !== null) {
        if (!held.has(t.page)) lost.add(`${t.title}: ${t.page} is no page of the ask file (${p.where})`);
      } else if (!NO_PAGE.test(t.title)) lost.add(`${t.title}: no page (${p.where})`);
    }
  expect([...lost]).toEqual([]);
});

// 22 December: "How do I heal?" got the Station's opening line, though its page answers that question word for word.
it("each question of the wiki's own gets its own answer, in every wording it lists, with the wiki file read and without", () => {
  const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;
  let asked = 0;
  for (const pages of [file.pages, termPages(terms)])
    for (const x of pages.flatMap((p) => p.questions ?? []))
      for (const q of [x.q, ...(x.also ?? [])]) {
        asked += 1;
        expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
      }
  expect(asked).toBeGreaterThan(500);
});

// 22 December, reported: a card that can go nowhere says why.
it("a refused card says what it lacks", () => {
  const fight = drawnAt("fight-aboard", { w: 1440, h: 900 }, "desk").model;
  const broke = { ...fight, obs: null, shown: { ...pageObs(fight)!, fight: { ...pageObs(fight)!.fight!, energy: 0 } } };
  const card = (type: string, cost: number | null, name: string) => ({ name, type, cost, tierMark: { word: null, plus: 0 }, text: "" }) as Pick<HandCard, "name" | "type" | "cost" | "tierMark" | "text">;
  expect(refusal(broke, card("skill", 1, "Brace"))).toBe("Brace costs 1 energy, and you have none left.");
  expect(refusal(broke, card("junk", null, "Cinder"))).toBe("Cinder can't be played. Coupling it costs 1 energy, and you have none left.");
});

const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
/** Every thing that can stand at an Unknown stop, in an act it can stand in. */
const STANDS: readonly (readonly [Standing, ActNo])[] = [...EVENT_KEYS.map((k) => [k, EVENTS[k].act] as const), ["deal", 1], ["deal", 2]];
const RICH: Run = { cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };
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

// A promise: what Ezra knows of can be looked up.
it("a stop Ezra names has its page, before the wiki's file is read and after", () => {
  const all = new Map([...ask.pages, ...(ask.later ?? [])].map((p) => [p.id, p]));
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

// A promise: what is hidden stays hidden.
it("an Unknown stop says nothing to a run without Ezra, on the map or in what the page is given", () => {
  for (const riders of [[], ["mabel", "night_shift", "top_pen"]])
    for (const [key, act] of STANDS)
      for (const [form, size] of SIZES) {
        const { markup, model } = pageAt(before(key, act, RICH, riders), form, size);
        expect(pageObs(model)!.road!.known, key).toBeUndefined();
        expect(tagsWith(markup, { "data-known": null }), key).toEqual([]);
        for (const x of WORDS) expect(markup.includes(esc(x)), `${key} on ${form}: ${x}`).toBe(false);
      }
});
