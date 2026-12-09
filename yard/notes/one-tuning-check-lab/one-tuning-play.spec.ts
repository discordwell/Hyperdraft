// The one-tuning check (2026-12-08): Act 1 on Hard played through the built site by mouse, every action pressed on
// the real controls (drive.ts), with a Grit build as the owner played it (one-tuning-player.ts: the expert fights; it
// takes a Grit card whenever one is offered, studies on its days off, and follows elite leads from day 6 at 60% HP or
// more). After every action the page's observation must
// equal a Node copy's. Frames go to shots/one-tuning-*.png; a log of what was read goes to shots/one-tuning-log.json.
//
//   YARD_E2E_PORT=4399 pnpm --filter @yard/client exec playwright test -c playwright.config.ts one-tuning-play.spec.ts
//   ONE_TUNING_SEED=<n> picks the run's seed (default 11; the check played seed 2).
// Kept here as the check's record; it runs from packages/client/e2e/ (copy it and one-tuning-player.ts there, with a
// built client in packages/client/dist).

import { writeFileSync, mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Action, GameState, Observation } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { openDayOff, perform, performLook, waitIdle } from "./drive.ts";
import { hooks, watchErrors } from "./helpers.ts";
import { GritPlayer, STARTERS, cardOf } from "./one-tuning-player.ts";

const SEED = Number(process.env["ONE_TUNING_SEED"] ?? 11);
const COLD = "somebodys_been_in_her_room";
const SHOTS = new URL("../shots/", import.meta.url).pathname;

