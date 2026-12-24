/// <reference lib="dom" />
// Plays the game in its real page, at the speed and with the motion a person has, and says where the page stops. Two
// kinds of play, many side by side:
//   runs   whole runs from the title, by the players of ../players and the sim's greedy one, every action by the game's
//          own gesture;
//   ends   the moments a page can be left standing: fights taken out of whole runs and brought to their last blow, every
//          way they can end (her death on their turn, by Leaking, by her own card, in the same moment as theirs; the last
//          foe of each fight down; the man on the floor hit, or left there).
// It fails on: nothing moving for 15 s while the rules wait for her; a run that is over and has no end page; an error of
// the page's; an action the rules allow and the page has no control for; a page that stands elsewhere than the rules do.
// Run by pages.mjs, which builds the page from the same copy of the yard these rules are read from. The two are held to
// each other all the same: the content hash as a run begins, and what the page shows after every action.
//
//   node games/moult/tools/pages-play.ts [--runs greedy:1-6,knows:1-6] [--ends 1-8] [--at 3] [--minutes 20]
//        [--speed normal|fast|instant] [--motion full|off] [--away] [--out DIR] [--again FILE] [--site DIR]
//
// --at: pages side by side. --away: the tab goes to the background for two seconds, 150 ms into every fifth action.
// --out: a picture and a state for each failure, and all.jsonl. --again: one failure once more, from the file it left.

import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { firstDifference } from "../../../loops/whole-record.ts";
import { no3d } from "../../../loops/no-3d.ts";
import { openUp } from "../../../loops/page-up.ts";
import { enginePlayer } from "../../../loops/player.ts";
import type { Browser, Client, Page, Win } from "../../../loops/whole.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Action, GameState, Observation } from "../../../packages/core/src/index.ts";
import { actionKey } from "../../../packages/core/src/index.ts";
import { stateHash } from "../../../packages/protocol/src/runlog/hash.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { controlsRead, wayIn } from "../../../packages/shell/gfx/controls.ts";
import { perform } from "../../../packages/shell/gfx/drive.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../../../packages/shell/node/load.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { makeBot } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { isLoy } from "../mechanics/beasts/loy.ts";
import { PILOTS } from "../players/run.ts";

const { values: v } = parseArgs({ options: { site: { type: "string" }, runs: { type: "string", default: "" }, ends: { type: "string", default: "" }, at: { type: "string", default: "3" }, minutes: { type: "string", default: "20" }, speed: { type: "string", default: "normal" }, motion: { type: "string", default: "full" }, away: { type: "boolean", default: false }, out: { type: "string", default: "/tmp/moult-pages" }, again: { type: "string" }, size: { type: "string", default: "1728x934" } } });
const site = resolve(v.site ?? join(import.meta.dirname, "../../../packages/shell/dist/moult"));

/** Nothing moves for so long, with frames drawn all the while: the page has stopped. */
const QUIET_MS = 15_000, FRAMES = 60;
const MOST = 1500;
const until = performance.now() + Number(v.minutes) * 60_000;
const out = resolve(v.out);
mkdirSync(out, { recursive: true });

type Fault = { readonly what: string; readonly said: string };
type Job = { readonly name: string; readonly from: GameState | null; readonly seed: number; /** The next action, or null to let it be; what is played is over when it says "done". */ readonly next: (s: GameState, n: number) => ActionKey | "done" };
type Done = { readonly name: string; readonly n: number; readonly end: string; readonly faults: readonly Fault[]; readonly secs: number };

const client = (await loadShellClient(readManifest("moult"))) as unknown as Client;
const e = client.engine;
const obsOf = (s: GameState): Observation => e.observe(s) as unknown as Observation;
const legal = (s: GameState): readonly ActionKey[] => e.legal(e.observe(s)).map((l) => l.key);
const stepped = (s: GameState, key: ActionKey) => { const r = e.step(s, key); return r.ok ? { state: r.state as GameState, ended: e.ended(r.log) } : null; };
const roller = (n: number) => { let a = (n * 7919) >>> 0; return (below: number): number => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return (a >>> 8) % below; }; };

