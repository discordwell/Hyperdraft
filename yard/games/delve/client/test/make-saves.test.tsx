// Makes a head's own hosted saves (ADDENDUM-15, 2026-12-20): every PLAYABLE head is hosted as soon as it is written, so
// a run saved on it must open on every later head, whose content hash is another. This writes real saves, made with the
// code of the commit it runs in, for that head to list its content hashes in engine.tsx RELEASED with them as proof.
//
// Run from yard/, on a commit whose tracked files are as committed (it refuses otherwise):
//
//   DELVE_MAKE_SAVES=1 node_modules/.bin/vitest run --silent=false --config games/delve/client/vitest.config.ts games/delve/client/test/make-saves.test.tsx
//
// (--silent=false shows its last line: the folder and the hashes to list.) The same commit writes the same bytes.
// Without DELVE_MAKE_SAVES=1 (the suite) it does nothing. It writes test/fixtures/hosted-<commit>/: under the pack's own
// content and under each other variant, a run's save slot as the page stored it at each of the MOMENTS (hosted.ts),
// facts.json (what this head's page showed of each) and made.json (the commit, its content hashes by variant, the seed,
// the difficulty and the bot). The saves name no path of the machine that made them. Then, in one commit that does not
// change the pack: list made.json's hashes in RELEASED and commit the folder with them. hosted-heads.test.tsx and
// hosted-heads-moved.test.tsx read every folder this writes; both fail until RELEASED lists its hashes.
//
// How a save is made: the shell's Store over delve's client, a page's memory storage and run log (this commit named in
// it), a new run on Hard of seed 1, played by the sim's T2 bot at a beam of 10, the slot copied out as the page wrote it
// at each moment. Each of RUNS is a run of its own: steered on the map to the stop its moments stand at (the Trader's
// door, an event), and to buy the Trader's cheapest card at its first visit. Act 1's map may set the event and the door on
// one row, where a run comes to one of them, so the event is kept from a run of its own (ADDENDUM-16 item 0).

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import type { Facts, Made, Moment } from "./hosted.ts";
import { FIXTURES, SLOT, fileOf, waiting } from "./hosted.ts";

const MAKE = process.env["DELVE_MAKE_SAVES"] === "1";
const YARD = join(import.meta.dirname, "../../../..");
const SEED = 1;
/** The sim's T2 at a beam of 10: the greedy bot loses every Act 1 on Hard, seeds 1 to 20. */
const BOT = { bot: "t2", t2: { beam: 10 } } as const;
/** The run log's clock: a fixed start, a second a step, so the same commit writes the same bytes. */
const T0 = Date.UTC(2026, 11, 18, 20, 0, 0);
const MOST_KEYS = 2500;
/** The runs under each variant, by the moments each keeps. */
const RUNS: readonly (readonly Moment[])[] = [["a1-fight-mid-turn", "a1-map", "a1-trader", "a1-trader-bought"], ["a1-event"]];

const git = (...args: string[]): string => execFileSync("git", args, { cwd: YARD, encoding: "utf8" }).trim();

/** The commit the yard's tracked files are, or a throw naming what differs. */
function commitHere(): string {
  const changed = git("diff", "--name-only", "HEAD", "--", ".");
  if (changed !== "") throw new Error(`the saves must be this commit's code, and these tracked files differ from it; commit them first:\n${changed}`);
  return git("rev-parse", "--short=9", "HEAD");
}

/** In Act 1, toward a moment still to keep: on the map a step to the Trader's door, else to an event; her cheapest card at a first visit. */
function steer(s: DelveState, o: DelveObs, todo: ReadonlySet<Moment>): readonly string[] | null {
  if (s.inner.run.act !== 1) return null;
  const scr = o.inner.screen;
  if (scr.view === "board") {
    const kindOf = (stop: string) => s.inner.run.map?.stops.find((x) => x.id === stop)?.kind;
    const travels = o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, kind: kindOf(l.action.action.stop) }] : []));
    const toward = (m: Moment, kind: string) => (todo.has(m) ? travels.find((t) => t.kind === kind) : undefined);
    const go = toward("a1-trader", "door") ?? toward("a1-event", "bench") ?? travels.find((t) => t.kind === "hollow") ?? travels[0];
    return go === undefined ? null : [go.key];
  }
  if (scr.view === "fence" && !scr.cards.some((c) => c.sold) && todo.has("a1-trader-bought")) {
    const buys = o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "buyCard" ? [{ key: l.key, card: l.action.action.card }] : []));
    const cheapest = buys.map((b) => ({ ...b, price: scr.cards.find((c) => c.card.card === b.card)?.price ?? Infinity })).sort((a, b) => a.price - b.price)[0];
    if (cheapest !== undefined && cheapest.price < Infinity) return [cheapest.key];
  }
  return null;
}

