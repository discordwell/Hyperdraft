// The fight on a phone, looked at and measured, and a whole fight played by a finger alone. A fight is any case of the game,
// with any hand, jars and relics; it is loaded into a build of the page as a save.
//
//   node games/moult/tools/phone.mjs --at URL --out DIR [--size 844x390] [--hand 9] [--jars 3] [--relics 6] [--turns 1]
//        [--as rest,table,foe,jar,give,read,moult,tell] [--deck cut,plate] a2_queue a3_nineteen ...
//   node games/moult/tools/phone.mjs --at URL --play a2_queue [--size 844x390] [--out DIR]
//
// --as: at rest; a card for the table picked up; one for a foe picked up; a card read under a held finger; Moult held; a foe
// held; two cards marked for a card that asks for some. Each is a picture, and is measured: what a finger has to hit and is under 44 px, what stands on what it must not
// cover, what goes off the page, and words under 11 px.
// --play: every action by a tap where a person would tap, and nothing else: a card and then its foe or the card again, Moult,
// END TURN. It fails where a tap does not do what it should.
import { mkdirSync } from "node:fs";
import { parseArgs } from "node:util";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { finger, hold, tap } from "../../../packages/shell/gfx/input/finger.ts";
import { game } from "../content/index.ts";

const { values: v, positionals: ids } = parseArgs({ allowPositionals: true, options: { at: { type: "string" }, out: { type: "string", default: "/tmp/phone" }, size: { type: "string", default: "844x390" }, hand: { type: "string", default: "5" }, jars: { type: "string", default: "0" }, relics: { type: "string", default: "1" }, turns: { type: "string", default: "0" }, as: { type: "string", default: "rest" }, play: { type: "string" }, hp: { type: "string", default: "70" }, deck: { type: "string", default: "" } } });
if (v.at === undefined) throw new Error("--at URL: a build of the page, served");
mkdirSync(v.out, { recursive: true });

const PLAIN = ["cut", "plate", "crusher", "split", "brace", "cut", "elbow", "sit", "rivets", "plate", "cover", "pick"];
/** A fight as it stands after so many of the foes' turns, with a hand of so many cards. */
function fight(caseId) {
  const deck = (v.deck === "" ? PLAIN : v.deck.split(",")).filter((c) => c in game.content.cards).map((card) => ({ card, upgraded: false }));
  let state = newRun(game, { seed: seed(5), difficulty: "hard", deck });
  state.run.act = game.content.cases[caseId].act;
  state.run.relics = [...new Set([...state.run.relics, ...Object.keys(game.content.relics)])].slice(0, Number(v.relics));
  state.run.favors = Object.keys(game.content.favors).slice(0, Number(v.jars));
  startEncounter({ game, state, log: createLog(false) }, { caseId, soured: false, street: null });
  for (let t = 0; t < Number(v.turns); t++) {
    state = step(game, state, legalActions(game, state).find((w) => w.key.startsWith("endTurn")).action).state;
    state.run.hp = state.run.maxHp;
  }
  const { hand, unseen, discard } = state.screen.enc.piles;
  while (hand.length < Number(v.hand) && unseen.length + discard.length > 0) hand.push({ uid: (unseen.length > 0 ? unseen : discard).pop(), paired: false });
  state.run.hp = Number(v.hp);
  return state;
}

