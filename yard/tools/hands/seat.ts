// seat.ts PORT URL SIZE DIR: one player's own browser on a game's page. seat.sh starts it; README.md says how a player is set in front of it.
// The player's `page "ORDER"` posts orders here and is answered with the path of a picture (the orders are in PAPER.md). Every request but GET and HEAD is answered inside the browser, so no run played here is sent to the site.
// Between two orders the page SLEEPS: its renderers are stopped, so a player who thinks costs the machine nothing. Its clock goes on, as it does for a page nobody touches.
// SIZE: `1500x811` is a desk with a mouse, `844x390f` a phone held sideways, with a finger (its pictures have two dots for each of the page's; orders are in the picture's dots).
// DIR/pictures is the player's. DIR.lead/ is not: kept/NNN.json (what the page kept after picture NNN, whenever it changed: KEPT=that file begins there), log.jsonl (each order, what the run wrote down by it, the words on the page), errors.log.
// Environment: GAME; SEED (the run's seed; without it chance decides); KEPT (a save to begin with). It closes by itself after 90 minutes without an order.
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { launch } from "../../packages/client/gfx/browser.ts";

const [port, url, size, dir] = process.argv.slice(2) as [string, string, string, string];
const lead = `${dir}.lead`, SAVE = `yard.${process.env["GAME"] ?? ""}.save`, theSeed = Number(process.env["SEED"] ?? 0), before = process.env["KEPT"];
const phone = /^(\d+)x(\d+)f$/.exec(size), desk = /^(\d+)x(\d+)$/.exec(size), dots = phone === null ? 1 : 2;
if (phone === null && desk === null) throw new Error(`"${size}" is no size: 1500x811 for a desk, 844x390f for a phone held sideways`);
mkdirSync(`${dir}/pictures`, { recursive: true }); mkdirSync(`${lead}/kept`, { recursive: true });
/** The last picture there is: a seat opened anew goes on counting. */
let n = Math.max(0, ...readdirSync(`${dir}/pictures`).map((f) => Number(/^(\d+)/.exec(f)?.[1] ?? 0)));

let asleep: number[] = [];
const signal = (pids: readonly number[], what: "SIGSTOP" | "SIGCONT"): void => { for (const p of pids) try { process.kill(p, what); } catch { /* gone */ } };
/** The processes of this browser that draw. `ps` and not /proc, so that it works on a Mac too. */
const drawing = (): number[] => {
  const all = execFileSync("ps", ["-A", "-o", "pid=,ppid=,command="], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").map((l) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l)).filter((m) => m !== null).map((m) => ({ pid: Number(m[1]), of: Number(m[2]), command: m[3]! }));
  const under = (pid: number): typeof all => all.filter((p) => p.of === pid).flatMap((p) => [p, ...under(p.pid)]);
  return under(process.pid).filter((p) => p.command.includes("--type=renderer")).map((p) => p.pid);
};
const sleep = (): void => { asleep = drawing(); signal(asleep, "SIGSTOP"); leave(); };
const wake = (): void => { signal(asleep, "SIGCONT"); asleep = []; };
/** So many pages of this machine draw at once (HANDS_AWAKE; a quarter of its cores): more slow one another down, and a slow page shows a player what nobody else sees. The others wait their turn. */
const SLOTS = `${tmpdir()}/yard-hands`, many = Math.max(1, Number(process.env["HANDS_AWAKE"] ?? Math.floor(cpus().length / 4)));
let slot: string | null = null;
const gone = (pid: number): boolean => { try { process.kill(pid, 0); return false; } catch { return pid > 0; } };
const turn = async (): Promise<void> => {
  mkdirSync(SLOTS, { recursive: true });
  while (slot === null) {
    for (let i = 0; i < many && slot === null; i++) try { writeFileSync(`${SLOTS}/${i}`, String(process.pid), { flag: "wx" }); slot = `${SLOTS}/${i}`; } catch { try { if (gone(Number(readFileSync(`${SLOTS}/${i}`, "utf8")))) rmSync(`${SLOTS}/${i}`, { force: true }); } catch { /* let go of just now */ } }
    if (slot === null) await new Promise((r) => setTimeout(r, 120));
  }
};
const leave = (): void => { if (slot !== null) rmSync(slot, { force: true }); slot = null; };
// A renderer left stopped would outlive its browser.
process.on("exit", () => { wake(); leave(); });
for (const s of ["SIGHUP", "SIGTERM", "SIGINT"] as const) process.on(s, () => process.exit(0));

await turn();
const browser = await launch();
const context = await browser.newContext(phone === null ? { viewport: { width: Number(desk![1]), height: Number(desk![2]) } } : { viewport: { width: Number(phone[1]), height: Number(phone[2]) }, deviceScaleFactor: dots, isMobile: true, hasTouch: true });
await context.route("**/*", (r) => (["GET", "HEAD"].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 204, body: "" })));
const first = await context.newPage(), cdp = await context.newCDPSession(first);
let page = first;
context.on("page", (p) => { if (p !== first) page = p; });
if (theSeed > 0) await first.addInitScript((seed) => { const old = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = ((a: ArrayBufferView) => { if (a instanceof Uint32Array && a.length === 1) { a[0] = seed; return a; } return old(a as Uint8Array<ArrayBuffer>); }) as typeof crypto.getRandomValues; }, theSeed);
if (before !== undefined) await first.addInitScript(([all, save]) => { if (localStorage.getItem(save!) === null) for (const [k, v] of Object.entries(JSON.parse(all!) as Record<string, string>)) localStorage.setItem(k, v); }, [readFileSync(before, "utf8"), SAVE]);
const wrong = (what: string): void => appendFileSync(`${lead}/errors.log`, `${new Date().toISOString()} ${String(n + 1).padStart(3, "0")} ${what}\n`);
first.on("pageerror", (e) => wrong((e.stack ?? e.message).split("\n").slice(0, 3).join(" | ")));
first.on("console", (m) => { if (m.type() === "error") wrong(`console: ${m.text().slice(0, 300)}`); });
await first.goto(url, { waitUntil: "domcontentloaded" });
await first.waitForTimeout(9000);

