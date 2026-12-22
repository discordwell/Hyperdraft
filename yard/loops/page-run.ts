// One run of a game played in a real browser, from its title to an ending, every action made by the game's own gesture
// for it (packages/shell/gfx/drive.ts), as `pnpm full` makes them (whole.ts). It asks less than that test does, and is
// what a stage's end asks of the page (harness/run/playable.ts): does it load, does it take what it offers, is there
// always a way on, does it end? A number the page shows that the engine does not hold, or an error it logs and gets
// past, is printed and holds nothing. So is a record the site's store of people's runs would refuse, or one that does not
// play again (run-store.ts).
//
// The run is a weak player's (the sim's greedy one, by the engine's own bridge; where that bridge fails it, one that
// picks from what the engine offers), on the first of SEEDS seeds whose run on the engine alone wins its first fight and
// ends: so it passes a fight, a reward, the run layer and an ending in a minute.
//
// A game with rules of its own is played by the players that need no core (own-player.ts). Its title may have its own way
// to begin (`data-control="new-regular"`), and an action whose gesture its page does not name (a drag on a canvas) is
// taken through the page's own hook: the page still has to draw what comes of it, and says at the end how many there were.
//
//   node loops/page-run.ts --game ID [--seed N] [--out FILE] [--plant refused-action|panel]
//
// The first act of a turn that can be taken back is: UNDO pressed, the page as it was before the act, the act made again.
// A page may stand still after that and after nothing else (HOLD FAST, 2026-12-22): one that draws its fight itself is asked
// for it once more after the run, by each way it has to end a turn (`answersAfterUndo`).
//
// The client must be built. It takes the machine's browser slot and a free port. Exits 0 (played), 1 (a finding), or
// MACHINE_EXIT when no browser could be started, or it went away in the middle of the run.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import type { Game } from "../packages/core/src/index.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { perform, seenPoint, still } from "../packages/shell/gfx/drive.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { firstDifference } from "../harness/checks/screen/whole.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import { MOTION_TAG } from "../packages/shell/src/page.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import { gameRefOf, loadGame, makeBot } from "../packages/sim/src/index.ts";
import { graphicsOf } from "./client.ts";
import { drawsSlowly, no3d } from "./no-3d.ts";
import type { Door, E, Pick, S } from "./own-player.ts";
import { anyPick, endOf, fightOf, lastPick, legalOf, shortPick } from "./own-player.ts";
import { ownGame } from "./own-walk.ts";
import { enginePlayer } from "./player.ts";
import { openRunStore } from "./run-store.ts";
import { MACHINE_EXIT, loopGame, needClient } from "./steps.ts";
import { readWiki } from "./wiki-open.ts";
import { type Browser, type Client, type Win, kindOf, pastPanels, plantRefusedAction, revisionOf, sizeOf, startRun } from "./whole.ts";

const SEEDS = 20;
/** The most actions of a run: past it the page has shown what it can. */
const CAP = 600;
/** How long the page may take over anything before it is called stuck: long, for a loaded machine draws slowly. */
const WAIT_MS = 120_000;
const SIZE = "1440x900";
/** The most ways on pressed, one after another, before the page is taken to have none that leads to the action. */
const PANELS = 8;
/** The most other actions tried where the page has no control for the one chosen, before it is called a page with no way on. */
const OTHERS = 12;

/** How often a run takes an act back. */
const UNDOS = 5;
/** How many files that are not there are named. */
const NAMED = 5;
const UNDO = '[data-control="undo"]:not([disabled]):visible';

/** END TURN by the page's own control, beside the keys that may end one; and how often a way is tried, half a second apart. */
const CONTROL = "control";
const END_TRIES = 12;

export type PageKind = "crash" | "refused" | "stuck" | "no-end";
export type PageFinding = { readonly kind: PageKind; readonly where: string; readonly what: string };
export type PageRun = { readonly game: string; readonly seed: number; readonly said: string; readonly finding: PageFinding | null; readonly logged: readonly string[] };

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

/** What a run is played by: a game on core, by its pack; one with rules of its own, by the door to its fight where it has one. */
export type By = { readonly pack: Game } | { readonly door: Door | null };

