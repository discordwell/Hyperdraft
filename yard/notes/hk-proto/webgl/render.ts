// Renders every model in models/ to pictures/ and lays them on sheet.png, from nothing:
//   node render.ts                 everything
//   node render.ts --only miner    one model (no sheet), while modelling
// Needs Node 25 and Playwright's Chromium (this workspace's packages/shell has both); three.js is vendored in vendor/.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ModelError, parseModel, parsePalette, type Built } from "./fig.ts";

const DIR = dirname(fileURLToPath(import.meta.url));
const OUT = join(DIR, "pictures");
const ORIGIN = "http://hk.proto";

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
// --review <dir>: also write, per subject, its pictures at full size and at 96 px side by side on grey (for looking)
const reviewDir = args.includes("--review") ? args[args.indexOf("--review") + 1] : null;

// The cast scale: the player's figure is 250 px from the top of its idle pose to its baseline; every other figure and
// scene is drawn at the same px per voxel, so sizes compare.
const PLAYER = "miner";
const PLAYER_HEIGHT = 250;
const SMALL = 96;
const KEYLINE = 3; // px at the cast scale and at 250 px
const KEYLINE_SMALL = 1.6; // px at 96 px

const palette = parsePalette(readFileSync(join(DIR, "models/palette.txt"), "utf8"), "models/palette.txt");
// The sheet's order; other models follow by name.
const ORDER = ["miner", "beast", "boss", "ground", "card"];
const rank = (f: string) => (ORDER.indexOf(f.replace(/\.cubes$/, "")) + ORDER.length + 1) % (ORDER.length + 1);
const files = readdirSync(join(DIR, "models"))
  .filter((f) => f.endsWith(".cubes"))
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
let models: Built[];
try {
  models = files.map((f) => parseModel(readFileSync(join(DIR, "models", f), "utf8"), palette, `models/${f}`));
} catch (e) {
  if (!(e instanceof ModelError)) throw e;
  console.error(e.message);
  process.exit(1);
}
const byName = new Map(models.map((m) => [m.name, m]));
for (const m of models) for (const w of m.warnings) console.warn(`warning: ${m.name}: ${w}`);

// Playwright lives in the shell package's node_modules, not on this folder's path.
const req = createRequire(join(DIR, "../../../packages/shell/package.json"));
const pw = (await import(req.resolve("@playwright/test"))) as typeof import("@playwright/test") & { default: typeof import("@playwright/test") };
const chromium = pw.chromium ?? pw.default.chromium;

interface Shot {
  url: string;
  W: number;
  H: number;
  baseline: number;
  originX: number;
  ppv: number;
  ms: number;
}
interface Picture extends Shot {
  file: string;
  subject: string;
  pose: string;
  size: "cast" | "h250" | "h96";
  wallMs: number;
}

