// The wiki in the game: whoever saw a sign, a word, an animal, a card or a keepsake finds it there, once, and every link leads
// to a page there is. The pages come after a built page's own words, which carry less than the wiki file (packages/shell/
// node/terms.ts). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/wiki.test.tsx

import type { ComponentType } from "react";
import { expect, it, vi } from "vitest";
import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { wordsOf } from "../../../../packages/shell/node/terms.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import type { WikiIndex } from "../../../../packages/shell/src/game.ts";
import { shellAskFile, spoilerFoe } from "../../../../packages/wiki/src/ask.ts";
import { game } from "../../content/index.ts";
import { STOP, hunterOf } from "../../content/keys.ts";
import { KINDS } from "../../content/map.ts";
import { OWN_PAGES } from "../../content/own-pages.ts";
import { TERM } from "../../content/term-ids.ts";
import manifest from "../../game.json" with { type: "json" };
import { cardOf, idOf } from "../../mechanics/fall/data.ts";
import { foe } from "../../wiki/foes.ts";
import { KEEPSAKE_WITH } from "../../wiki/keepsakes.ts";
import { UNKNOWNS } from "../../wiki/unknowns.ts";
import client from "../index.tsx";
import { Cards, Hunters, Keepsakes, Signs } from "../lore/front.tsx";
import { CardPage, KeepsakePage } from "../lore/thing.tsx";
import { Unknowns } from "../lore/unknown.tsx";
import { THING } from "../shape.tsx";
import { BOTH, DESK, busy, drawn, stateOf, storeOf } from "./page.ts";
import { EACH_PAGE, come, stood } from "./stood.ts";

vi.mock("../../wiki/terms.ts", async (whole) => {
  const module = await whole<typeof import("../../wiki/terms.ts")>();
  return { ...module, terms: wordsOf(module.terms) };
});
const { terms } = await vi.importActual<typeof import("../../wiki/terms.ts")>("../../wiki/terms.ts");

const FOES = Object.keys(game.content.enemies).filter((id) => foe(id) !== null);
const HELD = new Set(shellAskFile(game, manifest.id, manifest.title, terms).pages.map((p) => p.id)), PAGES = new Set([...HELD, ...FOES.map((id) => `e:${id}`)]);
const ALL: WikiIndex = { stood: new Set(FOES.map((id) => `e:${id}`)), tap: 44 };
const store = storeOf(stateOf(stood(1, STOP.fight)));
const page = (It: unknown, props: object): string => drawn(store, DESK, It as ComponentType<never>, props);
const things = (html: string): string[] => [...html.matchAll(/data-thing="([^"]+)"/g)].map((m) => m[1]!);
const missing = (ids: readonly string[], from: { has(id: string): boolean } = PAGES): string[] => ids.filter((id) => !from.has(id));

it("holds every word of the game, every hunter, card on offer, keepsake and Unknown, each once, and leads to no page that is not there", () => {
  const signs = things(page(Signs, ALL));
  expect([missing(terms.terms.map((t) => `t:${t.id}`), new Set(signs)), missing(signs)]).toEqual([[], []]);
  expect(things(page(Hunters, ALL)).sort()).toEqual(FOES.map((id) => `e:${id}`).sort());
  expect(things(page(Cards, ALL)).sort()).toEqual(Object.values(game.content.cards).filter((c) => c.rarity !== "special" && PAGES.has(`c:${c.id}`)).map((c) => `c:${c.id}`).sort());
  expect(things(page(Keepsakes, ALL)).sort()).toEqual(Object.keys(game.content.relics).map((id) => `r:${id}`).sort());
  expect(things(page(Unknowns, {}))).toEqual(UNKNOWNS.map((u) => `u:${u.id}`));
  expect(missing(UNKNOWNS.map((u) => `u:${u.id}`))).toEqual([]);
});

// Regression (the lead's look at the build, 2026-12-23): in a built page the sign of Maren's health stood without a name and Boss
// was missing among the words, while the dev page, which has the terms whole, showed both.
it("names every sign and every word in a built page", () => {
  const html = page(Signs, { ...ALL, stood: new Set<string>() });
  expect(html).not.toMatch(/aria-label=""|data-lore-name=""><|data-lore-word=""[^>]*><\/button>/);
  expect(OWN_PAGES.filter((p) => !html.includes(p.title)).map((p) => p.title)).toEqual([]);
});

