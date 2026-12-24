// A line said by one with a long name, in the room a phone's scene gives its lines beside the picture: the name goes onto
// more lines and what is said keeps the most of the room, in both browsers.
// Regression (2026-12-23, a lead's look at 667 by 331): the name never wrapped, so what was said stood in a column a few
// words wide beside it and was cut at its foot (ui/Caption.tsx `useNamesGive`).

import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page says no line");

/** The room of a scene's lines on the smallest phone, in px. */
const ROOM = 320;

test("a long name beside a line said leaves the line the most of its room, and a short one stays on one line", async ({ page }) => {
  await opened(page);
  /** The first fight in which somebody says a line, drawn anew under `css`: that line's box, its speaker's name and its words. */
  const said = async (css: string) => {
    const style = await page.addStyleTag({ content: `[data-region="captions"] { width: ${ROOM}px !important; } ${css}` });
    const read = await page.evaluate(async () => {
      const yard = (window as unknown as Win).__yard;
      for (const f of yard.frames().filter((x) => x.save !== null && x.tags.includes("page:fight")).slice(0, 4)) {
        await yard.loadSave(f.save);
        await yard.settled();
        const line = [...document.querySelectorAll<HTMLElement>("[data-caption]")].find((p) => p.children.length === 2);
        if (line === undefined) continue;
        const [name, words] = [...line.children] as [HTMLElement, HTMLElement];
        const lineHeight = Number.parseFloat(getComputedStyle(name).fontSize) * 1.6;
        return { line: line.clientWidth, name: name.offsetWidth, nameLines: name.offsetHeight / lineHeight, nameCut: name.scrollWidth - name.offsetWidth, words: words.offsetWidth };
      }
      return null;
    });
    await style.evaluate((el) => (el as Element).remove());
    return read;
  };

  const long = await said('[data-caption] > :first-child:not(:last-child)::after { content: " of the Long and Quiet Night Shift"; }');
  test.skip(long === null, "nobody says a line in the game's first fights");
  expect(long!.name, "the long name's width").toBeLessThanOrEqual(long!.line * 0.4 + 1);
  expect(long!.nameCut, "of the long name, out of its box").toBeLessThanOrEqual(1);
  expect(long!.words, "the room of what is said").toBeGreaterThan(long!.line * 0.45);

  const short = await said('[data-caption] > :first-child:not(:last-child) { font-size: 12px !important; }');
  expect(short!.nameLines, "lines of a short name").toBeLessThan(1.5);
});
