// Draws the pictures a run opens on (client/skin/stills.ts) to client/pictures/ and the cover to cover.webp, with Pip alone for the pages.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "../../packages/shell/node_modules/@playwright/test/index.mjs";
import { build } from "../../packages/shell/node_modules/vite/dist/node/index.js";

const here = import.meta.dirname;
const [{ output }] = [await build({
  configFile: false, logLevel: "error", root: join(here, "../../packages/shell"),
  resolve: { dedupe: ["react", "react-dom", "three"] }, define: { "process.env.NODE_ENV": '"production"' },
  build: { write: false, minify: false, lib: { entry: join(here, "client/skin/stills.ts"), formats: ["iife"], name: "Stills" } },
})].flat();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on("pageerror", (error) => { throw error; });
  await page.addScriptTag({ content: output.find((o) => o.type === "chunk").code });
  for (const id of await page.evaluate(() => Stills.stills)) {
    const url = await page.evaluate((key) => {
      const canvas = document.body.appendChild(document.createElement("canvas"));
      canvas.style.cssText = `position:absolute;inset:0;width:${{ cover: "1440px", pip: "1080px", sea: "2000px" }[key] ?? "1600px"};height:900px`;
      const drawn = Stills.drawStill(key, canvas);
      canvas.remove();
      return drawn;
    }, id);
    await writeFile(join(here, id === "cover" ? "cover.webp" : `client/pictures/${id}.webp`), Buffer.from(url.split(",")[1], "base64"));
  }
} finally {
  await browser.close();
}
