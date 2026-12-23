// The window's asks are drawn over the page, never in its place (frame.tsx `AskLayer`, App.tsx `framing`; the YARD kit, DESIGN
// 1.1). Regression (the YARD kit, 2026-12-19; App.tsx:182 before it): App returned "Turn the device to landscape" in
// place of the whole tree, so a phone turned upright mid-run unmounted the page, its open drawer and the stage, and
// turned back the figures walked in again. Now the page stays drawn in the last frame that fitted, inert under the ask,
// and comes back as it was. A first load that never fitted draws the ask alone. Rendered to markup in Node with the
// window given.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { App } from "../../src/shared/app/App.tsx";
import { ASK_WORDS } from "../../src/shared/app/frame.tsx";
import { BETWEEN, FIGHT } from "../../src/shared/app/parts.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { testStore } from "./store-runs.ts";

await Promise.all([BETWEEN.load(), FIGHT.load()]);

beforeAll(() => initAssets(noir.content));

const was = (globalThis as { window?: unknown }).window;
afterEach(() => {
  (globalThis as { window?: unknown }).window = was;
});

function appAt(store: Store, w: number, h: number): string {
  (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3 };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(App)));
}

/** The opening tag of each element carrying every attribute named, as written. */
function tagsWith(markup: string, attrs: Readonly<Record<string, string>>): string[] {
  return [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));
}

/** A store in a run, with the deck's drawer open. */
function inRun(): Store {
  const { store } = testStore();
  store.newRun("regular", { seed: 1, mode: "fixture" });
  store.openDrawer("deck");
  return store;
}

describe("the window's asks", () => {
  it("keeps the run's page and its open drawer drawn under the turn ask while the phone is upright", () => {
    const store = inRun();
    const flat = appAt(store, 844, 390);
    expect(tagsWith(flat, { "data-region": "app", "data-form": "phone" })).toHaveLength(1);
    expect(flat).not.toContain('data-region="turn"');
    expect(flat).toContain('data-region="drawer-deck"');

    const upright = appAt(store, 390, 844);
    const app = tagsWith(upright, { "data-region": "app", "data-form": "phone" });
    expect(app).toHaveLength(1);
    expect(app[0]).toContain("inert");
    expect(app[0]).toContain("width:844px");
    expect(upright).toContain('data-region="drawer-deck"');
    expect(tagsWith(upright, { "data-region": "turn" })).toHaveLength(1);
    expect(upright).toContain(ASK_WORDS.turn);
    expect(ASK_WORDS.turn).toBe("Turn the phone.");
    // The ask comes after the page: it is drawn over it.
    expect(upright.indexOf('data-region="turn"')).toBeGreaterThan(upright.indexOf('data-region="drawer-deck"'));

    expect(appAt(store, 844, 390)).toBe(flat);
  });

  it("keeps the page under the landscape ask when a desk window is made too small, and draws the desk's frame as before", () => {
    const store = inRun();
    expect(appAt(store, 1440, 900)).toContain('data-form="desk"');
    const small = appAt(store, 400, 200);
    expect(small).toContain('data-region="app"');
    expect(tagsWith(small, { "data-region": "landscape" })).toHaveLength(1);
  });

  it("draws the desk's landscape ask alone on a first load that never fitted", () => {
    const { store } = testStore();
    const first = appAt(store, 400, 200);
    expect(first).not.toContain('data-region="app"');
    expect(tagsWith(first, { "data-region": "landscape" })).toHaveLength(1);
  });
});
