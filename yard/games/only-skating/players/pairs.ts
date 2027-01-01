// What each board part and each gift of the dark gods is worth alone, what every two of them are worth together and each
// with each card the game deals, and how soon a run holds both halves (docs/yard/only-skating/pairs.md).
//
//   node games/only-skating/players/pairs.ts --keep --out DIR [--players careful,spin] [--runs 4] [--from 100] [--workers 3]
//   node games/only-skating/players/pairs.ts --ones --out DIR [--rows 120] [--workers 3]
//   node games/only-skating/players/pairs.ts --screen --out DIR --fights 9000 [--workers 3]
//   node games/only-skating/players/pairs.ts --pairs a+b,c+d --out DIR [--rows 24] [--workers 3]
//   node games/only-skating/players/pairs.ts --pairs @FILE --rows 2 --of 16 --out DIR   (each pair in 2 of the first 16, or of those named `--of 4,17,60`, not the same 2)
//   node games/only-skating/players/pairs.ts --out DIR --read DIR/fights.jsonl [--two | --screened --top 100]
//   node games/only-skating/players/pairs.ts --held rows.jsonl --pairs a+b,c+d
//
// `--keep`: whole runs of players of rows.ts, and of each the ordinary fight of four moments kept as it stood before it began:
// early in Act 1 (the run's third fight or the next), Act 1's last before its boss, the middle one of Act 2, the middle
// one of Act 3.
//
// `--ones` and `--pairs`: a kept fight again with no part and no gift, then with one of them, then with both; the same foes
// and the same shuffles each time. A gift comes with no debt, so that it is the gift that is weighed. A card is dealt into her
// first hand, in the place of the first one there: a pair is what the two do when they meet.
//
// `--screen`: the pairs worth asking about, out of twelve thousand. Each fight has a handful of parts, gifts and cards drawn at
// random, so that one fight speaks for every two of them; what two are worth together is what the fights that had both saved
// over what the fights with each alone would say.
//
// `--tough 3,3,2,1.5`: how many times their health the foes have, by the four moments. At once, an ordinary fight; at so much,
// about what a boss of the time asks, where a pair that breaks the game shows and a fight won in two turns hides it.
//
// `--rider`: she rides on until a landing wins the fight, as a person with a long ride in mind does and this player never.
//
// `--deep`: the player thinks as long as in rows.ts, ten times `LIGHT`: for what makes a turn long, as more cards and more energy do.
//
// She comes to every fight whole, with `HEALTH`, so that what an arm saves is never cut off by her death.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, CardId, CardUid, GameEvent, GameState, LogEntry, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, compareRiskWrites, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CARD_KEYS, FIGHTS, PART_KEYS } from "../content/keys.ts";
import type { PartKey } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { BLESSINGS, DEBT, LINE, LINE_EV } from "../mechanics/types.ts";
import type { BlessingId, DebtRun, LineState } from "../mechanics/types.ts";
import { playerOf, readRuns } from "./rows.ts";
import type { Run } from "./rows.ts";

/** The parts whose rule is the run's (what a reward gives, where a road goes): no fight shows them. */
export const OF_THE_RUN: readonly string[] = PART_KEYS.filter((k) => PARTS[k].run !== undefined || k === "no_skating_sign" || k === "stencil" || k === "dumpster_key");
/** What is weighed in a fight: the parts and the gifts. */
export const THINGS: readonly string[] = [...PART_KEYS.filter((k) => !OF_THE_RUN.includes(k)), ...BLESSINGS];
/** The cards a reward, a boss or the shop deals. */
export const DEALT: readonly string[] = CARD_KEYS.filter((k) => ["common", "uncommon", "rare"].includes(POOL[k].rarity));
const isGift = (x: string): x is BlessingId => (BLESSINGS as readonly string[]).includes(x);
const isCard = (x: string): boolean => (CARD_KEYS as readonly string[]).includes(x);

