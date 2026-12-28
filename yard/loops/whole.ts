// `pnpm full --game <id>` on a game the shell draws (loops/full.ts runs this after the game's build): the whole game in
// a real browser ("We'll do the full integration test once at the very end"). Never in `pnpm gfx` or `pnpm gfx:input`, whose play spec stays the short one.
//
// Each run is played from the title (NEW RUN, a difficulty, START) to an ending, every action made by the game's own
// gesture for it (its gesture table, `ShellHooks.gesture`, packages/shell/gfx/drive.ts), on each difficulty at two
// window sizes (whole-record.ts WHOLE_SIZES). The actions are chosen by the sim's expert (T2's turn
// search with the fitted run policy: `--skill expert`), which plays to win and so reaches the last act. It is told the
// page's state through a headless copy of the game's engine, loaded in Node from the game's own client module, which
// takes every action the page takes: the player reads the pack's state inside the copy as the sim's players read a
// state, by its observation and a public model (loops/player.ts), and an engine whose keys are not the
// pack's makes the player's turn by its bridge (engine.ts `PackBridge`). The seed of each difficulty is the first whose
// run, played by the copy alone, wins; else the one that gets furthest. Each run must finish every act.
//
// In step: after every action the page's observation equals the copy's, the page offers the copy's legal actions,
// every number the page shows by `data-value-of` (read by the shell's facts walker) is the engine's, the page said no
// error, and a gesture the page did not take is told apart from one it took (its run's revision). The first difference
// stops the run and is reported with the action and both values. The page records the run with the shell's own recorder
// (`&record=1`) and sends it to its run log, which this test takes; the record is then replayed through the engine
// (packages/shell/node/replay.ts) and must reach the copy's final state hash.
//
// Then three faults are planted, one run each, and each must be caught: a view that shows a number the engine does not
// hold (a marked number's text raised by one), an action the page refuses that the engine allows (a fight's control
// that moves the game on swallows its presses), and a recorder that drops an action (one action left out of the lines
// the page sends, the later ones numbered on, as a recorder that skipped it would number them).
//
//   node loops/whole.ts --game ID [--seed N] [--no-plants] [--plants-only] [--dist DIR] [--only regular:1440x900] [--flat] [--acts N]
//
// --only plays one of the four runs with no plants and writes no record, so the four can go side by side in processes of
// their own (YARD_GFX_PORT gives each a port). --flat plays without the 3D stage (?nowebgl), for a machine with no
// graphics card, where drawing it takes seconds a frame: the rules and every control are played, the 3D is not. --acts,
// with --only, ends the run on entering the act after act N: the quick check before a landing.
//
// One act alone, before a landing that touches it:
//
//   node loops/whole.ts --game ID --from-act N --only hard:1024x768 [--seed N] [--to-end] [--flat]
//        [--touch] [--rather KEY]... [--from-action K] [--minutes M] [--walk] [--fidget [SEED]]
//
// --from-act N: the headless copy plays alone, the same player on the same seed, until it is through act N (kept: the next
// time it is there at once); the page is given the shell's own save of that run as it stood on entering the act, goes on
// with it by CONTINUE, and from there everything is in step as above, to the end of act N or, with --to-end, of the run.
// Without --seed, the first seed whose copy gets through the act. --only takes any window size here. A line for every action
// goes into a file as it is made. A fault is written down and the page takes the run up again after it (six at the most), so
// that one act says every fault it has. After --minutes (14) the run stops itself and says how to go on from there
// (--from-action, the number of the action in the run, which may be any: an act can so be played in pieces side by side).
// --touch: on a phone's page, by a finger alone. --rather: an action whose key begins so is taken whenever it is offered (an
// ending the player would not choose). --start FILE: from a state laid by hand, `{ state, keys? }`, in place of a seed's run:
// its keys are taken and no more, or without any the player plays. --walk: plays the copy alone, says where its acts begin, and opens no page.
// There is no record of such a run, and so no replay.
//
// --fidget [SEED]: played by somebody who does other things between the moves (fidget.ts): opens the map and shuts it, takes
// moves back, loads the page again, turns the phone, presses a button twice. After each the page must stand as it did and the
// next move must go. After a press that ends a turn or leads to another page the mouse stays where it pressed, and the page must
// say what it says with the mouse off it. A fault says what was done before it, and its pictures (before and after) and the save it began from lie in
// `faults` beside the act's file. The same seed does the same again, from any action (--from-action). Off unless named.
// --fidget-every N: before about every Nth move (3). --fidget-only NAME: this one alone, or several. --picture-every N: a
// picture of the page after every Nth action, into `pics` there, to be looked at. Without --flat, a browser that draws 3D by
// the processor makes the stage and draws it for these pictures alone.
//
// The client must be built (loops/full.ts builds it first). It serves the build on YARD_GFX_PORT (4831), one browser.
// Output, not in git: loops/.cache/<id>/full/record.json.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { DiffKind, Divergence, PlantId, Replay, WholePlant, WholeRecord, WholeRun } from "./whole-record.ts";
import { PLANTS, WHOLE_DIFFICULTIES, WHOLE_SIZES, WHOLE_VERSION, divergenceText, firstDifference, heldText, missingRuns, plantCaught, runFaults, wholeSubpath } from "./whole-record.ts";
import type { Game } from "../packages/core/src/index.ts";
import { ManifestError } from "../packages/core/node/manifest.ts";
import { linesToAppend, readRunLog } from "../packages/protocol/src/index.ts";
import type { RunLogLine } from "../packages/protocol/src/index.ts";
import { stateHash } from "../packages/protocol/src/runlog/hash.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import type { By } from "../packages/shell/gfx/drive.ts";
import { DESK, begin, perform, still, tapOn, wayTo } from "../packages/shell/gfx/drive.ts";
import { collectFacts } from "../packages/shell/gfx/facts.ts";
import type { PageRead } from "../packages/shell/gfx/facts.ts";
import { finger, tap } from "../packages/shell/gfx/input/finger.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { replayShellRun } from "../packages/shell/node/replay.ts";
import type { Namespace } from "../packages/shell/src/game.ts";
import type { ShellHooks } from "../packages/shell/src/page.ts";
import type { ActionKey, Difficulty, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../packages/sim/src/index.ts";
import { graphicsOf } from "./client.ts";
import { buildId } from "./facts.ts";
import type { Hands, Told } from "./fidget.ts";
import { FIDGET_NAMES, Fidgets, chanceOf, keepsPress, lastOf, leftThere, pressAgain, pressAhead, putDown, takenUp } from "./fidget.ts";
import type { KeptSession, Walk } from "./one-act.ts";
import { keptWalk, lineLog, saveAfter, sessionAfter, stateAfter, through, walk } from "./one-act.ts";
import { drawsSlowly, drawsWhenAsked, pictureOf } from "./no-3d.ts";
import { openUp } from "./page-up.ts";
import type { EnginePlayer } from "./player.ts";
import { enginePlayer, playOut } from "./player.ts";
import { loopGame, needClient } from "./steps.ts";

export type Win = { __yard: ShellHooks };
export type Browser = Awaited<ReturnType<typeof launch>>;
export type Page = Awaited<ReturnType<Browser["newPage"]>>;

const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);
/** The most actions a run is played for; a run longer than this reached no ending. */
const CAP = 3000;
const FLAT = process.argv.includes("--flat");
const UNTIL = process.argv.includes("--acts") && process.argv.includes("--only") ? Number(process.argv[process.argv.indexOf("--acts") + 1]) : Infinity;
/** Seeds tried for each difficulty's run. */
const SEEDS = 40;
/** How many faults one act played alone goes on past; with somebody who fidgets, who may meet one at each of a hundred things done. */
const FAULTS = process.argv.includes("--fidget") ? 14 : 6;
/** How long a press waits for its control where somebody fidgets, ms: one that something lies over is a fault, and is not waited out. */
const FIDGET_WAIT_MS = 20_000;
/** How long the page is given to send its record's last line after the ending. */
const RECORD_WAIT_MS = 15_000;
/** The player's name in the record. */
const PLAYER = "the sim's expert (--skill expert: T2's turn search and the fitted run policy), told the page's state through the headless copy held equal to it";