/** What chooses the actions of a whole run. */
function player(name: string, seed: number): (s: GameState) => ActionKey {
  if (name === "greedy") {
    const p = enginePlayer(e, game, makeBot(game, { bot: "greedy" }));
    return (s) => p.next(s)[0]!;
  }
  const make = PILOTS[name];
  if (make === undefined) throw new Error(`no player is called ${name}: greedy, ${Object.keys(PILOTS).join(", ")}`);
  const pilot = make(), roll = roller(seed);
  return (s) => {
    const o = obsOf(s), move: Action | string = o.screen.view === "encounter" ? pilot.fight(game, s, o, roll) : pilot.road(game, s, o, roll);
    return (typeof move === "string" ? move : actionKey(move)) as ActionKey;
  };
}

// ---- the page -------------------------------------------------------------------------------------------------------

type Seen = { readonly rev: number; readonly idle: boolean; readonly press: boolean; readonly kind: string; readonly over: string | null; readonly cues: number; readonly errors: readonly string[]; readonly frames: number };
const look = (page: Page): Promise<Seen> => answered(page.evaluate(() => {
  const y = (window as unknown as Win).__yard;
  return { rev: y.revision(), idle: y.idle(), press: y.pressable?.() !== false, kind: document.body.getAttribute("data-page-kind") ?? "title", over: document.body.getAttribute("data-page-over"), cues: y.cues().length, errors: y.errors(), frames: (window as unknown as { frames: number }).frames };
}));
/** A page whose own thread is stuck answers nothing at all. */
async function answered<T>(asked: Promise<T>): Promise<T> {
  let late: NodeJS.Timeout;
  const never = new Promise<never>((_, no) => { late = setTimeout(() => no(new Stopped("the page answers nothing for 90 s")), 90_000); });
  try { return await Promise.race([asked, never]); } finally { clearTimeout(late!); }
}
class Stopped extends Error {}
/** Counts the frames the page draws: a loaded machine is told from a page that has stopped. */
function counts(): void {
  const w = window as unknown as { frames: number };
  w.frames = 0;
  const on = (): void => { w.frames++; requestAnimationFrame(on); };
  requestAnimationFrame(on);
}

/** Waits until the page waits for her, on what the last action brought (`was`: its revision before), going on past any picture. */
async function comes(page: Page, was: number | null): Promise<Seen> {
  let sign = "", at = performance.now(), frames = 0, pictures = 0;
  for (;;) {
    const s = await look(page);
    const now = [s.rev, s.idle, s.press, s.kind, s.over, s.cues].join("|");
    if (now !== sign) [sign, at, frames] = [now, performance.now(), s.frames];
    const drawer = s.over?.startsWith("drawer:") === true;
    if (s.idle && s.press && s.over !== null && !drawer) {
      if (++pictures > 30) throw new Stopped(`what is drawn over the page (${s.over}) does not go away when it is pressed`);
      const on = page.locator("[data-move-on]:not([disabled])");
      if ((await on.count()) > 0) await on.last().click({ timeout: 5000 }).catch(() => undefined);
      else await page.mouse.click(5, 5);
      await page.waitForTimeout(500);
      continue;
    }
    if (s.idle && s.press && s.rev !== was) return s;
    if (performance.now() - at > QUIET_MS && s.frames - frames > FRAMES) throw new Stopped(`nothing has moved for ${QUIET_MS / 1000} s: ${s.rev === was ? "the action was not taken" : s.idle ? "the page takes no press" : "a replay that does not end"} (${s.kind} page${s.over === null ? "" : `, ${s.over} over it`})`);
    await page.waitForTimeout(50);
  }
}

const SETTINGS = { speed: v.speed, motion: v.motion === "off" ? "reduced" : "full" };
let browser: Browser;
let url = "";

