// The parts of the game's script that come behind its title (app/later.ts), and what a player who gets to one first is
// shown meanwhile: a page that says so, never an empty one (2026-12-22).

import type { ComponentType } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App, WAIT_WORDS } from "../src/app/App.tsx";
import { PartsContext, StoreContext } from "../src/app/context.tsx";
import { behind, behindTitle, later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import { installTurns } from "../src/app/turn.ts";
import { NOTHING, askFor, awaited, drawnEarly, forgetComing, hasLanded, letGo } from "../src/art/coming.ts";
import type { GameShape, StageProps } from "../src/game.ts";
import { Stage, stagePart } from "../src/stage/Stage.tsx";
import { LAYER_WORDS, PANEL, WikiLayer } from "../src/wiki/Layer.tsx";
import { wiki } from "../src/wiki/store.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

beforeEach(() => forgetComing());
afterEach(() => vi.unstubAllGlobals());

/** A fetch that is answered by hand. */
function byHand() {
  const asks: { readonly come: (v: string) => void; readonly fail: () => void }[] = [];
  return { asks, fetch: () => new Promise<string>((come, fail) => asks.push({ come, fail: () => fail(new Error("the line dropped")) })) };
}

const turns = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

describe("a part that comes later", () => {
  beforeEach(() => vi.stubGlobal("Image", class {}));

  it("is fetched once however often it is wanted, and is one of the things the page waits for until it is here", async () => {
    const hand = byHand();
    const part = later(hand.fetch);
    expect(awaited()).toEqual([]);
    const both = [part.want(), part.want()];
    expect(hand.asks).toHaveLength(1);
    expect(awaited()).toHaveLength(1);
    expect(part.now()).toEqual({ it: null, lost: false });
    hand.asks[0]!.come("the stage");
    expect(await Promise.all(both)).toEqual([true, true]);
    expect(part.now()).toEqual({ it: "the stage", lost: false });
    expect(awaited()).toEqual([]);
    expect(await part.want()).toBe(true);
    expect(hand.asks).toHaveLength(1);
  });

  it("is asked for again when the line drops, then given up on, and comes when it is wanted once more", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const hand = byHand();
    const part = later(hand.fetch, [0]);
    const told: boolean[] = [];
    part.subscribe(() => told.push(part.now().lost));
    const first = part.want();
    hand.asks[0]!.fail();
    await turns();
    expect(hand.asks).toHaveLength(2);
    expect(part.now().lost).toBe(false);
    hand.asks[1]!.fail();
    expect(await first).toBe(false);
    expect(part.now()).toEqual({ it: null, lost: true });
    expect(warn).toHaveBeenCalledOnce();
    const again = part.want();
    hand.asks[2]!.come("the stage");
    expect(await again).toBe(true);
    expect(told).toEqual([true, false]);
    warn.mockRestore();
  });

  it("comes after what the page draws, and the next after it", async () => {
    const [one, two] = [byHand(), byHand()];
    let still = () => {};
    const quiet = () => new Promise<void>((r) => (still = r));
    void behind([later(one.fetch), later(two.fetch)], quiet);
    await turns();
    expect(one.asks).toHaveLength(0);
    still();
    await turns();
    expect(one.asks).toHaveLength(1);
    one.asks[0]!.come("the stage");
    await turns();
    expect(two.asks).toHaveLength(0);
    still();
    await turns();
    expect(two.asks).toHaveLength(1);
  });

  // Regression (2026-12-23): on the owner's line the wiki stood in the way of the first fight's own pictures for a second.
  it("lets the page he has gone on to have its pictures first: only the stage comes at once, its turn having come", async () => {
    let still = () => {};
    const [stage, wiki] = [byHand(), byHand()];
    let done = false;
    void behindTitle(later(stage.fetch), [later(wiki.fetch)], Promise.resolve(), () => new Promise<void>((r) => (still = r))).then(() => (done = true));
    await turns();
    expect(stage.asks).toHaveLength(1);
    stage.asks[0]!.come("the stage");
    await turns();
    expect(wiki.asks).toHaveLength(0);
    still();
    await turns();
    expect(wiki.asks).toHaveLength(1);
    wiki.asks[0]!.come("the wiki");
    await turns();
    expect(done).toBe(false);
    still();
    await turns();
    expect(done).toBe(true);
  });

  // Regression (measured on the owner's line, 2026-12-24).
  it("lets the pages before the run have their pictures first in a game with no stage too", async () => {
    const wiki = byHand();
    let clear = () => {};
    void behindTitle(null, [later(wiki.fetch)], new Promise<void>((r) => (clear = r)), () => Promise.resolve());
    await turns();
    expect(wiki.asks).toHaveLength(0);
    clear();
    await turns();
    expect(wiki.asks).toHaveLength(1);
  });

  it("has the line to itself: the pictures of a page that is gone are let go, those of the page on screen are not", () => {
    const img = (isConnected: boolean, complete: boolean) => {
      const i = { isConnected, complete, src: "a.webp", removeAttribute: () => void (i.src = "") };
      drawnEarly(i as unknown as HTMLImageElement);
      return i;
    };
    const [gone, here, whole] = [img(false, false), img(true, false), img(false, true)];
    letGo();
    expect([gone.src, here.src, whole.src]).toEqual(["", "a.webp", "a.webp"]);
    // A page that waits for the next one's parts (turn.ts) gives them the line as well, and stands in its stand-ins.
    const [leaves, stands] = [img(true, false), img(true, true)];
    letGo(true);
    expect([leaves.src, stands.src]).toEqual([NOTHING, "a.webp"]);
  });
});

