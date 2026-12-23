import { createRequire } from "node:module"; import { homedir } from "node:os";
const req = createRequire(process.env.YARD + "/packages/shell/package.json"); let c; for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { c = req(n).chromium; break; } catch {} }
const b = await c.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1500, height: 900 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text()));
await p.goto("file://" + homedir() + "/moth-tools/lab/pip.html"); await p.waitForFunction(() => window.done === true, null, { timeout: 90000 });
const [w, h] = await p.evaluate(() => { const c = document.querySelector("canvas"); return [c.width, c.height]; }); await p.setViewportSize({ width: w, height: h }); await p.screenshot({ path: homedir() + "/moth-tools/lab/pip.png" }); await b.close();