async function play(job: Job): Promise<Done> {
  const t0 = performance.now(), faults: Fault[] = [], said = new Set<string>();
  const [width, height] = v.size.split("x").map(Number) as [number, number];
  const ctx = await browser.newContext({ viewport: { width, height } });
  ctx.setDefaultTimeout(20_000);
  const page = await ctx.newPage();
  const cdp = v.away ? await ctx.newCDPSession(page) : null;
  let hash: string | null = null;
  await page.route("**/runlog", async (route) => {
    hash ??= /"contentHash":"([^"]+)"/.exec(route.request().postData() ?? "")?.[1] ?? null;
    await route.fulfill({ status: 204 });
  });
  await page.addInitScript(no3d);
  await page.addInitScript(counts);
  page.on("pageerror", (x) => threw.push(x.message.split("\n")[0]!));
  const threw: string[] = [];
  let s: GameState = job.from ?? (e.newRun({ seed: job.seed, difficulty: "regular", variant: null }, e.profiles.fresh) as GameState);
  let n = 0, end = "going on", key: ActionKey | "done" | null = null, before = s;
  const fault = async (what: string, words: string): Promise<void> => {
    const f = `${what}: ${words}`;
    if (said.has(f)) return;
    said.add(f);
    faults.push({ what, said: `after ${n} actions, ${key ?? "the start"}: ${words}` });
    const file = join(out, `${job.name.replace(/[^\w.-]+/g, "_")}-${faults.length}`);
    writeFileSync(`${file}.json`, JSON.stringify({ job: job.name, what, said: words, key, state: before, settings: SETTINGS, away: v.away }));
    await page.screenshot({ path: `${file}.png`, timeout: 10_000 }).catch(() => undefined);
  };
  const errors = async (x: Seen): Promise<void> => { for (const m of [...threw.splice(0), ...x.errors]) await fault("page error", m.split("\n")[0]!); };
  try {
    await openUp(page, `${url}index.html?hooks=1&record=1&seed=${job.seed}`, 90_000);
    await page.evaluate((o) => { const y = (window as unknown as Win).__yard; y.setSpeed(o.speed as never); }, SETTINGS);
    if (job.from === null) {
      if (v.motion === "off") await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator('[data-control="new-run"]').click();
      await page.locator('[data-setting="difficulty-regular"]').click();
      await page.locator('[data-control="start"]').click();
      await comes(page, -1);
      for (let i = 0; i < 100 && hash === null; i++) await page.waitForTimeout(100);
      const ours = e.contentHash(null);
      if (hash !== null && hash !== ours) throw new Error(`the page at ${site} was built from other rules (${hash}) than these (${ours}): build it from this folder as it stands`);
    } else {
      await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), job.from as unknown);
      await comes(page, -1);
    }
    for (;;) {
      const x = await look(page);
      await errors(x);
      const here = await page.evaluate(() => (window as unknown as Win).__yard.here());
      // Cards asked for out of the hand go in at one press, and the press ends the asking too (client/stage/Give.tsx).
      const given = key !== null && key.startsWith("chooseCard:") ? stepped(s, "doneChoosing" as ActionKey) : null;
      if (given !== null && here === stateHash(e.observe(given.state))) s = given.state;
      if (here !== stateHash(e.observe(s))) {
        const there = JSON.parse(await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()))), d = firstDifference(there, JSON.parse(JSON.stringify(e.observe(s))));
        if (d !== null) { await fault("the page is elsewhere", `${d.path}: ${JSON.stringify(d.page)?.slice(0, 80)} in the page, ${JSON.stringify(d.engine)?.slice(0, 80)} by the rules`); end = "parted"; break; }
      }
      const c = await page.evaluate(controlsRead);
      for (const w of c.controls) if (!w.on && (w.via === null || wayIn(w.via) < 0)) await fault("no control", `${w.key.replace(/\d+/g, "#")} is allowed and ${w.at.replace(/\d+/g, "#")} is not on the ${x.kind} page`);
      if (performance.now() > until) { end = "cut by the clock"; break; }
      if (n >= MOST) { end = `${MOST} actions`; break; }
      key = job.next(s, n);
      if (key === "done") { end = "done"; break; }
      before = s;
      const r = stepped(s, key);
      if (r === null) throw new Error(`the rules refuse ${key}, which they offered`);
      const was = x.rev;
      const pressed = await perform(page, key).then(() => null, (y: unknown) => (y instanceof Error ? y.message.split("\n")[0]! : String(y)));
      if (pressed !== null && (await look(page)).rev === was) {
        await fault("no control", `${key}: ${pressed}`);
        const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key as string);
        if (!took.ok) { end = "stopped"; break; }
      }
      if (cdp !== null && n % 5 === 4) {
        await page.waitForTimeout(150);
        await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
        await new Promise((go) => setTimeout(go, 2000));
        await cdp.send("Page.setWebLifecycleState", { state: "active" });
      }
      n++;
      s = r.state;
      const now = await comes(page, was);
      if (r.ended !== null) {
        await errors(now);
        // The pictures of an end are pages of the ending: on through them to the page that says how it went.
        const last = page.locator('[data-control="to-title"]:visible');
        const by = performance.now() + QUIET_MS;
        while ((await last.count()) === 0 && performance.now() < by) {
          const on = page.locator("[data-move-on]:not([disabled]):visible");
          if ((await on.count()) > 0) await on.last().click({ timeout: 5000 }).catch(() => undefined);
          await page.waitForTimeout(500);
        }
        const kind = (await look(page)).kind;
        if ((await last.count()) === 0 || kind !== "ending") await fault("no end page", `the run is ${r.ended} and the page is the ${kind} page`);
        end = r.ended;
        break;
      }
    }
  } catch (x) {
    if (!(x instanceof Stopped) && !/Timeout|Target|closed/.test(String(x))) throw x;
    await fault("the page stops", x instanceof Error ? x.message.split("\n")[0]! : String(x));
    end = "stopped";
  } finally {
    await ctx.close().catch(() => undefined);
  }
  return { name: job.name, n, end, faults, secs: Math.round((performance.now() - t0) / 1000) };
}

