// Whole runs by one of the sim's players, and what they come to: the runs won, what each kind of fight costs and how long it
// lasts, the lever, the biggest turns, each card's offers and what was done with it, and the money. What a target for the
// game's numbers is read against.
//
//   node games/last-train/players/whole.ts [--runs 40] [--from 0] [--bot greedy|t2] [--tuning core-ash] [--regular] [--threads 7]
//        [--with 'tuning.mech.train.highball=1'] [--foes 2e:hp=120,hits=130] [--out rows.jsonl] [--shy] [--sign fire,rest] [--guards] [--try MODULE] [--cards] [--fights]
//   node games/last-train/players/whole.ts --keep openings/ [--till 3] [--runs 40] [--from 0]
//   node games/last-train/players/whole.ts --openings openings/ --act 3 [--foes 3:hp=80,grow=200] [--give ash_pan,ram] [--till 3] [--runs 40] [--from 0]
//   node games/last-train/players/whole.ts --read rows.jsonl [--read more.jsonl] [--cards] [--fights]
//
// --keep also writes each run as it stands on Act 1's fifth day, as Acts 2 and 3 open and before each act's boss ("3b"), if
// it comes so far; --openings plays on from those of one act, so a change is read on the same trains again and again,
// without what came before, and --one ends a run with its first fight,
// and --room a3_mail puts that fight at the stop ahead of every one, so a room is read on all the same trains.
// --boss a2_town puts that boss at the end of its act, in whole runs and in kept ones; it may be given once for each act.
// --give puts these fittings and cards on every train as it opens, and --till 3 ends a run as Act 3 begins.
// One row a run goes to --out, and --read prints the same of rows already played. --cards and --fights add a line for each.
// --shy goes round Act 1's hard fights where there is a way, and --sign takes those of the Devil's offers.
// --guards plays a player who covers herself before she hits: a foe's health counts `GUARDS` of hers to her, not 0.6, so
// her fights last as long as a careful person's.
// --try plays the game a module's `tried(game)` makes of this one, to read a change before it is made (as opening.ts does).
// A fight's quiet turns are those after the last one that cost her health: how long it goes on with nothing left to ask.
// --foes plays an act's foes at a share of their numbers (scaled.ts). The nth run is the same start under every tuning.

import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, CaseId, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { caseDef, deckCards, legalAction, newRun, observe, seed, step, withNamedTuning } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { CARD_KEYS, FIGHTS } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { applySets, loadPack } from "./forks.ts";
import type { FightRecord } from "./record.ts";
import { given, playFight, trainRunOf } from "./record.ts";
import { scaled } from "./scaled.ts";

type Fight = Pick<FightRecord, "fight" | "act" | "tier" | "won" | "capped" | "hpStart" | "hpEnd" | "acts" | "turns" | "flatcars"> & { readonly deck: readonly string[] };
type Offer = { readonly offered: readonly string[]; readonly taken: string | null };
/** A stop's choices as they stood, and the one taken. */
type Choice = { readonly act: number; readonly ways: readonly { readonly payload: string; readonly worth: number }[]; readonly took: string };
/** An act's money: what came in and went out, what was left as the act ended or the run did, and what she paid for at its shops. */
type Purse = { readonly act: number; readonly earned: number; readonly spent: number; readonly left: number; readonly cards: number; readonly fittings: number; readonly removed: number; readonly sold: number };
/** A shop as the train stops there: her money, and what each of its fittings costs. */
type Shop = { readonly act: number; readonly money: number; readonly fittings: readonly number[] };
/** What an act of hers at a shop is counted as. */
const PAID_FOR: Readonly<Partial<Record<Action["t"], "cards" | "fittings" | "removed">>> = { buyCard: "cards", buyRelic: "fittings", removeCard: "removed" };
type Row = {
  readonly n: number; readonly tuning: string; readonly won: boolean; readonly act: number; readonly day: number; readonly fights: readonly Fight[]; readonly offers: readonly Offer[];
  readonly choices: readonly Choice[]; readonly earned: number; readonly spent: number; readonly left: number; readonly purse: readonly Purse[]; readonly shops: readonly Shop[]; readonly fittings: readonly string[]; readonly riders: readonly string[]; readonly cars: number;
};

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: {
    runs: { type: "string", default: "40" }, from: { type: "string", default: "0" }, bot: { type: "string", default: "greedy" }, tuning: { type: "string", default: "as-decided" }, regular: { type: "boolean", default: false },
    threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, with: { type: "string", multiple: true, default: [] }, foes: { type: "string", multiple: true, default: [] }, out: { type: "string" }, sign: { type: "string", default: "" }, shy: { type: "boolean", default: false }, guards: { type: "boolean", default: false }, try: { type: "string" }, keep: { type: "string" }, openings: { type: "string" }, give: { type: "string", default: "" }, till: { type: "string", default: "4" }, one: { type: "boolean", default: false }, room: { type: "string" }, boss: { type: "string", multiple: true, default: [] }, act: { type: "string", default: "3" }, read: { type: "string", multiple: true }, cards: { type: "boolean", default: false }, fights: { type: "boolean", default: false },
  },
});

