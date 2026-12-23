// node sheet.mjs OUT.png COLS CELLWIDTH file...: pictures side by side with their names, in one picture.
import { readFileSync } from "node:fs"; import { basename } from "node:path";
const { chromium } = await import((process.env.YARD || "~/Hyperdraft/yard") + "/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright/index.mjs");
const [out, cols, w, ...files] = process.argv.slice(2); const b = await chromium.launch({ executablePath: "~/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell" });
const p = await b.newPage({ viewport: { width: Number(cols) * (Number(w) + 6), height: 600 } });
await p.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;font:14px sans-serif;color:#fff">${files.map((f) => `<div>${basename(f)}<br><img width=${w} src="data:image/png;base64,${readFileSync(f).toString("base64")}"></div>`).join("")}`);
await p.waitForTimeout(300); await p.screenshot({ path: out, fullPage: true }); await b.close();
