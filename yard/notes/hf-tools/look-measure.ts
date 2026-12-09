// Measures how far a page's look moves under noise and under changes, at several grids.
//   node look-measure.ts <yard> <dist> <port> [--frames N] [--kind v2|v1]
import { join } from "node:path";
const [yard, dist, portS] = process.argv.slice(2);
const port = Number(portS);
const want = Number(process.argv[process.argv.indexOf("--frames") + 1] || 3);
const kind = process.argv.includes("--kind") ? process.argv[process.argv.indexOf("--kind") + 1] : "v2";
const { launch } = await import(join(yard!, "packages/shell/gfx/browser.ts"));
const serveShell = (await import(join(yard!, "packages/shell/gfx/serve.ts"))).serve;
const serveClient = (await import(join(yard!, "packages/client/gfx/serve.ts"))).serve;
const { pageFrames } = await import(join(yard!, "packages/shell/gfx/frames.ts"));
const { readFrames, CLIENT_FRAMES } = await import(join(yard!, "packages/client/gfx/frames.ts"));
const { loadFrame } = await import(join(yard!, "loops/facts.ts"));
const { decodePng } = await import(join(yard!, "loops/picture-diff.ts"));
const { lookOf, lookDistance } = await import(join(yard!, "harness/readers/look.ts"));

