/**
 * Paints the empty land by day, as it is seen in a wide window and on a phone, into frontend/public/minecraft/land*.webp:
 * it stands on the table until the browser has built and lit its own.
 *   node scripts/minecraft-art/land.mjs      (NODE_PATH: where `playwright` is found)
 */
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const scene = join(root, 'frontend/src/table/games/minecraft/scene');
const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const vite = createRequire(join(root, 'frontend/package.json')).resolve('vite');
const { build } = createRequire(vite)('esbuild');

const bundle = async (o) => (await build({ bundle: true, format: 'esm', write: false, define: { 'import.meta.url': 'location.href' }, ...o })).outputFiles[0].text;
const page = await bundle({ stdin: { resolveDir: scene, loader: 'ts', contents: `
  import { Stage } from './stage'; import { PAINTED, placesOf } from './places';
  window.paint = async (which) => {
    const { w, h, dpr } = PAINTED[which], add = () => { const c = document.createElement('canvas'); document.body.append(c); return c; };
    const own = add(), stage = new Stage([document.createElement('canvas'), document.createElement('canvas')], own);
    own.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h + 'px'; stage.dpr = dpr;
    stage.size(placesOf(w, h));
    await new Promise((whole) => { stage.onReady = whole; stage.show({ actors: [], hour: 'day', station: 1, fog: false, lamps: [], pools: [], eyes: [], caveLit: true, solid: [] }); });
    return { w, h, dpr };
  };` } });
const worker = await bundle({ entryPoints: [join(scene, 'light.worker.js')] });
const server = createServer((req, res) => {
  if (req.url === '/') return res.setHeader('content-type', 'text/html').end('<body style="margin:0"><script type="module" src="/page.js"></script>');
  res.setHeader('content-type', 'text/javascript').end(req.url === '/page.js' ? page : worker);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));

const browser = await chromium.launch();
for (const which of ['desk', 'phone']) {
  const tab = await browser.newPage();
  tab.on('pageerror', (e) => console.error(String(e)));
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => window.paint);
  const { w, h, dpr } = await tab.evaluate((k) => window.paint(k), which);
  await tab.setViewportSize({ width: w, height: h });
  await tab.waitForTimeout(500);
  const png = (await tab.locator('canvas').screenshot({ omitBackground: true })).toString('base64');
  const url = await tab.evaluate(async ({ png, w, h }) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const canvas = new OffscreenCanvas(w, h), pen = canvas.getContext('2d');
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(picture, 0, 0, w, h);
    return [...new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: 0.62 })).arrayBuffer())];
  }, { png, w: Math.round(w * 0.75 * dpr), h: Math.round(h * 0.75 * dpr) });
  writeFileSync(join(root, `frontend/public/minecraft/land${which === 'phone' ? '-phone' : ''}.webp`), Buffer.from(url));
  console.log(which, `${w}x${h}`, `${Math.round(url.length / 1000)} kB`);
}
await browser.close();
server.close();
