// node client/art/dock.mjs [folder] [scale] [names...]: builds the station and the craft of a dock (`dock-things.js`) in a
// browser and takes their pictures into `client/art/dock`. A scale of 0.5 is a quick look. The bags of
// blood and what lies in a wreck field (`wreck-things.js`) go to `client/art/deed`.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), store = join(here, "../../../../node_modules/.pnpm");
const [out = join(here, "dock"), scale = "1", ...only] = process.argv.slice(2), k = Number(scale);
const CRAFT = ["hauler", "needle", "clinic", "passenger", "tanker"];
const FINDS = ["keel", "tank", "larder", "surgery", "logbook", "beacon"], DEEDS = new Set(["bags", ...FINDS]);
const names = only.length > 0 ? only : ["port", "port-lit", "collar-back", "collar-front", ...CRAFT, ...CRAFT.map((c) => `${c}-slim`), "station", ...DEEDS];
const the = (name) => join(store, readdirSync(store).filter((d) => d.startsWith(`${name}@`)).at(-1), "node_modules", name);

const { rolldown } = await import(pathToFileURL(join(the("rolldown"), "dist/index.mjs")).href);
const { output } = await (await rolldown({ input: join(here, "dock-things.js"), resolve: { alias: { three: the("three") } }, logLevel: "silent" })).generate({ format: "iife", name: "dock" });
const { chromium } = createRequire(join(the("playwright-core"), "package.json"))("playwright-core");
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.setDefaultTimeout(900_000);
page.on("pageerror", (e) => console.error(e.message));
await page.setContent("<body></body>");
await page.addScriptTag({ content: output[0].code });
mkdirSync(out, { recursive: true });
for (const name of names) {
  const url = await page.evaluate(([name, k]) => window.take(name, { k, q: name === "station" ? 0.8 : 0.86, ...(k < 1 ? { sky: 24, suns: 4 } : {}) }), [name, k]);
  writeFileSync(out !== join(here, "dock") || !DEEDS.has(name) ? join(out, `${name}.webp`) : join(here, `deed/${{ bags: "blood", surgery: "room" }[name] ?? name}.webp`), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  console.log(name);
}
await browser.close();
