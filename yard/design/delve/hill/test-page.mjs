// node test-page.mjs: what the built page promises to a finger and a mouse, held in a browser. It needs one, so it is not part of test.mjs.
// Each of these was once told by somebody who played it (2026-12-28). Prints a line for each promise and ends with 1 if one is broken.
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { HAS, R, W, bearSign, canMeet, dig, known, reach, start, way } from "./rules.mjs";
import { dice } from "./ground.mjs";

const here = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(join(here, "../../../packages/shell/package.json"))("@playwright/test");
const root = join(homedir(), ".cache/ms-playwright"), shells = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort() : [];
const exe = shells.length === 0 ? undefined : readdirSync(join(root, shells.at(-1))).map((e) => join(root, shells.at(-1), e, "chrome-headless-shell")).find(existsSync);
const url = `${pathToFileURL(join(here, "index.html"))}#taught=1&act=0`;
/** `node test-page.mjs bear` holds only what it says of the bear. */
const bear = process.argv[2] === "bear";
let broken = 0;
const holds = (what, ok, more = "") => { console.log(`${ok ? "ok    " : "BROKEN"} ${what}${ok || !more ? "" : `: ${more}`}`); if (!ok) broken++; };
const browser = await chromium.launch({ executablePath: exe, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
const errors = [];
async function open(size, at) {
  const phone = size.width < 1000, ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(url + at);
  await p.waitForFunction(() => window.__hill?.s !== undefined);
  await p.waitForTimeout(700);
  const line = await ctx.newCDPSession(p), touch = (type, x, y) => line.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const of = (what) => p.evaluate(what), still = () => p.waitForFunction(() => !window.__hill.busy && !window.__hill.v.moves(), null, { timeout: 30000 });
  return { p, touch, of, still, cell: (i) => p.evaluate((n) => window.__hill.at(n), i), swings: () => of(() => window.__hill.s.swings), done: () => of(() => window.__hill.s.rooms.filter((r) => r.done).length), tap: async (x, y) => { await touch("touchStart", x, y); await touch("touchEnd"); } };
}

if (!bear) {
  const g = await open({ width: 844, height: 390 }, "&seed=1"), [x, y] = await g.cell(7 + 2 * W);
  await g.touch("touchStart", x, y);
  const reads = await g.p.waitForFunction(() => document.getElementById("tip").offsetWidth > 0, null, { timeout: 4000 }).then(() => true, () => false);
  await g.touch("touchEnd");
  await g.p.waitForTimeout(900);
  holds("a finger that rests reads, and does nothing when it lifts", reads && (await g.swings()) === 0, `read ${reads}, swings ${await g.swings()}`);
  const cam = await g.of(() => window.__hill.v.cam);
  await g.touch("touchStart", x, 300);
  for (let n = 1; n <= 8; n++) await g.touch("touchMove", x, 300 - n * 20);
  await g.touch("touchEnd");
  await g.p.waitForTimeout(1200);
  holds("a pull turns the hill and digs nothing", (await g.of(() => window.__hill.v.cam)) > cam + 2 && (await g.swings()) === 0);
  await g.touch("touchStart", x, 100);
  for (let n = 1; n <= 12; n++) await g.touch("touchMove", x, 100 + n * 22);
  await g.touch("touchEnd");
  await g.p.waitForTimeout(1800);
  await g.tap(...(await g.cell(7 + 2 * W)));
  await g.p.waitForTimeout(200); await g.still();
  const dug = await g.swings();
  await g.p.tap("#undo");
  await g.p.waitForTimeout(200);
  holds("a tap digs, and UNDO takes it back", dug === 2 && (await g.swings()) === 0, `${dug}, then ${await g.swings()}`);
  // To a room in as many taps as it takes; she may stop on the way.
  const door = await g.of(() => window.__hill.s.rooms.find((r) => r.band === 0 && r.kind === "fight").cells[1]);
  for (let n = 0; n < 6 && (await g.done()) === 0; n++) { await g.tap(...(await g.cell(door))); await g.p.waitForTimeout(150); await g.p.waitForFunction(() => !window.__hill.busy, null, { timeout: 30000 }); }
  // The hill is on its way to the next layer or has only just come to rest there: what is pressed now was meant for what lay here before.
  // On a slow machine the press may come after that moment, and then it counts, so the page itself takes the time of both.
  const inside = await g.done(), swings = await g.swings();
  await g.of(() => {
    const t = (window.__times = { rest: performance.now(), down: null }), frame = () => { if (window.__hill.v.moves()) t.rest = performance.now(); if (t.down === null) requestAnimationFrame(frame); };
    document.addEventListener("pointerdown", (e) => { t.down ??= e.timeStamp; }, true);
    frame();
  });
  await g.p.waitForFunction(() => !window.__hill.v.moves());
  const block = await g.cell(await g.of(() => { const { s, Q } = window.__hill; return Q.targets(s).find((i) => i > 10 * 15) ?? 10 * 15; }));
  await g.tap(...block);
  await g.p.waitForTimeout(300);
  const looks = await g.of(() => document.getElementById("tip").offsetWidth > 0);
  await g.p.waitForTimeout(2100);
  await g.still();
  const after = await g.of(() => window.__times.down - window.__times.rest), late = after > 850, more = await g.swings();
  holds(`a press as the hill comes to rest shows what lies there and digs nothing${late ? " (not tried, this machine is too slow)" : ""}`, inside === 1 && (late || (looks && more === swings)), `${Math.round(after)} ms after it, words ${looks}, rooms ${inside}, swings ${swings} and then ${more}`);
  if (more > swings) { await g.p.tap("#undo"); await g.p.waitForTimeout(300); }
  await g.p.tap("#undo");
  await g.p.waitForTimeout(300);
  holds("UNDO takes back a room as well", (await g.done()) === 0 && (await g.swings()) < swings);
  await g.p.tap("#corner button:nth-child(3)");
  await g.p.tap("#menu .two button:nth-child(2)");
  const under = await g.of(() => [window.__hill.s.hard, window.__hill.s.swings]);
  await g.p.tap("#menu button:nth-of-type(2)");
  await g.p.waitForTimeout(300);
  holds("Hard sets the next hill and leaves this one alone", under[0] === false && (await g.of(() => window.__hill.s.hard)) === true, JSON.stringify(under));
}
if (!bear) {
  // Every block of the first layers and every plate, each with its words: none of them on a plate, a button or a card, or off the page.
  const bad = []; let read = 0;
  for (const size of [{ width: 1500, height: 811 }, { width: 1728, height: 934 }, { width: 844, height: 390 }]) for (const seed of [1, 10, 254]) {
    const g = await open(size, `&seed=${seed}&hard=0`);
    const over = () => g.of(() => {
      const box = (e) => e.getBoundingClientRect(), t = box(document.getElementById("tip"));
      if (t.width === 0) return null;
      if (t.left < 0 || t.top < 0 || t.right > innerWidth || t.bottom > innerHeight) return "off the page";
      return [...document.querySelectorAll("#has > .row, #cart, #corner button, #undo, #den, #ends, #teach, #menu")].filter((e) => { const b = box(e); return b.width > 0 && t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top; }).map((e) => e.id || e.ariaLabel).join(" ");
    });
    await g.of(() => window.__hill.v.roll(1, true));
    for (let i = W; i < 12 * W; i += size.width > 1700 ? 5 : 2) {
      const [x, y] = await g.cell(i);
      if (y < 4 || y > size.height - 4 || (await g.p.evaluate(([a, b]) => document.elementFromPoint(a, b)?.id, [x, y])) !== "hill") continue;
      if (size.width < 1000) { await g.touch("touchStart", x, y); await g.p.waitForTimeout(330); } else await g.p.mouse.move(x, y);
      const on = await over();
      if (on !== null) read++;
      if (on) bad.push(`${size.width} seed ${seed} at ${i % W},${Math.floor(i / W)} over ${on}`);
      if (size.width < 1000) await g.touch("touchEnd");
    }
    const plates = async (when) => { for (const at of ["#health", "#level", "#cart", "#den", "#ends", "#undo", "#corner button:nth-child(1)", "#corner button:nth-child(2)", "#corner button:nth-child(3)"]) { await g.p.hover(at); const on = await over(); if (on === null) bad.push(`${at} says nothing${when}`); else if (on) bad.push(`${at} over ${on}${when}`); } };
    if (size.width > 1000) {
      await plates("");
      await g.p.click("#corner button:nth-child(3)");
      const on = await over();
      if (on) bad.push(`the menu's own word over ${on}`);
      await plates(" with the menu open");
    }
    await g.p.context().close();
  }
  holds(`no word lies over what is to be read or pressed (${read} words)`, bad.length === 0 && read > 200, `${bad.length}, first ${bad[0]}`);
}
if (!bear) {
  // The ore of a hill has one colour, in the cart and in the words for a glint.
  const bad = [];
  for (const act of [0, 1, 2]) {
    const g = await open({ width: 1500, height: 811 }, "&seed=1&hard=0");
    await g.p.evaluate((n) => { window.__act = n; }, act);
    await g.of(() => { const { s, put } = window.__hill; put({ ...s, act: window.__act, ore: 3 }, s.at); });
    await g.p.waitForTimeout(300);
    const i = await g.of(() => { const { s, Q } = window.__hill; return s.seen.findIndex((n, j) => n === 1 && Q.glint(s, j) === "blue"); });
    await g.p.mouse.move(...(await g.cell(i)));
    await g.p.waitForTimeout(150);
    const [said, is] = await g.of(async () => {
      const [a, b] = [true, false].map((full) => { const c = document.createElement("canvas"), x = c.getContext("2d"), p = document.querySelector("#cart img"); c.width = p.naturalWidth; c.height = p.naturalHeight; if (full) x.drawImage(p, 0, 0); return [...x.getImageData(0, 0, c.width, c.height).data]; }), n = { red: 0, green: 0, blue: 0 };
      // The strong colours of the ore on the cart: the cart itself is brown and grey.
      for (let q = 0; q < a.length; q += 4) { const [r, h, l] = a.slice(q, q + 3), top = Math.max(r, h, l), low = Math.min(r, h, l); if (a[q + 3] < 200 || b[q + 3] > 0 || top < 150 || (top - low) / top < 0.42) continue; n[top === r ? "red" : top === h ? "green" : "blue"]++; }
      return [document.getElementById("tip").textContent, Object.entries(n).sort((p, q) => q[1] - p[1])[0][0]];
    });
    if (!said.includes(`Something ${is}`)) bad.push(`act ${act}: the ore is ${is}, and it says ${said}`);
    // Pieces of what breaks at the edge stay in the hill.
    await g.of(() => { const { s, put, v } = window.__hill, rock = s.rock.map((k, j) => (Math.floor(j / 15) >= 2 && Math.floor(j / 15) <= 4 ? 0 : k)); put({ ...s, rock }, s.at); for (let n = 0; n < 8; n++) for (const x of [30, 44]) v.crumbs(x, ["#ffffff"], 20, 2.5); });
    await g.p.waitForTimeout(1500);
    const outside = await g.of(() => window.__hill.v.bits.filter((q) => q.x < 0 || q.x > 15).length);
    if (outside > 0) bad.push(`act ${act}: ${outside} pieces beside the hill`);
    await g.p.context().close();
  }
  holds("a glint is called by the colour of the ore, and no piece flies out of the hill", bad.length === 0, bad.join("; "));
}
{
  // What the page says of a way with the bear in it is what the way then does. The whole hill is lit, so nothing is hidden from what is
  // foretold, and nothing new makes her stop halfway.
  const has = (e, more = () => true) => (o) => o.said.events.some((x) => x.e === e && more(x)), room = (o) => o.s.rooms.find((r) => !r.open && r.cells.includes(o.i)), up = (o) => o.s.bear.up && !o.s.bear.hers;
  const KINDS = {
    "her way into its den": (o) => room(o)?.kind === "den" && !o.said.state.end,
    "a fall in its den": (o) => room(o)?.kind === "den" && o.said.state.end === "lost",
    "its waking": (o) => has("hears", (e) => e.rises)(o) && !has("meets")(o),
    "its coming": (o) => up(o) && o.said.events.filter((e) => e.e === "comes").length > 3 && !has("meets")(o) && !has("struck")(o),
    "a meeting in the rock": (o) => up(o) && has("meets")(o) && !o.said.state.end && o.blocks[0] !== "b",
    "its coming while she walks": (o) => up(o) && o.said.events[0].e === "comes" && has("swing")(o) && !has("meets")(o),
    "a meeting before she has swung": (o) => up(o) && o.blocks[0] !== "b" && has("meets")(o) && !has("swing")(o) && !o.said.state.end,
    "a fall in the rock": (o) => up(o) && has("over", (e) => e.where === "bear")(o),
    "her going for it": (o) => o.blocks[0] === "b" && !o.said.state.end,
    "a stone on it": (o) => up(o) && has("struck", (e) => e.by === "stone")(o),
    "a keg beside it": (o) => up(o) && has("struck", (e) => e.by === "bang")(o),
    "its loss of her at the water": (o) => up(o) && has("deaf")(o),
    "a room it goes through": (o) => up(o) && has("tramples")(o),
    "the strongroom": (o) => room(o)?.kind === "vault" && !o.s.bear.hers && !o.said.state.end,
    "a seam with it": (o) => o.s.bear.hers && o.s.has[o.i] === HAS.SEAM,
    "the hall with it": (o) => o.s.bear.hers && o.s.rock[o.i] === R.HALL && o.said.state.end === "won",
  };
  const found = new Map();
  for (let seed = 2; seed < 600 && found.size < Object.keys(KINDS).length; seed++) {
    // Not by threes: that is how the kinds of hills go by.
    let s = { ...start({ seed }), breath: seed % 5 === 0 ? 40 : 5 };
    s = { ...s, seen: s.seen.map(() => 2), level: [0, 6, 6, 16][seed % 4] };
    const d = dice(seed);
    for (let n = 0; n < 40 && !s.end; n++) {
      const map = reach(s), all = [];
      for (let i = W; i < s.rock.length; i++) if (map.cost[i] > 0 && map.cost[i] < 16) { const blocks = way(s, i, map); if (blocks?.length > 0) all.push({ s, i, blocks }); }
      if (canMeet(s)) all.push({ s, i: s.bear.at, blocks: ["b"] });
      if (all.length === 0) break;
      // A few of them each time: the kinds are common enough, and a hill has hundreds of ways.
      for (const o of [...all.filter((x) => x.blocks[0] === "b" || room(x) || x.s.rock[x.i] === R.HALL || x.s.has[x.i] === HAS.SEAM), ...d.mix(all).slice(0, 12)]) {
        o.said = dig(s, o.blocks, false);
        for (const [name, is] of Object.entries(KINDS)) if (!found.has(name) && is(o)) found.set(name, { ...o, seed });
      }
      s = dig(s, d.pick(all.slice(-Math.ceil(all.length / 2))).blocks, false).state;
    }
  }
  const missing = Object.keys(KINDS).filter((k) => !found.has(k)), bad = [];
  let told = 0;
  const g = await open({ width: 1500, height: 811 }, "&seed=1&hard=0&pace=0.3");
  const numbers = () => g.of(() => { const t = (at) => { const e = document.querySelector(at); return e.offsetWidth > 0 ? e.textContent : ""; }; return { hall: t("#ends .nums span:last-child"), left: t("#breath > :last-child"), icon: document.querySelector("#breath .pic").dataset.is, takes: t("#takes .n") }; });
  for (const [name, o] of found) {
    await g.p.mouse.move(60, 400);
    await g.p.evaluate((s) => window.__hill.put({ ...s, act: 0 }, s.at), o.s);
    await g.p.evaluate((i) => window.__hill.v.roll(Math.floor(i / 15) - 1, true), o.i);
    await g.p.waitForTimeout(650);
    await g.p.mouse.move(...(await g.cell(o.i)));
    await g.p.waitForTimeout(120);
    const w = await g.p.evaluate((i) => { const x = window.__hill.wayTo(i); return x === null ? null : { after: x.after, blocks: x.blocks }; }, o.i);
    if (w === null) { bad.push(`${name}, seed ${o.seed}: no way is shown`); continue; }
    const before = await numbers();
    await g.p.mouse.down(); await g.p.mouse.up();
    await g.p.mouse.move(60, 400);
    await g.p.waitForFunction(() => !window.__hill.busy, null, { timeout: 60000 });
    await g.p.waitForTimeout(400);
    const [is, health] = await g.of(() => [window.__hill.s, Number(document.querySelector("#health").children[1].textContent)]), after = await numbers(), pick = (s) => JSON.stringify([s.health, s.short, s.ore, s.gold, s.level, s.ahead, s.breath, s.over, s.at, s.end, s.bear, bearSign(known(s))]);
    told++;
    if (pick(is) !== pick(w.after)) bad.push(`${name}, seed ${o.seed}, swings ${o.s.swings} to ${is.swings} and not ${w.after.swings}, blocks ${w.blocks.map((i) => is.rock[i])}: told ${pick(w.after)}, is ${pick(is)}`);
    else if (health !== is.health) bad.push(`${name}, seed ${o.seed}: health ${is.health}, and the page says ${health}`);
    // Once a hill is over, the bear's window keeps what it showed last.
    else if (!is.end && JSON.stringify(before) !== JSON.stringify(after)) bad.push(`${name}, seed ${o.seed}: the page said ${JSON.stringify(before)}, and then ${JSON.stringify(after)}`);
  }
  holds(`what is foretold of the bear is what comes (${told} ways of ${Object.keys(KINDS).length} kinds)`, bad.length === 0 && missing.length === 0, [...bad, missing.length > 0 ? `not found: ${missing.join(", ")}` : ""].filter(Boolean).join("\n         "));
}
if (!bear) {
  // The last page names the hill that comes, and it is that one that comes, of another kind each time. The first hill of all has no name. A lost hill shows no way through.
  const g = await open({ width: 844, height: 390 }, "&seed=1&hard=0"), names = { powder: "Powder Hill", wet: "The Wet Hill", deep: "The Deep Hill" }, bad = [];
  for (let n = 0, was = null; n < 5; n++) {
    const lost = n % 2 === 1;
    // A shaft down to the hall with her at its foot: the next swing is the last one.
    await g.p.evaluate((falls) => {
      const { s, put, Q, v } = window.__hill, at = (Q.HALL_Y - 1) * Q.W + 7, rock = s.rock.slice();
      rock[at] = Q.R.OPEN;
      put({ ...s, rock, level: falls ? 0 : 30, health: falls ? 1 : 40, rooms: s.rooms.map((r) => (r.cells.includes(at) ? { ...r, open: true, done: true } : r)) }, at);
      v.roll(Q.HALL_Y - 3, true);
    }, lost);
    await g.p.waitForTimeout(1200);
    await g.tap(...(await g.cell(await g.of(() => window.__hill.Q.HALL_Y * window.__hill.Q.W + 7))));
    await g.p.waitForFunction(() => document.getElementById("end").style.display === "grid", null, { timeout: 30000 });
    const [title, says, ways] = await g.of(() => [document.querySelector("#end .named")?.textContent ?? null, document.querySelector("#end .next small").textContent, document.querySelectorAll("#ways i").length]);
    await g.p.tap("#end .next");
    await g.p.waitForTimeout(400);
    const [kind, over] = await g.of(() => [window.__hill.s.kind, document.getElementById("great").textContent]);
    if (title !== (names[was] ?? null)) bad.push(`${was} is called ${title}`);
    if (says !== names[kind] || over !== names[kind]) bad.push(`the button says ${says}, the page ${over}, and it is ${kind}`);
    if (kind === was || (was === null && kind !== "powder")) bad.push(`${kind} after ${was}`);
    if (ways !== (lost ? 0 : 3)) bad.push(`${ways} ways on the page of a ${lost ? "lost" : "won"} hill`);
    was = kind;
  }
  holds("NEXT HILL names the hill that comes, and a lost hill shows no way through", bad.length === 0, bad.join("; "));
  await g.p.context().close();
}
if (!bear) {
  // The last page with the most it can have to say: every kind of end, every thing that can be new, on every size it is played on.
  const bad = [];
  for (const [width, height] of [[844, 390], [667, 375], [1500, 811], [1728, 934]]) {
    const g = await open({ width, height }, "&seed=4&hard=0");
    const tall = await g.of(() => {
      const { s, ends, Q } = window.__hill, out = [], rooms = s.rooms.map((r) => ({ ...r, open: true, done: true, gone: r.kind !== "den" })), base = { ...s, rooms, gold: 14, health: 48, level: 25, breath: 58 };
      const hers = { ...base.bear, up: true, hers: true }, up = { ...base.bear, up: true }, best = { ore: 12, quiet: true, heard: 183 };
      const all = [["past", base, true], ["away", { ...base, bear: up }, true], ["with", { ...base, bear: hers }, true], ["lost in a room", { ...base, health: 0, short: 38, fell: 3, end: "lost" }, false], ["lost in the hall", { ...base, health: 0, short: 38, fell: null, end: "lost" }, false], ["lost to the bear", { ...base, health: 0, short: 38, where: "bear", end: "lost" }, false]];
      for (const [name, state, won] of all) for (const f of [...Q.FINDS, "great"]) {
        ends(state, won, { found: [f, ...Q.FINDS], best });
        const e = document.getElementById("end"), box = e.getBoundingClientRect(), next = e.querySelector(".next").getBoundingClientRect();
        if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth || e.scrollHeight > e.clientHeight + 1 || next.bottom > box.bottom || next.height < 40) out.push(`${name}, new ${f}: ${Math.round(box.top)} to ${Math.round(box.bottom)} of ${innerHeight}, ${e.scrollHeight} in ${e.clientHeight}, the button ${Math.round(next.top)} to ${Math.round(next.bottom)}`);
      }
      return out;
    });
    if (tall.length > 0) bad.push(`${width}x${height}: ${tall.length}, first ${tall[0]}`);
    await g.p.context().close();
  }
  holds("the last page fits with all it can have to say", bad.length === 0, bad.join("\n         "));
}
if (!bear) {
  // A way that something new breaks off says what it was, for as long as one points at the rest of it.
  const g = await open({ width: 1500, height: 811 }, "&seed=2&hard=0"), s = start({ seed: 2 }), map = reach(known(s));
  let to = -1;
  for (let i = W; i < 7 * W && to < 0; i++) { const blocks = way(known(s), i, map); if (blocks?.length > 1 && s.rock[i] !== R.ROOM) { const r = dig(s, blocks); if (r.stopped && r.state.rock[i] !== R.OPEN) to = i; } }
  const at = await g.cell(to);
  await g.p.mouse.click(...at);
  await g.p.waitForTimeout(300);
  await g.p.waitForFunction(() => !window.__hill.busy, null, { timeout: 30000 });
  await g.p.waitForTimeout(3200);
  const says = await g.of(() => document.getElementById("tip").textContent);
  holds("a way she breaks off says what for", to > 0 && /She stopped to look: [a-z]/.test(says), `to ${to}: ${says}`);
  await g.p.context().close();
}
if (!bear) {
  // What the last noise is worth is said before it is spent, and is so once it is.
  const g = await open({ width: 1500, height: 811 }, "&seed=1&hard=0"), bad = [];
  const asleep = await g.of(() => { const { s, put, Q, says } = window.__hill; put({ ...s, breath: 0 }, s.at); const o = Q.bearSign(Q.woken(Q.known(window.__hill.s))); return [says(), `Awake, it is with her after ${o.comes} noises, and takes ${o.cost}`]; });
  if (!asleep[0].endsWith(asleep[1])) bad.push(asleep.join(" / "));
  const at = await g.cell(await g.of(() => { const { s, Q } = window.__hill; return s.at + Q.W; }));
  await g.p.mouse.move(...at);
  await g.p.waitForTimeout(200);
  const told = await g.of(() => document.getElementById("tip").textContent);
  await g.p.mouse.click(...at);
  await g.p.waitForTimeout(300);
  await g.p.mouse.move(700, 5);
  await g.still();
  await g.p.waitForTimeout(300);
  const is = await g.of(() => [document.querySelector("#breath").lastElementChild.textContent, document.querySelector("#takes").lastElementChild.textContent.slice(1)]);
  if (!told.includes(`It wakes, and is with her after ${is[0]} noises. It takes ${is[1]}`)) bad.push(`it said ${told}, and then ${is.join(" and ")}`);
  holds("how soon the bear is with her is said while it sleeps", bad.length === 0, bad.join("; "));
  // Water let down beside the sleeping bear: said before the press and so after it, and from then on no number and no noise. What hits it wakes it all the same.
  const water = await g.of(() => {
    const { put, Q, v } = window.__hill, s = Q.start({ seed: 7 }), den = s.rooms.find((r) => r.kind === "den"), stone = (den.y - 2) * Q.W + den.x + 1, side = stone - 1, keg = (den.y - 2) * Q.W + den.x - 1;
    s.rock[side] = Q.R.OPEN; s.has[side] = 0; s.left[stone] = 1; s.breath = 21; s.at = side; s.act = 1;
    s.rock[keg] = Q.R.KEG; s.has[keg] = 0; s.left[keg] = 1; s.seen[keg] = 2;
    // Of the bang nothing else shall come but what it does to the bear.
    put(s, side); v.roll(den.y - 3, true);
    return [stone, keg, s.rock[stone - Q.W] === Q.R.SPRING];
  });
  const ear = () => g.of(() => ({ said: document.getElementById("tip").textContent, is: document.querySelector("#breath .pic").dataset.is, left: document.getElementById("breath").lastElementChild.textContent, says: window.__hill.says(), breath: window.__hill.s.breath, up: window.__hill.s.bear.up }));
  const points = async (i) => { await g.p.mouse.move(700, 5); await g.p.mouse.move(...(await g.cell(i))); await g.p.waitForTimeout(250); return ear(); };
  const press = async (i) => { await g.p.mouse.click(...(await g.cell(i))); await g.p.waitForTimeout(300); await g.p.mouse.move(700, 5); await g.still(); await g.p.waitForTimeout(400); return ear(); };
  await g.p.waitForTimeout(1200);
  const before = await points(water[0]), down = await press(water[0]), wet = [];
  if (!water[2] || !before.said.includes("it hears nothing any more") || before.is !== "deaf" || before.left !== "") wet.push(`before the press: ${JSON.stringify(before)}`);
  if (down.is !== "deaf" || down.left !== "" || !down.says.endsWith("Beside running water it hears nothing. Only what hits it wakes it")) wet.push(`after it: ${JSON.stringify(down)}`);
  const bang = await points(water[1]);
  if (!bang.said.includes("It hits the bear and wakes it") || !/is with her after \d+ noises?\. It takes \d+/.test(bang.said) || bang.is !== "paw") wet.push(`at the keg: ${JSON.stringify(bang)}`);
  const hit = await press(water[1]);
  if (down.breath !== 21 || !hit.up || hit.left !== bang.left) wet.push(`after the bang: ${JSON.stringify(hit)}`);
  holds("beside running water the bear hears nothing, and what hits it wakes it", wet.length === 0, wet.join("\n         "));
  // Bread is eaten as it is found, and a pick is hers.
  const column = await g.of(() => { const { s, put } = window.__hill; put({ ...s, kept: ["bread", "steel", "wool"] }, s.at); return [...document.querySelectorAll("#kept .pic")].map((e) => e.dataset.says).join("; "); });
  holds("what is used up is gone from the page", column.startsWith("Steel pick") && !column.includes(";"), column);
  // A stone man has no ore and one of the King's men has: two pictures, two words.
  const men = await g.of(() => { const { s, put } = window.__hill; put({ ...s, ahead: 2, carried: 3 }, s.at); return [...document.querySelectorAll("#ahead span")].map((e) => [e.dataset.says, e.firstElementChild.src]); });
  holds("a stone man and one of the King's men are told apart", men.length === 2 && men[0][0].includes("three ore") && men[1][0].includes("no ore") && men[0][1] !== men[1][1], JSON.stringify(men.map((m) => m[0])));
  await g.p.context().close();
}
holds("no error on the page", errors.length === 0, errors[0]);
await browser.close();
process.exitCode = broken > 0 ? 1 : 0;
