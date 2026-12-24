// RULES as pictures (client/lore): whoever saw a sign, an animal, a card or a keepsake finds it there, once, and it leads to a
// page the wiki has. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/lore.test.tsx

import type { FunctionComponent } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameShape, WikiIndex } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHTS, STOP, hunterOf } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { KINDS } from "../../content/map.ts";
import { TERM } from "../../content/term-ids.ts";
import { cardOf, idOf } from "../../mechanics/fall/data.ts";
import { UNKNOWN_WAYS, built } from "../../mechanics/fall/gang.ts";
import { foe } from "../../wiki/foes.ts";
import { helps } from "../../wiki/helps.ts";
import { KEEPSAKE_WITH } from "../../wiki/keepsakes.ts";
import { terms } from "../../wiki/terms.ts";
import { UNKNOWNS } from "../../wiki/unknowns.ts";
import client from "../index.tsx";
import { Cards, Hunters, Keepsakes, Signs } from "../lore/front.tsx";
import { FoePage } from "../lore/page.tsx";
import { CardPage, GIVE, KeepsakePage } from "../lore/thing.tsx";
import { Unknowns } from "../lore/unknown.tsx";
import type { Sign } from "../lore/signs.ts";
import { GROUPS } from "../lore/signs.ts";
import type { Shape } from "../shape.tsx";
import { WIKI_PAGES } from "./wiki-pages.ts";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const drawn = <P extends object>(It: FunctionComponent<P>, props: P): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(It, props)));
const FOES = Object.keys(game.content.enemies).filter((id) => foe(id) !== null);
const ALL: WikiIndex = { stood: new Set(FOES.map((id) => `e:${id}`)), tap: 44 };
const PAGES = new Set([...WIKI_PAGES, ...FOES.map((id) => `e:${id}`)]);
const nameOf = (id: string): string => game.content.enemies[id as keyof typeof game.content.enemies]!.name;
const pagesIn = (markup: string): string[] => [...markup.matchAll(/data-thing="([^"]+)"/g)].map((m) => m[1]!);

it("holds every word of the game, as a sign or as a word, and leads to no page that is not there", () => {
  const pages = pagesIn(drawn(Signs, ALL));
  expect(terms.terms.map((t) => `t:${t.id}`).filter((id) => !pages.includes(id))).toEqual([]);
  expect(pages.filter((id) => !PAGES.has(id))).toEqual([]);
});

it("draws no sign twice in one colour", () => {
  const signs = GROUPS.flatMap((g): readonly Sign[] => g.signs).map((s) => `${JSON.stringify(s.drawn)} ${s.of}`);
  expect(signs.filter((s, i) => signs.indexOf(s) !== i)).toEqual([]);
});

it("names no foe before it has been met, nor a sign that is its alone", () => {
  const met = idOf(hunterOf("a1-shark"));
  const stood = new Set([`e:${met}`]);
  expect(pagesIn(drawn(Hunters, { ...ALL, stood }))).toEqual([`e:${met}`]);
  const markup = drawn(Hunters, { ...ALL, stood });
  expect(FOES.filter((id) => id !== met && markup.includes(`>${nameOf(id)}<`))).toEqual([]);
  expect(pagesIn(drawn(Signs, { ...ALL, stood: new Set<string>() })).filter((id) => id.startsWith("e:"))).toEqual([]);
});

it("holds every hunter, every card on offer, every keepsake and every Unknown once", () => {
  expect(pagesIn(drawn(Hunters, ALL)).sort()).toEqual(FOES.map((id) => `e:${id}`).sort());
  const offered = Object.values(game.content.cards).filter((c) => c.rarity !== "special" && PAGES.has(`c:${c.id}`)).map((c) => `c:${c.id}`);
  expect(pagesIn(drawn(Cards, ALL)).sort()).toEqual(offered.sort());
  expect(pagesIn(drawn(Keepsakes, ALL)).sort()).toEqual(Object.keys(game.content.relics).map((id) => `r:${id}`).sort());
  expect(pagesIn(drawn(Unknowns, {}))).toEqual(UNKNOWNS.map((u) => `u:${u.id}`));
  expect(UNKNOWNS.filter((u) => !PAGES.has(`u:${u.id}`))).toEqual([]);
});