const GRIDS = [
  { across: 16, down: 10 },
  { across: 32, down: 20 },
  { across: 48, down: 30 },
  { across: 64, down: 40 },
];
// Luminance only, per cell: the mean of 0.2126 r + 0.7152 g + 0.0722 b.
const lumaGrid = (p: { width: number; height: number; rgba: Uint8Array }, across: number, down: number): Float64Array => {
  const s = new Float64Array(across * down), n = new Float64Array(across * down);
  for (let y = 0; y < p.height; y++) { const cy = Math.min(down - 1, Math.floor((y * down) / p.height)); for (let x = 0; x < p.width; x++) { const cx = Math.min(across - 1, Math.floor((x * across) / p.width)); const i = (y * p.width + x) * 4; s[cy * across + cx] += 0.2126 * p.rgba[i] + 0.7152 * p.rgba[i + 1] + 0.0722 * p.rgba[i + 2]; n[cy * across + cx] += 1; } }
  for (let c = 0; c < s.length; c++) s[c] /= n[c] || 1;
  return s;
};
const lumaD = (a: any, b: any, g: { across: number; down: number }) => { const x = lumaGrid(a, g.across, g.down), y = lumaGrid(b, g.across, g.down); let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - y[i])); return Math.round(m * 10) / 10; };
const SIZES = [
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

// Each variant: a function run in the page. Noise first, then changes.
const reachEls = `(() => { const h = window.__yard; const reach = h.version === 2 ? (h.facts?.().reach ?? []) : null; const els = reach === null ? [...document.querySelectorAll("[data-hand-uid]")] : [...document.querySelectorAll("[data-card-uid]")].filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && el.closest("[data-drag-ghost]") === null); return els.length > 0 ? els : [...document.querySelectorAll("[data-card-uid], [data-hand-uid]")]; })()`;
const style = (css: string) => `(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); return true; })()`;
const veil = (a: number) => `(() => { const els = ${reachEls}; if (els.length === 0) return false; const rs = els.map((e) => e.getBoundingClientRect()); const x0 = Math.min(...rs.map((r) => r.left)), y0 = Math.min(...rs.map((r) => r.top)), x1 = Math.max(...rs.map((r) => r.right)), y1 = Math.max(...rs.map((r) => r.bottom)); const d = document.createElement("div"); Object.assign(d.style, { position: "fixed", left: x0 + "px", top: y0 + "px", width: (x1 - x0) + "px", height: (y1 - y0) + "px", zIndex: "2147483647", background: "rgba(0,0,0,${a})", pointerEvents: "none" }); document.body.appendChild(d); return true; })()`;
const filterHand = `(() => { const els = ${reachEls}; if (els.length === 0) return false; let host = els[0].parentElement; while (host && !els.every((e) => host.contains(e))) host = host.parentElement; if (!host) return false; host.style.filter = "brightness(0.12)"; return true; })()`;
// One card's picture swapped for another's: the first two pictures of different source among the cards (img or svg).
const swap = `(() => { const els = ${reachEls}; const imgs = els.flatMap((e) => [...e.querySelectorAll("img")]); for (let i = 0; i < imgs.length; i++) for (let j = i + 1; j < imgs.length; j++) if (imgs[i].src !== imgs[j].src) { const a = imgs[i].src; imgs[i].src = imgs[j].src; return "img"; } const bgs = els.flatMap((e) => [e, ...e.querySelectorAll("*")]).filter((x) => getComputedStyle(x).backgroundImage.startsWith("url(")); for (let i = 0; i < bgs.length; i++) for (let j = i + 1; j < bgs.length; j++) { const a = getComputedStyle(bgs[i]).backgroundImage, b = getComputedStyle(bgs[j]).backgroundImage; if (a !== b) { bgs[i].style.backgroundImage = b; return "bg"; } } const svgs = els.flatMap((e) => [...e.querySelectorAll("svg")]); for (let i = 0; i < svgs.length; i++) for (let j = i + 1; j < svgs.length; j++) if (svgs[i].innerHTML !== svgs[j].innerHTML) { svgs[i].innerHTML = svgs[j].innerHTML; return "svg"; } return false; })()`;
const VARIANTS: Record<string, string | null> = {
  "noise: drawn again": null,
  "noise: shifted 0.4 px": style("#root, body > div:first-child { transform: translate(0.4px, 0.3px) !important; }"),
  "noise: text smoothed another way": style("* { -webkit-font-smoothing: antialiased !important; text-rendering: geometricPrecision !important; }"),
  "noise: pictures resampled another way": style("img, svg, canvas, [style*=background-image] { image-rendering: pixelated !important; }"),
  "change: 20% veil over the cards in reach": veil(0.2),
  "change: 50% veil": veil(0.5),
  "change: 90% veil": veil(0.9),
  "change: the cards in reach at 12% brightness": filterHand,
  "change: the page's hue turned 25 degrees": style("html { filter: hue-rotate(25deg) !important; }"),
  "change: the page's hue turned 90 degrees": style("html { filter: hue-rotate(90deg) !important; }"),
  "change: the cards in reach painted another colour": `(() => { const els = ${reachEls}; if (els.length === 0) return false; for (const e of els) for (const x of [e, ...e.querySelectorAll("*")]) { const c = getComputedStyle(x).backgroundColor; const m = c.match(/[\\d.]+/g); if (m && (m[3] === undefined || Number(m[3]) > 0.5)) x.style.backgroundColor = "rgb(" + m[2] + "," + m[0] + "," + m[1] + ")"; } return true; })()`,
  "change: one card's picture swapped": swap,
};

const browser = await launch();
const server = kind === "v1" ? await serveClient(port, undefined, dist) : await serveShell(port, dist);
const open = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${server.url}index.html?hooks=1&frozen=1`);
  await page.evaluate("window.__yard.ready()");
  return page;
};
const first = await open();
let frames: { id: string; tags: string[]; save: unknown }[] = kind === "v1" ? readFrames([join(yard!, "loops", "frames.jsonl"), CLIENT_FRAMES]) : await pageFrames(first);
// Frames with a pending choice first (the first look's pages), then any.
const pending: typeof frames = [];
for (const f of frames) {
  await loadFrame(first, f, SIZES[2]!);
  const p = await first.evaluate(() => document.body.getAttribute("data-pending") ?? (document.querySelector("[data-choice], [data-scry], [data-region=choice]") ? "choice" : null));
  if (p !== null) pending.push(f);
  if (pending.length >= want) break;
}
await first.context().close();
const chosen = pending.length > 0 ? pending : frames.slice(0, want);
const rows: { variant: string; frame: string; size: string; laid: unknown; d: number[] }[] = [];
for (const f of chosen)
  for (const size of SIZES) {
    const base = await open();
    await loadFrame(base, f, size);
    const b = decodePng(await base.screenshot());
    await base.context().close();
    for (const [name, js] of Object.entries(VARIANTS)) {
      const page = await open();
      await loadFrame(page, f, size);
      let laid: unknown = true;
      if (js !== null) laid = await page.evaluate(js);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.waitForTimeout(150);
      const v = decodePng(await page.screenshot());
      await page.context().close();
      rows.push({ variant: name, frame: f.id, size: `${size.width}x${size.height}`, laid, d: [...GRIDS.map((g) => lookDistance(lookOf(b, g), lookOf(v, g))), ...GRIDS.map((g) => lumaD(b, v, g))] });
    }
    process.stderr.write(`${f.id} ${size.width}x${size.height} done\n`);
  }
await browser.close();
server.close();
console.log(`grids: ${GRIDS.map((g) => `${g.across}x${g.down}`).join(", ")}; frames: ${chosen.map((f) => f.id).join(", ")}`);
for (const name of Object.keys(VARIANTS)) {
  const rs = rows.filter((r) => r.variant === name);
  const laid = rs.filter((r) => r.laid !== false);
  const k = GRIDS.length * 2;
  const lo = Array.from({ length: k }, (_, i) => Math.min(...laid.map((r) => r.d[i]!)));
  const hi = Array.from({ length: k }, (_, i) => Math.max(...laid.map((r) => r.d[i]!)));
  console.log(`${name.padEnd(48)} laid ${laid.length}/${rs.length}  rgb least ${lo.slice(0, 4).join("/")} most ${hi.slice(0, 4).join("/")}  luma least ${lo.slice(4).join("/")} most ${hi.slice(4).join("/")}`);
}
import("node:fs").then((fs) => fs.writeFileSync(process.env.ROWS ?? "/dev/null", JSON.stringify(rows)));