// ---- what is played -------------------------------------------------------------------------------------------------

const range = (r: string): number[] => { const [a, b] = r.split("-").map(Number) as [number, number | undefined]; return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); };
const runs = v.runs.split(",").filter(Boolean).flatMap((r) => { const [name, seeds] = r.split(":") as [string, string]; return range(seeds).map((seed): Job => { const p = player(name, seed); return { name: `run ${name} ${seed}`, from: null, seed, next: (s) => p(s) }; }); });

type Enc = { player: { block: number; statuses: Record<string, number> }; enemies: { hp: number; block: number; enemy: string; statuses: Record<string, number> }[]; caseId: string; turn: number };
const encOf = (s: GameState): Enc | null => (s.screen.screen === "encounter" ? (s.screen.enc as unknown as Enc) : null);
/** The fight changed by hand; what it is then is a fight that could be. */
const bent = (s: GameState, how: (enc: Enc, run: { hp: number; maxHp: number }) => void): GameState => { const c = structuredClone(s) as GameState; how(encOf(c)!, c.run as unknown as { hp: number; maxHp: number }); return c; };

/** Every way a fight taken out of a run can come to its end, each one job: one action, and what the page makes of it. */
function endsOf(s: GameState, name: string): Job[] {
  const jobs: Job[] = [], had = new Set<string>();
  const add = (kind: string, from: GameState, keys: readonly ActionKey[]): void => {
    for (const key of keys) {
      const r = stepped(from, key);
      if (r === null || (r.ended === null && encOf(r.state) !== null)) continue;
      // One of a kind for each fight: how it ends, by what sort of action, and what the page goes on to.
      const sort = `${kind}|${r.ended ?? r.state.screen.screen}|${key.split(":")[0]}`;
      if (had.has(sort)) continue;
      had.add(sort);
      let made = false;
      jobs.push({ name: `end ${name} ${kind} by ${key}`, from, seed: 1, next: () => { if (made) return "done"; made = true; return key; } });
    }
  };
  const low = (enc: Enc): void => { for (const f of enc.enemies) { f.hp = 1; f.block = 0; } };
  const weak = bent(s, (enc, run) => { run.hp = 1; enc.player.block = 0; });
  const leaks = bent(weak, (enc) => void (enc.player.statuses["bleeding"] = 3));
  const felled = bent(s, low), last = bent(weak, low);
  const both = bent(leaks, (enc) => { low(enc); for (const f of enc.enemies) f.statuses["bleeding"] = 3; });
  const drips = bent(s, (enc) => { low(enc); for (const f of enc.enemies) f.statuses["bleeding"] = 3; });
  const turn = legal(s).filter((k) => k.startsWith("endTurn")), plays = legal(weak).filter((k) => !k.startsWith("endTurn"));
  add("struck", weak, turn);
  add("leaks", leaks, turn);
  add("her own card", weak, plays);
  add("last foe", felled, plays);
  add("last foe leaks", drips, turn);
  add("both", both, turn);
  add("both by a card", last, plays);
  return jobs;
}

