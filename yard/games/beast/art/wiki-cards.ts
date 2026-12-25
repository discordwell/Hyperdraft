// The cards' pictures for the wiki (client/skin/plain/taken.json), taken as the game draws them, so once he or a card's shot
// is changed they have to be taken again; until then the wiki draws those by hand, without his fur. Run from yard/, with the
// page server up:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/wiki-cards.ts --at http://localhost:5173

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** So many are asked for at once. */
const MANY = 12;

const { values } = parseArgs({ options: { at: { type: "string", default: "http://localhost:5173" } } });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  const file = `/@fs${join(SKIN, "wiki-shots.ts")}`;
  type Module = { readonly WIKI_CARDS: readonly string[]; bodyMark(): Promise<string>; takeCards(keys: readonly string[]): Promise<Record<string, unknown>> };
  const { of, keys } = await page.evaluate(async (f) => { const m = (await import(f)) as Module; return { of: await m.bodyMark(), keys: [...m.WIKI_CARDS] }; }, file);
  const cards: Record<string, unknown> = {};
  for (let k = 0; k < keys.length; k += MANY) Object.assign(cards, await page.evaluate(async ({ f, some }) => ((await import(f)) as Module).takeCards(some), { f: file, some: keys.slice(k, k + MANY) }));
  const text = `${JSON.stringify({ of, cards: Object.fromEntries(keys.map((key) => [key, cards[key]])) }, null, 1)}\n`;
  writeFileSync(join(SKIN, "plain/taken.json"), text);
  console.log(`taken.json: ${keys.length} cards, ${Math.round(text.length / 1000)} KB`);
} finally {
  await browser.close();
}
