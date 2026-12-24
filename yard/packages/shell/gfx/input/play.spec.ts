// A game on the shell played from its title by the page's own controls (docs/yard/harness/X5-shell.md section 4): what a
// frame cannot show. NEW RUN, a difficulty and START; then every action taken by the game's own gesture for it
// (page.ts `ShellHooks.gesture`: a click, a drag of a card onto its target, a key), never by the hooks' `act`. On the
// way, in the first fight: the figures idle at LIGHT and LIVELY and not at OFF, at rest; at LIGHT a turn's end moves an
// attacker and its blow makes a figure flash, and at OFF the next turn's end glides no one; a play is undone by UNDO and
// made again; on the first page of the run layer the run is saved, the page reloaded and CONTINUE goes on where it was.
// Every page kind reached draws with no error. Every press of a setting waits for the page to be still first: a press
// during a replay is taken as a skip (the second game's slice, 2026-12-09: the OFF turn's replay swallowed it).
//
// Which runs, and which actions: the play plan (loops/play-plan.ts), which this spec derives and prints. Seeds are
// played on the engine alone by the sim's expert, and those whose run wins its first fight and ends are listed, fewest
// actions first; the spec plays the first, makes each of its actions by its gesture, and plays the next listed seed
// when a run ends before every page kind was seen. It fails, naming the kind, when no listed run reaches one. The
// second game's slice, 2026-12-09: a player that takes whatever moves the game on lost that game's first fight on most
// seeds, so the run never reached a reward or the run layer.
// And without the hooks, as a player's page: the run is recorded, kept in the browser and sent to the run log.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Gesture, ShellHooks, StageProbe } from "../../src/page.ts";
import { NEW_RUN, isDirect, waysIn } from "./begin.ts";
import type { Control } from "./progress.ts";
import { pick, pressed, start } from "./progress.ts";
import { DESK, perform, still } from "../drive.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Plan } from "./plan.ts";
import { derivePlan } from "./plan.ts";

type Win = { __yard: ShellHooks };

// The suite serves the contract page when no game is named (gfx/playwright.config.ts): it has no run to play.
test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page plays no run");
const LIVE_PAGE = "index.html?hooks=1";
/** Longer than a breath of the slowest idle a fighter of medium weight takes (stage/rig.ts IDLES, 3.8 s). */
const BREATH_MS = 4200;
/** The longest a turn's end is watched for its blows: past it the samples stop, still or not. */
const TURN_MS = 10_000;
/** Turn ends at LIGHT read for a flash before the check fails: a blow must get through on one of them. */
const LIGHT_TURNS = 4;
/** The page kinds every run that passes a fight and ends goes through. */
const KINDS = ["title", "newRun", "fight", "reward", "run", "ending"] as const;

const kind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));

/** A panel drawn over the page and pressed to go on (the run's introduction, a card between acts): pressed past. */
async function pastPanels(page: Page): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const over = await page.evaluate(() => document.body.getAttribute("data-page-over"));
    if (over === null || over.startsWith("drawer:")) return;
    // What is drawn over the page, and which screen of it: an introduction of screens goes on a screen at a press.
    const shown = () => page.evaluate(() => `${document.body.getAttribute("data-page-over")}#${document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen") ?? ""}`);
    const was = await shown();
    // A last picture may ask for an act of the run in place of a way on: that is the run's own first step, left for its player.
    const on = page.locator("[data-move-on]:not([disabled]):not([data-action-key])");
    if ((await on.count()) === 0 && (await page.locator("[data-move-on][data-action-key]:not([disabled])").count()) > 0) return;
    // The panel is drawn after the page it stands over: its own control is the last that moves on.
    await on.last().click();
    // A player's page has no hooks to ask whether it is still (the HE check, 2026-12-09: this threw on every game with
    // an intro): it waits on the page's own marks.
    if (await page.evaluate(() => "__yard" in window)) await still(page);
    else await page.waitForFunction((before) => `${document.body.getAttribute("data-page-over")}#${document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen") ?? ""}` !== before && document.body.getAttribute("data-busy") === "false", was);
  }
}
/** A run begun on a player's page, which has no hooks to ask: START again where it had only just come up and took no press (`GameClient.settleMs`). */
async function startRun(page: Page): Promise<void> {
  if (await isDirect(page)) return page.locator((await waysIn(page))[0]!).click();
  await page.locator(NEW_RUN).click();
  const start = page.locator('[data-control="start"]');
  await expect(async () => {
    if ((await start.count()) > 0) await start.click({ timeout: 1000 });
    await expect(start).toHaveCount(0, { timeout: 2000 });
  }).toPass({ timeout: 30_000 });
}
const legal = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.legal().map((l) => l.key));
const errors = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.errors());

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/** Picks a setting in the shell's settings drawer by its control (`data-setting`), and closes it; the page still first. */
async function setting(page: Page, name: string): Promise<void> {
  await still(page);
  // The settings are the page's: a panel over it (a scene a reload opens on again) is gone on from first.
  await pastPanels(page);
  await page.locator('[data-control="settings"]').first().click();
  await page.locator(`[data-setting="${name}"]`).click();
  await page.locator('[data-control="drawer-close"]').click();
}

