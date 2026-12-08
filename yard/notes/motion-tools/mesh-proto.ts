// Drives mesh-proto.html (notes/motion-design.md, part 4): serves it with the client's own Pixi build and the frozen
// art, photographs chosen moments of one figure (today's sprite on the left, the mesh on the right), and times n meshes
// against n sprites on the GPU browser the graphics loop uses. Run from yard/:
// YARD_ART_OUT=<art folder> node notes/motion-tools/mesh-proto.ts <out dir> [figure]
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { launch } from "../../packages/client/gfx/browser.ts";

const out = process.argv[2];
const fig = process.argv[3] ?? "goon";
const art = process.env["YARD_ART_OUT"];
if (out === undefined || art === undefined) throw new Error("usage: YARD_ART_OUT=<art> node notes/motion-tools/mesh-proto.ts <out> [figure]");
mkdirSync(out, { recursive: true });
const here = new URL(".", import.meta.url).pathname;
const pixi = new URL("../../packages/client/node_modules/pixi.js/dist/pixi.mjs", import.meta.url).pathname;
const TYPES: Record<string, string> = { ".html": "text/html", ".mjs": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".map": "application/json" };
const server = createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname;
  try {
    const file = path === "/" ? join(here, "mesh-proto.html") : path === "/pixi.mjs" ? pixi : path.startsWith("/art/") ? join(art, decodeURIComponent(path.slice(5))) : null;
    if (file === null) throw new Error("no");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise<void>((r) => server.listen(4878, "127.0.0.1", r));
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const open = async (q: string) => {
    await page.goto(`http://127.0.0.1:4878/?fig=${fig}${q}`);
    await page.waitForFunction("window.protoReady === true", null, { timeout: 30000 });
  };
  // The breath over one cycle, eight moments; then a hit at 1000 ms, frame by frame at 30 a second.
  await open("");
  const shots: string[] = [];
  for (const t of [0, 450, 900, 1350, 1800, 2250, 2700, 3150]) {
    await page.evaluate((x) => (window as unknown as { proto: { at(t: number): unknown } }).proto.at(x), t);
    const f = `${out}/${fig}-breath-${String(t).padStart(4, "0")}.png`;
    await page.screenshot({ path: f, clip: { x: 200, y: 160, width: 1040, height: 500 } });
    shots.push(f);
  }
  await open("&hit=1000");
  for (let i = -2; i < 14; i++) {
    const t = 1000 + i * (1000 / 30);
    await page.evaluate((x) => (window as unknown as { proto: { at(t: number): unknown } }).proto.at(x), t);
    const f = `${out}/${fig}-hit-${String(i + 2).padStart(2, "0")}.png`;
    await page.screenshot({ path: f, clip: { x: 200, y: 160, width: 1040, height: 500 } });
    shots.push(f);
  }
  const height = await page.evaluate(() => (window as unknown as { proto: { height: number } }).proto.height);
  // The cost: 6 figures (five enemies and Augie), each under its own filter as the stage draws them, 600 frames live.
  await open("");
  const mesh = await page.evaluate(() => (window as unknown as { proto: { bench(n: number, f: number): Promise<unknown> } }).proto.bench(6, 600));
  await open("");
  const sprite = await page.evaluate(() => (window as unknown as { proto: { benchSprites(n: number, f: number): Promise<unknown> } }).proto.benchSprites(6, 600));
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl!.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
  });
  const result = { fig, height, renderer, mesh, sprite, shots: shots.length, errors };
  writeFileSync(`${out}/${fig}-bench.json`, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
  server.close();
}
