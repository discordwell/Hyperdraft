// The whole encounter by eye (audit 5.3 C3): three staged cases played from
// their first turn to their last at 1440 by 900 by sim's greedy bot, every
// press made through the page's own action path and every turn photographed
// into shots/v2/play-<case>-<n>.png, so the run of pictures can be looked at
// as a player sees them: does the scene make sense, can you tell what will
// hit you, what the case needs and who is coming, without reading? A Node copy
// of the game steps in lockstep, and after every action the page must show
// the observation the copy has, Augie standing where its stage says.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState, Observation } from "@yard/core";
import { observe, step } from "@yard/core";
import type { StageId } from "../src/shared/hooks/reference.ts";
import { referenceGame, referenceState } from "../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "./helpers.ts";
import { GREEDY, Player } from "./policy.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;

type Yard = { load(x: unknown): Promise<void>; act(k: string): Promise<{ ok: boolean; reason?: string }>; settle(): Promise<void>; setSpeed(s: string): void; observation(): Observation; clock: { freeze(): void; release(): void } };
type Probe = { readonly figures: readonly { readonly who: string | number; readonly x: number; readonly pose: string }[]; readonly plate: { readonly x: number; readonly w: number; readonly mirror: boolean } | null };

const probe = (page: Page) => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): unknown } }).__yardStage?.probe() as Probe | undefined);

async function still(page: Page, path: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  await hooks(page, (y) => y.clock.freeze());
  await page.waitForTimeout(150);
  await page.screenshot({ path });
  await hooks(page, (y) => y.clock.release());
}

const CASES: readonly { readonly id: StageId | "v2-first-turn"; readonly name: string }[] = [
  { id: "v2-first-turn", name: "room" },
  { id: "v2-cellar-open", name: "cellar" },
  { id: "v2-sal", name: "sal" },
];

for (const c of CASES) {
  test(`${c.name}: played from the first turn to the last, every turn photographed`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true });
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate(() => (window as unknown as { __yard: Yard }).__yard.setSpeed("instant"));
    await page.evaluate((r) => (window as unknown as { __yard: Yard }).__yard.load({ reference: r }), c.id);
    await hooks(page, (y) => y.settle());
    const game = referenceGame(c.id);
    let state: GameState = referenceState(c.id);
    const player = new Player(game, GREEDY);
    const log: string[] = [];
    let turn = 0;
    await still(page, `${OUT}play-${c.name}-${String(turn).padStart(2, "0")}.png`);
    for (let i = 0; i < 200; i++) {
      const obs = observe(game, state);
      if (obs.screen.view !== "encounter") break;
      const pick = player.next(state, obs);
      const r = step(game, state, pick.action, { events: false });
      if (!r.ok) throw new Error(`${pick.key} refused in Node`);
      state = r.state;
      const done = await page.evaluate((k) => (window as unknown as { __yard: Yard }).__yard.act(k), pick.key);
      expect(done.ok, `${c.name}: ${pick.key}`).toBe(true);
      await hooks(page, (y) => y.settle());
      // The page shows what the Node copy observes.
      expect(await hooks(page, (y) => y.observation())).toEqual(observe(game, state));
      log.push(`${turn}: ${pick.key}`);
      const after = observe(game, state);
      if (after.screen.view === "encounter") {
        // Augie stands where the stage says, in its pose.
        const p = await probe(page);
        const a = p?.figures.find((f) => f.who === "augie");
        const at = after.screen.stage.augie.at;
        if (p?.plate != null && a !== undefined) expect(Math.abs(a.x - (p.plate.x + (typeof at === "number" ? at : at.x) * p.plate.w)), `${c.name} turn ${turn}: Augie's spot`).toBeLessThanOrEqual(1);
      }
      if (pick.action.t === "endTurn" || after.screen.view !== "encounter") {
        turn++;
        await still(page, `${OUT}play-${c.name}-${String(turn).padStart(2, "0")}.png`);
      }
      if (after.screen.view !== "encounter") break;
    }
    writeFileSync(`${OUT}play-${c.name}.txt`, `${log.join("\n")}\n`);
    expect(turn, `${c.name}: the encounter ended`).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}
