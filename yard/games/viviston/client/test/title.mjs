// The title and the tutorial by hand, on the game as it is built: with a mouse on a desk and a finger on a phone. Somebody new plays the tutorial through and begins a run; then, with that run under way, a button that
// asks for its second press is turned back by a press beside it, the tutorial is left in its third step, and the run lies as it lay (asked for so, 2026-12-24). From yard/, after
// `node harness/bin/yard.ts shelf-build --game viviston --out DIR`: node games/viviston/client/test/title.mjs DIR [folder for pictures] [Mbit of the line] [desk|phone] [learn|run]
// The last names one half of it: the tutorial played through, or all that comes after that.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const [SITE, PICTURES, MBIT = "0", ONLY, HALF] = process.argv.slice(2), here = (p) => new URL(p, import.meta.url);
const { chromium } = createRequire(here("../../../../packages/shell/package.json"))("@playwright/test");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml" };
const srv = createServer((q, r) => {
  let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) return void r.writeHead(404).end();
  r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "max-age=600" }).end(readFileSync(f));
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const b = await chromium.launch({ ...(existsSync(chromium.executablePath()) ? {} : { channel: "chrome" }), args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let wrong = 0;
try {
  for (const [form, viewport, more] of [["desk", { width: 1728, height: 934 }, {}], ["phone", { width: 844, height: 390 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].filter(([form]) => ONLY === undefined || form === ONLY)) {
    const c = await b.newContext({ viewport, ...more }), p = await c.newPage(), cdp = await c.newCDPSession(p), { width: W, height: H } = viewport, touch = form === "phone", t0 = Date.now();
    p.setDefaultTimeout(60000);
    const say = (...what) => console.log(form, `${((Date.now() - t0) / 1000).toFixed(1)}s`, ...what), check = (what, ok) => { if (!ok) wrong++; say(ok ? "yes" : "NO ", what); };
    p.on("pageerror", (e) => { wrong++; say(String(e)); });
    if (+MBIT > 0) { await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: (+MBIT * 1e6) / 8, uploadThroughput: 1e6 }); }
    const picture = async (name) => { if (PICTURES !== undefined) await p.screenshot({ path: join(PICTURES, `title-${form}-${name}.jpg`), type: "jpeg", quality: 90, timeout: 120000 }); };
    const finger = (type, at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === null ? [] : [{ x: at[0], y: at[1], radiusX: 11, radiusY: 14 }] });
    const pressAt = async (x, y) => { if (touch) return p.touchscreen.tap(x, y); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.down(); await p.waitForTimeout(50); await p.mouse.up(); };
    const press = async (css) => { const r = await p.locator(css).first().boundingBox(); await pressAt(r.x + r.width / 2, r.y + r.height / 2); };
    const on = (control) => `[data-control="${control}"]`, /* but for how much of its record has been sent, which goes on by itself */ kept = () => p.evaluate(() => { const run = JSON.parse(localStorage.getItem("yard.viviston.save")); if (run !== null) delete run.rec; return run === null ? null : JSON.stringify(run); });
    const ways = () => p.evaluate(() => [...document.querySelectorAll(".hf-start")].map((e) => ({ is: e.dataset.control, lit: e.classList.contains("hf-go"), asks: e.dataset.sure === "", says: e.innerText.replace(/\s+/g, " ").trim() })));
    const lit = async () => (await ways()).filter((w) => w.lit).map((w) => w.is).join(), asks = async () => (await ways()).filter((w) => w.asks).map((w) => w.says).join();
    const title = async () => { await p.waitForSelector(".hf-start"); await p.waitForFunction(() => document.querySelector('canvas[data-cranes="here"]') !== null); await p.waitForTimeout(600); };

    // The tutorial's own board.
    const at = (id) => p.evaluate((id) => { const s = fight.stage, q = /^r\d$/.test(id) ? s.frontOf(+id[1]) : /^w\d$/.test(id) ? s.rib(+id[1]) : (s.pos.get(id) ?? s.home.get(id)); return [q.x, q.y]; }, id);
    const rest = async () => { await p.waitForFunction(() => globalThis.fight?.stage !== undefined && !fight.stage.busy); await p.waitForTimeout(700); };
    const drag = async (a, d) => {
      await rest(); const from = await at(a), to = Array.isArray(d) ? d : await at(d), way = (k) => [0, 1].map((i) => from[i] + ((to[i] - from[i]) * k) / 10);
      if (touch) await finger("touchStart", from); else { await p.mouse.move(...from, { steps: 3 }); await p.waitForTimeout(150); await p.mouse.down(); }
      for (let k = 1; k <= 10; k++) { if (touch) await finger("touchMove", way(k)); else await p.mouse.move(...way(k)); await p.waitForTimeout(40); }
      await p.waitForTimeout(250); if (touch) await finger("touchEnd", null); else await p.mouse.up(); await rest();
    };
    const end = async () => { await rest(); await press(on("end-turn")); await p.waitForTimeout(300); await rest(); };
    const look = (f) => p.evaluate(f), box = () => look(() => fight.stage.view.things.find((q) => q.kind === "crate" && fight.stage.pos.has(q.id)).id), held = () => look(() => fight.stage.view.arms[0].on), struck = () => look(() => `r${fight.stage.view.foes[0].acts[0].rib}`);
    const STEPS = [[() => drag("a0", "f1"), end, end], [async () => drag("a0", await box()), async () => drag(await held(), await struck()), end], [() => drag("a0", "f1"), () => drag("a1", "f1"), () => drag("a2", "f1"), end], [() => drag("f1", "f2")], [() => drag("a0", "w2"), end, end], [() => drag("a0", [W / 2, H * 0.9]), end]];
    const words = () => p.locator(".hf-ask").innerText().then((t) => t.replace(/\s+/g, " "));
    /** Presses it, and holds her on the title once the page she goes to stands: until she sets out nothing of that page is seen there. The stumps of her arms hung from her, and one corner lay on the other (found 2026-12-24). */
    const waits = async (control, what) => {
      const news = () => p.evaluate((q) => [...document.querySelectorAll(q)].map((e) => getComputedStyle(e).opacity).join(), what), all = (o) => (now) => now !== "" && now.split(",").every((n) => n === o);
      await p.evaluate(() => { const root = document.documentElement, holds = () => { if (root.dataset.turnTo === undefined && document.querySelector(".hf-start:not(#hf-leaving *)") === null) root.dataset.turnTo = "held"; }; globalThis.held = new MutationObserver(holds); held.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-turn-to"] }); });
      await press(on(control)); await p.waitForFunction(() => document.body.dataset.travels === "waits" && document.querySelector('.hf-dark:not([data-up="true"])') === null); await p.waitForTimeout(1500); await picture(`waits-${control}`);
      const before = await news(); check(`she waits on the title, and nothing of the next page is there yet: ${before}`, all("0")(before)); await p.evaluate(() => { held.disconnect(); delete document.documentElement.dataset.turnTo; }); await p.waitForTimeout(3000); const after = await news(); check(`and then all of it is: ${after}`, all("1")(after));
    };
    /** Does so many of its steps, and stands at the next one. */
    const learns = async (many, named) => {
      await waits("tutorial", "#hf-under > #hff, .hf-hold > canvas"); await p.waitForSelector(".hf-ask");
      for (let i = 0; i <= many && i < STEPS.length; i++) {
        await p.waitForFunction((n) => document.querySelector(".hf-ask")?.innerText.startsWith(String(n)), i + 1); await p.waitForTimeout(900); await picture(`${named}-${i + 1}-comes`); await rest(); await p.waitForTimeout(900); await picture(`${named}-${i + 1}`); say(`  ${await words()}`);
        if (i === many) return;
        for (const act of STEPS[i]) { await act(); say(`  ${await words()}`); }
        await picture(`${named}-${i + 1}-done`); check(`step ${i + 1} went well`, (await p.locator(".hf-ask").getAttribute("data-good")) === "true");
        await press('.hf-ask [data-is="on"]');
      }
    };

    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForSelector(".hf-start"); await picture("first"); await title(); await picture("new");
    check("somebody new finds the tutorial lit, and it has not opened", (await lit()) === "tutorial" && (await p.locator(".hf-ask").count()) === 0);
    if (HALF !== "run") {
      await learns(6, "learns"); await title(); await picture("learnt");
      check("after it Regular is lit, and no run was kept", (await lit()) === "new-regular" && (await kept()) === null);
    }
    if (HALF === "learn") { await c.close(); continue; }
    await waits("new-hard", "nav.hf-signs"); await p.waitForSelector(".pl-stop"); await p.waitForTimeout(2500);
    check("one press on Hard is the run, and nothing lies over it", (await p.locator(".hf-ask").count()) === 0); await picture("run");
    const run = await kept(); check("it is kept", run !== null);
    await p.reload(); await title(); await picture("under");
    check("Continue is first and lit", (await ways())[0].is === "continue" && (await lit()) === "continue");
    for (const [how, back] of [["a press beside it", () => pressAt(W * 0.3, H * 0.3)], ["Escape", () => p.keyboard.press("Escape")]]) {
      await press(on("new-regular")); await p.waitForTimeout(600); await picture("asks"); check(`the button says what is given up: ${await asks()}`, /^Start Regular Give up Hard, act 1, day \d+$/.test(await asks()));
      await back(); await p.waitForTimeout(300); check(`${how} turns it back`, (await asks()) === "");
    }
    await learns(2, "leaves"); await press('.hf-ask [data-is="skip"]'); await title(); await picture("left");
    check("the tutorial is left in its third step, and the run lies as it lay", (await kept()) === run && (await lit()) === "continue");
    await press(on("new-regular")); await p.waitForTimeout(600); await press(on("new-regular")); await p.waitForSelector(".pl-stop");
    let other = false; for (let i = 0; i < 20 && !other; i++) { await p.waitForTimeout(500); other = (await kept()) !== run && (await p.locator(".hf-start").count()) === 0; }
    check("the second press begins", other);
    await c.close();
  }
} finally { await b.close(); srv.close(); }
console.log(wrong === 0 ? "all of it holds" : `${wrong} wrong`);
process.exitCode = wrong === 0 ? 0 : 1;
