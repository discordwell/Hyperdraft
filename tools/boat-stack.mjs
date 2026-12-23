// boat-stack.mjs ACT[,ACT...] OUTDIR ID...: paintings of the road one over another, as the page lays them, 1728 wide PNG.
import { createRequire } from "node:module"; import { mkdirSync } from "node:fs";
const YARD = process.env.YARD ?? "~/w/pages-codex/yard"; const { chromium } = (() => { const r = createRequire(YARD + "/packages/shell/package.json"); for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return r(n); } catch {} } })();
const { picture } = await import(`${YARD}/games/mothlight/client/road/skin/pictures/index.ts`); const [acts, out, ...ids] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: true }), p = await b.newPage({ viewport: { width: 1728, height: 898 } });
for (const act of acts.split(",").map(Number)) { const url = (id) => "data:image/svg+xml;base64," + Buffer.from(picture(id, act)).toString("base64"); await p.setContent(`<style>body{margin:0;background:#000}img{position:absolute;inset:0;width:1728px;height:898px}</style>${ids.map((id) => `<img src="${url(id)}">`).join("")}`); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/stack-${act}.png` }); console.log(`${out}/stack-${act}.png`); }
await b.close();
