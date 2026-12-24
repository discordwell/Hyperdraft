// A story's page painted whole (client/whole.ts) is shown the day its file lands in the art run's finals, with nobody
// changing a line: with none of them every page is as it was, with one that page alone is the painting, with all of them
// no page has the old painted Beast on it. The painters' order names the files (art-runs/yard-beast/asks).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EndingSlot } from "../../../../packages/core/src/index.ts";
import { holding } from "../../../../packages/shell/src/art/held.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import type { ArtTable, Size } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { PLATE, artWith, dayOneCell, togetherCell } from "../art.tsx";
import type { Box } from "../framing.ts";
import { PAGE_KEPT } from "../framing.ts";
import { INTRO } from "../intro.ts";
import { ART } from "../shape.tsx";
import { DAY_ONE, DRAWN_ON, wholeOf, wholesIn } from "../whole.ts";

const RUN = new URL("../../../../../art-runs/yard-beast/", import.meta.url);

/** Every picture a page of the story shows, and his cell on day one, which the last page stands in the middle of his block. */
const panels = (slots: readonly EndingSlot[] | undefined): string[] => (slots ?? []).flatMap((slot) => slot.map((c) => c.panel));
const PAGES = [
  ...new Set([
    ...INTRO.screens!.map((s) => s.picture),
    ...game.content.acts.flatMap((a) => [...panels(a.opening), ...panels(a.closing), ...panels(a.ending)]),
    ...(game.content.map?.scenes ?? []).flatMap((r) => panels(r.panels)),
    ...[ART.lost, ART.endCard, ART.reading, ART.together, DAY_ONE],
  ]),
];

/** The order's jobs: the file each is saved as, what every frame shows of it, and what the game writes on it. */
type Job = { readonly file: string; readonly keep_in_px: Readonly<Record<string, Box>>; readonly the_game_writes_over_it: string | null };
const JOBS = (JSON.parse(readFileSync(new URL("asks/2026-12-23-the-beast-anew.json", RUN), "utf8")) as { subjects: readonly Job[] }).subjects;
const nameOf = (file: string): string => file.split("/").at(-1)!.replace(/\.webp$/, "");
/** The table as it is with these files there. */
const lying = (files: readonly string[]) => wholesIn(Object.fromEntries(files.map((f) => [nameOf(f), `/${nameOf(f)}.webp`])));
const keyOf = (file: string): string => Object.keys(lying([file]))[0]!;

const DESK: Size = { w: 1705, h: 661 }, PHONE: Size = { w: 488, h: 340 }, ROW: Size = { w: 72, h: 44 };
const drawn = (art: ArtTable, key: string, size: Size = DESK): string => art.standIn(key)(size);
const OLD = /data-who-painted="player"/;
/** The page whose own painting a page is drawn on, itself where it has one. */
const under = (key: string): string => (DRAWN_ON[key] === undefined ? key : under(DRAWN_ON[key]!.page));

const none = artWith({});
/** Every page as it is with none of the files there. */
const BEFORE = new Map(PAGES.map((key) => [key, drawn(none, key)]));

