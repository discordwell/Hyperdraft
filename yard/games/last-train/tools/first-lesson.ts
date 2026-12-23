// Plays Last Train's first fight in Chrome with its lesson (client/lesson.ts) on the page, doing what each ticket asks or,
// with --else, something else at every one: a picture of each ticket as it stands, and of each held drag. A mouse in a
// window of 1728 by 934, or (--phone) a finger at 844 by 390. From yard/, against a page served with test hooks:
//
//   pnpm yard play --game last-train --port 4931
//   node games/last-train/tools/first-lesson.ts --url http://127.0.0.1:4931/ --seed 3 --buck 1 --out /tmp/lesson-3
//
// --buck N takes Buck's Nth card, --buck 0 none. --other: a first run is left at its fight and a second begun, whose first
// fight is the other opening. --reload: once a step stands, the page is closed and opened, and CONTINUE must bring the same
// step back. --again: the first turn is played wrong, every card out of the hand and none on the train; the ticket must
// offer AGAIN (--reload: still, on a page opened again), and AGAIN must bring back the very turn, by the browser's own
// save and by the page's words; then it goes on as the tickets ask. It says each step as it stood, and exits 1 on an error
// of the page, on a ticket that lies over a plate, a card or a control, or when the fight ends with the lever's step never
// asked.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import type { Point } from "./hand.ts";
import { finger, mouse } from "./hand.ts";

const { values: o } = parseArgs({
  options: {
    url: { type: "string", default: "http://127.0.0.1:4840/" }, out: { type: "string", default: "/tmp/first-lesson" }, seed: { type: "string", default: "1" }, buck: { type: "string", default: "1" },
    phone: { type: "boolean", default: false }, else: { type: "boolean", default: false }, other: { type: "boolean", default: false }, skip: { type: "string" }, reload: { type: "boolean", default: false }, again: { type: "boolean", default: false }, software: { type: "boolean", default: false }, turns: { type: "string", default: "6" },
  },
});
mkdirSync(o.out, { recursive: true });
const browser = await launch(o.software ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [], { channel: "chrome" });
const context = await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } });
const page = await context.newPage();
const faults: string[] = [];
page.on("pageerror", (e) => faults.push(e.message));
page.on("console", (m) => m.type() === "error" && faults.push(m.text()));
const hand = o.phone ? finger(page, await context.newCDPSession(page)) : mouse(page);
const rest = (ms: number): Promise<void> => page.waitForTimeout(ms);
const say = (line: string): void => console.log(line);
let shots = 0;
const shot = (name: string): Promise<unknown> => page.screenshot({ path: join(o.out, `${String(++shots).padStart(2, "0")}-${name}.png`) });

