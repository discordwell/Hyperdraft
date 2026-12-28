// node client/art/hulks.mjs [folder] [names...] : broken ships for a field of wrecks (`client/wreckage.tsx`), broken as they break in a fight
// (`ship-painted/hulls.ts`), into `client/art/hulk`. Once more when the ships have another look. Wants ImageMagick's `convert`.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), shell = join(here, "../../../../packages/shell"), store = join(here, "../../../../node_modules/.pnpm"), out = process.argv[2] ?? join(here, "hulk");
const vite = await import(pathToFileURL(join(dirname(createRequire(join(shell, "package.json")).resolve("vite/package.json")), "dist/node/index.js")).href);
const dist = mkdtempSync(join(tmpdir(), "hulks-"));
await vite.build({ configFile: false, root: here, logLevel: "warn", build: { outDir: dist, target: "es2023", assetsInlineLimit: 1e9, lib: { entry: join(here, "hulks-page.ts"), formats: ["iife"], name: "hulks", fileName: () => "page.js" } } });
const { chromium } = createRequire(join(store, readdirSync(store).filter((d) => d.startsWith("playwright-core@")).at(-1), "node_modules/playwright-core/package.json"))("playwright-core");
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e.message));
await page.setContent("<body></body>");
await page.addScriptTag({ content: readFileSync(join(dist, "page.js"), "utf8") });
mkdirSync(out, { recursive: true });
const only = process.argv.slice(3);
/** Those of the field, and, larger, the two that lie across the way out of an act: she leaves them behind on the page after it. */
const ALL = [...["usualChannels", "picket", "lighter", "bitaxi1", "bitaxi2", "court1", "court2", "court3"].map((kind, i) => ({ name: `${i}`, kind, wide: 900, kept: "800x" })), ...["usualChannels", "properDistance"].map((kind) => ({ name: kind, kind, wide: 1900, kept: "1300x" }))];
for (const { name, kind, wide, kept } of ALL) {
  if (only.length > 0 && !only.includes(name)) continue;
  const url = await page.evaluate(([kind, id, w]) => window.hullPicture({ kind, id, wreck: true, hurt: 1 }, w, w * 0.7), [kind, `hulk${name}`, wide]);
  const file = join(out, `${name}.webp`);
  writeFileSync(file, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  execFileSync("convert", [file, "-trim", "+repage", "-resize", kept, "-quality", "82", file]);
}
await browser.close();
