// His small round face (client/skin/face.jpg): in the bar, on the plan and as his channel's mark. It is a photograph of the
// figure his fights show (client/skin/face-shot.ts), so when his head changes it has to be taken again. Run from yard/, with
// the page server up:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/face.ts --at http://localhost:5173

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** Three times the largest it is shown at (44), and light, for it stands in the page's own script (client/art.tsx `face`). */
const SIDE = 128, QUALITY = 0.88;

const { values } = parseArgs({ options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  const url = await page.evaluate(
    async ({ file, side, quality }) => ((await import(file)) as { faceShot(side: number, quality: number): Promise<string> }).faceShot(side, quality),
    { file: `/@fs${join(SKIN, "face-shot.ts")}`, side: SIDE, quality: QUALITY },
  );
  const jpeg = Buffer.from(url.split(",")[1]!, "base64");
  writeFileSync(join(SKIN, "face.jpg"), jpeg);
  console.log(`face.jpg: ${SIDE} by ${SIDE}, ${Math.round(jpeg.length / 1000)} KB`);
} finally {
  await browser.close();
}