/** The middle of the first element drawn for a selector, or null. */
const at = (selector: string): Promise<Point | null> =>
  page.evaluate((s) => {
    const r = [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()).find((x) => x.width > 0 && x.height > 0 && x.right > 0 && x.left < innerWidth);
    return r === undefined ? null : { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, selector);
const press = async (selector: string): Promise<boolean> => {
  const p = await at(selector);
  if (p !== null) await hand.press(p);
  return p !== null;
};

type Way = { readonly card: number; readonly name: string; readonly to: "foe" | "ground" | "carriage"; readonly drop: string };
type Seen = { readonly fight: boolean; readonly turn: number; readonly energy: number; readonly step: string | null; readonly says: string | null; readonly ways: readonly Way[]; readonly covers: readonly string[] };
/** What stands on the page: the ticket and its words, what it lies over, and every way a card of the hand can go. */
const seen = (): Promise<Seen> =>
  page.evaluate(() => {
    type Act = { t: string; card?: number; flatcar?: number; over?: true; action?: { t: string; card?: number; target?: number | null } };
    const y = (window as unknown as { __yard: { observation(): { legal: readonly { action: Act }[]; inner: { screen: { view: string; turn?: number; energy?: number; hand?: readonly { uid: number; name: string }[] } } } } }).__yard;
    const obs = y.observation();
    const screen = obs?.inner.screen;
    const named = new Map((screen?.hand ?? []).map((c) => [c.uid, c.name]));
    const ways = (obs?.legal ?? []).flatMap(({ action: a }): Way[] => {
      if (a.t === "lay" && a.over !== true) return [{ card: a.card!, name: named.get(a.card!) ?? "", to: "carriage", drop: `flatcar:${a.flatcar}` }];
      if (a.t !== "inner" || a.action?.t !== "play") return [];
      return [{ card: a.action.card!, name: named.get(a.action.card!) ?? "", ...(a.action.target === null ? { to: "ground" as const, drop: "stage" } : { to: "foe" as const, drop: `e${a.action.target}` }) }];
    });
    const ticket = document.querySelector<HTMLElement>("[data-lesson]");
    const box = ticket?.getBoundingClientRect();
    const over = (r: DOMRect): boolean => box !== undefined && r.width > 0 && r.left < box.right - 1 && box.left < r.right - 1 && r.top < box.bottom - 1 && box.top < r.bottom - 1;
    // The sight gives way to a ticket, and WIDE OPEN's box holds the corner outside the lever's round rim.
    const covers = [...document.querySelectorAll<HTMLElement>(".plate, [data-hand-card], button, [data-value-of], [data-words=line]")].filter((e) => ticket?.contains(e) !== true && !e.matches("[data-control=aim-sight], [data-control=wide-open]") && over(e.getBoundingClientRect())).map((e) => e.getAttribute("aria-label") ?? e.dataset["control"] ?? e.dataset["valueOf"] ?? e.className);
    return { fight: screen?.view === "encounter", turn: screen?.turn ?? 0, energy: screen?.energy ?? 0, step: ticket?.dataset["lesson"] ?? null, says: ticket?.querySelector("[data-words=line]")?.textContent ?? null, ways, covers };
  });
/** Waits until the page takes a press again and the ticket has come. */
async function settled(): Promise<Seen> {
  // What a press does begins a frame or two after it.
  await rest(300);
  await page.waitForFunction(() => (window as unknown as { __yard: { idle(): boolean } }).__yard.idle(), undefined, { timeout: 120_000 }).catch(() => undefined);
  await page.waitForFunction(() => document.querySelector('[data-control="end-turn"]:not([disabled]), [data-region="reward"], [data-region="ending"], [data-control="done-choosing"]') !== null, undefined, { timeout: 60_000 }).catch(() => undefined);
  await rest(400);
  // The ticket has come, and all its light.
  await page.waitForFunction(() => document.querySelector("[data-lesson]")?.getAnimations().every((a) => a.playState === "finished") !== false, undefined, { timeout: 20_000 }).catch(() => undefined);
  await rest(200);
  return seen();
}

const HELD = (uid: number): string => `[data-hand-card="${uid}"]`;
async function go(way: Way, picture?: string): Promise<boolean> {
  const from = await at(HELD(way.card));
  const to = way.to === "ground" ? await at('[data-aim="stage"]') : await at(`[data-drop="${way.drop}"], [data-spot="${way.drop}"], ${way.to === "carriage" ? `[data-free-flatcar="${way.drop.slice(8)}"]` : "[data-nothing]"}`);
  if (from === null || to === null) return false;
  await hand.drag(from, to, picture === undefined ? undefined : async () => (await rest(350), void (await shot(picture))));
  say(`    ${way.name} to ${way.to === "ground" ? "the ground" : way.drop}`);
  return true;
}
const END = '[data-control="end-turn"]:not([disabled])';
const HIGHBALL = '[data-control="highball"]:not([disabled])';
const free = (ways: readonly Way[], to: Way["to"]): Way | undefined => ways.filter((w) => w.to === to).at(to === "carriage" ? -1 : 0);

const url = new URL(o.url);
await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 180_000 });
const there = new URL(page.url());
there.searchParams.set("hooks", "1");
there.searchParams.set("seed", o.seed);
/** Presses what takes the page on until it is gone: a page just turned to takes no press at first, and on a loaded machine that lasts. */
async function pressed(selector: string): Promise<void> {
  for (let n = 0; n < 40 && (await at(selector)) !== null; n++) (await rest(500), await press(selector), await rest(1500));
}
/** A run begun from the title, its opening read and Buck's card taken. */
async function begin(left: boolean): Promise<void> {
  await page.goto(there.href, { waitUntil: "domcontentloaded", timeout: 180_000 });
  await page.waitForSelector('[data-control="new-run"]', { timeout: 240_000 });
  await rest(800);
  await press('[data-control="new-run"]');
  await page.waitForSelector('[data-control="start"]', { timeout: 60_000 });
  await pressed('[data-control="start"]');
  await page.waitForSelector('[data-control="intro-continue"], [data-control="scene-continue"]', { timeout: 240_000 }).catch(async (e: unknown) => (await shot("stuck"), Promise.reject(e)));
  for (const c of ['[data-control="intro-continue"]', '[data-control="scene-continue"]']) for (let n = 0; n < 9 && (await at(c)) !== null; n++) (await press(c), await rest(600));
  const bucks = await page.evaluate(() => [...document.querySelectorAll("[data-action-key]")].map((e) => e.getAttribute("data-action-key")!).filter((k) => k.includes(":buck:")));
  const pick = o.buck === "0" ? bucks.find((k) => k.endsWith(":pass")) : bucks.filter((k) => !k.endsWith(":pass"))[Number(o.buck) - 1];
  say(`seed ${o.seed}${left ? ", a first run left" : ""}, ${pick ?? "no such card of Buck's"}${o.else ? ", doing something else" : ""}${o.phone ? ", by finger" : ""}`);
  if (pick !== undefined) await pressed(`[data-action-key="${pick}"]`);
}
await begin(false);
if (o.other) {
  await settled();
  await begin(true);
}

