// node client/first/bake.mjs <built site> [ink] : her as she lies on the title at the first moment, on nothing. She stands in the page before its script has come (first.tsx), so this is run again whenever she looks otherwise there: a test says so when what she is made of has changed (made-of.ts).
// Writes her.webp, her body with its doors open; work.webp, what is about her there besides, her containers and her hands at work with two of them; load.webp, her containers as they stand on the first page of a run,
// where she is small; and her.json: where each lies in her painting, in its dots.
// With `ink` it is she in the ink dress, and all of it goes into ink/ (`look/dress.ts`).
// In ink the hand that sets a container down is left out of work.webp, with all above the upper row of containers: its arm is on another layer, and a hand without one stood there for a moment.
// CHROME names the browser. Needs no graphics card.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = process.argv[2], ink = process.argv[3] === "ink", own = dirname(fileURLToPath(import.meta.url)), here = ink ? join(own, "ink") : own, store = resolve(own, "../../../../node_modules/.pnpm");
// What she is in numbers goes by the dress too, and that is read from the address.
if (ink) globalThis.location = new URL("http://bake/?dress=ink");
const { FLANK } = await import("../../look/flank.ts"), { madeOf } = await import("./made-of.ts");
if (!site) throw new Error("Which folder is the built site in?");
const kit = readdirSync(store).filter((d) => d.startsWith("playwright-core@")).sort().at(-1);
const { chromium } = createRequire(join(store, kit, "node_modules/playwright-core/package.json"))("playwright-core");
const types = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };
const server = createServer((q, r) => { const f = join(site, decodeURIComponent(q.url.split("?")[0])); if (!existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox", "--ignore-gpu-blocklist"] });
/** So wide each file is, and so many bytes its colours have; its outline comes to them. */
/* the pen lines of the comic need more */ const FILES = { her: { wide: 1400, bytes: ink ? 44_000 : 16_000 }, work: { wide: 900, bytes: 12_000 }, load: { wide: 360, bytes: 2_500 } };
const page = await browser.newPage({ viewport: { width: 1728, height: 934 } });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?still=1&dress=${ink ? "ink" : "plum"}`);
await page.waitForFunction(() => (document.documentElement.dataset.dress === "ink" || document.querySelector('canvas[data-cranes="here"]') !== null) && document.querySelector("#hf-under[data-first]") === null, null, { timeout: 120_000 });
await page.waitForTimeout(3000);
await page.addStyleTag({ content: "html, body, #hf-under { background: none !important; } #root, .hf-water, .hf-sheet, .hf-hold, .hf-first, .hf-fire { display: none !important; } .bare .hf-front { display: none !important; }" });
const shots = mkdtempSync(join(tmpdir(), "first-")), at = (name) => join(shots, `${name}.png`), convert = (...how) => execFileSync("convert", how, { encoding: "utf8" });
await page.screenshot({ path: at("all"), omitBackground: true });
// No hand is seen from here on, and each container stands in its own cubicle; then a hand has every one, and what a hand has is not drawn in her.
for (const [name, away] of [["own", 0], ["her", 40]]) {
  await page.evaluate(async (away) => { document.body.classList.add("bare"); await globalThis.her.tell({ stands: Object.fromEntries(Array.from({ length: away }, (_, n) => [`box:${n}`, null])) }); }, away);
  await page.waitForTimeout(500);
  await page.screenshot({ path: at(name), omitBackground: true });
}
const [a, b] = await page.evaluate(() => ["cubicle:0", "cubicle:16"].map((id) => globalThis.her.place(id, true)));
await browser.close(); server.close();
// What is about her: every dot that is another one with it than without it.
for (const [whole, name] of [["all", "work"], ["own", "load"]]) {
  convert(...[whole, "her"].flatMap((name) => ["(", at(name), "-background", "black", "-flatten", ")"]), "-compose", "difference", "-composite", "-separate", "-evaluate-sequence", "max", "-threshold", "1.5%", "-morphology", "dilate", "square:1", at("where"));
  convert(at(whole), "(", "+clone", "-alpha", "extract", at("where"), "-compose", "multiply", "-composite", ")", "-alpha", "off", "-compose", "copyopacity", "-composite", at(name));
}
// `place` says where a container stands there.
const [A, B] = [0, 16].map((n) => { const { x, y, high } = FLANK.bays.cubicles[n]; return { x, y: y + (high - FLANK.bays.box.high) / 2 }; }), k = (a.x - b.x) / (A.x - B.x), dots = (n) => Math.round((n / k) * 10) / 10;
const cuts = Object.fromEntries(Object.entries(FILES).map(([name, { wide, bytes }]) => {
  const [w, h, x, y] = convert(at(name), "-alpha", "extract", "-threshold", "1%", "-format", "%@", "info:").trim().split(/[x+]/).map(Number), file = join(here, `${name}.webp`);
  // The upper row begins where the first container of it does, at the left, where no hand is.
  const over = ink && name === "work" ? +convert(at(name), "-crop", `${Math.round(0.4 * w)}x${h}+${x}+${y}`, "+repage", "-alpha", "extract", "-threshold", "1%", "-format", "%@", "info:").trim().split("+").at(-1) - 2 : 0;
  convert(at(name), "-crop", `${w}x${h}+${x}+${y}`, "+repage", ...(over > 0 ? ["(", "+clone", "-alpha", "extract", "-fill", "black", "-draw", `rectangle 0,0 ${w},${over}`, ")", "-alpha", "off", "-compose", "copyopacity", "-composite"] : []), "-resize", `${wide}x>`, "-define", `webp:target-size=${bytes}`, "-define", "webp:pass=6", "-define", "webp:method=6", "-define", "webp:alpha-quality=50", file);
  console.log(`${name}.webp ${statSync(file).size} bytes, ${w} by ${h} on the page`);
  return [name, { x: Math.round((A.x + (x - a.x) / k) * 10) / 10, y: Math.round((A.y + (y - a.y) / k) * 10) / 10, w: dots(w), h: dots(h) }];
}));
rmSync(shots, { recursive: true });
writeFileSync(join(here, "her.json"), `${JSON.stringify({ made: madeOf(), cuts })}\n`);
