// Draws the board parts' pictures, each the thing itself (../partkit.ts) by its row in ../partshots.ts, and the dark
// gods' gifts, each held out in their hands, by its row in ../giftshots.ts (`gift_<blessing>`), and what a part stands on
// the stage or in a Stash, cut out (../machine.ts `thing.chipper`, for a page with no 3D; ../hideshots.ts).
//
//   node games/only-skating/client/skin/render/parts.ts <key,key,... | new | all> [--draft]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/relic.<key>.webp, which the client's build picks up by itself, and one
// sheet to look at, /tmp/parts/sheet.png: every part asked for, as large as it is offered and as small as the run bar has
// it, on the bar's own dark. `new` is every part with no picture yet; --draft writes the sheet alone. PARTS_OUT and
// PARTS_SHEET name other folders for the two.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, openStudio } from "./studio.ts";

/** Twice the largest a part's picture is drawn (where one is offered at the desk). */
const SIZE = 320, MOST = 14_000;
/** A thing of a Stash stands larger, a third of its hole wide. */
const LARGE = { size: 480, most: 24_000 } as const;
/** The frame's things lie across half a page and more. */
const WIDE = { size: 1400, most: 60_000 } as const, FRAME = /^thing\.(her_board|wall|plinth|brass_plate)$/;
/** The kerb's two pieces go the width of half a page, the tail stands as large as the way on after a loss. */
const LENGTH = { size: 1728, most: 60_000 } as const, TAIL = { size: 660, most: 30_000 } as const;
const large = (id: string) => (/^thing\.kerb_(iron|stone)$/.test(id) ? LENGTH : id === "thing.kerb_tail" ? TAIL : FRAME.test(id) ? WIDE : /^thing\.(hide|hang)_/.test(id) ? LARGE : { size: SIZE, most: MOST });
/** The file a picture is kept in: a part's by its key, a cut-out's by its own name. */
const fileOf = (id: string): string => `${id.includes(".") ? id : `relic.${id}`}.webp`;
const FINAL = process.env["PARTS_OUT"] ?? join(ROOT, "art-runs/yard-only-skating/final/vigil"), SHEETS = process.env["PARTS_SHEET"] ?? "/tmp/parts";
const draft = process.argv.includes("--draft"), asked = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "new";

const studio = await openStudio("parts.html", `${SHEETS}/.vite-cache`, "only-skating part pictures");
try {
  const page = await studio.ctx.newPage();
  page.on("pageerror", (e) => console.error(String(e)));
  page.on("console", (m) => { if (m.type() === "error") console.error(m.text().slice(0, 600)); });
  await page.goto(studio.url); await page.waitForFunction("window.__parts !== undefined", undefined, { timeout: 120_000 });
  const all = (await page.evaluate("window.__parts.ids()")) as string[];
  const ids = asked === "all" ? all : asked === "new" ? all.filter((id) => !existsSync(join(FINAL, fileOf(id)))) : asked.split(",");
  const cells: string[] = [];
  for (const id of ids) {
    if (!all.includes(id)) throw new Error(`no such part: ${id}`);
    const url = (await page.evaluate(`window.__parts.draw(${JSON.stringify(id)}, ${large(id).size}, ${large(id).most})`)) as string;
    const file = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    if (!draft) { mkdirSync(FINAL, { recursive: true }); writeFileSync(join(FINAL, fileOf(id)), file); }
    console.log(`${id}: ${(file.length / 1000).toFixed(1)} KB`);
    cells.push(`<div style="margin:6px;width:200px;display:flex;align-items:end;gap:8px"><img src="${url}" width=160 height=160 style="object-fit:contain"><img src="${url}" width=24 height=24 style="border-radius:50%"></div>`);
  }
  await page.setViewportSize({ width: 8 * 212 + 12, height: 200 });
  await page.setContent(`<body style="margin:6px;background:#1c2129;display:flex;flex-wrap:wrap;align-content:flex-start">${cells.join("")}</body>`);
  mkdirSync(SHEETS, { recursive: true }); await page.screenshot({ path: join(SHEETS, "sheet.png"), fullPage: true });
} finally {
  await studio.close();
}
