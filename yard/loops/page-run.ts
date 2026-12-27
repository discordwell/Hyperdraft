// One run of a game played in a real browser, from its title to an ending, every action made by the game's own gesture
// for it (packages/shell/gfx/drive.ts), as `pnpm full` makes them (whole.ts). It asks less than that test does, and is
// what `pnpm yard playable` asks of the page (harness/run/playable.ts): does it load, does it take what it offers, is there
// always a way on, does it end? A number the page shows that the engine does not hold, or an error it logs and gets
// past, is printed and holds nothing. So is a record the site's store of people's runs would refuse, or one that does not
// play again (run-store.ts).
//
// The run is a weak player's (the sim's greedy one, by the engine's own bridge; where that bridge fails it, one that
// picks from what the engine offers), on the first of SEEDS seeds whose run on the engine alone wins its first fight and
// ends: so it passes a fight, a reward, the run layer and an ending in a minute.
//
// A game with rules of its own is played by the players that need no core (own-player.ts), its own newcomer (heads.ts) where
// its pack has no door to its fight. A page that goes on by itself, as one that thinks out a captain's orders, is followed by its own record. Its title may have its own way
// to begin (`data-control="new-regular"`), and an action whose gesture its page does not name (a drag on a canvas) is
// taken through the page's own hook: the page still has to draw what comes of it, and says at the end how many there were.
//
//   node loops/page-run.ts --game ID [--seed N] [--out FILE] [--plant refused-action|panel|undo|other-run]
//
// The first act of a turn that can be taken back is: UNDO pressed, the page as it was before the act, the act made again.
// A page may stand still after that and after nothing else, until something changes: whether its turn still ends is asked
// on pages beside the run's (undo-holds.ts). So is how every page the run comes to lies, at a desk, on a laptop and on a
// phone (laid.ts): words over words, a thing over what one reads or presses, what runs off the edge.
//
// The client must be built. It takes the machine's browser slot and a free port. Exits 0 (played), 1 (a finding), or
// MACHINE_EXIT when no browser could be started, or it went away in the middle of the run.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import type { Manifest } from "../packages/core/node/manifest.ts";
import type { Game } from "../packages/core/src/index.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { inOrder } from "../packages/shell/gfx/corner-signs.ts";
import { free, perform, seenPoint, still } from "../packages/shell/gfx/drive.ts";
import { LATER } from "../packages/shell/src/app/early.ts";
import { MOTION_TAG } from "../packages/shell/src/page.ts";
import { holding } from "../packages/shell/gfx/holding.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { firstDifference } from "./whole-record.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import { type HandHook, KEY, storageKey } from "../packages/shell/src/game.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import { everyFrames, gameRefOf, loadGame, makeBot } from "../packages/sim/src/index.ts";
import { gameCache } from "./cache.ts";
import { graphicsOf } from "./client.ts";
import type { Behind } from "./laid.ts";
import { beginLooks, ofCore, pageNamed } from "./laid.ts";
import { drawsSlowly, no3d } from "./no-3d.ts";
import { saveAfter } from "./one-act.ts";
import { type Player, coreIn } from "./heads.ts";
import type { Door, E, Pick, S } from "./own-player.ts";
import { anyPick, doorPick, fightOf, lastPick, legalOf, shortPick } from "./own-player.ts";
import { ownGame } from "./own-walk.ts";
import { enginePlayer } from "./player.ts";
import { type Kept, keptRun, openRunStore } from "./run-store.ts";
import { MACHINE_EXIT, YARD, loopGame, needClient } from "./steps.ts";
import { PageDied, openUp } from "./page-up.ts";
import { named, undoHolds } from "./undo-holds.ts";
import { readWiki } from "./wiki-open.ts";
import { type Browser, type Client, type Page, type Win, kindOf, pastPanels, plantRefusedAction, revisionOf, sizeOf, startRun } from "./whole.ts";

const SEEDS = 20;
/** The corner of a run's page (docs/yard/HIS-WORDS.md): each control's name, and what it is called. */
const CORNER = ["deck", "map", "rules", "sound", "settings"], CALLED = ["deck", "map", "wiki", "speaker", "menu"];
/** The most actions of a run: past it the page has shown what it can. */
const CAP = 600;
/** How long the page may take over anything before it is called stuck: long, for a loaded machine draws slowly. */
const WAIT_MS = 120_000;
/** How long a page opened a second time may take to come up, and how many times as long as at its first opening on top of that. */
const AGAIN_MS = 15_000;
const AGAIN = 5;
const SIZE = "1440x900";
/** The most ways on pressed, one after another, before the page is taken to have none that leads to the action. */
const PANELS = 8;
/** The most other actions tried where the page has no control for the one chosen, before it is called a page with no way on. */
const OTHERS = 12;

/** How often a run takes an act back. */
const UNDOS = 5;
/** The presses and drags one action may take by hand on a page that says where (`HandHook`). */
const HAND_MOST = 6;
/** How many files that are not there are named. */
const NAMED = 5;

