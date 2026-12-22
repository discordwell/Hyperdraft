// Pictures of the Beast's 3D figures, for whoever draws or judges them (the figure pass, 2026-12-21). Nothing here is
// loaded by the game. It reads the shell's dev server, so a saved change shows in the next picture:
//   (packages/shell) YARD_GAME=beast node_modules/.bin/vite --port 5201 --strictPort
//
//   node games/beast/look/figures.mjs board --url http://localhost:5201 --out board.png [--case beast_boss] <enemy id>
//       one figure large, in eight poses on its room's wall: idle at two times, three steps of its attack, two of a hit,
//       and its shape alone in black. Seconds to run: look at it after every change.
//   node games/beast/look/figures.mjs sheet --out dir --title "Bosses" --row "beast_grey=http://localhost:5201=Codex" ...
//       the contact sheet: each row a figure in its own fight at 1728 by 934, the whole page and then, at the size a
//       player sees it, at rest, at the top of its attack, and struck. Writes dir/sheet.jpg and each page as a png.
//       `--row <enemy>=<url>=<whose hand>`; a row's figure may be one the fight's script brings in (`GATE` below).
//
//   node games/beast/look/figures.mjs lineup --url http://localhost:5201 --out lineup.png [--dark] [<enemy id> ...]
//       every foe of the game at its own size beside the Beast, an act a band, so two that look alike are seen at once;
//       with ids, only those, larger; `--dark` draws their shapes alone.
//
// `BROWSER` names a Chromium when Playwright's own is not installed. No GPU is needed: Chromium draws in software.

import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const YARD = resolve(import.meta.dirname, "../../..");
const { chromium } = createRequire(join(YARD, "packages/shell/package.json"))("@playwright/test");
const DESK = { width: 1728, height: 934 };

/** The front gate's figures its script brings in, and the script's stage each first stands on (mechanics/cage/gate.ts). */
const GATE = {
  beast_a3_gate_two: { stage: "two" },
  beast_a3_door: { stage: "door" },
  beast_a3_scp_3125: { stage: "part" },
  beast_a3_terminal: { stage: "script", turn: 3 },
  beast_a3_portal: { stage: "script", turn: 3 },
  beast_a3_spider: { stage: "script", turn: 4 },
};

/** Its figures that neither strike nor are struck. */
const PROPS = new Set(["beast_a3_door", "beast_a3_terminal", "beast_a3_portal"]);

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { url: { type: "string" }, out: { type: "string" }, case: { type: "string" }, title: { type: "string" }, row: { type: "string", multiple: true }, saves: { type: "string" }, dark: { type: "boolean" } },
});
const [mode, ...rest] = positionals;

const launch = () =>
  chromium.launch({ ...(process.env.BROWSER ? { executablePath: process.env.BROWSER } : {}), args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });

/** Opens the game's page with its clock held, and says at once what broke on it. */
async function open(browser, url, query = "") {
  const page = await browser.newPage({ viewport: DESK });
  page.setDefaultTimeout(120_000);
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.goto(`${url}/index.html?variant=as-decided&hooks=1&frozen=1${query}`);
  await page.waitForFunction(() => window.__yard);
  await page.evaluate(() => window.__yard.ready());
  return page;
}

async function board(enemy) {
  const browser = await launch();
  const page = await open(browser, values.url, "&nowebgl");
  await page.evaluate(
    async ({ yard, enemy, caseId }) => {
      const load = (path) => import(/* @vite-ignore */ `/@fs${yard}/${path}`);
      const [{ world }, { cast }, { makeWorld }, { look }] = await Promise.all([
        load("packages/shell/src/cinema/scene.tsx"), load("games/beast/client/skin/theatre.tsx"), load("games/beast/client/skin/world.ts"), load("games/beast/client/art.tsx"),
      ]);
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "position:fixed;inset:0;width:1728px;height:934px;z-index:99999;background:#000";
      document.body.append(canvas);
      const show = { makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c, float: 0 };
      const scene = world(canvas, show, look.backdrop(caseId), false);
      scene.size(1, "desk");
      const wide = scene.camera.right / 4, key = look.figureArt(enemy);
      const POSES = [[0, 0, 0, 1], [1.3, 0, 0, 1], [0.6, 0.35, 0, 1], [0.6, 0.7, 0, 1], [0.6, 1, 0, 1], [0.6, 0, 0.35, 1], [0.6, 0, 1, 1], [0, 0, 0, 0]];
      POSES.forEach(([time, attack, hit, light], k) => {
        const left = -scene.camera.right + wide * (2 * (k % 4) + 1), up = k < 4 ? 1.25 : -1.25;
        scene.place(`p${k}`, key, left, up, 2.05, time, attack, hit, 0, 1, light);
      });
      scene.draw(0);
    },
    { yard: YARD, enemy, caseId: values.case ?? "beast_boss" },
  );
  mkdirSync(dirname(resolve(values.out)), { recursive: true });
  await page.screenshot({ path: values.out });
  await browser.close();
  console.log(values.out);
}

