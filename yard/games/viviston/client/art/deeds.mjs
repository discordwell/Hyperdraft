// node client/art/deeds.mjs [names...]: pictures of what is no part of hers, taken of her own flesh like the parts on their
// cards (`ship/bench.html`): `home`, an arm that has let go of her, for a dock; `hand`, one laid over an edge, for its
// collars; `rest`, a sac of hers full of blood, for the drift. `deed/surgery` is `part/palm-own`, set to the side; `deed/blood` comes from `dock.mjs`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), store = join(here, "../../../../node_modules/.pnpm"), only = process.argv.slice(2);
const { chromium } = createRequire(join(store, readdirSync(store).filter((d) => d.startsWith("playwright-core@")).at(-1), "node_modules/playwright-core/package.json"))("playwright-core");
const dist = mkdtempSync(join(tmpdir(), "deeds-"));
execFileSync("node", [join(here, "../../ship/build.mjs"), "--out", dist], { stdio: "ignore" });
const server = createServer((q, r) => { const f = join(dist, decodeURIComponent(q.url.split("?")[0])); if (!existsSync(f)) return void r.writeHead(404).end(); r.writeHead(200, { "content-type": { ".html": "text/html", ".js": "text/javascript" }[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
page.on("pageerror", (e) => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/bench.html?still&bare&n=0`);
await page.evaluate(() => window.ready);
const made = await page.evaluate(async (only) => {
  // What stands alone is seen the other way up.
  window.THINGS.leaves = { look: { c: [0.02, 1.62, 0], r: 1.7, d: [0.12, 0.1, 1] }, draw: (t) => {
    const root = [-0.32, 2.62, 0], P = [root, [-0.36, 2.34, 0.04], [-0.27, 1.98, 0.08], [-0.08, 1.62, 0.08]];
    t.tube(P, [0.06, 0.14, 0.135, 0.1], { is: "skin", k: 0.1, u0: 0.2, u1: 0.5, fine: 5 });
    t.hand(P[3], [0.32, -0.93, 0.15], [0.9, 0.3, 0.3], 0.86, "spread", { broad: 1.3, u: 0.5 });
    for (let i = 0; i < 8; i++) { const a = i * 0.8, r = (k) => k * (0.6 + 0.5 * t.r()); t.thread([[root[0], root[1] - 0.22, root[2]], [root[0] + 0.05 * Math.cos(a), root[1] + 0.03, 0.05 * Math.sin(a)], [root[0] + 0.03 + 0.13 * Math.cos(a), root[1] + r(0.32), 0.14 * Math.sin(a)], [root[0] + 0.12 + 0.24 * Math.cos(a), root[1] + r(0.62), 0.22 * Math.sin(a)]], [0.05, 0.04, 0.022, 0.006], { is: "raw", u0: 0.2, u1: 0.4, sides: 6 }); }
  } };
  window.THINGS.laid = { look: { c: [-0.3, 1.02, 0], r: 1.05, d: [0, 0.12, 1] }, draw: (t) => {
    const P = [[-1.7, 0.02, -0.5], [-1.2, 0.28, -0.3], [-0.68, 0.5, -0.05], [-0.2, 0.78, 0.12]];
    t.tube(P, [0.17, 0.165, 0.14, 0.11], { is: "skin", k: 0.1, u0: 0.15, u1: 0.45, fine: 5 });
    t.hand(P[3], [0.36, 0.93, 0.1], [0.1, -0.1, 1], 0.95, "cup", { broad: 1.2, u: 0.5 });
  } };
  // A bag of blood on its stalk, heavier below.
  const bag = (t, c, R, H) => { t.sac(c, R, H, R, { is: "wet", u0: 0.2, k: 0.08 }); t.sac([c[0], c[1] - H * 0.55, c[2]], R * 0.62, H * 0.6, R * 0.62, { is: "wet", u0: 0.2, k: 0.2 }); for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a), z = Math.sin(a); t.tube([[c[0] + x * 0.1, c[1] - H * 1.12, c[2] + z * 0.1], [c[0] + x * R * 0.55, c[1] - H * 0.72, c[2] + z * R * 0.55], [c[0] + x * R * 0.8, c[1] - H * 0.42, c[2] + z * R * 0.8]], [0.06, 0.045, 0.012], { is: "skin", k: 0.05, u0: 0.1, u1: 0.3, fine: 3 }); } };
  window.THINGS.podOfBlood = { look: { c: [0, 1.0, 0], r: 2.5 }, draw: (t) => { t.base(0.5, 0.3, 0.46, 7); t.tube([[0, 0, 0], [0.05, 0.4, 0.02], [0, 0.85, 0]], [0.24, 0.13, 0.2], { is: "skin", k: 0.14, u0: 0, u1: 0.2 }); bag(t, [0, 1.42, 0], 0.5, 0.74); } };
  const alone = { where: { id: "one", size: 1.6 }, how: { part: "one", alone: "only" } };
  const PICTURES = {
    home: { ...alone, what: "leaves", w: 440, h: 600, ground: true }, hand: { ...alone, what: "laid", w: 640, h: 520, ground: false },
    rest: { where: { id: "arm:0", size: 1.3, at: 0.45, around: 1.45 }, how: { part: "arm:0", zoom: 0.72 }, what: "podOfBlood", w: 640, h: 520, ground: true },
  };
  const out = {};
  for (const [name, { what, where, how, w, h, ground }] of Object.entries(PICTURES)) {
    if (only.length > 0 && !only.includes(name)) continue;
    const image = new Image();
    image.src = await window.ship.still([{ what, kind: "gland", ...where }], { from: "close", bare: true, ...how }, w * 2, h * 2);
    await image.decode();
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), x = c.getContext("2d");
    if (ground) { const g = x.createRadialGradient(w * 0.5, h * 0.46, 0, w * 0.5, h * 0.5, w * 0.68); g.addColorStop(0, "#4d7078"); g.addColorStop(0.45, "#2c4650"); g.addColorStop(1, "#101b22"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    x.imageSmoothingQuality = "high";
    x.drawImage(image, 0, 0, w, h);
    out[name] = c.toDataURL("image/webp", 0.86);
  }
  return out;
}, only);
const HAND = "dock/hand.webp";
for (const [name, url] of Object.entries(made)) writeFileSync(join(here, name === "hand" ? HAND : `deed/${name}.webp`), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
// Of the hand only what is hand, at the size it is shown.
if (made.hand !== undefined) execFileSync("convert", [join(here, HAND), "-trim", "+repage", "-resize", "50%", "-quality", "90", join(here, HAND)]);
await browser.close();
server.close();