const held = (s: GameState): string[] => deckCards(s.run).map((c) => `${c.card as string}${c.tier > 0 ? "+" : ""}`);

/** The Devil's offers the player takes whenever they are made, whatever they are worth to it. */
const signs = new Set(o.sign.split(",").map((k) => `road:${k}`));

/** The ways on without Act 1's hard fights, where there is another: how a player goes who will not risk one early. */
function shyOf<L extends { readonly action: Action }>(game: Game, s: GameState, legal: readonly L[]): readonly L[] {
  const hard = (l: L): boolean => {
    const to = l.action.t === "travel" ? l.action.stop : null;
    const does = game.content.map?.kinds[s.run.map?.stops.find((x) => x.id === to)?.kind ?? ""]?.does;
    return does?.does === "fight" && does.tier === "elite";
  };
  const ways = legal.filter((l) => !hard(l));
  return s.run.act === 1 && ways.some((l) => l.action.t === "travel") ? ways : legal;
}

/** Where a run's opening of an act is kept (--keep). */
const openingOf = (dir: string, act: number | string, n: number): string => `${dir}/${act}-${n}.json`;
/** A kept run with this fight at the stop ahead of it, whichever way it goes. */
function withRoom(s: GameState, fight: string): GameState {
  const map = s.run.map!;
  const stops = map.stops.map((x) => (x.id.replace(/[a-z]$/, "") === String(s.run.day) ? { ...x, kind: "fight", case: fight } : x));
  return { ...s, run: { ...s.run, map: { ...map, stops } } } as GameState;
}
/** The run with this boss at the end of its act, whoever it was dealt. */
function withBoss(game: Game, s: GameState, boss: string): GameState {
  const { id, act } = caseDef(game.content, boss as CaseId);
  const { places, last } = s.run.deal ?? { places: {}, last: [] };
  return { ...s, run: { ...s.run, deal: { ...s.run.deal, last, places: { ...places, [act]: { ...places[act], boss: id } } } } };
}
/** The day of Act 1 a run is kept on: its middle, with a first few cards taken and its hard fights still ahead. */
const MIDDLE = 5;

/** What a point of a foe's health is worth of Daisy's own to a player who guards herself (--guards). */
const GUARDS = 0.25;

