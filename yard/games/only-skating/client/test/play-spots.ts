// The ordinary fights played to their end on the page itself, each action by the player's own gesture for it, from the
// boards that whole runs came to them with (players/spots.ts `--boards`): once going for the spot's trick and once not.
//
//   node games/only-skating/client/test/play-spots.ts --fight a2-gap,a2-pots --out DIR --shots DIR [--boards 1,4] [--arms goes,with] [--size 1728x934] [--port 7311]
//
// The page is the build as it stands (pnpm client:build), without the 3D stage. After every action what the page holds is
// held against the engine's own; the first difference, a control that isn't there and any error of the page's end that
// fight and are printed. A picture is taken as the fight opens (`<fight>-<arm>-0`), before the end of the turn that does
// the trick with its buttons up (`-1`), while it is done (`-2`), and once the fight is over (`-3`).

import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { game } from "../../content/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { perform, still } from "../../../../packages/shell/gfx/drive.ts";
import { serve } from "../../../../packages/shell/gfx/serve.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { firstDifference } from "../../../../loops/whole-record.ts";
import { loopGame } from "../../../../loops/steps.ts";
import type { Client } from "../../../../loops/whole.ts";
import { pastPanels } from "../../../../loops/whole.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import { boardsOf, playedOut } from "../../players/spots.ts";

type Win = { __yard: ShellHooks };
const json = (x: unknown): unknown => JSON.parse(JSON.stringify(x));
const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : process.argv[i + 1]!;
};

const [w, h] = flag("size", "1728x934").split("x").map(Number) as [number, number];
const [out, shots] = [flag("out", "/tmp/spots"), flag("shots", "/tmp/spots/shots")];
mkdirSync(shots, { recursive: true });
// What a page holds is the engine's own observation with the fight's ends beside it (client/index.tsx).
const { engine } = (await loadShellClient(loopGame(["--game", "only-skating"]))) as unknown as Client;
const server = await serve(Number(flag("port", "7311")), resolve(import.meta.dirname, "../../../../packages/shell/dist/only-skating"));
const browser = await launch();
let bad = 0;
try {
  for (const key of flag("fight", "").split(","))
    for (const arm of flag("arms", "goes,with").split(",") as ("goes" | "with")[])
      for (const n of flag("boards", "1").split(",").map(Number)) {
        const held = boardsOf(key, out);
        const { start, keys, trickAt, row } = playedOut(key, held[n % held.length]!, arm);
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(h < 500 ? { hasTouch: true, isMobile: true } : {}) });
        const page = await ctx.newPage();
        const shot = (i: number): Promise<unknown> => page.screenshot({ path: join(shots, `${key}-${arm}-${i}.png`) });
        let [said, at, s] = ["", 0, start as GameState];
        try {
          await page.goto(`${server.url}index.html?hooks=1&nowebgl=1`);
          await page.evaluate(() => (window as unknown as Win).__yard.ready());
          await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), s as unknown);
          await still(page);
          // The act's picture stands over a fight that opens on it.
          await pastPanels(page);
          await still(page);
          await shot(0);
          await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
          for (; at < keys.length; at++) {
            if (at === trickAt) {
              await shot(1);
              await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
            }
            await perform(page, keys[at]!);
            if (at === trickAt) {
              await page.waitForTimeout(900);
              await shot(2);
              await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
            }
            await still(page);
            const next = engine.step(s, keys[at]! as ActionKey);
            if (!next.ok) throw new Error(next.reason);
            s = next.state;
            const seen = await page.evaluate(() => ({ obs: (window as unknown as Win).__yard.observation(), errors: (window as unknown as Win).__yard.errors() }));
            const d = firstDifference(json(seen.obs), json(engine.observe(s)));
            if (seen.errors.length > 0 || d !== null) throw new Error(seen.errors.length > 0 ? JSON.stringify(seen.errors) : `${d!.path}: the page has ${JSON.stringify(d!.page)}, the engine ${JSON.stringify(d!.engine)}`);
          }
          await shot(3);
        } catch (e) {
          bad++;
          said = ` STOPPED at ${at} (${keys[at] ?? "the end"}): ${String(e).slice(0, 400)}`;
          await shot(9).catch(() => undefined);
        }
        console.log(`${key} ${arm} board ${n}: ${keys.length} actions, ${row.turns} turns, ${row.lost ? "lost" : `${row.took} health`}, the trick ${row.doneAt === null ? "not done" : `done on turn ${row.doneAt}`}${said}`);
        await ctx.close();
      }
} finally {
  await browser.close();
  server.close();
}
process.exit(bad === 0 ? 0 : 1);
