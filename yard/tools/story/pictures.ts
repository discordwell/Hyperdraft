// pictures.ts SITE OUT GAME SEED DIFFICULTY open|SAVE...: the story of a game of the shell as a player meets it, off the page at SITE/GAME/, 1500 x 811.
// `open`: the title, every page to the first fight and its first turns, by the moves in $KEYS (GAME-keys.json of acts.ts). SAVE: one of acts.ts or ends.ts: CONTINUE, its moves by the game's own gestures,
// and every page that comes, pressed on as a player does. Each picture twice: NAME-NN.jpg as it is, NAME-NN-p.jpg with every letter hidden; NAME.txt has the words of each.
// NOTHING IS SENT: every request but a read is answered here, and the page has its test hooks, so the run counts nowhere.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { begin, perform, wayTo } from "../../packages/shell/gfx/drive.ts";

const [site, out, game, seed, difficulty, ...stages] = process.argv.slice(2) as [string, string, string, string, "regular" | "hard", ...string[]], size = { width: 1500, height: 811 };
const FIGHT_KEYS = Number(process.env["FIGHT_KEYS"] ?? 8), dir = `${out}/${game}`; mkdirSync(dir, { recursive: true });
const browser = await launch(), helper = await (await browser.newContext()).newPage();
/** How far two pictures are apart: the mean difference of their points at 96 x 52, 0 to 255. */
const apart = (a: string, b: string): Promise<number> => helper.evaluate(async ([a, b]) => { const at = async (d: string) => { const i = new Image(); i.src = `data:image/jpeg;base64,${d}`; await i.decode(); const c = document.createElement("canvas"); c.width = 96; c.height = 52; const x = c.getContext("2d")!; x.drawImage(i, 0, 0, 96, 52); return x.getImageData(0, 0, 96, 52).data; }; const [p, q] = [await at(a!), await at(b!)]; let s = 0; for (let i = 0; i < p.length; i++) s += Math.abs(p[i]! - q[i]!); return s / p.length; }, [a, b]);
const HIDE = "html.nowords *, html.nowords *::before, html.nowords *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; -webkit-text-stroke-color: transparent !important; text-shadow: none !important; caret-color: transparent !important } html.nowords text, html.nowords tspan { fill: transparent !important; stroke: transparent !important }";
for (const stage of stages) {
  const open = stage === "open", name = open ? "1-open" : stage.split("/").at(-1)!.replace(".json", "").replace(`${game}-`, "").replace(/^act(\w+)$/, "2-after-act-$1").replace(/^(end|won)$/, "3-won").replace(/^lost$/, "4-lost");
  const kept = open ? null : JSON.parse(readFileSync(stage, "utf8")), keys: string[] = open ? JSON.parse(readFileSync(process.env["KEYS"]!, "utf8")).keys : (kept.keys ?? [kept.last, ...(kept.after ?? [])]);
  const context = await browser.newContext({ viewport: size }), page = await context.newPage(), told: string[] = [];
  await context.route("**/*", (r) => (["GET", "HEAD"].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 204, body: "" })));
  page.on("pageerror", (e) => told.push(`PAGE ERROR ${e.message.slice(0, 200)}`));
  if (kept !== null) await page.addInitScript(([k, v]) => { if (localStorage.getItem(k!) === null) localStorage.setItem(k!, v!); }, [kept.save.key, kept.save.slot]);
  let decided = false, n = 0, last: { pic: string; words: string; t: number } | null = null;
  const wordsOf = async (): Promise<string> => (await Promise.all(page.frames().map((f) => f.evaluate(() => document.body.innerText.replace(/\s*\n\s*/g, " / ")).catch(() => "")))).join(" / ");
  const shoot = async (): Promise<string> => (await page.screenshot({ type: "jpeg", quality: 86, timeout: 240000 /* a busy machine without a graphics card takes more than half a minute */ })).toString("base64");
  const keep = async (what: string, pic: string, words: string): Promise<void> => {
    n++; const file = `${name}-${String(n).padStart(2, "0")}`; writeFileSync(`${dir}/${file}.jpg`, Buffer.from(pic, "base64")); told.push(`${file} (${what}): ${words.slice(0, 900)}`); last = { pic, words, t: Date.now() };
    for (const f of page.frames()) await f.evaluate((css) => { if (document.getElementById("nowords") === null) { const s = document.createElement("style"); s.id = "nowords"; s.textContent = css; document.head.append(s); } document.documentElement.classList.add("nowords"); }, HIDE).catch(() => undefined);
    writeFileSync(`${dir}/${file}-p.jpg`, Buffer.from(await shoot(), "base64"));
    for (const f of page.frames()) await f.evaluate(() => document.documentElement.classList.remove("nowords")).catch(() => undefined);
  };
  /** Looks at the page until it is calm (the same words for 2.4 s, and the page takes a press), at most `most` ms: a picture whenever the words are others, or the picture is quite another. */
  const look = async (what: string, most: number, few = false): Promise<void> => {
    const t0 = Date.now(); let words = "", same = Date.now(), pic = "";
    while (Date.now() - t0 < most) {
      const now = await wordsOf(); pic = await shoot(); if (now !== words) { words = now; same = Date.now(); }
      const idle = await page.evaluate(() => { const y = (window as any).__yard; return y === undefined || (y.idle() && y.pressable?.() !== false); }).catch(() => true);
      // The words on the last fight's own page stand for about three seconds: that moment is always kept (shell, data-region="decided").
      if (!decided && (await page.evaluate(() => [...document.querySelectorAll('[data-region="decided"]')].some((e) => Number(getComputedStyle(e).opacity) > 0.8)).catch(() => false))) { decided = true; await page.waitForTimeout(350); await keep("the end of the run, on the fight's own page", await shoot(), await wordsOf()); }
      if (!few && Date.now() - (last?.t ?? 0) > 1100 && last !== null && (await apart(last.pic, pic)) > 14) await keep(what, pic, words);
      if (idle && Date.now() - same > (few ? 900 : 2400)) break;
      await page.waitForTimeout(few ? 200 : 350);
    }
    if (last === null || words !== last.words || (await apart(last.pic, pic)) > 6) await keep(what, pic, words);
  };
  const kind = (): Promise<string> => page.evaluate(() => document.body.getAttribute("data-page-kind") ?? "?");
  /** Presses the page's own ways on that are no action of the rules (a scene's CONTINUE), and looks at what comes; never one that skips, begins anew or leaves. */
  const goOn = async (): Promise<void> => { let forced = 0;
    for (let i = 0; i < 14; i++) {
      // HOLD FAST's comic has its own ways on: its last button, and before it the arrow to the next page.
      const comic = page.locator(".hf-album-on"); if ((await comic.count()) > 0) { await comic.first().click({ timeout: 6000 }).catch(() => undefined); await page.waitForTimeout(1500); await look("after the comic", 14000); continue; }
      if ((await page.locator(".hf-album").count()) > 0) { await page.keyboard.press("ArrowRight"); await page.waitForTimeout(1500); await look("the comic's next page", 14000); continue; }
      const on = page.locator('[data-move-on]:not([disabled]):not([data-action-key]):not([data-move-on*="skip"]):not([data-move-on="title"]):not([data-move-on="new-run"]):not([data-move-on="start"]):visible'); if ((await on.count()) === 0) return;
      const which = await on.last().getAttribute("data-move-on"); if (!(await on.last().click({ timeout: 6000 }).then(() => true, () => false))) { if (++forced > 14 || !(await on.last().evaluate((b) => (b as HTMLElement).click()).then(() => true, () => false))) { told.push(`${which} took no press`); return; } }
      await page.waitForTimeout(250); await look(`after ${which}`, 14000);
    }
  };
  try {
    await page.goto(`${site}/${game}/?hooks=1${process.env["SHARP"] === undefined ? "" : `&sharp=${process.env["SHARP"]}`}${open ? `&seed=${seed}` : ""}`); await page.waitForFunction(() => "__yard" in window, null, { timeout: 240000 }); await page.evaluate(() => (window as any).__yard.ready()); await page.waitForTimeout(2500);
    if (open) { await look("title", 7000); await begin(page, { difficulty, saw: () => look("before the run", 4000) }); await page.waitForTimeout(300); await look("the run begins", 14000); }
    else { const on = page.locator(wayTo("continue")).first(); await on.waitFor({ timeout: 120000 }); await on.click({ timeout: 8000 }).catch(() => on.evaluate((b) => (b as HTMLElement).click(), null, { timeout: 3000 }).catch(() => undefined)); /* a title that draws without a rest is never still enough for a click; and a press may have worked although the click ran out of time: then the button is gone */ for (let k = 0; ; k++) { const gone = await page.waitForFunction(() => (document.body.getAttribute("data-page-kind") ?? "title") !== "title", null, { timeout: 30000 }).then(() => true, () => false); if (gone) break; if (k === 7) throw new Error("CONTINUE was pressed eight times, and the title stands"); /* on a full machine the click and the press by the page both ran out of time */ await on.evaluate((b) => (b as HTMLElement).click(), null, { timeout: 20000 }).catch(() => undefined); } await page.waitForTimeout(2500); await look("the last moments before", 5000, true); }
    await goOn(); let fought = 0;
    for (const [i, key] of keys.entries()) {
      const was = await kind(); if (open && was !== "fight" && fought >= 3) break; if (open && was === "fight" && ++fought > FIGHT_KEYS) break;
      const rev = (): Promise<number> => page.evaluate(() => (window as any).__yard.revision?.() ?? -1), at = await rev();
      if (process.env["BY_ACT"]) { const r = await page.evaluate((k) => Promise.race([(window as any).__yard.act(k), new Promise((ok) => setTimeout(() => ok({ ok: true }), 1200))]), key) as any; if (r?.ok === false) told.push(`${key}: ${r.reason}`); }
      const why = process.env["BY_ACT"] ? null : await perform(page, key).then(() => null, (e) => String((e as Error).message).split("\n")[0]!);
      if (why !== null) { told.push(`${key}: ${why}`); await goOn(); if ((await perform(page, key).then(() => null, (e) => String((e as Error).message).split("\n")[0]!)) !== null) { await page.evaluate((k) => (window as any).__yard.act(k), key).catch(() => undefined); } }
      // A gesture that moved nothing (a page of a game's own): the move is taken through the page's hook.
      for (let j = 0; j < 8 && (await rev()) === at; j++) await page.waitForTimeout(200);
      if ((await rev()) === at) { told.push(`${key}: its gesture moved nothing, taken by the hook`); await page.evaluate((k) => Promise.race([(window as any).__yard.act(k), new Promise((ok) => setTimeout(ok, 1200))]), key); }
      const now = await kind(), end = i === keys.length - 1; await look(`${was}: ${key}`, end ? 26000 : was === "fight" && now === "fight" && open ? 6000 : 14000, open && was === "fight" && now === "fight" && !key.startsWith("endTurn"));
      await goOn(); if (open && now !== "fight" && i > 60) break;
    }
    await page.waitForTimeout(1500); await look("at last", 6000);
  } catch (e) { told.push(`STOPPED: ${(e as Error).message.split("\n").slice(0, 2).join(" | ")}`); writeFileSync(`${dir}/${name}-stopped.jpg`, Buffer.from(await shoot().catch(() => ""), "base64")); }
  writeFileSync(`${dir}/${name}.txt`, told.join("\n") + "\n"); console.log(`${game} ${name}: ${n} pictures${told.filter((t) => /^(STOPPED|PAGE ERROR)/.test(t)).map((t) => `; ${t}`).join("")}`);
  await context.close();
}
await browser.close();