function playNth(game: Game, n: number): Row {
  const bot = makeBot(game, { bot: o.bot as "greedy" | "t2", ...(o.guards ? { eval: { enemyHp: GUARDS } } : {}) });
  const seat = { game, bot };
  let s = o.openings === undefined ? newRun(game, { seed: seed(seedsOf("dev", 1, n)[0]!), difficulty: o.regular ? "regular" : "hard" }) : (JSON.parse(readFileSync(openingOf(o.openings, o.act, n), "utf8")) as GameState);
  let act = o.openings === undefined ? 0 : s.run.act;
  if (o.room !== undefined) s = withRoom(s, o.room);
  for (const boss of o.boss) s = withBoss(game, s, boss);
  s = given(game, s, o.give.split(",").filter((k) => k !== ""));
  bot.reset();
  const fights: Fight[] = [];
  const offers: Offer[] = [];
  const choices: Choice[] = [];
  const purse: { -readonly [K in keyof Purse]: number }[] = [];
  const shops: Shop[] = [];
  for (let i = 0; i < 20_000 && s.screen.screen !== "over"; i++) {
    if (o.keep !== undefined && s.run.act !== act && (s.run.act > 1 || s.run.day >= MIDDLE) && s.screen.screen !== "encounter") {
      act = s.run.act;
      writeFileSync(openingOf(o.keep, act, n), JSON.stringify(s));
    }
    if (s.run.act >= Number(o.till)) break;
    const money = s.run.gold;
    if (purse.at(-1)?.act !== s.run.act) purse.push({ act: s.run.act, earned: 0, spent: 0, left: money, cards: 0, fittings: 0, removed: 0, sold: 0 });
    const kept = purse.at(-1)!;
    if (s.screen.screen === "encounter") {
      const { record: r, end } = playFight(seat, s, { tag: "whole", deck: o.tuning, player: o.bot, seed: n }, { probe: false });
      fights.push({ fight: r.fight, act: r.act, tier: r.tier, won: r.won, capped: r.capped, hpStart: r.hpStart, hpEnd: r.hpEnd, acts: r.acts, turns: r.turns, flatcars: r.flatcars, deck: held(s) });
      s = end;
      if (r.capped || o.one) break;
    } else {
      const obs = observe(game, s);
      const signed = obs.legal.find((l) => l.action.t === "mech" && signs.has(l.action.payload));
      const { key } = signed ?? bot.decide(o.shy ? { ...obs, legal: shyOf(game, s, obs.legal) } : obs, publicModel(game, s));
      const { action } = legalAction(game, s, key)!;
      const offered = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [l.action.card as string] : []));
      if (offered.length > 0) offers.push({ offered, taken: action.t === "takeCard" ? (action.card as string) : null });
      if (action.t === "mech") {
        const hub = "hub" in obs.screen ? (obs.screen.hub ?? []) : [];
        choices.push({ act: s.run.act, took: action.payload, ways: obs.legal.flatMap((l) => (l.action.t === "mech" ? [{ payload: l.action.payload, worth: Math.round((hub.find((h) => h.key === l.key)?.worth ?? 0) * 10) / 10 }] : [])) });
      }
      const r = step(game, s, action);
      if (!r.ok) throw new Error(`${key} was refused`);
      if (r.state.screen.screen === "fence" && s.screen.screen !== "fence") shops.push({ act: r.state.run.act, money: r.state.run.gold, fittings: r.state.screen.stock.relics.map((x) => x.price) });
      const what = PAID_FOR[action.t] ?? (action.t === "mech" && action.payload.startsWith("road:sell/") ? "sold" : undefined);
      if (what !== undefined) kept[what] += 1;
      if (o.keep !== undefined && r.state.screen.screen === "encounter" && caseDef(game.content, r.state.screen.enc.caseId).tier === "boss") writeFileSync(openingOf(o.keep, `${s.run.act}b`, n), JSON.stringify(s));
      s = r.state;
    }
    const more = s.run.gold - money;
    if (more > 0) kept.earned += more;
    else kept.spent -= more;
    kept.left = s.run.gold;
  }
  const train = trainRunOf(s.run);
  const all = (k: "earned" | "spent"): number => purse.reduce((n, p) => n + p[k], 0);
  return { n, tuning: o.tuning, won: s.screen.screen === "over" && s.screen.result === "won", act: s.run.act, day: s.run.day, fights, offers, choices, earned: all("earned"), spent: all("spent"), left: s.run.gold, purse, shops, fittings: s.run.relics as readonly string[], riders: train?.riders ?? [], cars: train?.flatcars ?? 0 };
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const pct = (k: number, n: number): string => (n === 0 ? "  -" : `${String(Math.round((100 * k) / n)).padStart(3)}%`);
const lost = (f: Fight): number => (f.won ? f.hpStart - f.hpEnd : f.hpStart);
const TIERS = { normal: "plain", elite: "hard", boss: "boss" } as const;
/** The turns of a fight won that came after the last one that cost her health. */
const quiet = (f: Fight): number => f.turns.length - 1 - f.turns.findLastIndex((t, i) => (f.turns[i + 1]?.hp ?? f.hpEnd) < t.hp);
/** What the foes' hits brought a fight, and the share of it Block took; the worst tenth's health. */
function met(fs: readonly Fight[]): string {
  const [brought, blocked] = (["brought", "blocked"] as const).map((k) => mean(fs.map((f) => f.turns.reduce((n, t) => n + (t[k] ?? 0), 0)))) as [number, number];
  return `${brought.toFixed(1).padStart(5)} brought, ${blocked.toFixed(1)} blocked (${pct(blocked, brought).trim()})  one in ten ${fs.map(lost).sort((a, b) => a - b)[Math.floor(fs.length * 0.9)]} or more, none lost in ${pct(fs.filter((f) => lost(f) <= 0).length, fs.length).trim()}`;
}
/** A turn on which nothing is played and nothing laid. */
const idle = (t: Fight["turns"][number]): boolean => t.played === 0 && t.laid.length === 0;

