// The new hook's words in a real browser (story v3, BUILD.md S2; the owner, 2026-12-08, BRIEF 5.14 and 5.17: the old
// hook was on the title, the first line of every run, the office and the ending). Each screen is photographed for a
// look: the title, the new run's epigraph, the office in Acts 1, 2 and 3 with Ida's paper opened large to its witness
// line, the run's first fight with its name over it (no case card, no call: BUILD-WORDS W3), Room 9's Where It Says
// Witness after a loss in Act 2, and the lost Over screen. Each fails on any console error.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { observe } from "@yard/core";
import { noir } from "@yard/content-noir";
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

// The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark").
test("the title says Harrow, 1931, and the new run has no heading and no quotation", async ({ page }) => {
  const errors = await open(page);
  await expect(page).toHaveTitle(/^Harrow, 1931/);
  const title = await page.locator("body").innerText();
  expect(title).toContain("HYPERDRAFT YARD");
  expect(title).toMatch(/Harrow, 1931/i);
  expect(title).not.toMatch(/Her Mark/i);
  expect(title).not.toMatch(/four[\s_.-]*dollars?/i);
  await shot(page, "her-mark-title");
  await page.locator("[data-control=credits]").click();
  await expect(page.getByText("HYPERDRAFT YARD: Harrow, 1931.", { exact: false })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("[data-control=new-run]").click();
  // The words build (BUILD-WORDS W10, 2026-12-09): REGULAR and HARD under what the run starts with, nothing over them.
  await expect(page.locator("[data-control=regular]")).toBeVisible();
  await expect(page.locator('[data-region="new-run"] h1')).toHaveCount(0);
  await expect(page.getByText("smelled", { exact: false })).toHaveCount(0);
  await shot(page, "her-mark-new-run");
  expect(errors).toEqual([]);
});

// K9 (story v3 7.1): every run opens on the freeze, then black, Esc included; the panels play once a profile. The words
// build (W3): black has no words, the act card its number alone, and the fight follows with the case's name over it.
test("a run opens frozen, then on black every run with no words, then Act 1's card, then the fight with its name", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.clock.freeze());
  for (const run of [1, 2]) {
    await page.locator("[data-control=new-run]").click();
    await page.locator("[data-control=regular]").click();
    const opening = page.locator("[data-region=prologue]");
    await expect(opening).toHaveAttribute("data-phase", "freeze");
    await page.keyboard.press("Escape");
    await expect(opening).toHaveAttribute("data-phase", "black");
    await expect(opening).toHaveText("");
    if (run === 1) {
      // A new profile's first run: the panels, clicked through to the last, which marks the intro seen.
      for (const n of [0, 1, 2, 3]) {
        await opening.click();
        await expect(opening).toHaveAttribute("data-panel", String(n));
      }
      // Then Act 1's card (story v3 7.1; Her Mark stage 1's look, defect 4: none played).
      await opening.click();
      await expect(opening).toHaveAttribute("data-phase", "act");
      await expect(page.locator("[data-region=act-card] h1")).toHaveText("ACT ONE");
      await shot(page, "her-mark-act-card");
      await opening.click();
    } else {
      // The intro seen: black goes on to Act 1's card, no panel, every run (the words build's lookers, 2026-12-09: a
      // second run had no act card), then the fight.
      await opening.click();
      await expect(opening).toHaveAttribute("data-phase", "act");
      await opening.click();
    }
    await expect(opening).toHaveCount(0);
    await expect(page.locator("[data-region=case-name]")).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
    // Back to the title for the next run (the slot keeps the profile).
    if (run === 1) {
      await page.reload();
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.clock.freeze());
    }
  }
  expect(errors).toEqual([]);
});

for (const act of [1, 2, 3] as const)
  test(`the office in Act ${act}: ${act === 3 ? "a bare blotter" : "Ida's paper on the blotter, opening to its witness line"}`, async ({ page }) => {
    const errors = await open(page);
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, [frameObs(["screen:office"], (o: Observation) => o.run.act === act).id]);
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // No page of words and no caption (BUILD-WORDS W4): the arrivals are part of the room.
    await expect(page.locator("[data-region=passage]")).toHaveCount(0);
    await expect(page.locator("[data-region=caption]")).toHaveCount(0);
    const spot = page.locator("[data-thing=blotter]");
    if (act === 3) {
      await expect(spot).toHaveCount(0);
      await expect(page.locator("[data-prop=blotter]")).toHaveCount(0);
    } else {
      await expect(page.locator("[data-prop=blotter]")).toHaveCount(1);
      await expect(spot).toHaveAttribute("aria-label", "Ida's paper");
      // Regression (Her Mark stage 1's look, defect 10): the hot spot kept the bills' smaller box, so the bottom of the
      // handkerchief showed no tooltip. Hover just inside the painting's bottom edge.
      const prop = (await page.locator("[data-prop=blotter]").boundingBox())!;
      await page.mouse.move(prop.x + prop.width / 2, prop.y + prop.height - 3);
      const tip = page.locator("[role=tooltip]");
      await expect(tip).toBeVisible();
      await expect(tip).toContainText("Ida's paper");
      // It opens large to its witness line, the 1921 note's foot as intro panel 4 painted it, no caption and no line.
      await expect(tip.locator("[data-paper-foot] [data-set-words='panel/intro/stove']")).toHaveCount(1);
      await expect(tip).toContainText("Witness: A. Sloane");
    }
    await shot(page, `her-mark-office-act${act}`);
    expect(errors).toEqual([]);
  });