/** Closes the page, opens it and goes on with the run. */
async function openAgain(): Promise<Seen> {
  await page.goto(there.href, { waitUntil: "domcontentloaded", timeout: 180_000 });
  await page.waitForSelector('[data-control="continue"]', { timeout: 240_000 });
  await rest(800);
  await press('[data-control="continue"]');
  return settled();
}

/** The run's state as the browser keeps it, and what a player reads on the page. */
const turnNow = (): Promise<{ readonly state: string; readonly words: string }> =>
  page.evaluate(() => {
    const save = Object.keys(localStorage).find((k) => /^yard\..*\.save$/.test(k))!;
    return { state: JSON.stringify((JSON.parse(localStorage.getItem(save)!) as { state: unknown }).state), words: document.querySelector<HTMLElement>('[data-region="fight"]')!.innerText.replace(/\s+/g, " ") };
  });

/** The first turn played wrong, and had again. */
async function wrongThenAgain(): Promise<void> {
  await settled();
  // The plates come once the train and the foes stand, after the hand and the ticket.
  await page.waitForSelector(`[data-region="fight"] [data-plate-of]`, { state: "visible", timeout: 60_000 });
  await rest(800);
  const was = await turnNow();
  await shot("turn-as-it-began");
  for (let s = await seen(); ; s = await settled()) {
    const way = free(s.ways, "foe") ?? free(s.ways, "ground");
    if (way === undefined) break;
    if (!(await go(way))) return void faults.push(`${way.name} could not be carried to ${way.drop}`);
  }
  await press(END);
  say("    END TURN with nothing on the train");
  let s = await settled();
  if (o.reload) s = await openAgain();
  say(`  turn ${s.turn}, energy ${s.energy}: ${s.step} "${s.says}"${s.covers.length > 0 ? ` OVER ${s.covers.join(", ")}` : ""}`);
  await shot("again-offered");
  if (s.step !== "again" || s.covers.length > 0) faults.push(s.step === "again" ? `AGAIN's ticket lies over ${s.covers.join(", ")}` : "the wrong turn was not offered again");
  if (!(await press('[data-control="lesson-again"]'))) return;
  say("    AGAIN");
  await rest(120);
  await shot("going-back");
  s = await settled();
  const now = await turnNow();
  await shot("the-turn-again");
  say(`  turn ${s.turn}, energy ${s.energy}: ${s.step} "${s.says}"; the save ${now.state === was.state ? "is the one the turn began on" : "DIFFERS"}, the page's words ${now.words === was.words ? "too" : "DIFFER"}`);
  if (now.state !== was.state) faults.push("the save after AGAIN is not the one the turn began on");
  if (now.words !== was.words) faults.push(`the page reads "${now.words}" after AGAIN, and read "${was.words}"`);
}
if (o.again) await wrongThenAgain();

