// Draws the places by the road (../hide.ts), with nothing in them yet: the hole a Stash is and the drain a Rest is.
//
//   node games/only-skating/client/skin/render/hide.ts [hide,rest] [--draft]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/thing.<place>.webp, which the client's build picks up by itself, and
// the same picture to look at, /tmp/hide/<place>.webp (HIDE_OUT names another folder); --draft writes that one alone, at
// its own size and not twice it.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, openStudio } from "./studio.ts";

const MOST = 58_000, OUT = process.env["HIDE_OUT"] ?? "/tmp/hide", draft = process.argv.includes("--draft"), asked = process.argv.slice(2).find((a) => !a.startsWith("--"));
const studio = await openStudio("hide.html", `${OUT}/.vite-cache`, "only-skating places");
try {
  const page = await studio.ctx.newPage();
  page.on("pageerror", (e) => console.error(String(e)));
  page.on("console", (m) => { if (m.type() === "error") console.error(m.text().slice(0, 600)); });
  await page.goto(studio.url); await page.waitForFunction("window.__hide !== undefined", undefined, { timeout: 120_000 });
  const ids = asked === undefined ? ((await page.evaluate("window.__hide.ids()")) as string[]) : asked.split(",");
  for (const id of ids) {
    const url = (await page.evaluate(`window.__hide.draw(${JSON.stringify(id)}, ${MOST}, ${draft ? 1 : 2})`)) as string, file = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, `${id}.webp`), file);
    if (!draft) writeFileSync(join(ROOT, `art-runs/yard-only-skating/final/vigil/thing.${id}.webp`), file);
    console.log(`thing.${id}: ${(file.length / 1000).toFixed(1)} KB`);
  }
} finally {
  await studio.close();
}
