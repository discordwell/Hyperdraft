// One run of a game played in a real browser, from its title to an ending, every action made by the game's own gesture
// for it (packages/shell/gfx/drive.ts), as `pnpm full` makes them (whole.ts). It asks less than that test does, and is
// what a stage's end asks of the page (harness/run/playable.ts): does it load, does it take what it offers, is there
// always a way on, does it end? A number the page shows that the engine does not hold, or an error it logs and gets
// past, is printed and holds nothing.
//
// The run is a weak player's (the sim's greedy one, by the engine's own bridge; where that bridge fails it, one that
// picks from what the engine offers), on the first of SEEDS seeds whose run on the engine alone wins its first fight and
// ends: so it passes a fight, a reward, the run layer and an ending in a minute.
//
//   node loops/page-run.ts --game ID [--seed N] [--out FILE] [--plant refused-action|panel]
//
// The client must be built. It takes the machine's browser slot and a free port. Exits 0 (played), 1 (a finding), or
// MACHINE_EXIT when no browser could be started.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { Game } from "../packages/core/src/index.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { perform, still } from "../packages/shell/gfx/drive.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { ActionKey, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import { thrown } from "../packages/sim/bin/walk-run.ts";
import { gameRefOf, loadGame, makeBot, rand } from "../packages/sim/src/index.ts";
import { graphicsOf } from "./client.ts";
import { enginePlayer } from "./player.ts";
import { MACHINE_EXIT, loopGame, needClient } from "./steps.ts";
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

export type PageKind = "crash" | "refused" | "stuck" | "no-end";
export type PageFinding = { readonly kind: PageKind; readonly where: string; readonly what: string };
export type PageRun = { readonly game: string; readonly seed: number; readonly said: string; readonly finding: PageFinding | null; readonly logged: readonly string[] };

type E = Engine<GameShape>;
type S = StateOf<GameShape>;
/** What picks the next keys of a run from a state. */
type Pick = (s: S) => readonly ActionKey[];

const legalOf = (e: E, s: S): readonly ActionKey[] => e.legal(e.observe(s)).map((l) => l.key);

/** A player that needs no bridge: any kind of action on offer, then any of that kind, the kinds read off the keys' first words. */
function anyPick(e: E, seed: number): Pick {
  const r = rand(seed);
  return (s) => {
    const legal = legalOf(e, s);
    const kinds = [...new Set(legal.map((k) => k.split(":")[0]!))];
    if (kinds.length === 0) return [];
    const of = legal.filter((k) => k.split(":")[0] === kinds[r.below(kinds.length)]);
    return [of[r.below(of.length)] ?? legal[0]!];
  };
}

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

