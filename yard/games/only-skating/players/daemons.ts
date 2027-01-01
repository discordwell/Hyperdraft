// What a debt to the gods comes to, counted (docs/yard/only-skating/daemons.md, 5): whole runs with no gift, with gifts as the player likes and
// with every gift, and what becomes of each debt in them; and what each of the gods' daemons, each mark and each of them beside a boss
// costs, over the same fight without him.
//
//   node games/only-skating/players/daemons.ts --runs 20 [--from 0] [--players ahead,genre] [--gifts none,likes,all] [--regular] [--limit 1500] --out runs.jsonl [--doors doors.jsonl]
//   node games/only-skating/players/daemons.ts --price doors.jsonl [--arms him,mark,gate] [--gods spin,hands] [--acts 1,2] [--part 0/4] [--as careful] [--held own|4] [--limit 200] --out price.jsonl
//   node games/only-skating/players/daemons.ts --read runs.jsonl ... | price.jsonl ...
//
// `--doors` keeps the run as it stands before each plain fight from an act's fifth row on, and before each boss. `--price` goes into that stop from
// there, owing nobody, and then once for each arm: the stop is his own, or under his mark, or he stands beside the boss. The
// run is the same and so are its dice, so the two differ by him alone. A fight given up after so many seconds of thinking is out of
// the page for every arm. Players are last-park.ts's; `--as` has one of them fight every door, whoever came to it,
// and with `--held` the debt is one taken with so many blessings held
// (`own`: as many as she brought into the act, and in every second run one more: how he really comes).

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, Difficulty, EventBlock, GameEvent, GameState, LogEntry, MapStop } from "../../../packages/core/src/index.ts";
import { LAST_STOP, compareRiskWrites, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { dealHis, hisStops } from "../mechanics/debt/road.ts";
import { debtRunOf } from "../mechanics/state.ts";
import type { Debt, DebtRun, DebtState, Kind } from "../mechanics/types.ts";
import { DEBT, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import { playerBy } from "./last-park.ts";

const TAKES = `mech:${DEBT}:take:`;
type Gifts = "none" | "likes" | "all";
/** What the stop a fight is fought at was to a debt. */
type Here = { readonly is: "him" | "mark" | "gate"; readonly god: Kind } | null;
/** Where a debt ended: beaten or sent home, on the road or at the gate; sold at The Bought; or the run with it. */
type End = "beaten road" | "beaten gate" | "sent road" | "sent gate" | "sold" | "lost";
type Owed = { readonly id: number; readonly act: number; readonly god: Kind; readonly gift: string | null; readonly row: number; readonly his: boolean; readonly marks: number; end: End | null };
/** One way on where a stop of his and another were both open: which, whether she went in, and the share of her health she had. */
type Way = { readonly act: number; readonly is: "him" | "mark"; readonly god: Kind; readonly went: boolean; readonly hp: number };
export type RunRow = {
  readonly player: string; readonly gifts: Gifts; readonly seed: number; readonly difficulty: Difficulty; readonly won: boolean; readonly given: boolean; readonly act: number; readonly secs: number;
  readonly offers: readonly number[];
  readonly fights: readonly { readonly act: number; readonly key: string; readonly hpIn: number; readonly hpOut: number; readonly turns: number; readonly here: Here; readonly his: number; readonly marked: number }[];
  readonly debts: readonly Owed[];
  readonly ways: readonly Way[];
  /** What took her last health, in a lost run. */
  readonly by: string | null;
};
export type Door = { readonly seed: number; readonly player: string; readonly difficulty: Difficulty; readonly act: number; readonly row: number; readonly boss: boolean; readonly stop: string; readonly state: GameState };
export type Priced = { readonly door: string; readonly player: string; readonly difficulty: Difficulty; readonly act: number; readonly row: number; readonly arm: string; readonly hpIn: number; readonly took: number; readonly dead: boolean; readonly turns: number; readonly sent: boolean;
  /** Sent home on a turn he did nothing yet; and her turns in which one of his acted. */
  readonly fresh: boolean; readonly acted: number;
  readonly his: number; readonly marked: number; readonly given: boolean; readonly secs: number };

const isBlock = (x: LogEntry): x is EventBlock => "block" in x;
const spent = (): number => process.threadCpuUsage().user / 1e6;

/** Which of these acted in a step. */
const actedIn = (entries: readonly LogEntry[], his: ReadonlySet<number>): boolean => entries.some((x) => isBlock(x) && (x.block === "enemyAct" ? x.actor !== undefined && his.has(x.actor as number) : actedIn(x.children, his)));

/** What took health from her in a step: of each loss the one it fell to, one of the gods' (`his`), the mark (`mark`), or another. */
function losses(state: GameState, entries: readonly LogEntry[]): readonly { readonly by: string; readonly n: number }[] {
  const debt = state.screen.screen === "encounter" ? (state.screen.enc.mech?.[DEBT] as unknown as DebtState | undefined) : undefined, his = new Set((debt?.standing ?? []).map((x) => x.uid));
  const out: { by: string; n: number }[] = [];
  let mark = false;
  const walk = (xs: readonly LogEntry[], who: string): void => {
    for (const x of xs) {
      if (isBlock(x)) walk(x.children, x.block === "enemyAct" ? (x.actor !== undefined && his.has(x.actor as number) ? "his" : x.label) : who);
      else {
        const e = x as GameEvent;
        if (e.e === "arrived" && state.screen.screen === "encounter" && debt?.here?.is === "him") his.add(e.enemy as number);
        if (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.mark) mark = true;
        else if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) {
          out.push({ by: mark ? "mark" : who, n: -e.delta });
          mark = false;
        }
      }
    }
  };
  walk(entries, "she or the place");
  return out;
}

/** The choice as the arm has it: no gift is ever there, or every one is taken. */
function narrowed(obs: ReturnType<typeof observe>, gifts: Gifts): ReturnType<typeof observe> {
  const takes = obs.legal.filter((l) => l.key.startsWith(TAKES));
  if (takes.length === 0 || gifts === "likes") return obs;
  return { ...obs, legal: gifts === "none" ? obs.legal.filter((l) => !takes.includes(l)) : [takes[0]!] };
}

const stopOf = (s: GameState, id: string): MapStop => s.run.map!.stops.find((x) => x.id === id)!;

/** One whole run, and the doors of it. */
function playRun(player: string, gifts: Gifts, n: number, difficulty: Difficulty, bot: Bot, limit: number, door: (d: Door) => void): RunRow {
  const t0 = spent();
  let state = newRun(game, { seed: seed(n), difficulty });
  bot.reset();
  const fights: { act: number; key: string; hpIn: number; hpOut: number; turns: number; here: Here; his: number; marked: number }[] = [], debts = new Map<number, Owed>(), ways: Way[] = [], offers: number[] = [];
  let open: (typeof fights)[number] | null = null, by: string | null = null, given = false, offered = "";
  for (let i = 0; i < 30_000 && state.screen.screen !== "over"; i++) {
    if (spent() - t0 > limit) { given = true; break; }
    const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
    if (enc !== null && open === null) {
      const here = (enc.mech?.[DEBT] as unknown as DebtState).here;
      open = { act: Number(state.run.act), key: enc.caseId as string, hpIn: state.run.hp, hpOut: 0, turns: 0, here: here === null ? null : { is: here.is, god: here.god }, his: 0, marked: 0 };
    }
    const seen = observe(game, state), at = `${state.run.act}:${state.run.map?.at}`;
    if (enc === null && offered !== at && seen.legal.some((l) => l.key.startsWith(TAKES))) { offers.push(Number(state.run.act)); offered = at; }
    const legal = legalAction(game, state, bot.decide(narrowed(seen, gifts), publicModel(game, state)).key);
    if (legal === null) throw new Error("the player chose what is not legal");
    const a = legal.action;
    if (a.t === "travel") {
      const his = hisStops(state.run), on = seen.legal.flatMap((l) => (l.action.t === "travel" ? [l.action.stop] : [])), to = stopOf(state, a.stop);
      for (const is of ["him", "mark"] as const) {
        const theirs = on.filter((id) => his.get(id)?.some((x) => x.is === is));
        if (theirs.length > 0 && theirs.length < on.length) ways.push({ act: Number(state.run.act), is, god: his.get(theirs[0]!)!.find((x) => x.is === is)!.god, went: theirs.includes(a.stop), hp: state.run.hp / state.run.maxHp });
      }
      const plain = game.content.map!.kinds[to.kind]?.does, boss = to.kind === LAST_STOP;
      if (Number(state.run.act) <= 3 && (boss || (to.row >= 4 && to.detour !== true && plain?.does === "fight" && plain.tier === "normal"))) door({ seed: n, player, difficulty, act: Number(state.run.act), row: to.row, boss, stop: a.stop, state });
    }
    if (a.t === "endTurn" && open !== null) open.turns = enc!.turn;
    const was = debtRunOf(state.run), before = state, r = step(game, state, a as Action, { events: true });
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
    const lost = losses(before, r.events as unknown as readonly LogEntry[]);
    if (open !== null) for (const x of lost) { if (x.by === "his") open.his += x.n; if (x.by === "mark") open.marked += x.n; }
    if (lost.length > 0) by = lost.at(-1)!.by;
    const now = debtRunOf(state.run);
    for (const d of now?.owed ?? []) if (!debts.has(d.id)) debts.set(d.id, { id: d.id, act: d.act, god: d.god, gift: d.blessing, row: state.run.map!.at === null ? -1 : stopOf(state, state.run.map!.at).row, his: d.road.his !== null, marks: d.road.marks.length, end: null });
    for (const id of now?.letGo ?? []) {
      const d = debts.get(id);
      if (d === undefined || d.end !== null || was?.letGo.includes(id) === true) continue;
      const where = open?.here?.is === "gate" ? "gate" : "road", freed = now!.freed.includes(id);
      d.end = open?.here?.is !== "gate" && open?.here?.is !== "him" ? "sold" : `${freed ? "sent" : "beaten"} ${where}`;
    }
    if (open !== null && state.screen.screen !== "encounter") {
      open.hpOut = Math.max(0, state.run.hp);
      fights.push(open);
      open = null;
    }
  }
  const over = state.screen.screen === "over" && (state.screen as { readonly result?: string }).result === "won";
  for (const d of debts.values()) if (d.end === null && !given) d.end = "lost";
  return { player, gifts, seed: n, difficulty, won: over, given, act: Number(state.run.act), secs: spent() - t0, offers, fights, debts: [...debts.values()], ways, by: over || given ? null : by };
}

// ---- what each costs --------------------------------------------------------------------------------------------------------

/** The door with one debt planted there: the stop is his own, or under his mark, or he is at the boss; `none`, she owes nobody. */
function planted(d: Door, arm: string, held: number): GameState {
  const state = structuredClone(d.state), r = state.run.mech![DEBT] as unknown as DebtRun, [is, god] = arm.split("-") as [string, Kind];
  const debt: Debt = { id: 900, god, blessing: null, act: d.act, from: "stash", road: { his: is === "him" ? d.stop : null, marks: is === "mark" ? [d.stop] : [] }, held };
  const debts: DebtRun = { ...r, owed: is === "none" ? [] : [debt] };
  state.run.mech = { ...state.run.mech, [DEBT]: debts as never };
  // What a real debt had dealt there goes, and what he drove out is there again.
  if (state.run.map?.dealt !== undefined) state.run.map.dealt = Object.fromEntries(Object.entries(state.run.map.dealt).filter(([, kase]) => !/^daemon_/.test(kase)));
  dealHis(game, state.run, debts);
  return state;
}

/** What she would have held as she took a blessing of this act: all she brought into it, and every second run one more. */
const heldBy = (d: Door): number => debtRunOf(d.state.run)!.blessings.filter((b) => b.act < d.act).length + (d.seed % 2);

function price(d: Door, arm: string, bot: Bot, limit: number, held: number | "own"): Priced {
  const t0 = spent();
  let state = planted(d, arm, held === "own" ? heldBy(d) : held), turns = 0, given = false, his = 0, marked = 0, acted = 0, fresh = false;
  bot.reset();
  const hpIn = state.run.hp, goes = step(game, state, { t: "travel", stop: d.stop } as Action);
  if (!goes.ok) throw new Error(`no way to ${d.stop}`);
  state = goes.state;
  for (let i = 0; i < 6000 && state.screen.screen === "encounter"; i++) {
    if (spent() - t0 > limit || state.screen.enc.turn > 40) { given = true; break; }
    turns = state.screen.enc.turn;
    const standing = (state.screen.enc.mech?.[DEBT] as unknown as DebtState | undefined)?.standing ?? [], waits = standing.length > 0 && standing.every((x) => x.from > turns), owed = debtRunOf(state.run)?.freed.includes(900) === true;
    const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    if (legal === null) throw new Error("the player chose what is not legal");
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error("a legal action was rejected");
    for (const x of losses(state, r.events as unknown as readonly LogEntry[])) { if (x.by === "his") his += x.n; if (x.by === "mark") marked += x.n; }
    if (actedIn(r.events as unknown as readonly LogEntry[], new Set(standing.map((x) => x.uid)))) acted++;
    state = r.state;
    if (!owed && debtRunOf(state.run)?.freed.includes(900) === true) fresh = waits;
  }
  const dead = state.run.hp <= 0 || state.screen.screen === "over";
  return { door: `${d.player}:${d.seed}:${d.act}:${d.stop}`, player: d.player, difficulty: d.difficulty, act: d.act, row: d.row, arm, hpIn, took: dead ? hpIn : hpIn - state.run.hp, dead, turns, sent: debtRunOf(state.run)?.freed.includes(900) === true, fresh, acted, his, marked, given, secs: spent() - t0 };
}

// ---- the page ------------------------------------------------------------------------------------------------------------------

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const of = (k: number, n: number): string => (n === 0 ? "-" : `${k}/${n} (${Math.round((100 * k) / n)}%)`);

export function runsPage(all: readonly RunRow[]): string {
  const out: string[] = [], rows = all.filter((r) => !all.some((x) => x.given && x.seed === r.seed && x.player === r.player && x.difficulty === r.difficulty));
  for (const k of [...new Set(rows.map((r) => `${r.player} ${r.difficulty}`))]) {
    const mine = rows.filter((r) => `${r.player} ${r.difficulty}` === k);
    out.push(`${k}: ${new Set(mine.map((r) => r.seed)).size} starts`);
    for (const g of ["none", "likes", "all"] as const) {
      const rs = mine.filter((r) => r.gifts === g);
      if (rs.length === 0) continue;
      const debts = rs.flatMap((r) => r.debts), ends = debts.filter((d) => d.act <= 3), by = (e: End): string => of(ends.filter((d) => d.end === e).length, ends.length), lost = rs.filter((r) => !r.won);
      out.push(`  gifts ${g}: won ${of(rs.filter((r) => r.won).length, rs.length)}; lost in Act ${[1, 2, 3, 4].map((a) => `${a}: ${lost.filter((r) => r.act === a).length}`).join(", ")}; gifts an act ${[1, 2, 3, 4].map((a) => (rs.filter((r) => r.act >= a).length === 0 ? "-" : (debts.filter((d) => d.act === a).length / rs.filter((r) => r.act >= a).length).toFixed(2))).join(", ")}`);
      if (debts.length === 0) continue;
      out.push(`    debts: beaten on the road ${by("beaten road")}, sent home there ${by("sent road")}; beaten at the boss ${by("beaten gate")}, sent home there ${by("sent gate")}; sold ${by("sold")}; the run with it ${by("lost")}`);
      out.push(`    last blow of a lost run: his ${of(lost.filter((r) => r.by === "his").length, lost.length)}, a mark's ${of(lost.filter((r) => r.by === "mark").length, lost.length)}`);
      for (const is of ["him", "mark"] as const) out.push(`    went in where ${is === "him" ? "his stop" : "a marked one"} and another were open: ${[1, 2, 3].map((a) => ((w) => `Act ${a} ${of(w.filter((x) => x.went).length, w.length)}`)(rs.flatMap((r) => r.ways).filter((w) => w.act === a && w.is === is))).join(", ")}`);
      const fights = rs.flatMap((r) => r.fights);
      for (const is of ["him", "mark", "gate"] as const) out.push(`    ${is}: ${[1, 2, 3].map((a) => ((f) => `Act ${a} ${f.length} fights, ${mean(f.map((x) => x.hpIn - x.hpOut)).toFixed(1)} health, ${mean(f.map((x) => x.turns)).toFixed(1)} turns, lost ${f.filter((x) => x.hpOut <= 0).length}`)(fights.filter((x) => x.act === a && x.here?.is === is))).join("; ")}`);
    }
  }
  const gone = all.filter((r) => r.given);
  if (gone.length > 0) out.push(`given up, and their starts out of the page: ${gone.map((r) => `${r.player}/${r.gifts}/${r.seed}`).join(", ")}`);
  return out.join("\n");
}

export function pricePage(all: readonly Priced[]): string {
  const given = new Set(all.filter((r) => r.given).map((r) => r.door)), rows = all.filter((r) => !given.has(r.door)), out: string[] = [];
  const none = new Map(rows.filter((r) => r.arm === "none").map((r) => [r.door, r]));
  for (const k of [...new Set(rows.map((r) => `${r.difficulty} Act ${r.act}`))].sort()) {
    const mine = rows.filter((r) => `${r.difficulty} Act ${r.act}` === k);
    for (const where of ["road", "boss"] as const) {
      const arms = ["him", "mark", "gate"].flatMap((a) => [a, ...KINDS.map((g) => `${a}-${g}`)]).filter((a) => (where === "boss") === a.startsWith("gate"));
      const base = [...new Set(mine.filter((r) => r.arm !== "none" && (where === "boss") === r.arm.startsWith("gate")).map((r) => r.door))].flatMap((d) => none.get(d) ?? []);
      if (base.length === 0) continue;
      out.push(`${k}, ${where}: without him ${base.length} doors, ${mean(base.map((r) => r.took)).toFixed(1)} health, ${mean(base.map((r) => r.turns)).toFixed(1)} turns, lost ${base.filter((r) => r.dead).length}`);
      for (const arm of arms) {
        const rs = mine.filter((r) => (r.arm === arm || r.arm.startsWith(`${arm}-`)) && none.has(r.door));
        if (rs.length === 0) continue;
        const more = rs.map((r) => r.took - none.get(r.door)!.took), sd = Math.sqrt(mean(more.map((x) => (x - mean(more)) ** 2)) / rs.length);
        out.push(`  ${arm.padEnd(11)} ${String(rs.length).padStart(4)}  ${mean(more) >= 0 ? "+" : ""}${mean(more).toFixed(1).padStart(4)} health (±${sd.toFixed(1)}), ${mean(rs.map((r) => r.turns - none.get(r.door)!.turns)).toFixed(1).padStart(4)} turns more, ${[...rs].map((r) => r.turns).sort((a, b) => a - b)[rs.length >> 1]} at the median, over nine in ${rs.filter((r) => r.turns > 9).length}, longest ${Math.max(...rs.map((r) => r.turns))}, lost ${of(rs.filter((r) => r.dead).length, rs.length)} where without him ${rs.filter((r) => none.get(r.door)!.dead).length}; sent home ${of(rs.filter((r) => r.sent).length, rs.length)}${rs.some((r) => r.acted === undefined) ? "" : `, ${rs.filter((r) => r.fresh).length} of them as he came; he acted in ${mean(rs.map((r) => r.acted)).toFixed(1)} turns, and in none of ${of(rs.filter((r) => r.acted === 0).length, rs.length)}`}; ${mean(rs.map((r) => r.his)).toFixed(1)} by his blows, ${mean(rs.map((r) => r.marked)).toFixed(1)} by the mark`);
      }
    }
  }
  if (given.size > 0) out.push(`given up, and out of the page: ${given.size} doors`);
  return out.join("\n");
}

const rowsIn = <T>(files: readonly string[]): T[] => files.flatMap((f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []));

// ---- the work --------------------------------------------------------------------------------------------------------------------

type Job = { readonly run: { readonly player: string; readonly gifts: Gifts; readonly seed: number } } | { readonly door: number; readonly arm: string };
type Told = { readonly row: RunRow | Priced; readonly doors: readonly Door[] };

if (!isMainThread && (workerData as { readonly daemons?: true } | null)?.daemons === true) {
  compareRiskWrites(false);
  const { doors: file, difficulty, limit, as, held } = workerData as { readonly doors: string | null; readonly difficulty: Difficulty; readonly limit: number; readonly as: string | null; readonly held: number | "own" }, doors = file === null ? [] : rowsIn<Door>([file]), bots = new Map<string, Bot>();
  const botOf = (name: string): Bot => bots.get(name) ?? (bots.set(name, playerBy(name)), bots.get(name)!);
  parentPort!.on("message", (j: Job) => {
    const kept: Door[] = [];
    const row = "run" in j ? playRun(j.run.player, j.run.gifts, j.run.seed, difficulty, botOf(j.run.player), limit, (d) => void kept.push(d)) : price(doors[j.door]!, j.arm, botOf(as ?? doors[j.door]!.player), limit, held);
    parentPort!.postMessage({ row, doors: kept } satisfies Told);
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/daemons.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined), list = (name: string, or: string): string[] => (arg(name) ?? or).split(",");
  const page = (files: readonly string[]): string => ((rows) => (rows.length === 0 ? "nothing kept" : "arm" in rows[0]! ? pricePage(rows as Priced[]) : runsPage(rows as RunRow[])))(rowsIn<RunRow | Priced>(files));
  if (process.argv.includes("--read")) console.log(page(process.argv.slice(process.argv.indexOf("--read") + 1)));
  else {
    const out = arg("--out")!, price = arg("--price"), had = rowsIn<RunRow | Priced>([out]), difficulty: Difficulty = process.argv.includes("--regular") ? "regular" : "hard";
    let jobs: Job[];
    if (price === undefined) {
      const done = new Set((had as RunRow[]).map((r) => `${r.player}:${r.gifts}:${r.seed}:${r.difficulty}`));
      jobs = seedsOf("dev", Number(arg("--runs") ?? 20), Number(arg("--from") ?? 0)).flatMap((n) => list("--players", "ahead").flatMap((player) => (list("--gifts", "none,likes,all") as Gifts[]).map((gifts) => ({ run: { player, gifts, seed: n } })))).filter((j) => !done.has(`${j.run.player}:${j.run.gifts}:${j.run.seed}:${difficulty}`));
    } else {
      const doors = rowsIn<Door>([price]), done = new Set((had as Priced[]).map((r) => `${r.door} ${r.arm}`)), arms = list("--arms", "him,mark,gate"), gods = list("--gods", KINDS.join(",")), acts = list("--acts", "1,2,3").map(Number), [part, parts] = (arg("--part") ?? "0/1").split("/").map(Number) as [number, number];
      jobs = doors.flatMap((d, door) => (!acts.includes(d.act) || door % parts !== part ? [] : ["none", ...arms.filter((a) => (a === "gate") === d.boss).flatMap((a) => gods.map((g) => `${a}-${g}`))].filter((arm, _, all) => all.length > 1 && !done.has(`${d.player}:${d.seed}:${d.act}:${d.stop} ${arm}`)).map((arm) => ({ door, arm }))));
    }
    await Promise.all(Array.from({ length: Math.min(Number(arg("--workers") ?? availableParallelism()), jobs.length) }, () => new Promise<void>((resolve, reject) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { daemons: true, doors: price ?? null, difficulty, as: arg("--as") ?? null, held: arg("--held") === "own" ? "own" : Number(arg("--held") ?? 0), limit: Number(arg("--limit") ?? (price === undefined ? 1500 : 200)) } });
      const next = (): void => { const j = jobs.shift(); if (j === undefined) void w.terminate().then(() => resolve()); else w.postMessage(j); };
      w.on("message", (t: Told) => {
        appendFileSync(out, `${JSON.stringify(t.row)}\n`);
        const keep = arg("--doors");
        if (keep !== undefined) for (const d of t.doors) appendFileSync(keep, `${JSON.stringify(d)}\n`);
        next();
      });
      w.on("error", reject);
      next();
    })));
    console.log(page([out]));
  }
}