/** The moments of a run a fight is kept from. */
export const MOMENTS = ["early Act 1", "end of Act 1", "Act 2", "Act 3"] as const;
type Moment = (typeof MOMENTS)[number];
/** Her health as every fight begins. */
const HEALTH = 200;
/** Her turn search, a tenth of the time of rows.ts's own: over the same fights it came out nearly the same. */
const LIGHT = ["--beam", "3", "--max-steps", "300"] as const;

type Kept = { readonly player: string; readonly seed: number; readonly moment: Moment; readonly fight: string; readonly before: GameState; readonly action: Action };
/** One fight with these things in her hands: the health it took, her turns, how often she rode on and spent Grip, and which parts did something. */
export type Fought = { readonly at: number; readonly with: readonly string[]; readonly took: number; readonly turns: number; readonly rides: number; readonly grips: number; readonly lost: boolean; readonly fired: readonly string[]; readonly ms: number };

const keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));

function choose(bot: Bot, state: GameState): Action {
  const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
  if (legal === null) throw new Error("the player chose what is not legal");
  return legal.action;
}

/** The most a rider rides on one line, and the health under which she lands. */
const RIDES = 4;
const LANDS_AT = 40;
/** What a rider does where she was about to land: ride on, until the landing would win the fight. The player looks a turn ahead and lands what she has, so what only a long ride shows (the Bald Grip Tape with a Grip every turn) she never finds. */
function ridesOn(s: GameState, a: Action): Action {
  if (a.t !== "endTurn" || s.screen.screen !== "encounter" || s.run.hp < LANDS_AT || ((s.screen.enc.mech![LINE] as unknown as LineState).ridden ?? 0) >= RIDES) return a;
  const ride = legalAction(game, s, "endTurn:ride");
  if (ride === null) return a;
  const landed = step(game, s, a, { events: false });
  return landed.ok && landed.state.screen.screen !== "encounter" ? a : ride.action;
}

/** The four fights of one run. */
function keep(player: string, runSeed: number): Kept[] {
  const bot = playerOf(player, LIGHT);
  bot.reset();
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  const plain: { readonly act: number; readonly n: number; readonly kept: Omit<Kept, "moment"> }[] = [];
  let n = 0;
  for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act <= 3; i++) {
    const action = choose(bot, state);
    const r = step(game, state, action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") {
      n++;
      const id = r.state.screen.enc.caseId as string;
      const fight = keyOf.get(id) ?? id;
      if (FIGHTS[fight]?.tier === "normal" && FIGHTS[fight]?.under !== true) plain.push({ act: r.state.run.act, n, kept: { player, seed: runSeed, fight, before: state, action } });
    }
    state = r.state;
  }
  const middle = <T>(xs: readonly T[]): T | undefined => xs[Math.floor(xs.length / 2)];
  const first = plain.filter((p) => p.act === 1);
  const early = first.find((p) => p.n >= 3);
  const late = first.at(-1);
  const at: readonly (readonly [Moment, (typeof plain)[number] | undefined])[] = [
    ["early Act 1", early],
    ["end of Act 1", late === early ? undefined : late],
    ["Act 2", middle(plain.filter((p) => p.act === 2))],
    ["Act 3", middle(plain.filter((p) => p.act === 3))],
  ];
  return at.flatMap(([moment, p]) => (p === undefined ? [] : [{ ...p.kept, moment }]));
}

const flat = (es: readonly LogEntry[]): GameEvent[] => es.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** What stands in an arm for all she came with, and before a thing of hers for that one gone. */
const OWN = "own";
const GONE = "-";
/** What she came to a kept fight with, parts and gifts. */
const ownOf = (kept: Kept): string[] => [...(kept.before.run.relics as readonly string[]), ...((kept.before.run.mech?.[DEBT] as unknown as DebtRun | null | undefined)?.blessings ?? []).map((b) => b.id)];
/** One thing more than she came with, or, of what she had, that one less. */
const asked = (kept: Kept, x: string): string[] => [OWN, ownOf(kept).includes(x) ? `${GONE}${x}` : x];

