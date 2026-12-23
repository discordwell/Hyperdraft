// node client/first/bake.mjs <built site> : her as she lies on the title, without her hands, on nothing. It stands in the page before its script has come (first.tsx).
// Writes her.webp, and her.json: where it lies, in shares of her length from the middle of her place. CHROME names the browser. Needs no graphics card.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = process.argv[2], here = dirname(fileURLToPath(import.meta.url)), store = resolve(here, "../../../../node_modules/.pnpm");
if (!site) throw new Error("Which folder is the built site in?");
const kit = readdirSync(store).filter((d) => d.startsWith("playwright-core@")).sort().at(-1);
const { chromium } = createRequire(join(store, kit, "node_modules/playwright-core/package.json"))("playwright-core");
const types = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };
const server = createServer((q, r) => { const f = join(site, decodeURIComponent(q.url.split("?")[0])); if (!existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox", "--ignore-gpu-blocklist"] });
// A window of 1665 by 900 is the page's own size: a pixel of the page is one of the window.
const [W, H] = [1665, 900], page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?still=1`);
await page.waitForFunction(() => document.querySelector(".hf-her")?.dataset.here === "true", null, { timeout: 120_000 });
await page.waitForTimeout(3000);
await page.addStyleTag({ content: "html, body, #hf-under { background: none !important; } #root, .hf-water, .hf-sheet, .hf-hold, .hf-front, .hf-first { display: none !important; }" });
const whole = join(tmpdir(), `first-${process.pid}.png`);
await page.screenshot({ path: whole, omitBackground: true });
await browser.close(); server.close();
// Where title.tsx puts her: between 222 and 104 from the foot, 0.37 of her length high (ship/her.ts).
const long = (H - 104 - 222) / 0.37, mid = [W / 2, (222 + H - 104) / 2];
const [w, h, x, y] = execFileSync("convert", [whole, "-alpha", "extract", "-threshold", "3%", "-format", "%@", "info:"], { encoding: "utf8" }).trim().split(/[x+]/).map(Number);
execFileSync("convert", [whole, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-quality", "62", "-define", "webp:alpha-quality=70", "-define", "webp:method=6", join(here, "her.webp")]);
const share = (n) => Math.round((n / long) * 1e4) / 1e4;
writeFileSync(join(here, "her.json"), `${JSON.stringify({ x: share(x - mid[0]), y: share(y - mid[1]), w: share(w), h: share(h) })}\n`);
console.log(`her.webp ${statSync(join(here, "her.webp")).size} bytes, ${w} by ${h}`);
