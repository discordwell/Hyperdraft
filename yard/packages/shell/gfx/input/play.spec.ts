// A game on the shell played from its title by the page's own controls (docs/yard/harness/X5-shell.md section 4): what a
// frame cannot show. NEW RUN, a difficulty and START; then every action taken by the game's own gesture for it
// (page.ts `ShellHooks.gesture`: a click, a drag of a card onto its target, a key), never by the hooks' `act`. On the
// way, in the first fight: the figures idle, an enemy's attack moves it and its blow makes a figure flash, at LIGHT and
// LIVELY, and nothing moves at OFF; a play is undone by UNDO; the run is saved, the page reloaded and CONTINUE goes
// on where it was. A page with no action takes its control that moves on. Every page kind reached draws with no error.
// Which action it takes is the progress rule (policy.ts): it reaches an ending on a game whose actions undo each other
// (a card placed and lifted again), where taking anything that does not move the game on looped.
// And without the hooks, as a player's page: the run is recorded, kept in the browser and sent to the run log.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Gesture, ShellHooks, StageProbe } from "../../src/page.ts";
import type { Choice } from "./policy.ts";
import { Progress, choose } from "./policy.ts";

type Win = { __yard: ShellHooks };

// The suite serves the contract page when no game is named (gfx/playwright.config.ts): it has no run to play.
test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page plays no run");
const LIVE_PAGE = "index.html?hooks=1";
/** Longer than a breath of the slowest idle a fighter of medium weight takes (stage/rig.ts IDLES, 3.8 s). */
const BREATH_MS = 4200;
/** A whole run at the fastest replay; a game with a longer one stops here, having shown every page it reached. */
const MAX_STEPS = 400;

const kind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));
const legal = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.legal().map((l) => l.key));
const probe = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.stage());
const errors = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.errors());

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/** Waits for the page to be still: no replay and no inert moment. */
async function still(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), null, { timeout: 30_000 });
}

/** Picks a setting in the shell's settings drawer by its control (`data-setting`), and closes it. */
async function setting(page: Page, name: string): Promise<void> {
  await page.locator('[data-control="settings"]').first().click();
  await page.locator(`[data-setting="${name}"]`).click();
  await page.locator('[data-control="drawer-close"]').click();
}

/** Makes a legal action by its gesture; returns the gesture's kind. */
async function perform(page: Page, key: string): Promise<Gesture["kind"]> {
  const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // Every legal action has its control on the page drawn now.
  const control = g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
  if (control !== null && (await page.locator(control).count()) === 0) throw new Error(`${key} is legal and its control ${control} is not on the ${await kind(page)} page`);
  if (g.kind === "click") await page.locator(g.at).first().click();
  else if (g.kind === "drag") {
    // By the mouse, a step at a time: a drop target may take no pointer events of its own (it is found by its box).
    const a = await page.locator(g.from).first().boundingBox();
    const b = await page.locator(g.to).first().boundingBox();
    if (a === null || b === null) throw new Error(`${key}: the drag's card or target is not drawn`);
    // A drop target is found by its box: one a player cannot aim at takes no card.
    if (b.width < 8 || b.height < 8) throw new Error(`${key}: the drop target ${g.to} is ${Math.round(b.width)} by ${Math.round(b.height)} px: no one can drop a card on it`);
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  }
  else await page.keyboard.press(g.key);
  return g.kind;
}

/** Whether a legal action's control moves the game on (END TURN, SKIP, LEAVE): the policy takes those last. */
async function movesOn(page: Page, key: string): Promise<boolean> {
  return page.evaluate((k) => {
    const g = (window as unknown as Win).__yard.gesture(k);
    return g !== null && g.kind === "click" && document.querySelector(g.at)?.closest("[data-move-on]") !== null;
  }, key);
}

/** Each legal action as the policy weighs it: its look-ahead, and how its control is made. */
async function choices(page: Page): Promise<Choice[]> {
  return page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return y.ahead().map((a) => {
      const g = y.gesture(a.key);
      const movesOn = g !== null && g.kind === "click" && document.querySelector(g.at)?.closest("[data-move-on]") !== null;
      return { key: a.key, drag: g?.kind === "drag", movesOn, state: a.state, commits: a.commits, options: a.options };
    });
  });
}

