// boat-draw.mjs ID[,ID...] ACT[,ACT...] OUTDIR: the road's paintings alone, as Chrome draws them, OUTDIR/ID-ACT.jpg, 1200 wide. A painting with a clear ground lies on grey.
import { createRequire } from "node:module"; import { mkdirSync } from "node:fs";
const YARD = process.env.YARD ?? "~/w/pages-codex/yard"; const { chromium } = (() => { const r = createRequire(YARD + "/packages/shell/package.json"); for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return r(n); } catch {} } })();
const { picture } = await import(`${YARD}/games/mothlight/client/road/skin/pictures/index.ts`);
const [ids, acts, out] = [process.argv[2].split(","), (process.argv[3] ?? "1").split(",").map(Number), process.argv[4] ?? "/tmp/boat"]; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: true }), p = await b.newPage({ viewport: { width: 1200, height: 900 } });
for (const id of ids) for (const act of acts) { const svg = picture(id, act), v = /viewBox="([^"]*)"/.exec(svg)[1].split(" ").map(Number); await p.setViewportSize({ width: 1200, height: Math.round((1200 * v[3]) / v[2]) }); await p.setContent(`<style>body{margin:0;background:#556}svg{display:block;width:100vw}</style>${svg}`); await p.screenshot({ path: `${out}/${id}-${act}.jpg`, type: "jpeg", quality: 85 }); console.log(`${out}/${id}-${act}.jpg`, Math.round(svg.length / 1024) + " KB"); }
await b.close();