describe("the wiki opened before its words are here", () => {
  afterEach(() => wiki.close());

  it("is a panel at once, its name and its close mark on it, that says the rules are loading", () => {
    const { store } = testStore({ game: tiny });
    wiki.open();
    const html = render(store, createElement(WikiLayer));
    expect(tagsWith(html, { "data-region": "wiki" })).toHaveLength(1);
    expect(tagsWith(html, { "data-wiki-close": "" })).toHaveLength(1);
    expect(tagsWith(html, { "data-loading": "" })).toHaveLength(1);
    expect(html).toContain(LAYER_WORDS.coming);
  });

  it("stands with the game's own front, which waits for nothing of the panel's", () => {
    const { store } = testStore({ game: { ...tiny, wiki: { index: () => createElement("p", null, "Four drawers.") } } as unknown as typeof tiny });
    wiki.open();
    const html = render(store, createElement(WikiLayer));
    expect([html.includes("Four drawers."), html.includes(LAYER_WORDS.coming)]).toEqual([true, false]);
  });

  it("says what it holds once they are", async () => {
    const { store } = testStore({ game: { ...tiny, words: { ...tiny.words, terms: { game: "tiny", terms: [{ id: "mud", name: "Mud", kind: "status", short: "Slows the next step.", page: [], rules: [], makes: [], reads: [] }] } } } });
    expect(await PANEL.want()).toBe(true);
    wiki.open("t:mud");
    const html = render(store, createElement(WikiLayer));
    expect(html).not.toContain(LAYER_WORDS.coming);
    expect(tagsWith(html, { "data-wiki-page": "t:mud" })).toHaveLength(1);
    expect(html).toContain("Slows the next step.");
  });
});

