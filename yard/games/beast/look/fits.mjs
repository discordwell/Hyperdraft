// Every card of the pack, both faces, drawn seven to a hand at 1728 by 934: which card's words run past its box. The
// shell cuts a card's picture away before its words, so a face named here has lost its last line. Nothing here is loaded
// by the game. It reads the shell's dev server (see figures.mjs), and `BROWSER` names a Chromium as it does there:
//
//   node games/beast/look/fits.mjs --url http://localhost:5201 [--out hand.png] [<card id> ...]
//       with ids, only those cards; `--out` keeps a picture of the last hand drawn.

import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const YARD = resolve(import.meta.dirname, "../../..");
const { chromium } = createRequire(join(YARD, "packages/shell/package.json"))("@playwright/test");
const { loadShellClient } = await import(join(YARD, "packages/shell/node/load.ts"));
const { readManifest } = await import(join(YARD, "packages/core/node/manifest.ts"));
const { game } = await import(join(YARD, "games/beast/content/index.ts"));
const HAND = 7;
/** How far past its box a face's words may stand, in px of the page's design: under this the descenders alone cross it. */
const PAST = 2;

const { positionals, values } = parseArgs({ allowPositionals: true, options: { url: { type: "string" }, out: { type: "string" } } });
const faces = Object.entries(game.content.cards)
  .filter(([id]) => positionals.length === 0 || positionals.includes(id))
  .flatMap(([id, c]) => [0, ...(c.upgraded ? [1] : [])].map((tier) => ({ id, tier })));
const save = (await loadShellClient(readManifest("beast"))).frames.scripted("as-decided").find((f) => f.id === "example-1-in").save;

const browser = await chromium.launch({ ...(process.env.BROWSER ? { executablePath: process.env.BROWSER } : {}), args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1728, height: 934 } });
page.setDefaultTimeout(90_000);
await page.goto(`${values.url}/index.html?variant=as-decided&hooks=1&nowebgl`);
await page.waitForFunction(() => window.__yard);
await page.evaluate(() => window.__yard.ready());

let cut = 0;
for (let i = 0; i < faces.length; i += HAND) {
  const some = faces.slice(i, i + HAND);
  const s = structuredClone(save);
  const top = Math.max(...Object.keys(s.run.deck).map(Number));
  const hand = Array.from({ length: HAND }, (_, k) => some[k] ?? { id: "beast_duck", tier: 0 });
  const uids = hand.map(({ id, tier }, k) => {
    s.run.deck[top + 1 + k] = { uid: top + 1 + k, card: id, tier, lifetime: "run", origin: String(top + 1 + k) };
    return top + 1 + k;
  });
  s.screen.enc.piles.hand = uids.map((uid) => ({ uid, paired: false }));
  const past = await page.evaluate(async ({ s, uids }) => {
    await window.__yard.loadSave(s);
    await window.__yard.place(["page:fight"]);
    await window.__yard.settled();
    await new Promise((done) => setTimeout(done, 250));
    return uids.map((uid) => {
      const words = document.querySelector(`.card[data-card-uid="${uid}"][data-card-zone="hand"] .card-text`);
      if (words === null) return null;
      const box = words.getBoundingClientRect(), range = document.createRange();
      range.selectNodeContents(words);
      const bottom = Math.max(...[...range.getClientRects()].filter((r) => r.width > 0.5).map((r) => r.bottom));
      return (bottom - box.bottom) / (box.height / words.offsetHeight);
    });
  }, { s, uids });
  some.forEach(({ id, tier }, k) => {
    if (past[k] !== null && past[k] <= PAST) return;
    cut++;
    console.log(past[k] === null ? `${id} tier ${tier}: not in the hand` : `${id} tier ${tier}: its words run ${past[k].toFixed(1)} px past its box`);
  });
}
if (values.out) await page.screenshot({ path: values.out });
await browser.close();
console.log(`${faces.length} faces, ${cut} with words past their box`);
process.exitCode = cut === 0 ? 0 : 1;
