// Photographs static mock pages with the client's Playwright Chromium.
// node shoot.mjs <out-dir> <width>x<height> <page.html>[#hash] ...
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { basename } from "node:path";
const require = createRequire("/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/client/package.json");
const { chromium } = require("@playwright/test");
const [out, size, ...pages] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const browser = await chromium.launch();
for (const p of pages) {
  const [file, hash, name] = p.split("#");
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(pathToFileURL(file).href + (hash ? `#${hash}` : ""));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const shotName = name ?? basename(file, ".html") + (hash ? `-${hash}` : "");
  await page.screenshot({ path: `${out}/${shotName}.png` });
  console.log(`${out}/${shotName}.png`);
  await page.close();
}
await browser.close();
