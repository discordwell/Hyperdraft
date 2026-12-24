// The stills of the title's ways to begin (client/skin/title/*.jpg), taken as the cards' pictures are drawn
// (client/skin/title-shots.ts), so when he, his cage or what he shuts in changes they have to be taken again. Run from
// yard/, with the page server up:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/title-stills.ts --at http://localhost:5173 [name ...]

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** Half as large again as a card's picture: CONTINUE's, the widest, on a screen of two points to a px has nearly one for each. */
const SCALE = 1.5, QUALITY = 0.82;

const { values, positionals } = parseArgs({ allowPositionals: true, options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  const file = `/@fs${join(SKIN, "title-shots.ts")}`;
  const names = positionals.length > 0 ? positionals : await page.evaluate(async (f) => [...((await import(f)) as { TITLE_STILLS: readonly string[] }).TITLE_STILLS], file);
  mkdirSync(join(SKIN, "title"), { recursive: true });
  for (const name of names) {
    const url = await page.evaluate(async ({ file, name, scale, quality }) => ((await import(file)) as { titleStill(name: string, scale: number, quality: number): string }).titleStill(name, scale, quality), { file, name, scale: SCALE, quality: QUALITY });
    const jpeg = Buffer.from(url.split(",")[1]!, "base64");
    writeFileSync(join(SKIN, "title", `${name}.jpg`), jpeg);
    console.log(`${name}.jpg: ${480 * SCALE} by ${240 * SCALE}, ${Math.round(jpeg.length / 1000)} KB`);
  }
} finally {
  await browser.close();
}