export type PageKind = "crash" | "refused" | "stuck" | "no-end";
export type PageFinding = { readonly kind: PageKind; readonly where: string; readonly what: string };
export type PageRun = { readonly game: string; readonly seed: number; readonly said: string; readonly finding: PageFinding | null; /** What the page did otherwise than it should and got past. */ readonly logged: readonly string[]; /** What this look at it could not see, and where it left a picture. */ readonly notes: readonly string[] };

/** One seed on the engine alone, to its end or CAP actions; `fights`: how many it passed. */
function alone(e: E, pick: Pick, inFight: (s: S) => boolean, seed: number): { readonly ended: boolean; readonly fights: number; readonly actions: number } {
  let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
  let fights = 0;
  for (let n = 0; n < CAP; )
    for (const key of pick(s)) {
      const was = inFight(s);
      const r = e.step(s, key);
      if (!r.ok) throw new Error(`the engine refused ${key}, which it offered: ${r.reason}`);
      s = r.state;
      n++;
      if (e.ended(r.log) !== null) return { ended: true, fights, actions: n };
      if (was && !inFight(s)) fights++;
    }
  return { ended: false, fights, actions: CAP };
}

/** What a run is played by: a game on core, by its pack; one with rules of its own, by the door to its fight where it has one, else by its own newcomer. */
export type By = { readonly pack: Game } | { readonly door: Door | null; readonly looks: Player };

/** The seed to play and the player to play it: the first whose run wins a fight and ends, else the one that passed the most fights. */
export function chooseRun(e: E, by: By, given: number | null): { readonly seed: number; readonly newPick: () => Pick; readonly said: string } {
  const greedy = (seed: number): Pick => {
    if (!("pack" in by)) return shortPick(e, by.door === null ? by.looks.make(seed) : doorPick(e, by.door, seed));
    const p = enginePlayer(e, by.pack, makeBot(by.pack, { bot: "greedy" }));
    return (s) => p.next(s);
  };
  const inFight = (s: S): boolean => !("pack" in by) ? fightOf(s) !== null : ((e.pack === undefined ? s : e.pack.state(s)) as { readonly screen?: { readonly screen?: string } }).screen?.screen === "encounter";
  const first = "pack" in by ? "the greedy player" : "a player that wins one fight and then lets the turns go by";
  const none = given === null ? `no seed of ${SEEDS}` : "it never";
  const any = ["a player that picks from what is offered", (seed: number) => anyPick(e, seed)] as const;
  for (const [name, make] of "looks" in by && by.door === null && by.looks.blind ? [any] : ([[first, greedy], any] as const)) {
    let best: { seed: number; fights: number; actions: number } | null = null;
    try {
      for (let seed = given ?? 1; seed <= (given ?? SEEDS); seed++) {
        const t = alone(e, make(seed), inFight, seed);
        if (t.ended && (t.fights > 0 || given !== null)) return { seed, newPick: () => make(seed), said: `${name}, seed ${seed}` };
        if (t.ended && (best === null || t.fights > best.fights)) best = { seed, fights: t.fights, actions: t.actions };
      }
    } catch (x) {
      if (name === first) continue; // its bridge failed it, or a rule threw: the other player says which
      throw x;
    }
    if (best !== null) {
      const { seed } = best;
      return { seed, newPick: () => make(seed), said: `${name}, seed ${seed} (${none} won a fight)` };
    }
  }
  const seed = given ?? 1;
  return { seed, newPick: () => anyPick(e, seed), said: `a player that picks from what is offered, seed ${seed} (${none} ended in ${CAP} actions)` };
}

/** Drawn over the first fight, as a game's own panel may be (the Beast's heal between acts): it says nothing of itself on the page, and goes at a press. */
function plantPanel(): void {
  const seen = new MutationObserver(() => {
    if (document.body?.getAttribute("data-page-kind") !== "fight" || document.body.hasAttribute("data-page-over")) return;
    seen.disconnect();
    const panel = document.createElement("button");
    panel.dataset["moveOn"] = "planted";
    panel.textContent = "GO ON";
    panel.style.cssText = "position: fixed; inset: 0; z-index: 2147483647";
    panel.onclick = () => panel.remove();
    document.body.append(panel);
  });
  seen.observe(document, { attributes: true, childList: true, subtree: true });
}

/** After UNDO nothing ends the turn until another act is made: neither END TURN's button nor a key (HOLD FAST, 2026-12-22). */
function plantUndoDead(): void {
  let dead = false;
  const hear = (e: Event): void => {
    const on = e.target instanceof Element ? e.target.closest("[data-control]")?.getAttribute("data-control") : null;
    if (e.type === "pointerdown" && on !== "undo" && on !== "end-turn") dead = false;
    if (dead && (e instanceof KeyboardEvent || on === "end-turn")) e.stopImmediatePropagation(), e.preventDefault();
    if (e.type === "click" && on === "undo") dead = true;
  };
  for (const kind of ["keydown", "pointerdown", "mousedown", "click"]) addEventListener(kind, hear, true);
}
/** The page is opened on another seed than the copy plays, as one built from other rules plays another run. In the page itself nothing is planted. */
const plantOtherRun = (): void => undefined;
/** Throws once a page was drawn as it was left: the run had gone on and the page of before it stood three frames more, and then went. */
function plantLeavingThrows(): void {
  let before = "", stood: string | null = null, frames = 0;
  const look = (): void => {
    requestAnimationFrame(look);
    const y = "__yard" in window ? (window as unknown as Win).__yard : null;
    if (y === null || document.body === null) return;
    const kind = document.body.getAttribute("data-page-kind"), now = JSON.stringify(y.observation());
    if (stood !== null && kind !== stood && frames >= 3) {
      const left = stood;
      stood = null;
      throw new Error(`planted: the ${left} page threw as it was left`);
    }
    if (y.idle()) before = now, stood = kind, frames = 0;
    else if (kind === stood && now !== before) frames++;
  };
  requestAnimationFrame(look);
}
const PLANTS: Readonly<Record<string, () => void>> = { leaving: plantLeavingThrows, "refused-action": plantRefusedAction, panel: plantPanel, undo: plantUndoDead, "other-run": plantOtherRun };

