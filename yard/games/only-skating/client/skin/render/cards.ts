// Draws the cards' pictures: Scuff doing each card's trick, by the framing covers.ts gives it.
//
//   node games/only-skating/client/skin/render/cards.ts <key,key,... | new | all>      from yard/
//
// A new card's picture: one line in ../covers.ts under the card's key, then this command with that key, or with `new` for
// every card that has no picture yet. (With no line, the card's own move is drawn from somewhere its name picks.) It writes
// art-runs/yard-only-skating/final/vigil/card.<key>.webp, which the client's build picks up by itself, and two sheets to
// look at in /tmp/cards/: hand.png (each picture at the size a hand draws it, twice over for a sharp screen) and
// held.png (as it is drawn large). Add --draft to write nothing but the sheets. SHEETS=<folder> puts them elsewhere: two who
// draw on one machine at the same time would write over each other's. A card whose picture is a painting is drawn on the
// sheets alone (studio.ts PAINTED).
//
// To find a framing: `cards.ts <key> --try '[{"from":[35,-28,0.95]},{"from":[70,-20,0.9],"at":0.4}]'` draws the card once
// for each change to its line, into the sheets alone.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PAINTED, ROOT, openStudio } from "./studio.ts";

/** Twice the largest a card's picture is drawn (a card held or offered), and as heavy as one may be on the owner's line. */
const W = 640, H = 320, MOST = 22_000;
const FINAL = join(ROOT, "art-runs/yard-only-skating/final/vigil"), SHEETS = process.env["SHEETS"] ?? "/tmp/cards";
const tries = process.argv.includes("--try") ? (JSON.parse(process.argv[process.argv.indexOf("--try") + 1]!) as object[]) : null;
const draft = tries !== null || process.argv.includes("--draft"), asked = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "new";
const LENSES = 4;

const studio = await openStudio("cards.html", join(SHEETS, ".vite-cache"), "only-skating card pictures");
try {
  const open = async () => {
    const page = await studio.ctx.newPage();
    page.on("pageerror", (e) => console.error(String(e)));
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.error(m.text().slice(0, 600)); });
    await page.goto(studio.url); await page.waitForFunction("window.__cards !== undefined", undefined, { timeout: 120_000 });
    return page;
  };
  const first = await open();
  const all = (await first.evaluate("window.__cards.ids()")) as string[];
  const ids = asked === "all" ? all : asked === "new" ? all.filter((id) => !existsSync(join(FINAL, `card.${id}.webp`))) : asked.split(",");
  const missing = ids.filter((id) => !all.includes(id));
  if (missing.length > 0) throw new Error(`no such card, and no line in covers.ts: ${missing.join(", ")}`);
  type Job = { readonly id: string; readonly name: string; readonly change: object };
  const jobs: Job[] = tries === null ? ids.map((id) => ({ id, name: id, change: {} })) : ids.flatMap((id) => tries.map((change) => ({ id, name: `${id} ${JSON.stringify(change).replace(/["{}]/g, "")}`, change })));
  const urls = new Map<Job, string>(), left = [...jobs];
  await Promise.all(Array.from({ length: Math.min(LENSES, jobs.length) }, async (_, i) => {
    const page = i === 0 ? first : await open();
    for (let job = left.shift(); job !== undefined; job = left.shift()) {
      const { id } = job, t = Date.now();
      const { url, quality } = (await page.evaluate(`window.__cards.draw(${JSON.stringify(id)}, ${W}, ${H}, ${MOST}, ${JSON.stringify(job.change)})`)) as { url: string; quality: number };
      const file = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
      urls.set(job, url);
      if (PAINTED.has(`card.${id}`)) console.log(`${id}: a painting, left alone`);
      else if (!draft) { mkdirSync(FINAL, { recursive: true }); writeFileSync(join(FINAL, `card.${id}.webp`), file); }
      console.log(`${job.name}: ${(file.length / 1000).toFixed(1)} KB at ${quality.toFixed(2)}, ${Date.now() - t} ms`);
    }
  }));
  const sheet = async (name: string, w: number, across: number) => {
    const page = await studio.ctx.newPage();
    await page.setViewportSize({ width: across * (w + 12) + 12, height: 200 });
    await page.setContent(`<body style="margin:6px;background:#1c2129;color:#cfd5dd;font:11px sans-serif;display:flex;flex-wrap:wrap;align-content:flex-start">${jobs.map((job) => `<div style="margin:6px;width:${w}px"><img src="${urls.get(job)}" style="width:${w}px;height:${w / 2}px;display:block"><span style="opacity:.6">${job.name}</span></div>`).join("")}`);
    mkdirSync(SHEETS, { recursive: true }); await page.screenshot({ path: join(SHEETS, `${name}.png`), fullPage: true }); await page.close();
  };
  await sheet("hand", 124, 10); await sheet("held", 400, 4);
} finally {
  await studio.close();
}