/** What the test reads of the game's client module in Node: its engine, and the numbers its facts say a screen shows. */
export type Client = { readonly id: string; readonly ns: Namespace; readonly engine: Engine<GameShape>; readonly facts: { truth(obs: unknown): Readonly<Record<string, number>> } };

const json = (v: unknown): unknown => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
export const sizeOf = (s: string): { readonly width: number; readonly height: number } => {
  const [w, h] = s.split("x").map(Number);
  return { width: w!, height: h! };
};

// ---------------------------------------------------------------------------
// The planted faults, put into the page before its own scripts (page.addInitScript). Self-contained.

/** A view that shows a number the engine does not hold: every element marked with the first field seen shows one more. */
function plantViewNumber(): void {
  const done = new WeakMap<Text, string>();
  let field: string | null = null;
  const raise = (): void => {
    for (const el of document.querySelectorAll("[data-value-of]")) {
      field ??= el.getAttribute("data-value-of");
      if (el.getAttribute("data-value-of") !== field) continue;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode() as Text | null; t !== null; t = walker.nextNode() as Text | null) {
        const v = t.nodeValue ?? "";
        if (done.get(t) === v) break;
        const m = /\d+/.exec(v);
        if (m === null) continue;
        const raised = `${v.slice(0, m.index)}${Number(m[0]) + 1}${v.slice(m.index + m[0].length)}`;
        t.nodeValue = raised;
        done.set(t, raised);
        break;
      }
    }
  };
  new MutationObserver(raise).observe(document, { subtree: true, childList: true, characterData: true });
}

/** An action the page refuses that the engine allows: on a fight, the control that moves the game on takes no press. */
export function plantRefusedAction(): void {
  const swallow = (e: Event): void => {
    const t = e.target instanceof Element ? e.target : null;
    if (document.body.getAttribute("data-page-kind") !== "fight" || t?.closest("[data-move-on]") == null) return;
    e.stopImmediatePropagation();
    e.preventDefault();
  };
  for (const kind of ["pointerdown", "pointerup", "mousedown", "mouseup", "click"]) addEventListener(kind, swallow, true);
}

/** Which action the dropped-action plant leaves out of the record. */
const DROPPED = 3;

/** The lines a recorder that skipped action DROPPED would send: it left out, the later ones numbered one less. */
function dropAction(lines: readonly RunLogLine[]): RunLogLine[] {
  return lines.flatMap((l): RunLogLine[] => {
    if (l.t === "act") return l.n === DROPPED ? [] : [l.n > DROPPED ? { ...l, n: l.n - 1 } : l];
    if (l.t === "end") return [{ ...l, n: l.n - 1 }];
    return [l];
  });
}

const PLANT_WHAT: Readonly<Record<PlantId, string>> = {
  "view-number": "a view shows one more than the engine's value for the first number it marks",
  "refused-action": "a fight's control that moves the game on takes no press, though the engine takes its action",
  "dropped-action": `the recorder leaves out action ${DROPPED} and numbers the later ones on`,
};

// ---------------------------------------------------------------------------
// One run, in step.

export const kindOf = (page: Page): Promise<string> => page.evaluate(() => document.body.getAttribute("data-page-kind") ?? "title");
export const revisionOf = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());

const overNow = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-over"));
/**
 * A panel drawn over the page, pressed anywhere to go on (not a drawer): pressed until none is left, or one asks for an act
 * of the run. Last Train's last picture before its first stop offers three cards, and LEAVE THEM is an act.
 */