/**
 * Plays the run in the page. `newPick` starts the player afresh, so it plays as it played on the engine alone. `absent`
 * gathers the files the page asked for in vain: it goes on without a picture its build does not carry, and says nothing.
 */
async function play(browser: Browser, dist: string, client: Client, seed: number, newPick: () => Pick, plant: (() => void) | null, own: boolean, flat: boolean, absent: Set<string>, comes: (s: S) => void): Promise<Played> {
  const e = client.engine;
  const ctx = await browser.newContext({ viewport: sizeOf(SIZE) });
  ctx.setDefaultTimeout(WAIT_MS);
  const page = await ctx.newPage();
  const kept = await openRunStore();
  // The server takes the record: a page with a route of the test's keeps nothing in the browser's cache.
  const site = await serve(0, dist, (body) => kept.take(body));
  if (flat) await page.addInitScript(no3d);
  if (plant !== null) await page.addInitScript(plant);
  const logged: string[] = [];
  const notes: string[] = flat ? ["played with no 3D drawn: this machine has no graphics card, so the look of it was not tried"] : [];
  page.on("response", (r) => {
    const { pathname } = new URL(r.url());
    if (r.status() >= 400 && !pathname.endsWith("/runlog")) absent.add(decodeURIComponent(pathname));
  });
  let n = 0;
  let hooked = 0;
  /** The kinds of action a gesture of the game's was named for and could not be made. */
  const misnamed = new Set<string>();
  const errors = (): Promise<readonly string[]> => page.evaluate(() => ("__yard" in window ? (window as unknown as Win).__yard.errors() : []));
  const said = new Set<string>();
  let last = "the start";
  /** What the page logged since the last look, each once, with the action it came after. */
  const heard = async (): Promise<void> => {
    for (const x of await errors()) if (!said.has(x)) logged.push(`${x.split("\n")[0]} (after action ${n}, ${last})`), said.add(x);
  };
  /** What is amiss in the corner of a run's page, by the kind of page: each kind is looked at once, and M is tried once. */
  const amiss = new Map<string, string>();
  let tried = false;
  const corner = async (): Promise<void> => {
    const kind = await kindOf(page);
    if (kind === "ending" || amiss.has(kind)) return;
    // A game with a page of its own (Ponderous) has these in that page's frame, which fills the window; M is that page's too, and opens its own map.
    const own = await page.locator('iframe[data-region="play"]').count() > 0;
    const at = await page.evaluate((all) => all.map((c) => [document, document.querySelector<HTMLIFrameElement>('iframe[data-region="play"]')?.contentDocument].flatMap((d) => [...(d?.querySelectorAll(`[data-control="${c}"]`) ?? [])]).map((x) => ({ r: x.getBoundingClientRect(), pressed: x.getAttribute("aria-pressed") === "true" })).filter(({ r }) => r.width > 0 && r.top < innerHeight / 4 && r.left > innerWidth / 2).map(({ r, pressed }) => ({ name: c, x: r.left, y: r.top, right: r.right, pressed }))[0] ?? null), CORNER);
    const none = CALLED.filter((_, i) => at[i] === null), row = at.filter((c) => c !== null);
    amiss.set(kind, none.length > 0 ? `no ${none.join(", ")} on ${kind}` : inOrder(row).join() !== row.map((c) => c.name).join() ? `another order on ${kind}` : "");
    // On the map's own page its sign stands pressed, and M does nothing there.
    const sign = at[CORNER.indexOf("map")];
    if (tried || own || sign == null || sign.pressed) return;
    tried = true;
    const map = page.locator('[data-region="drawer-map"]'), press = async (): Promise<number> => (await page.keyboard.press("m"), await still(page, WAIT_MS), await map.count());
    const [opens, stays] = [await press(), await press()];
    if (opens === 0 || stays > 0) amiss.set("M", opens === 0 ? "M does not open the map" : "M opens the map and does not shut it");
    if (stays > 0) await page.keyboard.press("Escape");
  };
  /** The kinds of step the page has taken by itself. */
  const byItself = new Set<string>();
  /** Upgraded cards with no "+" right behind their name (docs/yard/HIS-WORDS.md, 12-24), by the kind of page they stood on. */
  const plain = new Map<string, string>();
  const plus = async (): Promise<void> => {
    const [name] = await page.evaluate(() => {
      // A long title is broken at a syllable, with marks of its own between the letters.
      const bare = (x: string): string => x.replace(/[^\p{L}\p{N}+]/gu, "").toLowerCase();
      return [...document.querySelectorAll('[data-card][data-upgraded="true"]')].filter((x) => x.getBoundingClientRect().width > 0)
        .map((x) => ({ name: x.getAttribute("data-card")!.replace(/\++$/, ""), says: bare(x.textContent ?? "") })).filter((c) => !c.says.includes(`${bare(c.name)}+`)).map((c) => c.name);
    });
    if (name !== undefined) plain.set(await kindOf(page), name);
  };
  /** A finding here, with a picture of the page as it stands: a page that has logged an error and then takes nothing has crashed. */
  const found = async (kind: PageKind, what: string): Promise<Played> => {
    await heard().catch(() => undefined);
    const where = `the ${await kindOf(page).catch(() => "blank")} page, after ${n} action${n === 1 ? "" : "s"}`;
    const picture = join(tmpdir(), `page-run-${client.id}-${seed}.png`);
    await page.screenshot({ path: picture, timeout: 10_000 }).then(() => notes.push(`the page as it stood then: ${picture}`), () => undefined);
    const [error] = said;
    return { n, hooked, result: null, logged, notes, finding: error !== undefined && kind !== "no-end" ? { kind: "crash", where, what: `${what}; the page said: ${error.split("\n")[0]}` } : { kind, where, what } };
  };
  /** How fast the page goes from here, and whether anything moves on it. By the setting: a `motion=off` in its address would hold for the whole run. */
  const told = (speed: "fast" | "instant", motion: "light" | "off"): Promise<void> =>
    page.evaluate(async ([speed, tag]) => {
      const y = (window as unknown as Win).__yard;
      y.setSpeed(speed);
      await y.place([tag]);
    }, [speed, `${MOTION_TAG}:${motion}`] as const);
  const words = (x: unknown): string => (x instanceof Error ? x.message.split("\n")[0]! : String(x));
  try {
    try {
      // Opened, and opened again: the run is played as most people play, with the scripts in the browser's cache. The pages of undo-holds.ts are first openings.
      // Every title answered no press after a reload in Chromium for four hours, and nothing here had opened a page twice (2026-12-24).
      const [t0, title] = [performance.now(), `${site.url}index.html?hooks=1`];
      await openUp(page, title);
      const back = await openUp(page, title, AGAIN_MS + AGAIN * (performance.now() - t0)).then(() => null, (x: unknown) => x);
      if (back instanceof PageDied) throw back;
      if (back !== null) return await found("stuck", `opened once it comes up, and opened again, as by whoever comes back, it never does: its title answers no press. The browser has the page's files at hand then and may run them in another order (${words(back)})`);
      await startRun(page, site.url, { seed: plant === plantOtherRun ? seed + 1 : seed, difficulty: "regular" });
      await told("instant", "off");
    } catch (x) {
      if (!(x instanceof PageDied)) return await found("stuck", `the page did not start a run: ${words(x)}`);
      logged.push(`page error: ${words(x)}`);
      return await found("crash", `the page throws as it loads and never comes up: ${words(x)}`);
    }
    let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
    comes(s);
    let parted = false;
    const pick = newPick();
    /**
     * Presses the page's own way on that is no action of the engine's, as a person does with a panel a game draws over
     * the page the run has come to (a heal between acts, its GO ON). False when none is drawn.
     */
    const goOn = async (): Promise<boolean> => {
      const on = page.locator("[data-move-on]:not([disabled]):not([data-action-key]):visible");
      if ((await on.count()) === 0) return false;
      const pressed = await on.last().click({ timeout: 10_000 }).then(() => true, () => false);
      await still(page, WAIT_MS);
      await pastPanels(page);
      return pressed;
    };
    /**
     * Makes `key` in the page; null when it was taken, else why not. A press that did nothing is made once more, as a
     * person does: on a crowded machine Last Train lost one in two runs of three, and none in the third (2026-12-23).
     */
    const make = async (key: ActionKey, again = false): Promise<{ readonly why: "no control" | "refused"; readonly said: string } | null> => {
      const before = await revisionOf(page);
      try {
        await perform(page, key);
      } catch (x) {
        return { why: "no control", said: words(x) };
      }
      await still(page, WAIT_MS);
      await pastPanels(page);
      if ((await revisionOf(page)) !== before) return null;
      if (again) return { why: "refused", said: "its gesture was made twice and the run did not move" };
      const second = await make(key, true);
      if (second === null) logged.push(`${key} was pressed and nothing happened; pressed again, it was taken (after action ${n})`);
      return second?.why === "no control" ? { why: "refused", said: `its gesture was made and the run did not move, and then: ${second.said}` } : second;
    };
    /**
     * `make` for a page of the game's own, which may have no control for an action (a drag on a canvas) or one that never
     * stands still: made by hand where the game says where (packages/shell/src/game.ts `HandHook`), else pressed where it
     * is seen, a drag or a press behind another as its gesture says, and taken through the page's hook when that moved nothing.
     */
    const makeOwn = async (key: ActionKey): ReturnType<typeof make> => {
      const before = await revisionOf(page);
      const settled = async (): Promise<boolean> => {
        await still(page, WAIT_MS);
        await pastPanels(page);
        return (await revisionOf(page)) !== before;
      };
      const kind = key.replace(/\d+/g, "#");
      const no = (why: string): void => {
        if (!misnamed.has(kind)) misnamed.add(kind), logged.push(`${why}; it was taken through the page's hook, so a hand was not tried`);
      };
      const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
      const next = () => page.evaluate((k) => ((window as unknown as Win).__yard.game["hand"] as HandHook | undefined)?.(k) ?? null, key);
      let to = await next();
      if (to !== null) {
        for (let i = 0; to !== null && i < HAND_MOST; i++, to = await next()) {
          if ("press" in to) await free(page, { x: to.press[0], y: to.press[1] }), await page.mouse.click(...to.press);
          else {
            await page.mouse.move(...to.drag[0]);
            await page.mouse.down();
            await page.mouse.move(...to.drag[1], { steps: 12 });
            const end = await holding(page, { x: to.drag[1][0], y: to.drag[1][1] });
            await page.mouse.move(end.x, end.y, { steps: 2 });
            await page.mouse.up();
          }
          if (await settled()) return null;
        }
        no(`${key}: a hand did what the page says and the run did not move`);
      } else if (g?.kind === "click" && (g.via ?? []).every((v) => v === g.at)) {
        // A control that stands behind itself asks once more before it does it: a press that would lose the run.
        for (let i = 0; i <= (g.via ?? []).length; i++) {
          const at = await seenPoint(page, g.at);
          if (at === null) break;
          await free(page, at);
          await page.mouse.click(at.x, at.y);
          if (await settled()) return null;
        }
      } else if (g !== null) {
        const why = await perform(page, key).then(() => null, words);
        if (why === null && (await settled())) return null;
        no(why ?? `${key}: its ${g.kind} was made and the run did not move`);
      }
      const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      if (!took.ok) return { why: "refused", said: took.reason };
      hooked++;
      return (await settled()) ? null : { why: "refused", said: "the page took it and the run did not move" };
    };
    const act = own ? makeOwn : make;
    /** Which page of the run `at` stands on: its screen, and what a reward offers there. */
    const pageOf = (at: S): string => {
      const on = coreIn(e, at)?.screen;
      return on === undefined ? String(fightOf(at) !== null) : on.screen === "reward" ? `reward ${on.queue[0]?.choice}` : on.screen;
    };
    /**
     * Whether `key` takes the run off the page it is on. Such a step alone is played, at Fast with motion on: a page is
     * drawn as it is left only while the step plays. With motion on all along, the figures' breath redraws the stage every
     * frame: 90 ms each with no graphics card, and a card played takes fifty frames. Regression (the Beast, 2026-12-23): its Rest
     * threw as it was left, for an hour, and whole runs had passed it.
     */
    const leaves = (key: ActionKey): boolean => {
      const r = parted ? null : e.step(s, key);
      return r !== null && r.ok && pageOf(r.state) !== pageOf(s);
    };
    /** `act`, past the panels the page draws over what it offers: each way on pressed, and the action tried again. */
    const past = async (key: ActionKey): ReturnType<typeof make> => {
      const plays = leaves(key);
      if (plays) await told("fast", "light");
      let no = await act(key);
      for (let i = 0; i < PANELS && no !== null && (await goOn()); i++) no = await act(key);
      if (plays) await told("instant", "off");
      return no;
    };
    /**
     * Where the page's run and the rules' own part: the first thing they say differently, or null. The page is built
     * minutes before the rules are read here, and in a folder many work in they may have changed between: a page built from
     * the older ones was called a page with no ending, because the copy had died of a blow that was lighter there (2026-12-23).
     */
    const parts = async (): Promise<string | null> => {
      const there = await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()));
      const from = (at: S) => ((here) => (there === here ? null : firstDifference(JSON.parse(there), JSON.parse(here))))(JSON.stringify(e.observe(at)));
      const d = from(s);
      if (d === null) return null;
      // Whether it has gone on by itself: by its own record it then stands where it stands. A captain whose orders the page thinks out comes as a key nobody
      // here pressed, `his:<orders>`, and what the rules answer for him may be another (PONDEROUS, 2026-12-24).
      const rec = await page.evaluate((k) => ((JSON.parse(localStorage.getItem(k) ?? "null") as { readonly rec?: unknown } | null)?.rec ?? null) as Kept | null, storageKey(client.ns, KEY.save));
      const run = rec === null ? null : keptRun(client, rec);
      const last = run?.steps.at(-1);
      if (run !== null && last !== undefined && from(run.final as S) === null) {
        s = run.final as S;
        gone = run.result === "won" || run.result === "lost" ? run.result : null;
        byItself.add(last.entry.key.split(":")[0]!);
        return null;
      }
      return `${d.path}: ${JSON.stringify(d.page)?.slice(0, 60)} in the page, ${JSON.stringify(d.engine)?.slice(0, 60)} by the rules`;
    };
    const part = (d: string, when: string): void => {
      parted = true;
      logged.push(`the page plays another run than the rules do from the same seed, so no recorded run of it can be read back: ${when}, ${d}. A page built before the rules were last changed is one way, an order the build changes another (the names of an \`import *\`)`);
    };
    const canUndo = async (): Promise<boolean> => (await (await named(page, "undo")).count()) > 0;
    let undone = 0;
    /** How the run ended, where a step the page took by itself ended it. */
    let gone: "won" | "lost" | null = null;
    /**
     * Presses UNDO after `key` and makes `key` again. `wrong`: what the page did otherwise than it should, its run gone
     * on all the same; `stops`: why the act could not be made again.
     */
    const takeBack = async (key: ActionKey, before: S): Promise<{ readonly wrong: string | null; readonly stops: string | null }> => {
      undone++;
      const was = await revisionOf(page);
      // The first press may only end what still plays (Ponderous, 2026-12-24).
      let pressed: string | null = null;
      for (let i = 0; i < 2 && (await revisionOf(page)) === was; i++) {
        pressed = await (await named(page, "undo")).first().click({ timeout: 10_000 }).then(() => null, words);
        await still(page, WAIT_MS);
        await pastPanels(page);
      }
      if ((await revisionOf(page)) === was) return { wrong: `UNDO was pressed after ${key} and took nothing back${pressed === null ? "" : ` (${pressed})`}`, stops: null };
      const there = JSON.parse(await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation())));
      const d = firstDifference(there, JSON.parse(JSON.stringify(e.observe(before))));
      const no = await act(key);
      return { wrong: d === null ? null : `UNDO after ${key} brings back another page than the one before it: ${d.path}`, stops: no === null ? null : `after UNDO the page does not take ${key} again: ${no.said}` };
    };
    const lacks = new Set<string>();
    const pickHere = lastPick(seed);
    const begun = (): Promise<boolean> => page.evaluate(() => (window as unknown as Win).__yard.observation() !== null);
    for (let i = 0; i < PANELS && !(await begun()) && (await goOn()); i++);
    if (!(await begun())) return await found("stuck", "the page did not start a run: START was pressed and none began");
    const first = await parts();
    if (first !== null) part(first, "from the start");
    while (n < CAP) {
      if (parted) {
        // The page plays another run than the copy here: from now on it is asked what it offers.
        if ((await kindOf(page)) === "ending") return { n, hooked, undone, result: "over", logged, notes, finding: null };
        const key = pickHere(e.legal((await page.evaluate(() => (window as unknown as Win).__yard.observation())) as Parameters<E["legal"]>[0]));
        if (key === null) return await found("stuck", "no action is offered and the run is not over");
        const no = await past(key);
        if (no !== null) return await found("refused", `the page offers ${key} and does not take it: ${no.said}`);
        n++;
        last = key;
        await heard();
        continue;
      }
      let turn: readonly ActionKey[];
      try {
        turn = pick(s);
      } catch {
        turn = [];
      }
      for (const chosen of turn.length > 0 ? turn : legalOf(e, s).slice(0, 1)) {
        let key = chosen;
        const open = undone < UNDOS && !(await canUndo());
        let no = await past(key);
        const chosenAt = s;
        // The page went on by itself while this one was chosen.
        if (no !== null && (await parts()) === null && s !== chosenAt) {
          n++;
          break;
        }
        if (no?.why === "refused") return await found("refused", `the page offers ${key} and does not take it: ${no.said}`);
        if (no !== null) {
          // No control for this one: a person goes on by another, if the page has one for any.
          const seen = new Set([key.split(":")[0]!]);
          const legal = legalOf(e, s).filter((k) => k !== key);
          const others = [...legal.filter((k) => !seen.has(k.split(":")[0]!) && seen.add(k.split(":")[0]!)), ...legal].slice(0, OTHERS);
          const chose = key;
          const why = no.said;
          for (const other of others) {
            key = other;
            no = await act(other);
            if (no === null) break;
          }
          if (no !== null) return await found("stuck", `no way on: the page has no control for ${chose} (${why}), nor for any of ${others.length} other actions offered`);
          // One kind of action once, however often it is chosen: its first key, and what was done for it.
          const kind = chose.replace(/\d+/g, "#");
          if (!lacks.has(kind)) lacks.add(kind), logged.push(`the rules offer ${chose} and the page has no control for it (${why}); ${key} was taken for it`);
        }
        const r = e.step(s, key);
        if (!r.ok) return await found("refused", `the engine refused ${key}, which it offered: ${r.reason}`);
        const before = s;
        s = r.state;
        comes(s);
        n++;
        last = key;
        await heard();
        await corner();
        await plus();
        const d = await parts();
        if (d !== null) {
          part(d, `after ${key}, action ${n}`);
          break;
        }
        const went = s !== r.state, ended = went ? gone : e.ended(r.log);
        if (ended !== null) {
          const k = await kindOf(page);
          if (k !== "ending") return await found("stuck", `the run ${ended} and no ending is drawn`);
          const wrong = await kept.judge(client, s);
          if (wrong !== null) logged.push(wrong);
          return { n, hooked, undone, result: ended, logged, notes, kept: wrong === null, finding: null };
        }
        if (went) break;
        if (open && (await canUndo())) {
          const { wrong, stops } = await takeBack(key, before);
          if (stops !== null) return await found("stuck", stops);
          if (wrong !== null) logged.push(wrong);
        }
        if (key !== chosen) break; // off the player's plan: it plans again from here
      }
    }
    return { n, hooked, undone, result: null, logged, notes, finding: null };
  } catch (x) {
    return await found("stuck", words(x));
  } finally {
    const wrong = [...amiss.values()].filter((x) => x !== "");
    if (wrong.length > 0) notes.push(`the corner at the top right of every page of a run, deck, map, wiki, speaker and menu from left to right, with M for the map: ${wrong.join("; ")}`);
    if (byItself.size > 0) notes.push(`the page took steps by itself, which nobody pressed here, and was followed by its run's own record: ${[...byItself].join(", ")}`);
    if (plain.size > 0) notes.push(`an upgraded card has a small + right behind its name, wherever it stands: ${[...plain].map(([kind, name]) => `none on "${name}" on ${kind}`).join("; ")}`);
    await ctx.close();
    site.close();
    kept.close();
  }
}
/** How the run went in the page: its actions, how it ended, what the page logged, and what stopped it. */
type Played = { readonly n: number; /** Of those, the ones taken through the page's hook. */ readonly hooked: number; /** How many acts were taken back and made again. */ readonly undone?: number; readonly result: string | null; readonly logged: readonly string[]; readonly notes: readonly string[]; readonly finding: PageFinding | null; /** Whether its record was taken by the site's store and played again. */ readonly kept?: boolean };

