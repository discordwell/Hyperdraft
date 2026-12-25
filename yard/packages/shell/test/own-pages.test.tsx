// The settings, the credits and the rules, where a game draws them on a page of its own (game.ts `Views`, ruling 5.4: a
// game looks like itself): the game's page stands there and the shell's does not, and the way back is the shell's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../src/app/App.tsx";
import { PartsContext, StoreContext } from "../src/app/context.tsx";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import type { GameShape, RulesPage } from "../src/game.ts";
import { boxFor } from "../src/layout/screens.ts";
import { Stage } from "../src/stage/Stage.tsx";
import { PANEL, WikiLayer } from "../src/wiki/Layer.tsx";
import { wiki } from "../src/wiki/store.ts";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const terms = { game: "tiny", terms: [{ id: "mud", name: "Mud", kind: "status" as const, short: "Slows the next step.", page: [], rules: [], makes: [], reads: [] }] };
const words = { ...tiny.words, terms, credits: [{ title: "Music", lines: [{ line: "A tune.", page: null }] }] }, plain = { ...tiny, words };
let rules!: RulesPage;
const page = (name: string) => () => createElement("main", { "data-own": name });
const own = { ...plain, views: { ...tiny.views, settings: page("settings"), credits: page("credits"), rules: (p: RulesPage) => ((rules = p), createElement("main", { "data-own": "rules" }, p.children)) } };

afterEach(() => wiki.close());

/** The title, and over it a drawer where one is open. */
function title(game: typeof tiny, drawer: string | null): string {
  const { store } = testStore({ game });
  if (drawer !== null) store.openDrawer(drawer);
  vi.stubGlobal("Image", class {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, matchMedia: () => ({ matches: false }) });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage } }, createElement(App))));
}

it.each(["settings", "credits"])("%s: a game's own page takes the place of the shell's", (name) => {
  const says = (game: typeof tiny) => [`data-own="${name}"`, `data-region="drawer-${name}"`].map((what) => title(game, name).includes(what));
  expect([says(own), says(plain)]).toEqual([[true, false], [false, true]]);
});

it("the rules: the wiki's pages stand on the game's page, its way back goes back, and it shuts", async () => {
  const box = boxFor({ w: 1440, h: 900 }, "desk");
  if (!box.ok) throw new Error("no box");
  const read = () => /data-own="rules".*data-wiki-page="([^"]*)"/s.exec(render(testStore({ game: own }).store, createElement(WikiLayer, { box: box.box })))?.[1];
  await PANEL.want();
  wiki.open();
  expect([read(), rules.back]).toEqual(["index", null]);
  wiki.open("t:mud");
  expect(read()).toBe("t:mud");
  rules.back!();
  expect(read()).toBe("index");
  rules.close({ detail: 0 } as never);
  expect(wiki.isOpen()).toBe(false);
});

// Strangers on two titles, 2026-12-24: the title said WIKI, and the settings and the page behind it RULES.
it.each([["wiki", "rules", { ...plain, wiki: { frame: later(async () => ({})) } }], ["rules", "wiki", plain]])("the way to the %s has that one name on the title and in the settings", (name, other, game) => {
  for (const drawer of [null, "settings"]) {
    const said = title(game, drawer).replace(/<style[^]*?<\/style>/g, "").match(/aria-label="[^"]*"|>[^<]+/g)!.join(" ").toLowerCase();
    expect(said).toMatch(new RegExp(`\\b${name}\\b`));
    expect(said).not.toMatch(new RegExp(`\\b${other}\\b`));
  }
});
