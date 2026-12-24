// How many words a fight shows at rest: the owner's budget (harness/targets.ts), counted on the first fight at every size
// of the grid. Run from yard/: node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/words-at-rest.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID, TARGETS } from "../../../../harness/targets.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { firstFight } from "./first-fight.tsx";

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/**
 * The words a fight shows at rest, read off its markup as the screen checks count them (shell gfx/facts.ts `kindOf`,
 * `wordsProblems`: the screen's words and the cards'): a line said over the stage and a tooltip are not counted. Counted
 * from the markup, a word that a figure's fade still hides counts too, so the count is never under the checks'.
 */
function wordsAtRest(markup: string): string[] {
  const out: string[] = [];
  const skip: boolean[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (!skip.some(Boolean)) out.push(...m[5].replaceAll("&#x27;", "'").replaceAll("&amp;", "&").split(/\s+/).filter((t) => /\p{L}/u.test(t)));
      continue;
    }
    const [, close, tag, attrs, self] = m;
    if (close === "/") {
      skip.pop();
      continue;
    }
    if (VOID.has(tag!.toLowerCase()) || self === "/") continue;
    skip.push(/\sdata-words=/.test(attrs!) || /role="tooltip"/.test(attrs!) || tag === "svg" || tag === "title" || tag === "style");
  }
  return out;
}

describe("the fight's words at rest", () => {
  const budget = TARGETS["screen.words-at-rest-fight"].value;
  it.each(SIZE_GRID)("stay inside the owner's budget at %i by %i, with Names on and off", (w, h) => {
    const b = boxFor({ w, h });
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    for (const labels of [false, true]) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant", labels });
      store.loadFixture(firstFight(1));
      const words = wordsAtRest(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))));
      expect(words.length, words.join(" ")).toBeLessThanOrEqual(budget);
    }
  });
});
