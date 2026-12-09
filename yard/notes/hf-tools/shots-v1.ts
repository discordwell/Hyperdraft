// Photographs frames of the first game's client as its facts step loads them: node shots-v1.ts <yard> <port> <out> <size> <frame id>...
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [yard, portS, out, size, ...ids] = process.argv.slice(2);
const { launch, FROZEN_PAGE } = await import(join(yard!, "packages/client/gfx/browser.ts"));
const { serve } = await import(join(yard!, "packages/client/gfx/serve.ts"));
const { readFrames, CLIENT_FRAMES } = await import(join(yard!, "packages/client/gfx/frames.ts"));
const { loadFrame } = await import(join(yard!, "loops/facts.ts"));
const [w, h] = size!.split("x").map(Number);
const browser = await launch();
const server = await serve(Number(portS), undefined, join(yard!, "packages/client/dist/"));
const page = await (await browser.newContext({ viewport: { width: w!, height: h! }, deviceScaleFactor: 1 })).newPage();
await page.goto(`${server.url}${FROZEN_PAGE}`);
await page.evaluate("window.__yard.ready()");
const frames = readFrames([join(yard!, "loops/frames.jsonl"), CLIENT_FRAMES]);
mkdirSync(out!, { recursive: true });
for (const id of ids) {
  const f = frames.find((x: { id: string }) => x.id === id);
  if (!f) { console.log(`no frame ${id}`); continue; }
  await loadFrame(page, f, { width: w!, height: h! });
  writeFileSync(join(out!, `${id.replaceAll("/", "_")}@${size}.png`), await page.screenshot());
  console.log("shot", id);
}
await browser.close(); server.close();
