// What a fitting, a rider, two of them or one beside a coupled card do for trains players really drafted: each is put on a
// train kept by `whole.ts --keep`, which then plays its next fights with it and without, on the same draws. Prints, for each,
// the share of the trains it helps, and the health and the turns it saves a fight; for two, what they save beyond what each
// does alone, and how near a fight is to being over before it starts.
//
//   node games/last-train/players/whole.ts --keep openings/ --runs 64
//   node games/last-train/players/fitted.ts --openings openings/ [--acts 1,2] [--runs 40] [--from 0] [--fights 3]
//        [--only ash_pan,herd_bull] [--riders] [--rows others.json] [--threads 8] [--out rows.jsonl]
//   node games/last-train/players/fitted.ts --openings openings/ --acts 1 --pairs all|ash_pan+ram,... [--against a1_hangman,a2_repo]
//   node games/last-train/players/fitted.ts --read rows.jsonl [--read more.jsonl] [--top 40]
//
// - The fights are the train's own next ones: plain ones, and the first hard one ahead as the last of them; or, for every
//   train, those of --against. Each starts at --hp health (60), so that what one fight costs is not taken from the next.
// - A fight lost costs the health it started with and up to `LOST` more, by the share of the foes' health still standing.
// - A train is helped where the thing saves it half a health a fight, or as good a fight is over a turn sooner in ten.
// - --rows: fittings that are not the game's, each by a key of its own as a row of content/fittings.ts, read beside its own.
// - --pairs all: every two fittings. `fittings*cards`: every fitting beside every card. A card of a pair starts the fight
//   coupled on the second carriage, in both of what it is held to.
// - What works between fights only (a shop's, a stop's, a run's last stand) does nothing here: `whole.ts --openings --give`.

import { appendFileSync, readFileSync, readdirSync } from "node:fs";
import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { makeBot, mix, mixString } from "../../../packages/sim/src/index.ts";
import type { FittingRows } from "../content/fittings.ts";
import { FITTINGS } from "../content/fittings.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { BERTH, CARD_KEYS, FIGHTS, FITTING_KEYS, fight, fitting } from "../content/keys.ts";
import { relicFrom } from "../content/relics.ts";
import { RIDER_KEYS, isRider } from "../content/riders.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN } from "../mechanics/types.ts";
import { loadPack } from "./forks.ts";
import { fightOfRun, given, playFight, trainRunOf } from "./record.ts";

const LOST = 40;
/** What helps a train, a fight: so much health, or so many turns. */
const HELPS = { health: 0.5, turns: 0.1 } as const;
/** A fight of a pair that is over before it starts: next to no health, in so few turns. */
const LOCKED = { health: 2, turns: 3 } as const;

/** `arm`: the things put on the train, by their keys with a + between them; "" for none. */
type Unit = { readonly act: number; readonly n: number; readonly fight: FightKey; readonly arm: string };
type Row = Unit & { readonly won: boolean; readonly cost: number; readonly turns: number };

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: {
    openings: { type: "string" }, acts: { type: "string", default: "1,2" }, runs: { type: "string", default: "40" }, from: { type: "string", default: "0" }, fights: { type: "string", default: "3" }, against: { type: "string" },
    only: { type: "string" }, riders: { type: "boolean", default: false }, pairs: { type: "string" }, hp: { type: "string", default: "60" }, bot: { type: "string", default: "greedy" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) },
    rows: { type: "string" }, out: { type: "string" }, read: { type: "string", multiple: true }, top: { type: "string", default: "40" },
  },
});

/** The game's fittings, and those of --rows. */
const ROWS: FittingRows = { ...FITTINGS, ...(o.rows === undefined ? {} : (JSON.parse(readFileSync(o.rows, "utf8")) as FittingRows)) };
const isFitting = (k: string): k is FittingKey => k in ROWS;
/** A boss gives it, so no train of Act 1 has one. */
const ofBoss = (k: string): boolean => isFitting(k) && ROWS[k]!.rarity === "boss";
const things = (arm: string): readonly string[] => (arm === "" ? [] : arm.split("+"));

/** The train's next fights: its plain ones by the chart's rows, and the first hard one ahead of it last. */
function nextFights(run: RunState, many: number): FightKey[] {
  const { map } = run;
  const ahead = [...(map?.stops ?? [])].filter((s) => s.case !== null && s.row + 1 >= run.day).sort((a, b) => a.row - b.row || a.col - b.col).map((s) => s.case as string as FightKey);
  const of = (tier: string): FightKey[] => [...new Set(ahead)].filter((k) => FIGHTS[k].tier === tier);
  const hard = of("elite").slice(0, 1);
  return [...of("normal").slice(0, many - hard.length), ...hard];
}

const keptAt = (act: number, n: number): GameState => JSON.parse(readFileSync(`${o.openings}/${act}-${n}.json`, "utf8")) as GameState;

/** Whether a train can be given all of it: not what it holds already. */
const fresh = (run: RunState, arm: string): boolean => things(arm).every((k) => (isRider(k) ? !(trainRunOf(run)?.riders ?? []).includes(k) : !isFitting(k) || !run.relics.includes(fitting(k))));

