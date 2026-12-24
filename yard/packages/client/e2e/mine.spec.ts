// THROWAWAY of play:hcards-three, never committed: my own run's keys pressed by mouse from the title, with pictures of a held card.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test"; import { test } from "@playwright/test";
import { cardId, gameForRun, legalAction, newRun, observe, seed, step } from "@yard/core"; import { noir } from "@yard/content-noir";
import { openGround } from "./drag-play.ts"; import { waitIdle } from "./drive.ts"; import { hooks, screenKind } from "./helpers.ts"; import { check, followOn, freshPage, playOne } from "./play.ts";
void cardId;
const J = JSON.parse(readFileSync(process.env["MINE"]!, "utf8")) as any; const FROM = Number(process.env["FROM"] ?? 0), TO = Number(process.env["TO"] ?? 1e9), SECS = Number(process.env["SECS"] ?? 250);
const NAME = process.env["NAME"] ?? "run", OUT = `/tmp/ph9/${NAME}/`; mkdirSync(OUT, { recursive: true });
const HOLD = new Set((process.env["HOLD"] ?? "").split(",").filter(Boolean).map(Number)), PIC = new Set((process.env["PIC"] ?? "").split(",").filter(Boolean).map(Number));
const say = (l: string) => appendFileSync(`${OUT}log.txt`, `${new Date().toISOString().slice(11, 19)} ${l}\n`);
const laid = (st: any, k: string): any => { const q = structuredClone(st), p = k.split(":"), up = p.at(-1)!.endsWith("+"), id = p.at(-1)!.replace("+", ""); const c = q.screen.choice ?? q.screen.queue?.[0]; const o = c.options[Number(p[1])]; c.options[Number(p[1])] = { ...o, card: id, ...("tier" in o ? { tier: up ? 1 : 0 } : up ? { upgraded: true } : {}) }; return q; };
class Mine { state: any; at = 0; game: any; constructor(readonly keys: string[]) { this.state = J.start ?? newRun(noir, { seed: seed(J.seed), difficulty: J.difficulty, ...(J.teller ? { tuning: `deal-${J.teller}` } : {}) }); this.game = gameForRun(noir, this.state.run); }
  obs() { return observe(this.game, this.state); } done() { return this.at >= this.keys.length || this.at >= TO; } raw() { return this.keys[this.at]!; }
  next() { const l = legalAction(this.game, this.state, this.raw()); if (l === null) throw new Error(`${this.raw()} not legal in Node`); return l as any; }
  apply(a: any) { const r = step(this.game, this.state, a, { events: false }); if (!r.ok) throw new Error("refused in Node"); this.state = r.state; this.at++; } lay() { this.state = laid(this.state, this.raw()); this.at++; } }
