// All the outlines side by side beside her, each at the size it has in the fight, with its name and the marks it can carry
// under it, in one picture; and with --check, every foe of every act against the marks that stand for its rules and states.
//
//   node games/moult/tools/outlines.mjs [--out all.png] [--only wood,hasp,king,loy | <id>,<id>] [--blind] [--big]
//
//   --blind   no names and no marks: say what each is        --big, --small   for the drawing of one; for all on one page
//   --marks   a page of the marks alone, large and at 20 px   --check [N]   every fight played N times (12), and what has no mark
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "../../../packages/client/gfx/browser.ts";
import { INK, OUTLINES, lay, piecesOf, tallOf } from "../client/stage/outline.ts";
import { HASP } from "../client/stage/outlines/hasp.ts";
import { KING } from "../client/stage/outlines/king.ts";
import { LOY } from "../client/stage/outlines/loy.ts";
import { WOOD } from "../client/stage/outlines/wood.ts";

const HERE = dirname(fileURLToPath(import.meta.url)), opts = {};
for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].slice(2); opts[k] = process.argv[i + 1]?.startsWith("--") === false ? process.argv[++i] : true; }
const { STYLE, allMarks, check, marksUnder } = await import("./marks-of.mjs");
if (opts.check !== undefined) process.exit(check(opts.check === true ? 12 : Number(opts.check)) === 0 ? 0 : 1);
const PARTS = { wood: WOOD, hasp: HASP, king: KING, loy: LOY };
const only = opts.only?.split(",") ?? ["wood", "hasp", "king", "loy"];
const keys = only.flatMap((o) => (PARTS[o] === undefined ? OUTLINES.filter((k) => k === o || k.startsWith(`${o}/`)) : Object.keys(PARTS[o])));

/** Her height on the page, and the highest a foe is let stand (client/table.tsx). */
const k = opts.big === true ? 1.6 : opts.small === true ? 0.5 : 1, SHE = 409 * k, TOP = 502 * k, ROOF = 554 * k;
const img = (file, type) => `data:image/${type};base64,${readFileSync(join(HERE, "../client/pictures", file)).toString("base64")}`;
const list = keys.map((key) => {
  const { pieces, x0, x1, y0, y1 } = piecesOf(key), high = Math.min(TOP, SHE * tallOf(key.split("/")[0])) / 100;
  // What goes over the window's edge is not seen.
  return { key, pieces, x0, x1, y0, y1: Math.min(y1, ROOF / high), high };
});
const html = `<style>body{margin:0;background:#e9e4d8;font:600 ${15 * k}px sans-serif;color:#20282b}.row{position:relative;display:flex;align-items:flex-end;gap:${26 * k}px;padding:${70 * k}px 20px 0;overflow:hidden;border-bottom:1px solid #b9b2a0}.f{flex:none}.f canvas,.f img{display:block}.n{height:${64 * k}px;max-width:${330 * k}px;margin-top:6px}${STYLE}</style><div id="all"></div>`;
const browser = await launch(), page = await browser.newPage({ viewport: { width: 1728, height: 900 } });
page.on("pageerror", (e) => console.log(e.message));
await page.setContent(html);
if (opts.marks === true) await page.evaluate((all) => { document.body.innerHTML = `<style>body{padding:12px;display:grid;grid-template-columns:repeat(auto-fill,130px);gap:10px;font:500 11px sans-serif}.g{display:grid;grid-template-columns:auto 1fr;gap:4px;align-items:end}.g b,.g i{grid-column:1/3}</style>${all}`; }, allMarks((await import("../client/stage/marks.ts")).MARKED));
else await page.evaluate(({ list, lay, ink, she, SHE, blind, k }) => {
  const draw = (0, eval)(`(${lay})`), all = document.getElementById("all");
  let row = null, used = 1e9;
  for (const o of list) {
    const w = (o.x1 - o.x0) * o.high, h = (o.y1 - o.y0) * o.high, take = Math.max(w, 132 * k) + 26 * k;
    if (used + take > 1690) {
      row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<div class="f"><img src="${she}" style="height:${SHE}px"><div class="n">${blind ? "" : "she"}</div></div>`;
      all.append(row);
      used = 20 + SHE * 0.93 + 26 * k;
    }
    const f = document.createElement("div"), c = document.createElement("canvas"), n = document.createElement("div");
    f.className = "f";
    c.width = w * 2; c.height = h * 2;
    c.style.cssText = `width:${w}px;height:${h}px;margin-bottom:${o.y0 * o.high}px`;
    draw(c.getContext("2d"), o.pieces, ink, o.x0, o.y1, o.high * 2);
    n.className = "n";
    n.innerHTML = blind ? "" : o.under;
    f.append(c, n);
    row.append(f);
    used += take;
  }
}, { list: list.map((o) => ({ ...o, under: `${o.key}${marksUnder(o.key)}` })), lay: String(lay), ink: INK, she: img("hero/idle.webp", "webp"), SHE, blind: opts.blind === true, k });
const out = opts.out ?? join(tmpdir(), "outlines.png");
await page.waitForTimeout(200);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out);