const browser = await chromium.launch({ channel: "chromium" });
const pictures: Picture[] = [];
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page error:", e.message));
  page.on("console", (m) => m.type() === "error" && console.error("page console:", m.text()));
  await page.route(`${ORIGIN}/**`, (route) => route.fulfill({ path: join(DIR, new URL(route.request().url()).pathname) }));
  await page.goto(`${ORIGIN}/page.html`);
  await page.waitForFunction(() => (window as any).hk?.ready === true, null, { timeout: 30_000 });
  console.log("gl:", await page.evaluate(() => (window as any).hk.gl));

  const loaded = new Set<string>();
  const shoot = async (model: Built, pose: string, job: Record<string, number>): Promise<Shot & { wallMs: number }> => {
    if (!loaded.has(model.name)) {
      const t0 = performance.now();
      const ms = await page.evaluate((m) => (window as any).hk.load(m), model);
      console.log(`load ${model.name}: ${model.parts.reduce((a, p) => a + p.count, 0)} visible voxels, ${model.lines} lines, build ${ms.toFixed(0)} ms, wall ${(performance.now() - t0).toFixed(0)} ms`);
      loaded.add(model.name);
    }
    const t0 = performance.now();
    const shot = (await page.evaluate(([n, p, j]) => (window as any).hk.render({ name: n, pose: p, ...j }), [model.name, pose, job] as const)) as Shot;
    return { ...shot, wallMs: performance.now() - t0 };
  };
  const save = (rel: string, url: string) => {
    const path = join(OUT, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  };

  const player = byName.get(PLAYER);
  if (!player) throw new Error(`no ${PLAYER}.fig`);
  const ppv = (await shoot(player, "idle", { height: PLAYER_HEIGHT, keyline: KEYLINE })).ppv;

  for (const model of models) {
    if (only && model.name !== only) continue;
    for (const pose of model.poseOrder) {
      const sizes: [Picture["size"], Record<string, number>][] =
        model.kind === "scene"
          ? [["cast", { keyline: KEYLINE }]]
          : [
              ["cast", { ppv, keyline: KEYLINE }],
              ["h250", { height: 250, keyline: KEYLINE }],
              ["h96", { height: SMALL, keyline: KEYLINE_SMALL }],
            ];
      for (const [size, job] of sizes) {
        if (size === "h250" && model.name === PLAYER) continue; // the player's cast picture is 250 px
        const shot = await shoot(model, pose, job);
        const file = size === "cast" ? `${model.name}-${pose}.png` : `${size}/${model.name}-${pose}.png`;
        save(file, shot.url);
        pictures.push({ ...shot, file, subject: model.name, pose, size });
        console.log(`${file.padEnd(28)} ${shot.W}x${shot.H}  render ${shot.ms.toFixed(0)} ms  wall ${shot.wallMs.toFixed(0)} ms`);
      }
    }
  }

  writeFileSync(
    join(OUT, "manifest.json"),
    JSON.stringify(
      {
        castPxPerVoxel: ppv,
        pictures: pictures.map(({ url, ...p }) => p),
        lines: Object.fromEntries(models.map((m) => [m.name, m.lines])),
      },
      null,
      1,
    ),
  );

  if (reviewDir) {
    for (const m of models) {
      const mine = pictures.filter((p) => p.subject === m.name && p.size !== "h250");
      if (mine.length === 0) continue;
      const items: { url: string; x: number; y: number }[] = [];
      let x = 16;
      const above = Math.max(...mine.map((p) => p.baseline));
      const below = Math.max(...mine.map((p) => p.H - p.baseline));
      for (const p of mine) {
        items.push({ url: p.url, x, y: Math.round(16 + above - p.baseline) });
        x += p.W + 16;
      }
      const url = await page.evaluate(([w, h, it]) => (window as any).hk.compose(w, h, "#808080", it), [x, Math.round(above + below + 32), items] as const);
      mkdirSync(reviewDir, { recursive: true });
      writeFileSync(join(reviewDir, `${m.name}.png`), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
    }
  }

  if (!only) {
    // A check, not a subject: the figures stood on the ground at the cast scale, the enemies turned to face left.
    const at = (subject: string, pose: string) => pictures.find((p) => p.subject === subject && p.pose === pose && p.size === "cast")!;
    const ground = at("ground", "still");
    const stand = (p: Picture, x: number, flip = false) => ({ url: p.url, x: Math.round(flip ? x - (p.W - p.originX) : x - p.originX), y: Math.round(ground.baseline - p.baseline), flip });
    const scene = await page.evaluate(
      ([w, h, it]) => (window as any).hk.compose(w, h, null, it),
      [ground.W, ground.H, [{ url: ground.url, x: 0, y: 0 }, stand(at("miner", "swing"), 560), stand(at("beast", "lunge"), 1180, true), stand(at("boss", "idle"), 1820, true)]] as const,
    );
    writeFileSync(join(DIR, "scene-check.png"), Buffer.from(scene.slice(scene.indexOf(",") + 1), "base64"));

    const t0 = performance.now();
    const sheet = await compose(page, pictures);
    writeFileSync(join(DIR, "sheet.png"), Buffer.from(sheet.slice(sheet.indexOf(",") + 1), "base64"));
    console.log(`sheet.png  ${(performance.now() - t0).toFixed(0)} ms`);
  }
} finally {
  await browser.close();
}

/** One sheet, no labels, plain mid-grey: figures at the cast scale on a shared baseline, the ground, the card, then the
 * figures at 96 px. */
async function compose(page: import("@playwright/test").Page, pics: Picture[]): Promise<string> {
  const GAP = 40;
  const MARGIN = 48;
  const order = models.filter((m) => m.kind === "figure").map((m) => m.name);
  const figs = (size: Picture["size"]) => order.flatMap((s) => pics.filter((p) => p.subject === s && p.size === size));
  const scenes = models.filter((m) => m.kind === "scene").flatMap((m) => pics.filter((p) => p.subject === m.name));
  const rows: Picture[][] = [];
  // the boss goes on a row of its own: it is three times the rest
  const cast = figs("cast");
  const tall = cast.filter((p) => p.H > 2 * PLAYER_HEIGHT);
  rows.push(cast.filter((p) => !tall.includes(p)), tall, ...scenes.map((s) => [s]), figs("h96"));
  const items: { url: string; x: number; y: number }[] = [];
  const widths = rows.map((r) => r.reduce((a, p) => a + p.W, 0) + GAP * Math.max(0, r.length - 1));
  const W = Math.max(...widths) + 2 * MARGIN;
  let y = MARGIN;
  rows.forEach((row, i) => {
    if (row.length === 0) return;
    const below = Math.max(...row.map((p) => p.H - p.baseline));
    const above = Math.max(...row.map((p) => p.baseline));
    let x = (W - widths[i]!) / 2;
    for (const p of row) {
      items.push({ url: p.url, x: Math.round(x), y: Math.round(y + above - p.baseline) });
      x += p.W + GAP;
    }
    y += above + below + GAP;
  });
  const H = Math.round(y - GAP + MARGIN);
  return page.evaluate(([w, h, it]) => (window as any).hk.compose(w, h, "#808080", it), [W, H, items] as const);
}
