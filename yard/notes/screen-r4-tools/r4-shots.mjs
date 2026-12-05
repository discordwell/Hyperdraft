// Screen R4's photographer: the run screens at the three sizes into packages/client/shots/v2/r4/, each with a rough
// word count (PALETTE=1 adds the interface's hue share at 1440). Not a spec. To run it, copy it into
// packages/client/e2e/ (it imports @playwright/test from there), serve the build with `node e2e/serve.ts 4831`, then
// `node e2e/r4-shots.mjs [names...]`.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = "http://127.0.0.1:4831/play/yard-noir/";
const OUT = new URL("../shots/v2/r4/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
];
const only = process.argv.slice(2);

const y = (page, fn, arg) => page.evaluate(`(${fn.toString()})(window.__yard, ${JSON.stringify(arg ?? null)})`);

async function open(page, spec, opts) {
  await page.goto(`${BASE}index.html?hooks=1`);
  await y(page, (h) => h.ready());
  await y(page, (h) => h.setSpeed("instant"));
  if (spec !== null) {
    await y(page, (h, a) => h.load(a.spec, a.opts), { spec, opts: opts ?? {} });
    await y(page, (h) => h.settle());
  }
}

async function words(page) {
  return page.evaluate(() => {
    const vw = innerWidth;
    const vh = innerHeight;
    const out = { screen: [], cards: [], rules: [] };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
      const el = n.parentElement;
      if (el === null || el.closest("script,style") !== null || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      if (![...r.getClientRects()].some((b) => b.width >= 2 && b.height >= 2 && b.right > 0 && b.bottom > 0 && b.left < vw && b.top < vh)) continue;
      const t = n.data.split(/\s+/).filter((w) => /\p{L}/u.test(w));
      if (t.length === 0) continue;
      const kind = el.closest("[data-words=rules]") ? "rules" : el.closest("[data-card],[data-relic-face]") ? "cards" : el.closest("[role=tooltip]") ? null : "screen";
      if (kind !== null) out[kind].push(...t);
    }
    return { screen: out.screen.length, cards: out.cards.length, rules: out.rules.length, text: out.screen.join(" ") };
  });
}

async function palette(page) {
  await page.addStyleTag({ content: "canvas, img, [data-face] { visibility: hidden !important; }" });
  await page.waitForTimeout(80);
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let px = 0, nb = 0, sat = 0;
    const by = { "blue-slate": 0, red: 0, yellow: 0, orange: 0, other: 0 };
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      px++;
      const max = Math.max(r, gg, b) / 255, min = Math.min(r, gg, b) / 255;
      const s = max === 0 ? 0 : (max - min) / max;
      if (max < 0.2) nb++;
      if (s < 0.35 || max < 0.25) continue;
      sat++;
      const dd = max - min, rr = r / 255, g2 = gg / 255, bb = b / 255;
      let h = max === rr ? ((g2 - bb) / dd) % 6 : max === g2 ? (bb - rr) / dd + 2 : (rr - g2) / dd + 4;
      h = (h * 60 + 360) % 360;
      const k = h >= 345 || h < 15 ? "red" : h < 45 ? "orange" : h < 70 ? "yellow" : h >= 170 && h < 260 ? "blue-slate" : "other";
      by[k]++;
    }
    const pc = (n, of) => Math.round((1000 * n) / Math.max(1, of)) / 10;
    return { nearBlack: pc(nb, px), saturated: pc(sat, px), byHue: Object.fromEntries(Object.entries(by).map(([k, n]) => [k, pc(n, sat)])) };
  }, png);
}