/** Whether a legal action's control moves the game on (END TURN, SKIP, LEAVE). */
async function movesOn(page: Page, key: string): Promise<boolean> {
  return page.evaluate((k) => {
    const g = (window as unknown as Win).__yard.gesture(k);
    return g !== null && g.kind === "click" && (document.querySelector(g.at)?.closest("[data-move-on]") ?? null) !== null;
  }, key);
}

/** Samples the stage every animation frame in the page for `ms`: no frame is missed under load. */
async function sample(page: Page, ms: number): Promise<StageProbe[]> {
  return page.evaluate(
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
}

/** Samples the stage every animation frame while `during` runs and its replay plays, until the page is still again. */
async function sampleTurn(page: Page, during: () => Promise<unknown>): Promise<StageProbe[]> {
  const taken = page.evaluate(
    (cap) =>
      new Promise<StageProbe[]>((done) => {
        const out: StageProbe[] = [];
        const t0 = performance.now();
        let busy = false;
        const tick = () => {
          const y = (window as unknown as Win).__yard;
          const p = y.stage();
          if (p !== null) out.push(p);
          busy ||= !y.idle();
          if ((busy && y.idle()) || performance.now() - t0 > cap) done(out);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    TURN_MS,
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

/**
 * The figures that glide over the samples: moved on two frames running, as a step out or a walk does. A figure set down
 * in a new place in one frame (a foe falls and the line closes up, at OFF) does not glide. The second game's slice,
 * 2026-12-09: the OFF turn of a played run moved a figure 180 px when a foe fell, where the spec's old turn, ended with
 * nothing played, never felled one.
 */
function glides(samples: readonly StageProbe[]): string[] {
  const xs = new Map<string, number[]>();
  for (const s of samples) for (const f of s.figures) xs.set(f.id, [...(xs.get(f.id) ?? []), f.x]);
  const out: string[] = [];
  for (const [id, x] of xs) {
    const run = x.findIndex((v, i) => i > 0 && i < x.length - 1 && Math.abs(v - x[i - 1]!) > 0.5 && Math.abs(x[i + 1]! - v) > 0.5);
    if (run >= 0) out.push(`${id} from ${Math.round(x[run - 1]!)} through ${Math.round(x[run]!)} to ${Math.round(x[run + 1]!)}`);
  }
  return out;
}

/** What the runs have shown so far, across runs. */
type Shown = {
  readonly seen: Set<string>;
  readonly gestures: Set<Gesture["kind"]>;
  /** Where the motion checks stand: at rest still to do, a turn's end at LIGHT, one at OFF, or done. */
  motion: "rest" | "light" | "off" | "done";
  /** Turn ends at LIGHT read with no figure flashed: each had no blow land through (`LIGHT_TURNS`). */
  unflashed: number;
  undo: boolean;
  continued: boolean;
};

/** One listed run, from the title to its ending; the page kinds it reached, in order. */
async function playRun(page: Page, run: Plan["runs"][number], shown: Shown): Promise<string[]> {
  const url = `${LIVE_PAGE}&seed=${run.seed}`;
  const reached: string[] = [];
  const saw = async (): Promise<string> => {
    const k = (await kind(page)) ?? "title";
    if (!reached.includes(k)) reached.push(k);
    shown.seen.add(k);
    return k;
  };
  await open(page, url);
  expect(await saw()).toBe("title");
  if (await isDirect(page)) await page.locator((await waysIn(page))[0]!).click();
  else {
    await page.locator(NEW_RUN).click();
    expect(await saw()).toBe("newRun");
    // Two difficulties, Regular picked.
    await expect(page.locator('[data-setting^="difficulty-"]')).toHaveCount(2);
    await page.locator('[data-setting="difficulty-regular"]').click();
    await still(page);
    await page.locator('[data-control="start"]').click();
  }
  await still(page);
  // A new run opens with the game's introduction, when it has one: read, then pressed past.
  const intro = await page.evaluate(() => document.body.getAttribute("data-page-over"));
  if (intro === "intro") await expect(page.locator('[data-region="intro"] [data-words="story"]').first()).toBeVisible();
  await pastPanels(page);

  let n = 0;
  for (let step = 0; step < run.keys.length + 50; step++) {
    await still(page);
    await pastPanels(page);
    const k = await saw();
    expect(await errors(page), `seed ${run.seed}: ${k}, action ${n}`).toEqual([]);
    if (k === "ending") return reached;

    // The first fight at rest: the figures breathe at LIGHT and LIVELY, and not at OFF.
    if (k === "fight" && shown.motion === "rest") {
      await test.step("motion at rest: idle at LIGHT and LIVELY; still at OFF", async () => {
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
      });
      shown.motion = "light";
      continue;
    }

    // Save and continue, on the first page of the run layer: reloaded, CONTINUE opens the same page.
    if (k === "run" && !shown.continued) {
      await test.step("save and continue", async () => {
        const before = await legal(page);
        await open(page, url);
        expect(await kind(page)).toBe("title");
        await page.locator('[data-control="continue"]').click();
        await still(page);
        expect([await kind(page), await legal(page)]).toEqual(["run", before]);
      });
      shown.continued = true;
      // From here the run plays at once, once the motion is shown: what is left to show is every page.
      if (shown.motion === "done") await setting(page, "speed-instant");
      continue;
    }

    const keys = await legal(page);
    if (keys.length === 0) {
      // A page of the game's own with nothing to decide (a rest): its control that moves on.
      await page.locator("[data-move-on]:not([disabled])").first().click();
      continue;
    }
    const key = run.keys[n];
    if (key === undefined) throw new Error(`seed ${run.seed}: the run's ${run.keys.length} actions are taken and the page is on a ${k} page, not an ending`);
    expect(keys, `seed ${run.seed}, action ${n + 1}: the page offers ${key}, which the engine alone took there`).toContain(key);
    const moves = await movesOn(page, key);

    // A turn's end in a fight: at LIGHT an attacker steps out and its blow lands; at OFF no one moves. The director
    // flashes a figure only on a hit that gets through (stage/director.ts react), so a turn's end at LIGHT whose blows
    // all landed on walls or Block is read again at the next, up to LIGHT_TURNS (asks delve T7-flash-turn, beast
    // T7-flash-blocked: a game whose expert opens by building, or whose Block stops the first turn's every hit).
    if (k === "fight" && moves && (shown.motion === "light" || shown.motion === "off")) {
      const level = shown.motion;
      let flashed = false;
      await test.step(`motion: a turn's end at ${level === "light" ? "LIGHT" : "OFF"}`, async () => {
        await setting(page, level === "light" ? "motion-full" : "motion-reduced");
        const samples = await sampleTurn(page, () => perform(page, key));
        const turn = reach(samples);
        flashed = turn.flashed;
        if (level === "light") {
          expect(turn.moved, "an attacker moves when it attacks").toBeGreaterThan(10);
          if (!turn.flashed) shown.unflashed += 1;
          expect(shown.unflashed, `a figure flashes when hit: no blow got through on ${LIGHT_TURNS} turn ends at LIGHT`).toBeLessThan(LIGHT_TURNS);
        } else expect(glides(samples), "OFF: no one glides from place to place").toEqual([]);
      });
      n++;
      shown.gestures.add("click");
      if (level === "off") {
        await setting(page, "motion-full");
        if (shown.continued) await setting(page, "speed-instant");
      }
      shown.motion = level === "light" ? (flashed ? "off" : "light") : "done";
      continue;
    }

    // A play in a fight, taken back by UNDO and made again.
    if (k === "fight" && !moves && shown.motion !== "rest" && !shown.undo) {
      shown.gestures.add(await perform(page, key));
      await still(page);
      if (await page.locator('[data-control="undo"]').isEnabled()) {
        await test.step("undo: a play taken back by UNDO", async () => {
          await page.locator('[data-control="undo"]').click();
          await still(page);
          expect(await legal(page)).toEqual(keys);
        });
        shown.undo = true;
        continue;
      }
      n++;
      continue;
    }

    const made = await perform(page, key);
    shown.gestures.add(made);
    n++;
    if (made === "drag") {
      // A drag that lands takes its action: the page moves on from the legal actions it had.
      await still(page);
      expect(await legal(page), "a card dragged onto its target is played").not.toEqual(keys);
    }
  }
  throw new Error(`seed ${run.seed}: no ending within ${run.keys.length + 50} steps`);
}

test("runs played from the title by the page's own controls: drag, undo, motion at each level, save and continue, every page kind", async ({ page }) => {
  test.setTimeout(1_200_000);
  const plan = derivePlan(process.env["YARD_GAME"]!);
  expect(plan.runs.length, `no seed of ${plan.tried.length} wins its first fight and ends: ${plan.rule}`).toBeGreaterThan(0);
  const shown: Shown = { seen: new Set(), gestures: new Set(), motion: "rest", unflashed: 0, undo: false, continued: false };
  const played: string[] = [];
  for (const [i, run] of plan.runs.entries()) {
    if (KINDS.every((k) => shown.seen.has(k)) && shown.motion === "done" && shown.undo && shown.continued) break;
    // A fresh profile and save for each run, as the engine alone played it.
    if (i > 0) await page.evaluate(() => localStorage.clear());
    const reached = await playRun(page, run, shown);
    played.push(`seed ${run.seed}: ${reached.join(" ")}`);
    console.log(`play: played seed ${run.seed}: reached ${reached.join(", ")}`);
  }
  test.info().annotations.push({ type: "seeds", description: played.join("; ") });
  const bound = `${played.length} of the ${plan.runs.length} listed runs (${played.join("; ")})`;
  expect({ motion: shown.motion, undo: shown.undo, continued: shown.continued }, `every part shown, in ${bound}`).toEqual({ motion: "done", undo: true, continued: true });
  expect([...shown.gestures].sort(), "actions made by click and by drag").toEqual(expect.arrayContaining(["click", "drag"]));
  for (const k of KINDS) expect([...shown.seen], `no run reached a ${k} page, in ${bound}`).toContain(k);
});

// An action whose control stands behind a click (page.ts `Gesture`'s `via`; the owner, LN539: a shop's removal "should
// only show your deck when you click and should allow you to back out"): on the game's frames, once per page kind that
// has one, opened, backed out of with nothing changed, opened again and taken, by the mouse (input/behind-proof.ts).
test("an action behind a click: opened, backed out of with nothing changed, opened again and taken, on each page kind that has one", async ({ page }) => {
  // Every frame of the game is loaded once: a hundred and more, two to three seconds each where a stage in 3D is drawn without a graphics card.
  test.setTimeout(900_000);
  await open(page, LIVE_PAGE);
  const proved = await proveBehind(page, DESK);
  test.skip(proved.length === 0, `no frame of ${process.env["YARD_GAME"]} has an action whose control stands behind a click`);
  for (const p of proved) console.log(`play: behind a click: ${p}`);
  test.info().annotations.push({ type: "behind", description: proved.join("; ") });
});

test("a run recorded as a player's page records it: kept in the browser and sent to the run log", async ({ page }) => {
  test.setTimeout(300_000);
  const sent: unknown[] = [];
  await page.route("**/runlog", async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, body: "{}" });
  });
  await page.goto("index.html");
  await startRun(page);
  await pastPanels(page);
  // The first fight: where the run opens between fights (a run on a map opens on the map), the page's first enabled
  // action until a fight opens.
  for (let i = 0; i < 50 && (await kind(page)) !== "fight"; i++) {
    await page.waitForFunction(() => document.body.getAttribute("data-busy") === "false" && document.body.getAttribute("data-inert") === "false");
    if ((await kind(page)) === "fight") break;
    await page.locator("[data-action-key]:not([disabled])").first().click();
  }
  // The first fight played to its end by its own controls (progress.ts): the first enabled action that does not undo
  // and was not taken in the last two, until the page is no longer a fight. Two actions that undo each other (the third
  // game's door, hold and shut) are not taken in turn for ever (asks beast T7-record-undo and T7-record-progress: 200
  // clicks and the fight never ended).
  const settled = () => page.waitForFunction(() => document.body.getAttribute("data-busy") === "false" && document.body.getAttribute("data-inert") === "false");
  const controls = (): Promise<Control[]> => page.locator("[data-action-key]").evaluateAll((els) => els.map((e) => ({ key: e.getAttribute("data-action-key") ?? "", enabled: !(e as HTMLButtonElement).disabled })));
  await settled();
  const progress = start(await controls());
  for (let i = 0; i < 200; i++) {
    await settled();
    if ((await kind(page)) !== "fight") break;
    const key = pick(progress, await controls());
    if (key === null) break;
    const control = page.locator(`[data-action-key="${key}"]:not([disabled])`).first();
    if (await control.locator('[data-card-zone="hand"]').count()) await control.press("Enter");
    else await control.click();
    await settled();
    pressed(progress, key, await controls());
  }
  expect(await kind(page)).not.toBe("fight");
  await expect.poll(() => sent.length, { message: "a chunk of the record sent once the fight closed it" }).toBeGreaterThan(0);
  expect(JSON.stringify(sent[0])).toContain('"act"');
  // A new run in its place: the first is kept in the browser's history.
  await page.reload();
  await startRun(page);
  await pastPanels(page);
  const runs = await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => /^yard\.[a-z0-9-]+\.runs$/.test(x));
    return k === undefined ? [] : (JSON.parse(localStorage.getItem(k)!) as unknown[]);
  });
  expect(runs.length, "the run left kept in the browser").toBe(1);
});
