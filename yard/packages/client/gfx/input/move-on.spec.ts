// The controls that move the game on, at every window size a desktop browser is likely to have (the owner,
// 2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped."). The owner's window is not known, so
// each screen with such a control is opened once and swept: widths 1024 to 1920, heights 600 to 1200, at 100%, 110%
// and 125% browser zoom (a zoomed window is a smaller one in CSS pixels). At each size every enabled `data-move-on`
// control must stand whole inside the window with nothing over it (checks.ts `moveOn`, which every frame of the
// graphics loop runs too), and the screen must show at least one. Before the fix a window shorter than 700 showed only
// the landscape ask, 1920 by 720 clipped the bottom of every screen, and a boss's three relics overran the row at 1280.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { openDayOff, waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { frame, frameObs, loadFrame } from "./frames.ts";

const WIDTHS = [1024, 1280, 1440, 1680, 1920];
const HEIGHTS = [600, 700, 768, 900, 1080, 1200];
const ZOOMS = [1, 1.1, 1.25];
export const SWEEP: readonly { readonly width: number; readonly height: number }[] = [
  ...new Map(WIDTHS.flatMap((w) => HEIGHTS.flatMap((h) => ZOOMS.map((z) => ({ width: Math.floor(w / z), height: Math.floor(h / z) })))).map((s) => [`${s.width}x${s.height}`, s])).values(),
];

type Report = { results: { check: string; problems: string[] }[] };

/** Every size of the sweep: the problems the move-on check finds, and a size that shows no move-on control. */
async function sweep(page: Page): Promise<string[]> {
  const out: string[] = [];
  for (const size of SWEEP) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const r = await page.evaluate(async () => {
      const y = (window as unknown as { __yard: { check(): Promise<Report> } }).__yard;
      const report = await y.check();
      return { n: document.querySelectorAll("[data-move-on]:not([disabled])").length, problems: report.results.filter((x) => x.check === "move-on").flatMap((x) => x.problems) };
    });
    if (r.n === 0) out.push(`${size.width}x${size.height}: no control to move on`);
    for (const p of r.problems) out.push(`${size.width}x${size.height}: ${p}`);
  }
  return out;
}

async function opened(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1&frozen=1");
  await hooks(page, (y) => y.ready());
  return errors;
}

const SCREENS: readonly { readonly name: string; readonly open: (page: Page) => Promise<void> }[] = [
  { name: "a fight: END TURN", open: async (page) => void (await loadFrame(page, ["turn-start"])) },
  { name: "a scry: DONE", open: async (page) => void (await loadFrame(page, ["choice:scryPlace"])) },
  { name: "cards to Exhaust: DONE", open: async (page) => void (await loadFrame(page, ["choice:exhaustFromHand"])) },
  { name: "a card reward: the cards and SKIP", open: async (page) => void (await loadFrame(page, ["screen:reward"])) },
  {
    name: "a boss's three relics",
    open: async (page) => void (await loadFrame(page, [frameObs(["screen:relic"], (o: Observation) => o.screen.view === "reward" && o.screen.choice.choice !== "card" && o.screen.choice.options.length === 3).id])),
  },
  { name: "the Fence: LEAVE", open: async (page) => void (await loadFrame(page, ["screen:shop"])) },
  { name: "Study: DONE", open: async (page) => void (await loadFrame(page, ["screen:study"])) },
  { name: "the office: the door and the passage", open: async (page) => void (await loadFrame(page, ["screen:office", "act:1"])) },
  ...(["map", "district", "file"] as const).map((place) => ({
    name: `the ${place}: its way on and back`,
    open: async (page: Page) => {
      const f = frame([`screen:${place}`]);
      await loadFrame(page, [f.id]);
      await page.evaluate((tags) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(tags), f.tags);
    },
  })),
  {
    name: "a day off looked at: BACK and REST",
    open: async (page) => {
      await loadFrame(page, [frameObs(["screen:office"], (o: Observation) => o.run.hp < o.run.maxHp && o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest")).id]);
      await waitIdle(page);
      await page.keyboard.press("Escape");
      await openDayOff(page, "rest");
    },
  },
  { name: "a run won: NEW RUN and TITLE", open: async (page) => void (await loadFrame(page, ["screen:won"])) },
  { name: "a run lost: AGAIN and TITLE", open: async (page) => void (await loadFrame(page, ["screen:lost"])) },
];

for (const s of SCREENS)
  test(`${s.name}: whole and uncovered at every size from 1024 to 1920 wide, 600 to 1200 high, at 100, 110 and 125%`, async ({ page }) => {
    const errors = await opened(page);
    await s.open(page);
    await page.evaluate(() => (window as unknown as { __yard: { settled(): Promise<void> } }).__yard.settled());
    expect(await sweep(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