/** What is wrong with the page as it stands, in the page. */
function faults() {
  const out = [], W = innerWidth, H = innerHeight;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const all = (q) => [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== "hidden" && e.closest("[inert]") === null; });
  const seen = (el) => {
    // As a finger meets it: across and down through the first point of it that is its own.
    const r = box(el), mine = (x, y) => { const h = document.elementFromPoint(x, y); return h !== null && (el === h || el.contains(h)); };
    for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.3, 0.7, 0.12, 0.88]) {
      const x = r.x + r.w * fx, y = r.y + r.h * fy;
      if (!mine(x, y)) continue;
      const run = (dx, dy) => { let n = 0; while (n < 60 && mine(x + dx * (n + 1), y + dy * (n + 1))) n++; return n; };
      return { w: run(1, 0) + run(-1, 0) + 1, h: run(0, 1) + run(0, -1) + 1 };
    }
    return null;
  };
  const press = [["card", '[data-hand-card]'], ["Moult", '[data-control="moult"]'], ["END TURN", '[data-control="end-turn"]'], ["UNDO", '[data-control="undo"]'], ["foe", '[data-control="aim-at"]'], ["pile", '[data-control^="open-"]'], ["bar", '[data-control="deck"], [data-control="map"], [data-control="rules"], [data-control="settings"]']];
  const up = document.querySelector("[data-peek]") !== null;
  for (const [name, q] of press) for (const el of all(q)) {
    const s = seen(el);
    if (s === null) { if (!(up && name === "card")) out.push(`${name} ${el.getAttribute("aria-label") ?? el.dataset.handCard ?? ""}: nothing of it can be pressed`); }
    else if (s.w < 43.5 || s.h < 43.5) out.push(`${name} ${el.getAttribute("aria-label") ?? el.dataset.handCard ?? ""}: ${s.w} by ${s.h} to a finger`);
  }
  const parts = [...all("[data-plate-of]").map((e) => ["plate " + e.dataset.plateOf, e]), ...all("[data-intent-of]").map((e) => ["intent " + e.dataset.intentOf, e]), ...all('[data-region="moult"]').map((e) => ["Moult", e]), ...all('[data-hand-card]').filter((e) => e.querySelector("[data-jar]") === null).map((e) => ["card " + e.dataset.handCard, e]), ...all('[data-control="end-turn"], [data-control="undo"], [data-region="rack"], [data-region="orders"], [data-region="says"], [data-region="other-blow"], [data-region="cast"], [data-region="in-play"], [data-region="eats"], [data-region="did"], [data-region="choice"], [data-region="run-bar"]').map((e) => [e.dataset.region ?? e.dataset.control, e]), ...all('[data-region="band"] > .col').map((e) => ["counters", e]), ...all("[data-peek]").map((e) => ["the card picked up", e]), ...all("#yard-tip").map((e) => ["the words held", e])].map(([n, e]) => [n, box(e)]);
  for (let i = 0; i < parts.length; i++) {
    const [n, a] = parts[i];
    if (a.x < -1 || a.y < -1 || a.x + a.w > W + 1 || a.y + a.h > H + 1) out.push(`${n} goes off the page: ${[a.x, a.y, a.x + a.w, a.y + a.h].map(Math.round)}`);
    for (const [m, b] of parts.slice(i + 1)) {
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (w <= 1.5 || h <= 1.5) continue;
      const pair = `${n}|${m}`;
      // It stands over her own figure and the jars at her feet, and that is its place.
      if (/picked up|words held/.test(pair) && /rack|in-play|cast|card \d/.test(pair)) continue;
      out.push(`${m} on ${n}: ${Math.round(w)} by ${Math.round(h)}`);
    }
  }
  const small = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t !== null; t = walk.nextNode()) {
    const el = t.parentElement;
    if (t.data.trim() === "" || el === null || el.closest('[inert], style, script, [aria-hidden="true"][style*="-4000"]') !== null || el.getClientRects().length === 0) continue;
    const px = parseFloat(getComputedStyle(el).fontSize) * (el.getBoundingClientRect().height / Math.max(1, el.offsetHeight || el.getBoundingClientRect().height));
    if (px < 11) small.set(t.data.trim().slice(0, 24), px.toFixed(1));
  }
  for (const [words, px] of small) out.push(`"${words}" is ${px} px`);
  return out;
}