type Spot = readonly [number, number];
const spot = (s: string | undefined): Spot => { const m = /^(\d+),(\d+)$/.exec(s ?? ""); if (m === null) throw new Error(`"${s ?? ""}" is no place: write it as 640,400`); return [Number(m[1]) / dots, Number(m[2]) / dots]; };
const words = (): Promise<string> => page.evaluate(() => document.body.innerText);
/** The words without a clock that runs on the page (the offer on Santa Claude's title): it never stands still. */
const calm = async (): Promise<string> => (await words()).replace(/\d+:\d\d(:\d\d)?/g, "");
/** What the run wrote down so far, in the game's own names. */
const acts = (): Promise<string[]> => first.evaluate((save) => { try { const r = JSON.parse(localStorage.getItem(save) ?? "null")?.rec; return r == null ? [] : [...r.lines, ...r.tentative.map((t: { line: unknown }) => t.line)].filter((l) => l.t === "act").map((l) => l.key as string); } catch { return []; } }, SAVE);
let on: string[] = [];
/** A picture on the way to the one that is answered: 012-1.jpg, five at most. */
const passing = async (): Promise<void> => { if (on.length >= 5) return; const file = `${dir}/pictures/${String(n + 1).padStart(3, "0")}-${on.length + 1}.jpg`; await page.screenshot({ path: file, type: "jpeg", quality: 86 }); on.push(file); };
/** Until the words of two moments a little apart are the same: what an order set off has played. A page moves a little for ever, so it is the words that are compared. */
const still = async (least: number, most: number): Promise<void> => {
  await page.waitForTimeout(least);
  let was = await calm(), shot = Date.now();
  for (const until = Date.now() + most; Date.now() < until; ) {
    await page.waitForTimeout(900);
    const now = await calm();
    if (now === was) return;
    was = now;
    if (Date.now() - shot > 1400) { await passing(); shot = Date.now(); }
  }
};
const finger = (type: "touchStart" | "touchMove" | "touchEnd", at?: Spot): Promise<unknown> => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at[0], y: at[1] }] });
/** Where the hand that holds something is; and whether a finger only rests (`hold`). */
let held: Spot | null = null, resting = false;
const lift = async (): Promise<void> => { if (resting) { resting = false; await finger("touchEnd"); await page.waitForTimeout(400); } };
/** From where it is to there, in steps, as a hand does it. */
const glide = async (to: Spot, steps: number): Promise<void> => { const from = held!; for (let i = 1; i <= steps; i++) { const at: Spot = [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]; if (phone !== null) await finger("touchMove", at); else await page.mouse.move(...at); await page.waitForTimeout(16); } held = to; };
/** The mouse comes to a place and rests there a moment before it presses, as a hand does: what it presses is then what the page shows. */
const arrive = async (at: Spot): Promise<void> => { await page.mouse.move(...at, { steps: 3 }); await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))).catch(() => undefined); await page.waitForTimeout(120); };
const grab = async (at: Spot): Promise<void> => { held = at; if (phone !== null) { await finger("touchStart", at); await page.waitForTimeout(60); } else { await arrive(at); await page.mouse.down(); } };
const drop = async (): Promise<void> => { held = null; if (phone !== null) await finger("touchEnd"); else await page.mouse.up(); await still(900, 15000); };

