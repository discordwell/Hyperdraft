// Listens to a game as its player hears it: all that goes to the loudspeakers is measured on its way there, on the title
// after a first press on nothing and in the first fight, and what is said is how many of those seconds were silent. What a
// page says of its own music is no answer: a loop was silent on every page of a live game while its hook said that it
// played (2026-12-24). It runs on a machine without a card for sound.

import { begin, still } from "../../packages/shell/gfx/drive.ts";
import type { AudioProbe } from "../../packages/shell/src/page.ts";
import { no3d } from "../../loops/no-3d.ts";
import { type Browser, type Page, type Win, kindOf, pastPanels } from "../../loops/whole.ts";
import { watch } from "./slow-read.ts";

/** What sounds in one document: the loudest that went to the loudspeakers in the last 0.7 s, its contexts, and the files that go there past every context, which cannot be measured. */
type Ear = { readonly db: number; readonly contexts: readonly string[]; readonly past: readonly string[] };
type InPage = { __ear?(): Ear };

/** A second that is quieter is silence: 20 dB under the softest bed of our games. */
const SILENCE_DB = -65;
/** How many samples are looked at once, 0.7 s of them, and how long lies between two looks. */
const SAMPLES = 32_768, LOOK_MS = 700;

/** Put in every document before its own code (`addInitScript`), so it stands alone. */
export function ears(samples: number): void {
  type Call = (this: AudioNode, ...a: readonly unknown[]) => unknown;
  const { connect, disconnect } = AudioNode.prototype as unknown as { readonly connect: Call; readonly disconnect: Call }, meters = new Map<BaseAudioContext, AnalyserNode>();
  const listened: Call = function (to, ...rest) {
    const { context } = this;
    if (to === context.destination && context instanceof AudioContext) {
      let meter = meters.get(context);
      if (meter === undefined) meters.set(context, (meter = new AnalyserNode(context, { fftSize: samples })));
      connect.call(this, meter);
    }
    return connect.call(this, to, ...rest);
  };
  const parted: Call = function (...from) {
    const meter = from[0] === this.context.destination ? meters.get(this.context) : undefined;
    if (meter !== undefined) disconnect.call(this, meter);
    return disconnect.call(this, ...from);
  };
  Object.assign(AudioNode.prototype, { connect: listened, disconnect: parted });
  const { play } = HTMLMediaElement.prototype, { createMediaElementSource } = AudioContext.prototype, files = new Set<HTMLMediaElement>(), measured = new WeakSet<HTMLMediaElement>();
  HTMLMediaElement.prototype.play = function () {
    files.add(this);
    return play.call(this);
  };
  AudioContext.prototype.createMediaElementSource = function (file) {
    measured.add(file);
    return createMediaElementSource.call(this, file);
  };
  (window as unknown as InPage).__ear = () => {
    let most = 0;
    for (const [context, meter] of meters) {
      // One that sleeps keeps the last it heard.
      if (context.state !== "running") continue;
      const x = new Float32Array(samples);
      meter.getFloatTimeDomainData(x);
      most = Math.max(most, Math.sqrt(x.reduce((sum, v) => sum + v * v, 0) / samples));
    }
    return {
      db: most > 0 ? 20 * Math.log10(most) : -120,
      contexts: [...meters.keys()].map((c) => c.state),
      past: [...files].filter((f) => !measured.has(f) && !f.paused && !f.muted && f.volume > 0 && f.readyState > 2).map((f) => f.currentSrc.split("/").at(-1)!),
    };
  };
}

/** One look: how long it stands for, what was heard, and what the page says of its beds (null: it says nothing). */
export type Look = { readonly ms: number; readonly db: number; readonly contexts: readonly string[]; readonly past: readonly string[]; readonly says: Pick<AudioProbe, "wants" | "beds"> | null };
export type Heard = { readonly where: string; readonly looks: readonly Look[] };

async function hear(page: Page, where: string, ms: number): Promise<Heard> {
  const looks: Look[] = [];
  for (let from = Date.now(), end = from + ms; from < end; ) {
    await page.waitForTimeout(LOOK_MS);
    const all = (await Promise.all(page.frames().map((f) => f.evaluate(() => (window as unknown as InPage).__ear?.() ?? null).catch(() => null)))).filter((e) => e !== null);
    const says = await page.evaluate(() => (window as unknown as Partial<Win>).__yard?.audio() ?? null);
    const now = Date.now();
    looks.push({ ms: now - from, db: Math.max(-120, ...all.map((e) => e.db)), contexts: all.flatMap((e) => e.contexts), past: all.flatMap((e) => e.past), says: says && { wants: says.wants, beds: says.beds } });
    from = now;
  }
  return { where, looks };
}

const silent = (l: Look): boolean => l.db < SILENCE_DB && l.past.length === 0;
const seconds = (looks: readonly Look[]): number => looks.reduce((sum, l) => sum + l.ms, 0) / 1000;

/** What the page itself says of its silence, by the last silent look. */
function whyOf(l: Look): string {
  const plays = l.says?.beds.filter((b) => b.playing).map((b) => b.id) ?? [], stopped = l.says?.beds.find((b) => b.error !== null);
  if (l.says !== null && l.says.wants === null) return ", where the game asks for no music";
  if (l.contexts.length > 0 && !l.contexts.includes("running")) return `: its sound is ${l.contexts[0]}`;
  if (plays.length > 0) return `, though the page says that ${plays.join(" and ")} ${plays.length === 1 ? "plays" : "play"}`;
  if (stopped !== undefined) return `: ${stopped.id} does not play (${stopped.error})`;
  return l.says === null ? "" : `: ${l.says.wants} has not begun`;
}