it("names no foe before it has been met, nor a sign that is its alone", () => {
  const met = `e:${idOf(hunterOf("a1-shark"))}`, html = page(Hunters, { ...ALL, stood: new Set([met]) });
  expect(things(html)).toEqual([met]);
  expect(FOES.filter((id) => `e:${id}` !== met && html.includes(`>${game.content.enemies[id as keyof typeof game.content.enemies]!.name}<`))).toEqual([]);
  expect(things(page(Signs, { ...ALL, stood: new Set<string>() })).filter((id) => id.startsWith("e:"))).toEqual([]);
});

it("shows a card with what practice makes of it, and whom a card and a keepsake are good with as pictures that lead on", () => {
  const of = (id: string, links: readonly string[] = []) => ({ page: { id, kind: id.startsWith("c:") ? "card" : "trophy", title: id, text: "", links, questions: terms.questions?.[id] ?? [] } });
  for (const c of Object.values(game.content.cards)) if (c.rarity !== "special") expect([c.id, (page(CardPage, of(`c:${c.id}`)).match(/data-card=/g) ?? []).length]).toEqual([c.id, cardOf(game, c.id)?.kind === "source" ? 1 : 2]);
  const cards = (html: string) => things(html).filter((id) => id.startsWith("c:")), cork = KEEPSAKE_WITH["cork"]!.map((k) => `c:${idOf(k)}`);
  expect(cards(page(CardPage, of("c:krill", ["t:join", "c:spawning_run", "c:reef_edge"]))).filter((id) => id !== "c:krill")).toEqual(["c:spawning_run", "c:reef_edge"]);
  expect(cards(page(KeepsakePage, of("r:cork", ["t:join", ...cork])))).toEqual(cork);
});

// T7 r2's lookers (LN2094): the shop's heading, its keepsakes, the catch and the kit had no way to the wiki.
it("is led to by every thing on every page of a run and in every drawer, on the anchor of its explanation; so is each stop of the map", () => {
  const hidden = (id: string): boolean => id.startsWith("e:") && spoilerFoe(game, (game.content.enemies as Readonly<Record<string, EnemyDef>>)[id.slice(2)]!);
  const pages = { ...Object.fromEntries(Object.entries(EACH_PAGE).map(([what, state]) => [what, stateOf(state())])), "a full hunt": busy("remora"), "the map": stateOf(stood(1, STOP.fight)) };
  let named = 0;
  for (const [what, s] of Object.entries(pages)) for (const box of BOTH) for (const View of [Page, ...Object.values(client.views.drawers)]) {
    for (const [, tag, first = ""] of drawn(storeOf(s), box, View as never).matchAll(/(<[a-z0-9]+\s[^>]*data-thing="[^"]*"[^>]*>)(?=(<[a-z0-9]+[^>]*>)?)/g)) {
      const id = /data-thing="([^"]+)"/.exec(tag!)![1]!, where = `${what} on a ${box.form}: ${id}`;
      named++;
      // A frame that says which card is in it (cards.tsx `asItIs`) has the anchor of that same page right inside; an Unknown's way is one button, and the wiki's key finds each thing on it.
      if (what !== "an unknown") expect(first.includes(`data-thing="${id}"`) ? first : tag, where).toMatch(/ data-tip="| data-card="| data-slab="| data-card-uid="\d+" data-card-zone="floor"/);
      expect(HELD.has(id) || hidden(id), where).toBe(true);
    }
  }
  expect(named).toBeGreaterThan(100);
  expect(drawn(storeOf(stateOf(come(STOP.shop))), DESK, Page as never)).toContain(`data-thing="${THING.term(TERM.cleaners)}"`);
  const titles = [...Object.values(KINDS).flatMap(({ word }) => [word, `${word}: 15 catch and a card`]), "Health 60 of 80", "Maren"];
  expect(titles.filter((title) => !PAGES.has(client.wiki!.thingPage!(title) ?? ""))).toEqual([]);
});
