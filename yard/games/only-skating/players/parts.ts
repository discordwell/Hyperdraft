// The board parts, measured: whole runs by the test player, some with parts in her bag from the start so that every part is
// held often, and for each part how often it did something. In a fight a part that does something says so (the line's
// `fired` naming it, what the page pops up); one whose rule is the run's is counted where that rule acts. A part that
// is held and never seen at work is not done.
//
//   nice -n 12 node games/only-skating/players/parts.ts --hard --runs 25 --from 0 [--deal 3] [--habits bold] [--relic key] [any sim flag] > a.json
//   node games/only-skating/players/parts.ts --read a.json b.json ...
//
// `--deal N`: each run starts with N parts of the pack, dealt by its seed. `--acts N`: a run stops as it comes to the act
// after N (Act 4's crowd takes the test player minutes a turn). One process plays its runs one after another.

import { readFileSync } from "node:fs";
import type { Game, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { applyOverrides, emptyStats, makeBot, parseFlags, playMeasuredRun, seedsOf } from "../../../packages/sim/src/index.ts";
import type { StepSeen } from "../../../packages/sim/src/harness.ts";
import { game as pack } from "../content/index.ts";
import { PARTS } from "../content/parts.ts";
import type { PartKey } from "../content/keys.ts";
import { PART_KEYS, part } from "../content/keys.ts";
import { partKey } from "../mechanics/line/parts.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";

/** One part over the runs that held it: the runs and fights it was held in, those it did something in, how often it did, and how much in all (what its pop says). */
type Held = { runs: number; ranIn: number; won: number; fights: number; firedIn: number; fires: number; much: number };
type Read = { runs: number; won: number; act: number[]; seconds: number; parts: Record<string, Held> };

const flat = (es: readonly LogEntry[]): GameEvent[] => es.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const tiers = (s: GameState): number => Object.values(s.run.deck).reduce((n, c) => n + c.tier, 0);
const cards = (s: GameState): number => Object.keys(s.run.deck).length;

const stopOf = (s: GameState) => s.run.map?.stops.find((x) => x.id === s.run.map?.at);

/** What a step did by a part whose rule is the run's own: the copies fixed along, the cards taken together, a card out for one passed, a stop no path goes to, a Rest's second fix, a page of cards with one kind never on it. */
function byRule({ before, after }: StepSeen): Partial<Record<PartKey, number>> {
  const screen = before.screen.screen;
  const out: Partial<Record<PartKey, number>> = {};
  if (screen === "study") out.stencil = Math.max(0, tiers(after) - tiers(before) - 1);
  if (screen === "reward" && cards(after) - cards(before) > 1) out.shopping_cart = 1;
  if (screen === "study" && cards(after) < cards(before)) out.dumpster_key = 1;
  const [from, to] = [stopOf(before), stopOf(after)];
  if (from !== undefined && to !== undefined && to.row === from.row + 1 && !from.to.includes(to.id)) out.bolt_cutters = 1;
  if (before.screen.screen === "study" && before.screen.left === 1 && tiers(after) > tiers(before) && from?.kind === "rest") out.all_nighter = 1;
  if (screen !== "reward" && after.screen.screen === "reward" && after.screen.queue.some((q) => q.choice === "card")) out.no_skating_sign = 1;
  return out;
}

/** A number of parts dealt to a run by its seed, none twice, any part but those nothing gives. */
function dealt(n: number, seed: number): PartKey[] {
  const open = PART_KEYS.filter((k) => PARTS[k].from !== "gone");
  // A walk of the pack by a step that shares no factor with its size, so that each is dealt as often as the next.
  const step = 7;
  return Array.from({ length: n }, (_, i) => open[((seed * n + i) * step) % open.length]!);
}

/** Thrown out of a run that has come as far as it was asked to. */
const FAR_ENOUGH = Symbol("far enough");

function measure(game: Game, args: readonly string[], deal: number, acts: number): Read {
  const flags = parseFlags(["--game", "only-skating", ...args]);
  const g = applyOverrides(game, flags.overrides);
  const bot = makeBot(g, flags.spec);
  const read: Read = { runs: 0, won: 0, act: [0, 0, 0, 0, 0], seconds: 0, parts: Object.fromEntries(PART_KEYS.map((k) => [k, { runs: 0, ranIn: 0, won: 0, fights: 0, firedIn: 0, fires: 0, much: 0 }])) };
  seedsOf(flags.pool, flags.runs, flags.from).forEach((seed, i) => {
    const held = new Set<PartKey>();
    const fired = new Set<PartKey>();
    let inFight = new Set<PartKey>();
    const did = (k: PartKey, n: number): void => {
      if (n <= 0) return;
      read.parts[k]!.fires += 1;
      read.parts[k]!.much += n;
      fired.add(k);
      inFight.add(k);
    };
    const onStep = (seen: StepSeen): void => {
      if (seen.after.run.act > acts) throw FAR_ENOUGH;
      for (const r of seen.after.run.relics) {
        const k = partKey(r);
        if (k !== null) held.add(k);
      }
      for (const [k, n] of Object.entries(byRule(seen))) if (seen.before.run.relics.includes(part(k as PartKey))) did(k as PartKey, n);
      for (const e of flat(seen.events)) {
        if (e.e !== "mech" || e.by !== LINE || e.ev !== LINE_EV.fired) continue;
        const relic = e.about?.relic;
        const k = relic === undefined ? null : partKey(relic);
        if (k !== null) did(k, e.n);
      }
      if (seen.before.screen.screen === "encounter" && seen.after.screen.screen !== "encounter") {
        for (const r of seen.before.run.relics) {
          const k = partKey(r);
          if (k === null) continue;
          read.parts[k]!.fights += 1;
          if (inFight.has(k)) read.parts[k]!.firedIn += 1;
        }
        inFight = new Set();
      }
    };
    const from = Date.now();
    const row = far(() => playMeasuredRun(g, seed, bot, emptyStats(), { difficulty: flags.difficulty, cap: 20_000, tier0: "off", relics: [...(flags.overrides.relics ?? []), ...dealt(deal, flags.from + i)], cards: flags.overrides.cards ?? [], onStep })) ?? { act: acts + 1, result: "far" as const, seconds: (Date.now() - from) / 1000 };
    read.runs += 1;
    read.act[row.act] = (read.act[row.act] ?? 0) + (row.result === "won" ? 0 : 1);
    if (row.result === "won") read.won += 1;
    read.seconds += row.seconds;
    for (const k of held) {
      read.parts[k]!.runs += 1;
      if (fired.has(k)) read.parts[k]!.ranIn += 1;
      if (row.result === "won") read.parts[k]!.won += 1;
    }
    process.stderr.write(`${i + 1}: ${row.result}, act ${row.act}, ${row.seconds.toFixed(0)} s\n`);
  });
  return read;
}

/** The run, or null where it stopped because it had come far enough. */
function far<T>(run: () => T): T | null {
  try {
    return run();
  } catch (e) {
    if (e === FAR_ENOUGH) return null;
    throw e;
  }
}

function table(files: readonly string[]): void {
  const all = files.map((f) => JSON.parse(readFileSync(f, "utf8")) as Read);
  const sum = (f: (r: Read) => number): number => all.reduce((n, r) => n + f(r), 0);
  const runs = sum((r) => r.runs);
  console.log(`${runs} runs, ${sum((r) => r.won)} won; the rest ended in, or were stopped at, act ${[1, 2, 3, 4].map((a) => `${a}: ${sum((r) => r.act[a] ?? 0)}`).join(", ")}; ${(sum((r) => r.seconds) / runs).toFixed(0)} s a run`);
  console.log("part                  runs  seen in  fights  seen in  times  a fight  each  won");
  for (const k of PART_KEYS) {
    const of = (f: keyof Held): number => sum((r) => r.parts[k]?.[f] ?? 0);
    const fights = of("fights");
    console.log(`${k.padEnd(20)} ${String(of("runs")).padStart(5)} ${String(of("ranIn")).padStart(8)} ${String(fights).padStart(7)} ${`${fights === 0 ? 0 : Math.round((100 * of("firedIn")) / fights)}%`.padStart(8)} ${String(of("fires")).padStart(6)} ${(fights === 0 ? 0 : of("fires") / fights).toFixed(1).padStart(8)} ${(of("fires") === 0 ? 0 : of("much") / of("fires")).toFixed(1).padStart(5)} ${String(of("won")).padStart(4)}`);
  }
}

const args = process.argv.slice(2);
if (args[0] === "--read") table(args.slice(1));
else {
  /** A flag of this file's own, taken out of what the simulator reads. */
  const own = (flag: string, none: number): number => {
    const at = args.indexOf(flag);
    return at < 0 ? none : Number(args.splice(at, 2)[1]);
  };
  const [deal, acts] = [own("--deal", 0), own("--acts", 4)];
  console.log(JSON.stringify(measure(pack, args, deal, acts)));
}
