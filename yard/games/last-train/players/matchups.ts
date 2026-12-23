// Decks against fights: a build as a player might hold it at a point of the run (its deck, carriages, fittings and what
// its Berth holds), played against the fights he meets there by the sim's searching player (`--bot c3`: at a
// boss, the one that plays the turns ahead out; `highball`: made to Highball each turn it can pay for), on the same seeds for every build. Prints, for each build and fight, the share won, the health it cost, the turns it took
// and the share of the fights over by the end of turns 1, 2 and 3; so what beats everything shows, and what never wins.
//
//   node games/last-train/players/matchups.ts --set hopper [--builds a,b] [--fights a3_devil,...] [--seeds 24] [--from 0]
//        [--bot t2|c3|highball] [--steps 3000] [--threads 7] [--cap 3] [--regular] [--with 'cards.ash_blanket.mech.train.coupled.0=[...]'] [--watch CARD] [--out rows.jsonl]
//
// --watch CARD adds the share of the fights the card was laid in. --with puts one content value in place of the game's (JSON, as the forks' `sets` do; again for another), so a number is
// tried before it is written. A build plays every fight at the health its set says. Rows go to --out, one a fight. --cap N
// plays the first N turns and no more, and says what is left of the foes' health then; --top N prints only the N builds that
// leave the least. So every pair of fittings is tried on one strong train:
//
//   node games/last-train/players/matchups.ts --set pairs-heat --cap 3 --seeds 1 --steps 150 --threads 4 --top 20

import { appendFileSync } from "node:fs";
import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Json } from "../../../packages/core/src/index.ts";
import { makeBot, mix, mixString } from "../../../packages/sim/src/index.ts";
import { EAR_TAG } from "../content/words.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { applySets, loadPack } from "./forks.ts";
import { Highballer } from "./decks.ts";
import type { Build } from "./builds.ts";
import { SETS } from "./builds.ts";
import { fightStart, foesShare, playFight } from "./record.ts";

type Unit = { readonly set: string; readonly build: string; readonly fight: FightKey; readonly nth: number };
type Row = Unit & { readonly won: boolean; readonly lost: number; readonly turns: number; readonly left: number; readonly capped: boolean; readonly wide: number; readonly highballs: number; readonly laid: readonly string[] };

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: {
    set: { type: "string", default: "hopper" }, builds: { type: "string" }, fights: { type: "string" }, seeds: { type: "string", default: "24" }, from: { type: "string", default: "0" },
    bot: { type: "string", default: "t2" }, steps: { type: "string", default: "3000" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, cap: { type: "string" }, top: { type: "string" }, regular: { type: "boolean", default: false }, with: { type: "string", multiple: true, default: [] }, out: { type: "string" }, watch: { type: "string" },
  },
});

/** A build's deck: "ash_hopper+" is the upgraded card. */
const entry = (k: string): { card: ReturnType<typeof card>; tier: number } => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 });

async function play(units: readonly Unit[], tell: (r: Row) => void): Promise<void> {
  const sets = Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json]));
  const game = applySets(await loadPack(), sets, "--with");
  // Bounded: at eight carriages a hand of nine has more ways to lay than a search should walk.
  const t2 = { maxSteps: Number(o.steps) };
  const reference = makeBot(game, o.bot === "c3" ? { bot: "t2", t2, bossC3: { width: 4, rollouts: 4, horizon: 6 } } : { bot: "t2", t2 });
  const bot = o.bot === "highball" ? new Highballer(game, reference) : reference;
  for (const u of units) {
    const set = SETS[u.set]!;
    const made = set.builds[u.build]!;
    const b: Build = typeof made === "function" ? made(u.nth) : made;
    const deck = [...b.deck.map(entry), ...(o.regular ? [] : [{ card: EAR_TAG.id, tier: 0 }])];
    const start = fightStart(game, {
      caseId: fight(u.fight), deck, hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: (b.fittings ?? []).map((f: FittingKey) => fitting(f)),
      ...(b.berth === undefined ? {} : { berths: { berth_1: b.berth } }), seed: mix(mixString(u.fight), u.nth) >>> 0, difficulty: o.regular ? "regular" : "hard",
    });
    const { record: r, end } = playFight({ game, bot }, start, { tag: u.set, deck: u.build, player: o.bot, seed: u.nth }, { probe: false, ...(o.cap === undefined ? {} : { cap: Number(o.cap) }) });
    const levers = r.turns.map((t) => t.lever);
    tell({ ...u, won: r.won, lost: set.hp - Math.max(0, r.hpEnd), turns: r.turns.length, left: r.won ? 0 : foesShare(end), capped: r.capped, wide: levers.filter((l) => l === "wide").length, highballs: levers.filter((l) => l === "highball").length, laid: r.turns.flatMap((t) => t.laid) });
  }
}

