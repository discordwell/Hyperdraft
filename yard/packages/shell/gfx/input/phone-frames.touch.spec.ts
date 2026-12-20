// What a fight costs a phone to draw (the YARD kit, DESIGN 1.1): the phone run's frame record, Chromium alone. A stand-in
// for a phone, not a phone (targets.ts `screen.phone-device`): the first phone size held on its side at a device pixel
// ratio of 3, and Chromium's CPU slowed 4 times through the DevTools protocol (`Emulation.setCPUThrottlingRate`); on a
// machine with no GPU headless Chromium draws WebGL in software, so the times are a loaded machine's and read only
// between builds and games.
//
// On the first scripted fight at rest: each canvas the page draws (the stage's, `[data-region=stage] canvas`, and any
// other) with its backing size against its size on the page, the ratio held to the phone's caps (`screen.phone-ratio`);
// then every frame's time, read in the page by requestAnimationFrame, over two seconds at rest and the replay of a
// turn's end pressed by a finger. Written to loops/.cache/<game>/phone/frames-chromium.json and printed. A median frame
// over `screen.phone-frame`, or a stage drawn past its cap, is a finding, printed and kept in the record: never a
// failed run.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { LIMITS, PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { still } from "../drive.ts";
import { fightWhere, finger, moveOn, opened, tap } from "./finger.ts";
import { YARD } from "./plan.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

const [W, H] = PHONE_GRID[0];
const [DPR, THROTTLE] = LIMITS["screen.phone-device"].value as readonly [number, number];
const [PIXI_CAP, THREE_CAP] = LIMITS["screen.phone-ratio"].value as readonly [number, number];
const FRAME_MS = LIMITS["screen.phone-frame"].value as number;
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });

/** Every frame's time in the page for `ms`, or until `until` is true after it was false once; the times in ms. */
function frameTimes(page: Page, ms: number, untilIdle: boolean): Promise<number[]> {
  return page.evaluate(
    ([span, untilIdle]) =>
      new Promise<number[]>((done) => {
        const out: number[] = [];
        const t0 = performance.now();
        let last = t0;
        let busy = false;
        const tick = (now: number) => {
          out.push(now - last);
          last = now;
          const y = (window as unknown as Win).__yard;
          busy ||= !y.idle();
          if (now - t0 > span || (untilIdle && busy && y.idle())) done(out.slice(1));
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    [ms, untilIdle] as const,
  );
}

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s.length % 2 === 1 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
const pct = (xs: readonly number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s[Math.min(s.length - 1, Math.floor(s.length * p))]!;
};
const r1 = (n: number) => Math.round(n * 10) / 10;

test("a fight on the phone stand-in: each canvas's backing size, and its frame times", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "the CPU is slowed through Chromium's DevTools protocol alone");
  test.setTimeout(180_000);
  const game = process.env["YARD_GAME"]!;
  await opened(page, "hooks=1");
  await fightWhere(page, () => document.querySelector("button[data-move-on][data-action-key]:not(:disabled)") !== null || null);
  await still(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: THROTTLE });

  const canvases = await page.evaluate(() =>
    [...document.querySelectorAll("[data-region=app] canvas")].map((c) => {
      const r = c.getBoundingClientRect();
      const el = c as HTMLCanvasElement;
      return { region: c.closest("[data-region]:not([data-region=app])")?.getAttribute("data-region") ?? "app", backing: { w: el.width, h: el.height }, css: { w: Math.round(r.width), h: Math.round(r.height) }, ratio: r.width > 0 ? Math.round((el.width / r.width) * 100) / 100 : 0 };
    }),
  );
  const rest = await frameTimes(page, 2000, false);
  const f = await finger(page, browserName);
  const end = await moveOn(page);
  const turn = end === null ? [] : await Promise.all([frameTimes(page, 15_000, true), tap(f, end)]).then(([t]) => t);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  const all = [...rest, ...turn];
  const findings: string[] = [];
  const m = median(all);
  if (m > FRAME_MS) findings.push(`the median frame over a fight is ${r1(m)} ms, over ${FRAME_MS} ms (screen.phone-frame)`);
  for (const c of canvases) {
    const cap = c.region === "stage" ? PIXI_CAP : THREE_CAP;
    if (c.ratio > cap + 0.01) findings.push(`the ${c.region} canvas is drawn at ${c.ratio} buffer pixels a CSS px, past the phone's cap of ${cap} (screen.phone-ratio)`);
  }
  const record = {
    game,
    browser: browserName,
    stand: { size: `${W}x${H}`, dpr: DPR, cpuSlowed: THROTTLE, note: "a stand-in, not a phone: software WebGL on a loaded machine" },
    canvases,
    frames: { rest: rest.length, turn: turn.length, median: r1(m), p95: r1(pct(all, 0.95)), max: r1(Math.max(0, ...all)), turnMedian: r1(median(turn)) },
    findings,
    at: new Date().toISOString(),
  };
  const dir = `${YARD}loops/.cache/${game}/phone/`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}frames-${browserName}.json`, `${JSON.stringify(record, null, 1)}\n`);
  console.log(`phone frames: ${game} at ${W}x${H}, pixel ratio ${DPR}, CPU slowed ${THROTTLE}x: ${all.length} frames, median ${r1(m)} ms, 95th ${r1(pct(all, 0.95))} ms, max ${r1(Math.max(0, ...all))} ms; ${canvases.map((c) => `${c.region} canvas ${c.backing.w}x${c.backing.h} for ${c.css.w}x${c.css.h} (${c.ratio})`).join("; ") || "no canvas"}`);
  for (const x of findings) console.log(`FINDING phone frames: ${x}`);
  test.info().annotations.push({ type: "phone-frames", description: JSON.stringify(record.frames) });
  expect(all.length, "frames were drawn over the fight").toBeGreaterThan(10);
});