async function lineup() {
  const [{ game }, { art }] = await Promise.all([import(join(YARD, "games/beast/content/index.ts")), import(join(YARD, "games/beast/art/tables.ts"))]);
  // Each foe in the first act a fight of which stands it; those only a fight's script brings in, last.
  const acts = new Map();
  for (const c of Object.values(game.content.cases)) for (const { enemy } of c.enemies) acts.set(enemy, Math.min(c.act, acts.get(enemy) ?? c.act));
  const all = Object.keys(game.content.enemies).filter((id) => rest.length === 0 || rest.includes(id)).map((id) => ({ id, act: acts.get(id) ?? 4, name: art.cast?.[id]?.name ?? id }));
  const rows = [], across = rest.length === 0 ? 15 : 5;
  for (const act of rest.length === 0 ? [1, 2, 3, 4] : [0]) {
    const of = all.filter((x) => act === 0 || x.act === act), n = Math.ceil(of.length / Math.ceil(of.length / across));
    for (let i = 0; i < of.length; i += n) rows.push(of.slice(i, i + n));
  }
  const browser = await launch();
  const page = await open(browser, values.url, "&nowebgl");
  await page.evaluate(async ({ yard, dark, rows }) => {
    const load = (path) => import(/* @vite-ignore */ `/@fs${yard}/${path}`);
    const [{ world }, { cast }, { makeWorld }, { look, figureScale }] = await Promise.all([
      load("packages/shell/src/cinema/scene.tsx"), load("games/beast/client/skin/theatre.tsx"), load("games/beast/client/skin/world.ts"), load("games/beast/client/art.tsx"),
    ]);
    const top = document.createElement("div");
    top.style.cssText = "position:fixed;inset:0;z-index:99999;background:#000";
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:1728px;height:934px";
    top.append(canvas);
    document.body.append(top);
    const show = { makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c, float: 0 };
    const scene = world(canvas, show, look.backdrop("beast_boss"), false);
    scene.size(1, "desk");
    const R = scene.camera.right, T = scene.camera.top;
    const tall = (2 * T) / rows.length, unit = tall * 0.66;
    rows.forEach((row, r) => row.forEach(({ id, name: words }, k) => {
      const x = -R + ((2 * R) / row.length) * (k + 0.5), key = look.figureArt(id), size = figureScale(key);
      const y = T - tall * (r + 0.9);
      scene.place(`l${r}-${k}`, key, x, y + (unit * size) / 2, unit * size, 0, 0, 0, 0, 1, dark ? 0 : 1);
      const name = document.createElement("div");
      name.textContent = words;
      name.style.cssText = `position:absolute;left:${864 + (x / R) * 864}px;top:${467 - (y / T) * 467 + 2}px;transform:translateX(-50%);font:600 11px/1.05 system-ui;color:#fff;text-align:center;max-width:${1728 / row.length - 6}px;text-shadow:0 0 3px #000,0 0 3px #000`;
      top.append(name);
    }));
    scene.draw(0);
  }, { yard: YARD, dark: values.dark === true, rows });
  mkdirSync(dirname(resolve(values.out)), { recursive: true });
  await page.screenshot({ path: values.out });
  await browser.close();
  console.log(values.out, `${all.length} foes`);
}

