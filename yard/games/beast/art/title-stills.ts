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
/** A quarter as large again as a card's picture: a desk's widest on a screen of two points to a px has one for each. As fine as `MOST` bytes let each be, for all four stand on the first page. */
const SCALE = 1.25, MOST = 25_000;

const { values, positionals } = parseArgs({ allowPositionals: true, options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  const file = `/@fs${join(SKIN, "title-shots.ts")}`;
  // A page server that meets a file for the first time makes ready what it needs and loads the page anew, in the middle of this.
  const asked = async <T>(what: () => Promise<T>, left = 4): Promise<T> => {
    try {
      return await what();
    } catch (e) {
      if (left === 0 || !(e as Error).message.includes("context was destroyed")) throw e;
      await page.waitForTimeout(3000);
      await page.waitForLoadState();
      return asked(what, left - 1);
    }
  };
  const names = positionals.length > 0 ? positionals : await asked(() => page.evaluate(async (f) => [...((await import(f)) as { TITLE_STILLS: readonly string[] }).TITLE_STILLS], file));
  mkdirSync(join(SKIN, "title"), { recursive: true });
  for (const name of names) {
    const url = await asked(() => page.evaluate(async ({ file, name, scale, most }) => ((await import(file)) as { titleStill(name: string, scale: number, most: number): Promise<string> }).titleStill(name, scale, most), { file, name, scale: SCALE, most: MOST }));
    const jpeg = Buffer.from(url.split(",")[1]!, "base64");
    if (jpeg.length > MOST) throw new Error(`${name} is ${jpeg.length} bytes, and ${MOST} is the most`);
    writeFileSync(join(SKIN, "title", `${name}.jpg`), jpeg);
    console.log(`${name}.jpg: ${480 * SCALE} by ${240 * SCALE}, ${Math.round(jpeg.length / 1000)} KB`);
  }
} finally {
  await browser.close();
}
