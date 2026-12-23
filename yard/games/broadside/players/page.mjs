// Plays a whole run through the built page: the test player's run on the rules, then the same keys pressed in the page,
// a button where there is one, and after every key the page's own save against the rules' state.
//
//   node games/broadside/players/page.mjs --url http://127.0.0.1:4861/ --hash <contentHash of save-format.json> [--seed 16] [--difficulty hard] [--shots DIR] [--phone] [--motion off] [--from 200 --keys 200: that part of it]
//
// From yard/. It prints the stops as it passes them and ends with the first thing that differs, or "the page kept every step".

import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { run } from "../content/index.ts";
import { pilot, play } from "./run.ts";

const { values: v } = parseArgs({ options: { url: { type: "string" }, hash: { type: "string" }, seed: { type: "string", default: "16" }, difficulty: { type: "string", default: "hard" }, shots: { type: "string" }, phone: { type: "boolean", default: false }, motion: { type: "string", default: "off" }, from: { type: "string", default: "0" }, keys: { type: "string", default: "9999" }, slow: { type: "boolean", default: false } } });
const seed = Number(v.seed);
const hand = pilot(undefined, seed);
// Equal cards stand as one on the page, which takes the first of them: so does this player.
const { keys } = play(seed, v.difficulty, (s) => {
  const key = hand(s);
  const c = key.startsWith("pick:") ? s.deck.find((x) => `pick:${x.uid}` === key) : undefined;
  return c === undefined ? key : run.legal(s).map((a) => a.key).find((k) => s.deck.some((x) => `pick:${x.uid}` === k && x.id === c.id && x.level === c.level)) ?? key;
});
const states = [run.newRun({ seed, difficulty: v.difficulty })];
for (const key of keys) states.push(run.step(states.at(-1), key).state);

const root = join(homedir(), ".cache/ms-playwright");
const executablePath = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, "chrome-headless-shell"))).find(existsSync) : undefined;
const { chromium } = createRequire(join(import.meta.dirname, "../../../packages/shell/package.json"))("@playwright/test");
const browser = await chromium.launch({ executablePath, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
const page = await (await browser.newContext(v.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } })).newPage();
const faults = [];
page.on("pageerror", (e) => faults.push(String(e.stack ?? e).slice(0, 900)));
page.on("console", (m) => m.type() === "error" && faults.push(m.text()));
// The road is drawn in software here, which takes a whole core: nothing is painted but for a picture.
await page.addInitScript(() => {
  const gl = WebGL2RenderingContext.prototype;
  for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) { const draw = gl[name]; gl[name] = function (...a) { if (globalThis.painting) draw.apply(this, a); }; }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => setTimeout(() => raf(f), 100);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
});
const shot = async (name) => { if (!v.shots) return; await page.evaluate(() => { globalThis.painting = true; }); await page.waitForTimeout(700); await page.screenshot({ path: join(v.shots, name), timeout: 60000 }).catch((e) => console.log(`no picture ${name}: ${String(e).slice(0, 60)}`)); await page.evaluate(() => { globalThis.painting = false; }); };
const { profiles } = await import("../client/streak.ts");
const save = { v: 2, game: "broadside", schema: 1, contentHash: v.hash, variant: null, state: states[Number(v.from)], profile: profiles.fresh, kept: null, rec: null, undo: null };
await page.goto(`${v.url}?motion=${v.motion}`);
await page.evaluate((s) => localStorage.setItem("yard.broadside.save", s), JSON.stringify(save));
await page.reload();
await page.getByRole("button", { name: /continue|go on|drive on/i }).first().click({ timeout: 20000 });

const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("yard.broadside.save") ?? "null")?.state ?? null);
const like = (a, b) => isDeepStrictEqual(a, JSON.parse(JSON.stringify(b)));
/** Where two states part: the first path on which they differ. */
const parting = (a, b, at = "") => {
  if (like(a, b)) return null;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return `${at} ${JSON.stringify(a)?.slice(0, 60)}, by the rules ${JSON.stringify(b)?.slice(0, 60)}`;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = parting(a[k] ?? null, b[k] ?? null, `${at}.${k}`); if (x) return x; }
  return at;
};
const where = (s) => `road ${s.act} stop ${s.path.length} ${s.place.at}${s.place.group ? ` ${s.place.group}` : ""}${s.place.id ? ` ${s.place.id}` : ""}`;
if (v.shots) mkdirSync(v.shots, { recursive: true });
let last = "";
let kept = 0;
let byRule = 0;
const t0 = Date.now();
for (const [i, key] of keys.entries()) {
  if (i < Number(v.from)) continue;
  if (i >= Number(v.from) + Number(v.keys)) break;
  const here = where(states[i]);
  if (here !== last) {
    console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s key ${i} ${here}, hull ${states[i].health}, coins ${states[i].gold}`);
    await shot(`${String(i).padStart(3, "0")}-${here.replaceAll(" ", "-")}.png`);
    last = here;
  }
  const press = () => page.evaluate((k) => {
    if (k === "f:end" && globalThis.board?.busy) return null;
    const b = [...document.querySelectorAll(`[data-action-key="${CSS.escape(k)}"], .bs-pick .bs-hold[data-uid="${CSS.escape(k.replace(/^pick:/, ""))}"]`)].find((e) => e.getClientRects().length > 0) ?? (k === "f:end" ? document.querySelector('[data-control="end-turn"]') : null);
    if (b) { b.click(); return "button"; }
    if (k.startsWith("f:") && globalThis.board?.state && !globalThis.board.busy) { globalThis.board.act(k.slice(2)); return "board"; }
    return null;
  }, key);
  let pressed = await press();
  // A turn that plays is skipped as a player skips it.
  for (const t = Date.now(); pressed === null && Date.now() - t < 20000; pressed = await press()) { if (await page.evaluate(() => globalThis.board?.busy === true)) await page.keyboard.press("Space"); await page.waitForTimeout(60); }
  if (pressed === null) await shot("stuck.png");
  if (pressed === null) { faults.push(`key ${i} ${key} at ${here}: nothing on the page does it; there is ${await page.evaluate(() => [...document.querySelectorAll("[data-action-key]")].map((e) => e.dataset.actionKey).join(" ").slice(0, 300))}`); break; }
  if (pressed === "board") byRule++;
  // A press while a turn still plays only hurries it, and the page rests a moment after it: so press again when nothing came of it.
  let got = await saved();
  for (let t = Date.now(), again = t; !like(got, states[i + 1]) && Date.now() - t < 9000; got = await saved()) {
    await page.waitForTimeout(20);
    if (Date.now() - again > 350 && like(got, states[i])) { await press(); again = Date.now(); }
  }
  if (!like(got, states[i + 1])) {
    if (!(run.ended(states[i + 1]) !== null && got === null)) { faults.push(`key ${i} ${key} at ${here}: the page's state differs: ${got === null ? "no save" : parting(got, states[i + 1])}${like(got, states[i]) ? " (nothing happened)" : ""}`); break; }
  }
  kept++;
  if (v.slow) console.log(`  ${key} ${Date.now() - t0}`);
}
await shot("end.png");
await browser.close();
console.log(`${kept} of ${Math.min(keys.length - Number(v.from), Number(v.keys))} keys, ${byRule} through the board, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(faults.length ? faults.slice(0, 12).join("\n") : "the page kept every step");
process.exitCode = faults.length ? 1 : 0;