function print(rows: readonly Row[]): void {
  const won = rows.filter((r) => r.won).length;
  const at = (act: number): string => String(rows.filter((r) => !r.won && r.act === act).length);
  console.log(`${rows.length} runs, ${won} won (${pct(won, rows.length).trim()}); lost in act 1: ${at(1)}, act 2: ${at(2)}, act 3: ${at(3)}; stood still: ${rows.filter((r) => r.fights.some((f) => f.capped)).length}`);
  const fights = rows.flatMap((r) => r.fights);
  console.log("act tier   fights  lost%  health  (p90)  turns  quiet   acts | wide in  on turn | highball in | lever only | idle");
  for (const act of [1, 2, 3])
    for (const tier of ["normal", "elite", "boss"] as const) {
      const fs = fights.filter((f) => f.act === act && f.tier === tier);
      if (fs.length === 0) continue;
      const turns = fs.flatMap((f) => f.turns);
      const wides = fs.flatMap((f) => f.turns.filter((t) => t.lever === "wide").map((t) => f.turns.length - t.turn));
      console.log(`${act}   ${TIERS[tier].padEnd(6)} ${String(fs.length).padStart(5)}  ${pct(fs.filter((f) => !f.won).length, fs.length)}  ${mean(fs.map(lost)).toFixed(1).padStart(6)}  ${String(fs.map(lost).sort((a, b) => a - b)[Math.floor(fs.length * 0.9)]).padStart(4)}   ${mean(fs.map((f) => f.turns.length)).toFixed(1).padStart(4)}   ${mean(fs.filter((f) => f.won).map(quiet)).toFixed(1).padStart(4)}   ${mean(fs.map((f) => f.acts ?? 0)).toFixed(1).padStart(4)}  |  ${pct(fs.filter((f) => f.turns.some((t) => t.lever === "wide")).length, fs.length)}    ${mean(wides).toFixed(1)} before the end | ${pct(fs.filter((f) => f.turns.some((t) => t.lever === "highball")).length, fs.length)} | ${pct(turns.filter((t) => idle(t) && t.lever !== "end").length, turns.length)} | ${pct(turns.filter(idle).length, turns.length)}`);
    }
  const big = rows.map((r) => Math.max(0, ...r.fights.flatMap((f) => f.turns.map((t) => t.dealt ?? 0))));
  console.log(`the biggest turn of a run: ${mean(big).toFixed(0)} on average, 300 or more in ${pct(big.filter((x) => x >= 300).length, big.length).trim()}, the most ${Math.max(...big)}`);
  console.log(`money a run: earned ${mean(rows.map((r) => r.earned)).toFixed(0)}, spent ${mean(rows.map((r) => r.spent)).toFixed(0)}, left ${mean(rows.map((r) => r.left)).toFixed(0)}`);
  for (const act of [1, 2, 3]) {
    const ps = rows.flatMap((r) => (r.purse ?? []).filter((p) => p.act === act));
    const of = (k: Exclude<keyof Purse, "act">): string => mean(ps.map((p) => p[k])).toFixed(1);
    if (ps.length > 0) console.log(`  act ${act}, ${ps.length} runs: earned ${of("earned")}, spent ${of("spent")}, left ${of("left")}; bought ${of("cards")} cards and ${of("fittings")} fittings, removed ${of("removed")}, sold ${of("sold")}`);
    const shops = rows.flatMap((r) => (r.shops ?? []).filter((x) => x.act === act));
    if (shops.length > 0) console.log(`    ${shops.length} shops, ${mean(shops.map((x) => x.money)).toFixed(1)} money as she stops there; a fitting she can pay in ${shops.filter((x) => x.fittings.some((p) => p <= x.money)).length}`);
  }
  const early = rows.map((r) => ({ r, hard: r.fights.filter((f) => f.act === 1 && f.tier === "elite").length }));
  console.log(`hard fights met in act 1, and the runs won: ${[0, 1, 2, 3].map((k) => { const xs = early.filter((e) => (k === 3 ? e.hard >= 3 : e.hard === k)); return `${k}: ${xs.filter((e) => e.r.won).length}/${xs.length}`; }).join(", ")}`);
  const bills = rows.flatMap((r) => r.choices).filter((c) => c.ways.some((w) => /^road:(siding|carriages|fire|shelf|rest)$/.test(w.payload)));
  const each = ["siding", "carriages", "fire", "shelf", "rest"].map((k) => { const xs = bills.flatMap((c) => c.ways.filter((w) => w.payload === `road:${k}`).map((w) => ({ w, took: c.took === w.payload }))); return `${k} ${xs.filter((x) => x.took).length}/${xs.length} (worth ${mean(xs.map((x) => x.w.worth)).toFixed(1)})`; });
  console.log(`the Devil's offers taken: ${each.join(", ")}`);
  if (o.fights) for (const f of [...new Set(fights.map((x) => x.fight))].sort()) {
    const fs = fights.filter((x) => x.fight === f);
    console.log(`  ${f.padEnd(16)}${TIERS[FIGHTS[f as FightKey].tier].padEnd(6)} ${String(fs.length).padStart(4)}  ${pct(fs.filter((x) => !x.won).length, fs.length)} lost  ${mean(fs.map(lost)).toFixed(1).padStart(5)} health  ${mean(fs.map((x) => x.turns.length)).toFixed(1)} turns, ${mean(fs.filter((x) => x.won).map(quiet)).toFixed(1)} quiet  ${mean(fs.map((x) => x.acts ?? 0)).toFixed(1)} acts  ${met(fs)}`);
  }
  if (!o.cards) return;
  // A card is used in a fight where it is played or laid, and coupled in one where it is laid.
  const plain = (k: string): string => k.replace("+", "");
  console.log("card                 offers taken | runs held, won | fights held  used  coupled, of those it is used in");
  const lines = CARD_KEYS.map((k) => {
    const inOffers = rows.flatMap((r) => r.offers).filter((x) => x.offered.includes(k));
    const holding = rows.filter((r) => r.fights.some((f) => f.deck.some((c) => plain(c) === k)));
    const fs = fights.filter((f) => f.deck.some((c) => plain(c) === k));
    const laid = fs.filter((f) => f.turns.some((t) => t.laid.includes(k)));
    const used = fs.filter((f) => f.turns.some((t) => t.laid.includes(k) || (t.cards ?? []).includes(k)));
    return { k, offers: inOffers.length, taken: inOffers.filter((x) => x.taken === k).length, holding: holding.length, won: holding.filter((r) => r.won).length, fs: fs.length, used: used.length, laid: laid.length };
  });
  for (const x of lines.sort((a, b) => b.taken / Math.max(1, b.offers) - a.taken / Math.max(1, a.offers)))
    console.log(`${x.k.padEnd(24)}${KINDS[x.k as CardKey].rarity.slice(0, 2)} ${String(x.offers).padStart(4)} ${pct(x.taken, x.offers)} | ${String(x.holding).padStart(3)} ${pct(x.won, x.holding)} | ${String(x.fs).padStart(4)} ${pct(x.used, x.fs)} ${pct(x.laid, x.used)}`);
  const real = lines.filter((x) => x.used >= 8);
  console.log(`coupled in 20 to 80% of the fights used in: ${real.filter((x) => x.laid >= 0.2 * x.used && x.laid <= 0.8 * x.used).length} of ${real.length}; taken over 60%: ${lines.filter((x) => x.offers >= 8 && x.taken > 0.6 * x.offers).map((x) => x.k).join(" ") || "none"}; under 8%: ${lines.filter((x) => x.offers >= 8 && x.taken < 0.08 * x.offers).map((x) => x.k).join(" ") || "none"}`);
}

