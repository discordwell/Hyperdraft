// Is it alive? Plays whole runs with the sim's players and prints what each card, the lever and the sight came to, so a
// card that never does anything shows. A rule can be dead three ways: what it does is nothing, nothing sets it off, or
// no player reaches it; a row of noughts says which half to look at.
//
//   node games/last-train/players/alive.ts [--runs 40] [--bot greedy|t2|both] [--threads 7] [--from 0] [--act 1|2|3]
//
// - Each run's deck is the starter and four kinds more, in turn, so every kind is held whatever the players would pick.
// - The sim's players do two things a person does not (`decide`): they take no card a fight pays, for the sim's price
//   table finds none of this game's worth a place, and they never set the sight, for the turn's search tries plays and
//   ends of turn and no act of a module's. Here a player takes the card the runs have seen least, and before it ends a
//   turn it sets the sight wherever the same search finds the turn's end worth more.
// - A kind no player laid is laid for them at the end, in one fight each (`laidFor`), so a carriage that does nothing is
//   told from one the players leave in the hand.
// - Every fourth run Daisy has ten times her health, for these players seldom see Act 3 without it: the cards and the
//   fights are read over all the runs, and the runs won are said apart.
// - The players decide on the game itself. Each step is played on a copy of the game that watches: a card's list of acts
//   notes who is doing them, and the fight is read between one act and the next, so what a carriage does as it hears
//   something is its own, as what it does in its turn is.

import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, CardDef, EncSim, Game, GameEvent, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cardId, caseDef, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot, T2Params } from "../../../packages/sim/src/index.ts";
import { T2_DEFAULTS, decisionCounter, flat, makeBot, publicModel, searchTurn } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FLAGGED } from "../content/foes.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, STARTER, card } from "../content/keys.ts";
import { ashIn } from "../mechanics/ash/cinders.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import type { CardData, TrainState } from "../mechanics/types.ts";
import { ASH, TRAIN, countOf } from "../mechanics/types.ts";
import { TURN_CAP, kindOf } from "./record.ts";

/** What a face did, summed: the foes' health it took, and what it gave. `fires`: the carriages it set off; `takenOff`: those it took off the train. */
const GAINS = ["dealt", "block", "heat", "cards", "energy", "cows", "lit", "flagged", "thrown", "burned", "fires", "takenOff"] as const;
type Gains = Record<(typeof GAINS)[number], number>;
const none = (): Gains => Object.fromEntries(GAINS.map((k) => [k, 0])) as Gains;

type Row = { offered: number; runs: number; played: number; coupled: number; activated: number; asCar: Gains; asPlayed: Gains };
const EAR_TAG = "ear_tag";
const ROWS: readonly string[] = [...CARD_KEYS, CINDER as string, EAR_TAG];

type Tally = {
  readonly cards: Record<string, Row>;
  readonly fights: { act: number; tier: string; fight: string; turns: number; won: boolean; hard: boolean; cows: number; wideAt: number[]; levers: { highball: number; wide: number } }[];
  readonly runs: { bot: string; hard: boolean; sturdy: boolean; won: boolean; acts: number; ms: number }[];
  sight: number;
  burnUps: number;
  burnDealt: number;
  cinders: number;
  alight: number;
  /** Fights that reached the most turns a fight is played for: counted as lost. */
  capped: number;
};
const fresh = (): Tally => ({ cards: Object.fromEntries(ROWS.map((k) => [k, { offered: 0, runs: 0, played: 0, coupled: 0, activated: 0, asCar: none(), asPlayed: none() }])), fights: [], runs: [], sight: 0, burnUps: 0, burnDealt: 0, cinders: 0, alight: 0, capped: 0 });

// ---- the game that watches ---------------------------------------------------------------------------------------------

/** The fight being stepped, who is doing acts in it, the inmost last, and what was read of it last. */
let live: EncSim | null = null;
const doing: Gains[] = [];
let last: Gains = none();

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

function readNow(es: EncSim): Gains {
  const s = es.enc.mech?.[TRAIN] as unknown as TrainState;
  const foes = es.enc.enemies;
  return {
    dealt: -sum(foes.map((e) => Math.max(0, e.hp))),
    block: es.enc.player.block,
    heat: s.heat,
    cards: countOf(s.turn, "drawnPast"),
    energy: es.enc.player.energy + s.next.energy,
    cows: sum(Object.values(s.cows)) + s.cab,
    lit: Object.keys(s.alight).length,
    flagged: sum(foes.map((e) => sum(Object.entries(e.statuses).map(([k, n]) => (k === FLAGGED ? Number(n) : 0))))),
    thrown: ashIn(es)?.thrown ?? 0,
    burned: 0,
    fires: sum(Object.values(s.run.fired)),
    takenOff: -Object.keys(s.cars).length,
  };
}

