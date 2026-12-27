// The end of a fight on the glass (docs/yard/shell/ends.md), in a game that has written nothing for it but its words: the
// tests' own small one (test/fixture/ends.ts), built as a build does it. Regression (the players' films of eleven games,
// 2026-12-27; BRIEF 5.228): in five the hand and END TURN stood on for four to six seconds under the last blow, and the word that
// the run was won came after a story. When each of it comes: test/fight-ends.test.ts. Why this is kept: test/KEEP.md.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Plugin } from "vite";
import { build } from "vite";
import { nearItsEnd as save } from "../../test/fixture/engine.ts";

const SHELL = join(import.meta.dirname, "../..");
const AT = "https://ends.test/";
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tiny</title></head><body data-page-kind="title"><div id="root"></div><script type="module" src="./game.js"></script></body></html>`;

let game = "";
test.beforeAll(async () => {
  test.setTimeout(120_000);
  const named: Plugin = { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? join(SHELL, "test/fixture/ends.ts") : null) };
  const define = { "process.env.NODE_ENV": `"production"`, "import.meta.env.VITE_YARD_GAME": `"tiny"`, "import.meta.env.VITE_YARD_RUNLOG": `"off"` };
  const made = await build({ root: SHELL, configFile: false, logLevel: "error", plugins: [named], define, build: { write: false, rolldownOptions: { input: join(SHELL, "src/main.tsx"), output: { codeSplitting: false } } } } as never);
  game = ([made].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[])[0]!.output.find((o) => o.type === "chunk")!.code!;
});

/** What can lie on the page of a fight, by the names every game gives it. */
const PARTS = { hand: '[data-zone="hand"]', "end turn": '[data-control="end-turn"]', "what the foe means to do": "[data-intent-of]", "the foe's plate": '[data-plate-owner]:not([data-plate-owner="hero"])', "the hero's plate": '[data-plate-owner="hero"]', words: '[data-region="decided"] p' };
/** Which of them are to be seen: in the window, and not clear. */
const seen = (page: Page): Promise<string[]> =>
  page.evaluate((parts) => {
    const shows = (e: Element): boolean => {
      const r = e.getBoundingClientRect();
      return e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
    };
    return Object.entries(parts).filter(([, at]) => [...document.querySelectorAll(at)].some(shows)).map(([name]) => name);
  }, PARTS);

for (const [how, press, words, left] of [
  ["won", "play:1", "All gone home.", ["the hero's plate", "words"]],
  ["lost", "end", "You lost.", ["the foe's plate", "the hero's plate", "words"]],
] as const)
  test(`a run that is ${how} says so on the fight's page, large, with nothing left on the table, before the next page opens`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route(`${AT}**`, (r) => (r.request().url().endsWith("game.js") ? r.fulfill({ contentType: "text/javascript", body: game }) : r.fulfill({ contentType: "text/html", body: PAGE })));
    await page.goto(`${AT}?hooks=1`);
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate((s) => (window as unknown as { __yard: { loadSave(save: unknown): unknown } }).__yard.loadSave(s), save[how]);
    await expect.poll(() => seen(page)).toEqual(["hand", "end turn", "what the foe means to do", "the foe's plate", "the hero's plate"]);
    await page.locator(`[data-action-key="${press}"]`).click();
    const says = page.locator(PARTS.words);
    await expect(says).toHaveText(words);
    expect(await seen(page)).toEqual(left);
    expect(await says.evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * (e.getBoundingClientRect().width / (e as HTMLElement).offsetWidth))).toBeGreaterThan(50);
    await expect(page.locator('[data-region="ending"]')).toBeVisible();
    expect(errors).toEqual([]);
  });