/** Where the pictures of what lies wrong go (laid.ts), and how a line names it. */
const picturesOf = (m: Manifest): { readonly pictures: string; readonly called: string } => ({ pictures: join(YARD, gameCache(m.id), "laid"), called: `yard/${gameCache(m.id)}/laid` });

const NONE = { now: 0, best: 0, wins: 0, runs: 0 };
/** Runs behind a player, the most a title says of them. */
const PAST = { streaks: { regular: NONE, hard: { now: 2, best: 3, wins: 9, runs: 12 } }, last: [true, false, true].map((won) => ({ won, difficulty: "hard", at: null, where: "in act two", by: won ? null : "A foe" })) };
/** Lays in a page what it keeps for a player who comes back: a run just begun, those behind him, or both. */
async function cameBack(client: Client, seed: number): Promise<(page: Page, has: Behind) => Promise<void>> {
  const { key, slot } = await saveAfter(client, { seed, difficulty: "regular", keys: [], acts: {}, act: 1, result: null }, 0);
  const saved = [key, slot] as const, finished = [storageKey(client.ns, KEY.past), JSON.stringify(PAST)] as const, kept = { saved: [saved], finished: [finished], both: [saved, finished] };
  return (page, has) => page.evaluate((all) => all.forEach(([k, v]) => localStorage.setItem(k, v)), kept[has]);
}

