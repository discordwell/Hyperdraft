// The story's pages are paintings (client/whole.ts), each found by its file's name in the art run's finals: every page the
// game shows has one, every file of that kind is a page's, and each is laid in its frame with what must stay in it.

import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EndingSlot } from "../../../../packages/core/src/index.ts";
import { holding } from "../../../../packages/shell/src/art/held.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import type { ArtTable, Size } from "../../../../packages/shell/src/game.ts";
import { BEFORE_LAST } from "../../content/act3/index.ts";
import { AFTER_THE_DOORMAN } from "../../content/act3/script.ts";
import { game } from "../../content/index.ts";
import { PLATE, art, artWith, dayOneCell, togetherCell } from "../art.tsx";
import { PAGE_KEPT } from "../framing.ts";
import { INTRO } from "../intro.tsx";
import { ART } from "../shape.tsx";
import { DAY_ONE, wholeOf, wholesIn } from "../whole.ts";

const FINALS = new URL("../../../../../art-runs/yard-beast/final/gloss/", import.meta.url);

/** Every picture a page of the story shows, and his cell on day one, which the last page stands in the middle of his block. */
const panels = (slots: readonly EndingSlot[] | undefined): string[] => (slots ?? []).flatMap((slot) => slot.map((c) => c.panel));
const PAGES = [
  ...new Set([
    ...INTRO.screens!.map((s) => s.picture),
    ...game.content.acts.flatMap((a) => [...panels(a.opening), ...panels(a.closing), ...panels(a.ending)]),
    ...(game.content.map?.scenes ?? []).flatMap((r) => panels(r.panels)),
    ...AFTER_THE_DOORMAN.map((p) => `scene/${p.picture}`),
    ...Object.values(BEFORE_LAST).flatMap(panels),
    ...[ART.lost, ART.endCard, ART.reading, ART.together, DAY_ONE],
  ]),
];

const fileOf = (key: string): string => `whole.${key.replace("/", ".")}.webp`;
/** The paintings as they are with these pages' files there. */
const lying = (pages: readonly string[]) => wholesIn(Object.fromEntries(pages.map((key) => [fileOf(key).replace(/\.webp$/, ""), `/${fileOf(key)}`])));

const DESK: Size = { w: 1705, h: 661 }, PHONE: Size = { w: 488, h: 340 }, ROW: Size = { w: 72, h: 44 };
const drawn = (table: ArtTable, key: string, size: Size = DESK): string => table.standIn(key)(size);

describe("a story's page painted whole", () => {
  it("has a painting of its own for every page the game shows, and no painting that is no page's", () => {
    expect(readdirSync(FINALS).filter((f) => f.startsWith("whole.")).sort()).toEqual(PAGES.map(fileOf).sort());
    expect(PAGES.filter((key) => key !== DAY_ONE && !drawn(art, key).includes(`data-whole="${key}"`))).toEqual([]);
    expect(dayOneCell()).toContain(`data-whole="${DAY_ONE}"`);
  });

  it("keeps in its frame what must stay in it", () => {
    for (const key of PAGES) {
      if (key === DAY_ONE) continue;
      const kept = Object.entries(PAGE_KEPT[key] ?? {});
      expect(kept.length, key).toBeGreaterThan(0);
      for (const size of [DESK, PHONE, ROW]) {
        const [x, y, w, h] = /viewBox="([^"]+)"/.exec(drawn(artWith(lying([key])), key, size))![1]!.split(" ").map(Number) as [number, number, number, number];
        for (const [what, [x0, y0, x1, y1]] of kept) expect(x0 >= x && y0 >= y && x1 <= x + w && y1 <= y + h, `${key} at ${size.w} by ${size.h}: ${what}`).toBe(true);
      }
    }
  });

  // Fetched ahead as every picture is, and held: nothing but the painting itself.
  it("is fetched with its one file", () => {
    for (const key of PAGES) if (key !== DAY_ONE) expect(filesOf(artWith(lying([key])), key), key).toEqual([`/${fileOf(key)}`]);
  });

  // Regression (filmed, 2026-12-24): what the game draws on a page stood on black, a moment before the room it is drawn over.
  it("has the painting's own colour under it until the painting is there", () => {
    const all = lying(PAGES);
    for (const key of PAGES) expect(wholeOf(key, all, PLATE), key).toMatch(/^<rect width="1672" height="941" fill="#[0-9a-f]{6}"\/><image /);
  });

  // Regression (filmed, 2026-12-24): with the painting on its way, SCP-3125 stood on his lens on that flat colour.
  it("shows what the game draws on a painting only where that painting is", () => {
    let lenses = 0;
    for (const key of PAGES) {
      if (key === DAY_ONE) continue;
      const wholes = { [key]: "/painting.webp" }, page = wholeOf(key, wholes, PLATE)!;
      // The mask is filled by the painting alone, which is not in the drawing until its file is here.
      expect(page, key).toMatch(/<mask id="painting-there"[^>]*><use href="#painting"[^>]*\/><\/mask>/);
      expect(holding(page), key).toEqual({ svg: expect.not.stringContaining('id="painting"'), waits: ["/painting.webp"] });
      const lens = drawn(artWith(wholes), key).split('<g data-smudge="smudge-lens"');
      if (lens.length > 1) expect(lens[0]!.endsWith('<g mask="url(#painting-there)">'), key).toBe(true);
      lenses += lens.length - 1;
    }
    expect(lenses).toBeGreaterThan(0);
  });

  it("hangs the lesson's tag on the painted cage wherever its frame has it", () => {
    for (const size of [DESK, PHONE]) {
      const [x, y, w] = /viewBox="([^"]+)"/.exec(drawn(art, ART.together, size))![1]!.split(" ").map(Number) as [number, number, number];
      const at = togetherCell(size), k = size.w / w;
      const [left, top, right] = PAGE_KEPT[ART.together]!["the cage's upper rail"]!;
      expect(Math.abs(at.x / k + x - left), "its left").toBeLessThan(15);
      expect(Math.abs((at.x + at.w) / k + x - right), "its right").toBeLessThan(15);
      expect(Math.abs(at.y / k + y - top), "its top").toBeLessThan(15);
    }
  });
});