/** Fights out of whole runs, played on the rules alone: as each begins, and in its middle. */
function endings(seeds: readonly number[]): Job[] {
  const jobs: Job[] = [], met = new Map<string, number>();
  for (const seed of seeds) {
    const p = player("hasty", seed);
    let s = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh) as GameState;
    for (let n = 0; n < 4000; n++) {
      const enc = encOf(s);
      if (enc !== null && legal(s).some((k) => k.startsWith("endTurn"))) {
        const at = `${enc.caseId}${isLoy(enc.enemies[0]!.enemy) ? `.${enc.enemies[0]!.enemy}` : ""}.${enc.turn > 2 ? "late" : "early"}`;
        if ((met.get(at) ?? 0) < (enc.enemies[0]!.enemy === "loy" ? 9 : 1)) {
          met.set(at, (met.get(at) ?? 0) + 1);
          jobs.push(...endsOf(s, `${at} seed ${seed} turn ${enc.turn}`));
        }
        // She is not to die of it: the fights of the later acts are wanted.
        s = bent(s, (_, run) => void (run.hp = Math.min(run.maxHp, Math.max(run.hp, 60))));
      }
      const r = stepped(s, p(s));
      if (r === null || r.ended !== null) break;
      s = r.state;
    }
  }
  return jobs;
}

// ---- and told -------------------------------------------------------------------------------------------------------

let jobs: Job[];
if (v.again !== undefined) {
  const f = JSON.parse(readFileSync(v.again, "utf8")) as { readonly job: string; readonly key: ActionKey | null; readonly state: GameState };
  let made = false;
  jobs = [{ name: `again ${f.job}`, from: f.state, seed: 1, next: () => { if (made || f.key === null) return "done"; made = true; return f.key; } }];
} else jobs = [...runs, ...(v.ends === "" ? [] : endings(range(v.ends)))];
const planned = jobs.length;
const server = await serve(0, site);
url = server.url;
browser = await launch();
const t0 = performance.now(), all: Done[] = [];
await Promise.all(Array.from({ length: Number(v.at) }, async () => {
  for (let job = jobs.shift(); job !== undefined && performance.now() < until; job = jobs.shift()) {
    const d = await play(job);
    all.push(d);
    appendFileSync(join(out, "all.jsonl"), `${JSON.stringify(d)}\n`);
    if (d.faults.length > 0 || d.name.startsWith("run")) console.log(`${d.faults.length > 0 ? "FAILS " : "      "}${d.name}: ${d.end}, ${d.n} actions, ${d.secs} s${d.faults.map((f) => `\n         ${f.what}, ${f.said}`).join("")}`);
  }
}));
await browser.close();
server.close();
const whole = all.filter((d) => d.name.startsWith("run")), of = (end: string): number => whole.filter((d) => d.end === end).length, bad = all.filter((d) => d.faults.length > 0);
console.log(`pages: ${whole.length} runs (${of("won")} won, ${of("lost")} lost, ${of("cut by the clock")} cut by the clock), ${all.length - whole.length} ends of fights, ${all.reduce((a, d) => a + d.n, 0)} actions in ${((performance.now() - t0) / 60_000).toFixed(1)} minutes${all.length < planned ? `, ${planned - all.length} not begun` : ""}; ${bad.length === 0 ? "nothing failed" : `${bad.length} failed (${out})`}`);
process.exit(bad.length === 0 ? 0 : 1);