const SHOTS = {
  board: async (page) => {
    await open(page, { newRun: { seed: 3, difficulty: "regular" } });
    await y(page, (h) => h.driveTo("board"));
  },
  "board-full": async (page) => open(page, { example: "a-full-board", at: "start" }),
  "board-day10": async (page) => {
    await open(page, { newRun: { seed: 7, difficulty: "regular" } });
    for (let i = 0; i < 6; i++) {
      await y(page, (h) => h.driveTo("board"));
      const o = await y(page, (h) => h.observation());
      if (o.run.day >= 8) break;
      const f = o.legal.find((l) => l.action.t === "follow");
      if (f === undefined) break;
      await y(page, (h, k) => h.act(k), f.key);
      await y(page, (h) => h.settle());
    }
  },
  study: async (page) => {
    for (let at = 0; at < 40; at++) {
      await open(page, { example: "study", at });
      if ((await y(page, (h) => h.observation())).screen.view === "study") return;
    }
  },
  fence: async (page) => {
    await open(page, { example: "the-fence", at: 1 });
  },
  reward: async (page) => {
    await open(page, { newRun: { seed: 3, difficulty: "regular" } }, { save: true });
    await y(page, (h) => h.driveTo("reward"));
  },
  relic: async (page) => {
    for (let at = 1; at < 80; at++) {
      await open(page, { example: "the-boss", at });
      const o = await y(page, (h) => h.observation());
      if (o.screen.view === "reward" && o.screen.choice.choice !== "card") return;
    }
  },
  "fence-poor": async (page) => {
    await open(page, { newRun: { seed: 3, difficulty: "regular" } });
    await y(page, (h) => h.driveTo("fence"));
  },
  "board-news": async (page) => {
    await open(page, { newRun: { seed: 3, difficulty: "regular" } });
    await y(page, (h) => h.driveTo("board"));
    for (let i = 0; i < 4; i++) {
      const o = await y(page, (h) => h.observation());
      const rest = o.legal.find((l) => l.action.t === "offDuty");
      if (rest === undefined) break;
      await y(page, (h, k) => h.act(k), rest.key);
      await y(page, (h) => h.settle());
      if ((await y(page, (h) => h.observation())).screen.view !== "board") await y(page, (h) => h.driveTo("board"));
      if ((await page.locator("[data-news]").count()) > 0) return;
    }
  },
  "board-closed": async (page) => open(page, { example: "rest-and-walk-the-beat", at: "start" }),
  "board-walk": async (page) => {
    for (let at = 1; at < 30; at++) {
      await open(page, { example: "rest-and-walk-the-beat", at });
      const o = await y(page, (h) => h.observation());
      if (o.screen.view === "board" && o.legal.length === 1 && o.legal[0].action.t === "walkBeat") return;
    }
  },
  gallery: async (page) => {
    await page.setViewportSize({ width: 1440, height: 4200 });
    await page.goto(`${BASE}index.html?hooks=1`);
    await y(page, (h) => h.ready());
    await y(page, (h) => h.gallery([], [{ w: 300, h: 520 }]));
  },
  title: async (page) => {
    await page.goto(`${BASE}index.html?hooks=1`);
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE}index.html?hooks=1`);
    await y(page, (h) => h.ready());
  },
  newrun: async (page) => {
    await SHOTS.title(page);
    await page.locator("[data-control=new-run]").click();
  },
  over: async (page) => {
    await open(page, { newRun: { seed: 2, difficulty: "hard" } }, { save: true });
    await y(page, (h) => h.driveTo("over", 3000));
    await page.locator("[data-control=room9-next]").click().catch(() => {});
  },
};

const browser = await chromium.launch();
const results = {};
for (const [name, go] of Object.entries(SHOTS)) {
  if (only.length > 0 && !only.includes(name)) continue;
  for (const size of SIZES) {
    const page = await browser.newPage({ viewport: size });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    try {
      await go(page);
      await page.waitForTimeout(400);
      await page.mouse.move(2, 2);
      await page.screenshot({ path: `${OUT}${name}-${size.width}x${size.height}.png` });
      const w = await words(page);
      const scr = await page.locator("body").getAttribute("data-screen");
      if (process.env.PALETTE === "1" && size.width === 1440) console.log("  palette", name, JSON.stringify(await palette(page)));
      results[`${name} ${size.width}`] = { screen: scr, ...w, errors };
      console.log(name, size.width, scr, `screen ${w.screen} cards ${w.cards} rules ${w.rules}`, errors.length ? `ERR ${errors.join(" | ")}` : "", size.width === 1440 ? `\n   ${w.text}` : "");
    } catch (e) {
      console.log(name, size.width, "FAILED", e.message.split("\n")[0]);
    }
    await page.close();
  }
}
await browser.close();
