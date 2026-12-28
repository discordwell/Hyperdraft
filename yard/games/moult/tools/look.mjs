// The built page at one moment, pressed and photographed without a graphics card, in a few seconds an order.
//
//   node games/moult/tools/look.mjs SAVE.json|- 1500x811|844x390f OUT.jpg "word Continue" "shot" "press X,Y" "point X,Y" "what X,Y" "key e" "js CODE"
//
// SAVE is a save as the page's `loadSave` takes it, or a player's kept/NNN.json (yard/tools/hands), its whole storage; - is a page nobody has opened.
// `f` after the size is a phone and its finger. `shot` writes OUT-1.jpg, OUT-2.jpg and so on, and the end of it OUT.jpg. DIST=folder: another build than
// packages/shell/dist/moult. A build puts its folder there as the last thing it does: wait for the command to end.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const yard = new URL("../../../", import.meta.url);
const { chromium } = await import(new URL("packages/shell/node_modules/@playwright/test/index.mjs", yard).href), { serve } = await import(new URL("packages/shell/gfx/serve.ts", yard).href);
const [save, size, out, ...orders] = process.argv.slice(2), phone = size.endsWith("f"), [w, h] = size.replace("f", "").split("x").map(Number);
const site = await serve(0, process.env.DIST ?? fileURLToPath(new URL("packages/shell/dist/moult", yard)));
// Without a graphics card it is ten times as fast like this: the game's own painter then draws the fight (client/stage/flat.ts).
const browser = await chromium.launch({ channel: "chromium", args: ["--disable-gpu", "--disable-software-rasterizer"] });
const context = await browser.newContext({ viewport: { width: w, height: h }, ...(phone ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) }), page = await context.newPage();
page.on("pageerror", (e) => console.log("ERROR", e.message.split("\n")[0]));
const kept = save === "-" ? null : JSON.parse(readFileSync(save, "utf8")), whole = kept !== null && !("screen" in kept) && Object.keys(kept).some((k) => k.startsWith("yard."));
if (whole) await page.addInitScript((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, kept);
const idle = async () => {
  for (let i = 0; i < 60 && !(await page.evaluate(() => window.__yard.idle())); i++) await page.waitForTimeout(100);
  await page.waitForTimeout(400);
};
await page.goto(`${site.url.replace(/\/$/, "")}/index.html?hooks=1`);
await page.waitForFunction(() => window.__yard !== undefined);
await page.waitForTimeout(1500);
if (kept !== null && !whole) await page.evaluate((x) => window.__yard.loadSave(x), kept);
await idle();
const under = ([x, y]) => document.elementsFromPoint(x, y).slice(0, 5).map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""} ${[...e.attributes].filter((t) => t.name.startsWith("data-")).map((t) => `${t.name}=${t.value}`).join(" ")}`).join("\n");
let n = 0;
for (const order of orders) {
  const [verb, a = ""] = order.split(/ (.*)/s), [x, y] = a.split(",").map(Number);
  if (verb === "press") { await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); await idle(); }
  else if (verb === "word") { await page.getByText(a, { exact: false }).first().click(); await idle(); }
  else if (verb === "point") { await page.mouse.move(x, y, { steps: 5 }); await page.waitForTimeout(1200); }
  else if (verb === "key") { await page.keyboard.press(a); await idle(); }
  else if (verb === "what") console.log(await page.evaluate(under, [x, y]));
  else if (verb === "js") console.log(JSON.stringify(await page.evaluate(a)));
  else if (verb === "shot") await page.screenshot({ path: out.replace(".jpg", `-${++n}.jpg`), type: "jpeg", quality: 88 });
  else console.log(`what is "${order}"?`);
}
await page.screenshot({ path: out, type: "jpeg", quality: 88 });
await browser.close();
process.exit(0);
