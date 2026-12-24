// The pictures of the Beast that stand in a fight until his two bodies are here (client/skin/figures/still-1.webp to
// still-3.webp, one for each act of the run: client/skin/body/still.ts). They are taken of the bodies themselves, so when
// either file, the pose he stands in or the place of the line changes they have to be taken again: else he jumps as his
// bodies come. Run from yard/, with the page server up:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/day-one-stills.ts --at http://localhost:5173

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** As fine as the largest window draws him, and as light as `MOST` bytes: it is the first of him that a slow line brings. */
const HIGH = 820, MOST = 70_000;

const { values } = parseArgs({ options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  for (const act of [1, 2, 3]) {
    for (let quality = 0.9; ; quality -= 0.05) {
      const url = await page.evaluate(async ({ file, act, high, quality }) => ((await import(file)) as { stillShot(act: number, high: number, quality: number): Promise<string> }).stillShot(act, high, quality), { file: `/@fs${join(SKIN, "body/still-shot.ts")}`, act, high: HIGH, quality });
      const picture = Buffer.from(url.split(",")[1]!, "base64");
      if (picture.length > MOST && quality > 0.4) continue;
      writeFileSync(join(SKIN, `figures/still-${act}.webp`), picture);
      console.log(`still-${act}.webp: ${HIGH} high, ${Math.round(picture.length / 1000)} KB at quality ${quality.toFixed(2)}`);
      break;
    }
  }
} finally {
  await browser.close();
}