/** The seed to play and the player to play it: the first whose run wins a fight and ends, else the one that passed the most fights. */
export function chooseRun(e: E, pack: Game, given: number | null): { readonly seed: number; readonly newPick: () => Pick; readonly said: string } {
  const greedy = (): Pick => {
    const p = enginePlayer(e, pack, makeBot(pack, { bot: "greedy" }));
    return (s) => p.next(s);
  };
  const inFight = (s: S): boolean => ((e.pack === undefined ? s : e.pack.state(s)) as { readonly screen?: { readonly screen?: string } }).screen?.screen === "encounter";
  for (const [name, make] of [["the greedy player", (_seed: number) => greedy()], ["a player that picks from what is offered", (seed: number) => anyPick(e, seed)]] as const) {
    let best: { seed: number; fights: number; actions: number } | null = null;
    try {
      for (let seed = given ?? 1; seed <= (given ?? SEEDS); seed++) {
        const t = alone(e, make(seed), inFight, seed);
        if (t.ended && (t.fights > 0 || given !== null)) return { seed, newPick: () => make(seed), said: `${name}, seed ${seed}` };
        if (t.ended && (best === null || t.fights > best.fights)) best = { seed, fights: t.fights, actions: t.actions };
      }
    } catch (x) {
      if (name === "the greedy player") continue; // its bridge failed it, or a rule threw: the other player says which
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

/** Plays the run in the page. `newPick` starts the player afresh, so it plays as it played on the engine alone. */
async function play(browser: Browser, url: string, client: Client, seed: number, newPick: () => Pick, plant: string | null): Promise<Played> {
  const e = client.engine;
  const ctx = await browser.newContext({ viewport: sizeOf(SIZE) });
  ctx.setDefaultTimeout(WAIT_MS);
  const page = await ctx.newPage();
  await page.route("**/runlog", (route) => route.fulfill({ status: 204 }));
  if (plant === "refused-action") await page.addInitScript(plantRefusedAction);
  if (plant === "panel") await page.addInitScript(plantPanel);
  const logged: string[] = [];
  let n = 0;
  const errors = (): Promise<readonly string[]> => page.evaluate(() => ("__yard" in window ? (window as unknown as Win).__yard.errors() : []));
  const heard = async (): Promise<void> => {
    for (const x of await errors()) if (!logged.includes(x)) logged.push(x);
  };
  /** A finding here: a page that has logged an error and then takes nothing has crashed. */
  const found = async (kind: PageKind, what: string): Promise<Played> => {
    await heard().catch(() => undefined);
    const where = `the ${await kindOf(page).catch(() => "blank")} page, after ${n} action${n === 1 ? "" : "s"}`;
    return { n, result: null, logged, finding: logged.length > 0 && kind !== "no-end" ? { kind: "crash", where, what: `${what}; the page said: ${logged[0]!.split("\n")[0]}` } : { kind, where, what } };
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
    while (n < CAP) {
      let turn: readonly ActionKey[];
      try {
        turn = pick(s);
      } catch {
        turn = [];
      }
      for (const chosen of turn.length > 0 ? turn : legalOf(e, s).slice(0, 1)) {
        let key = chosen;
        let no = await make(key);
        for (let i = 0; i < PANELS && no !== null && (await goOn()); i++) no = await make(key);
        if (no?.why === "refused") return await found("refused", `the page offers ${key} and does not take it: ${no.said}`);
        if (no !== null) {
          // No control for this one: a person goes on by another, if the page has one for any.
          const seen = new Set([key.split(":")[0]!]);
          const legal = legalOf(e, s).filter((k) => k !== key);
          const others = [...legal.filter((k) => !seen.has(k.split(":")[0]!) && seen.add(k.split(":")[0]!)), ...legal].slice(0, OTHERS);
          const missing = `${key} has no control (${no.said})`;
          for (const other of others) {
            key = other;
            no = await make(other);
            if (no === null) break;
          }
          if (no !== null) return await found("stuck", `no way on: ${missing}, nor has any of ${others.length} other actions offered`);
          logged.push(`the page has no control for ${missing}`);
        }
        const r = e.step(s, key);
        if (!r.ok) return await found("refused", `the engine refused ${key}, which it offered: ${r.reason}`);
        s = r.state;
        n++;
        await heard();
        const ended = e.ended(r.log);
        if (ended !== null) {
          const k = await kindOf(page);
          return k === "ending" ? { n, result: ended, logged, finding: null } : await found("stuck", `the run ${ended} and no ending is drawn`);
        }
        if (key !== chosen) break; // off the player's plan: it plans again from here
      }
    }
    return { n, result: null, logged, finding: null };
  } catch (x) {
    return await found("stuck", words(x));
  } finally {
    await ctx.close();
  }
}
/** How the run went in the page: its actions, how it ended, what the page logged, and what stopped it. */
type Played = { readonly n: number; readonly result: string | null; readonly logged: readonly string[]; readonly finding: PageFinding | null };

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
  const dist = graphicsOf(m, c).dist;
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const crash = (what: string): number => write({ game: m.id, seed: given ?? 0, said: "no run was played in the page", finding: { kind: "crash", where: "the client's engine, with no page", what }, logged: [] });
  let client: Client;
  let run: ReturnType<typeof chooseRun>;
  try {
    client = (await loadShellClient(m)) as unknown as Client;
    run = chooseRun(client.engine, await loadGame(gameRefOf(m)), given);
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
        const p = await play(browser, server.url, client, run.seed, run.newPick, flag("--plant") ?? null);
        return write({ game: m.id, seed: run.seed, said: `a run played in a browser: ${p.result ?? (p.finding === null ? "still going" : "not finished")} in ${p.n} actions (${run.said})${waited < 3 ? "" : `, after ${waited} s of waiting for another's browser to close`}`, finding: p.finding, logged: p.logged });
      } finally {
        await browser.close();
      }
    } finally {
      server.close();
    }
  });
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
