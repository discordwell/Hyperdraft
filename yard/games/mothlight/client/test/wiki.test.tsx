// What Mothlight gives the shell's wiki in the game (wiki.tsx, ../../wiki/terms.ts): its cards' faces and what they
// become, read from the pack; a page for a thing on its screens by the words its tooltip opens with; a refused card's Why
// with what the page shows and no more. That every page named is one the wiki holds is packages/shell/test/marks.test.ts.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/wiki.test.tsx

import { describe, expect, it } from "vitest";
import type { CardFaceView, CaseId } from "../../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { roomSaid } from "../../mechanics/road.ts";
import { wikiData } from "../../wiki/index.ts";
import { plainFace } from "../phone/face.tsx";
import { habitLine, upgradesOf } from "../table.tsx";
import { cardFace, refusal, stopPage, thingPage } from "../wiki.tsx";

const at = { game, combat: null };
const foes: Readonly<Record<string, { readonly name: string } | undefined>> = game.content.enemies;

describe("the cards in the wiki", () => {
  it("are drawn as an offer draws them, with what they become, and none for an id the pack lacks", () => {
    for (const d of Object.values(game.content.cards)) {
      const face = cardFace(d.id as string);
      expect(face, d.name).toMatchObject({ id: d.id, title: d.name, text: cardTextAt(at, d, 0) });
      if (d.type === "junk") expect(upgradesOf(face!), d.name).toBeNull();
      else expect(upgradesOf(face!), d.name).toMatchObject([{ upgraded: true, cost: d.upgraded.keywords.includes("unplayable") ? null : d.upgraded.cost, text: cardTextAt(at, d, 1) }]);
    }
    expect(cardFace("no_such_card")).toBeNull();
  });
  // Regression (yardkit, 2026-12-23): a finger held on an offered card read its words and not what it becomes.
  it("say what they become under a finger too, but not where that stands beside them", () => {
    const face = cardFace(Object.values(game.content.cards).find((d) => d.type !== "junk")!.id as string)!;
    expect(upgradesOf(plainFace(face, true))).toMatchObject([{ upgraded: true, text: upgradesOf(face)![0]!.text }]);
    expect(upgradesOf(plainFace(face))).toBeNull();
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
      ["The Harbour Cat", "v:cat"],
      ["A Wreck", "v:wreck"],
      ["Burned", "t:burn"],
      ["power", "t:power"],
      ["Next turn", "t:next-turn"],
      ["Win with exactly 1 energy left", "t:lantern"],
      ["Win with exactly 0, 1 or 2 energy left", "t:lantern"],
      ["Your lantern is out", "t:lantern"],
      ["Your lantern: 2 lights", "t:lantern"],
      ["The map", "t:chart"],
      ["Skip", null],
      ["Undo", null],
    ] as const)
      expect(thingPage(title), title).toBe(page);
  });

  // Regression (yardkit, 2026-12-24): "Ambush: 2 Dewbells" on the map led to the page of dark water, for only one Dewbell was a name.
  it("is a foe's for every fight the map names", () => {
    const of = Object.entries(game.content.cases);
    expect(of.length).toBeGreaterThan(20);
    for (const [id, room] of of) {
      for (const difficulty of ["regular", "hard"] as const) {
        const beacon = room!.tier === "boss", who = roomSaid(game, id as CaseId, difficulty, beacon);
        expect(thingPage(beacon ? who : `Ambush: ${who}`), who).toMatch(/^e:/);
      }
    }
  });

  it("is the dark water's for an ambush, which is told of there", () => {
    expect([stopPage("ambush"), stopPage("dark"), stopPage("unknown")]).toEqual(["t:dark-water", "t:dark-water", "t:dark-water"]);
  });

  it("is a boss's own for each shape it comes back in", () => {
    for (const id of Object.values(wikiData.comesBack!).flat()) expect(thingPage(foes[id]!.name), id).toMatch(/^e:/);
  });
});

describe("the Powers in play", () => {
  it("say what they go on doing in their cards' own words (regression, 2026-12-22: \"When dusk, if spark is exactly 1\")", () => {
    const goesOn = (key: string, tier: number): string => {
      const d = game.content.cards[cardKey(key)]!;
      return habitLine({ ...upgradesOf(cardFace(d.id)!)![0]!, card: d.id, type: d.type, upgraded: tier > 0, text: cardTextAt(at, d, tier) } as unknown as CardFaceView);
    };
    for (const d of Object.values(game.content.cards)) {
      if (d.type !== "habit") continue;
      for (const tier of [0, 1]) {
        const said = goesOn(d.id.replace("moth_", ""), tier);
        expect(said, d.name).not.toBe("");
        for (const sentence of said.split(/(?<=\.) /)) expect(cardTextAt(at, d, tier)).toContain(sentence);
      }
    }
    expect(goesOn("vigil", 0)).toMatch(/^End your turn with 1 energy: next turn,/);
    expect(goesOn("spray", 0)).toMatch(/^Whenever a card gives you Block,/);
    expect(goesOn("tinder", 1)).toBe("Whenever a card other than a Firefly burns, draw a card.");
    expect(goesOn("smoulder", 0)).toContain("0 energy counts as 1, but not as you win.");
  });
});

describe("a card that can't be played", () => {
  it("is refused with its reason", () => {
    expect(refusal({ name: "Letters Home", cost: null }, 3)).toBe("Letters Home can't be played.");
    expect(refusal({ name: "Breakwater", cost: 2 }, 1)).toBe("It costs 2 energy, and you have 1.");
    expect(refusal({ name: "Breakwater", cost: 2 }, 0)).toBe("It costs 2 energy, and you have none.");
    expect(refusal({ name: "Breakers", cost: 0 }, 1, "You have no Block to lose.")).toBe("You have no Block to lose.");
  });
});
