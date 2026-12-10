// The new hook's words in a real browser (story v3, BUILD.md S2; the owner, 2026-12-08, BRIEF 5.14 and 5.17: the old
// hook was on the title, the first line of every run, the office and the ending). Each screen is photographed for a
// look: the title, the new run's epigraph, the office in Acts 1, 2 and 3 with Ida's carbon's tooltip open, the cold
// open's card with Act 1's call, Room 9's Where It Says Witness after a loss in Act 2, and the lost Over screen. Each
// fails on any console error.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";
import { frame, frameObs, loadFrame, loadState } from "./frames.ts";

async function open(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  return errors;
}

test("the title says Her Mark, and the new run has no heading and no quotation", async ({ page }) => {
  const errors = await open(page);
  await expect(page).toHaveTitle(/^Her Mark/);
  const title = await page.locator("body").innerText();
  expect(title).toContain("HYPERDRAFT YARD");
  expect(title).toMatch(/Her Mark/i);
  expect(title).toContain("Harrow, 1931");
  expect(title).not.toMatch(/four[\s_.-]*dollars?/i);
  await shot(page, "her-mark-title");
  await page.locator("[data-control=credits]").click();
  await expect(page.getByText("HYPERDRAFT YARD: Her Mark.", { exact: false })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("[data-control=new-run]").click();
  // The words build (BUILD-WORDS W10, 2026-12-09): REGULAR and HARD under what the run starts with, nothing over them.
  await expect(page.locator("[data-control=regular]")).toBeVisible();
  await expect(page.locator('[data-region="new-run"] h1')).toHaveCount(0);
  await expect(page.getByText("smelled", { exact: false })).toHaveCount(0);
  await shot(page, "her-mark-new-run");
  expect(errors).toEqual([]);
});

// K9 (story v3 7.1): every run opens on the freeze, then the black line, Esc included; the panels play once a profile.
test("a run opens frozen, then on black every run, and Esc on the freeze meets the black line", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.clock.freeze());
  for (const run of [1, 2]) {
    await page.locator("[data-control=new-run]").click();
    await page.locator("[data-control=regular]").click();
    const opening = page.locator("[data-region=prologue]");
    await expect(opening).toHaveAttribute("data-phase", "freeze");
    await page.keyboard.press("Escape");
    await expect(opening).toHaveAttribute("data-phase", "black");
    await expect(page.locator(".black-line")).toHaveText("Start with what I signed.");
    if (run === 1) {
      // A new profile's first run: the panels, clicked through to the last, which marks the intro seen.
      for (const n of [0, 1, 2, 3]) {
        await opening.click();
        await expect(opening).toHaveAttribute("data-panel", String(n));
      }
      // Then Act 1's card (story v3 7.1; Her Mark stage 1's look, defect 4: none played).
      await opening.click();
      await expect(opening).toHaveAttribute("data-phase", "act");
      await expect(page.locator("[data-region=act-card]")).toContainText("ACT ONE");
      await expect(page.locator("[data-region=act-card] h1")).toHaveText("ON ACCOUNT");
      await shot(page, "her-mark-act-card");
      await opening.click();
    } else await opening.click(); // the intro seen: black goes on to the card, no panel
    await expect(opening).toHaveCount(0);
    await expect(page.locator("[data-region=intro]")).toBeVisible();
    // Back to the title for the next run (the slot keeps the profile).
    if (run === 1) {
      await page.reload();
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.clock.freeze());
    }
  }
  expect(errors).toEqual([]);
});

const BLOTTER: Readonly<Record<number, string>> = { 1: "I read it to her. Not the last line.", 2: "“Keep it, Mr. Sloane. I won't have it in the house.”" };

