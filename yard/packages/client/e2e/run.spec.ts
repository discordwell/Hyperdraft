// A whole run through the built site (task item 6, SPEC §14, §15): the greedy
// bot chooses every action and the test makes it by clicking the real
// controls. After each press the page's observation must equal the mirror's,
// the drawing must end where the state is (foldOk), and nothing may log an
// error or get stuck. One screenshot per screen kind goes to shots/.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import type { Hooks } from "./helpers.ts";
import { hooks, screenKind, shot, watchErrors } from "./helpers.ts";
import { Mirror } from "./mirror.ts";

const RUN_SEED = 7;
const COLD_OPEN = "somebodys_been_in_her_room";

test("a whole greedy run, clicked through the real controls", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  const seen = new Set<string>();
  const capture = async (kind?: string) => {
    const k = kind ?? (await screenKind(page));
    if (seen.has(k)) return;
    seen.add(k);
    await shot(page, k);
  };

  // The title on a new profile puts the guided cellar first (S20).
  await expect(page.locator("body")).toHaveAttribute("data-screen", "title");
  await expect(page.getByText("HYPERDRAFT YARD")).toBeVisible();
  await capture("title");
  await page.locator("[data-control=new-run]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "newRun");
  await capture("newRun");
  // A real NEW RUN, REGULAR: the intro card plays over the stage; freeze the clock to photograph it.
  await hooks(page, (y) => y.clock.freeze());
  await page.locator("[data-control=regular]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "intro");
  await capture("intro");
  await hooks(page, (y) => y.clock.release());
  await waitIdle(page);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");

  // The mirrored run: a seeded run, saved like a real one.
  await hooks(page, (y) => y.setSpeed("fast"));
  await page.evaluate(([seed, coldOpen]) => (window as unknown as { __yard: Hooks }).__yard.load({ newRun: { seed, difficulty: "regular", coldOpen } }, { save: true }), [RUN_SEED, COLD_OPEN] as const);
  const mirror = new Mirror(RUN_SEED, "regular", COLD_OPEN);
  expect(await hooks(page, (y) => y.observation())).toEqual(mirror.obs());
  await capture("encounter");

  let steps = 0;
  for (; steps < 3000; steps++) {
    const kind = await screenKind(page);
    if (kind === "room9" || kind === "over") break;
    await capture(kind);
    if (steps === 40) await hooks(page, (y) => y.setSpeed("instant"));
    const { key, action } = mirror.next();
    await perform(page, key, action);
    mirror.apply(action);
    await waitIdle(page);
    const obs = await hooks(page, (y) => y.observation());
    expect(obs, `after ${key} (step ${steps})`).toEqual(mirror.obs());
    expect(await hooks(page, (y) => y.foldOk()), `fold after ${key}`).toBe(true);
    expect(errors, `console after ${key}`).toEqual([]);
  }
  expect(steps).toBeLessThan(3000);
  expect(mirror.obs().screen.view).toBe("over");

  const kind = await screenKind(page);
  if (kind === "room9") {
    await capture("room9");
    await page.locator("[data-control=room9-next]").click();
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  await capture("over");
  for (const k of ["title", "newRun", "intro", "encounter", "board", "reward", "over"]) expect(seen, `screen ${k} was shown`).toContain(k);

  // A reload on the summary returns to the same moment.
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  expect(await hooks(page, (y) => y.observation())).toEqual(before);

  expect(errors).toEqual([]);
  expect(await hooks(page, (y) => y.errors())).toEqual([]);
});
