// `pnpm full --game <id>` on a game the shell draws (loops/full.ts runs this after the game's build): the whole game in
// a real browser, once at a join and once at the integration (DESIGN 7.4, L87: "We'll do the full integration test once
// at the very end"). Never in `pnpm gfx` or `pnpm gfx:input`, whose play spec stays the short one.
//
// Each run is played from the title (NEW RUN, a difficulty, START) to an ending, every action made by the game's own
// gesture for it (its gesture table, `ShellHooks.gesture`, packages/shell/gfx/drive.ts), on each difficulty at two
// window sizes (harness/checks/screen/whole.ts WHOLE_SIZES). The actions are chosen by the sim's expert (T2's turn
// search with the fitted run policy: `--skill expert`), which plays to win and so reaches the last act. It is told the
// page's state through a headless copy of the game's engine, loaded in Node from the game's own client module, which
// takes every action the page takes: the player reads the pack's state inside the copy as the sim's players read a
// state, by its observation and a public model (loops/player.ts), and an engine whose keys are not the
// pack's makes the player's turn by its bridge (engine.ts `PackBridge`). The seed of each difficulty is the first whose
// run, played by the copy alone, wins; else the first that finishes the acts the stage holds built.
//
// The acts held: `--stage <id>` holds the record to the acts the stage holds built (harness/graph.ts `heldActs`, the
// game's plan's `built`: the join the first act, the integration every act); with no stage, every act. Each run must
// finish them; one that dies in a later act has only played it through, and the report says so.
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
//   node loops/whole.ts --game ID [--stage ID] [--seed N] [--no-plants] [--plants-only] [--dist DIR] [--only regular:1440x900] [--flat] [--acts N]
//
// --only plays one of the four runs with no plants and writes no record, so the four can go side by side in processes of
// their own (YARD_GFX_PORT gives each a port). --flat plays without the 3D stage (?nowebgl), for a machine with no
// graphics card, where drawing it takes seconds a frame: the rules and every control are played, the 3D is not. --acts,
// with --only, ends the run on entering the act after act N: the quick check before a landing.
//
// The client must be built (loops/full.ts builds it first). It serves the build on YARD_GFX_PORT (4831), one browser.
// Output, not in git: loops/.cache/<id>/full/record.json, which the check `screen.recording-replays` reads (J1, F6).

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { stampMade } from "./made.ts";
import { dirname, join, resolve } from "node:path";
import type { DiffKind, Divergence, Held, PlantId, Replay, WholePlant, WholeRecord, WholeRun } from "../harness/checks/screen/whole.ts";
import { PLANTS, WHOLE_DIFFICULTIES, WHOLE_SIZES, WHOLE_VERSION, divergenceText, firstDifference, heldText, missingRuns, plantCaught, runFaults, wholeSubpath } from "../harness/checks/screen/whole.ts";
import { heldActs, stageOf } from "../harness/graph.ts";
import { loadPlan } from "../harness/cmd/check.ts";
import type { Game } from "../packages/core/src/index.ts";
import { ManifestError } from "../packages/core/node/manifest.ts";
import { linesToAppend, readRunLog } from "../packages/protocol/src/index.ts";
import type { RunLogLine } from "../packages/protocol/src/index.ts";
import { stateHash } from "../packages/protocol/src/runlog/hash.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { perform, still } from "../packages/shell/gfx/drive.ts";
import { collectFacts } from "../packages/shell/gfx/facts.ts";
import type { PageRead } from "../packages/shell/gfx/facts.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import { replayShellRun } from "../packages/shell/node/replay.ts";
import type { ShellHooks } from "../packages/shell/src/page.ts";
import type { ActionKey, Difficulty, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../packages/sim/src/index.ts";
import { graphicsOf } from "./client.ts";
import { buildId } from "./facts.ts";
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
/** How long the page is given to send its record's last line after the ending. */
const RECORD_WAIT_MS = 15_000;
/** The player's name in the record. */
const PLAYER = "the sim's expert (--skill expert: T2's turn search and the fitted run policy), told the page's state through the headless copy held equal to it";

/** What the test reads of the game's client module in Node: its engine, and the numbers its facts say a screen shows. */
export type Client = { readonly id: string; readonly engine: Engine<GameShape>; readonly facts: { truth(obs: unknown): Readonly<Record<string, number>> } };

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

/** A panel drawn over the page, pressed anywhere to go on (not a drawer): pressed until none is left. */
export async function pastPanels(page: Page): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const over = await page.evaluate(() => document.body.getAttribute("data-page-over"));
    if (over === null || over.startsWith("drawer:")) return;
    // The panel is drawn after the page it stands over: its own control is the last that moves on, not the page's.
    const own = page.locator("[data-move-on]:not([disabled])");
    if ((await own.count()) > 0) await own.last().click();
    else await page.mouse.click(5, 5);
    await still(page);
  }
}

