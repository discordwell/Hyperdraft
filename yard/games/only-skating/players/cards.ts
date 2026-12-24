// The pool's cards, measured: whole runs by the test player, some with cards in her deck from the start so that every card
// is met often, and for each card how often she was shown it, took it and played it, and how often its own effect did
// something (the line's `fired` naming the card). A card that is played and never seen at work is not done.
//
//   nice -n 12 node games/only-skating/players/cards.ts --hard --runs 25 --from 0 [--deal 3] [--habits bold] [--acts 3] [any sim flag] --out a.json
//   node games/only-skating/players/cards.ts --read a.json b.json ...
//
// `--deal N`: each run starts with N cards of the pool, dealt by its seed. `--acts N`: a run stops as it comes to
// the act after, for the Last Park takes the test player ten times as long as the rest. One process plays its runs one after another and
// writes what it has after each.

import { readFileSync, writeFileSync } from "node:fs";
import type { Game, GameEvent, LogEntry } from "../../../packages/core/src/index.ts";
import { compareRiskWrites } from "../../../packages/core/src/index.ts";
import { applyOverrides, emptyStats, makeBot, parseFlags, playMeasuredRun, seedsOf } from "../../../packages/sim/src/index.ts";
import type { StepSeen } from "../../../packages/sim/src/harness.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER, card } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";
import { QUICK } from "./rows.ts";

/** One card over the runs: shown, taken and bought, the runs and fights it was in the deck for, played, and its effect seen: in how many of the fights it was played in, and how often. */
type Met = { shown: number; took: number; runs: number; won: number; fights: number; played: number; playedIn: number; firedIn: number; fires: number };
type Read = { runs: number; won: number; act: number[]; seconds: number; cards: Record<string, Met> };

const flat = (es: readonly LogEntry[]): GameEvent[] => es.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const start = new Set<CardKey>(STARTER);
/** The cards a run may find, junk and the starter's aside. */
const FOUND = CARD_KEYS.filter((k) => !start.has(k) && pack.content.cards[card(k)]?.type !== "junk");

/** Thrown where a run has gone as far as it was asked to. */
const FAR_ENOUGH = new Error("far enough");

/** Cards dealt to a run by its seed, none twice in it. */
function dealt(n: number, seed: number): CardKey[] {
  // A walk of the pool by a step that shares no factor with its size, so that each is dealt as often as the next.
  let step = 37;
  while (FOUND.length % step === 0) step += 2;
  return Array.from({ length: n }, (_, i) => FOUND[((seed * n + i) * step) % FOUND.length]!);
}

