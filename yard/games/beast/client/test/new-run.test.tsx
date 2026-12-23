// The new-run page on the title's cover (cover.tsx, 2026-12-22): how hard, said on the card, and the play disc that
// starts the run; for a player who has won on Hard, the sponsors' contracts beside it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEALS_OFFERED, stateUnder } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore, writeLast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { TERMS } from "../deals.tsx";
import { lostAtGate } from "../facts.tsx";
import { ON_HARD } from "../hard.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const DESK = boxFor({ w: 1440, h: 900 });
const PHONE = boxOf({ w: 750, h: 340 }, ["phone"], undefined, true);

/** The page as a browser opens it whose last run was on `last`; `won`: by a player who has won on Hard. */
function page(last: Difficulty, on: typeof DESK, won = false): string {
  const storage = memoryStore();
  writeLast(storage, client.ns, last);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.toTitle();
  store.openDeals(won);
  store.openNewRun();
  if (!on.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: on.box })));
}

const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
const words = (html: string): string => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\n").replace(/&#x27;/g, "'");

describe("the new-run page", () => {
  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("says on %s what Hard does in a line of its own, whichever is picked, over the title's picture", (_, box) => {
    for (const d of ["regular", "hard"] as const) {
      const html = page(d, box);
      expect(html).toContain('data-region="cover-picture"');
      expect(words(html)).toContain(ON_HARD);
      expect(controls(html)).toEqual(["start", "back"]);
    }
  });

  it("keeps the sponsors' room on Regular, unseen, so nothing moves as he picks", () => {
    expect(page("regular", DESK)).toMatch(/<div aria-hidden="true" inert="" class="row" style="visibility:hidden/);
    expect(page("hard", DESK)).toContain('data-region="deal-wall"');
  });

  it("lays the contracts out for one who has won on Hard, and START is the way on with none", () => {
    const deals = client.engine.deals!.list.slice(0, DEALS_OFFERED).map((d) => `deal-${d.id}`);
    const desk = page("hard", DESK, true);
    expect(controls(desk)).toEqual(["start", "back", ...deals]);
    expect(desk).toContain('data-tip-line="Begin the run on Hard, with no sponsor."');
    // A phone has no room for the card over them: the shell's page of them, each way on once.
    const small = page("hard", PHONE, true);
    expect(words(small)).toContain(ON_HARD);
    expect([...controls(small)].sort()).toEqual(["back", "start", ...deals].sort());
  });

  // The coordinator, 2026-12-23: what each deal gives and takes is plain before the first press, in signs, a line of words each.
  it("says what each contract gives and what it takes, in signs and one short line each", () => {
    expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
    for (const [id, terms] of Object.entries(TERMS)) for (const { signs, line } of [terms.gives, terms.takes]) expect([signs.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
    for (const box of [DESK, PHONE]) for (const side of ["gives", "takes"]) expect(page("hard", box, true).split(`data-side="${side}"`)).toHaveLength(DEALS_OFFERED + 1);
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