/**
 * Opens the page and starts a run on `seed` by the shell's own controls: NEW RUN, the difficulty, START. `resting`: the
 * page as a player with motion off has it (stage/level.ts), whose stage is drawn only when it changes. `saw` hears of
 * each page met.
 */
export async function startRun(page: Page, url: string, o: { readonly seed: number; readonly difficulty: Difficulty; readonly resting?: true }, saw: () => Promise<void> = async () => undefined): Promise<void> {
  await openUp(page, `${url}index.html?hooks=1&record=1&seed=${o.seed}${FLAT ? "&nowebgl=1" : ""}${o.resting === true ? "&motion=off" : ""}`);
  await saw();
  // A title of the game's own begins a run at one press (Student Driver's).
  const own = page.locator(`[data-control="new-${o.difficulty}"]`);
  if ((await own.count()) > 0) await own.first().click();
  else {
    await page.locator('[data-control="new-run"]').click();
    await saw();
    await page.locator(`[data-setting="difficulty-${o.difficulty}"]`).click();
    // A START that stands where NEW RUN stood takes no press for a moment: it would be a double click's second (the Beast's play disc).
    await still(page);
    await page.locator('[data-control="start"]').click();
  }
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("instant"));
  await still(page);
  await pastPanels(page);
  await saw();
}

/** The first difference between the page now and the copy's state `s`, or null. */
async function compare(page: Page, client: Client, s: unknown, at: number, after: string): Promise<Divergence | null> {
  const e = client.engine;
  const obs = e.observe(s);
  const seen = await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return { obs: y.observation(), legal: y.legal().map((l) => l.key), errors: y.errors() };
  });
  const diff = (kind: DiffKind, path: string, p: unknown, en: unknown): Divergence => ({ at, after, kind, path, page: p, engine: en });
  if (seen.errors.length > 0) return diff("errors", "errors", seen.errors, []);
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

type RunOpts = { readonly game: string; readonly difficulty: Difficulty; readonly size: string; readonly seed: number; readonly plant: PlantId | null };