function measure(game: Game, args: readonly string[], deal: number, acts: number, out: string): void {
  // A third of a run went to checking what the gods' module writes.
  compareRiskWrites(false);
  const flags = parseFlags(["--game", "only-skating", ...playerFlags("reference"), ...QUICK, ...args]);
  const g = applyOverrides(game, flags.overrides);
  const bot = makeBot(g, flags.spec);
  const read: Read = { runs: 0, won: 0, act: [0, 0, 0, 0, 0], seconds: 0, cards: Object.fromEntries(FOUND.map((k) => [card(k), { shown: 0, took: 0, runs: 0, won: 0, fights: 0, played: 0, playedIn: 0, firedIn: 0, fires: 0 }])) };
  seedsOf(flags.pool, flags.runs, flags.from).forEach((seed, i) => {
    const held = new Set<string>();
    let played = new Set<string>();
    let fired = new Set<string>();
    const stats = emptyStats();
    const began = Date.now();
    const onStep = ({ before, action, after, events }: StepSeen): void => {
      for (const c of Object.values(after.run.deck)) if (c.lifetime === "run") held.add(c.card);
      if (action.t === "play") {
        const id = before.run.deck[action.card]?.card;
        if (id !== undefined && read.cards[id] !== undefined) {
          read.cards[id].played += 1;
          played.add(id);
        }
      }
      for (const e of flat(events)) {
        if (e.e !== "mech" || e.by !== LINE || e.ev !== LINE_EV.fired || e.about?.card === undefined) continue;
        const id = (after.run.deck[e.about.card] ?? before.run.deck[e.about.card])?.card;
        if (id === undefined || read.cards[id] === undefined) continue;
        read.cards[id].fires += 1;
        fired.add(id);
      }
      if (before.screen.screen === "encounter" && after.screen.screen !== "encounter") {
        for (const id of new Set(Object.values(before.run.deck).map((c) => c.card as string))) if (read.cards[id] !== undefined) read.cards[id].fights += 1;
        for (const id of played) read.cards[id]!.playedIn += 1;
        for (const id of fired) read.cards[id]!.firedIn += 1;
        played = new Set();
        fired = new Set();
      }
      if (after.run.act > acts) throw FAR_ENOUGH;
    };
    let row: { readonly act: number; readonly result: string; readonly seconds: number };
    try {
      row = playMeasuredRun(g, seed, bot, stats, { difficulty: flags.difficulty, cap: 20_000, tier0: "off", relics: flags.overrides.relics ?? [], cards: [...(flags.overrides.cards ?? []), ...dealt(deal, flags.from + i).map(card)], onStep });
    } catch (e) {
      if (e !== FAR_ENOUGH) throw e;
      row = { act: acts + 1, result: "far", seconds: (Date.now() - began) / 1000 };
    }
    read.runs += 1;
    const won = row.result === "won" || row.result === "far";
    read.act[row.act] = (read.act[row.act] ?? 0) + (won ? 0 : 1);
    if (won) read.won += 1;
    read.seconds += row.seconds;
    for (const [id, m] of Object.entries(read.cards)) {
      const s = stats.cards[id];
      m.shown += s?.offered ?? 0;
      m.took += (s?.picked ?? 0) + (s?.bought ?? 0);
      if (!held.has(id)) continue;
      m.runs += 1;
      if (won) m.won += 1;
    }
    writeFileSync(out, JSON.stringify(read));
    process.stderr.write(`${i + 1}: ${row.result}, act ${row.act}, ${row.seconds.toFixed(0)} s\n`);
  });
}

function table(files: readonly string[]): void {
  const all = files.map((f) => JSON.parse(readFileSync(f, "utf8")) as Read);
  const sum = (f: (r: Read) => number): number => all.reduce((n, r) => n + f(r), 0);
  const pct = (a: number, b: number): string => `${b === 0 ? 0 : Math.round((100 * a) / b)}%`;
  const runs = sum((r) => r.runs);
  console.log(`${runs} runs, ${sum((r) => r.won)} won (or got as far as asked); the rest ended in act ${[1, 2, 3, 4].map((a) => `${a}: ${sum((r) => r.act[a] ?? 0)}`).join(", ")}; ${(sum((r) => r.seconds) / runs).toFixed(0)} s a run`);
  console.log("`print` in the last column: a card with no clause of its own, whose whole effect is what it prints.");
  console.log("card                  shown  took   of shown  runs   won  fights  played  a fight  seen in  times");
  for (const k of FOUND) {
    const of = (f: keyof Met): number => sum((r) => r.cards[card(k)]?.[f] ?? 0);
    const fx = POOL[k].fx !== undefined;
    console.log(
      `${k.padEnd(21)} ${String(of("shown")).padStart(5)} ${String(of("took")).padStart(5)} ${pct(of("took"), of("shown")).padStart(10)} ${String(of("runs")).padStart(5)} ${pct(of("won"), of("runs")).padStart(5)} ${String(of("fights")).padStart(7)} ${String(of("played")).padStart(7)} ${(of("fights") === 0 ? 0 : of("played") / of("fights")).toFixed(1).padStart(8)} ${pct(of("firedIn"), of("playedIn")).padStart(8)} ${String(of("fires")).padStart(6)}${fx ? "" : "  print"}`,
    );
  }
}

const args = process.argv.slice(2);
if (args[0] === "--read") table(args.slice(1));
else {
  const OWN = new Set(["--deal", "--out", "--acts"]);
  const taken: Record<string, string> = {};
  const rest = args.filter((a, i) => {
    const of = args[i - 1];
    if (OWN.has(of ?? "")) taken[of!] = a;
    return !OWN.has(a) && !OWN.has(of ?? "");
  });
  measure(pack, rest, Number(taken["--deal"] ?? 0), Number(taken["--acts"] ?? 4), taken["--out"] ?? "cards.json");
}