export async function pastPanels(page: Page, by: By = DESK, /** Told of each before it is pressed away. */ under: (over: string) => Promise<void> = async () => undefined): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const over = await overNow(page);
    if (over === null || over.startsWith("drawer:")) return;
    await under(over);
    if ((await overNow(page)) !== over) continue;
    // The panel is drawn after the page it stands over: its own control is the last that moves on, not the page's.
    const own = page.locator("[data-move-on]:not([disabled]):not([data-action-key])");
    if ((await own.count()) > 0) await (by.kind === "touch" ? tapOn(page, by.finger, "[data-move-on]:not([disabled]):not([data-action-key])", -1) : own.last().click());
    else if ((await page.locator("[data-move-on][data-action-key]:not([disabled])").count()) > 0) return;
    else await (by.kind === "touch" ? tap(by.finger, { x: 5, y: 5 }) : page.mouse.click(5, 5));
    await still(page);
  }
}

/**
 * Opens the page and starts a run on `seed` by the shell's own controls: NEW RUN, the difficulty, START. `resting`: the
 * page as a player with motion off has it (stage/level.ts), whose stage is drawn only when it changes. `saw` hears of
 * each page met.
 */
export async function startRun(page: Page, url: string, o: { readonly seed: number; readonly difficulty: Difficulty; readonly resting?: true }, saw: () => Promise<void> = async () => undefined, by: By = DESK): Promise<void> {
  await openUp(page, `${url}index.html?hooks=1&record=1&seed=${o.seed}${FLAT ? "&nowebgl=1" : ""}${o.resting === true ? "&motion=off" : ""}`);
  await saw();
  // Each once the page is still: a button that stands where the one before it stood takes no press for a moment, as it would be a double click's second.
  await begin(page, { difficulty: o.difficulty, press: (at) => pressed(page, at, by), saw });
  await comesUp(page);
  await underWay(page, by, saw);
}

/**
 * Waits for the run, or for a page before it that is pressed on: a title may take its time to leave, and nothing on it is pressed
 * meanwhile (HOLD FAST's ship sets out first, 2026-12-27: its run was looked for too early, and the game called one that starts none).
 */
const comesUp = (page: Page): Promise<unknown> => page.waitForFunction(() => (window as unknown as Win).__yard.observation() !== null || document.querySelector("[data-move-on]") !== null, null, { timeout: 20_000 }).catch(() => undefined);

/** A control pressed once the page is still. */
async function pressed(page: Page, at: string, by: By): Promise<void> {
  await still(page);
  await (by.kind === "touch" ? tapOn(page, by.finger, at) : page.locator(at).first().click());
}

/** The page loaded again, or gone back to its title: its hooks answer. */
const openedAgain = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 40_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
};

/** A run that has come up: nothing on it is waited for, and what lies over it is pressed away. */
async function underWay(page: Page, by: By, saw: () => Promise<void>): Promise<void> {
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
  await still(page);
  await pastPanels(page, by);
  await saw();
}

/** Opens the page with a run saved in it, as one who comes back to it has it, and goes on with it by CONTINUE. */
export async function goOnWith(page: Page, url: string, save: { readonly key: string; readonly slot: string }, saw: () => Promise<void>, by: By): Promise<void> {
  await page.addInitScript(({ key, slot }) => localStorage.getItem(key) ?? localStorage.setItem(key, slot), save);
  await openUp(page, `${url}index.html?hooks=1${FLAT ? "&nowebgl=1" : ""}`);
  await saw();
  await onByContinue(page, by);
  await saw();
}

/** From the title, on with the run saved there. */
async function onByContinue(page: Page, by: By): Promise<void> {
  const on = page.locator(wayTo("continue")).first();
  await on.waitFor({ timeout: 40_000 }).catch(() => Promise.reject(new Error("the title offers no CONTINUE for the save of the copy's run: a page built from other rules than these refuses it (build it again)")));
  await pressed(page, wayTo("continue"), by);
  await page.waitForFunction(() => (document.body.getAttribute("data-page-kind") ?? "title") !== "title", null, { timeout: 60_000 }).catch(() => Promise.reject(new Error("CONTINUE was pressed and the page stays on its title")));
  await underWay(page, by, async () => undefined);
}

/** How the page says that its 3D threw and a painting took its place (packages/shell/src/cinema/available.ts `stageThrew`). */
const STAGE_THREW = /^Using illustrated stage/;

/** The first difference between the page now and the copy's state `s`, or null. */
async function compare(page: Page, client: Client, s: unknown, at: number, after: string): Promise<Divergence | null> {
  const e = client.engine;
  const obs = e.observe(s);
  const seen = await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return { obs: y.observation(), legal: y.legal().map((l) => l.key), errors: y.errors() };
  });
  const diff = (kind: DiffKind, path: string, p: unknown, en: unknown): Divergence => ({ at, after, kind, path, page: p, engine: en });
  // A stage that threw is none of the page's faults where the browser has no 3D to draw it in.
  const flat = seen.errors.some((x) => STAGE_THREW.test(x)) && !(await page.evaluate(() => document.createElement("canvas").getContext("webgl2") !== null));
  const errors = flat ? seen.errors.filter((x) => !STAGE_THREW.test(x)) : seen.errors;
  if (errors.length > 0) return diff("errors", "errors", errors, []);
  const o = firstDifference(json(seen.obs), json(obs));
  if (o !== null) return diff("observation", o.path, o.page, o.engine);
  const legal = e.legal(obs).map((l) => l.key as string);
  const l = firstDifference(seen.legal, legal);
  if (l !== null) return diff("legal", `legal${l.path === "(the whole value)" ? "" : l.path}`, l.page, l.engine);
  const truth = client.facts.truth(obs);
  const read = (await page.evaluate(collectFacts, { png: null })) as PageRead;
  for (const n of read.numbers) {
    if (n.field === null) continue;
    const v = truth[n.field];
    if (typeof v === "number" && n.shown !== v) return diff("number", n.field, n.shown, v);
  }
  return null;
}

