// What Mothlight gives the shell's wiki in the game (wiki.tsx, ../../wiki/terms.ts): its cards' faces and what they
// become, read from the pack; a page for a thing on its screens by the words its tooltip opens with; a refused card's Why
// with what the page shows and no more. That every page named is one the wiki holds is packages/shell/test/marks.test.ts.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/wiki.test.tsx

import { describe, expect, it } from "vitest";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { wikiData } from "../../wiki/index.ts";
import { upgradesOf } from "../table.tsx";
import { cardFace, refusal, stopPage, thingPage } from "../wiki.tsx";

const at = { game, combat: null };
const foes: Readonly<Record<string, { readonly name: string } | undefined>> = game.content.enemies;

describe("the cards in the wiki", () => {
  it("are drawn as an offer draws them, with what they become, and none for an id the pack lacks", () => {
    for (const d of Object.values(game.content.cards)) {
      const face = cardFace(d.id as string);
      expect(face, d.name).toMatchObject({ id: d.id, title: d.name, text: cardTextAt(at, d, 0) });
      if (d.type === "junk") expect(upgradesOf(face!), d.name).toBeNull();
      else expect(upgradesOf(face!), d.name).toMatchObject([{ upgraded: true, cost: d.upgraded.cost, text: cardTextAt(at, d, 1) }]);
    }
    expect(cardFace("no_such_card")).toBeNull();
  });
});

describe("a thing's wiki page", () => {
  it("is found by the words its tooltip opens with", () => {
    for (const [title, page] of [
      ["Flame 4", "t:grit"],
      ["Energy: 2 of 3", "t:energy"],
      ["End turn", "t:end-of-turn"],
      ["Draw pile", "t:draw-pile"],
      ["Fight: Bottlecap", "e:moth_1_crab"],
      ["Bottlecap", "e:moth_1_crab"],
      ["Play Lantern Spark", "c:moth_pilot"],
      ["Oil Jar", "r:moth_jar"],
      ["Dark water", "t:dark-water"],
      ["Skip", null],
      ["Undo", null],
    ] as const)
      expect(thingPage(title), title).toBe(page);
  });

  it("is the dark water's for an ambush, so the chart's page gives none away", () => {
    expect([stopPage("ambush"), stopPage("dark"), stopPage("unknown")]).toEqual(["t:dark-water", "t:dark-water", "t:dark-water"]);
  });

  it("is a boss's own for each shape it comes back in", () => {
    for (const id of Object.values(wikiData.comesBack!.as).flat()) expect(thingPage(foes[id]!.name), id).toMatch(/^e:/);
  });
});

describe("a card that can't be played", () => {
  it("is refused with its reason", () => {
    expect(refusal({ name: "Soot", type: "junk", cost: null }, 3)).toBe("Soot can't be played.");
    expect(refusal({ name: "Lighthouse", type: "skill", cost: 2 }, 1)).toBe("It costs 2 energy, and you have 1.");
    expect(refusal({ name: "Lighthouse", type: "skill", cost: 2 }, 0)).toBe("It costs 2 energy, and you have none.");
  });
});