const browser = await launch();
const [width, height] = v.size.split("x").map(Number);
async function open(state) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: v.play === undefined ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  the page threw:", e.message.split("\n")[0]));
  await page.goto(new URL("index.html?hooks=1", v.at.endsWith("/") ? v.at : `${v.at}/`).href);
  await page.waitForFunction(() => window.__yard !== undefined);
  await page.evaluate((s) => window.__yard.loadSave(s), JSON.parse(JSON.stringify(state)));
  await still(page);
  return { page, f: await finger(page, "chromium"), close: () => ctx.close() };
}
/** The page waits for her, on something new where `was` says what was before. */
async function still(page, was = null) {
  await page.waitForFunction((r) => { const y = window.__yard; return y.idle() && y.pressable?.() !== false && (r === null || y.revision() !== r); }, was, { timeout: 40_000 });
  await page.waitForTimeout(250);
}
/** A point of a thing that a finger meets, its middle first. */
const spot = (page, q, nth = 0) => page.evaluate(([q, nth]) => {
  const el = document.querySelectorAll(q)[nth];
  if (el === undefined) return null;
  const r = el.getBoundingClientRect();
  for (const fy of [0.5, 0.3, 0.75, 0.12]) for (const fx of [0.5, 0.25, 0.75, 0.1]) {
    const x = r.left + r.width * fx, y = r.top + r.height * fy, h = document.elementFromPoint(x, y);
    if (h !== null && (el === h || el.contains(h))) return { x, y };
  }
  return null;
}, [q, nth]);
const legal = (page) => page.evaluate(() => (window.__yard.observation()?.legal ?? []).map((l) => ({ key: l.key, a: l.action })));

/** A moment of the fight, made by a finger; what undoes it. */
const MOMENTS = {
  rest: async () => async () => undefined,
  table: async ({ page, f }) => lift(page, f, (l) => l.a.t === "play" && l.a.target === null),
  foe: async ({ page, f }) => lift(page, f, (l) => l.a.t === "play" && l.a.target !== null),
  jar: async ({ page, f }) => { const at = await spot(page, "[data-jar]"); if (at === null) return null; await tap(f, at); return async () => { await tap(f, at); }; },
  // Pad It Out played (it needs --deck pad,...), and two cards marked for it.
  give: async ({ page, f }) => {
    const pad = '[data-hand-card]:has([data-card="Pad It Out"])';
    if (await spot(page, pad) === null) return null;
    const was = await page.evaluate(() => window.__yard.revision());
    await tap(f, await spot(page, pad));
    await page.waitForTimeout(250);
    await tap(f, await spot(page, pad));
    await still(page, was);
    for (const n of [0, 2]) { await tap(f, await spot(page, "[data-hand-card]:not(:has([data-jar]))", n)); await page.waitForTimeout(250); }
    return async () => undefined;
  },
  read: async ({ page, f }) => held(page, f, await spot(page, "[data-hand-card]", 2)),
  moult: async ({ page, f }) => held(page, f, await spot(page, '[data-control="moult"]')),
  tell: async ({ page, f }) => held(page, f, await page.evaluate(() => { const p = document.querySelector('[data-plate-owner="enemy"]').getBoundingClientRect(); return { x: p.left + p.width / 2, y: p.top - 30 }; })),
};
async function lift(page, f, which) {
  const l = (await legal(page)).find(which);
  if (l === undefined) return null;
  const at = await spot(page, `[data-hand-card="${l.a.card}"]`);
  await tap(f, at);
  return async () => { await page.evaluate(() => window.__yard.revision()); };
}
/** A finger held where it is until the words it asks for stand there. A page that heard the finger late opens them only as it lifts (Tip.tsx), so it is asked again. */
async function held(page, f, at) {
  if (at === null) return null;
  const said = () => page.waitForFunction(() => document.querySelector("#yard-tip, [data-peek]") !== null, null, { timeout: 1500, polling: 50 }).then(() => true, () => false);
  for (let n = 0; n < 6; n++) {
    await f.down(at);
    if (await said()) { await page.waitForTimeout(200); return async () => { await f.up(); await page.waitForTimeout(200); }; }
    await f.up();
    await page.waitForTimeout(400);
    const close = await spot(page, "[data-tip-close]");
    if (close !== null) await tap(f, close);
    await page.waitForTimeout(400);
  }
  console.log("  held six times, and nothing was said while it was");
  return null;
}

