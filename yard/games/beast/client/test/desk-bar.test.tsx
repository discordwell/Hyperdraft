// The run bar on the desk stands inside the window at every size, whatever the run holds (client/desk-bar.tsx).
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { DEALS } from "../../deals/index.ts";
import { game } from "../../content/index.ts";
import type { DeskNeeds } from "../desk-bar.tsx";
import { deskBar, deskParts, rowWide } from "../desk-bar.tsx";
import { CHAPTER_NARROW } from "../dress.tsx";

const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!;
const PLACE = longest(game.content.acts.map((a) => a.name));

/** The most a run's bar holds: a full purse, 30 cards of 25, a dozen trophies, every count of the run, the longest deal's name. */
const fullest = (w: number, fight: boolean, unsaved: boolean): DeskNeeds => ({
  dress: { face: "face", items: [{ glyph: "watching", n: 2214, word: "" }, { glyph: "liked", n: 163, word: "" }, { glyph: "subscribed", n: 54, word: "subscribed" }] },
  chapter: w > CHAPTER_NARROW ? `Act 2: ${PLACE}` : PLACE,
  counts: fight ? ["1234", "12"] : ["100/100", "1234", "22", "12", "14", "+10"],
  deck: fight ? "30" : "30 +5",
  trophies: 12,
  map: true,
  variant: longest(Object.values(DEALS).map((d) => d.name)),
  unsaved,
});

describe("the run bar on the desk", () => {
  for (const [w, h] of SIZE_GRID)
    it(`stands inside a window of ${w} by ${h} with all a run can hold`, () => {
      const box = boxFor({ w, h }, "desk", true);
      if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
      for (const fight of [false, true])
        for (const unsaved of [false, true]) {
          const parts = deskParts(fullest(box.box.size.w, fight, unsaved));
          expect(rowWide(parts, deskBar(box.box.size.w, parts)), `fight ${fight}, unsaved ${unsaved}`).toBeLessThanOrEqual(box.box.size.w);
        }
    });

  it("gives up nothing a choice is made by: health, the purse, the deck, a count of the run or a button", () => {
    const parts = deskParts(fullest(1024, false, false));
    const giving = parts.filter((p) => p.fold !== undefined).map((p) => p.name);
    expect(giving).toEqual(["face", "variant", "chapter", "watching", "liked", "subscribed", "trophies"]);
    for (const name of ["variant", "trophies"]) expect(parts.find((p) => p.name === name)!.fold!.to, name).not.toBeNull();
  });

  it("folds nothing where the row has the room, and the dress only once the trophies stand in their chip", () => {
    const parts = deskParts(fullest(1800, true, false));
    expect([...deskBar(1800, parts)]).toEqual([]);
    const narrow = deskBar(1024, deskParts(fullest(1024, false, false)));
    expect([...narrow].slice(0, 3)).toEqual(["close", "word", "trophies"]);
  });
});
