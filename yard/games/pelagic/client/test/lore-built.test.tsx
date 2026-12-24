// RULES in a built page, whose client carries only the words of the game's terms (packages/shell/node/terms.ts): the pages come
// after them. Regression (the lead's look at the build, 2026-12-23): the sign of Maren's health stood there without a name and
// Boss was missing among the words, while the dev page, which has the terms whole, showed both. From the client's folder:
//   ../../../node_modules/.bin/vitest run test/lore-built.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { wordsOf } from "../../../../packages/shell/node/terms.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { OWN_PAGES } from "../../content/own-pages.ts";
import client from "../index.tsx";
import { Signs } from "../lore/front.tsx";
import type { Shape } from "../shape.tsx";

vi.mock("../../wiki/terms.ts", async (whole) => {
  const module = await whole<typeof import("../../wiki/terms.ts")>();
  return { ...module, terms: wordsOf(module.terms) };
});

it("names every sign and every word", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Signs, { stood: new Set<string>(), tap: 44 })));
  expect(markup).not.toMatch(/aria-label=""|data-lore-name=""><|data-lore-word=""[^>]*><\/button>/);
  expect(OWN_PAGES.filter((p) => !markup.includes(p.title.replace("'", "&#x27;"))).map((p) => p.title)).toEqual([]);
});