describe("a fight he comes to before its stage", () => {
  const game = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } };

  /** The app's page in a browser, as markup: the stage part is on its way there. */
  function page(at: (store: Store<GameShape>) => void, stage: ComponentType<StageProps> = Stage, search = "", of: typeof tiny = game): string {
    const { store } = testStore({ game: of });
    at(store as unknown as Store<GameShape>);
    vi.stubGlobal("location", { search });
    vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, matchMedia: () => ({ matches: false }) });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage: stage } }, createElement(App))));
  }
  const waits = (html: string) => tagsWith(html, { "data-loading-page": "" }).length;

  it("is on its way in a browser, and all here where the page draws its fights itself", () => {
    vi.stubGlobal("location", { search: "" });
    expect(stagePart(tiny.stage)).not.toBeNull();
    vi.stubGlobal("location", { search: "?nowebgl" });
    expect(stagePart(tiny.stage)).toBeNull();
    vi.stubGlobal("location", undefined);
    expect(stagePart(tiny.stage)).toBeNull();
    // Regression (2026-12-24): a game that draws every fight in its own page had 172 KB of canvas fetched before its own pictures.
    vi.stubGlobal("location", { search: "" });
    expect(stagePart({ ...tiny.stage, pages: [] })).toBeNull();
  });

  it("has its stage built only once the introduction's first picture stands, so START is answered at once", () => {
    const built = (then: (store: Store<GameShape>) => void) => {
      const start = (store: Store<GameShape>) => {
        vi.spyOn(store.clock, "frozen").mockReturnValue(false);
        store.newRun("regular", { seed: 1 });
        then(store);
      };
      return tagsWith(page(start, () => createElement("i", { "data-built": "" }), "?nowebgl"), { "data-built": "" }).length;
    };
    expect(built(() => {})).toBe(0);
    expect(built((store) => store.closeIntro())).toBe(1);
    // Nor on a page he only goes through, to the run he asked for before the script stood; and there once he stays.
    const passing = (store: Store<GameShape>) => (store.closeIntro(), (store.passing = true));
    expect(built(passing)).toBe(0);
    expect(built((store) => (passing(store), store.stay()))).toBe(1);
  });

  // Regression (a first visit at 75 KB a second, 2026-12-23): the page under a story the game draws over all of it asked
  // for its own pictures with the first of the story's, and none of those came before the story was over.
  it("is not drawn under a story of the game's own that covers it until all the story's pictures are here", () => {
    vi.stubGlobal("Image", class {});
    const told = { ...tiny, art: { ...tiny.art, picture: (key: string) => `assets/${key}.webp` }, words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", draw: () => null, screens: [{ picture: "road", lines: ["He set out."] }, { picture: "door", lines: ["He came."] }] as const } } };
    const drawn = (then: (store: Store<GameShape>) => void = () => {}) => {
      const html = page((store) => (store.newRun("regular", { seed: 1 }), then(store)), () => null, "?nowebgl", told);
      return { page: html.includes('data-region="fight"'), story: html.includes('data-region="intro"') };
    };
    expect(drawn()).toEqual({ page: false, story: true });
    hasLanded("assets/road.webp");
    expect(drawn()).toEqual({ page: false, story: true });
    expect(drawn((store) => store.closeIntro())).toEqual({ page: true, story: false });
    hasLanded("assets/door.webp");
    // Nor while the story asks for what comes right after it.
    const here = askFor("assets/cab.webp");
    expect(drawn()).toEqual({ page: false, story: true });
    here();
    expect(drawn()).toEqual({ page: true, story: true });
  });

  it("says it is loading, in the fight's place", () => {
    const html = page((store) => {
      store.newRun("regular", { seed: 1, mode: "fixture" });
      store.closeIntro();
    });
    expect(waits(html)).toBe(1);
    expect(html).toContain(WAIT_WORDS);
    expect(html).toContain(tiny.words.title);
    expect(html).not.toContain('data-region="fight"');
  });

  // Regression (2026-12-23, measured on a slow line): the store had closed the introduction, and as the stage's part came the
  // page it stood on was drawn again without it, so the bare page that says it is loading stood for nearly five seconds.
  it("stays behind the introduction's last picture while it waits for what it needs, however often the page is drawn meanwhile", () => {
    const html = page((store) => {
      store.newRun("regular", { seed: 1 });
      installTurns(store, { frozen: () => false, stand: () => () => {} }, null, () => {});
      store.page.subscribe(() => {});
      store.closeIntro();
      expect(store.waits).toBe(true);
    }, Stage, "", { ...game, needs: () => new Promise(() => {}) });
    expect(waits(html)).toBe(0);
    expect(html).toContain("You are the courier.");
  });

  it("draws the title, the new-run page and the run's introduction as they are", () => {
    expect(waits(page(() => {}))).toBe(0);
    expect(waits(page((store) => store.openNewRun()))).toBe(0);
    const intro = page((store) => store.newRun("regular", { seed: 1 }));
    expect(waits(intro)).toBe(0);
    expect(intro).toContain('data-region="intro"');
  });
});
