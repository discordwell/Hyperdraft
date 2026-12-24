// The window's asks are drawn over the page, never in its place (App.tsx `AskLayer`, `framing`; the YARD kit, DESIGN
// 1.1). Regression (the YARD kit, 2026-12-19): App returned the landscape ask in place of the whole tree, so a phone
// turned upright mid-fight unmounted the page, its open drawer and the stage, and turned back the fighters walked in
// again. Now the page stays drawn in the last box that fitted, inert under the ask, and comes back as it was. A first
// load that never fitted draws the ask alone. Rendered to markup in Node with the window given.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App, ASK_WORDS } from "../src/app/App.tsx";
import { PartsContext, StoreContext } from "../src/app/context.tsx";
import type { GameShape, StageProps } from "../src/game.ts";
import type { Store } from "../src/app/store.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { tagsWith, testStore } from "./helpers.ts";

const was = (globalThis as { window?: unknown }).window;
afterEach(() => {
  (globalThis as { window?: unknown }).window = was;
});

/**
 * The window the app reads (app/viewport.ts), as a phone or a desk's would report it: `finger`, whether a finger can
 * touch it (theme/touch.ts `fingerCanTouch`), a phone's by default.
 */
function windowAt(w: number, h: number, finger = true): void {
  (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: (q: string) => ({ matches: finger && q === "(any-pointer: coarse)" }) };
}

/** A stage that says it is drawn. */
const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });

function appAt(store: Store<GameShape>, w: number, h: number, finger = true): string {
  windowAt(w, h, finger);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
}

/** A store in a fight, with the deck's drawer open. */
function inFight(forms: typeof tiny.forms) {
  const { forms: _, ...desk } = tiny;
  const { store } = testStore({ game: forms === undefined ? desk : { ...tiny, forms } });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  store.closeIntro();
  store.openDrawer("deck");
  return store as unknown as Store<GameShape>;
}

