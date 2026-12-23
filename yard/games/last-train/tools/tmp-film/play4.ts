// Plays from NEW RUN to the end of the third fight as a hand would, in the page's own time. node play3.ts --build <dir> --out <dir> [--phone] [--keys] [--motion off] [--speed fast] [--hurry]
// --hurry: presses the next thing within 60 ms of the page's coming. Says every page met, how long each took to be pressable, and every error.
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { openBrowser, serve } from "./camera.ts";
type P = { readonly x: number; readonly y: number };
const { values: o } = parseArgs({ options: { build: { type: "string" }, url: { type: "string" }, out: { type: "string", default: "/tmp/play3" }, phone: { type: "boolean", default: false }, motion: { type: "string" }, speed: { type: "string" }, hurry: { type: "boolean", default: false }, keys: { type: "boolean", default: false }, seed: { type: "string", default: "7" }, fights: { type: "string", default: "3" }, path: { type: "string", default: "" }, tap2: { type: "boolean", default: false } } });
mkdirSync(o.out, { recursive: true });
const browser = await openBrowser(false);
const served = o.build === undefined ? null : await serve(o.build);
const context = await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1728, height: 934 } });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const cdp = await context.newCDPSession(page);
const began = Date.now();
mkdirSync(join(o.out, "cast"), { recursive: true });
let casts = 0;
cdp.on("Page.screencastFrame", (e: any) => { writeFileSync(join(o.out, "cast", `${String(Date.now() - began).padStart(7, "0")}.jpg`), Buffer.from(e.data, "base64")); casts++; void cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => undefined); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 55, maxWidth: 1152, maxHeight: 640, everyNthFrame: 1 });
const PATH = o.path.split(",").filter((x) => x !== "");
const say = (s: string): void => appendFileSync(join(o.out, "said.txt"), `${String(Date.now() - began).padStart(6)} ${s}\n`);
let n = 0;
const shot = async (name: string): Promise<void> => { say(`    @${name}`); if (name === "end" || name === "stuck") await still(name); };
const still = async (name: string): Promise<void> => void (await page.screenshot({ path: join(o.out, `${String(++n).padStart(3, "0")}-${name}.jpg`), type: "jpeg", quality: 70 }).catch((e: Error) => say(`no picture: ${e.message.slice(0, 80)}`)));
const rest = (ms: number): Promise<void> => page.waitForTimeout(ms);
const at = (sel: string, nth = 0): Promise<P | null> => page.evaluate(([s, k]) => {
  const all = [...document.querySelectorAll(s as string)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.top < innerHeight && r.bottom > 0 && !(e as HTMLButtonElement).disabled && e.closest("[inert]") === null; });
  const r = all[k as number]?.getBoundingClientRect();
  return r === undefined ? null : { x: Math.max(2, Math.min(innerWidth - 4, r.x + r.width / 2)), y: Math.max(2, Math.min(innerHeight - 4, r.y + r.height / 2)) };
}, [sel, nth] as const);
const press = async (sel: string, nth = 0): Promise<boolean> => {
  const p = await at(sel, nth);
  if (p === null) return false;
  if (o.phone) await page.touchscreen.tap(p.x, p.y);
  else { await page.mouse.move(p.x, p.y, { steps: 3 }); await page.mouse.down(); await page.mouse.up(); }
  return true;
};
const drag = async (a: P, b: P): Promise<void> => {
  if (!o.phone) { await page.mouse.move(a.x, a.y, { steps: 3 }); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 8 }); await page.mouse.up(); return; }
  const touch = (type: string, q?: P) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: q === undefined ? [] : [q] });
  await touch("touchStart", a);
  for (let i = 1; i <= 10; i++) { await touch("touchMove", { x: a.x + ((b.x - a.x) * i) / 10, y: a.y + ((b.y - a.y) * i) / 10 }); await rest(12); }
  await touch("touchEnd");
};
const END = '[data-control="end-turn"]:not([disabled]):not([aria-disabled="true"])';
const HELD = '[data-zone="hand"] [data-card-uid]';
const where = (): Promise<string> => page.evaluate(() => {
  const has = (s: string) => [...document.querySelectorAll(s)].some((e) => e.closest("[data-going]") === null);
  if (has('[data-control="intro-continue"]')) return "opening";
  if (has('[data-control="scene-continue"]')) return "scene";
  if (has('[data-region="ending"]')) return "ending";
  if (has('[data-region="reward"]')) return "reward";
  if (has('[data-control="end-turn"]')) return "fight";
  if (has('[data-action-key^="mech:train:"]')) return "stop";
  if (has('[data-action-key^="leaveFence"]')) return "shop";
  if (has('[data-action-key^="offDuty:"], [data-action-key^="upgrade:"]')) return "service";
  if (has('[data-stop-been="next"], [data-stop-state="open"]')) return "chart";
  return "?";
});
const sums = (): Promise<string> => page.evaluate(() => ["gold", "hp", "deck"].map((v) => `${v} ${[...document.querySelectorAll(`[data-value-of$="${v}"]`)][0]?.textContent ?? "-"}`).join(", ") + ` goings ${document.querySelectorAll("[data-going]").length}`);
const url = new URL(served?.url ?? o.url!); url.searchParams.set("hooks", "1"); url.searchParams.set("seed", o.seed);
await page.addInitScript(([motion, speed]) => {
  if (motion === null && speed === null) return;
  const k = Object.keys(localStorage).find((x) => x.includes("settings"));
  (window as unknown as { __want: unknown }).__want = { motion, speed, k };
}, [o.motion ?? null, o.speed ?? null] as const);
await page.goto(url.href);
await page.waitForSelector('[data-control="new-run"]');
if (o.motion !== undefined || o.speed !== undefined) {
  await press('[data-control="settings"]'); await rest(600);
  for (const [k, v] of [["motion", o.motion], ["speed", o.speed]] as const) if (v !== undefined) say(`${k} ${v}: ${await press(`[data-setting="${k}-${v}"]`) ? "set" : "no such control " + (await page.evaluate(() => [...document.querySelectorAll("[data-setting]")].map((e) => e.getAttribute("data-setting")).join(" ")))}`);
  await rest(300); await page.keyboard.press("Escape"); await rest(500);
}
await rest(o.hurry ? 100 : 1200);
await press('[data-control="new-run"]'); await rest(500);
await press('[data-control="start"]');
await rest(300);
let fights = 0, last = "", stuck = 0, turn = 0;
const soon = o.hurry ? 60 : 700;
for (let step = 0; step < 400 && (o.path !== "" || fights < Number(o.fights)); step++) {
  const now = await where();
  if (now !== last) { say(`${last} -> ${now}   ${await sums()}`); if (last === "fight" && now === "reward") { fights++; await shot(`won-${fights}`); await rest(120); await shot(`won-${fights}-b`); await rest(200); await shot(`won-${fights}-c`); } else await shot(`${now}`); turn = 0; }
  stuck = now === last ? stuck + 1 : 0;
  if (stuck > 60) { say(`stuck on ${now}`); await shot("stuck"); break; }
  last = now;
  if (now === "opening") { await press('[data-control="intro-continue"]'); await rest(soon); }
  else if (now === "scene") { await press('[data-control="scene-continue"]'); await rest(soon); }
  else if (now === "ending") { say("the run ended"); break; }
  else if (now === "reward") {
    await rest(soon);
    if (!(await press('[data-region="reward"] [data-action-key^="takeCard:"]', fights % 3)) && !(await press('[data-action-key^="takeRelic:"]')) && !(await press('[data-action-key^="mech:"]')) && !(await press('[data-action-key^="skip"]'))) await press("[data-move-on]");
    for (const t of [90, 160, 260]) { await rest(t); await shot(`taken-${t}`); }
    say(`  taken: ${await sums()}`);
  } else if (now === "stop") { await rest(soon); await press('[data-action-key^="mech:train:"]'); await rest(150); await shot("answered"); await rest(300); }
  else if (now === "shop") { await rest(soon); await press('[data-action-key^="buyCard:"]'); await rest(200); await shot("bought"); await rest(900); if (await press('[data-control="take-out-open"]')) { await rest(1200); await press('[data-control^="pick-out"]'); await rest(1200); say("  remove"); await press('[data-region="take-out"] [data-action-key^="removeCard"]') || await press('[data-action-key^="removeCard"]'); await rest(1400); } await press('[data-action-key^="leaveFence"]'); await rest(200); await shot("left"); await rest(300); }
  else if (now === "service") { await rest(soon); await press('[data-action-key^="offDuty:rest"]') || await press('[data-action-key^="offDuty:"]') || await press('[data-action-key^="upgrade:"]'); await rest(700); }
  else if (now === "chart") {
    if (PATH.length === 0 && o.path !== "" && fights > 1) { await rest(1500); say("the path is done"); break; }
    await rest(soon);
    say(`  chart: ${await sums()}`);
    const fight = await page.evaluate(() => [...document.querySelectorAll('[data-stop-been="next"], [data-stop-state="open"]')].findIndex((e) => /fight/i.test(e.getAttribute("aria-label") ?? e.textContent ?? "")));
    const open1 = PATH[0] !== undefined && (await at(`[data-stop="${PATH[0]}"][data-stop-state="open"]`)) !== null;
    const want = open1 ? PATH.shift() : undefined;
    say(`  to ${want ?? "a fight"}`);
    if (want === undefined || !(await press(`[data-stop="${want}"]`))) await press('[data-stop-been="next"], [data-stop-state="open"]', Math.max(0, fight));
    if (o.hurry) { await rest(60); await press('[data-stop-been="next"], [data-stop-state="open"]'); }
    for (const t of [200, 350, 250, 200, 200]) { await rest(t); await shot(`rolls-${t}`); }
  } else if (now === "fight") {
    if ((await at(END)) === null) { await rest(150); continue; }
    turn++; stuck = 0;
    await shot(`fight-${fights + 1}-turn-${turn}`);
    if (turn > 40) { say("too long a fight"); break; }
    // Turns 1 and 2 couple an attack each on the first empty carriage; then attacks on the weakest foe; what is left goes over the field.
    let laid = 0;
    for (let i = 0; i < 4 && (await where()) === "fight"; i++) {
      const is = await page.evaluate(() => {
        const mid = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.4 }; };
        const cards = [...document.querySelectorAll('[data-zone="hand"] [data-card-uid]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ name: (e.textContent ?? "").toLowerCase(), ...mid(e) }));
        const foes = [...document.querySelectorAll('[data-drop^="e"]')].map((e) => ({ hp: Number(/\d+/.exec(document.querySelector(`[data-value-of="${e.getAttribute("data-drop")}:hp"]`)?.textContent ?? "99")![0]), ...mid(e) }));
        const cars = [...document.querySelectorAll('[data-drop^="flatcar:"]')].map(mid);
        return { cards, foes, cars, riding: document.querySelectorAll("[data-couples], [data-coupled]").length };
      });
      if (is.cards.length === 0 || is.foes.length === 0) break;
      const hits = is.cards.filter((c) => /headbutt|trip hammer|rivet|cowhand|deal \d+ damage/.test(c.name.split("couple")[0]!));
      const foe = [...is.foes].sort((x, y) => x.hp - y.hp)[0]!;
      const lays = turn <= 2 && laid === 0 && is.cars.length > 0 && hits.length > 0;
      const card = hits[0] ?? is.cards[0]!;
      const to = lays ? is.cars[Math.min(turn - 1, is.cars.length - 1)]! : hits.length > 0 ? foe : { x: is.foes[0]!.x - 60, y: is.foes[0]!.y - 40 };
      if (lays) laid++;
      say(`  turn ${turn}: ${card.name.slice(0, 18)} ${lays ? "on a carriage" : hits.length > 0 ? `on a foe of ${foe.hp}` : "over the field"}`);
      await drag(card, to); await rest(o.hurry ? 120 : 380);
    }
    if ((await where()) === "fight") await press(END);
    await rest(500);
  } else { await rest(200); await page.keyboard.press("Escape"); }
}
await rest(1200); await shot("end"); say(`${fights} fights, ${await where()}, ${await sums()}`);
for (const e of errors) say(`the page said: ${e}`);
say(`${casts} pictures`); await browser.close(); served?.stop();