/** What an app of its own opens over the board of an act (packages/client/src/shared/hooks/test-hooks.ts `place`). */
const OVER_A_BOARD = ["map", "file", "calendar", "close"];
/** A game whose client is an app of its own: its page is not played here, and the pages of one run played by the rules alone are looked at. */
async function looksOnly(m: Manifest, dist: string, seed: number): Promise<{ readonly notes: readonly string[] } | null> {
  const states = everyFrames(await loadGame(gameRefOf(m)), { kind: "run", skill: "greedy", seed, difficulty: "regular" }, 1).map((f) => f.save);
  return withBrowser(`the pages of ${m.id}`, async (env) => {
    Object.assign(process.env, env);
    const server = await serve(0, dist);
    try {
      const browser = await launch().catch(() => null);
      if (browser === null) return null;
      try {
        // Its finished runs lie within its save, and none are laid in here.
        const back = async (page: Page, has: Behind): Promise<void> => void (has !== "finished" && await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown, o: { save: true }): Promise<void> } }).__yard.loadSave(save, { save: true }), states[0] as unknown));
        const looks = beginLooks(browser, server.url, { flat: await drawsSlowly(browser), back, ...picturesOf(m) });
        for (const s of states) {
          looks.comes({ name: ofCore(s, () => "between fights"), state: s, tags: [] });
          if (s.screen.screen === "board") for (const over of OVER_A_BOARD) looks.comes({ name: `act ${s.run.act}, the ${over}`, state: s, tags: [`screen:${over}`] });
        }
        return { notes: await looks.end() };
      } finally {
        await browser.close();
      }
    } finally {
      server.close();
    }
  });
}