async function order(line: string): Promise<void> {
  const [verb = "", a, b] = line.trim().split(/\s+/);
  if (verb === "look") return page.waitForTimeout(600);
  if (["over", "drop"].includes(verb) && held === null) throw new Error('you hold nothing: "take X,Y" first');
  if (held !== null && !["over", "drop", "key"].includes(verb)) throw new Error('you still hold something: "over X,Y" moves on with it, "drop" lets it go where it is');
  if (verb === "over") { await glide(spot(a), 14); return page.waitForTimeout(700); }
  if (verb === "drop") return drop();
  await lift();
  if (verb === "take") { const at = spot(a); await grab(at); await glide([at[0], at[1] - 8], 4); return page.waitForTimeout(700); }
  if (verb === "drag") { const [from, to] = [spot(a), spot(b)]; await grab(from); await glide(to, 14); await page.waitForTimeout(350); await passing(); return drop(); }
  if (verb === "press") { if (phone !== null) await page.touchscreen.tap(...spot(a)); else { await arrive(spot(a)); await page.mouse.click(...spot(a)); } return still(900, 15000); }
  if (verb === "point" && phone === null) { await page.mouse.move(...spot(a), { steps: 5 }); return page.waitForTimeout(900); }
  if (verb === "key" && phone === null) { await page.keyboard.press(a ?? ""); return still(900, 15000); }
  if (verb === "wheel" && phone === null) { await page.mouse.move(...spot(a)); await page.mouse.wheel(0, Number(b)); return page.waitForTimeout(800); }
  if (verb === "hold" && phone !== null) { await finger("touchStart", spot(a)); resting = true; return page.waitForTimeout(1100); }
  if (verb === "type") { await page.keyboard.type(line.trim().slice(5), { delay: 40 }); return still(700, 6000); }
  if (verb === "back") { if (page === first) throw new Error("this is the game's own page, there is none beside it"); await page.close(); page = first; return page.waitForTimeout(800); }
  if (verb === "again") { await page.reload(); return page.waitForTimeout(6000); }
  throw new Error(`there is no order "${verb}" here`);
}

let lastKept = "", busy = 0, last = Date.now();
const keep = async (): Promise<void> => {
  const all = await first.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])))).catch(() => lastKept);
  if (all !== lastKept) { lastKept = all; writeFileSync(`${lead}/kept/${String(n).padStart(3, "0")}.json`, all); }
};
const end = async (): Promise<never> => { wake(); await keep(); await browser.close(); process.exit(0); };
const answer = async (body: string): Promise<string> => {
  if (body.trim() === "close") { setTimeout(() => void end(), 100); return "closed\n"; }
  on = [];
  const out: string[] = [], was = await acts();
  try { for (const line of body.split("\n").filter((x) => x.trim() !== "")) { await order(line); out.push(`did: ${line.trim()}`); } } catch (e) { out.push(`not done: ${(e as Error).message.split("\n")[0]}`); }
  const file = `${dir}/pictures/${String(++n).padStart(3, "0")}.jpg`;
  await page.screenshot({ path: file, type: "jpeg", quality: 86 });
  await keep();
  const now = await acts(); let same = 0; while (same < was.length && was[same] === now[same]) same++;
  appendFileSync(`${lead}/log.jsonl`, `${JSON.stringify({ at: new Date().toISOString(), n, orders: out, came: now.slice(same), gone: was.slice(same), words: await words() })}\n`);
  return `${out.join("\n")}\n${on.length > 0 ? `on the way: ${on.join(" ")}\n` : ""}picture: ${file}\n`;
};
createServer((req, res) => {
  let body = "";
  req.on("data", (x) => (body += x));
  req.on("end", () => void (async () => {
    last = Date.now(); busy++;
    await turn();
    if (asleep.length > 0) { wake(); await page.waitForTimeout(500); }
    const said = await answer(body).catch((e: Error) => `not done: ${e.message.split("\n")[0]}\n`);
    if (--busy === 0 && body.trim() !== "close") sleep();
    res.end(said);
  })());
}).listen(Number(port), "127.0.0.1", () => { console.log(`open on ${port}`); sleep(); });
setInterval(() => { if (Date.now() - last > 90 * 60_000) void end(); }, 30_000);
