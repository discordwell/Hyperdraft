// node side.ts out.png cols width a.png b.png ...: pictures side by side.
import { launch } from "~/wt/contract/yard/packages/shell/gfx/browser.ts";
import { resolve } from "node:path";
const [out, cols, w, ...files] = process.argv.slice(2);
const b = await launch(); const p = await b.newPage({ viewport: { width: Number(cols) * Number(w), height: 400 } });
const { writeFileSync } = await import("node:fs");
writeFileSync("/tmp/side.html", `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);background:#222;color:#fff;font:14px sans-serif">${files.map((f) => `<figure style="margin:0"><img src="file://${resolve(f)}" style="width:100%"><figcaption>${f}</figcaption></figure>`).join("")}`);
await p.goto("file:///tmp/side.html"); await p.waitForLoadState("load"); await p.screenshot({ path: out!, fullPage: true }); await b.close();
