// Photographs the built wiki (dist/wiki/, with its pictures filled by wiki-art.ts) at 1440 by 900 and 390 by 844 into
// shots/wiki/: the front page, the card gallery, a card, an enemy, a case, the keywords page, how it differs, a
// tooltip open, and the enemy and relic galleries and the people. Serves dist/ itself on port 4831 and closes the browser when done.
//
//   node packages/client/scripts/wiki-shots.ts

import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const client = fileURLToPath(new URL("..", import.meta.url));
const dist = join(client, "dist");
const out = join(client, "shots/wiki");
const PORT = 4831;
const TYPES: Readonly<Record<string, string>> = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent((req.url ?? "/").split("?")[0]!)).replace(/^(\.\.[/\\])+/, "");
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise<void>((r) => server.listen(PORT, r));
mkdirSync(out, { recursive: true });

type Shot = { readonly name: string; readonly path: string; readonly full?: boolean; readonly before?: (page: import("@playwright/test").Page) => Promise<void> };
const SHOTS: readonly Shot[] = [
  { name: "index", path: "wiki/index.html" },
  { name: "differ", path: "wiki/differ.html" },
  { name: "cards", path: "wiki/cards/index.html" },
  { name: "card", path: "wiki/cards/rough-up.html" },
  { name: "enemy", path: "wiki/enemies/ragman.html" },
  {
    name: "case",
    path: "wiki/cases/the-ledger-cage.html",
    full: true,
    before: async (page) => {
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")));
    },
  },
  { name: "statuses", path: "wiki/glossary.html#status" },
  { name: "enemies", path: "wiki/enemies/index.html" },
  { name: "relics", path: "wiki/relics/index.html" },
  { name: "people", path: "wiki/people.html" },
  {
    name: "tooltip",
    path: "wiki/cards/index.html?deck=bruiser",
    before: async (page) => {
      await page.locator('.cards-grid .g-item:not([hidden]) a.kw-status[data-tip="t:exposed"]').first().hover();
    },
  },
];

const browser = await chromium.launch();
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const s of SHOTS) {
      await page.goto(`http://localhost:${PORT}/${s.path}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      if (s.before !== undefined) await s.before(page);
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(out, `${s.name}-${w}.png`), fullPage: s.full === true });
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`wiki-shots: ${SHOTS.length * 2} shots in ${out}`);