function unitsOf(arms: readonly string[]): Unit[] {
  return o.acts.split(",").map(Number).flatMap((act) => {
    const ns = readdirSync(o.openings!).flatMap((f) => (f.startsWith(`${act}-`) ? [Number(f.slice(2, -".json".length))] : [])).filter((n) => n >= Number(o.from) && n < Number(o.from) + Number(o.runs)).sort((a, b) => a - b);
    return ns.flatMap((n) => {
      const { run } = keptAt(act, n);
      const fights = o.against === undefined ? nextFights(run, Number(o.fights)) : (o.against.split(",") as FightKey[]);
      return arms.filter((a) => fresh(run, a) && (o.only !== undefined || act > 1 || !things(a).some(ofBoss))).flatMap((arm) => fights.map((f): Unit => ({ act, n, fight: f, arm })));
    });
  });
}

/** What is asked for, each with what it is held to: nothing at all, and each half of a pair alone. */
function armsOf(): string[] {
  const alone = [...(o.only?.split(",") ?? (o.pairs === undefined ? Object.keys(ROWS) : [])), ...(o.riders ? RIDER_KEYS : [])];
  const cards = CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter");
  const fittings = FITTING_KEYS.filter((k) => k !== BERTH);
  const pairs = o.pairs === undefined ? [] : o.pairs === "all" ? fittings.flatMap((a, i) => fittings.slice(i + 1).map((b) => `${a}+${b}`)) : o.pairs === "fittings*cards" ? fittings.flatMap((a) => cards.map((c) => `${a}+${c}`)) : o.pairs.split(",");
  return [...new Set(["", ...alone, ...pairs.flatMap((p) => [...things(p), p])])];
}

async function player(): Promise<(u: Unit) => Row> {
  const pack = await loadPack();
  const own = Object.entries(ROWS).filter(([k]) => !(k in FITTINGS)).map(([k, row]) => [k, relicFrom(k, row)]);
  const game: Game = { ...pack, content: { ...pack.content, relics: { ...pack.content.relics, ...Object.fromEntries(own) } } };
  const bot = makeBot(game, o.bot === "quick" ? { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1 } } : { bot: o.bot as "greedy" | "t2" });
  const hp = Number(o.hp);
  return (u) => {
    const keys = things(u.arm);
    const kept = given(game, keptAt(u.act, u.n), keys.filter((k) => !isRider(k)));
    const riders = keys.filter(isRider);
    if (riders.length > 0) kept.run.mech = { ...kept.run.mech, [TRAIN]: { ...trainRunOf(kept.run)!, riders: [...(trainRunOf(kept.run)!.riders ?? []), ...riders] } };
    const start = fightOfRun(game, kept, { fight: fight(u.fight), hp, seed: mix(mixString(`fitted ${u.fight}`), u.n) >>> 0, coupled: keys.filter((k) => !isFitting(k) && !isRider(k)) });
    const { record: r, end } = playFight({ game, bot }, start, { tag: "fitted", deck: u.arm, player: o.bot, seed: u.n }, { probe: false, cap: 25 });
    return { ...u, won: r.won, cost: r.won ? hp - end.run.hp : hp + Math.round(LOST * (r.turns.at(-1)?.share ?? 1)), turns: r.turns.length };
  };
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
/** The mean's error. */
const off = (xs: readonly number[]): number => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)) / Math.max(1, xs.length - 1));
const pct = (k: number, n: number): string => (n === 0 ? "  - " : `${String(Math.round((100 * k) / n)).padStart(3)}%`);
const num = (x: number, d = 1): string => `${x >= 0 ? " " : ""}${x.toFixed(d)}`.padStart(5);

type Saved = { readonly act: number; readonly n: number; readonly health: number; readonly turns: number; readonly same: boolean };