/** A kept fight begun with these on her board and from the gods: with all she came with (`own`), or with nothing else. */
export function begin(kept: Kept, arm: readonly string[], tough = 1): { readonly state: GameState; readonly events: readonly LogEntry[] } {
  const s = structuredClone(kept.before);
  const own = arm.includes(OWN);
  const gone = arm.filter((x) => x.startsWith(GONE)).map((x) => x.slice(1));
  const things = arm.filter((x) => x !== OWN && !x.startsWith(GONE));
  s.run.relics = [...(own ? s.run.relics.filter((r) => !gone.includes(r)) : []), ...things.filter((x) => !isGift(x) && !isCard(x)).map((x) => relicId(x) as RelicId)];
  s.run.maxHp = HEALTH;
  s.run.hp = HEALTH;
  s.run.gold = Math.max(s.run.gold, 0);
  const debt = s.run.mech?.[DEBT] as unknown as DebtRun | null | undefined;
  if (debt !== null && debt !== undefined) {
    if (!own) debt.owed = [];
    if (!own) debt.letGo = [];
    debt.blessings = own ? debt.blessings.filter((b) => !gone.includes(b.id)) : [];
  }
  const gifts = things.filter(isGift);
  if (gifts.length > 0) {
    if (debt === null || debt === undefined) throw new Error("a run without the gods' state");
    debt.blessings.push(...gifts.map((id, i) => ({ id, god: blessingDef(id).god, act: 1, debt: -1 - i })));
  }
  const cards = things.filter(isCard);
  const uids: number[] = [];
  for (const c of cards) {
    const uid = Math.max(0, ...Object.keys(s.run.deck).map(Number)) + 1000;
    const like = Object.values(s.run.deck)[0]!;
    s.run.deck[uid as unknown as CardUid] = { ...like, uid: uid as unknown as CardUid, card: cardId(c) as CardId, tier: 0, lifetime: "run" };
    uids.push(uid);
  }
  const r = step(game, s, kept.action);
  if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the fight did not begin");
  const out = structuredClone(r.state);
  if (out.screen.screen !== "encounter") throw new Error("the fight did not begin");
  for (const e of out.screen.enc.enemies) {
    e.hp = Math.round(e.hp * tough);
    e.maxHp = Math.round(e.maxHp * tough);
  }
  const { piles } = out.screen.enc;
  uids.forEach((uid, i) => {
    if (piles.hand.some((h) => (h.uid as number) === uid)) return;
    const to = piles.hand.findIndex((h, j) => j >= i && !uids.includes(h.uid as number));
    if (to < 0) return;
    const was = piles.hand[to]!.uid;
    for (const pile of [piles.window, piles.unseen, piles.discard]) {
      const from = pile.findIndex((u) => (u as number) === uid);
      if (from >= 0) {
        pile[from] = was;
        (piles.hand[to] as { uid: CardUid }).uid = uid as unknown as CardUid;
      }
    }
  });
  return { state: out, events: r.events };
}

const TURNS = 30;

export function fightOut(kept: Kept, at: number, things: readonly string[], bot: Bot, tough = 1, rider = false): Fought {
  const t0 = Date.now();
  const begun = begin(kept, things, tough);
  let s = begun.state;
  bot.reset();
  const fired = new Set<string>();
  let [turns, rides, grips] = [1, 0, 0];
  const hear = (es: readonly LogEntry[]): void => {
    for (const e of flat(es)) if (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.fired && e.about?.relic !== undefined && e.n > 0) fired.add(e.about.relic as string);
  };
  hear(begun.events);
  const grip = (g: GameState): number => (g.screen.screen === "encounter" ? (g.screen.enc.mech![LINE] as unknown as LineState).grip : 0);
  for (let i = 0; i < 3000 && s.screen.screen === "encounter" && turns <= TURNS; i++) {
    const chosen = choose(bot, s);
    const a = rider ? ridesOn(s, chosen) : chosen;
    const r = step(game, s, a);
    if (!r.ok) throw new Error("a legal action was rejected");
    hear(r.events);
    if (r.state.screen.screen === "encounter" && grip(r.state) < grip(s)) grips++;
    const turn = s.screen.enc.turn;
    s = r.state;
    // Under Double Set a landing leaves the turn hers.
    if (s.screen.screen === "encounter" && s.screen.enc.turn > turn) {
      turns++;
      if ((s.screen.enc.mech![LINE] as unknown as LineState).rode) rides++;
    }
  }
  const lost = s.screen.screen === "over" || s.screen.screen === "encounter";
  return { at, with: things, took: lost ? HEALTH : HEALTH - s.run.hp, turns, rides, grips, lost, fired: [...fired], ms: Date.now() - t0 };
}