/** Walks the front gate once, by the engine alone, and keeps the state at each stage `GATE` names, a file a figure. */
async function gateSaves(dir) {
  const { loadShellClient } = await import(join(YARD, "packages/shell/node/load.ts"));
  const { readManifest } = await import(join(YARD, "packages/core/node/manifest.ts"));
  const client = await loadShellClient(readManifest("beast"));
  const { engine } = client;
  let state = structuredClone(client.frames.scripted("as-decided").find((f) => f.id === "gate").save);
  state.run.hp = state.run.maxHp = 9000;
  mkdirSync(dir, { recursive: true });
  const left = new Set(Object.keys(GATE));
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 4000 && left.size > 0; i++) {
    const obs = engine.observe(state), gate = obs.screen?.mech?.cage?.gate;
    for (const id of [...left]) {
      const { stage, turn } = GATE[id];
      if (gate?.stage !== stage || (turn !== undefined && gate.turn !== turn)) continue;
      writeFileSync(join(dir, `${id}.json`), JSON.stringify(state));
      left.delete(id);
    }
    const keys = engine.legal(obs).map((l) => l.key);
    const plays = keys.filter((k) => k.startsWith("play")), ends = keys.filter((k) => k.startsWith("endTurn"));
    const key = plays.length ? plays[Math.floor(next() * plays.length)] : (ends.find((k) => /enter/.test(k)) ?? ends.find((k) => /press/.test(k)) ?? ends[0] ?? keys[0]);
    const r = key === undefined ? { ok: false } : engine.step(state, key);
    if (!r.ok) break;
    state = r.state;
  }
  if (left.size > 0) throw new Error(`the gate never stood ${[...left].join(", ")}`);
}

/** A figure at rest, at the top of its attack, and struck, in its own fight: a picture of each and where it stands. */
async function shoot(browser, enemy, url, dir, name) {
  const page = await open(browser, url);
  let save = null;
  if (GATE[enemy] !== undefined) {
    const saves = values.saves ?? join(tmpdir(), "beast-gate-saves"), file = join(saves, `${enemy}.json`);
    if (!existsSync(file)) await gateSaves(saves);
    save = JSON.parse(readFileSync(file, "utf8"));
  }
  /** Loads the figure's fight and returns its id on the stage and where it stands. */
  const load = () => page.evaluate(async ({ enemy, save }) => {
    const y = window.__yard;
    y.setSpeed("normal");
    const has = (s) => (s?.screen?.enc?.enemies ?? []).find((e) => e.enemy === enemy);
    const f = save === null ? y.frames().find((x) => x.id.startsWith("encounter-") && !/-scare-/.test(x.id) && has(x.save)) ?? y.frames().find((x) => has(x.save)) : { save, tags: ["page:fight"] };
    if (f === undefined) throw new Error(`no frame stands ${enemy}`);
    const s = structuredClone(f.save);
    s.run.hp = s.run.maxHp = 900;
    await y.loadSave(s);
    await y.place(f.tags);
    await y.settled();
    const id = `e${has(s).uid}`;
    const at = y.stage()?.figures.find((g) => g.id === id);
    if (at === undefined) throw new Error(`${enemy} (${id}) is not on the stage: ${y.stage()?.figures.map((g) => g.id)}`);
    const canvas = document.querySelector("canvas[data-cinema]").getBoundingClientRect();
    const k = canvas.width / document.querySelector("canvas[data-cinema]").offsetWidth;
    return { id, x: canvas.x + at.x * k, y: canvas.y + at.y * k, tall: at.box.h * k };
  }, { enemy, save });
  const file = (pose) => join(dir, `${name}-${pose}.png`);
  const at = await load();
  await page.screenshot({ path: file("idle") });
  const shots = [{ pose: "at rest", file: file("idle"), x: at.x }];
  if (PROPS.has(enemy)) { await page.close(); return { at, shots }; }
  /** Where it stands on the page now. */
  const nowAt = () => page.evaluate((id) => {
    const canvas = document.querySelector("canvas[data-cinema]");
    const box = canvas.getBoundingClientRect();
    return box.x + (window.__yard.stage().figures.find((g) => g.id === id)?.x ?? 0) * (box.width / canvas.offsetWidth);
  }, at.id);

  // Its attack: end turns until it strikes, and stop once it has lunged far enough to stand in its whole attack (the
  // stage's `attack` is 1 from about a third of its height out), or where a shorter lunge is at its longest.
  const struck = await page.evaluate(async (id) => {
    const y = window.__yard;
    const rest = () => y.stage().figures.find((g) => g.id === id);
    for (let turn = 0; turn < 6; turn++) {
      const home = rest()?.x;
      const end = y.legal().map((l) => l.key).find((k) => /^endTurn/.test(k) && !/enter/.test(k));
      if (end === undefined || home === undefined) return null;
      const r = await y.press(end);
      if (!r.ok) return null;
      let far = 0;
      for (let i = 0; i < 500; i++) {
        // Each step draws a picture, slow in software: long steps until it strikes, short ones through the strike.
        await y.clock.advance(rest()?.pose === "attack" ? 20 : 70);
        const now = rest();
        if (now === undefined) break;
        const out = now.pose === "attack" ? Math.abs(now.x - home) : 0;
        if (out > now.box.h * 0.36 || (out > 20 && out - far < 3)) return Math.round(out);
        far = Math.max(far, out);
        if (y.idle()) break;
      }
      await y.settle();
    }
    return null;
  }, at.id);
  if (struck !== null) { await page.screenshot({ path: file("attack") }); shots.push({ pose: "attacking", file: file("attack"), x: await nowAt() }); }

  // A card of his landing on it: once the white flash has gone, while it still flinches (short steps: the stage takes no
  // more than a frame or two of time from one long step).
  await load();
  const hit = await page.evaluate(async (id) => {
    const y = window.__yard;
    // A card aimed at it, or in a hand without one, a card that strikes the whole room.
    const plays = y.legal().map((l) => l.key).filter((k) => k.startsWith("play:"));
    const aimed = plays.filter((k) => k.endsWith(`:${id}`)), open = plays.filter((k) => !/:e\d+$/.test(k));
    for (const key of aimed.length > 0 ? aimed.slice(0, 1) : open) {
      if (!(await y.press(key)).ok) continue;
      let struck = false;
      for (let i = 0; i < 300; i++) {
        await y.clock.advance(struck ? 16 : 32);
        const now = y.stage().figures.find((g) => g.id === id);
        struck ||= ["hit", "stagger", "guard"].includes(now?.pose);
        if (struck && now?.flash !== true) { for (let k = 0; k < 4; k++) await y.clock.advance(32); return true; }
        if (!struck && y.idle()) break;
      }
      if (struck) return true;
    }
    return false;
  }, at.id);
  if (hit) { await page.screenshot({ path: file("hit") }); shots.push({ pose: "struck", file: file("hit"), x: await nowAt() }); }
  await page.close();
  return { at, shots };
}