if (isMainThread) {
  const set = SETS[o.set];
  if (set === undefined) throw new Error(`no set ${o.set}: ${Object.keys(SETS).join(", ")}`);
  const builds = o.builds?.split(",") ?? Object.keys(set.builds);
  const unknown = builds.filter((b) => set.builds[b] === undefined);
  if (unknown.length > 0) throw new Error(`no build ${unknown.join(", ")} in ${o.set}`);
  const fights = (o.fights?.split(",") as FightKey[] | undefined) ?? set.fights;
  const units = Array.from({ length: Number(o.seeds) }, (_, i) => i + Number(o.from)).flatMap((nth) => fights.flatMap((f) => builds.map((build): Unit => ({ set: o.set, build, fight: f, nth }))));
  const rows: Row[] = [];
  const next = units[Symbol.iterator]();
  const t0 = performance.now();
  await Promise.all(
    Array.from({ length: Math.min(units.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
      const give = (): void => {
        const n = next.next();
        w.postMessage(n.done === true ? null : n.value);
      };
      w.on("message", (r: Row | "ready") => {
        if (r !== "ready") {
          rows.push(r);
          if (o.out !== undefined) appendFileSync(o.out, `${JSON.stringify(r)}\n`);
        }
        give();
      });
      w.on("error", fail);
      w.on("exit", () => done());
    })),
  );
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const by = (n: number, xs: readonly Row[]): string => String(Math.round(100 * mean(xs.map((r) => (r.won && r.turns <= n ? 1 : 0))))).padStart(4);
  for (const f of [...fights, ...(fights.length > 1 ? ["all"] : [])]) {
    console.log(`\n${f}${" ".repeat(Math.max(1, 22 - f.length))}won%  hp lost  turns | over by turn 1   2   3   4 | highballs wide (a fight)${o.watch === undefined ? "" : ` | ${o.watch} laid in`}`);
    const of = (b: string): Row[] => rows.filter((r) => r.build === b && (f === "all" || r.fight === f));
    const left = new Map(builds.map((b) => [b, mean(of(b).map((r) => r.left))]));
    for (const b of o.top === undefined ? builds : [...builds].sort((x, y) => left.get(x)! - left.get(y)!).slice(0, Number(o.top))) {
      const xs = of(b);
      const n1 = (g: (r: Row) => number): string => mean(xs.map(g)).toFixed(1);
      console.log(`  ${b.padEnd(20)}${String(Math.round(100 * mean(xs.map((r) => (r.won ? 1 : 0))))).padStart(4)}  ${n1((r) => r.lost).padStart(7)}  ${n1((r) => r.turns).padStart(5)} |            ${by(1, xs)}${by(2, xs)}${by(3, xs)}${by(4, xs)} | ${n1((r) => r.highballs).padStart(6)} ${n1((r) => r.wide).padStart(6)}${o.cap === undefined ? "" : ` | ${String(Math.round(100 * left.get(b)!)).padStart(3)}% left`}${o.watch === undefined ? "" : `          | ${String(Math.round(100 * mean(xs.map((r) => (r.laid.includes(o.watch!) ? 1 : 0))))).padStart(3)}%`}`);
    }
  }
  console.log(`\n${rows.length} fights, ${o.seeds} seeds, ${o.regular ? "Regular" : "Hard"}, ${o.bot}, ${Math.round((performance.now() - t0) / 1000)} s${o.with.length === 0 ? "" : `, with ${o.with.join(" ; ")}`}`);
} else {
  parentPort!.on("message", (u: Unit | null) => {
    if (u === null) parentPort!.close();
    else void play([u], (r) => parentPort!.postMessage(r));
  });
  parentPort!.postMessage("ready");
}
