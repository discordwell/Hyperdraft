// The pages the shell draws for every game, where a game stands them on a page of its own (game.ts `Views.settings`,
// `credits`, `rules`, `WikiParts.lettered`): the game's page is drawn and the shell's is not, and all that is read there and
// every way on from it is still the shell's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/app/App.tsx";
import { PartsContext, StoreContext } from "../src/app/context.tsx";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import { boxFor } from "../src/layout/screens.ts";
import type { GameShape, RulesPage } from "../src/game.ts";
import { Stage } from "../src/stage/Stage.tsx";
import type { AskPage } from "../../wiki/src/registry.ts";
import { PANEL, WikiLayer } from "../src/wiki/Layer.tsx";
import { WORDS_FIRST, WordsIndex } from "../src/wiki/Panel.tsx";
import { PLAN_PAGE, wiki } from "../src/wiki/store.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const terms = { game: "tiny", terms: [{ id: "mud", name: "Mud", kind: "status" as const, short: "Slows the next step.", page: [], rules: [], makes: [], reads: [] }] };
const words = { ...tiny.words, terms, credits: [{ title: "Music", lines: [{ line: "A tune.", page: null }] }] };

let last: RulesPage | null = null;
const Rules = (p: RulesPage) => ((last = p), createElement("main", { "data-own": p.title }, p.children));
const own = { ...tiny, words, views: { ...tiny.views, settings: () => createElement("main", { "data-own": "Settings" }), credits: () => createElement("main", { "data-own": "Credits" }), rules: Rules } };

beforeEach(() => void (last = null));
afterEach(() => wiki.close());

/** The title, and over it a drawer where one is open. */
const page = (game: typeof tiny, drawer: string | null): string => {
  const { store } = testStore({ game });
  if (drawer !== null) store.openDrawer(drawer);
  vi.stubGlobal("Image", class {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, matchMedia: () => ({ matches: false }) });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage } }, createElement(App))));
};

describe("the settings and the credits", () => {
  it.each([["settings", "Settings"], ["credits", "Credits"]])("are the game's page where it has one, and the shell's drawer where it has none: %s", (drawer, name) => {
    expect(tagsWith(page(own, drawer), { "data-own": name })).toHaveLength(1);
    expect(tagsWith(page(own, drawer), { "data-region": `drawer-${drawer}` })).toHaveLength(0);
    expect(tagsWith(page({ ...tiny, words }, drawer), { "data-region": `drawer-${drawer}` })).toHaveLength(1);
  });
});

describe("the way to the wiki", () => {
  // Regression (Only Skating's lead, 2026-12-24, of strangers on two titles): the title said WIKI, and the settings and the page RULES.
  it.each([["wiki", "rules", { ...tiny, words, wiki: { frame: later(async () => ({})) } }], ["rules", "wiki", { ...tiny, words }]])("has one name on the title, in the settings and to a screen reader: %s", (name, other, game) => {
    for (const html of [page(game, "settings"), page(game, null)]) {
      const said = html.replace(/<style[^]*?<\/style>/g, "").match(/aria-label="[^"]*"|>[^<]+/g)!.join(" ").toLowerCase();
      expect(said).toMatch(new RegExp(`\\b${name}\\b`));
      expect(said).not.toMatch(new RegExp(`\\b${other}\\b`));
    }
  });
});

describe("the rules on a page of the game's own", () => {
  const box = boxFor({ w: 1440, h: 900 }, "desk");
  if (!box.ok) throw new Error("no box");
  const read = (game: typeof tiny = own): string => render(testStore({ game }).store, createElement(WikiLayer, { box: box.box }));

  it("have the wiki's own pages on them, with the way back once there is one, and are shut by the shell", async () => {
    await PANEL.want();
    wiki.open();
    const front = read();
    expect(tagsWith(front, { "data-own": "Rules" })).toHaveLength(1);
    expect(tagsWith(front, { "data-wiki-page": "index" })).toHaveLength(1);
    expect(tagsWith(front, { "data-wiki-scrim": "" })).toHaveLength(1);
    // Its head is the game's to draw, with what the shell gives for it.
    expect(tagsWith(front, { "data-wiki-close": "" })).toHaveLength(0);
    expect([last!.back, last!.planning]).toEqual([null, false]);
    wiki.open("t:mud");
    expect(tagsWith(read(), { "data-wiki-page": "t:mud" })).toHaveLength(1);
    last!.back!();
    expect(tagsWith(read(), { "data-wiki-page": "index" })).toHaveLength(1);
    last!.close({ detail: 0 } as never);
    expect(wiki.isOpen()).toBe(false);
  });

  it("have the page a run is planned from on them, named for it, and the page before it kept unseen", async () => {
    await PANEL.want();
    wiki.open("t:mud");
    wiki.open(PLAN_PAGE);
    const plan = read();
    expect(last!.title).toBe("Plan a run");
    expect(last!.planning).toBe(true);
    expect(last!.plan).toBeNull();
    expect(tagsWith(plan, { "data-wiki-page": PLAN_PAGE })[0]).toMatch(/^<iframe/);
    expect(plan).toContain('style="display:none"');
  });

  it("say each name in the game's letters, and once to a screen reader", async () => {
    await PANEL.want();
    wiki.open("t:mud");
    const lettered = read({ ...own, wiki: { ...own.wiki, lettered: (name: string, at: string) => createElement("b", { "aria-hidden": true, "data-at": at }, name.toUpperCase()) } } as typeof tiny);
    expect(lettered).toContain('<span class="sr-only">Mud</span><b aria-hidden="true" data-at="page">MUD</b>');
    expect(read()).not.toContain('class="sr-only">Mud');
  });

  it("open with the words that can be seen, where their names are the game's to draw, and have every one of them as they stand", async () => {
    const pages = Array.from({ length: 70 }, (_, i) => ({ id: `t:w${i}`, kind: "term", title: `Word ${i}`, short: "", text: "", links: [] }) as unknown as AskPage);
    const page = await mounted(createElement(StoreContext.Provider, { value: testStore({ game: own }).store as unknown as Store<GameShape> }, createElement(WordsIndex, { pages, tap: 40, all: false })));
    const words = () => page.of("button").map((b) => b["data-wiki-link"]);
    expect(words()).toEqual(pages.slice(0, WORDS_FIRST).map((p) => p.id));
    await page.after(() => new Promise((stands) => setTimeout(stands, 600)));
    expect(words()).toEqual(pages.map((p) => p.id));
  });
});