async function playRun(browser: Browser, url: string, client: Client, pack: Game, newPlayer: () => EnginePlayer<GameShape>, o: RunOpts): Promise<WholeRun> {
  const t0 = performance.now();
  const e = client.engine;
  const ctx = await browser.newContext({ viewport: sizeOf(o.size) });
  const page = await ctx.newPage();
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
  let s: StateOf<GameShape> = e.newRun({ seed: o.seed, difficulty: o.difficulty, variant: null }, e.profiles.fresh);
  let act = player.packState(s).run.act as number;
  let n = 0;
  let result: "won" | "lost" | null = null;
  let diverged: Divergence | null = null;
  let error: string | null = null;
  let replay: Replay | null = null;
  const gestures: Record<string, number> = {};
  try {
    await startRun(page, url, o, sawPage);
    diverged = await compare(page, client, s, 0, "the start");
    run: while (diverged === null && n < CAP) {
      for (const key of player.next(s)) {
        if (!e.step(s, key).ok) throw new Error(`the player made ${key} at action ${n + 1}, which the engine does not take there`);
        const before = await revisionOf(page);
        try {
          const made = await perform(page, key);
          gestures[made] = (gestures[made] ?? 0) + 1;
        } catch (x) {
          diverged = { at: n, after: n === 0 ? "the start" : "the action before", kind: "control", path: key, page: x instanceof Error ? x.message.split("\n")[0]! : String(x), engine: `${key} is legal` };
          break run;
        }
        const r = e.step(s, key as ActionKey);
        if (!r.ok) throw new Error(`the engine refused ${key}, which it offered: ${r.reason}`);
        s = r.state;
        n++;
        act = Math.max(act, player.packState(s).run.act as number);
        if (act > UNTIL) break run;
        await still(page);
        await pastPanels(page);
        await sawPage();
        if ((await revisionOf(page)) === before) {
          diverged = { at: n, after: key, kind: "refused", path: key, page: `its gesture was made and its run did not move (revision ${before})`, engine: `took ${key}` };
          break run;
        }
        diverged = await compare(page, client, s, n, key);
        if (diverged !== null) break run;
        const ended = e.ended(r.log);
        if (ended !== null) {
          result = ended;
          const k = await kindOf(page);
          if (k !== "ending") diverged = { at: n, after: key, kind: "control", path: "data-page-kind", page: k, engine: `the run ${ended}: an ending` };
          break run;
        }
      }
    }
    if (result !== null && diverged === null) replay = await replayRecord(client, sent, s);
  } catch (x) {
    error = x instanceof Error ? x.message.split("\n")[0]! : String(x);
  } finally {
    if (error !== null || diverged !== null) {
      // What stood on the page when the run stopped, beside the record.
      const shot = join(dirname(new URL(import.meta.url).pathname), "..", dirname(wholeSubpath(o.game)), `stopped-${o.difficulty}-${o.size}.png`);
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
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const given = flag("--seed") === undefined ? null : Number(flag("--seed"));
  const stage = flag("--stage") ?? null;
  if (stage !== null) stageOf(stage);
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
  const bound = heldActs(stage, acts, (await loadPlan(m.id, pack)).built);
  const held: Held = { stage, acts: bound.held, why: bound.why };
  console.log(`pnpm full: ${m.id}: held to ${bound.held} of ${acts} acts (${bound.why})`);
  const seeds = new Map<Difficulty, number>();
  for (const d of WHOLE_DIFFICULTIES) {
    if (!picked.some((r) => r.difficulty === d) && plants.length === 0) continue;
    const p = pickSeed(client.engine, newPlayer, acts, held.acts, d, given);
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
        const faults = r.acts.reached > UNTIL ? [] : runFaults(r, held.acts).map((f) => f.text);
        console.log(`pnpm full: ${difficulty} at ${size}: ${r.result ?? "no ending"} in ${r.actions} actions (${Object.entries(r.gestures).map(([k, v]) => `${v} by ${k}`).join(", ")}), act ${r.acts.reached} of ${r.acts.of} (${heldText(r, held.acts)}), pages ${r.pages.join(" ")}, ${r.replay === null ? "not replayed" : r.replay.refused === null && r.replay.hash === r.replay.want ? `its record (${r.replay.lines} lines) replays to its final state` : "its record does not replay"} (${(r.ms / 1000).toFixed(1)} s)${faults.length === 0 ? "" : `\n  ${faults.join("\n  ")}`}`);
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
    const faults = runs.flatMap((r) => (r.acts.reached > UNTIL && r.error === null && r.diverged === null ? [] : runFaults(r, held.acts).map((f) => f.text)));
    for (const f of faults) console.log(`  FAIL ${f}`);
    console.log(`pnpm full: ${m.id} ${only}${UNTIL < Infinity ? `, acts 1 to ${UNTIL}` : ""}: ${faults.length === 0 ? "green" : `${faults.length} faults`} in ${((performance.now() - t0) / 1000).toFixed(1)} s (no record: one run of four)`);
    return faults.length === 0 ? 0 : 1;
  }

  const record: WholeRecord = { game: m.id, version: WHOLE_VERSION, build: buildId(dist), at: new Date().toISOString(), player: PLAYER, held, runs, plants: planted };
  const out = join(dirname(new URL(import.meta.url).pathname), "..", wholeSubpath(m.id));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(record, null, 1)}\n`);
  stampMade(join(dirname(new URL(import.meta.url).pathname), ".."), m.id, "whole", record.build);
  const faults = [...runs.flatMap((r) => runFaults(r, held.acts).map((f) => f.text)), ...(plantsOnly ? [] : missingRuns(record).map((x) => `no run ${x}`)), ...planted.filter((p) => !plantCaught(p)).map((p) => `the planted fault "${p.what}" was not caught`)];
  console.log(`pnpm full: ${m.id}: ${runs.length} runs, ${planted.length} plants in ${((performance.now() - t0) / 1000).toFixed(1)} s; record ${wholeSubpath(m.id)}`);
  for (const f of faults) console.log(`  FAIL ${f}`);
  console.log(`pnpm full: ${faults.length === 0 ? "green" : `${faults.length} faults`}`);
  return faults.length === 0 ? 0 : 1;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