const log: Record<string, unknown>[] = [];
const shot = async (page: Page, name: string) => {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}one-tuning-${name}.png` });
  log.push({ shot: name });
};

/** Every word on the page a player can read or hover: the text, the title and aria labels, the tooltips' lines. */
async function readable(page: Page): Promise<string> {
  return page.evaluate(() => {
    const parts = [document.title, document.body.innerText];
    for (const el of Array.from(document.querySelectorAll("[title],[aria-label],[data-tip],[data-tip-title],[data-tip-line]"))) {
      for (const a of ["title", "aria-label", "data-tip", "data-tip-title", "data-tip-line"]) {
        const v = el.getAttribute(a);
        if (v) parts.push(v);
      }
    }
    return parts.join("\n");
  });
}
const SECOND_TUNING = /\bextra[ -]loose\b|\bloose\b(?! lips| thread| floorboard)|\bvariant\b|\btuning\b/i;


/** A scry's answer by mouse (ScryPanel.tsx): each card left out tapped and then the tray, then each kept card tapped and
 * set before the card where it belongs, so DONE carries the answer's key. */
async function arrangeScry(page: Page, target: readonly string[]): Promise<void> {
  await waitIdle(page, 60_000);
  const kept = async () => (await page.locator("[data-scry-card]").evaluateAll((els) => els.map((e) => [e.getAttribute("data-scry-card")!, Number(e.getAttribute("data-scry-pos"))] as const))).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  for (const uid of await kept()) {
    if (target.includes(uid)) continue;
    await page.locator(`[data-scry-card="${uid}"] > div`).first().click();
    await page.locator("[data-scry-tray]").click({ position: { x: 6, y: 6 } });
  }
  for (let i = 0; i < target.length; i++) {
    const order = await kept();
    if (order[i] === target[i]) continue;
    await page.locator(`[data-scry-card="${target[i]}"] > div`).first().click();
    const box = (await page.locator(`[data-scry-card="${order[i]}"] > div`).first().boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2);
  }
  expect(await kept(), "the scry row as the answer asks").toEqual([...target]);
}

test("Act 1 on Hard by mouse with a Grit build, on the one tuning", async ({ page }) => {
  test.setTimeout(90 * 60_000);
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.mouse.click(5, 5);
  await shot(page, "title");
  log.push({ title: await page.title() });
  // NEW RUN: Regular and Hard, nothing else to choose.
  await page.locator("[data-control=new-run]").click();
  await expect(page.locator("[data-control=regular]")).toBeVisible();
  await expect(page.locator("[data-control=hard]")).toBeVisible();
  const newRunText = await readable(page);
  log.push({ newRun: { radios: await page.locator("[role=radio]").count(), variants: await page.locator("[data-region=variants]").count(), buttons: await page.locator("[data-region=new-run] button").allInnerTexts(), secondTuning: SECOND_TUNING.exec(newRunText)?.[0] ?? null } });
  await page.mouse.move(900, 450);
  await page.waitForTimeout(300);
  await shot(page, "new-run");
  await page.locator("[data-control=hard]").hover();
  await page.waitForTimeout(800);
  await shot(page, "new-run-hard-tip");
  log.push({ hardTip: (await readable(page)).match(/Harder cases[^\n]*/)?.[0] ?? null });
  await page.locator("[data-control=hard]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", /intro|encounter/);
  await hooks(page, (y) => y.setSpeed("fast"));
  await waitIdle(page, 60_000);
  log.push({ startedFromHard: (await hooks(page, (y) => y.observation())).run.difficulty });
  // The run the Node copy mirrors: the same press, then the seeded run loaded and saved like a real one (act1.spec.ts).
  await page.evaluate(([s, c]) => (window as unknown as { __yard: { load(x: unknown, o: unknown): Promise<void> } }).__yard.load({ newRun: { seed: s, difficulty: "hard", coldOpen: c } }, { save: true }), [SEED, COLD] as const);
  let state = newRun(noir, { seed: seed(SEED), difficulty: "hard", coldOpen: COLD as GameState["run"]["coldOpen"] });
  const player = new GritPlayer();
  const seen = new Set<string>();
  const found: string[] = [];
  let lastAct = 1;
  let pendingUp: number | null = null;
  for (let n = 0; n < 4000; n++) {
    await waitIdle(page, 60_000);
    const obs = observe(noir, state);
    expect(await hooks(page, (y) => y.observation()), `observation at step ${n}`).toEqual(obs);
    const text = await readable(page);
    const second = SECOND_TUNING.exec(text);
    if (second !== null) found.push(`step ${n} (${obs.screen.view}): "${second[0]}" in ${text.slice(Math.max(0, second.index - 60), second.index + 60).replace(/\n/g, " | ")}`);
    const view = obs.screen.view;
    const tierNow = state.screen.screen === "encounter" ? state.screen.enc.tier : "";
    const tag = `${view}${tierNow ? `-${tierNow}` : ""}`;
    if (!seen.has(tag)) {
      seen.add(tag);
      await shot(page, `${String(n).padStart(4, "0")}-${tag}`);
    }
    if (obs.screen.view === "reward") {
      const c = obs.screen.choice;
      log.push({ n, reward: c.choice === "card" ? { choice: c.choice, take: c.take, options: c.options.map((o) => `${o.name}${o.upgraded ? "+" : ""} (${o.rarity})`) } : { choice: c.choice, options: c.options.map((o) => o.name) }, gold: obs.run.gold });
      const choice = c.choice;
      if (choice === "card" && c.options.length >= 5 && !seen.has("elite-five")) {
        seen.add("elite-five");
        await shot(page, `${String(n).padStart(4, "0")}-elite-reward-five`);
      }
      if (choice === "eliteRelic" && !seen.has("elite-relic")) {
        seen.add("elite-relic");
        await shot(page, `${String(n).padStart(4, "0")}-elite-relic`);
      }
    }
    if (view === "over" || obs.run.act !== lastAct) {
      log.push({ end: { view, act: obs.run.act, day: obs.run.day, hp: obs.run.hp } });
      await shot(page, `${String(n).padStart(4, "0")}-end`);
      break;
    }
    lastAct = obs.run.act;
    const { key, action } = player.next(state, obs);
    if (action.t === "play" && view === "encounter") {
      const c = cardOf(state, action.card);
      const up = (state.run.deck as Record<string, { tier?: number; upgraded?: boolean }>)[action.card];
      const upgraded = (up?.tier ?? 0) > 0 || up?.upgraded === true;
      if (upgraded && STARTERS.includes(c) && !seen.has(`played-${c}+`)) {
        seen.add(`played-${c}+`);
        pendingUp = log.length;
        const enc = (state.screen as { enc: GameState extends never ? never : any }).enc;
        log.push({ n, upgradedStarter: c, target: action.target ?? null, enemiesBefore: enc.enemies.map((e: any) => [e.uid, e.enemy, e.hp, e.block, JSON.stringify(e.statuses)]), playerBlockBefore: enc.player.block, grit: enc.player.statuses?.grit ?? 0 });
        await page.locator(`[data-select="${action.card}"]`).hover().catch(() => {});
        await page.waitForTimeout(500);
        await shot(page, `${String(n).padStart(4, "0")}-upgraded-${c}`);
      }
    }
    if (action.t === "offDuty" && action.what !== "rest") {
      const s1 = step(noir, state, action);
      if (!s1.ok) throw new Error("mirror refused off duty");
      state = s1.state;
      const then = player.next(state, observe(noir, state));
      if (action.what === "study" && !seen.has("study")) {
        seen.add("study");
        log.push({ n, studyThen: then.key, studyCard: cardOf(state, (then.action as unknown as { card?: string }).card) });
        await waitIdle(page, 60_000);
        await openDayOff(page, "study");
        await page.waitForTimeout(500);
        await shot(page, `${String(n).padStart(4, "0")}-study-look`);
        const up = page.locator(`[data-region=dayoff-look] [data-look-key="${then.key}"]`).first();
        await up.hover().catch(() => {});
        await page.waitForTimeout(600);
        await shot(page, `${String(n).padStart(4, "0")}-study-hover`);
        await page.keyboard.press("Escape");
      }
      await performLook(page, action.what, then.key, then.action);
      const s2 = step(noir, state, then.action);
      if (!s2.ok) throw new Error("mirror refused the look's action");
      state = s2.state;
      continue;
    }
    if (action.t === "scryPlace") {
      await arrangeScry(page, action.window.map(String));
      if (!seen.has("scry")) {
        seen.add("scry");
        await shot(page, `${String(n).padStart(4, "0")}-scry-arranged`);
      }
    }
    await perform(page, key, action);
    const r = step(noir, state, action);
    if (!r.ok) throw new Error(`mirror refused ${key}`);
    if (pendingUp !== null && r.state.screen.screen === "encounter") {
      const enc = (r.state.screen as any).enc;
      log[pendingUp]!["enemiesAfter"] = enc.enemies.map((e: any) => [e.uid, e.enemy, e.hp, e.block, JSON.stringify(e.statuses)]);
      log[pendingUp]!["playerBlockAfter"] = enc.player.block;
      log[pendingUp]!["playerStatusesAfter"] = JSON.stringify(enc.player.statuses);
      log[pendingUp]!["handAfter"] = enc.piles.hand.length;
    }
    pendingUp = null;
    state = r.state;
  }
  log.push({ secondTuningFound: found, consoleErrors: errors, deck: Object.values(state.run.deck as Record<string, { card: string; tier?: number }>).map((c) => `${c.card}${(c.tier ?? 0) > 0 ? "+" : ""}`), relics: state.run.relics });
  writeFileSync(`${SHOTS}one-tuning-log.json`, JSON.stringify(log, null, 1));
  expect(found).toEqual([]);
  expect(errors).toEqual([]);
});
