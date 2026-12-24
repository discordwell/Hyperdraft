// The run bar on the desk stands inside the window at every size, whatever the run holds (client/desk-bar.tsx).
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { DEALS } from "../../deals/index.ts";
import { game } from "../../content/index.ts";
import type { DeskNeeds } from "../desk-bar.tsx";
import { deskBar, deskParts, gapOf, rowWide } from "../desk-bar.tsx";
import { CHAPTER_NARROW } from "../dress.tsx";
import { trophiesKept } from "../fight.tsx";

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

  // Regression (the kit's lead, 2026-12-22): every gap closed by 6 px at one width, and what stands at the bar's right
  // jumped by 14 px while a window was resized.
  it("closes its gaps no faster than the window closes, and stands inside it all the way", () => {
    const parts = deskParts(fullest(1800, true, false));
    const seen = new Set<number>();
    for (let w = 1800; w > 1024 && deskBar(w, parts).size <= 1; w--) {
      const [now, next] = [w, w - 1].map((x) => gapOf(x, parts, deskBar(x, parts)));
      expect((now! - next!) * (parts.length - 1), `${w} wide`).toBeLessThanOrEqual(1.001);
      expect(rowWide(parts, new Set()) - (parts.length - 1) * (gapOf(1800, parts, new Set()) - now!), `${w} wide`).toBeLessThanOrEqual(w + 0.001);
      seen.add(Math.round(now!));
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([8, 9, 10, 11, 12, 13, 14]);
  });

  // Regression (my own mend of the trophies' room, 2026-12-22, seen by the resize sweep and never published): read a hair
  // wider with one count than with the next, the count went between the two for ever, and the page went blank.
  it("comes to rest on a count of trophies, whatever it drew before and however its room is rounded", () => {
    for (const total of [1, 7, 43])
      for (let room = 0; room < 400; room += 0.25)
        for (const from of [0, 3, total]) {
          const counts: number[] = [from];
          for (let i = 0; i < 8; i++) counts.push(trophiesKept(counts.at(-1)!, total, room + (counts.at(-1)! % 2 === 0 ? 0.2 : -0.2)));
          expect(counts.at(-1), `${total} in ${room} px from ${from}`).toBe(counts.at(-2));
        }
  });
});