/** The moment a page standing at `s` is, if it is one kept. */
function momentOf(s: DelveState): Moment | null {
  if (s.inner.run.act !== 1) return null;
  const scr = s.inner.screen;
  if (scr.screen === "board") return waiting(s) === null ? "a1-map" : "a1-event";
  if (scr.screen === "fence") return scr.stock.cards.some((c) => c.sold === true) || scr.stock.relics.some((r) => r.sold) ? "a1-trader-bought" : "a1-trader";
  // Mid-turn: a card laid on the row and the Work not yet pressed, from the fight's second turn.
  if (scr.screen === "encounter" && s.row.length > 0 && scr.enc.turn >= 2) return "a1-fight-mid-turn";
  return null;
}

/** Plays one run under `variant` until each of `wanted` is kept, handing each slot's text to `keep` once; what it did not come to. */
function play(commit: string, variant: string | null, wanted: readonly Moment[], keep: (m: Moment, text: string, s: DelveState) => void): ReadonlySet<Moment> {
  const storage = memoryStore();
  let t = T0;
  const runlog = new RunLogBox({ ns: client.ns, storage, url: null, transport: null, commit, now: () => (t += 1000), randomId: () => "hosted-fixture", enabled: true });
  const store = new Store<Shape>({ randomSeed: () => SEED, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer, runlog });
  store.setSettings({ speed: "instant" });
  store.newRun("hard", { seed: SEED, variant });
  store.closeIntro();
  store.settleNow();
  const text = (): string => storage.getItem(SLOT)!;
  const state = (): DelveState => (JSON.parse(text()) as { state: DelveState }).state;
  const player = enginePlayer(engine, game, makeBot(game, BOT));
  const todo = new Set<Moment>(wanted);
  const look = () => {
    const s = state();
    const m = momentOf(s);
    if (m === null || !todo.has(m)) return;
    todo.delete(m);
    keep(m, text(), s);
  };
  for (let n = 0; n < MOST_KEYS && todo.size > 0; ) {
    look();
    const s = state();
    if (s.inner.screen.screen === "over") break;
    for (const key of steer(s, engine.observe(s), todo) ?? player.next(s)) {
      const r = store.press(key);
      if (r !== null) throw new Error(`${variant ?? "default"}: ${key} was refused after ${n} keys: ${r}`);
      store.settleNow();
      n++;
      look();
    }
  }
  return todo;
}

/** What this head's page shows of a saved run, by its own readers. */
function factsOf(s: DelveState, text: string): Facts {
  const run = s.inner.run;
  const env = JSON.parse(text) as { variant: string | null; undo: { keys: string[] } | null };
  return {
    screen: s.inner.screen.screen,
    variant: env.variant,
    act: run.act,
    day: run.day,
    hp: run.hp,
    maxHp: run.maxHp,
    gold: run.gold,
    deck: Object.values(run.deck).map((c) => `${c.card}@${c.tier}`).sort(),
    relics: [...run.relics],
    laid: s.row.length,
    undo: env.undo?.keys.length ?? 0,
    event: waiting(s),
  };
}

it.runIf(MAKE)("writes this commit's hosted saves into fixtures/hosted-<commit>", { timeout: 1_200_000 }, () => {
  const commit = commitHere();
  const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
  const out = join(FIXTURES, `hosted-${commit}`);
  mkdirSync(out, { recursive: true });
  const facts: Record<string, Facts> = {};
  for (const variant of variants)
    for (const wanted of RUNS) {
      const missing = play(commit, variant, wanted, (m, text, s) => {
        writeFileSync(join(out, fileOf(variant, m)), text + "\n");
        facts[fileOf(variant, m)] = factsOf(s, text);
      });
      if (missing.size > 0) throw new Error(`${variant ?? "default"}: the run of seed ${SEED} came to no ${[...missing].join(", ")}`);
    }
  const made: Made = { commit, hashes: Object.fromEntries(variants.map((v) => [v ?? "default", engine.contentHash(v)!])), seed: SEED, difficulty: "hard", bot: BOT };
  writeFileSync(join(out, "facts.json"), JSON.stringify(Object.fromEntries(Object.entries(facts).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
  writeFileSync(join(out, "made.json"), JSON.stringify(made, null, 1) + "\n");
  console.log(`fixtures/hosted-${commit}: ${Object.keys(facts).length} saves; list in engine.tsx RELEASED ${JSON.stringify(made.hashes)}`);
});