/** A piece of a run whose keys are known: from its `from`th to its `to`th, begun from the save it had there. */
type Piece = { readonly walk: Walk; readonly from: number; readonly to: number; readonly save: { readonly key: string; readonly slot: string } | null; readonly log: (line: string) => void; /** When it stops itself, by `performance.now()`. */ readonly until: number; /** Somebody who does other things between the moves, the game's session beside the page's, and where what is found is told. */ readonly fidget?: { readonly does: Fidgets; readonly twin: KeptSession; readonly found: (n: number, told: Told, page: Page) => Promise<void> }; /** A picture after every so many actions. */ readonly pictures?: { readonly every: number; readonly dir: string }; /** The 3D is made, and drawn for the pictures alone (no-3d.ts). */ readonly whenAsked?: true };
type RunOpts = { readonly game: string; readonly difficulty: Difficulty; readonly size: string; readonly seed: number; readonly plant: PlantId | null; readonly touch?: boolean; readonly piece?: Piece };

async function playRun(browser: Browser, url: string, client: Client, pack: Game, newPlayer: () => EnginePlayer<GameShape>, o: RunOpts): Promise<WholeRun> {
  const t0 = performance.now();
  const e = client.engine;
  const ctx = await browser.newContext({ viewport: sizeOf(o.size), ...(o.touch === true ? { isMobile: true, hasTouch: true } : {}) });
  const page = await ctx.newPage();
  const by: By = { ...(o.touch === true ? { kind: "touch", finger: await finger(page, "chromium") } : DESK), held: true };
  const { piece } = o, fidget = piece?.fidget;
  if (fidget !== undefined) await page.addInitScript(keepsPress), page.setDefaultTimeout(FIDGET_WAIT_MS);
  if (piece?.whenAsked === true) await page.addInitScript(drawsWhenAsked);
  const sent: RunLogLine[] = [];
  await page.route("**/runlog", async (route) => {
    const chunk = route.request().postDataJSON() as { readonly lines: readonly RunLogLine[] };
    sent.push(...linesToAppend(sent, o.plant === "dropped-action" ? dropAction(chunk.lines) : chunk.lines));
    await route.fulfill({ status: 204 });
  });
  if (o.plant === "view-number") await page.addInitScript(plantViewNumber);
  if (o.plant === "refused-action") await page.addInitScript(plantRefusedAction);
  const player = newPlayer();
  const pages: string[] = [];
  const sawPage = async (): Promise<void> => {
    const k = await kindOf(page);
    if (!pages.includes(k)) pages.push(k);
  };
  let s: StateOf<GameShape> = piece === undefined ? e.newRun({ seed: o.seed, difficulty: o.difficulty, variant: null }, e.profiles.fresh) : stateAfter(e, piece.walk, piece.from);
  let act = player.packState(s).run.act as number;
  let n = piece?.from ?? 0;
  let result: "won" | "lost" | null = null;
  let diverged: Divergence | null = null;
  let error: string | null = null;
  let replay: Replay | null = null;
  const gestures: Record<string, number> = {};
  // The states the run stood in, for one that is taken back.
  const states = new Map<number, StateOf<GameShape>>([[n, s]]);
  const goOn = async (): Promise<void> => {
    await openedAgain(page);
    await onByContinue(page, by);
  };
  const hands: Hands | null = fidget === undefined ? null : { page, by, size: sizeOf(o.size), twin: fidget.twin, goOn };
  /** What was done last before a move, for a fault that shows only then. */
  let did = "";
  /** One fidget, where it is due: the run may stand some actions back after it. False: the page is not as it should be. */
  const fidgets = async (where: string): Promise<boolean> => {
    if (hands === null || !fidget!.does.due(n, where)) return true;
    const t = performance.now(), told = await fidget!.does.one(hands, n, where), was = n;
    did = `${told.did} (before action ${n + 1})`;
    if (told.gone !== 0) {
      n -= told.gone;
      s = states.get(n) ?? stateAfter(e, piece!.walk, n);
    }
    const off = told.fault === null ? await compare(page, client, s, n, told.did) : null;
    piece!.log(`     ${told.did}${told.gone === 0 ? "" : ` (back to action ${n})`}, ${Math.round(performance.now() - t)} ms${told.looks.map((l) => `\n       LOOK: ${l}`).join("")}`);
    const fault = told.fault ?? (off === null ? null : divergenceText(off));
    if (fault !== null || told.looks.length > 0) await fidget!.found(was, { ...told, fault }, page);
    if (fault === null) return true;
    diverged = off ?? { at: n, after: told.did, kind: "control", path: where, page: fault, engine: "the page stands as it stood" };
    return false;
  };
  const underPicture = async (over: string): Promise<void> => {
    if (diverged === null && !(await fidgets(over))) throw new Error(divergenceText(diverged!));
  };
  try {
    await (piece?.save == null ? startRun(page, url, o, sawPage, by) : goOnWith(page, url, piece.save, sawPage, by));
    diverged = await compare(page, client, s, n, n === 0 ? "the start" : "CONTINUE");
    piece?.log(`the page stands where the copy stands, on its ${await kindOf(page)} page, after ${n} actions of the run${diverged === null ? "" : `: NOT SO: ${divergenceText(diverged)}`}`);
    run: while (diverged === null && n < (piece?.to ?? CAP)) {
      for (const key of piece === undefined ? player.next(s) : piece.walk.keys.slice(n, n + 1)) {
        if (performance.now() > (piece?.until ?? Infinity)) break run;
        const stands = n;
        if (!(await fidgets("page"))) break run;
        if (n !== stands) continue run;
        let how: string = fidget?.does.manner(n) ?? "plain";
        const at = performance.now(), manner = how, twice = how.startsWith("twice"), next = piece?.walk.keys[n + 1];
        if (!e.step(s, key).ok) throw new Error(`the player made ${key} at action ${n + 1}, which the engine does not take there`);
        const before = await revisionOf(page), pageWas = fidget === undefined ? "" : await kindOf(page);
        let made = "";
        try {
          if (manner === "hurried" || manner === "twice") await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
          made = await perform(page, key, by);
          gestures[made] = (gestures[made] ?? 0) + 1;
          if (twice && made === "click") {
            const { gap, came } = await pressAgain(hands!);
            how += came ? `, ${gap} ms apart` : `, its second ${gap} ms later: too late to be one, and kept from the page`;
          }
        } catch (x) {
          diverged = { at: n, after: did !== "" ? did : n === 0 ? "the start" : "the action before", kind: "control", path: key, page: x instanceof Error ? x.message.split("\n")[0]! : String(x), engine: `${key} is legal` };
          break run;
        }
        const r = e.step(s, key as ActionKey);
        if (!r.ok) throw new Error(`the engine refused ${key}, which it offered: ${r.reason}`);
        s = r.state;
        n++;
        if (fidget !== undefined) states.set(n, s), fidget.twin.act(key);
        if (how === "hurried") {
          const amiss = next !== undefined && e.ended(r.log) === null ? await pressAhead(hands!, next, chanceOf(n, key)) : null;
          if (amiss !== null) {
            diverged = { at: n, after: `${key}, and ${next} pressed while it played`, kind: "control", path: next!, page: amiss, engine: "the card pressed is the one picked up" };
            break run;
          }
          await still(page);
          await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
          await putDown(hands!);
          await still(page);
          // It took the step too, or only hurried what played.
          if ((await revisionOf(page)) === before + 2 && next !== undefined) {
            const r2 = e.step(s, next);
            if (!r2.ok) throw new Error(`the page took a step after ${key}, and the run's next, ${next}, cannot be taken`);
            (s = r2.state), n++;
            states.set(n, s), fidget!.twin.act(next);
            piece?.log(`     ${next} pressed while ${key} still played, and taken`);
          }
        }
        if (manner === "twice") await still(page), await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
        act = Math.max(act, player.packState(s).run.act as number);
        if (act > UNTIL) break run;
        // A pointer left where it pressed rests on whatever comes to lie there: a card of the next hand, and the page then shows what that card would do.
        const pressed = performance.now();
        if (made === "click" && by.kind === "desk" && fidget !== undefined && how === "plain") {
          await still(page);
          if ((/^end/i.test(key) || (await kindOf(page)) !== pageWas) && fidget.does.leaves()) {
            const { looks, before: rests } = await leftThere(hands!);
            if (looks.length > 0) piece?.log(`     the mouse left where it pressed ${key}:${looks.map((l) => `\n       LOOK: ${l}`).join("")}`);
            await fidget.found(n, { id: "left", did: `${key}, the mouse left where it pressed`, gone: 0, fault: null, looks, before: rests }, page);
          }
        }
        if (by.kind === "desk") await page.mouse.move(1, 1);
        await still(page);
        // Before the pictures over the page are gone through: one who loads the page again under them has it count from nothing.
        const moved = (await revisionOf(page)) - before;
        await pastPanels(page, by, underPicture);
        const up = twice ? await takenUp(hands!) : null;
        if (up !== null) {
          piece?.log(`     ${key} pressed ${how}, and ${up}`);
          await fidget!.found(n, { id: "twice", did: `${key} pressed ${how}`, gone: 0, fault: null, looks: [`its second press left ${up}`], before: null }, page);
          await putDown(hands!);
        }
        await sawPage();
        const stood = performance.now();
        if (moved === 0) {
          diverged = { at: n, after: key, kind: "refused", path: key, page: `its gesture was made and its run did not move (revision ${before})`, engine: `took ${key}` };
          break run;
        }
        if (twice && moved !== 1) {
          diverged = { at: n, after: key, kind: "refused", path: key, page: `its last button was pressed ${how} and the run moved ${moved} steps`, engine: "one step" };
          break run;
        }
        diverged = await compare(page, client, s, n, how === "plain" ? key : `${key}, ${how}`);
        if (piece?.pictures !== undefined && n % piece.pictures.every === 0) await pictureOf(page, join(piece.pictures.dir, `${String(n).padStart(4, "0")}.png`)).catch(() => undefined);
        piece?.log(`${String(n).padStart(4)} ${key}${how === "plain" ? "" : ` (${how})`}: act ${act}, ${await kindOf(page)}, ${Math.round(performance.now() - at)} ms (its gesture ${Math.round(pressed - at)}, still ${Math.round(stood - pressed)}, compared ${Math.round(performance.now() - stood)})`);
        if (diverged !== null) break run;
        const ended = e.ended(r.log);
        if (ended !== null) {
          result = ended;
          const k = await kindOf(page);
          if (k !== "ending") diverged = { at: n, after: key, kind: "control", path: "data-page-kind", page: k, engine: `the run ${ended}: an ending` };
          // The last page is stood on for a while too; a run taken back from there is not over.
          const last = n;
          for (let i = 0; i < 4 && diverged === null && n === last; i++) await fidgets(`ending ${i}`);
          if (diverged === null && n !== last) {
            result = null;
            continue run;
          }
          break run;
        }
      }
    }
    if (result !== null && diverged === null && piece === undefined) replay = await replayRecord(client, sent, s);
  } catch (x) {
    error = x instanceof Error ? x.message.split("\n")[0]! : String(x);
  } finally {
    if (error !== null || diverged !== null) {
      piece?.log(`STOPPED after action ${n}: ${error ?? divergenceText(diverged!)}`);
      if (piece?.fidget !== undefined) piece.log(`     ${await lastOf(page).catch(() => "the page is gone")}`);
      // What stood on the page when the run stopped, beside the record.
      const shot = join(dirname(new URL(import.meta.url).pathname), "..", dirname(wholeSubpath(o.game)), `stopped-${o.difficulty}-${o.size}${piece === undefined ? "" : `-seed${o.seed}-${n}`}.png`);
      mkdirSync(dirname(shot), { recursive: true });
      await page.screenshot({ path: shot }).then(() => console.log(`pnpm full: the page as the run stopped: ${shot}`), () => {});
    }
    await ctx.close();
  }
  return { difficulty: o.difficulty as WholeRun["difficulty"], size: o.size, seed: o.seed, result, actions: n, pages, acts: { reached: act, of: pack.content.acts.length }, diverged, gestures, replay, error, ms: Math.round(performance.now() - t0) };

  /** Waits for the record's last line, then replays what the page sent through the engine. */
  async function replayRecord(c: Client, lines: RunLogLine[], final: unknown): Promise<Replay> {
    const want = stateHash(final);
    const t = performance.now();
    while (!lines.some((l) => l.t === "end") && performance.now() - t < RECORD_WAIT_MS) await page.waitForTimeout(100);
    const text = lines.map((l) => `${JSON.stringify(l)}\n`).join("");
    if (!lines.some((l) => l.t === "end")) return { lines: lines.length, hash: null, want, refused: `the page sent no record's end in ${RECORD_WAIT_MS / 1000} s (${lines.length} lines)` };
    const read = readRunLog(text);
    if (read.problems.length > 0) return { lines: lines.length, hash: null, want, refused: read.problems.join("; ") };
    const r = replayShellRun(c, read.log, null);
    if (!r.ok) return { lines: lines.length, hash: null, want, refused: `${r.refusal.reason}${r.refusal.at === null ? "" : ` (at action ${r.refusal.at})`}` };
    return { lines: lines.length, hash: stateHash(r.run.final), want, refused: null };
  }
}

