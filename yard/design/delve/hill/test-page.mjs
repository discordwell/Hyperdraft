// node test-page.mjs: what the built page promises to a finger and a mouse, held in a browser. It needs one, so it is not part of test.mjs.
// Each of these was once told by somebody who played it (2026-12-28). Prints a line for each promise and ends with 1 if one is broken.
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { H, W } from "./rules.mjs";

const here = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(join(here, "../../../packages/shell/package.json"))("@playwright/test");
const root = join(homedir(), ".cache/ms-playwright"), shells = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort() : [];
const exe = shells.length === 0 ? undefined : readdirSync(join(root, shells.at(-1))).map((e) => join(root, shells.at(-1), e, "chrome-headless-shell")).find(existsSync);
const url = `${pathToFileURL(join(here, "index.html"))}#taught=1&act=0`;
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

{
  const g = await open({ width: 844, height: 390 }, "&seed=1"), [x, y] = await g.cell(7 + 2 * W);
  await g.touch("touchStart", x, y);
  await g.p.waitForTimeout(600);
  const reads = await g.of(() => document.getElementById("tip").offsetWidth > 0);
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
  // On a slow machine the press may come after the half second, and then it counts, so the page itself takes the time of both.
  const inside = await g.done(), swings = await g.swings();
  await g.of(() => {
    const t = (window.__times = { rest: performance.now(), down: null }), frame = () => { if (window.__hill.v.moves()) t.rest = performance.now(); if (t.down === null) requestAnimationFrame(frame); };
    document.addEventListener("pointerdown", (e) => { t.down ??= e.timeStamp; }, true);
    frame();
  });
  await g.p.waitForFunction(() => !window.__hill.v.moves());
  await g.tap(422, 250);
  await g.p.waitForTimeout(1200);
  await g.still();
  const after = await g.of(() => window.__times.down - window.__times.rest), late = after > 450, more = await g.swings();
  holds(`a press as the hill comes to rest does nothing${late ? " (not tried, this machine is too slow)" : ""}`, inside === 1 && (late || more === swings), `${Math.round(after)} ms after it, rooms ${inside}, swings ${swings} and then ${more}`);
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
{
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
holds("no error on the page", errors.length === 0, errors[0]);
await browser.close();
process.exitCode = broken > 0 ? 1 : 0;