/** The one line: "never silent", or how many seconds were, and where. A pause of under half a second counts as none. */
export function silenceSaid(heard: readonly Heard[]): string {
  const quiet = heard.flatMap(({ where, looks }) => {
    const none = looks.filter(silent), s = Math.round(seconds(none));
    return s === 0 ? [] : [`silent ${s} of ${Math.round(seconds(looks))} s ${where}${whyOf(none.at(-1)!)}`];
  });
  return quiet.length > 0 ? quiet.join("; ") : `never silent (${heard.map((h) => `${Math.round(seconds(h.looks))} s ${h.where}`).join(", ")})`;
}

/** What each place was heard to be, for who looks for the reason. */
export const levelsSaid = (heard: readonly Heard[]): readonly string[] =>
  heard.map(({ where, looks }) => {
    const by = looks.map((l) => l.db).sort((a, b) => a - b), last = looks.at(-1)!;
    return `${where}: ${looks.map((l) => (l.db <= -120 ? "-" : Math.round(l.db))).join(" ")} dB each ${LOOK_MS / 1000} s, the middle ${Math.round(by[by.length >> 1]!)}; ${last.contexts.join(", ") || "no context"}${last.past.length === 0 ? "" : `; unmeasured: ${last.past.join(", ")}`}`;
  });

export type ListenOptions = { readonly titleMs: number; readonly fightMs: number; /** Whether the page draws no 3D: a machine without a graphics card has no time for anything else beside it. */ readonly flat: boolean };

/** The longest a title is waited for, and after it the page's own hooks: a client that is an app of its own has none. */
const TITLE_MS = 60_000, HOOKS_MS = 20_000;
/** What a page is given to begin its music in: the clock of a context stands for the first 2 s on a machine without a card for sound. */
const BEGINS_MS = 3000;
/** How long a player looks at a title before a first press. */
const LOOKS_MS = 5000;
/** The most acts taken on the way to a first fight. */
const MOST_ACTS = 30;

type Way = { readonly x: number; readonly y: number };

/** Opens the game and listens: on its title, then in the first fight, or on the page the first presses led to where no fight came. */
export async function listen(browser: Browser, url: string, o: ListenOptions): Promise<readonly Heard[]> {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  try {
    await ctx.addInitScript(watch);
    await ctx.addInitScript(ears, SAMPLES);
    if (o.flat) await ctx.addInitScript(no3d);
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    // A page of the site would keep a record of this run among the players'.
    await cdp.send("Network.setBlockedURLs", { urls: ["*runlog*", "*/ask"] });
    const address = new URL(url);
    address.searchParams.set("hooks", "1");
    await page.goto(address.href, { waitUntil: "commit", timeout: TITLE_MS });
    // To Playwright's own `evaluate` and `waitForFunction` a page answers as to a press of its player's, which would wake its sound.
    const ask = async <T>(what: () => T | Promise<T>): Promise<T | null> => ((await cdp.send("Runtime.evaluate", { expression: `(${what.toString()})()`, awaitPromise: true, returnByValue: true, userGesture: false })).result.value as T | undefined) ?? null;
    const until = async (what: () => boolean, ms: number): Promise<boolean> => {
      for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(100)) if ((await ask(what).catch(() => null)) === true) return true;
      return false;
    };
    const way = (): Promise<Way | null> => ask(() => (window as unknown as { __slow: { way(): Way | null } }).__slow.way());
    if (!(await until(() => (window as unknown as { __slow?: { way(): Way | null } }).__slow?.way() != null, TITLE_MS))) throw new Error("no way into a run came on its title");
    const hooks = await until(() => "__yard" in window, HOOKS_MS);
    if (hooks) await ask(() => (window as unknown as Win).__yard.ready());

    await page.waitForTimeout(LOOKS_MS);
    const nothing = (await ask(() => {
      for (let y = 8; y < innerHeight; y += 24) for (let x = innerWidth / 2; x > 0; x -= 24) if (document.elementFromPoint(x, y)?.closest("button, a, input, select, summary, iframe, [role=button], [data-control]") === null) return { x, y };
      return null;
    })) ?? { x: 640, y: 8 };
    await page.mouse.click(nothing.x, nothing.y);
    await page.waitForTimeout(BEGINS_MS);
    const title = await hear(page, "on the title", o.titleMs);

    let fight = false;
    if (hooks) {
      await begin(page);
      fight = await toFight(page);
    } else {
      for (let at = await way(), n = 0; at !== null && n < 5; at = await way(), n++) {
        await page.mouse.click(at.x, at.y);
        await page.waitForTimeout(BEGINS_MS);
      }
    }
    await page.waitForTimeout(BEGINS_MS);
    return [title, await hear(page, fight ? "in the first fight" : "on the first page of the run", o.fightMs)];
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

/** Goes on to the first fight, past the panels: whether it came. */
async function toFight(page: Page): Promise<boolean> {
  // A choice that is only marked leads back and forth on one page.
  const been: string[] = [];
  for (let n = 0; n < MOST_ACTS; n++) {
    await still(page).catch(() => undefined);
    await pastPanels(page).catch(() => undefined);
    if ((await kindOf(page)) === "fight") return true;
    const on = await page.evaluate((been) => {
      const all = (window as unknown as Win).__yard.ahead(), here = document.body.getAttribute("data-page-kind");
      return all.find((a) => a.page === "fight") ?? all.find((a) => a.page !== here && a.page !== "ending") ?? all.find((a) => !been.includes(a.state)) ?? all.at(-1) ?? null;
    }, been);
    if (on !== null) been.push(on.state);
    if (on === null) await page.locator("[data-move-on]:visible").last().click({ timeout: 2000 }).catch(() => undefined);
    else await page.evaluate((k) => (window as unknown as Win).__yard.act(k), on.key);
    await page.waitForTimeout(500);
  }
  return false;
}
