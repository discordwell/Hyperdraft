// A trophy's wiki page on a phone (the owner, LN496, 2026-12-19: "hovering over something should bring up a tooltip and
// clicking should bring up the wiki"): each trophy the phone's pages draw names its page (`data-thing`), which the WIKI
// on its popout opens (the shell's: packages/shell/test/explain.test.ts). Regression (beast-wiki verify r2, 2026-12-20): the held chip, the reward's trophy rows and the shop's
// trophies opened words with no way on, so a trophy's page could be reached on a phone only by typing its name.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-trophies.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { game } from "../../content/index.ts";
import { heldWords } from "../phone/trophies.tsx";

afterEach(() => {
  setInputKind("mouse", undefined);
  wiki.close();
});

/** The opening tags in markup that carry `k` (any value), with that value. */
const tagsOf = (markup: string, k: string): { readonly tag: string; readonly v: string }[] => [...markup.matchAll(new RegExp(`<[a-z][^>]* ${k}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], v: m[1]! }));

describe("a trophy's wiki page", () => {
  // One way to a page on a popout: with one trophy the chip names its page and the popout's own WIKI opens it (the drawn
  // chip, below). Regression (2026-12-22): a "More" stood under it as well, to the same page.
  it("is a press on from the held chip's words: the popout's WIKI with one trophy, a WIKI on each trophy's row with several", () => {
    const [a, b] = Object.values(game.content.relics).map((d) => ({ relic: d.id as string, name: d.name, text: `${d.name} works.` }));
    expect(heldWords([a!])).toEqual({ title: a!.name, line: `${a!.name} works.` });
    const two = heldWords([a!, b!]);
    // Never the desk's "+N" chip's title: the phone's chip lists every trophy, its picture and "+1" for two.
    expect(two.title).toBe("2 trophies");
    const rows = renderToStaticMarkup(createElement("div", null, two.extra?.node));
    expect(tagsOf(rows, "data-trophy-page").map((x) => x.v)).toEqual([`r:${a!.relic}`, `r:${b!.relic}`]);
    expect([...rows.matchAll(/<button[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["WIKI", "WIKI"]);
  });
});