const open = async (page: Page, m: Mine) => { await page.evaluate((s) => (window as any).__yard.loadSave(s, { save: true }), m.state); await waitIdle(page); };
test.use({ viewport: { width: 1728, height: 934 }, trace: "off", actionTimeout: 15_000 });
test("mine", async ({ page }) => {
  test.setTimeout((SECS + 60) * 1000); const until = Date.now() + SECS * 1000; const m = new Mine(J.keys); const pic = async (n: string) => { await page.screenshot({ path: `${OUT}${n}.jpg`, quality: 80, type: "jpeg" }); };
  while (m.at < FROM) m.raw().startsWith("!") ? m.lay() : m.apply(m.next().action);
  await page.addInitScript((sd) => { const was = crypto.getRandomValues.bind(crypto); (crypto as any).getRandomValues = (a: any) => { if (a instanceof Uint32Array && a.length === 1) { a[0] = sd; return a; } return was(a); }; }, J.seed);
  const errors = await freshPage(page); if (process.env["SPEED"] !== "normal") await hooks(page, (y) => y.setSpeed("fast"));
  if (FROM === 0 && !J.start) { await pic("title"); await page.locator("[data-control=hard]").click(); for (let i = 0; i < 6 && (await page.locator("[data-region=prologue]").count()) > 0; i++) { if (i === 0) await pic("opening"); await page.keyboard.press("Escape"); await page.waitForTimeout(150); } await waitIdle(page); const s = await page.evaluate(() => (window as any).__yard.observation()); say(`from the title: act ${s.run.act} ${s.screen.view} ${s.screen.case?.id}`); } else await open(page, m);
  if (process.env["SPEED"] !== "normal") await hooks(page, (y) => y.setSpeed("fast"));
  try { await check(page, m as any, errors, "at the start", true); } catch (e) { say("FAULT at start " + String((e as Error).message).slice(0, 1500)); await open(page, m); }
  while (!m.done() && Date.now() < until) {
    const at = m.at, key = m.raw(), o: any = m.obs(); if (key.startsWith("!")) { m.lay(); await open(page, m); await followOn(page, m as any, async () => {}); say(`${at} LAID ${key}`); await pic(`${at}-laid`); continue; }
    if (PIC.has(at)) await pic(`${at}-before`);
    try { if (HOLD.has(at) && key.startsWith("play:")) await held(page, m, at, pic); else if (key.startsWith("chooseCard:") && o.screen.pending?.cards !== undefined) await asked(page, m, at, pic); else await playOne(page, m as any, async () => {}); } catch (e) { say(`FAULT ${at} ${key}: ${String((e as Error).message).slice(0, 900)}`); await pic(`${at}-fault`); if (m.at === at) m.apply(m.next().action); await open(page, m); await followOn(page, m as any, async () => {}); }
    say(`${at} ${key} act ${o.run.act} day ${o.run.day} ${o.screen.view} ${await screenKind(page)}`); if (PIC.has(at) || HOLD.has(at)) await pic(`${at}-after`);
    try { await check(page, m as any, errors, `after ${key}`, true, 0); } catch (e) { say(`DIFFERS ${at} ${key}: ${String((e as Error).message).replace(/\u001b\[[0-9;]*m/g, "").slice(0, 1500)}`); await pic(`${at}-differs`); errors.length = 0; await open(page, m); await followOn(page, m as any, async () => {}); }
  }
  say(`${m.done() ? "DONE" : "STOPPED"} at ${m.at} of ${m.keys.length}`); await pic(`end-${m.at}`); writeFileSync(`${OUT}at`, String(m.at));
});
/** The card carried over where it goes and held there: a picture; then let go. */
async function held(page: Page, m: Mine, at: number, pic: (n: string) => Promise<void>): Promise<void> {
  const { action } = m.next(); const c = page.locator(`[data-select="${action.card}"]`).first(); await page.mouse.move(0, 0); await page.waitForTimeout(400); let b = (await c.boundingBox())!; await page.mouse.move(b.x + 12, b.y + b.height / 2); await page.waitForTimeout(350); await pic(`${at}-over`);
  b = (await c.boundingBox())!; const foe = action.target === null ? null : (await page.locator(`[data-enemy-uid="${action.target}"]`).first().boundingBox())!; const to = foe === null ? await openGround(page) : { x: foe.x + foe.width / 2, y: foe.y + foe.height / 2 };
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move((b.x + to.x) / 2, (b.y + to.y) / 2, { steps: 5 }); await page.waitForTimeout(250); await pic(`${at}-lifted`); await page.mouse.move(to.x, to.y, { steps: 6 }); await page.waitForTimeout(450); await pic(`${at}-held`);
  await page.mouse.up(); await page.waitForTimeout(180); await pic(`${at}-let1`); await page.waitForTimeout(350); await pic(`${at}-let2`); await waitIdle(page); m.apply(action); await followOn(page, m as any, async () => {});
}

/** A card an open choice asks for: carried onto the slot over the limit (a click only raises it). */
async function asked(page: Page, m: Mine, at: number, pic: (n: string) => Promise<void>): Promise<void> {
  const { action } = m.next(); await waitIdle(page); const c = page.locator(`[data-select="${action.card}"]`).first(); const b = (await c.boundingBox())!; const show = HOLD.has(at) || process.env["ASKED"] === "1"; if (show) await pic(`${at}-asks`);
  await page.mouse.move(b.x + b.width / 2, b.y + 30); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 60, b.y - 120, { steps: 5 }); await page.waitForTimeout(300); if (show) await pic(`${at}-asked-lifted`);
  const slot = page.locator(".enc-clip-slot[data-lit]").last(); const to = (await slot.boundingBox())!; await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 }); await page.waitForTimeout(350); if (show) await pic(`${at}-asked-held`); await page.mouse.up(); await waitIdle(page); m.apply(action); await followOn(page, m as any, async () => {});
}