// ---------------------------------------------------------------------------

/**
 * The seed of each difficulty's run: `--seed`, else the first whose run on the engine alone wins in the last act; else
 * the first that finishes the `held` acts (it dies in a later one); else the furthest.
 */
function pickSeed(e: Engine<GameShape>, newPlayer: () => EnginePlayer<GameShape>, acts: number, held: number, difficulty: Difficulty, given: number | null): { readonly seed: number; readonly said: string } {
  if (given !== null) return { seed: given, said: `seed ${given} (given)` };
  let past: { seed: number; result: string; act: number } | null = null;
  let best: { seed: number; act: number } | null = null;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const p = playOut(e, newPlayer(), e.newRun({ seed, difficulty, variant: null }, e.profiles.fresh), CAP);
    if (p.result === "won" && p.act >= acts) return { seed, said: `seed ${seed}: won in ${p.actions} actions, played on the engine alone` };
    if (p.result !== null && p.act > held) past ??= { seed, result: p.result, act: p.act };
    if (best === null || p.act > best.act) best = { seed, act: p.act };
  }
  if (past !== null) return { seed: past.seed, said: `seed ${past.seed}: ${past.result} in act ${past.act}, past the ${held} held (no seed of ${SEEDS} won)` };
  return { seed: best!.seed, said: `seed ${best!.seed}: no seed of ${SEEDS} won or finished the ${held} held acts; the furthest reached act ${best!.act}` };
}