it("says of each boss that a run meets one of those its act has, and of the last that every run ends with him", () => {
  const saying = FOES.filter((id) => drawn(FoePage, { id, hard: false }).includes("Each run meets one of them."));
  const act = (n: number) => FIGHTS.filter((f) => f.tier === "boss" && f.act === n).map((f) => idOf(hunterOf(f.key)));
  expect(saying.sort()).toEqual([act(1), act(2)].filter((all) => all.length > 1).flat().sort());
  expect(FOES.filter((id) => drawn(FoePage, { id, hard: false }).includes("Every run ends here."))).toEqual(act(3));
});

it("draws a page for every foe, with the health it has at that difficulty", () => {
  for (const id of FOES)
    for (const hard of [false, true]) {
      const markup = drawn(FoePage, { id, hard });
      const def = game.content.enemies[id as keyof typeof game.content.enemies]!;
      if (FIGHTS.some((f) => idOf(hunterOf(f.key)) === id)) expect([id, markup.includes(`</svg>${hard ? def.hardBaseHp : def.hp}</span>`)]).toEqual([id, true]);
      // The numbers of the difficulty she plays, and no other's beside them.
      expect([id, /data-missing|undefined|NaN|\bon Hard\b/i.test(markup)]).toEqual([id, false]);
    }
});

const pageOf = (id: string, links: readonly string[] = []) => ({ id, kind: id.startsWith("c:") ? ("card" as const) : ("trophy" as const), title: id, text: "", links, questions: terms.questions?.[id] ?? [] });

it("says on a hunter's page what helps against it, whole, and nothing of the kind on a kin's", () => {
  const plain = (markup: string): string => markup.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'");
  const said = (id: string): string | undefined => /<section data-lore-helps="">.*?<\/section>/s.exec(drawn(FoePage, { id, hard: false }))?.[0];
  expect(FOES.filter((id) => (said(id) === undefined ? undefined : plain(said(id)!)) !== (helps[id] === undefined ? undefined : `What helps${helps[id]}`))).toEqual([]);
});

it("leads from a stop of the map, its kind in the key and her health to a page the wiki has", () => {
  const titles = [...Object.values(KINDS).flatMap(({ word }) => [word, `${word}: 15 catch and a card`]), "Health 60 of 80", "Maren"];
  expect(titles.filter((title) => !PAGES.has(client.wiki!.thingPage!(title) ?? ""))).toEqual([]);
});

it("shows a card beside what practice makes of it, and a source, which nobody practises, alone", () => {
  const forms = (id: string): number => (drawn(CardPage, { page: pageOf(id) }).match(/data-card=/g) ?? []).length;
  const kinds = Object.values(game.content.cards).filter((c) => c.rarity !== "special").map((c) => [c.id, cardOf(game, c.id)?.kind, forms(`c:${c.id}`)] as const);
  expect(kinds.filter(([, kind, n]) => n !== (kind === "source" ? 1 : 2))).toEqual([]);
});

it("shows whom a card and a keepsake are good with as pictures that lead on", () => {
  const krill = pageOf("c:krill", ["t:join", "c:spawning_run", "c:reef_edge"]);
  expect(pagesIn(drawn(CardPage, { page: krill })).filter((id) => id.startsWith("c:") && id !== "c:krill")).toEqual(["c:spawning_run", "c:reef_edge"]);
  const cork = pageOf("r:cork", ["t:join", ...KEEPSAKE_WITH["cork"]!.map((key) => `c:${idOf(key)}`)]);
  expect(pagesIn(drawn(KeepsakePage, { page: cork })).filter((id) => id.startsWith("c:"))).toEqual(KEEPSAKE_WITH["cork"]!.map((key) => `c:${idOf(key)}`));
});

it("says of every keepsake where it is found: at the stops that give any, or with the one boss that has it", () => {
  const eco = game.content.economy;
  const treasure = game.content.map!.kinds[STOP.treasure]!.does;
  const gives = {
    treasure: treasure.does === "prize" && (treasure.relics ?? 0) > 0,
    hard: eco.eliteRelicOffer > 0,
    shop: eco.fence.relics > 0,
    unknown: Object.values(UNKNOWN_WAYS).some((ways) => ways.some((w) => built(w) && w.gain.get === "keepsake")),
  };
  expect(GIVE.filter((stop) => !gives[stop])).toEqual([]);
  for (const { id, rarity } of Object.values(game.content.relics)) {
    const found = drawn(KeepsakePage, { page: pageOf(`r:${id}`) });
    expect([id, found.includes("Only this boss has it"), GIVE.filter((stop) => found.includes(`data-thing="t:${TERM[stop === "shop" ? "cleaners" : stop]}"`)).length]).toEqual([id, rarity === "boss", rarity === "boss" ? 0 : GIVE.length]);
  }
});
