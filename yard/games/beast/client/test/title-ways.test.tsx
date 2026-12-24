// The title's ways to begin (title-ways.tsx; as asked, 2026-12-24): REGULAR, HARD and TUTORIAL, one press each, and
// CONTINUE before them over a run that waits; which one is lit; what a new run gives up, said before the press that does it;
// and for a player who is offered his sponsors' contracts, those as the first page of a run on Hard (cover.tsx).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title-ways.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEALS_OFFERED, stateUnder } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape, KeyValueStore } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore, writeLast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { TERMS } from "../deals.tsx";
import { lostAtGate } from "../facts.tsx";
import { ON_HARD } from "../hard.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { Ways, givesUpWords, litWay } from "../title-ways.tsx";
import { WAYS_CSS } from "../title-ways-css.ts";

const DESK = boxFor({ w: 1440, h: 900 });
const PHONE = boxOf({ w: 750, h: 340 }, ["phone"], undefined, true);

const storeOn = (storage: KeyValueStore | null): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
/** A device that holds a run on its way, left on the title. */
function withRun(difficulty: Difficulty = "regular"): Store<Shape> {
  const storage = memoryStore(), first = storeOn(storage);
  first.setSettings({ speed: "instant" });
  first.newRun(difficulty, { seed: 7 });
  first.settleNow();
  const store = storeOn(storage);
  store.toTitle();
  return store;
}
const drawn = (store: Store<Shape>, on: typeof DESK): string => {
  if (!on.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: on.box })));
};
const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
const words = (html: string): string => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\n").replace(/&#x27;/g, "'");

describe("the title's ways to begin", () => {
  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("are three on %s, with what Hard does under its own button and nowhere else", (_, box) => {
    const store = storeOn(memoryStore());
    store.toTitle();
    const html = drawn(store, box);
    expect(controls(html).slice(0, 3)).toEqual(["new-regular", "new-hard", "tutorial"]);
    expect(words(html).split(ON_HARD)).toHaveLength(2);
    expect(html.slice(html.indexOf('data-of="hard"'), html.indexOf('data-of="tutorial"'))).toContain("data-on-hard");
    expect(words(html)).not.toMatch(/new run|start$/im);
  });

  it("light the tutorial for who never played, the run that waits, and else what was played last", () => {
    const storage = memoryStore(), store = storeOn(storage);
    expect(litWay(store, null)).toBe("tutorial");
    store.toTitle();
    store.openCoached();
    store.endCoached();
    expect([store.getSnapshot().shell.screen, litWay(store, null)]).toEqual(["title", "regular"]);
    writeLast(storage, client.ns, "hard");
    expect(litWay(storeOn(storage), null)).toBe("hard");
    expect(drawn(withRun(), DESK)).toContain('data-lit="continue"');
    // The sheet lights whichever the title names, so the page before the script can say it.
    for (const way of ["continue", "regular", "hard", "tutorial"]) expect(WAYS_CSS).toContain(`[data-lit="${way}"] .beast-way[data-way="${way}"]`);
  });

  it("begin a run by one press, on the one that is pressed", async () => {
    for (const [control, difficulty] of [["new-regular", "regular"], ["new-hard", "hard"]] as const) {
      const send = vi.fn(), store = storeOn(memoryStore());
      const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Ways, { lit: "tutorial", going: null, send })));
      await page.point("data-control", control);
      await page.click();
      expect(send.mock.calls).toEqual([[expect.objectContaining({ kind: "newRun", difficulty })]]);
    }
  });

  it("over a run that waits, say on the button what is given up, and begin by the second press", async () => {
    const send = vi.fn(), store = withRun();
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Ways, { lit: "continue", going: null, send })));
    const armed = () => page.of("button").filter((b) => "data-armed" in b).map((b) => [b["data-control"], b["aria-label"]]);
    expect(armed()).toEqual([]);
    await page.point("data-control", "new-hard");
    await page.click();
    expect(send).not.toHaveBeenCalled();
    expect(armed()).toEqual([["new-hard", expect.stringMatching(/^Hard\. Gives up your run: \d+ rooms? into act one, \d+ health\. Press again to start\.$/)]]);
    // Escape puts it back, and so does a press anywhere else.
    const e = { key: "Escape", preventDefault() {}, stopImmediatePropagation() {} };
    await page.tells("keydown", e);
    expect(armed()).toEqual([]);
    await page.click();
    expect(armed()).toHaveLength(1);
    await page.tells("pointerdown", { target: null });
    expect(armed()).toEqual([]);
    await page.click();
    await page.click();
    expect(send.mock.calls).toEqual([[expect.objectContaining({ kind: "newRun", difficulty: "hard" })]]);
  });

  it("name what is given up in the save's own words, and his wins in a row where giving it up ends them", () => {
    expect(givesUpWords("4 rooms into act one, 58 health", { difficulty: "regular", ends: 0 })).toBe("Gives up your run: 4 rooms into act one, 58 health.");
    expect(givesUpWords(null, { difficulty: "hard", ends: 3 })).toBe("Gives up your run. It ends your 3 in a row on Hard.");
    expect(givesUpWords(null, { difficulty: "regular", ends: 1 })).toBe("Gives up your run. It counts as a loss on Regular.");
  });
});