describe("a story's page painted whole", () => {
  it("is named in the order by the file the game reads, and every file of that kind there is a page's", () => {
    const keys = JOBS.map((j) => keyOf(j.file));
    expect(new Set(keys).size).toBe(JOBS.length);
    expect(keys.filter((key) => !PAGES.includes(key))).toEqual([]);
    const there = new URL("final/gloss/", RUN);
    const files = existsSync(there) ? readdirSync(there).filter((f) => f.startsWith("whole.")) : [];
    expect(files.filter((f) => !f.endsWith(".webp") || !PAGES.includes(keyOf(f)))).toEqual([]);
  });

  it("is ordered for every page with the old painted Beast on it that isn't another's painting drawn on", () => {
    const ordered = JOBS.map((j) => keyOf(j.file));
    expect(PAGES.filter((key) => key !== DAY_ONE && OLD.test(BEFORE.get(key)!) && !ordered.includes(under(key)))).toEqual([]);
  });

  it("keeps in its frame what the order says must stay in it", () => {
    for (const job of JOBS) {
      const key = keyOf(job.file);
      if (key === DAY_ONE) continue;
      expect(PAGE_KEPT[key], key).toEqual(job.keep_in_px);
      for (const size of [DESK, PHONE, ROW]) {
        const [x, y, w, h] = /viewBox="([^"]+)"/.exec(drawn(artWith(lying([job.file])), key, size))![1]!.split(" ").map(Number) as [number, number, number, number];
        for (const [what, [x0, y0, x1, y1]] of Object.entries(job.keep_in_px)) expect(x0 >= x && y0 >= y && x1 <= x + w && y1 <= y + h, `${key} at ${size.w} by ${size.h}: ${what}`).toBe(true);
      }
    }
  });

  it("is shown the day its file is there, with the pages drawn on it, and every other page is as it was", () => {
    for (const { file, the_game_writes_over_it: words } of JOBS) {
      const key = keyOf(file), one = artWith(lying([file]));
      if (key === DAY_ONE) continue;
      const page = drawn(one, key);
      expect(page, key).toContain(`<image data-whole="${key}" href="/${nameOf(file)}.webp"`);
      expect(page, key).not.toMatch(OLD);
      // Fetched ahead as every picture is, and held: nothing but the painting itself.
      expect(filesOf(one, key), key).toEqual([`/${nameOf(file)}.webp`]);
      // A paper or a page the painter leaves empty has its words; the lesson's tag is its page's own (lesson-end.tsx).
      if (key !== ART.together) expect(/<path/.test(wholeOf(key, lying([file]), PLATE)!), `${key}: ${words}`).toBe(words !== null);
      for (const other of PAGES) if (other !== key && other !== DAY_ONE) expect(drawn(one, other) === BEFORE.get(other), `${other} beside ${key}`).toBe(under(other) !== key);
    }
  });

  // Regression (filmed, 2026-12-24): an act's boss stood in its cell on black, a moment before the room they are drawn over.
  it("has the painting's own colour under what the game draws on it until the painting is there", () => {
    const all = lying(JOBS.map((j) => j.file));
    for (const key of Object.keys(DRAWN_ON)) expect(wholeOf(key, all, PLATE), key).toMatch(/^<rect width="1672" height="941" fill="#[0-9a-f]{6}"\/><image /);
  });

  // Regression (filmed, 2026-12-24): with the painting on its way, the boss stood in its bars on that flat colour, and
  // SCP-3125 on his lens.
  it("shows what the game draws on a painting only where that painting is", () => {
    let lenses = 0;
    for (const [key, on] of Object.entries(DRAWN_ON)) {
      const wholes = { [under(key)]: "/painting.webp" }, page = wholeOf(key, wholes, PLATE)!, framed = key === DAY_ONE ? "" : drawn(artWith(wholes), key);
      // The mask is filled by the painting alone, which is not in the drawing until its file is here.
      expect(page, key).toMatch(/<mask id="painting-there"[^>]*><use href="#painting"[^>]*\/><\/mask>/);
      expect(holding(page), key).toEqual({ svg: expect.not.stringContaining('id="painting"'), waits: ["/painting.webp"] });
      const strips = on!.drawn();
      if (strips !== "") expect(page.endsWith(`<g mask="url(#painting-there)">${strips}</g>`), key).toBe(true);
      const lens = framed.split('<g data-smudge="smudge-lens"');
      if (lens.length > 1) expect(lens[0]!.endsWith('<g mask="url(#painting-there)">'), key).toBe(true);
      lenses += lens.length - 1;
    }
    expect(lenses).toBeGreaterThan(0);
  });

  it("leaves no old Beast on any page once all of them are there", () => {
    const wholes = lying(JOBS.map((j) => j.file)), all = artWith(wholes);
    expect(PAGES.filter((key) => key !== DAY_ONE && OLD.test(drawn(all, key)))).toEqual([]);
    expect(dayOneCell(wholes)).toContain('href="/whole.panel.day_one.webp"');
  });

  it("makes day one of the painted morning and his first mark until day one is painted itself", () => {
    expect(dayOneCell({})).not.toContain("data-whole");
    const morning = dayOneCell(lying(["whole.scene.a3-end-morning.webp"]))!;
    expect(morning).toContain('href="/whole.scene.a3-end-morning.webp"');
    expect(morning).toContain("M700 150L690 268");
  });

  it("hangs the lesson's tag on the painted cage wherever its frame has it", () => {
    const wholes = lying(["whole.panel.together.webp"]);
    for (const size of [DESK, PHONE]) {
      const [x, y, w] = /viewBox="([^"]+)"/.exec(drawn(artWith(wholes), ART.together, size))![1]!.split(" ").map(Number) as [number, number, number];
      const at = togetherCell(size, wholes), k = size.w / w;
      const [left, top, right] = PAGE_KEPT[ART.together]!["the cage's upper rail"]!;
      expect(Math.abs(at.x / k + x - left), "its left").toBeLessThan(15);
      expect(Math.abs((at.x + at.w) / k + x - right), "its right").toBeLessThan(15);
      expect(Math.abs(at.y / k + y - top), "its top").toBeLessThan(15);
    }
    // In a frame of the painting's own shape the cage stands where the game draws it.
    expect(togetherCell(PLATE, wholes)).toEqual(togetherCell(PLATE, {}));
  });
});