if (isMainThread) {
  // The last line of a file still being written is not whole.
  if (o.read !== undefined) print(o.read.flatMap((f) => readFileSync(f, "utf8").split("\n").slice(0, -1).map((l) => JSON.parse(l) as Row)));
  else {
    if (o.keep !== undefined) mkdirSync(o.keep, { recursive: true });
    const wanted = (n: number): boolean => n >= Number(o.from) && n < Number(o.from) + Number(o.runs);
    const kept = o.openings === undefined ? null : readdirSync(o.openings).flatMap((f) => (f.startsWith(`${o.act}-`) ? [Number(f.slice(o.act.length + 1, -".json".length))] : []));
    const ns = (kept ?? Array.from({ length: Number(o.runs) }, (_, i) => Number(o.from) + i)).filter(wanted).sort((a, b) => a - b);
    let at = 0;
    const rows: Row[] = [];
    await Promise.all(Array.from({ length: Math.min(ns.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
      w.on("message", (r: Row | "ready") => {
        if (r !== "ready") {
          rows.push(r);
          if (o.out === "-") console.log(JSON.stringify(r));
          else if (o.out !== undefined) appendFileSync(o.out, `${JSON.stringify(r)}\n`);
        }
        w.postMessage(ns[at++] ?? null);
      });
      w.on("error", fail);
      w.on("exit", () => done());
    })));
    if (o.out !== "-") print(rows);
  }
} else {
  const sets = Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json]));
  const pack = await loadPack();
  const tried = o.try === undefined ? pack : ((await import(pathToFileURL(resolve(o.try)).href)) as { readonly tried: (g: Game) => Game }).tried(pack);
  const game = o.foes.reduce(scaled, applySets(withNamedTuning(tried, o.tuning), sets, "--with"));
  parentPort!.on("message", (n: number | null) => {
    if (n === null) parentPort!.close();
    else parentPort!.postMessage(playNth(game, n));
  });
  parentPort!.postMessage("ready");
}