// The owner's report (2026-12-09, BRIEF 5.21): "Read me this carbon. Bring my Dot home." stood on the run's first card.
// BUILD-WORDS W3: no case card and no call; the cold open's name over its first frame, the fight live under it.
test("the run's first fight opens with its name over it, and no card, no call and no carbon", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular", coldOpen: "night_court" } }));
  await hooks(page, (y) => y.place(["screen:card"]));
  await expect(page.locator("[data-region=case-name]")).toHaveText("Night Court");
  await expect(page.locator("[data-region=intro]")).toHaveCount(0);
  await expect(page.locator("[data-call]")).toHaveCount(0);
  expect(await page.locator("body").innerText()).not.toMatch(/carbon|Bring my Dot home/);
  await shot(page, "her-mark-cold-open-name");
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

test("the won run's doorstep: Ida asks what her paper says, and Dot answers, each beside her face", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  const won = frame(["screen:won"]);
  await loadFrame(page, [won.id]);
  // The ending's pictures (story v3 7.4): the Ledger, the court, the doorstep, the last image, played through the
  // cutscene player (story v2 K7).
  const o = observe(noir, won.save);
  const at = (o.screen.view === "over" ? o.screen.ending : []).findIndex((p) => p.panel === "panel.doorstep_home");
  expect(at).toBeGreaterThan(0);
  await page.evaluate((n) => (window as unknown as { __yard: { ending(n: number): void } }).__yard.ending(n), at);
  const panel = page.locator('[data-cutscene="ending"][data-panel-id="panel.doorstep_home"]');
  await expect(panel).toBeVisible();
  const lines = panel.locator(".cutscene-said");
  await expect(lines).toHaveCount(2);
  await expect(lines.nth(0)).toHaveAttribute("data-speech", "Ida Pruitt");
  await expect(lines.nth(0)).toContainText("What's it say?");
  await expect(lines.nth(0).locator('[data-asset="bust/ida"]')).toBeVisible();
  await expect(lines.nth(1)).toHaveAttribute("data-speech", "Dot Pruitt");
  await expect(lines.nth(1)).toContainText("Nothing now, Ma.");
  await expect(lines.nth(1).locator('[data-asset="bust/dot"]')).toBeVisible();
  // Nobody is announced: no name in capitals under a line (VOICE.md rule 1).
  await expect(panel).not.toContainText("IDA PRUITT");
  await shot(page, "her-mark-doorstep");
  expect(errors).toEqual([]);
});

// BUILD-WORDS W3's frames: a case no lead card named shows its name over its fight's first frame: each act's cold open
// and each boss's first frame in the record.
test("each boss's and each later act's cold open's first frame carries its name, and no card", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.clock.freeze());
  const firsts = [1, 2, 3].flatMap((act) =>
    [["tier:boss", `act:${act}`], ["day:1", `act:${act}`]].flatMap((tags) => {
      try {
        return [frameObs([...tags, "turn-start", "beat:1"], () => true)];
      } catch {
        return [];
      }
    }),
  );
  expect(firsts.length).toBeGreaterThanOrEqual(4);
  for (const f of firsts) {
    await loadFrame(page, [f.id]);
    await hooks(page, (y) => y.place(["screen:card"]));
    const o = await hooks(page, (y) => y.observation());
    const name = o.screen.view === "encounter" ? o.screen.case.name : "";
    await expect(page.locator("[data-region=case-name]"), f.id).toHaveText(name);
    await expect(page.locator("[data-region=intro]")).toHaveCount(0);
    await hooks(page, (y) => y.settled());
    await shot(page, `case-name-${f.id.replace(/[^\w]+/g, "-")}`);
  }
  expect(errors).toEqual([]);
});