function print(rows: readonly Row[]): void {
  const key = (r: Unit, arm: string): string => `${r.act}/${r.n}/${r.fight}/${arm}`;
  const by = new Map(rows.map((r) => [key(r, r.arm), r]));
  const arms = [...new Set(rows.map((r) => r.arm))];
  const trains = [...new Set(rows.map((r) => `${r.act}/${r.n}`))];
  const of = new Map(arms.map((a) => [a, rows.filter((r) => r.arm === a)]));
  /** What an arm saves each train, a fight, beside the same fights without it. */
  const saved = (arm: string): Saved[] => {
    const its = new Map<string, Row[]>();
    for (const r of of.get(arm) ?? []) its.set(`${r.act}/${r.n}`, [...(its.get(`${r.act}/${r.n}`) ?? []), r]);
    return [...its.values()].flatMap((rs) => {
      const both = rs.flatMap((r) => { const none = by.get(key(r, "")); return none === undefined ? [] : [{ r, none }]; });
      return both.length === 0 ? [] : [{ act: rs[0]!.act, n: rs[0]!.n, health: mean(both.map((x) => x.none.cost - x.r.cost)), turns: mean(both.map((x) => x.none.turns - x.r.turns)), same: both.every((x) => x.r.cost === x.none.cost && x.r.turns === x.none.turns) }];
    });
  };
  const helped = (s: Saved): boolean => s.health >= HELPS.health || (s.turns >= HELPS.turns && s.health > -HELPS.health);
  const none = of.get("") ?? [];
  console.log(`${trains.length} trains, ${none.length} fights each way, ${none.filter((r) => !r.won).length} of them lost without; one costs ${mean(none.map((r) => r.cost)).toFixed(1)} health and ${mean(none.map((r) => r.turns)).toFixed(1)} turns`);
  const acts = [...new Set(rows.map((r) => r.act))].sort();
  console.log(`\nalone                     rarity    helped  hurt  same | health saved   turns saved | helped in act ${acts.join(", ")} (health)`);
  const alone = arms.filter((a) => a !== "" && things(a).length === 1).map((a) => ({ a, s: saved(a) }));
  for (const { a, s } of alone.sort((x, y) => mean(y.s.map((t) => t.health)) - mean(x.s.map((t) => t.health)))) {
    const each = acts.map((act) => { const xs = s.filter((t) => t.act === act); return `${pct(xs.filter(helped).length, xs.length)} (${num(mean(xs.map((t) => t.health))).trim()})`; });
    console.log(`${a.padEnd(26)}${(isFitting(a) ? ROWS[a]!.rarity : isRider(a) ? "rider" : "card").padEnd(9)} ${pct(s.filter(helped).length, s.length)}   ${pct(s.filter((t) => t.health <= -HELPS.health).length, s.length)}  ${pct(s.filter((t) => t.same).length, s.length)} | ${num(mean(s.map((t) => t.health)))} ±${off(s.map((t) => t.health)).toFixed(1)}    ${num(mean(s.map((t) => t.turns)), 2)} ±${off(s.map((t) => t.turns)).toFixed(2)} | ${each.join("  ")}`);
  }
  const pairs = arms.filter((a) => things(a).length === 2);
  if (pairs.length === 0) return;
  const halves = new Map(alone.map(({ a, s }) => [a, new Map(s.map((t) => [`${t.act}/${t.n}`, t]))]));
  const read = pairs.map((p) => {
    const more = saved(p).flatMap((t) => {
      const [a, b] = things(p).map((k) => halves.get(k)?.get(`${t.act}/${t.n}`));
      return a === undefined || b === undefined ? [] : [{ health: t.health - a.health - b.health, turns: t.turns - a.turns - b.turns }];
    });
    const rs = of.get(p)!;
    return { p, cost: mean(rs.map((r) => r.cost)), turns: mean(rs.map((r) => r.turns)), over: rs.filter((r) => r.won && r.cost <= LOCKED.health && r.turns <= LOCKED.turns).length / rs.length, health: more.map((m) => m.health), sooner: more.map((m) => m.turns) };
  });
  // First the pairs that leave the least of a fight; among them what counts is what the two do beyond each alone.
  const score = (x: (typeof read)[number]): number => x.cost + 3 * x.turns - mean(x.health) - 3 * mean(x.sooner);
  console.log(`\ntwo together                                     a fight costs   turns  over at once | beyond each alone: health  turns`);
  for (const x of read.sort((a, b) => score(a) - score(b)).slice(0, Number(o.top)))
    console.log(`${x.p.padEnd(50)} ${num(x.cost)}    ${x.turns.toFixed(1).padStart(4)}   ${pct(Math.round(x.over * 1000), 1000)}        | ${num(mean(x.health))} ±${off(x.health).toFixed(1)}   ${num(mean(x.sooner), 2)} ±${off(x.sooner).toFixed(2)}`);
}

if (isMainThread) {
  if (o.read !== undefined) print(o.read.flatMap((f) => readFileSync(f, "utf8").split("\n").slice(0, -1).map((l) => JSON.parse(l) as Row)));
  else {
    if (o.openings === undefined) throw new Error("--openings: where whole.ts --keep wrote the trains");
    const units = unitsOf(armsOf());
    const rows: Row[] = [];
    const t0 = performance.now();
    let at = 0;
    await Promise.all(Array.from({ length: Math.min(units.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
      w.on("message", (rs: Row[] | "ready") => {
        if (rs !== "ready") {
          rows.push(...rs);
          const said = rs.map((r) => `${JSON.stringify(r)}\n`).join("");
          if (o.out === "-") process.stdout.write(said);
          else if (o.out !== undefined) appendFileSync(o.out, said);
        }
        const next = units.slice(at, (at += 8));
        w.postMessage(next.length === 0 ? null : next);
      });
      w.on("error", fail);
      w.on("exit", () => done());
    })));
    if (o.out !== "-") print(rows);
    console.error(`${rows.length} fights, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
} else {
  const play = await player();
  parentPort!.on("message", (us: Unit[] | null) => {
    if (us === null) parentPort!.close();
    else parentPort!.postMessage(us.map(play));
  });
  parentPort!.postMessage("ready");
}
