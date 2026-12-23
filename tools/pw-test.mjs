import { createRequire } from "node:module";
const { chromium } = await import((process.env.YARD || "~/Hyperdraft/yard") + "/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright/index.mjs");
const b = await chromium.launch({ headless: true, executablePath: "~/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell", args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage(); await p.setContent("<h1>hello</h1>"); await p.screenshot({ path: process.argv[2] }); console.log("ok", await p.innerText("h1")); await b.close();