/** The seed to play and the player to play it: the first whose run wins a fight and ends, else the one that passed the most fights. */
export function chooseRun(e: E, by: By, given: number | null): { readonly seed: number; readonly newPick: () => Pick; readonly said: string } {
  const greedy = (seed: number): Pick => {
    if (!("pack" in by)) return by.door === null ? anyPick(e, seed) : shortPick(e, by.door, seed);
    const p = enginePlayer(e, by.pack, makeBot(by.pack, { bot: "greedy" }));
    return (s) => p.next(s);
  };
  const inFight = (s: S): boolean => !("pack" in by) ? fightOf(s) !== null : ((e.pack === undefined ? s : e.pack.state(s)) as { readonly screen?: { readonly screen?: string } }).screen?.screen === "encounter";
  const first = "pack" in by ? "the greedy player" : "a player that wins one fight and then lets the turns go by";
  for (const [name, make] of [[first, greedy], ["a player that picks from what is offered", (seed: number) => anyPick(e, seed)]] as const) {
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
      return { seed, newPick: () => make(seed), said: `${name}, seed ${seed} (no seed of ${SEEDS} won a fight)` };
    }
  }
  const seed = given ?? 1;
  return { seed, newPick: () => anyPick(e, seed), said: `a player that picks from what is offered, seed ${seed} (no seed of ${SEEDS} ended in ${CAP} actions)` };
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

/**
 * Plays the run in the page. `newPick` starts the player afresh, so it plays as it played on the engine alone. `absent`
 * gathers the files the page asked for in vain: it goes on without a picture its build does not carry, and says nothing.
 */