describe("the contracts before a run on Hard", () => {
  /** The title of a player who has won on Hard, with HARD pressed. */
  const signs = (on: typeof DESK): string => {
    const store = storeOn(memoryStore());
    store.toTitle();
    store.openDeals(true);
    store.openNewRun();
    return drawn(store, on);
  };

  it("are where HARD leads who is offered some, and nobody else", async () => {
    const send = vi.fn(), store = storeOn(memoryStore());
    store.openDeals(true);
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Ways, { lit: "regular", going: null, send })));
    await page.point("data-control", "new-hard");
    await page.click();
    expect(send.mock.calls).toEqual([[{ kind: "newRunPage" }]]);
    // The page itself, asked for by one who is offered none, is the title.
    const none = storeOn(memoryStore());
    none.openNewRun();
    expect(controls(drawn(none, DESK)).slice(0, 3)).toEqual(["new-regular", "new-hard", "tutorial"]);
  });

  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lie on %s each as a way to begin, and one with none beside them, with the way back and nothing to pick", (_, box) => {
    const html = signs(box), deals = client.engine.deals!.list.slice(0, DEALS_OFFERED).map((d) => `deal-${d.id}`);
    expect([...controls(html)].sort()).toEqual(["back", "start", ...deals].sort());
    expect(html).not.toContain("data-setting=");
    expect(words(html)).not.toMatch(/^\s*start\s*$/im);
  });

  // The coordinator, 2026-12-23: what each deal gives and takes is plain before the first press, in signs, a line of words each.
  it("says what each contract gives and what it takes, in signs and one short line each", () => {
    expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
    for (const [id, terms] of Object.entries(TERMS)) for (const { signs: of, line } of [terms.gives, terms.takes]) expect([of.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
    for (const box of [DESK, PHONE]) for (const side of ["gives", "takes"]) expect(signs(box).split(`data-side="${side}"`)).toHaveLength(DEALS_OFFERED + 1);
  });
});

// The coordinator, 2026-12-23: a run lost in Act 3 on Hard brings one contract, beside the way to the next run with none.
describe("the ending of a run lost in Act 3", () => {
  const lost = lostAtGate(null);
  const drawn = (difficulty: Difficulty, on: typeof DESK, page: number): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
    store.loadFixture(stateUnder(game, lost, null, difficulty));
    store.settleNow();
    store.openDeals("lost");
    for (let i = 0; i < page; i++) store.send({ kind: "local", msg: { t: "scene" } });
    if (!on.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: on.box })));
  };
  const contracts = (html: string): string[] => controls(html).filter((c) => c.startsWith("deal-"));

  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lays the first contract on %s, on each of its pages, and the way on with none says what it said", (_, box) => {
    for (const page of [0, 1]) {
      const html = drawn("hard", box, page);
      expect(contracts(html)).toEqual([`deal-${Object.keys(DEALS)[0]!}`]);
      expect(words(html)).toContain("Shoot it again, on Hard");
    }
    expect(contracts(drawn("regular", box, 0))).toEqual([]);
  });
});
