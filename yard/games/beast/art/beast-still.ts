// The picture of the Beast that stands in a fight until his body is here (client/skin/figures/still.webp:
// client/skin/body/still.ts). It is taken of the body itself, so when that file or the pose he stands in changes it has to
// be taken again: else he jumps as his body comes. Run from yard/, with the page server up:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/beast-still.ts --at http://localhost:5173

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** As fine as the largest window draws him, and as light as `MOST` bytes: it is the first of him that a slow line brings. */
const HIGH = 820, MOST = 90_000;

const { values } = parseArgs({ options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  for (let quality = 0.9; ; quality -= 0.05) {
    const url = await page.evaluate(async ({ file, high, quality }) => ((await import(file)) as { stillShot(high: number, quality: number): Promise<string> }).stillShot(high, quality), { file: `/@fs${join(SKIN, "body/still-shot.ts")}`, high: HIGH, quality });
    const picture = Buffer.from(url.split(",")[1]!, "base64");
    if (picture.length > MOST && quality > 0.4) continue;
    writeFileSync(join(SKIN, "figures/still.webp"), picture);
    console.log(`still.webp: ${HIGH} high, ${Math.round(picture.length / 1000)} KB at quality ${quality.toFixed(2)}`);
    break;
  }
} finally {
  await browser.close();
}