// ---- reading ------------------------------------------------------------------------------------------------------------

const lines = <T>(f: string): T[] => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []);
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const se = (xs: readonly number[]): number => (xs.length < 2 ? 0 : Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1) / xs.length));

/** A number in [0, 1) that is always the same for the same words. */
function draw(...of: readonly (string | number)[]): number {
  let h = 2166136261;
  for (const c of of.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}

/** What a turn more in a fight is worth in her health, beside what it cost her in this one: a turn of a bare deck's costs it about this much. */
const TURN = 6;
/** What a fight cost her, in health. */
const cost = (f: Fought): number => f.took + TURN * f.turns;
const round = (n: number, d = 1): string => n.toFixed(d);

/** One thing alone, over the kept fights: in how many it did something, and what it was worth. */
export type Alone = { readonly thing: string; readonly fights: number; readonly did: number; readonly health: number; readonly turns: number; readonly worth: number; readonly se: number; readonly by: readonly { readonly did: number; readonly worth: number; readonly n: number }[]; readonly each: readonly (readonly [at: number, worth: number, did: boolean])[] };

/** Each thing beside the same fights without it: with all else she came with (`own`), or alone. */
export function aloneOf(fought: readonly Fought[], kept: readonly Kept[]): Alone[] {
  const own = fought.some((f) => f.with.includes(OWN));
  const base = new Map(fought.filter((f) => f.with.join() === (own ? OWN : "")).map((f) => [f.at, f]));
  const by = new Map<string, [at: number, health: number, turns: number, did: boolean][]>();
  for (const f of fought) {
    const [x] = f.with.filter((w) => w !== OWN);
    const without = base.get(f.at);
    if (x === undefined || without === undefined || f.with.length !== (own ? 2 : 1)) continue;
    // What she had is weighed by the fight without it.
    const thing = x.startsWith(GONE) ? x.slice(1) : x;
    const [w, o] = x.startsWith(GONE) ? [without, f] : [f, without];
    const differs = w.took !== o.took || w.turns !== o.turns;
    by.set(thing, [...(by.get(thing) ?? []), [f.at, o.took - w.took, o.turns - w.turns, w.fired.includes(thing) || (isGift(thing) && differs)]]);
  }
  const worthOf = (r: readonly [number, number, number, boolean]): number => r[1] + TURN * r[2];
  return [...by].map(([thing, rs]): Alone => ({
    thing,
    fights: rs.length,
    did: mean(rs.map((r) => (r[3] ? 1 : 0))),
    health: mean(rs.map((r) => r[1])),
    turns: mean(rs.map((r) => r[2])),
    worth: mean(rs.map(worthOf)),
    se: se(rs.map(worthOf)),
    by: MOMENTS.map((m) => {
      const at = rs.filter((r) => kept[r[0]]!.moment === m);
      return { did: mean(at.map((r) => (r[3] ? 1 : 0))), worth: mean(at.map(worthOf)), n: at.length };
    }),
    each: rs.map((r) => [r[0], worthOf(r), r[3]] as const),
  })).sort((a, b) => b.worth - a.worth);
}

export function pageOfAlone(rows: readonly Alone[]): string {
  return [
    "| | does something in | early Act 1 | end of Act 1 | Act 2 | Act 3 | health | turns | worth |",
    "|---|---|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${nameOf(r.thing)} | ${Math.round(100 * r.did)}% | ${r.by.map((b) => (b.n === 0 ? "" : `${Math.round(100 * b.did)}%, ${round(b.worth)}`)).join(" | ")} | ${round(r.health)} | ${round(r.turns, 2)} | ${round(r.worth)} +-${round(r.se)} |`),
  ].join("\n");
}

const nameOf = (x: string): string => (isGift(x) ? blessingDef(x).name : isCard(x) ? POOL[x as keyof typeof POOL].name : PARTS[x as PartKey].name);

/** Two together: what both saved beyond what each saved alone, in the same fights. What one alone only cost her counts as nothing: a pair is not good for making a bad card harmless. */
export type Pair = { readonly of: readonly [string, string]; readonly fights: number; readonly both: number; readonly alone: readonly [number, number]; readonly beyond: number; readonly se: number };
export function pairsOf(fought: readonly Fought[]): Pair[] {
  const at = new Map(fought.map((f) => [`${f.at}:${f.with.join("+")}`, f]));
  const by = new Map<string, (readonly [both: number, a: number, b: number])[]>();
  for (const f of fought) {
    if (f.with.length !== 2) continue;
    const [bare, a, b] = [at.get(`${f.at}:`), at.get(`${f.at}:${f.with[0]}`), at.get(`${f.at}:${f.with[1]}`)];
    if (bare === undefined || a === undefined || b === undefined) continue;
    by.set(f.with.join("+"), [...(by.get(f.with.join("+")) ?? []), [cost(bare) - cost(f), cost(bare) - cost(a), cost(bare) - cost(b)]]);
  }
  return [...by]
    .map(([k, rs]): Pair => {
      const [both, a, b] = [0, 1, 2].map((i) => mean(rs.map((r) => r[i]!))) as [number, number, number];
      const beyond = rs.map((r) => r[0] - (a > 0 ? r[1] : 0) - (b > 0 ? r[2] : 0));
      return { of: k.split("+") as [string, string], fights: rs.length, both, alone: [a, b], beyond: mean(beyond), se: se(beyond) };
    })
    .sort((x, y) => y.beyond - x.beyond);
}
export const pageOfPairs = (rows: readonly Pair[]): string =>
  ["| | both | the first alone | the second alone | beyond the two | fights |", "|---|---|---|---|---|---|", ...rows.map((r) => `| ${r.of.map(nameOf).join(" + ")} | ${round(r.both)} | ${round(r.alone[0])} | ${round(r.alone[1])} | ${round(r.beyond)} +-${round(r.se)} | ${r.fights} |`)].join("\n");

/** The screen read: every thing's own worth fitted over all the fights at once, and for each two what the fights with both cost less than the two worths say. A pair seen seldom is drawn towards nothing. */
export function screenOf(fought: readonly Fought[]): { readonly of: readonly [string, string]; readonly beyond: number; readonly n: number; readonly t: number }[] {
  const y = fought.map(cost);
  const rowMean = new Map<number, number>();
  const own = new Map<string, number>();
  const left = (i: number): number => y[i]! - (rowMean.get(fought[i]!.at) ?? 0) - fought[i]!.with.reduce((n, x) => n + (own.get(x) ?? 0), 0);
  const group = <K>(keys: (f: Fought) => readonly K[]): Map<K, number[]> => {
    const out = new Map<K, number[]>();
    fought.forEach((f, i) => keys(f).forEach((k) => (out.has(k) ? out.get(k)!.push(i) : out.set(k, [i]))));
    return out;
  };
  const [rows, things] = [group((f) => [f.at]), group((f) => f.with)];
  for (let pass = 0; pass < 30; pass++) {
    for (const [k, is] of rows) rowMean.set(k, (rowMean.get(k) ?? 0) + mean(is.map(left)));
    for (const [k, is] of things) own.set(k, (own.get(k) ?? 0) + mean(is.map(left)));
  }
  const spread = Math.sqrt(mean(y.map((_, i) => left(i) ** 2)));
  const pairs = group((f) => f.with.flatMap((a, i) => f.with.slice(i + 1).map((b) => (isCard(a) && isCard(b) ? "" : `${a}+${b}`))).filter((k) => k !== ""));
  return [...pairs].map(([k, is]) => ({ of: k.split("+") as [string, string], beyond: -mean(is.map(left)), n: is.length, t: (-mean(is.map(left)) * Math.sqrt(is.length)) / spread })).sort((a, b) => b.t - a.t);
}

/** `n` different ones of `all`, always the same for the same words. */
const some = (all: readonly string[], n: number, ...of: readonly (string | number)[]): string[] => [...all].map((x) => [x, draw(x, ...of)] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x);

/** The three moments a run is asked whether it holds both of a pair: as its third fight begins, as Act 1 ends (what its boss gave with it), and as Act 2 does. */
const BY = [
  { said: "by the third fight", so: (after: number, act: number): boolean => act === 1 && after <= 2 },
  { said: "by the end of Act 1", so: (_: number, act: number): boolean => act <= 1 },
  { said: "by the end of Act 2", so: (_: number, act: number): boolean => act <= 2 },
] as const;
/** Whether a run had a thing by a moment, whenever it let it go again. */
const had = (r: Run, what: string, by: (typeof BY)[number]): boolean => r.got!.some(([x, after, act]) => x === what && by.so(after, act));

/** Of these runs, the share that held both of each pair by each moment, and in the last line any of the pairs. */
export function pageOfHeld(runs: readonly Run[], pairs: readonly (readonly [string, string])[]): string {
  const known = runs.filter((r) => r.got !== undefined);
  const share = (so: (r: Run) => boolean): string => `${Math.round((100 * known.filter(so).length) / Math.max(1, known.length))}%`;
  const line = (name: string, of: readonly (readonly [string, string])[]): string => `| ${name} | ${BY.map((by) => share((r) => of.some(([a, b]) => had(r, a, by) && had(r, b, by)))).join(" | ")} |`;
  return [`| ${known.length} runs | ${BY.map((b) => b.said).join(" | ")} |`, "|---|---|---|---|", ...pairs.map((p) => line(p.map(nameOf).join(" + "), [p])), line("any of them", pairs)].join("\n");
}

type Job = { readonly do: "keep"; readonly player: string; readonly seed: number } | { readonly do: "fight"; readonly at: number; readonly things: readonly string[]; readonly tough: number; readonly rider: boolean };

if (!isMainThread && (workerData as { readonly pairs?: string } | null)?.pairs !== undefined) {
  compareRiskWrites(false);
  const dir = (workerData as { readonly pairs: string }).pairs;
  const careful = playerOf("careful", (workerData as { readonly deep: boolean }).deep ? [] : LIGHT);
  let kept: Kept[] | null = null;
  parentPort!.on("message", (j: Job) => {
    if (j.do === "keep") return parentPort!.postMessage(keep(j.player, j.seed));
    kept ??= lines<Kept>(join(dir, "kept.jsonl"));
    parentPort!.postMessage(fightOut(kept[j.at]!, j.at, j.things, careful, j.tough, j.rider));
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/pairs.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const dir = arg("--out") ?? "pairs";
  mkdirSync(dir, { recursive: true });
  const keptAt = join(dir, "kept.jsonl");
  const jobs: Job[] = [];
  const by = (arg("--tough") ?? "1").split(",").map(Number);
  const rider = process.argv.includes("--rider");
  const toughOf = (k: Kept): number => by[MOMENTS.indexOf(k.moment)] ?? by[0]!;
  if (process.argv.includes("--keep")) {
    const had = new Set(lines<Kept>(keptAt).map((k) => `${k.player}:${k.seed}`));
    for (const s of seedsOf("dev", Number(arg("--runs") ?? 4), Number(arg("--from") ?? 100))) for (const player of (arg("--players") ?? "careful").split(",")) if (!had.has(`${player}:${s}`)) jobs.push({ do: "keep", player, seed: s });
  }
  const out = join(dir, arg("--to") ?? (process.argv.includes("--screen") ? "screen.jsonl" : "fights.jsonl"));
  const kept = process.argv.includes("--keep") ? [] : lines<Kept>(keptAt);
  const rows = kept.map((k, at) => ({ at, k })).sort((a, b) => draw(a.at, "order") - draw(b.at, "order"));
  const of = arg("--of");
  const among = of?.includes(",") ? of.split(",").map((at) => ({ at: Number(at), k: kept[Number(at)]! })) : rows.slice(0, Number(of ?? rows.length));
  const pairs = process.argv.includes("--pairs") ? (arg("--pairs")!.startsWith("@") ? readFileSync(arg("--pairs")!.slice(1), "utf8").split("\n").filter((l) => l !== "") : arg("--pairs")!.split(",")).map((p) => p.split("+")) : [];
  const held = arg("--held");
  if (held !== undefined) console.log(pageOfHeld(readRuns(held.split(",")), pairs as [string, string][]));
  else if (process.argv.includes("--ones") || process.argv.includes("--pairs")) {
    const own = process.argv.includes("--own");
    const things = process.argv.includes("--ones") ? (arg("--things")?.split(",") ?? THINGS) : [...new Set(pairs.flat())];
    const armsOf = (k: Kept): readonly (readonly string[])[] => (own ? [[OWN], ...things.map((x) => asked(k, x))] : [[], ...things.map((x) => [x]), ...pairs]);
    const had = new Set(lines<Fought>(out).map((f) => `${f.at}:${f.with.join("+")}`));
    const ask = (at: number, things: readonly string[]): void => {
      const arm = `${at}:${things.join("+")}`;
      if (!had.has(arm)) had.add(arm), jobs.push({ do: "fight", at, things, tough: toughOf(kept[at]!), rider });
    };
    const n = Number(arg("--rows") ?? rows.length);
    if (of === undefined || process.argv.includes("--ones")) for (const { at, k } of among.slice(0, n)) for (const things of armsOf(k)) ask(at, things);
    else {
      for (const p of pairs) {
        const from = Math.floor(draw(p.join("+"), "from") * among.length);
        for (let i = 0; i < Math.min(n, among.length); i++) for (const things of [[], ...p.map((x) => [x]), p]) ask(among[(from + i) % among.length]!.at, things);
      }
    }
  }
  if (process.argv.includes("--screen")) {
    const done = lines<Fought>(out).length;
    for (let i = done; i < Number(arg("--fights") ?? 1000); i++) {
      const { at, k } = among[i % among.length]!;
      jobs.push({ do: "fight", at, things: [...some(THINGS, Number(arg("--things") ?? 4), i, "things"), ...some(DEALT, Number(arg("--cards") ?? 3), i, "cards")], tough: toughOf(k), rider });
    }
  }
  const until = Date.now() + 1000 * Number(arg("--seconds") ?? 1e9);
  const all = jobs.length;
  let done = 0;
  await Promise.all(
    Array.from({ length: Math.min(Number(arg("--workers") ?? 3), jobs.length) }, () => new Promise<void>((end, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { pairs: dir, deep: process.argv.includes("--deep") } });
      const next = (): void => {
        const j = Date.now() > until ? undefined : jobs.shift();
        if (j === undefined) void w.terminate().then(() => end());
        else w.postMessage(j);
      };
      w.on("message", (r: Kept[] | Fought) => {
        done++;
        if (Array.isArray(r)) for (const k of r) appendFileSync(keptAt, `${JSON.stringify(k)}\n`);
        else appendFileSync(out, `${JSON.stringify(r)}\n`);
        next();
      });
      w.on("error", fail);
      next();
    })),
  );
  if (all > 0) console.log(`${done} of ${all} done`);
  const read = arg("--read");
  if (read !== undefined) {
    const f = lines<Fought>(read);
    if (process.argv.includes("--screened")) console.log(screenOf(f).slice(0, Number(arg("--top") ?? 100)).map((p) => `${p.of.join("+")} ${round(p.beyond)} n${p.n} t${round(p.t)}`).join("\n"));
    else if (process.argv.includes("--two")) console.log(pageOfPairs(pairsOf(f)));
    else console.log(pageOfAlone(aloneOf(f, lines<Kept>(keptAt))));
  }
}