/** `--from-act`: one act of a run (the head of this file). */
async function fromAct(m: ReturnType<typeof loopGame>, dist: string, given: number | null, argv: readonly string[]): Promise<number> {
  const flag = (name: string): string | undefined => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const from = Number(flag("--from-act"));
  const [, difficulty, size] = /^(regular|hard):(\d+x\d+)$/.exec(flag("--only") ?? `regular:${WHOLE_SIZES[0]}`) ?? [];
  if (difficulty === undefined || size === undefined) throw new Error(`--only ${flag("--only")}: a difficulty, a colon, a size (${WHOLE_DIFFICULTIES[0]}:${WHOLE_SIZES[0]})`);
  const client = (await loadShellClient(m)) as unknown as Client;
  const pack = await loadGame(gameRefOf(m));
  const last = pack.content.acts.length;
  if (!(from >= 1 && from <= last)) throw new Error(`--from-act ${flag("--from-act")}: ${m.id} has acts 1 to ${last}`);
  const spec = parseFlags(["--skill", "expert", "--game", m.id]).spec;
  const newPlayer = (): EnginePlayer<GameShape> => enginePlayer(client.engine, pack, makeBot(pack, spec));
  const e = client.engine;
  const until = argv.includes("--to-end") ? last : from;
  const rather = argv.flatMap((a, i) => (argv[i - 1] === "--rather" ? [a] : []));
  const cache = join(dirname(new URL(import.meta.url).pathname), "..", dirname(wholeSubpath(m.id)));
  const saidOf = (w: Walk): string => `seed ${w.seed} on ${difficulty}: ${w.result === null ? "goes on" : w.result} in act ${w.act} after ${w.keys.length} actions; ${Object.entries(w.acts).map(([a, at]) => `act ${a} from ${at}`).join(", ")}`;

  let w: Walk | null = null;
  const laid = flag("--start") === undefined ? null : (JSON.parse(readFileSync(resolve(flag("--start")!), "utf8")) as { readonly state: StateOf<GameShape>; readonly keys?: readonly ActionKey[] });
  if (laid !== null) {
    w = walk(e, newPlayer(), { seed: given ?? 1, difficulty: difficulty as Difficulty, start: laid.state }, until, { ...(laid.keys === undefined ? {} : { had: laid.keys, cap: laid.keys.length }), prefer: rather });
    console.log(`the copy alone, from the state in ${flag("--start")}, ${saidOf(w)}`);
  }
  for (let seed = given ?? 1; w === null && seed <= (given ?? SEEDS); seed++) {
    const t = performance.now();
    const got = keptWalk(join(cache, "runs"), e, newPlayer(), { seed, difficulty: difficulty as Difficulty }, until, rather);
    console.log(`the copy alone, ${saidOf(got)} (${((performance.now() - t) / 1000).toFixed(1)} s)`);
    if (given !== null || through(got, until)) w = got;
  }
  if (w === null) throw new Error(`no seed of ${SEEDS} got through act ${until} on ${difficulty}: --seed names one that comes as far as you need`);
  const begins = w.acts[from];
  if (begins === undefined) throw new Error(`the run of seed ${w.seed} ends in act ${w.act}, before act ${from}`);
  if (argv.includes("--walk")) return 0;

  const to = w.acts[until + 1] ?? w.keys.length;
  const at = flag("--from-action") === undefined ? begins : Number(flag("--from-action"));
  if (!(at >= 0 && at < to)) throw new Error(`--from-action ${flag("--from-action")}: act ${from} of this run is its actions ${begins} to ${to}`);
  const minutes = Number(flag("--minutes") ?? 14);
  const name = `${laid === null ? "" : "laid-"}act${from}${until === from ? "" : `to${until}`}-${difficulty}-${size}-seed${w.seed}${at === begins ? "" : `-from${at}`}`;
  const file = join(cache, `${name}${argv.includes("--fidget") ? "-fidget" : ""}.txt`);
  const log = lineLog(file);
  console.log(`pnpm full: ${m.id}, act ${from}${until === from ? "" : ` to ${until}`} on ${difficulty} at ${size}${argv.includes("--touch") ? " by touch" : ""}, seed ${w.seed}, actions ${at} to ${to}; a line for each in ${file}`);
  // A page of other rules than the copy's is a fault in every line, or refuses the save.
  const built = JSON.parse(readFileSync(join(dist, "save-format.json"), "utf8")) as { readonly contentHash: string };
  if (built.contentHash !== e.contentHash(null)) throw new Error(`the page under ${dist} was built from other rules than these: pnpm client:build --game ${m.id}`);
  const over = performance.now() + minutes * 60_000, t0 = performance.now();
  const server = await serve(PORT, dist);
  let browser = await launch();
  const fidgetSeed = Number(/^\d+$/.exec(flag("--fidget") ?? "")?.[0] ?? w.seed);
  const only = argv.flatMap((a, i) => (argv[i - 1] === "--fidget-only" ? [a] : []));
  if (only.some((x) => !FIDGET_NAMES.includes(x))) throw new Error(`--fidget-only ${only.join(" ")}: one of ${FIDGET_NAMES.join(", ")}`);
  const does = argv.includes("--fidget") ? new Fidgets({ seed: fidgetSeed, every: Number(flag("--fidget-every") ?? 3), only }) : null;
  const pictures = flag("--picture-every") === undefined ? null : { every: Number(flag("--picture-every")), dir: join(cache, "pics", name) };
  if (pictures !== null) mkdirSync(pictures.dir, { recursive: true });
  const whenAsked = !FLAT && (await drawsSlowly(browser));
  if (whenAsked) console.log("this browser draws 3D by the processor: the stage is made as ever, and drawn for the pictures alone");
  /** What stands otherwise after a fidget though the run goes on; each is told once, by its words without their numbers. */
  const looks = new Map<string, string>();
  const found = async (at: number, told: Told, page: Page): Promise<void> => {
    const dir = join(cache, "faults"), of = `${name}-${at}`;
    const news = told.looks.filter((l) => !looks.has(l.replace(/\d+/g, "#")));
    for (const l of news) looks.set(l.replace(/\d+/g, "#"), `before action ${at + 1}, after ${told.did}: ${l}`);
    if (told.fault === null && news.length === 0) return;
    mkdirSync(dir, { recursive: true });
    if (told.before !== null) writeFileSync(join(dir, `${of}-before.jpeg`), told.before);
    await pictureOf(page, join(dir, `${of}-after.png`)).catch(() => undefined);
    writeFileSync(join(dir, `${of}.json`), `${JSON.stringify({ seed: w.seed, difficulty, size, action: at, fidget: fidgetSeed, did: told.did, fault: told.fault, looks: told.looks, save: at === 0 && laid === null ? null : await saveAfter(client, w, at) })}\n`);
  };
  const wrong: string[] = [], pages = new Set<string>(), gestures: Record<string, number> = {};
  let r: WholeRun, n = at;
  try {
    // A fault does not end the act: the page takes the run up again after it, so that one act says every fault it has.
    for (;;) {
      if (!browser.isConnected()) browser = await launch();
      const save = n === 0 && laid === null ? null : await saveAfter(client, w, n);
      const fidget = does === null ? undefined : { does, twin: (await sessionAfter(client, w, n)).session, found };
      r = await playRun(browser, server.url, client, pack, newPlayer, { game: m.id, difficulty: difficulty as Difficulty, size, seed: w.seed, plant: null, touch: argv.includes("--touch"), piece: { walk: w, from: n, to, save, log, until: over, ...(fidget === undefined ? {} : { fidget }), ...(pictures === null ? {} : { pictures }), ...(whenAsked ? { whenAsked } : {}) } });
      for (const k of r.pages) pages.add(k);
      for (const [k, v] of Object.entries(r.gestures)) gestures[k] = (gestures[k] ?? 0) + v;
      const fault = r.error ?? (r.diverged === null ? null : divergenceText(r.diverged));
      if (fault !== null) wrong.push(`after action ${r.actions}: ${fault}`);
      // Where the page has not come one action further than the last time, that action is made by the copy alone.
      n = fault !== null && r.actions === n ? n + 1 : r.actions;
      if (fault === null || n >= to || wrong.length >= FAULTS || performance.now() > over) break;
    }
  } finally {
    await browser.close();
    server.close();
  }
  const how = n < to ? `${wrong.length >= FAULTS ? `given up at action ${n} with its ${FAULTS}th fault` : `to action ${n}, where its ${minutes} minutes were over`}; --from-action ${n} goes on from there` : r.result === null ? `to the end of act ${until}` : `to the run's end, ${r.result}`;
  const fidgeted = does === null ? "" : `, fidgets of seed ${fidgetSeed}: ${Object.entries(does.count).map(([k, v]) => `${v} ${k}`).join(", ")}`;
  const said = `pnpm full: ${m.id} act ${from} on ${difficulty} at ${size}, seed ${w.seed}: ${wrong.length === 0 ? "in step " : `${wrong.length} FAULTS `}${how} (${n - at} actions in ${((performance.now() - t0) / 1000).toFixed(0)} s, ${Object.entries(gestures).map(([k, v]) => `${v} by ${k}`).join(", ")}, pages ${[...pages].join(" ")}${fidgeted})${wrong.map((x) => `\n  ${x}`).join("")}`;
  // The faults last: who reads only the end of it reads those.
  for (const x of [...[...looks.values()].map((l) => `  LOOK ${l}`), said]) log(x), console.log(x);
  return wrong.length === 0 ? 0 : 1;
}

