// The sheet of a person: his paintings' idle, attack and hit in a row, and under them the figure the stage makes of him in
// the same three moments, the same size, in the fight's own light.
//
//   node packages/client/scripts/person-sheet.ts <out folder> big_sal [ragman ...]
//
// It writes <id>.png (the sheet), turn-<id>.png (him from the sides), flat-<id>.png (the standing
// painting in the same light) and film-<id>.png (his blows and a blow he takes, frame
// by frame). The client must have been built once, for the art in public/art.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import type { Shot } from "./person-sheet-page.ts";
import { artManifest, initAssets } from "../src/shared/assets/resolve.ts";

const client = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [out = "sheets", ...ids] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const page0 = '<!doctype html><title>wait</title><script type="module" src="/scripts/person-sheet-page.ts"></script>';
const server = await createServer({
  configFile: false,
  root: client,
  logLevel: "error",
  server: { port: Number(process.env["YARD_SHEET_PORT"] ?? 9727), host: "127.0.0.1", hmr: false, watch: null, fs: { strict: false } },
  plugins: [{ name: "sheet", configureServer: (s) => void s.middlewares.use("/sheet", (_q, r) => r.setHeader("content-type", "text/html").end(page0)) }],
});
await server.listen();
const url = server.resolvedUrls!.local[0]!;
await initAssets((await import("@yard/content-noir")).noir.content, async () => null, async () => (await fetch(`${url}art/B/manifest.json`)).json());
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("page:", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text().slice(0, 1500)));
await page.goto(`${url}sheet`);
await page.waitForFunction(() => document.title === "ready", null, { timeout: 120_000 });
for (const id of ids) {
  const poses = artManifest()?.characters[id]?.poses ?? ["idle", "attack", "hit"];
  const attack = poses.find((p) => /^attack1?$/.test(p)) ?? "idle";
  const three = ["idle", attack, "hit"];
  const sheets: Record<string, Shot[][]> = {
    // The same three as the standing painting alone, to tell what the body adds from what the light does (first, while no body is loaded).
    [`flat-${id}`]: [three.map((pose) => ({ pose, since: 0, flat: true }))],
    [id]: [three.map((pose) => ({ pose, since: 0, paint: true })), [{ pose: "idle", since: 9, now: 1.9 }, { pose: attack, since: 0.45 }, { pose: "hit", since: 0.12 }]],
    [`turn-${id}`]: three.map((pose) => [-0.7, -0.35, 0, 0.35, 0.7].map((turn) => ({ pose, since: 9, turn }))),
    [`film-${id}`]: poses.filter((p) => p !== "idle").map((pose) => (pose === "hit" || pose === "defeat" ? [0, 0.06, 0.14, 0.24, 0.5] : [0, 0.02, 0.05, 0.12, 0.45]).map((since) => ({ pose, since }))),
  };
  for (const [name, rows] of Object.entries(sheets)) {
    if (process.env["ONLY"] !== undefined && !name.startsWith(process.env["ONLY"])) continue;
    const png = await page.evaluate(([a, b]) => (globalThis as unknown as { draw: (a: string, b: unknown) => Promise<string> }).draw(a, b), [id, rows] as const);
    writeFileSync(join(out, `${name}.png`), Buffer.from(png.slice(png.indexOf(",") + 1), "base64"));
    console.log(join(out, `${name}.png`));
  }
}
await browser.close();
await server.close();
