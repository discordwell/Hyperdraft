// node crop.mjs OUT.png COLS X Y W H ZOOM file...: the same part of each picture, side by side with their names.
import { readFileSync } from "node:fs"; import { basename } from "node:path";
const { chromium } = await import((process.env.YARD || "~/w/foes/yard") + "/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright/index.mjs");
const [out, cols, x, y, w, h, z, ...files] = process.argv.slice(2).map((v, i) => (i >= 1 && i <= 6 ? Number(v) : v)); const b = await chromium.launch({ executablePath: "~/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell" });
const p = await b.newPage({ viewport: { width: Math.ceil(cols * (w * z + 6)), height: 600 } });
await p.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w * z}px);gap:6px;font:12px sans-serif;color:#fff">${files.map((f) => `<div>${basename(f).slice(0, -4)}<div style="width:${w * z}px;height:${h * z}px;overflow:hidden;position:relative"><img style="position:absolute;left:${-x * z}px;top:${-y * z}px;zoom:${z}" src="data:image/png;base64,${readFileSync(f).toString("base64")}"></div></div>`).join("")}`);
await p.evaluate((k) => { for (const i of document.images) { i.style.zoom = ""; i.style.width = i.naturalWidth * k + "px"; } }, z);
await p.waitForTimeout(300); await p.screenshot({ path: out, fullPage: true }); await b.close();