/** The policy's next action (policy.ts), and the choice it weighed. */
async function pick(page: Page, progress: Progress): Promise<Choice> {
  const cs = await choices(page);
  const here = await page.evaluate(() => (window as unknown as Win).__yard.here());
  const k = choose(cs, { ...progress.at(here), options: cs.length });
  return cs.find((c) => c.key === k)!;
}

/** Samples the stage every animation frame in the page for `ms`, while `during` runs: no frame is missed under load. */
async function sample(page: Page, ms: number, during: () => Promise<unknown> = async () => {}): Promise<StageProbe[]> {
  const taken = page.evaluate(
    (span) =>
      new Promise<StageProbe[]>((done) => {
        const out: StageProbe[] = [];
        const t0 = performance.now();
        const tick = () => {
          const p = (window as unknown as Win).__yard.stage();
          if (p !== null) out.push(p);
          if (performance.now() - t0 < span) requestAnimationFrame(tick);
          else done(out);
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );
  await during();
  return taken;
}

/** How far each figure strays from where it first stood, and how high its breath lifts it, over the samples. */
function reach(samples: readonly StageProbe[]): { readonly moved: number; readonly breath: number; readonly flashed: boolean } {
  const first = new Map(samples[0]?.figures.map((f) => [f.id, f]) ?? []);
  let moved = 0;
  let breath = 0;
  let flashed = false;
  for (const s of samples)
    for (const f of s.figures) {
      const f0 = first.get(f.id);
      if (f0 !== undefined) moved = Math.max(moved, Math.abs(f.x - f0.x));
      breath = Math.max(breath, Math.abs(f.rise));
      flashed ||= f.flash;
    }
  return { moved, breath, flashed };
}

/** The END TURN of a fight: the legal action whose control moves the game on. */
async function endOfTurn(page: Page): Promise<string | null> {
  for (const k of await legal(page)) if (await movesOn(page, k)) return k;
  return null;
}

test("a run played from the title by the page's own controls: drag, undo, motion at each level, save and continue", async ({ page }) => {
  test.setTimeout(600_000);
  await open(page, LIVE_PAGE);
  expect(await kind(page)).toBe("title");
  await page.locator('[data-control="new-run"]').click();
  expect(await kind(page)).toBe("newRun");
  // Two difficulties, Regular picked.
  await expect(page.locator('[data-setting^="difficulty-"]')).toHaveCount(2);
  await page.locator('[data-setting="difficulty-regular"]').click();
  await page.locator('[data-control="start"]').click();
  await still(page);

  const seen = new Set<string>();
  const gestures = new Set<Gesture["kind"]>();
  const progress = new Progress();
  const done = { motion: false, undo: false, continued: false };
  for (let i = 0; i < MAX_STEPS; i++) {
    await still(page);
    const k = (await kind(page))!;
    seen.add(k);
    expect(await errors(page), `${k}, step ${i}`).toEqual([]);
    if (k === "ending") break;

    // The first fight: motion at each level, then undo.
    if (k === "fight" && !done.motion) {
      await test.step("motion: idle, attack and hit at LIGHT and LIVELY; still at OFF", async () => {
        await setting(page, "motion-full");
        // A whole breath of a medium figure (stage/rig.ts IDLES) at each level, so the peak is in the window.
        const light = reach(await sample(page, BREATH_MS));
        expect(light.breath, "LIGHT: the figures breathe at rest").toBeGreaterThan(0.2);
        await setting(page, "motion-lively");
        const lively = reach(await sample(page, BREATH_MS));
        expect(lively.breath, "LIVELY breathes more than LIGHT").toBeGreaterThan(light.breath);
        await setting(page, "motion-reduced");
        const off = reach(await sample(page, 800));
        expect(off.breath, "OFF: nothing breathes").toBe(0);
        // The enemies' turn at LIGHT: an enemy steps out and back, and its blow lands.
        await setting(page, "motion-full");
        const end = await endOfTurn(page);
        expect(end, "a fight has a control that ends the turn").not.toBeNull();
        const turn = reach(await sample(page, 2500, () => perform(page, end!)));
        expect(turn.moved, "an attacker moves when it attacks").toBeGreaterThan(10);
        expect(turn.flashed, "a figure flashes when hit").toBe(true);
        await still(page);
        // The next turn at OFF: blows land with no one moving.
        const end2 = await endOfTurn(page);
        if (end2 !== null && (await kind(page)) === "fight") {
          await setting(page, "motion-reduced");
          const still2 = reach(await sample(page, 2500, () => perform(page, end2)));
          expect(still2.moved, "OFF: no one moves").toBeLessThan(1);
          await setting(page, "motion-full");
        }
        done.motion = true;
      });
      continue;
    }
    if (k === "fight" && done.motion && !done.undo) {
      const before = await legal(page);
      const play = await pick(page, progress);
      if (!play.movesOn) {
        gestures.add(await perform(page, play.key));
        progress.took(play);
        await still(page);
        if (await page.locator('[data-control="undo"]').isEnabled()) {
          await test.step("undo: a play taken back by UNDO", async () => {
            await page.locator('[data-control="undo"]').click();
            await still(page);
            expect(await legal(page)).toEqual(before);
            done.undo = true;
          });
        }
        continue;
      }
    }

    // Save and continue, on the first page of the run layer: reloaded, CONTINUE opens the same page.
    if (k === "run" && !done.continued) {
      await test.step("save and continue", async () => {
        const before = await legal(page);
        await open(page, LIVE_PAGE);
        expect(await kind(page)).toBe("title");
        await page.locator('[data-control="continue"]').click();
        await still(page);
        expect([await kind(page), await legal(page)]).toEqual(["run", before]);
        done.continued = true;
      });
      // From here the run plays at once: what is left to show is every page, not its motion.
      await setting(page, "speed-instant");
      continue;
    }

    const keys = await legal(page);
    if (keys.length === 0) {
      // A page of the game's own with nothing to decide (a rest): its control that moves on.
      await page.locator("[data-move-on]:not([disabled])").first().click();
      continue;
    }
    const next = await pick(page, progress);
    const made = await perform(page, next.key);
    progress.took(next);
    gestures.add(made);
    if (made === "drag") {
      // A drag that lands takes its action: the page moves on from the legal actions it had.
      await still(page);
      expect(await legal(page), "a card dragged onto its target is played").not.toEqual(keys);
    }
  }
  expect(done, "every part shown").toEqual({ motion: true, undo: true, continued: true });
  expect([...gestures].sort(), "actions made by click and by drag").toEqual(expect.arrayContaining(["click", "drag"]));
  for (const k of ["fight", "reward", "run", "ending"]) expect([...seen], `the run reached a ${k} page`).toContain(k);
  test.info().annotations.push({ type: "pages", description: [...seen].join(", ") });
});

test("a run recorded as a player's page records it: kept in the browser and sent to the run log", async ({ page }) => {
  test.setTimeout(300_000);
  const sent: unknown[] = [];
  await page.route("**/runlog", async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, body: "{}" });
  });
  await page.goto("index.html");
  await page.locator('[data-control="new-run"]').click();
  await page.locator('[data-control="start"]').click();
  // The first fight played to its end by its own controls: the first enabled action, until the page is no longer a fight.
  for (let i = 0; i < 200; i++) {
    await page.waitForFunction(() => document.body.getAttribute("data-busy") === "false" && document.body.getAttribute("data-inert") === "false");
    if ((await kind(page)) !== "fight") break;
    await page.locator("[data-action-key]:not([disabled])").first().click();
  }
  expect(await kind(page)).not.toBe("fight");
  await expect.poll(() => sent.length, { message: "a chunk of the record sent once the fight closed it" }).toBeGreaterThan(0);
  expect(JSON.stringify(sent[0])).toContain('"act"');
  // A new run in its place: the first is kept in the browser's history.
  await page.reload();
  await page.locator('[data-control="new-run"]').click();
  await page.locator('[data-control="start"]').click();
  const runs = await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => /^yard\.[a-z0-9-]+\.runs$/.test(x));
    return k === undefined ? [] : (JSON.parse(localStorage.getItem(k)!) as unknown[]);
  });
  expect(runs.length, "the run left kept in the browser").toBe(1);
});