if (v.play === undefined) {
  let bad = 0;
  for (const id of ids) for (const as of v.as.split(",")) {
    const o = await open(fight(id));
    const undo = await MOMENTS[as](o);
    if (undo === null) { console.log(`${id} ${as}: nothing to do it with`); await o.close(); continue; }
    await o.page.waitForTimeout(350);
    const file = `${v.out}/${id}-${as}-${v.size}.png`;
    await o.page.screenshot({ path: file });
    const wrong = await o.page.evaluate(faults);
    bad += wrong.length;
    console.log(`${id} ${as} ${v.size}: ${wrong.length === 0 ? "nothing wrong" : wrong.join("; ")}`);
    await undo();
    await o.close();
  }
  console.log(`${bad} found`);
} else await playThrough(v.play);
await browser.close();

/** A whole fight by taps: what the rules' own turn allows, the hardest hit first, Shell when a blow comes, Moult when her shell is full. */
async function playThrough(caseId) {
  const o = await open(fight(caseId)), { page, f } = o;
  let n = 0, shots = 0;
  const shot = async (name) => { await page.screenshot({ path: `${v.out}/play-${caseId}-${String(++shots).padStart(2, "0")}-${name}.png` }); };
  const revision = () => page.evaluate(() => window.__yard.revision());
  const press = async (q, what) => { const at = await spot(page, q); if (at === null) { await shot("stuck"); throw new Error(`${what}: no point of it can be pressed`); } await tap(f, at); };
  await shot("start");
  for (; n < 200; n++) {
    const kind = await page.evaluate(() => document.body.getAttribute("data-page-kind"));
    if (kind !== "fight") break;
    const now = await page.evaluate(() => { const o = window.__yard.observation?.() ?? null, e = o?.screen; return e?.view !== "encounter" ? null : { turn: e.turn, coming: e.incoming.total, block: e.block, holds: e.mech?.moult?.holds, foes: e.enemies.map((x) => [x.uid, x.hp, x.block]) }; });
    const l = await legal(page), was = await revision();
    const plays = l.filter((x) => x.a.t === "play"), moult = l.find((x) => x.key.startsWith("mech:moult:moult"));
    const hits = plays.filter((x) => x.a.target !== null), rest = plays.filter((x) => x.a.target === null);
    const weak = now === null ? null : [...now.foes].sort((a, b) => a[1] + a[2] - b[1] - b[2])[0]?.[0];
    const play = (now !== null && now.coming > now.block ? rest[0] : undefined) ?? hits.find((x) => x.a.target === weak) ?? hits[0] ?? rest[0];
    if (moult !== undefined && now !== null && now.block >= (now.holds ?? 30) * 0.8 && play !== undefined) {
      await press('[data-control="moult"]', "Moult");
    } else if (play !== undefined) {
      const card = `[data-hand-card="${play.a.card}"]`;
      await press(card, play.key);
      await page.waitForTimeout(160);
      if (await revision() !== was) throw new Error(`${play.key}: one press on the card spent it`);
      if (shots < 4) await shot("up");
      await press(play.a.target === null ? card : `[data-spot="e${play.a.target}"]`, `${play.key}, the second press`);
    } else {
      const end = l.find((x) => x.a.t === "endTurn"), any = l[0];
      if (end !== undefined) await press('[data-control="end-turn"]', "END TURN");
      else { console.log(`  asked: ${any?.key}`); await shot("asked"); await press(any.a.card === undefined ? `[data-action-key="${any.key}"]` : `[data-hand-card="${any.a.card}"]`, any.key); await page.waitForTimeout(200); const give = await spot(page, '[data-region="band"] .row button:not([data-control="undo"])'); if (give !== null) await tap(f, give); }
    }
    await still(page, was).catch(() => { throw new Error(`${play?.key ?? "END TURN"}: pressed, and the game did not move`); });
  }
  await shot("end");
  console.log(`${caseId}: ${n} actions by touch alone, then the page is ${await page.evaluate(() => document.body.getAttribute("data-page-kind"))}`);
  await o.close();
}
