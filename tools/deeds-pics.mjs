// node deeds-pics.mjs OUTDIR id:act...: the road's paintings as PNG, 864 wide, from this checkout's code (YARD).
import { writeFileSync } from "node:fs";
const Y = process.env.YARD; const { picture } = await import(Y + "/games/mothlight/client/road/skin/pictures/index.ts");
const { chromium } = await import(Y + "/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright/index.mjs");
const [out, ...ids] = process.argv.slice(2); const b = await chromium.launch({ executablePath: "~/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell" });
const p = await b.newPage({ viewport: { width: 1152, height: 599 } });
for (const i of ids) { const [id, act, more] = i.split(":"); const svg = picture(id, Number(act), more); await p.setContent(`<body style="margin:0;background:#000">${svg.replace("<svg ", '<svg width="1152" height="599" ')}`); await p.screenshot({ path: `${out}/${id}-${act}${more ?? ""}.png` }); }
await b.close();
