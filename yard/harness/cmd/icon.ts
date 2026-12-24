// `pnpm yard icon --game <id> --at left,top,side`: a small picture of a game that is drawn in code, for its tab, a phone's home
// screen and a sent link (packages/shell/node/icon-cut.ts). A game with a painting names that in its game.json and needs none
// of this. It opens the game's title in a window 1440 by 810, photographs the square named and what lies round it (an icon
// has that in its middle, packages/shell/node/icon-cut.ts `SAFE`), and writes yard/games/<id>/client/icon.webp, which goes into git
// as a plain file. The line it prints goes into the game's game.json.
//
//   pnpm yard icon --game ID --at left,top,side [--url URL]
//
// --at    the square that says what the game is, in that window's pixels: a head, the thing the game is about, no words
// --url   a page served somewhere, in place of the build in packages/shell/dist (made first where it is older than the checkout)
//
// Exits 0 with the picture written, 2 where it was asked wrongly, 75 where the machine gave no browser.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { type Manifest, ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { withBrowser } from "../../packages/lock/src/index.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { serve } from "../../packages/shell/gfx/serve.ts";
import { SAFE } from "../../packages/shell/node/icon-cut.ts";
import { run } from "../../packages/shell/node/pictures.ts";
import { nowBuilt } from "../../loops/now-built.ts";
import { openUp } from "../../loops/page-up.ts";
import { MACHINE_EXIT, needClient } from "../../loops/steps.ts";
import { UP_MS } from "../../loops/touch-state.ts";
import type { Browser } from "../../loops/whole.ts";

export const about = "--game <id> --at left,top,side: a square of its title as the game's icon, for a game that has no painting to name";

const WINDOW = { width: 1440, height: 810 };
/** The picture's side: a phone's largest icon. */
const WIDE = 512;
/** What such a picture may weigh in git. */
const MOST = 40_000;

/** The square photographed round the one named, or why it cannot be. */
export function photographed(at: readonly number[]): { readonly x: number; readonly y: number; readonly side: number } | string {
  const [left, top, side] = at as [number, number, number];
  if (at.length !== 3 || !at.every(Number.isInteger) || side <= 0) return "--at is left,top,side in whole pixels";
  const wide = Math.round(side / SAFE), off = Math.round((wide - side) / 2), [x, y] = [left - off, top - off];
  if (x < 0 || y < 0 || x + wide > WINDOW.width || y + wide > WINDOW.height) return `an icon shows ${off} pixels round that square too, and they lie outside the window (${WINDOW.width} by ${WINDOW.height})`;
  return { x, y, side: wide };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, at: { type: "string" }, url: { type: "string" } } });
  if (v.game === undefined || v.at === undefined) {
    console.error("usage: pnpm yard icon --game <id> --at <left,top,side> [--url <url>]");
    return 2;
  }
  const clip = photographed(v.at.split(",").map(Number));
  let m: Manifest;
  try {
    m = readManifest(v.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`icon: ${e.message}`);
    return 2;
  }
  if (typeof clip === "string") {
    console.error(`icon: ${clip}`);
    return 2;
  }
  if (needClient(m, "icon").kind !== "shell") {
    console.error(`icon ${m.id}: its client is an app of its own, not drawn by the shell`);
    return 2;
  }
  const dist = v.url === undefined ? await nowBuilt(m, "icon") : null;
  return withBrowser(`the icon of ${m.id}`, async (env) => {
    Object.assign(process.env, env);
    const server = dist === null ? null : await serve(0, dist), url = v.url ?? server!.url;
    try {
      let browser: Browser;
      try {
        browser = await launch();
      } catch (e) {
        console.error(`icon: no browser could be started: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
        return MACHINE_EXIT;
      }
      try {
        const page = await browser.newPage({ viewport: WINDOW, deviceScaleFactor: Math.min(3, Math.max(1, Math.ceil(WIDE / clip.side))) });
        await openUp(page, `${url.replace(/[^/]*$/, "")}index.html?hooks=1`, UP_MS);
        await page.waitForTimeout(3000);
        const shot = await page.screenshot({ clip: { x: clip.x, y: clip.y, width: clip.side, height: clip.side } });
        let made = shot;
        for (const quality of [86, 76, 64, 50]) {
          made = await run("ffmpeg", ["-v", "error", "-i", "-", "-vf", `scale=${WIDE}:${WIDE}:flags=lanczos`, "-frames:v", "1", "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", "-f", "image2pipe", "-"], shot);
          if (made.length <= MOST) break;
        }
        const picture = `yard/games/${m.id}/client/icon.webp`, side = Math.round(WIDE * SAFE), off = Math.round((WIDE - side) / 2);
        writeFileSync(join(m.root, picture), made);
        console.log(`icon ${m.id}: ${picture}, ${Math.round(made.length / 1000)} KB. In its game.json:\n  "icon": { "picture": "${picture}", "crop": [${off}, ${off}, ${side}] }`);
        return 0;
      } finally {
        await browser.close();
      }
    } finally {
      server?.close();
    }
  });
}
