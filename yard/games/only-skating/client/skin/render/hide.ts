// Draws the place a Stash is (../hide.ts), with nothing lying in it yet.
//
//   node games/only-skating/client/skin/render/hide.ts [--draft]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/thing.hide.webp, which the client's build picks up by itself, and the
// same picture to look at, /tmp/hide/hide.webp; --draft writes that one alone.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, openStudio } from "./studio.ts";

const MOST = 58_000, OUT = "/tmp/hide";
const studio = await openStudio("hide.html", `${OUT}/.vite-cache`, "only-skating Stash");
try {
  const page = await studio.ctx.newPage();
  page.on("pageerror", (e) => console.error(String(e)));
  page.on("console", (m) => { if (m.type() === "error") console.error(m.text().slice(0, 600)); });
  await page.goto(studio.url); await page.waitForFunction("window.__hide !== undefined", undefined, { timeout: 120_000 });
  const url = (await page.evaluate(`window.__hide.draw(${MOST})`)) as string, file = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, "hide.webp"), file);
  if (!process.argv.includes("--draft")) writeFileSync(join(ROOT, "art-runs/yard-only-skating/final/vigil/thing.hide.webp"), file);
  console.log(`thing.hide: ${(file.length / 1000).toFixed(1)} KB`);
} finally {
  await studio.close();
}
