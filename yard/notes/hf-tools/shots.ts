// Photographs frames of a shell game as the camera does: node shots.ts <yard> <game> <port> <out dir> <frame id>...
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [yard, game, portS, out, ...ids] = process.argv.slice(2);
const { launch } = await import(join(yard!, "packages/shell/gfx/browser.ts"));
const { serve } = await import(join(yard!, "packages/shell/gfx/serve.ts"));
const { pageFrames } = await import(join(yard!, "packages/shell/gfx/frames.ts"));
const { loadFrame } = await import(join(yard!, "loops/facts.ts"));
const browser = await launch();
const server = await serve(Number(portS), join(yard!, "packages/shell/dist", game!) + "/");
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(`${server.url}index.html?hooks=1&frozen=1`);
await page.evaluate("window.__yard.ready()");
const frames = await pageFrames(page);
mkdirSync(out!, { recursive: true });
for (const id of ids) {
  const f = frames.find((x: { id: string }) => x.id === id);
  if (!f) { console.log(`no frame ${id}`); continue; }
  await loadFrame(page, f, { width: 1440, height: 900 });
  await page.evaluate("window.__yard.settled()");
  writeFileSync(join(out!, `${id}.png`), await page.screenshot());
  console.log(id, JSON.stringify(await page.evaluate("(() => { const p = window.__yard.stage(); return p && { t: p.t, acting: p.acting, figs: p.figures.map((x) => x.id + ':' + x.pose + '@' + Math.round(x.x)) }; })()")));
}
await browser.close(); server.close();