async function main(argv: readonly string[]): Promise<number> {
  const m = loopGame(argv);
  const c = needClient(m, "the page run");
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const write = (r: PageRun): number => {
    const out = flag("--out");
    if (out !== undefined) {
      mkdirSync(dirname(resolve(out)), { recursive: true });
      writeFileSync(resolve(out), `${JSON.stringify(r, null, 1)}\n`);
    }
    console.log(`page-run ${m.id}: ${r.said}${r.finding === null ? "" : `\n  ${r.finding.kind}: ${r.finding.where}: ${r.finding.what}`}`);
    for (const l of r.logged) console.log(`  logged: ${l}`);
    for (const l of r.notes) console.log(`  ${l}`);
    return r.finding === null ? 0 : 1;
  };
  const given = flag("--seed") === undefined ? null : Number(flag("--seed"));
  const dist = flag("--site") ?? graphicsOf(m, c).dist;
  if (c.kind !== "shell") {
    const seen = existsSync(join(dist, "index.html")) ? await looksOnly(m, dist, given ?? 1) : null;
    return write({ game: m.id, seed: 0, said: "its client is an app of its own, not drawn by the shell: its build is read and its page is not played", finding: null, logged: [], notes: seen?.notes ?? [] });
  }
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  // Two copies of Delve! opened on a bare page until the script had come, and only a line of the build's had said so (2026-12-23).
  const bare = readFileSync(join(dist, "index.html"), "utf8").includes(LATER) ? [] : [`its title does not stand in its built page: it opens on a bare one until the script has come. pnpm client:build --game ${m.id} says why`];
  const crash = (what: string): number => write({ game: m.id, seed: given ?? 0, said: "no run was played in the page", finding: { kind: "crash", where: "the client's engine, with no page", what }, logged: [], notes: [] });
  const own = m.rules === "own";
  const plant = flag("--plant") === undefined ? null : PLANTS[flag("--plant")!];
  if (plant === undefined) throw new Error(`no plant is called ${flag("--plant")}: ${Object.keys(PLANTS).join(", ")}`);
  let client: Client;
  let run: ReturnType<typeof chooseRun>;
  try {
    client = (await loadShellClient(m)) as unknown as Client;
    run = chooseRun(client.engine, own ? (({ door, heads }) => ({ door, looks: heads.looks }))(await ownGame(m)) : { pack: await loadGame(gameRefOf(m)) }, given);
  } catch (x) {
    return crash(`threw: ${thrown(x)}`);
  }
  const asked = performance.now();
  return withBrowser(`the page run of ${m.id}`, async (env) => {
    const waited = Math.round((performance.now() - asked) / 1000);
    Object.assign(process.env, env);
    const server = await serve(0, dist);
    try {
      let browser: Browser;
      try {
        browser = await launch();
      } catch (x) {
        console.error(`page-run: no browser could be started: ${x instanceof Error ? x.message.split("\n")[0] : String(x)}`);
        return MACHINE_EXIT;
      }
      try {
        // Thirty of Harrow's pictures were missing on the site and no check had a word for it (2026-12-22).
        const absent = new Set<string>();
        const flat = await drawsSlowly(browser);
        const back = await cameBack(client, run.seed).catch(() => () => Promise.resolve());
        const looks = beginLooks(browser, server.url, { flat, back, ...picturesOf(m) });
        const [p, undo] = await Promise.all([
          play(browser, dist, client, run.seed, run.newPick, plant, own, flat, absent, (s) => looks.comes({ name: pageNamed(client.engine, s), state: s, tags: [] })),
          undoHolds(browser, server.url, client.engine, run, { flat, size: sizeOf(SIZE), waitMs: WAIT_MS, plant }),
        ]);
        if (!browser.isConnected()) {
          console.error(`page-run: the browser itself went away after ${p.n} actions of the run (${p.finding?.what ?? "no word why"}): the page was not judged`);
          return MACHINE_EXIT;
        }
        const lies = await looks.end();
        const wiki = existsSync(join(dist, "wiki/index.html")) ? await readWiki(browser, `${server.url}wiki/`) : null;
        const vain = [...absent].sort();
        const missing = vain.length === 0 ? [] : [`${vain.length} file${vain.length === 1 ? "" : "s"} the page asked for ${vain.length === 1 ? "is" : "are"} not in its build: ${vain.slice(0, NAMED).join(", ")}${vain.length > NAMED ? " and more" : ""}`];
        return write({ game: m.id, seed: run.seed, said: `a run played in a browser: ${p.result ?? (p.finding === null ? "still going" : "not finished")} in ${p.n} actions (${run.said}${p.hooked === 0 ? "" : `; ${p.hooked} of them by the page's hook, its page naming no control for them`})${p.undone ? `, ${p.undone} act${p.undone === 1 ? "" : "s"} taken back and made again` : ""}${undo.is === "holds" ? `, and ${undo.said}` : ""}${p.kept === true ? ", its record taken by the site's store and played again from it" : ""}${wiki === null ? "" : `, ${wiki.pages} pages of its wiki opened`}${waited < 3 ? "" : `, after ${waited} s of waiting for another's browser to close`}`, finding: p.finding ?? (undo.is === "stuck" ? { kind: "stuck", where: "a fight's page", what: undo.said } : null), logged: [...p.logged, ...(undo.is === "stuck" && p.finding !== null ? [undo.said] : []), ...bare, ...missing, ...(wiki?.faults ?? [])], notes: [...p.notes, ...(undo.is === "not tried" && p.finding === null ? [undo.said] : []), ...lies] });
      } finally {
        await browser.close();
      }
    } finally {
      server.close();
    }
  });
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
