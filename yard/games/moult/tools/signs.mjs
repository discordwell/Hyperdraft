// The signs of the bestiary (client/signs/), side by side at 24 px and large, on the vellum and on the gold. Look at the small ones first.
//
//   node games/moult/tools/signs.mjs --out all.png [--only id,id] [--beside picture.png] [--big 96] [--zoom]
import { readFileSync } from "node:fs";
import { launch } from "../../../packages/client/gfx/browser.ts";
import { SIGNS } from "../client/signs/signs.ts";

const opts = {};
for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i].slice(2); opts[k] = process.argv[i + 1]?.startsWith("--") === false ? process.argv[++i] : true; }
const ids = opts.only?.split(",") ?? Object.keys(SIGNS), big = Number(opts.big ?? 96);
const svg = (id, px) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" style="overflow:visible;flex:none;--e:${px > 59 ? 4.5 : px > 39 ? 6 : px > 27 ? 7 : 8}">${SIGNS[id]}</svg>`;
const beside = opts.beside === undefined ? "" : `<img src="data:image/png;base64,${readFileSync(opts.beside).toString("base64")}" style="float:right;height:430px;margin:0 0 16px 20px">`;
const row = (ground, px) => `<div style="background:${ground};padding:12px 16px;display:flex;flex-wrap:wrap;gap:${opts.zoom ? 8 : 14}px;overflow:hidden">${ids.map((id) => svg(id, px)).join("")}</div>`;
const VELLUM = "#eddcb8", GOLD = "#d9a441";
const browser = await launch(), page = await browser.newPage({ viewport: { width: opts.zoom ? 560 : 1728, height: 400 }, deviceScaleFactor: 1 });
await page.setContent(`<body style="margin:0;background:${VELLUM};color:#2b1c13;font:12px sans-serif">${beside}${row(VELLUM, 24)}${row(GOLD, 24)}${opts.zoom ? "" : row(VELLUM, 20)}
${opts.zoom ? "" : `<div style="display:flex;flex-wrap:wrap;gap:20px 24px;clear:both;padding:16px">${ids.map((id) => `<div style="text-align:center">${svg(id, big)}<br>${id}</div>`).join("")}</div>${row(GOLD, big)}`}`);
await page.screenshot({ path: opts.out, fullPage: true });
await browser.close();
console.log(`${ids.length} signs, ${Math.round(Object.values(SIGNS).join("").length / 1024)} KB: ${opts.out}`);