async function sheet() {
  const dir = resolve(values.out);
  mkdirSync(dir, { recursive: true });
  const browser = await launch();
  const rows = [];
  for (const row of values.row ?? []) {
    const [enemy, url, hand = ""] = row.split("=");
    const name = hand === "" ? enemy : `${enemy}-${hand.toLowerCase().replace(/\W+/g, "-")}`;
    rows.push({ enemy, hand, ...(await shoot(browser, enemy, url, dir, name)) });
    console.log(name, rows.at(-1).shots.map((s) => s.pose).join(", "));
  }
  const { art } = await import(join(YARD, "games/beast/art/tables.ts"));
  const png = (file) => `data:image/png;base64,${readFileSync(file).toString("base64")}`;
  // Beside the whole page, a window of it at the page's own size round the figure's place.
  const W = 640, H = 500;
  const cell = (s, at) => {
    const x = Math.max(0, Math.min(DESK.width - W, s.x - W / 2)), y = Math.max(0, Math.min(DESK.height - H, at.y + 40 - H));
    return `<figure><div style="width:${W}px;height:${H}px;background:url(${png(s.file)}) ${-x}px ${-y}px"></div><figcaption>${s.pose}</figcaption></figure>`;
  };
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:28px;background:#10151d;color:#f4f1e6;font:20px/1.3 system-ui,sans-serif;width:max-content}
    h1{font-size:30px;margin:0 0 18px}section{margin:0 0 26px}h2{font-size:24px;margin:0 0 8px}h2 small{color:#9fb3c4;font-weight:400}
    div.row{display:flex;gap:10px}figure{margin:0}figcaption{color:#9fb3c4;font-size:17px;padding:4px 0}</style>
    <h1>${values.title ?? "Figures"}</h1>${rows.map((r) => `<section><h2>${art.cast?.[r.enemy]?.name ?? r.enemy} <small>${r.hand}</small></h2><div class="row">
      <figure><img src="${png(r.shots[0].file)}" height="${H}"><figcaption>its fight, 1728 by 934</figcaption></figure>${r.shots.map((s) => cell(s, r.at)).join("")}</div></section>`).join("")}`;
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.setContent(html);
  await page.locator("body").screenshot({ path: join(dir, "sheet.jpg"), type: "jpeg", quality: 82 });
  await browser.close();
  console.log(join(dir, "sheet.jpg"));
}

if (mode === "board" && rest[0] !== undefined && values.url && values.out) await board(rest[0]);
else if (mode === "sheet" && values.out && values.row) await sheet();
else if (mode === "lineup" && values.url && values.out) await lineup();
else console.log("node games/beast/look/figures.mjs board --url <dev server> --out <png> [--case <case>] <enemy id>\nnode games/beast/look/figures.mjs sheet --out <dir> --title <words> --row <enemy>=<dev server>=<whose hand> [--row ...] [--saves <dir>]");