async function play(browser: Browser, url: string, client: Client, seed: number, newPick: () => Pick, plant: string | null, own: boolean, absent: Set<string>): Promise<Played> {
  const e = client.engine;
  const ctx = await browser.newContext({ viewport: sizeOf(SIZE) });
  ctx.setDefaultTimeout(WAIT_MS);
  const page = await ctx.newPage();
  const kept = await openRunStore();
  await page.route("**/runlog", async (route) => route.fulfill({ status: await kept.take(route.request().postData()) }));
  const flat = own && (await drawsSlowly(browser));
  if (flat) await page.addInitScript(no3d);
  if (plant === "refused-action") await page.addInitScript(plantRefusedAction);
  if (plant === "panel") await page.addInitScript(plantPanel);
  const logged: string[] = flat ? ["played with no 3D drawn: this machine has no graphics card, so the look of it was not tried"] : [];
  page.on("response", (r) => {
    const { pathname } = new URL(r.url());
    if (r.status() >= 400 && !pathname.endsWith("/runlog")) absent.add(decodeURIComponent(pathname));
  });
  let n = 0;
  let hooked = 0;
  const errors = (): Promise<readonly string[]> => page.evaluate(() => ("__yard" in window ? (window as unknown as Win).__yard.errors() : []));
  const said = new Set<string>();
  let last = "the start";
  /** What the page logged since the last look, each once, with the action it came after. */
  const heard = async (): Promise<void> => {
    for (const x of await errors()) if (!said.has(x)) logged.push(`${x.split("\n")[0]} (after action ${n}, ${last})`), said.add(x);
  };
  /** A finding here, with a picture of the page as it stands: a page that has logged an error and then takes nothing has crashed. */
  const found = async (kind: PageKind, what: string): Promise<Played> => {
    await heard().catch(() => undefined);
    const where = `the ${await kindOf(page).catch(() => "blank")} page, after ${n} action${n === 1 ? "" : "s"}`;
    const picture = join(tmpdir(), `page-run-${client.id}-${seed}.png`);
    await page.screenshot({ path: picture, timeout: 10_000 }).then(() => logged.push(`the page as it stood then: ${picture}`), () => undefined);
    const [error] = said;
    return { n, hooked, result: null, logged, finding: error !== undefined && kind !== "no-end" ? { kind: "crash", where, what: `${what}; the page said: ${error.split("\n")[0]}` } : { kind, where, what } };
  };
  const words = (x: unknown): string => (x instanceof Error ? x.message.split("\n")[0]! : String(x));
  try {
    try {
      // With motion on, the figures' breath redraws the stage every frame: 90 ms each with no graphics card, and a card
      // played takes fifty frames.
      await startRun(page, url, { seed, difficulty: "regular", resting: true });
    } catch (x) {
      return await found("stuck", `the page did not start a run: ${words(x)}`);
    }
    let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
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
    /** Makes `key` in the page; null when it was taken, else why not. */
    const make = async (key: ActionKey): Promise<{ readonly why: "no control" | "refused"; readonly said: string } | null> => {
      const before = await revisionOf(page);
      try {
        await perform(page, key);
      } catch (x) {
        return { why: "no control", said: words(x) };
      }
      await still(page, WAIT_MS);
      await pastPanels(page);
      return (await revisionOf(page)) === before ? { why: "refused", said: "its gesture was made and the run did not move" } : null;
    };
    /**
     * `make` for a page of the game's own, which may have no control for an action (a drag on a canvas) or one that never
     * stands still: pressed where it is seen, and taken through the page's hook when that moved nothing.
     */
    const makeOwn = async (key: ActionKey): ReturnType<typeof make> => {
      const before = await revisionOf(page);
      const settled = async (): Promise<boolean> => {
        await still(page, WAIT_MS);
        await pastPanels(page);
        return (await revisionOf(page)) !== before;
      };
      const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
      const at = g?.kind === "click" ? await seenPoint(page, g.at) : null;
      if (at !== null) {
        await page.mouse.click(at.x, at.y);
        if (await settled()) return null;
      }
      const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      if (!took.ok) return { why: "refused", said: took.reason };
      hooked++;
      return (await settled()) ? null : { why: "refused", said: "the page took it and the run did not move" };
    };
    const act = own ? makeOwn : make;
    /** Where the page's run and the rules' own part: the first thing they say differently, or null. A game on core is held to this by `pnpm full`. */
    const parts = async (): Promise<string | null> => {
      const there = await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()));
      const here = JSON.stringify(e.observe(s));
      const d = there === here ? null : firstDifference(JSON.parse(there), JSON.parse(here));
      return d === null ? null : `${d.path}: ${JSON.stringify(d.page)?.slice(0, 60)} in the page, ${JSON.stringify(d.engine)?.slice(0, 60)} by the rules`;
    };
    let parted = false;
    const canUndo = async (): Promise<boolean> => (await page.locator(UNDO).count()) > 0;
    let undone = 0;
    /**
     * Presses UNDO after `key` and makes `key` again. `wrong`: what the page did otherwise than it should, its run gone
     * on all the same; `stops`: why the act could not be made again.
     */
    const takeBack = async (key: ActionKey, before: S): Promise<{ readonly wrong: string | null; readonly stops: string | null }> => {
      undone++;
      const was = await revisionOf(page);
      const pressed = await page.locator(UNDO).first().click({ timeout: 10_000 }).then(() => null, words);
      await still(page, WAIT_MS);
      await pastPanels(page);
      if ((await revisionOf(page)) === was) return { wrong: `UNDO was pressed after ${key} and took nothing back${pressed === null ? "" : ` (${pressed})`}`, stops: null };
      const there = JSON.parse(await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation())));
      const d = firstDifference(there, JSON.parse(JSON.stringify(e.observe(before))));
      const no = await act(key);
      return { wrong: d === null ? null : `UNDO after ${key} brings back another page than the one before it: ${d.path}`, stops: no === null ? null : `after UNDO the page does not take ${key} again: ${no.said}` };
    };
    /** Ends the turn as a person does, by `way`: false when the run did not move. */
    const endBy = async (way: string, end: ActionKey): Promise<boolean> => {
      const before = await revisionOf(page);
      if (way === CONTROL) {
        const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), end);
        const at = g?.kind === "click" ? await seenPoint(page, g.at) : null;
        if (at === null) return false;
        await page.mouse.click(at.x, at.y);
      } else await page.keyboard.press(way);
      await still(page, WAIT_MS);
      return (await revisionOf(page)) !== before;
    };
    /** Whether `way` ends the turn, tried for some seconds: the page may still be drawing what came before. */
    const ends = async (way: string, end: ActionKey): Promise<boolean> => {
      for (let i = 0; i < (way === CONTROL ? 2 : END_TRIES); i++) {
        if (await endBy(way, end)) return true;
        await page.waitForTimeout(500);
      }
      return false;
    };
    /**
     * For a page that draws its fight itself, whose acts go in by the hook: that hook works on a board that takes no press
     * any more. So the fight `at` is opened again and its turn ended as a person ends it, an act is made and taken back, and
     * the turn must end the same way once more. Every way is asked by itself, since they do not all go through the board:
     * HOLD FAST's button and the shell's E ended a turn whose board took no drag and no Space (2026-12-22). With motion on
     * and at the ordinary pace: a board that need not play what happened never waits for it. Answers what is wrong, or why
     * it could not be asked; `stuck` where no way was left.
     */
    const answersAfterUndo = async (at: S): Promise<{ readonly said: string; readonly stuck: boolean } | null> => {
      const live: string[] = [];
      const dead: string[] = [];
      for (const way of [CONTROL, "Space", "e"]) {
        await page.evaluate(async ([x, tag]) => {
          const y = (window as unknown as Win).__yard;
          await y.loadSave(x);
          await y.place([tag]);
          y.setSpeed("normal");
        }, [at, `${MOTION_TAG}:light`] as const);
        await still(page, WAIT_MS);
        if (!(await ends(way, endOf(e, at)!))) continue;
        await pastPanels(page);
        const end = await undoneAct(at);
        if (end === null) return { said: "whether the fight goes on after UNDO was not tried: no act after an ended turn could be taken back", stuck: false };
        ((await ends(way, end)) ? live : dead).push(way === CONTROL ? "its button" : `the ${way} key`);
      }
      if (live.length + dead.length === 0) return { said: "whether the fight goes on after UNDO was not tried: neither a button of END TURN's nor Space or E ends a turn", stuck: false };
      if (dead.length === 0) return null;
      const all = live.length === 0;
      return { said: `after a turn ended, one act and UNDO, END TURN no longer answers to ${dead.join(" or ")}, which ended the turn before: ${all ? "the fight stands still" : `the board may take no press or drag either (the turn still ends by ${live.join(" and ")})`}`, stuck: all };
    };
    /** The turn of `at` has just ended in the page: makes an act that can be taken back and presses UNDO. Answers the key that ends this turn. */
    const undoneAct = async (at: S): Promise<ActionKey | null> => {
      const ended = e.step(at, endOf(e, at)!);
      let now: S | null = ended.ok ? ended.state : null;
      for (let i = 0; i < OTHERS && now !== null && fightOf(now) !== null; i++) {
        const end = endOf(e, now);
        const key = legalOf(e, now).find((k) => k !== end);
        if (end === undefined || key === undefined) return null;
        const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
        await still(page, WAIT_MS);
        if (!took.ok) return null;
        if (await canUndo()) {
          await page.locator(UNDO).first().click();
          await still(page, WAIT_MS);
          return end;
        }
        const r = e.step(now, key);
        now = r.ok ? r.state : null;
      }
      return null;
    };
    /** A fight whose turn the run ended, and which went on: where `answersAfterUndo` asks. */
    let turned: S | null = null;
    const lacks = new Set<string>();
    const pickHere = lastPick(seed);
    while (n < CAP) {
      if (parted) {
        // The page plays another run than the copy here: from now on it is asked what it offers.
        const key = pickHere(e.legal((await page.evaluate(() => (window as unknown as Win).__yard.observation())) as Parameters<E["legal"]>[0]));
        if (key === null) return await found("stuck", "no action is offered and the run is not over");
        const no = await act(key);
        if (no !== null) return await found("refused", `the page offers ${key} and does not take it: ${no.said}`);
        n++;
        last = key;
        await heard();
        if ((await kindOf(page)) === "ending") return { n, hooked, result: "over", logged, finding: null };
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
        let no = await act(key);
        for (let i = 0; i < PANELS && no !== null && (await goOn()); i++) no = await act(key);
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
        if (own && turned === null && fightOf(before) !== null && fightOf(s) !== null && key === endOf(e, before)) turned = before;
        n++;
        last = key;
        await heard();
        const ended = e.ended(r.log);
        if (ended !== null) {
          const k = await kindOf(page);
          if (k !== "ending") return await found("stuck", `the run ${ended} and no ending is drawn`);
          const wrong = await kept.judge(client, s);
          if (wrong !== null) logged.push(wrong);
          const played = { n, hooked, undone, result: ended, logged, kept: wrong === null };
          const undo = turned === null ? null : await answersAfterUndo(turned);
          if (undo !== null && !undo.stuck) logged.push(undo.said);
          return { ...played, finding: undo?.stuck === true ? { kind: "stuck", where: "a fight's page", what: undo.said } : null };
        }
        if (open && (await canUndo())) {
          const { wrong, stops } = await takeBack(key, before);
          if (stops !== null) return await found("stuck", stops);
          if (wrong !== null) logged.push(wrong);
        }
        const d = own ? await parts() : null;
        if (d !== null) {
          parted = true;
          logged.push(`the page plays another run than the rules do from the same seed, so no recorded run of it can be read back: after ${key}, action ${n}, ${d}. An order the build changes is one way (the names of an \`import *\`)`);
          break;
        }
        if (key !== chosen) break; // off the player's plan: it plans again from here
      }
    }
    return { n, hooked, result: null, logged, finding: null };
  } catch (x) {
    return await found("stuck", words(x));
  } finally {
    await ctx.close();
    kept.close();
  }
}
/** How the run went in the page: its actions, how it ended, what the page logged, and what stopped it. */
type Played = { readonly n: number; /** Of those, the ones taken through the page's hook. */ readonly hooked: number; /** How many acts were taken back and made again. */ readonly undone?: number; readonly result: string | null; readonly logged: readonly string[]; readonly finding: PageFinding | null; /** Whether its record was taken by the site's store and played again. */ readonly kept?: boolean };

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
    return r.finding === null ? 0 : 1;
  };
  const given = flag("--seed") === undefined ? null : Number(flag("--seed"));
  if (c.kind !== "shell") return write({ game: m.id, seed: 0, said: "its client is an app of its own, not drawn by the shell: its build is read and its page is not played", finding: null, logged: [] });
  const dist = flag("--site") ?? graphicsOf(m, c).dist;
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const crash = (what: string): number => write({ game: m.id, seed: given ?? 0, said: "no run was played in the page", finding: { kind: "crash", where: "the client's engine, with no page", what }, logged: [] });
  const own = m.rules === "own";
  let client: Client;
  let run: ReturnType<typeof chooseRun>;
  try {
    client = (await loadShellClient(m)) as unknown as Client;
    run = chooseRun(client.engine, own ? { door: (await ownGame(m)).door } : { pack: await loadGame(gameRefOf(m)) }, given);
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
        const p = await play(browser, server.url, client, run.seed, run.newPick, flag("--plant") ?? null, own, absent);
        if (!browser.isConnected()) {
          console.error(`page-run: the browser itself went away after ${p.n} actions of the run (${p.finding?.what ?? "no word why"}): the page was not judged`);
          return MACHINE_EXIT;
        }
        const wiki = existsSync(join(dist, "wiki/index.html")) ? await readWiki(browser, `${server.url}wiki/`) : null;
        const vain = [...absent].sort();
        const missing = vain.length === 0 ? [] : [`${vain.length} file${vain.length === 1 ? "" : "s"} the page asked for ${vain.length === 1 ? "is" : "are"} not in its build: ${vain.slice(0, NAMED).join(", ")}${vain.length > NAMED ? " and more" : ""}`];
        return write({ game: m.id, seed: run.seed, said: `a run played in a browser: ${p.result ?? (p.finding === null ? "still going" : "not finished")} in ${p.n} actions (${run.said}${p.hooked === 0 ? "" : `; ${p.hooked} of them by the page's hook, its page naming no control for them`})${p.undone ? `, ${p.undone} act${p.undone === 1 ? "" : "s"} taken back and made again` : ""}${p.kept === true ? ", its record taken by the site's store and played again from it" : ""}${wiki === null ? "" : `, ${wiki.pages} pages of its wiki opened`}${waited < 3 ? "" : `, after ${waited} s of waiting for another's browser to close`}`, finding: p.finding, logged: [...p.logged, ...missing, ...(wiki?.faults ?? [])] });
      } finally {
        await browser.close();
      }
    } finally {
      server.close();
    }
  });
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