async function main(argv: readonly string[]): Promise<number> {
  const m = loopGame(argv);
  const c = needClient(m, "pnpm full");
  if (c.kind !== "shell") throw new ManifestError(`${m.id}'s client has a build of its own; its whole runs are its own e2e (pnpm full runs it)`);
  const g = graphicsOf(m, c);
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const dist = flag("--dist") === undefined ? g.dist : `${resolve(flag("--dist")!)}/`;
  if (!existsSync(join(dist, "index.html")) && !argv.includes("--walk")) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const given = flag("--seed") === undefined ? null : Number(flag("--seed"));
  if (flag("--from-act") !== undefined) return fromAct(m, dist, given, argv);
  const plantsOnly = argv.includes("--plants-only");
  const only = flag("--only") ?? null;
  const picked = WHOLE_DIFFICULTIES.flatMap((difficulty) => WHOLE_SIZES.map((size) => ({ difficulty, size }))).filter((r) => only === null || only === `${r.difficulty}:${r.size}`);
  if (picked.length === 0) throw new Error(`--only ${only}: no such run (a difficulty, a colon, a size: ${WHOLE_DIFFICULTIES[0]}:${WHOLE_SIZES[0]})`);
  const plants = only !== null || argv.includes("--no-plants") ? [] : PLANTS;

  const t0 = performance.now();
  const client = (await loadShellClient(m)) as unknown as Client;
  const pack = await loadGame(gameRefOf(m));
  const spec = parseFlags(["--skill", "expert", "--game", m.id]).spec;
  const newPlayer = (): EnginePlayer<GameShape> => enginePlayer(client.engine, pack, makeBot(pack, spec));
  const acts = pack.content.acts.length;
  const held = Math.min(acts, UNTIL);
  const seeds = new Map<Difficulty, number>();
  for (const d of WHOLE_DIFFICULTIES) {
    if (!picked.some((r) => r.difficulty === d) && plants.length === 0) continue;
    const p = pickSeed(client.engine, newPlayer, acts, held, d, given);
    seeds.set(d, p.seed);
    console.log(`pnpm full: ${m.id} ${d}: ${p.said}`);
  }

  const server = await serve(PORT, dist);
  const browser = await launch();
  const runs: WholeRun[] = [];
  const planted: WholePlant[] = [];
  try {
    if (!plantsOnly)
      for (const { difficulty, size } of picked) {
        const r = await playRun(browser, server.url, client, pack, newPlayer, { game: m.id, difficulty, size, seed: seeds.get(difficulty)!, plant: null });
        runs.push(r);
        const faults = r.acts.reached > UNTIL ? [] : runFaults(r, held).map((f) => f.text);
        console.log(`pnpm full: ${difficulty} at ${size}: ${r.result ?? "no ending"} in ${r.actions} actions (${Object.entries(r.gestures).map(([k, v]) => `${v} by ${k}`).join(", ")}), act ${r.acts.reached} of ${r.acts.of} (${heldText(r, held)}), pages ${r.pages.join(" ")}, ${r.replay === null ? "not replayed" : r.replay.refused === null && r.replay.hash === r.replay.want ? `its record (${r.replay.lines} lines) replays to its final state` : "its record does not replay"} (${(r.ms / 1000).toFixed(1)} s)${faults.length === 0 ? "" : `\n  ${faults.join("\n  ")}`}`);
      }
    for (const plant of plants) {
      const r = await playRun(browser, server.url, client, pack, newPlayer, { game: m.id, difficulty: "regular", size: WHOLE_SIZES[0], seed: seeds.get("regular")!, plant });
      const p: WholePlant = { plant, what: PLANT_WHAT[plant], run: r };
      planted.push(p);
      const saw = r.diverged !== null ? divergenceText(r.diverged) : r.replay?.refused ?? (r.replay !== null && r.replay.hash !== r.replay.want ? "the record replays to another state" : r.error ?? "nothing");
      console.log(`pnpm full: plant ${plant} (${p.what}): ${plantCaught(p) ? "caught" : "NOT CAUGHT"}: ${saw}`);
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (only !== null) {
    const faults = runs.flatMap((r) => (r.acts.reached > UNTIL && r.error === null && r.diverged === null ? [] : runFaults(r, held).map((f) => f.text)));
    for (const f of faults) console.log(`  FAIL ${f}`);
    console.log(`pnpm full: ${m.id} ${only}${UNTIL < Infinity ? `, acts 1 to ${UNTIL}` : ""}: ${faults.length === 0 ? "green" : `${faults.length} faults`} in ${((performance.now() - t0) / 1000).toFixed(1)} s (no record: one run of four)`);
    return faults.length === 0 ? 0 : 1;
  }

  const record: WholeRecord = { game: m.id, version: WHOLE_VERSION, build: buildId(dist), at: new Date().toISOString(), player: PLAYER, runs, plants: planted };
  const out = join(dirname(new URL(import.meta.url).pathname), "..", wholeSubpath(m.id));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(record, null, 1)}\n`);
  const faults = [...runs.flatMap((r) => runFaults(r, held).map((f) => f.text)), ...(plantsOnly ? [] : missingRuns(record).map((x) => `no run ${x}`)), ...planted.filter((p) => !plantCaught(p)).map((p) => `the planted fault "${p.what}" was not caught`)];
  console.log(`pnpm full: ${m.id}: ${runs.length} runs, ${planted.length} plants in ${((performance.now() - t0) / 1000).toFixed(1)} s; record ${wholeSubpath(m.id)}`);
  for (const f of faults) console.log(`  FAIL ${f}`);
  console.log(`pnpm full: ${faults.length === 0 ? "green" : `${faults.length} faults`}`);
  return faults.length === 0 ? 0 : 1;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