const told: string[] = [];
let reloaded = !o.reload || o.again;
for (let n = 0; n < 60; n++) {
  let s = await settled();
  if (!s.fight || s.turn > Number(o.turns)) break;
  if (s.step !== null && told.at(-1) !== s.step) {
    told.push(s.step);
    say(`  turn ${s.turn}, energy ${s.energy}: ${s.step} "${s.says}"${s.covers.length > 0 ? ` OVER ${s.covers.join(", ")}` : ""}`);
    if (s.covers.length > 0) faults.push(`the ticket of ${s.step} lies over ${s.covers.join(", ")}`);
    await shot(`${s.step}-turn-${s.turn}`);
    if (!reloaded) {
      reloaded = true;
      const was = s.step;
      s = await openAgain();
      say(`    opened again: ${s.step}`);
      await shot("opened-again");
      if (s.step !== was) faults.push(`opened again on ${s.step}, left on ${was}`);
    }
    if (o.skip === s.step) {
      await press('[data-control="skip-lesson"]');
      await rest(120);
      await shot("skipped");
      s = await settled();
      if (s.step !== null) faults.push(`skipped, and ${s.step} stands`);
    }
  }
  const { step, ways } = s;
  const foe = free(ways, "foe");
  const carriage = free(ways, "carriage");
  const any = foe ?? carriage ?? free(ways, "ground");
  const pictured = step === null ? undefined : `${step}-held`;
  const wants: Way | "end" | "highball" | undefined = o.else
    ? step === "foe" ? carriage ?? free(ways, "ground") : step === "lay" ? free(ways, "ground") ?? foe ?? "end" : step === "after" || step === "highball" ? "end" : any
    : step === "foe" ? foe : step === "lay" ? carriage : step === "highball" ? "highball" : any;
  if (wants === "highball") {
    if (!(await press(HIGHBALL))) break;
    say("    HIGHBALL");
  } else if (wants === undefined || wants === "end") {
    if (!(await press(END))) break;
    say("    END TURN");
  } else if (!(await go(wants, pictured))) faults.push(`${wants.name} could not be carried to ${wants.drop}`);
  if (step !== null) (await rest(180), await shot(`${step}-over`));
}
const last = await seen();
await shot("last");
say(`  the steps: ${told.join(", ")}; ${last.fight ? `turn ${last.turn}` : "the fight is over"}`);
const heard = await page.evaluate(() => (window as unknown as { __yard: { audio(): { log: readonly { sound: string; outcome: string }[] } | null } }).__yard.audio()?.log.filter((x) => x.sound.startsWith("lesson.")).map((x) => `${x.sound} ${x.outcome}`) ?? []);
say(`  heard: ${[...new Set(heard)].map((x) => `${x} ${heard.filter((y) => y === x).length} times`).join(", ")}`);
if (!told.includes("end") && !o.else && o.skip === undefined) faults.push("the lever's step never stood");
for (const f of [...new Set(faults)]) say(`  FAULT ${f}`);
await context.close();
await browser.close();
process.exit(faults.length > 0 ? 1 : 0);
