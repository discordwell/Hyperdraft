// node ears.mjs <out dir> <what>...: hears beds and sounds in headless Chrome, two cores at the most, and writes down what
// is there. `bed:<id>[@from]` a bed whole, with its seam and a close look; `all[:id,id]` every bed's numbers;
// `sheet:<id,id#take>[/cols[/secs]]` sounds side by side; `wav:<id>[#take]` a wav; `levels:<id>`; `total` seconds of sound drawn at the first press; `mix:<bed>/<from>/<secs>/<ms sound,...>`.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pnpm = join(here, "../../../../../node_modules/.pnpm");
const { chromium } = await import(pathToFileURL(join(pnpm, readdirSync(pnpm).find((d) => d.startsWith("playwright-core@")), "node_modules/playwright-core/index.mjs")).href);
const [dir, ...asks] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const page0 = resolve(dir, "look.html");
execFileSync("node", [join(here, "build.mjs"), "look.ts", page0], { stdio: "inherit" });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1728, height: 934 } });
page.on("console", (m) => console.log("page:", m.text()));
page.on("pageerror", (e) => console.log("page error:", e.message));
await page.goto(pathToFileURL(page0).href);
const shot = async (name) => writeFileSync(join(dir, `${name.replaceAll(/[^\w.-]/g, "_")}.png`), Buffer.from((await page.evaluate(() => document.querySelector("canvas").toDataURL())).split(",")[1], "base64"));
for (const ask of asks) {
  const [what, rest = ""] = ask.split(/:(.*)/s);
  if (what === "bed") {
    const [id, from = "20"] = rest.split("@");
    console.log(id, JSON.stringify(await page.evaluate(([i, f]) => window.hear(i, f), [id, Number(from)])));
    await shot(`bed.${id}`);
  } else if (what === "all") for (const id of rest === "" ? await page.evaluate(() => window.beds()) : rest.split(",")) console.log(id, JSON.stringify((await page.evaluate((i) => window.all([i]), id))[id]));
  else if (what === "sheet") {
    const [ids, cols = "4", secs = "0"] = rest.split("/");
    const list = ids === "" ? (await page.evaluate(() => window.ids())).map((s) => s.split(" ")[0]) : ids.split(",");
    for (const [id, n] of Object.entries(await page.evaluate(([a, c, s]) => window.sheet(a, c, s), [list, Number(cols), Number(secs)]))) console.log(id, JSON.stringify(n));
    await shot(`sheet.${list[0]}`);
  } else if (what === "total") console.log("total", (await page.evaluate(() => window.secs())).toFixed(1), "s", (await page.evaluate(() => window.ids())).length, "sounds");
  else if (what === "wav") writeFileSync(join(dir, `${rest}.wav`), Buffer.from(await page.evaluate(([i, v]) => window.wav(i, Number(v ?? 0)), rest.split("#")), "base64"));
  else if (what === "levels") console.log(rest, JSON.stringify(await page.evaluate((i) => window.levels(i), rest)));
  else if (what === "mix") {
    const [id, from, secs, turn] = rest.split("/");
    console.log(id, JSON.stringify(await page.evaluate((a) => window.mixdown(...a), [id, Number(from), Number(secs), turn.split(",").map((s) => [Number(s.split(" ")[0]), s.split(" ")[1]])])));
    await shot(`mix.${id}`);
  }
}
await browser.close();