describe("the window's asks", () => {
  // Regression (shell-mend, 2026-12-20): a phone-form game in a narrow tall desk window said "Turn the phone.".
  it("asks a desk's window a finger cannot touch, held tall, in the desk's shipped words, and a phone to turn", () => {
    const store = inFight(["desk", "phone"]);
    const desk = appAt(store, 600, 1000, false);
    expect(tagsWith(desk, { "data-region": "landscape", "data-ask": "landscape" })).toHaveLength(1);
    expect(desk).toContain(ASK_WORDS.landscape);
    expect(ASK_WORDS.landscape).toBe("Turn the device to landscape, or widen the window.");
    expect(desk).not.toContain(ASK_WORDS.turn);
    const phone = appAt(store, 390, 844, true);
    expect(tagsWith(phone, { "data-region": "turn", "data-ask": "turn" })).toHaveLength(1);
    expect(phone).toContain(ASK_WORDS.turn);
  });

  it("keeps a phone-form game's fight, its stage and its open drawer drawn under the turn ask while the phone is upright", () => {
    const store = inFight(["desk", "phone"]);
    const flat = appAt(store, 844, 390);
    expect(tagsWith(flat, { "data-region": "app", "data-form": "phone" })).toHaveLength(1);
    expect(flat).toContain('data-standin-stage="phone"');
    expect(flat).not.toContain('data-region="turn"');

    const upright = appAt(store, 390, 844);
    // Still drawn, in the box it had, under the ask.
    expect(upright).toContain('data-region="fight"');
    expect(upright).toContain('data-standin-stage="phone"');
    expect(upright).toContain('data-region="drawer-deck"');
    const app = tagsWith(upright, { "data-region": "app", "data-form": "phone" });
    expect(app).toHaveLength(1);
    expect(app[0]).toContain("inert");
    expect(app[0]).toContain("width:844px");
    expect(tagsWith(upright, { "data-region": "turn" })).toHaveLength(1);
    expect(upright).toContain(ASK_WORDS.turn);
    expect(ASK_WORDS.turn).toBe("Turn the phone.");
    // The ask comes after the page: it is drawn over it.
    expect(upright.indexOf('data-region="turn"')).toBeGreaterThan(upright.indexOf('data-region="fight"'));

    const back = appAt(store, 844, 390);
    expect(back).toBe(flat);
  });

  it("keeps a desk game's page under its landscape ask when the window is made too small", () => {
    const store = inFight(undefined);
    expect(appAt(store, 1440, 900)).toContain('data-form="desk"');
    const small = appAt(store, 500, 300);
    expect(small).toContain('data-region="fight"');
    expect(tagsWith(small, { "data-region": "landscape", "data-ask": "small" })).toHaveLength(1);
    expect(small).toContain(ASK_WORDS.small);
  });

  // Regression (the YARD kit, 2026-12-20): the hosted King Below, a desk-only build, said "Turn the device to
  // landscape, or widen the window." to a phone already held on its side.
  it.each([[844, 390], [932, 430]])("never tells a phone held on its side at %ix%i to turn, under a desk-only game", (w, h) => {
    for (const store of [inFight(undefined), inFight(["desk"])]) {
      const drawn = appAt(store, w, h);
      expect(tagsWith(drawn, { "data-ask": "small" })).toHaveLength(1);
      expect(drawn).toContain(ASK_WORDS.small);
      expect(drawn).not.toContain(ASK_WORDS.landscape);
      expect(drawn).not.toContain(ASK_WORDS.turn);
    }
    expect(ASK_WORDS.small).not.toMatch(/\bturn\b|landscape/i);
  });

  it("asks a desk game held upright that would fit turned to turn, as it always has", () => {
    const upright = appAt(inFight(undefined), 500, 900);
    expect(tagsWith(upright, { "data-region": "landscape", "data-ask": "landscape" })).toHaveLength(1);
    expect(upright).toContain("Turn the device to landscape, or widen the window.");
  });

  it("draws the ask alone on a first load that never fitted", () => {
    const store = inFight(["desk", "phone"]);
    const first = appAt(store, 390, 844);
    expect(first).not.toContain('data-region="app"');
    expect(first).not.toContain('data-region="fight"');
    expect(tagsWith(first, { "data-region": "turn" })).toHaveLength(1);
  });

  // Regression (2026-12-22): the first thing a phone showed of every game was "Turn the phone." on a bare ground.
  it("shows a phone held upright the game's name and picture, his wins in a row and the way back to the other games, round the words that ask", () => {
    const storage = memoryStore();
    writePast(storage, tiny.ns, [..."LWWW"].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST));
    const { store } = testStore({ game: { ...tiny, forms: ["desk", "phone"], cover: { ground: "bg/lot", figure: "hero" } }, storage });
    const game = store as unknown as Store<GameShape>;
    vi.stubEnv("VITE_YARD_HOME", "/roguelike/");
    const upright = appAt(game, 390, 844);
    expect(upright).toContain(`>${tiny.words.title}</h1>`);
    expect(tagsWith(upright, { "data-art": "bg/lot" })).toHaveLength(1);
    expect(tagsWith(upright, { "data-art": "hero" })).toHaveLength(1);
    expect(upright).toContain("3 in a row on Hard. Your best.");
    expect(upright).toContain(ASK_WORDS.turn);
    const way = tagsWith(upright, { href: "/roguelike/" });
    expect(way).toHaveLength(1);
    expect(way[0]).toContain("min-height:44px");
    // A build whose site names no shelf has no way to offer.
    vi.stubEnv("VITE_YARD_HOME", "");
    expect(appAt(game, 390, 844)).not.toContain('data-control="other-games"');
    vi.unstubAllEnvs();
  });

  // Regression (2026-12-24): a desk's window made too small showed one line on a bare ground, and did not say what to do.
  it("shows a desk's window too small for the game its name and picture round what to do about it, and no phone that turns", () => {
    const { store } = testStore({ game: { ...tiny, forms: ["desk", "phone"], cover: { ground: "bg/lot", figure: "hero" } } });
    const small = appAt(store as unknown as Store<GameShape>, 568, 320, false);
    expect(tagsWith(small, { "data-region": "landscape", "data-ask": "small" })).toHaveLength(1);
    expect(small).toContain(`>${tiny.words.title}</h1>`);
    expect(tagsWith(small, { "data-art": "bg/lot" })).toHaveLength(1);
    expect(small).toContain("Make the window bigger.");
    expect(appAt(store as unknown as Store<GameShape>, 600, 1000, false)).not.toContain("<svg aria-hidden");
  });

  it("asks a phone-form game too small either way, in the landscape region", () => {
    const store = inFight(["desk", "phone"]);
    const tiny = appAt(store, 400, 250);
    expect(tagsWith(tiny, { "data-region": "landscape", "data-ask": "small" })).toHaveLength(1);
    expect(tiny).toContain(ASK_WORDS.small);
  });
});
