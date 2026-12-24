// The page reports rest only once every figure stands with its plate and its intent shown (stage/app.ts `placed`; ask
// T7-rest-bare, the second game's slice, 2026-12-11: in 2 of 14 Works on Hard at 1024 by 768 the page reported idle with
// the walked foes' plates, health and intents at opacity 0, and they came up 0.2 s later). On the game served at Light,
// from each fight frame at rest, the page's actions are taken one after another at Normal speed by the page's own hook,
// and the page is read on the first frame of each rest: every plate and intent drawn is whole.
// The press that ends a replay early draws its end once, and in play a frame draws one picture whatever lands on it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { ACT_MS, busy, fightWhere, moveOn, opened, skipPoint } from "./finger.ts";

type Win = { __yard: ShellHooks; __rest: { readonly bare: string[]; rests: number; was: boolean } };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** How many actions are taken from each fight frame. */
const STEPS = 6;

/** Reads, on every frame, the first frame of each rest: each plate or intent drawn under full opacity is bare. */
async function watch(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as Win;
    // Not busy before the first frame read: a rest is a page that was busy and is no longer. Begun as busy, the first
    // frame read counted as a rest whatever it showed, and the first save's load raced it: a fight still walking its
    // figures in (the join of block world's two lines, 2026-12-13: every figure bare on the 3D stage, three runs of three;
    // one run of two on the 2D stage).
    w.__rest = { bare: [], rests: 0, was: false };
    const look = () => {
      const busy = document.body.getAttribute("data-busy") === "true";
      if (w.__rest.was && !busy && document.body.getAttribute("data-page-kind") === "fight") {
        w.__rest.rests++;
        for (const el of document.querySelectorAll<HTMLElement>("[data-plate-of], [data-intent-of]")) {
          let o = 1;
          for (let e: HTMLElement | null = el; e !== null; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
          const r = el.getBoundingClientRect();
          if (r.width > 0 && o < 0.99) w.__rest.bare.push(`${el.getAttribute("data-plate-of") ?? el.getAttribute("data-intent-of")} at ${o.toFixed(2)}`);
        }
      }
      w.__rest.was = busy;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
}

test("at 1024 by 768, Light, every figure stands with its plate and intent shown when the page reports rest", async ({ page }) => {
  // A game drawn by the processor needs four minutes and more.
  test.setTimeout(480_000);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1&motion=light");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene)/.test(t))).map((f) => f.save));
  expect(saves.length, "fight frames").toBeGreaterThan(0);
  await watch(page);
  let taken = 0;
  for (const save of saves.slice(0, 4)) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
    for (let i = 0; i < STEPS; i++) {
      if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== "fight") break;
      const legal = await page.evaluate(() => (window as unknown as Win).__yard.legal());
      if (legal.length === 0) break;
      // A play before the turn's end, so blows land and foes fall and close up.
      const key = (legal.find((l) => l.key.startsWith("play")) ?? legal.at(-1)!).key;
      const r = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      if (!r.ok) break;
      taken++;
      await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), undefined, { timeout: 60_000 });
      await page.waitForTimeout(50);
    }
  }
  const seen = await page.evaluate(() => (window as unknown as Win).__rest);
  test.info().annotations.push({ type: "rests", description: `${seen.rests} rests read after ${taken} actions` });
  expect(seen.rests, "rests read").toBeGreaterThan(0);
  expect(seen.bare, "plates and intents not whole when the page reported rest").toEqual([]);
});

/** A fight that waits for the press that ends the turn. */
const mayEnd = () => (document.querySelector("button[data-move-on][data-action-key]:not(:disabled)") === null ? null : true);

// Regression (the kit, 2026-12-22): a stage drew a picture for each cue told to it, and that press tells every cue left:
// 37 pictures before the page answered (12 s on a machine that draws them by software).
test("the press that ends a foe's turn draws its end, and no picture for each thing on the way", async ({ page }) => {
  test.setTimeout(150_000);
  // Time is held, so nothing lands but by the press.
  await opened(page, "hooks=1&motion=light&frozen=1");
  await fightWhere(page, mayEnd);
  const end = await moveOn(page);
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  await page.mouse.click(end!.x, end!.y);
  await expect.poll(() => busy(page), { timeout: ACT_MS }).toBe("true");
  const away = await skipPoint(page);
  await page.mouse.click(away.x, away.y);
  const read = () =>
    page.evaluate(() => {
      const { cues, stage } = (window as unknown as Win).__yard;
      return { cues: cues().length, pictures: stage()!.renders };
    });
  const was = await read();
  await page.mouse.click(away.x, away.y);
  await expect.poll(() => busy(page), { timeout: ACT_MS }).toBe("false");
  const now = await read();
  expect(now.cues - was.cues, "cues the press landed").toBeGreaterThan(8);
  expect(now.pictures - was.pictures, "pictures it drew").toBeLessThanOrEqual(5);
});

// Regression (the kit, 2026-12-22): a frame on which a cue landed drew three, one for the stage's own round, one for the
// cue and one as the page wrote the scene, so the page was slowest just as a blow landed.
test("a frame of a foe's turn on which something lands draws one picture, as any other does", async ({ page }) => {
  test.setTimeout(150_000);
  // A small window, so a machine that draws by software has frames enough.
  await page.setViewportSize({ width: 844, height: 520 });
  await opened(page, "hooks=1&motion=light");
  await fightWhere(page, mayEnd);
  const frames = await page.evaluate(
    (most) =>
      new Promise<{ readonly cues: number; readonly pictures: number }[]>((done) => {
        const { cues, stage, setSpeed } = (window as unknown as Win).__yard;
        setSpeed("normal");
        const out: { cues: number; pictures: number }[] = [];
        const read = () => ({ cues: cues().length, pictures: stage()!.renders });
        const began = performance.now();
        let was = read();
        document.querySelector<HTMLButtonElement>("button[data-move-on][data-action-key]:not(:disabled)")!.click();
        const look = () => {
          const now = read();
          out.push({ cues: now.cues - was.cues, pictures: now.pictures - was.pictures });
          was = now;
          if ((out.length > 5 && document.body.getAttribute("data-busy") !== "true") || performance.now() - began > most) done(out);
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
    60_000,
  );
  const landed = frames.filter((f) => f.cues > 0);
  expect(landed.length, "frames on which a cue landed").toBeGreaterThan(5);
  // The page writes some scenes of its own a frame late, so one in ten or so draws two.
  expect(landed.reduce((n, f) => n + f.pictures, 0) / landed.length, "pictures on each of them").toBeLessThan(1.5);
});