/** Reads the fight again: what grew since the last reading is the inmost face's. */
function settle(): void {
  if (live === null) return;
  const now = readNow(live);
  const by = doing.at(-1);
  if (by !== undefined) for (const k of GAINS) by[k] += Math.max(0, now[k] - last[k]);
  last = now;
}

/** A list of acts that notes whose they are while they are done. */
function watched<T>(acts: readonly T[], to: Gains): readonly T[] {
  const out = acts.map((a) => (typeof a === "object" && a !== null && (a as { readonly do?: string }).do === "on" ? { ...a, then: watched((a as unknown as { readonly then: readonly unknown[] }).then, to) } : a));
  Object.defineProperty(out, Symbol.iterator, {
    enumerable: false,
    value: function* (this: readonly T[]) {
      settle();
      doing.push(to);
      try {
        for (let i = 0; i < this.length; i++) {
          yield this[i]!;
          settle();
        }
      } finally {
        doing.pop();
      }
    },
  });
  return out;
}

/** The game with every card's faces watched, and the train noting the fight it is asked about. */
function watching(t: Tally): Game {
  const cards = Object.fromEntries(
    Object.entries(game.content.cards).map(([id, def]) => {
      const data = (def as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[TRAIN] as CardData | undefined;
      if (data === undefined) return [id, def];
      const row = t.cards[data.key]!;
      const mech = { [TRAIN]: { ...data, played: data.played.map((a) => watched(a, row.asPlayed)), coupled: data.coupled.map((a) => watched(a, row.asCar)) } };
      return [id, { ...def, mech } as unknown as CardDef];
    }),
  );
  const { defining, risk } = game.rules.mechanics!;
  /** A member that begins on a fight: that fight is the live one while it runs. */
  const on = <F extends (es: EncSim, ...rest: never[]) => unknown>(f: F): F =>
    ((es: EncSim, ...rest: never[]) => {
      const was = live;
      live = es;
      last = readNow(es);
      try {
        return f(es, ...rest);
      } finally {
        live = was;
      }
    }) as F;
  const d = defining!;
  const train = {
    ...d,
    hooks: { ...d.hooks, ...(Object.fromEntries((["afterDraw", "turnEnd"] as const).map((k) => [k, on(d.hooks![k] as never)])) as object) },
    cardOp: { ...d.cardOp!, apply: on(d.cardOp!.apply as never) },
    enemyOp: { ...d.enemyOp!, apply: on(d.enemyOp!.apply as never) },
    beforeBlock: on(d.beforeBlock as never),
    afterHit: on(d.afterHit as never),
    acts: { ...d.acts!, apply: on(d.acts!.apply as never) },
  } as unknown as Mechanic;
  return { ...game, content: { ...game.content, cards }, rules: { ...game.rules, mechanics: { defining: train, ...(risk === undefined ? {} : { risk }) } } };
}

// ---- a run ---------------------------------------------------------------------------------------------------------------

const NEW_KINDS = CARD_KEYS.filter((k) => !STARTER.includes(k));

/** The search a move of the sight is weighed by: the greedy player's, one step from the end of the turn. */
const AT_THE_END: T2Params = { ...T2_DEFAULTS, maxNodes: 1, chanceSamples: 0, beam: 1 };
const worthNow = (state: GameState): number => Math.max(...searchTurn(game, state, AT_THE_END, decisionCounter(AT_THE_END)).plans.map((p) => p.value));

/** What the player does: the sim's player's choice, but a card taken from a reward and the sight set before a turn ends. */
function decide(bot: Bot, t: Tally, state: GameState, lay: string | null): Action {
  const obs = observe(game, state);
  const model = publicModel(game, state);
  const seen = (a: Action): number => (a.t === "takeCard" ? t.cards[a.card as string]!.offered : 0);
  const cards = obs.legal.map((l) => l.action).filter((a) => a.t === "takeCard" && t.cards[a.card as string] !== undefined);
  if (cards.length > 0) {
    const least = cards.reduce((a, b) => (seen(b) < seen(a) ? b : a));
    if (least.t === "takeCard") t.cards[least.card as string]!.offered += 1;
    return least;
  }
  const chosen = legalAction(game, state, bot.decide(obs, model).key)!.action;
  if (chosen.t === "endTurn" && lay !== null) {
    // By turns the furthest back and the furthest forward, for some carriages act on the one ahead and some on the one behind.
    const laying = obs.legal.map((l) => l.action).filter((a) => a.t === "endTurn" && parsePayload(a.payload)!.lays.some((x) => kindOf(state.run, x.card) === lay));
    if (laying.length > 0) return laying.at(state.screen.screen === "encounter" && state.screen.enc.turn % 2 === 0 ? 0 : -1)!;
  }
  const aims = chosen.t === "endTurn" ? obs.legal.map((l) => l.action).filter((a) => a.t === "mech" && a.payload.startsWith("aim:")) : [];
  if (aims.length === 0) return chosen;
  const sample = model.sample(0);
  let best = { a: chosen, v: worthNow(sample) + 0.01 };
  for (const a of aims) {
    const aimed = step(game, sample, a);
    if (!aimed.ok) throw new Error("a move of the sight the list offers was refused");
    const v = worthNow(aimed.state);
    if (v > best.v) best = { a, v };
  }
  return best.a;
}

type Bots = readonly ("greedy" | "t2")[];

/** The nth run of the look: its difficulty, its player and its four kinds more. */
function playNth(t: Tally, watch: Game, n: number, bots: Bots, acts: number): void {
  const sturdy = n % 4 === 3;
  // The players by turns, but the runs that last are the first one's, the quicker.
  const bot = sturdy ? bots[0]! : bots[Math.floor(n / 2) % bots.length]!;
  playOne(t, watch, { n, hard: [1, 4, 6, 7].includes(n % 8), sturdy, bot, more: [0, 1, 2, 3].map((i) => NEW_KINDS[(4 * n + i) % NEW_KINDS.length]!), acts, fights: Infinity, lay: null });
}

/** One kind laid whenever it can be, over two fights, with what most kinds want beside it: Heat, and a Cinder. */
function laidFor(t: Tally, watch: Game, kind: string): void {
  playOne(t, watch, { n: 0, hard: false, sturdy: true, bot: "greedy", more: [kind, kind, "coal_shovel", "coal_shovel", "coal_shovel", "blowdown"] as CardKey[], acts: 1, fights: 2, lay: kind });
}

type One = { readonly n: number; readonly hard: boolean; readonly sturdy: boolean; readonly bot: Bots[number]; readonly more: readonly CardKey[]; readonly acts: number; readonly fights: number; readonly lay: string | null };

function playOne(t: Tally, watch: Game, { n, hard, sturdy, bot: kind, more, acts, fights, lay }: One): void {
  const bot = makeBot(game, { bot: kind });
  bot.reset();
  const deck = [...[...STARTER, ...more].map((k) => card(k)), ...(hard ? [cardId(EAR_TAG)] : [])].map((c) => ({ card: c, upgraded: false, tier: 0 }));
  const most = game.content.economy.maxHp;
  const started = performance.now();
  let state: GameState = newRun(game, { seed: seed(n + 1), difficulty: hard ? "hard" : "regular", deck });
  if (sturdy) state.run.hp = state.run.maxHp = most * 10;
  let cleared = 0;
  let fight: Tally["fights"][number] | null = null;
  const held = new Set<string>();
  for (let i = 0; i < 40_000 && state.screen.screen !== "over"; i++) {
    for (const c of Object.values(state.run.deck)) held.add(c.card as string);
    const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
    if (enc !== null) {
      const def = caseDef(game.content, enc.caseId);
      fight ??= { act: def.act, tier: def.tier, fight: enc.caseId as string, turns: 0, won: false, hard, cows: 0, wideAt: [], levers: { highball: 0, wide: 0 } };
      if (enc.turn > TURN_CAP) {
        t.fights.push(fight);
        t.capped += 1;
        break;
      }
      fight.turns = enc.turn;
    }
    const a = decide(bot, t, state, lay);
    if (enc !== null && fight !== null) {
      if (a.t === "play") {
        const row = t.cards[kindOf(state.run, a.card)];
        if (row !== undefined) row.played += 1;
      }
      if (a.t === "mech" && a.payload.startsWith("aim:")) t.sight += 1;
      const lever = a.t === "endTurn" ? parsePayload(a.payload)?.lever : undefined;
      if (lever === "highball" || lever === "wide") fight.levers[lever] += 1;
      if (lever === "wide") fight.wideAt.push(enc.turn);
    }
    const r = step(watch, state, a, { events: true });
    if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused`);
    const events = flat(r.events);
    hear(t, state, r.state, events);
    if (fight !== null) {
      const s = r.state.screen.screen === "encounter" ? (r.state.screen.enc.mech?.[TRAIN] as TrainState | undefined) : undefined;
      if (s !== undefined) fight.cows = Math.max(s.cab, ...Object.values(s.cows));
      const end = events.find((e): e is Extract<GameEvent, { e: "encounterEnded" }> => e.e === "encounterEnded");
      if (end !== undefined) {
        fight.won = end.result === "victory";
        if (fight.won && fight.tier === "boss") cleared += 1;
        t.fights.push(fight);
        fight = null;
      }
    }
    state = r.state;
    if (cleared >= acts || t.fights.length >= fights) break;
  }
  for (const k of held) if (t.cards[k] !== undefined) t.cards[k].runs += 1;
  t.runs.push({ bot: kind, hard, sturdy, won: cleared >= acts, acts: cleared, ms: performance.now() - started });
}

/** What a step's events say of the train: what coupled and activated, what burned. */
function hear(t: Tally, before: GameState, after: GameState, events: readonly GameEvent[]): void {
  let burning = false;
  const row = (uid: number | undefined): Row | undefined => (uid === undefined ? undefined : t.cards[kindOf(after.run.deck[uid as never] === undefined ? before.run : after.run, uid)]);
  for (const e of events) {
    if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 && burning) t.burnDealt -= e.delta;
    if (e.e !== "mech" || (e.by !== TRAIN && e.by !== ASH)) continue;
    if (e.by === ASH) continue;
    burning = e.ev === "burnUp";
    if (e.ev === "couple") row(e.about?.card)!.coupled += 1;
    if (e.ev === "firing") {
      row(e.about?.card)!.activated += 1;
      if (e.n === 1) t.alight += 1;
    }
    if (e.ev === "burnUp") t.burnUps += 1;
    if (e.ev === "burned") t.cinders += 1;
  }
}

// ---- the numbers ---------------------------------------------------------------------------------------------------------

function merge(all: readonly Tally[]): Tally {
  const out = fresh();
  for (const t of all) {
    for (const k of ROWS) {
      const [a, b] = [out.cards[k]!, t.cards[k]!];
      for (const x of ["offered", "runs", "played", "coupled", "activated"] as const) a[x] += b[x];
      for (const g of GAINS) {
        a.asCar[g] += b.asCar[g];
        a.asPlayed[g] += b.asPlayed[g];
      }
    }
    out.fights.push(...t.fights);
    out.runs.push(...t.runs);
    for (const x of ["sight", "burnUps", "burnDealt", "cinders", "alight", "capped"] as const) out[x] += t[x];
  }
  return out;
}

const mean = (xs: readonly number[]): string => (xs.length === 0 ? "-" : (sum(xs) / xs.length).toFixed(1));
const said = (g: Gains, n: number): string => GAINS.filter((k) => g[k] > 0).map((k) => `${k} ${(g[k] / Math.max(1, n)).toFixed(1)}`).join(", ") || "NOTHING";

function print(t: Tally): void {
  console.log("card               runs  played  coupled  activated  each activation; each play");
  for (const k of ROWS) {
    const r = t.cards[k]!;
    console.log(`${k.padEnd(18)} ${String(r.runs).padStart(4)} ${String(r.played).padStart(7)} ${String(r.coupled).padStart(8)} ${String(r.activated).padStart(10)}  ${said(r.asCar, r.activated)}; ${said(r.asPlayed, r.played)}`);
  }
  const pulls = t.fights.flatMap((f) => f.wideAt.map((at) => ({ f, later: f.turns - at })));
  const spread = [0, 1, 2, 3].map((n) => `${n === 3 ? "3 or more" : n}: ${pulls.filter((p) => (n === 3 ? p.later >= 3 : p.later === n)).length}`).join(", ");
  console.log(`\nWide open: pulled ${pulls.length} times in ${t.fights.filter((f) => f.wideAt.length > 0).length} of ${t.fights.length} fights; turns later the fight ended: ${spread} (mean ${mean(pulls.map((p) => p.later))}); those fights won: ${pulls.filter((p) => p.f.won).length} of ${pulls.length}`);
  if (t.capped > 0) console.log(`Fights left at turn ${TURN_CAP}, counted as lost: ${t.capped}.`);
  console.log(`Highballs at the turn's end: ${sum(t.fights.map((f) => f.levers.highball))}. The sight moved ${t.sight} times.`);
  console.log(`Burn-ups: ${t.burnUps}, for ${t.burnDealt} damage. Second activations for being alight: ${t.alight}. Cinders burned: ${t.cinders}.`);
  const herds = t.fights.map((f) => f.cows).filter((n) => n > 0).sort((a, b) => a - b);
  console.log(`Cows on one carriage at a fight's end: ${herds.length} fights had some, the median ${herds[Math.floor(herds.length / 2)] ?? 0}, one in ten over ${herds[Math.floor(herds.length * 0.9)] ?? 0}, the most ${herds.at(-1) ?? 0}${herds.length === 0 ? "" : ` (${t.fights.filter((f) => f.cows === herds.at(-1)).map((f) => `${f.fight}, ${f.turns} turns`)[0]})`}.`);
  for (const act of [1, 2, 3])
    for (const tier of ["normal", "elite", "boss"])
      for (const hard of [false, true]) {
        const fs = t.fights.filter((f) => f.act === act && f.tier === tier && f.hard === hard);
        if (fs.length > 0) console.log(`Act ${act} ${tier.padEnd(6)} ${hard ? "Hard   " : "Regular"}: ${String(fs.length).padStart(3)} fights, ${mean(fs.map((f) => f.turns))} turns (most ${Math.max(...fs.map((f) => f.turns))}), won ${fs.filter((f) => f.won).length}`);
      }
  for (const hard of [false, true])
    for (const sturdy of [false, true]) {
      const rs = t.runs.filter((r) => r.hard === hard && r.sturdy === sturdy);
      if (rs.length > 0) console.log(`Runs on ${hard ? "Hard" : "Regular"}${sturdy ? " at ten times her health" : ""}: ${rs.filter((r) => r.won).length} won of ${rs.length}; bosses beaten ${mean(rs.map((r) => r.acts))} a run; ${mean(rs.map((r) => r.ms / 1000))} s each`);
    }
}

type Job = { readonly bots: Bots; readonly acts: number };

if (isMainThread) {
  const { values: o } = parseArgs({ options: { runs: { type: "string", default: "40" }, bot: { type: "string", default: "greedy" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, from: { type: "string", default: "0" }, act: { type: "string", default: "3" } } });
  if (!["both", "greedy", "t2"].includes(o.bot)) throw new Error(`--bot is both, greedy or t2, not ${o.bot}`);
  const bots: Job["bots"] = o.bot === "both" ? ["greedy", "t2"] : [o.bot as "greedy" | "t2"];
  const started = performance.now();
  // Each thread asks for the next run as it ends one, for a run takes from ten seconds to a minute.
  let next = Number(o.from);
  const end = next + Number(o.runs);
  const done = await Promise.all(
    Array.from({ length: Number(o.threads) }, () =>
      new Promise<Tally>((ok, no) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { bots, acts: Number(o.act) } satisfies Job });
        w.on("message", (m: Tally | "next") => (m === "next" ? w.postMessage(next < end ? next++ : null) : ok(m)));
        w.once("error", no);
      }),
    ),
  );
  const all = merge(done);
  print(all);
  const left = CARD_KEYS.filter((k) => all.cards[k]!.activated === 0);
  if (left.length > 0) console.log("\nNo player had these activate; laid for them, over two fights:");
  for (const k of left) {
    const t = fresh();
    laidFor(t, watching(t), k);
    const r = t.cards[k]!;
    console.log(`${k.padEnd(18)} coupled ${r.coupled}, activated ${r.activated}, each activation ${said(r.asCar, r.activated)}`);
  }
  console.log(`${o.runs} runs in ${Math.round((performance.now() - started) / 1000)} s.`);
} else {
  const j = workerData as Job;
  const t = fresh();
  const watch = watching(t);
  const main = parentPort!;
  main.on("message", (n: number | null) => {
    if (n === null) {
      main.postMessage(t);
      main.close();
      return;
    }
    playNth(t, watch, n, j.bots, j.acts);
    main.postMessage("next");
  });
  main.postMessage("next");
}