for (const act of [1, 2, 3] as const)
  test(`the office in Act ${act}: ${act === 3 ? "a bare blotter" : "Ida's carbon on the blotter, its tooltip"}`, async ({ page }) => {
    const errors = await open(page);
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, [frameObs(["screen:office"], (o: Observation) => o.run.act === act).id]);
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // The day's passages first: Esc folds them into the notebook.
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=passage]")).toHaveCount(0);
    const spot = page.locator("[data-thing=blotter]");
    if (act === 3) {
      await expect(spot).toHaveCount(0);
      await expect(page.locator("[data-prop=blotter]")).toHaveCount(0);
    } else {
      await expect(page.locator("[data-prop=blotter]")).toHaveCount(1);
      await expect(spot).toHaveAttribute("aria-label", "Ida's carbon");
      // Regression (Her Mark stage 1's look, defect 10): the hot spot kept the bills' smaller box, so the bottom of the
      // handkerchief showed no tooltip. Hover just inside the painting's bottom edge.
      const prop = (await page.locator("[data-prop=blotter]").boundingBox())!;
      await page.mouse.move(prop.x + prop.width / 2, prop.y + prop.height - 3);
      const tip = page.locator("[role=tooltip]");
      await expect(tip).toBeVisible();
      await expect(tip).toContainText("Ida's carbon");
      await expect(tip).toContainText(BLOTTER[act]!);
    }
    await shot(page, `her-mark-office-act${act}`);
    expect(errors).toEqual([]);
  });

test("the cold open's card carries Act 1's call, on Ida's channel", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular", coldOpen: "night_court" } }));
  await hooks(page, (y) => y.place(["screen:card"]));
  const call = page.locator("[data-region=intro] [data-call]");
  await expect(call).toBeVisible();
  await expect(call).toHaveText(/^Ida Pruitt on the landing, smelling of lye: .They say you stood up to your captain\. Read me this carbon\. Bring my Dot home\..$/);
  await shot(page, "her-mark-cold-open-card");
  expect(errors).toEqual([]);
});

test("a loss in Act 2 plays Where It Says Witness, then the summary offers AGAIN, FROM THE TOP", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  // An Act 2 fight on Hard, played on as a run the player continues, so its loss reaches the profile.
  // Made from the record's first Act 2 fight on Hard at 35 HP or less (the record of 2026-12-09 kept none so low).
  const f = frameObs(["act:2"], (o: Observation) => o.screen.view === "encounter" && o.run.difficulty === "hard");
  const save = structuredClone(f.save);
  save.run.hp = Math.min(save.run.hp, 35);
  await loadState(page, save, { save: true });
  expect(await hooks(page, (y) => y.driveTo("over", 4000))).toBe(true);
  const over = await hooks(page, (y) => y.observation());
  test.skip(over.screen.view !== "over" || over.screen.result !== "lost" || over.run.act !== 2, "the simple policy did not lose this run in Act 2");
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
  // The words build (BUILD-WORDS W10): no heading; the statement and the pen on the table, Strand's face beside his line.
  await expect(page.locator("[data-region=room9] h2")).toHaveCount(0);
  await expect(page.locator('[data-room9-line="strands-pen"]')).toContainText("Sign it where it says witness.");
  await shot(page, "her-mark-room9-witness");
  await page.locator("[data-control=room9-next]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  await expect(page.locator("[data-control=again]")).toHaveText("AGAIN, FROM THE TOP");
  await shot(page, "her-mark-over-lost");
  // Story v3 7.5: the next run opens on the new-run screen (Her Mark stage 1's look, finding 11: AGAIN went to the freeze).
  await page.locator("[data-control=again]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "newRun");
  await expect(page.locator("[data-control=regular]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the won run's doorstep: Ida asks what her carbon says, and Dot answers", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frame(["screen:won"]).id]);
  // The ending's pictures: the Ledger, the doorstep, the last image (story v3 7.4 as built; R1 adds the rest).
  await page.evaluate(() => (window as unknown as { __yard: { ending(n: number): void } }).__yard.ending(1));
  const panel = page.locator('[data-ending-panel="panel.doorstep_home"]');
  await expect(panel).toBeVisible();
  const lines = panel.locator("[data-ending-lines] blockquote");
  await expect(lines).toHaveCount(2);
  await expect(lines.nth(0)).toContainText("What's it say?");
  await expect(lines.nth(0)).toContainText("IDA PRUITT");
  await expect(lines.nth(1)).toContainText("Nothing now, Ma.");
  await expect(lines.nth(1)).toContainText("DOT PRUITT");
  await shot(page, "her-mark-doorstep");
  expect(errors).toEqual([]);
});
