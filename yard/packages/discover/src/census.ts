// What a card is worth in whole runs, and what a place in the deck costs (ledger LN79, LN81, LN85, LN86, LN88; the owner,
// 2026-12-10: "it's still not doing that much and it's taking up space. Something that's taking up space is not great";
// "maybe that card needs retuning or, more importantly, maybe you should figure out why it's bad").
//
// Whole runs on one difficulty, every arm on the same seeds, so two arms pair run by run. An arm is a deck (the starter
// with cards added at the tier a found card arrives at), a way of taking cards between fights, and the cards kept out of
// any rule that deals cards first. Three arms make a card's numbers: the deck; the deck and the card; the deck and a
// card that is never played (a junk card the census adds to the content, which no module names). Pay is the second
// less the third, the price of a place the first less the third.
//
// A rule that deals cards first is read from the engine, not named: every module's `init` runs on a draw pile it may
// reorder before the first hand, and a wrapper here sees which cards it moved up. Kept out, a card's uids leave the
// pile before the rule runs and come back at the shuffle's place after it, so the rule deals as if the card were not
// there and the card is dealt as any other.
//
// A run's score is the fights it won and the health it ended with, as a share of its most: runs won where nearly
// every run is won or nearly every run lost would not show a card's pay. Runs won are kept beside it.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import type { Action, ActionKey, CardDef, CardId, CardUid, Difficulty, Game, GameState, Mechanic } from "@yard/core";
import { legalAction, newRun, observe, passPay, seed as toSeed, step } from "@yard/core";
import type { Bot, BotSpec, GameRef } from "@yard/sim";
import { RUN_WEIGHTS, flat, hpAfterFight, makeBot, moneyInHealth, publicModel } from "@yard/sim";
import { loadGame } from "./game.ts";
import { itemsOf } from "./harvest.ts";
import type { Est } from "./stats.ts";
import { paired, rng } from "./stats.ts";

// ---- the arms ---------------------------------------------------------------------------------------------------------

/** The card the census puts in a card's place: junk, never played, named by no module. */
export const CENSUS_DEAD = "census_dead";

/**
 * How an arm takes cards between fights. `none` takes no card (a reward is skipped, the shop's cards are not bought);
 * `first` takes the first card of every reward; `random` one of every reward's cards, drawn from the run's seed; a
 * `table` the offered card of the highest worth above what passing pays, else skips; `own` leaves every choice to the player. Every
 * drafter but `own` buys no card at the shop and removes none: the deck changes only as the drafter says.
 */
export type Drafter = "none" | "first" | "random" | "own" | { readonly table: Readonly<Record<string, number>> };

export type CensusArm = {
  /** Unique in a measure: what the result and the cache name it by. */
  readonly id: string;
  /** The player's name in the measure's list of players. */
  readonly player: string;
  /** Cards put in the starter, at the tier a found card arrives at. */
  readonly added: readonly string[];
  readonly draft: Drafter;
  /** Cards kept out of every rule that deals cards first. */
  readonly dealAny: readonly string[];
  /** One of the parts a game states (CensusParts), played on the card it names. */
  readonly part?: { readonly name: CensusPart; readonly card: string };
};

/**
 * The parts of a card's pay only its game can make (the second game's WHY, part 3: the dud reader's switches): the card
 * taking no place on the game's board (`beside`: laid, it stands beside the row and holds no place), and the card silent
 * to the game's risk module (`silent`). Each is the game changed for that one card, its id kept. A game states them in
 * `games/<id>/players/census.ts`, exported as `censusParts`; a part a game does not state is not read.
 */
export type CensusPart = "beside" | "silent";
export type CensusParts = { readonly [K in CensusPart]?: (game: Game, card: string) => Game };

export type CensusJob = {
  readonly game: GameRef;
  readonly bot: BotSpec;
  readonly difficulty: Difficulty;
  readonly arm: CensusArm;
  readonly seeds: readonly number[];
  /** The starter's engine: the cards that count or lift others; a turn whose hand and standing cards hold them all "meets". */
  readonly engine: readonly string[];
  /** The file that states the game's parts (CensusParts), for an arm that plays one. */
  readonly parts?: string;
};

/** At an act's end: raises (tiers over the starting tier, summed over the deck), gold, health, and the fights won so far. */
export type ActEnd = { readonly act: number; readonly raises: number; readonly gold: number; readonly hp: number; readonly maxHp: number; readonly fights: number };

export type CensusRun = {
  readonly seed: number;
  readonly result: "won" | "lost" | "capped";
  /** The act the run ended in. */
  readonly act: number;
  /** Fights won. */
  readonly fights: number;
  /** Fights won and the health left at the run's end as a share of the most (0 for a lost run). */
  readonly score: number;
  readonly acts: readonly ActEnd[];
  /** The acts whose boss fight was won. */
  readonly bosses: readonly number[];
};

/** An arm's readings beside its runs, summed over its fights. */
export type ArmAgg = {
  readonly fights: number;
  /** By card id: fights whose first hand held the card, and the fights an even deal would give it (a sum of chances). */
  readonly first: Readonly<Record<string, { readonly with: number; readonly even: number }>>;
  /** Health taken off foes on each player turn (index 0 is turn 1), summed, and the fights that reached the turn. */
  readonly dealt: readonly number[];
  readonly reach: readonly number[];
  /** Fights by their length in player turns (index 0 is one turn). */
  readonly lengths: readonly number[];
  /** The cards a rule that deals cards first moved up, by id, in fights; and the fights such a rule reordered. */
  readonly movedUp: Readonly<Record<string, number>>;
  readonly reorders: number;
  /** Player turns, and those whose hand and standing cards held the whole engine, by act. */
  readonly meet: readonly { readonly act: number; readonly turns: number; readonly met: number }[];
  /**
   * The health a fight cost, as a share of the player's most, summed by the fight's place in its run (index 0 is each
   * run's first fight), and the fights summed (the cruise reading, src/cruise.ts: once a pick carries a run, its later
   * fights cost a small share of its first). Absent in a result read before 2026-12-14.
   */
  readonly cost?: readonly number[];
  readonly costFights?: readonly number[];
};

export type CensusChunk = { readonly runs: readonly CensusRun[]; readonly agg: ArmAgg };

export const emptyAgg = (): ArmAgg => ({ fights: 0, first: {}, dealt: [], reach: [], lengths: [], movedUp: {}, reorders: 0, meet: [], cost: [], costFights: [] });

/** Two arms' readings summed. */
export function mergeAgg(a: ArmAgg, b: ArmAgg): ArmAgg {
  const add = (x: readonly number[], y: readonly number[]): number[] => Array.from({ length: Math.max(x.length, y.length) }, (_, i) => (x[i] ?? 0) + (y[i] ?? 0));
  const moved: Record<string, number> = { ...a.movedUp };
  for (const [k, v] of Object.entries(b.movedUp)) moved[k] = (moved[k] ?? 0) + v;
  const first: Record<string, { with: number; even: number }> = { ...a.first };
  for (const [k, v] of Object.entries(b.first)) first[k] = { with: (first[k]?.with ?? 0) + v.with, even: Math.round(((first[k]?.even ?? 0) + v.even) * 1000) / 1000 };
  const meet = new Map<number, { act: number; turns: number; met: number }>();
  for (const m of [...a.meet, ...b.meet]) {
    const t = meet.get(m.act) ?? { act: m.act, turns: 0, met: 0 };
    t.turns += m.turns;
    t.met += m.met;
    meet.set(m.act, t);
  }
  return {
    fights: a.fights + b.fights,
    first,
    dealt: add(a.dealt, b.dealt),
    reach: add(a.reach, b.reach),
    lengths: add(a.lengths, b.lengths),
    movedUp: moved,
    reorders: a.reorders + b.reorders,
    meet: [...meet.values()].sort((x, y) => x.act - y.act),
    cost: add(a.cost ?? [], b.cost ?? []).map((x) => Math.round(x * 1000) / 1000),
    costFights: add(a.costFights ?? [], b.costFights ?? []),
  };
}

// ---- the game an arm plays --------------------------------------------------------------------------------------------

/** The game with the census's dead card in its content. */
export function withDead(game: Game): Game {
  if ((game.content.cards as Record<string, CardDef>)[CENSUS_DEAD] !== undefined) return game;
  const dead: CardDef = { type: "junk", id: CENSUS_DEAD as CardId, name: "Nothing", rarity: "special", leaves: "never" };
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [CENSUS_DEAD]: dead } as Game["content"]["cards"] } };
}

/** What the first-hand rules did in the fights this thread opened since the last read: the cards each moved up. */
const moves: string[][] = [];

/**
 * Each module's `init` wrapped: the cards in `keep` leave the draw pile before it runs and come back at the shuffle's
 * place after it; the cards it moved up are written down.
 */
export function dealShaped(game: Game, keep: ReadonlySet<string>): Game {
  const wrap = (m: Mechanic | undefined): Mechanic | undefined => {
    const init = m?.init;
    if (m === undefined || init === undefined) return m;
    return {
      ...m,
      init: (es, run) => {
        const piles = es.enc.piles as { unseen: CardUid[] };
        const cardOf = (u: CardUid): string => es.run.deck[u]?.card ?? "";
        const shuffled = [...piles.unseen];
        const held = shuffled.flatMap((u, i) => (keep.has(cardOf(u)) ? [[u, i] as const] : []));
        const rest = shuffled.filter((u) => !keep.has(cardOf(u)));
        piles.unseen = rest;
        const s = init(es, run);
        const after = [...piles.unseen];
        const at = new Map(rest.map((u, i) => [u, i] as const));
        const up = after.flatMap((u, i) => ((at.get(u) ?? i) > i ? [cardOf(u)] : []));
        if (up.length > 0) moves.push(up);
        for (const [u, i] of held) after.splice(Math.min(i, after.length), 0, u);
        piles.unseen = after;
        return s;
      },
    };
  };
  const { defining, risk } = game.rules.mechanics;
  const mechanics = { defining: wrap(defining)!, ...(risk === undefined ? {} : { risk: wrap(risk)! }) };
  return { ...game, rules: { ...game.rules, mechanics } };
}

// ---- one run ------------------------------------------------------------------------------------------------------------

/** Steps a run may take before it counts as capped. */
export const CENSUS_CAP = 40_000;

/**
 * Player turns a fight may last before the run counts as capped: a stall, not a loss (the second game's WHY ask 10: a
 * player waited 57 Works because its leaf priced the next wave lower while it waited). Fights the census has read end
 * well under it; a run past it would otherwise spend the step cap one slow search at a time.
 */
export const CENSUS_FIGHT_TURNS = 100;

const starterTierOf = (game: Game): number => game.content.tuning.starterTier ?? 0;

/** The starting deck: the game's own (Hard's junk included) with `added` after it, every card at the starter's tier. */
export function censusDeck(game: Game, difficulty: Difficulty, added: readonly string[]): { card: CardId; upgraded: boolean; tier: number }[] {
  const t = starterTierOf(game);
  const c = game.content;
  return [...c.starterDeck.map((card) => ({ card, upgraded: false, tier: t })), ...(difficulty === "hard" ? [{ card: c.hardJunk, upgraded: false, tier: 0 }] : []), ...added.map((card) => ({ card: card as CardId, upgraded: false, tier: t }))];
}

/** What passing the open card pays (core `passPay`), in the score's unit: a point of health is its share of the most, the money at the run policy's rate. */
function passed(game: Game, { screen, run }: GameState): number {
  const pay = screen.screen === "reward" && screen.queue[0] !== undefined ? passPay(game, run, screen.queue[0]) : null;
  return pay === null ? 0 : (pay.health + pay.gold * moneyInHealth(RUN_WEIGHTS, run.maxHp)) / run.maxHp;
}

/** The drafter's action on a card reward, or null to leave it to the player. `own` is the player's choice. */
function drafted(game: Game, state: GameState, legal: readonly { readonly key: ActionKey; readonly action: Action }[], draft: Drafter, pick: () => number): ActionKey | null {
  if (draft === "own") return null;
  const takes = legal.filter((l) => l.action.t === "takeCard");
  const skip = legal.find((l) => l.action.t === "skipCard");
  if (draft === "none") return skip?.key ?? null;
  if (draft === "first") return takes[0]?.key ?? skip?.key ?? null;
  if (draft === "random") return takes.length === 0 ? (skip?.key ?? null) : takes[Math.floor(pick() * takes.length)]!.key;
  const { table } = draft;
  // A card with a partner is worth both its cards; a card the table does not hold adds nothing beside one it does.
  const worth = (action: Action): number => {
    const read = itemsOf(game, state, action).flatMap((i) => table[i] ?? []);
    return read.length === 0 ? -Infinity : read.reduce((n, v) => n + v, 0);
  };
  const best = takes.map((l) => ({ l, v: worth(l.action) })).sort((a, b) => b.v - a.v)[0];
  return best !== undefined && best.v > passed(game, state) ? best.l.key : (skip?.key ?? null);
}

type Tally = { fights: number; first: Record<string, { with: number; even: number }>; dealt: number[]; reach: number[]; lengths: number[]; movedUp: Record<string, number>; reorders: number; meet: Map<number, { act: number; turns: number; met: number }>; cost: number[]; costFights: number[] };

/** Plays one run of an arm and adds what its fights showed to `t`. */
/** The chance that a hand of `h` dealt evenly from `n` cards holds at least one of `k` copies. */
export function evenChance(n: number, k: number, h: number): number {
  if (k <= 0 || h <= 0 || n <= 0) return 0;
  let none = 1;
  for (let i = 0; i < Math.min(h, n); i++) none *= Math.max(0, n - k - i) / (n - i);
  return 1 - none;
}

export function playCensusRun(game: Game, bot: Bot, job: Pick<CensusJob, "difficulty" | "arm" | "engine">, s: number, t: Tally): CensusRun {
  // The run opens inside its first fight, so a first-hand rule has already dealt once by the time newRun returns.
  moves.length = 0;
  let state = newRun(game, { seed: toSeed(s), difficulty: job.difficulty, deck: censusDeck(game, job.difficulty, job.arm.added) });
  bot.reset();
  const pick = rng(s ^ 0x5eed);
  const base = starterTierOf(game);
  const acts: ActEnd[] = [];
  const bosses: number[] = [];
  const engine = new Set(job.engine);
  let fights = 0;
  let turn = 0;
  let dealt: number[] = [];
  let result: CensusRun["result"] = "capped";
  // The cards the arm added are the deck's last uids: their own raises are not the run fed (LN81), so they are not counted.
  const uids = Object.values(state.run.deck).map((c) => c.uid as number).sort((a, b) => a - b);
  const added = new Set(job.arm.added.length === 0 ? [] : uids.slice(-job.arm.added.length));
  const actEnd = (st: GameState): ActEnd => ({
    act: st.run.act,
    raises: Object.values(st.run.deck).reduce((n, c) => n + (added.has(c.uid as number) ? 0 : Math.max(0, c.tier - base)), 0),
    gold: st.run.gold,
    hp: st.run.hp,
    maxHp: st.run.maxHp,
    fights,
  });
  let encKey: string | null = null;
  let hpStart = 0;
  let fightNo = 0;
  const opened = (st: GameState): void => {
    if (st.screen.screen !== "encounter") {
      encKey = null;
      return;
    }
    if (st.screen.enc.key === encKey) return;
    encKey = st.screen.enc.key;
    hpStart = st.run.hp;
    turn = 0;
    dealt = [];
    for (const up of moves.splice(0)) {
      t.reorders++;
      for (const c of new Set(up)) t.movedUp[c] = (t.movedUp[c] ?? 0) + 1;
    }
    // Every card's place in the first hand, against an even deal of a hand that size from the cards in the piles.
    const piles = st.screen.enc.piles;
    const cardOf = (u: CardUid): string => st.run.deck[u]?.card ?? "";
    const n = piles.hand.length + piles.unseen.length + piles.window.length + piles.discard.length;
    const copies = new Map<string, number>();
    for (const u of [...piles.hand.map((h) => h.uid), ...piles.unseen, ...piles.window, ...piles.discard]) copies.set(cardOf(u), (copies.get(cardOf(u)) ?? 0) + 1);
    const inHand = new Set(piles.hand.map((h) => cardOf(h.uid)));
    for (const [c, k] of copies) {
      const f = (t.first[c] ??= { with: 0, even: 0 });
      if (inHand.has(c)) f.with++;
      f.even += evenChance(n, k, piles.hand.length);
    }
  };
  const turnStart = (st: GameState): void => {
    if (st.screen.screen !== "encounter" || st.screen.enc.turn === turn) return;
    turn = st.screen.enc.turn;
    if (engine.size === 0) return;
    const deck = st.run.deck;
    const here = new Set<string>(st.screen.enc.piles.hand.map((h) => deck[h.uid]?.card ?? ""));
    const obs = observe(game, st);
    const standing = obs.screen.view === "encounter" ? ((obs.screen as { readonly standing?: readonly CardUid[] }).standing ?? []) : [];
    for (const u of standing) here.add(deck[u]?.card ?? "");
    const m = t.meet.get(st.run.act) ?? { act: st.run.act, turns: 0, met: 0 };
    m.turns++;
    if ([...engine].every((c) => here.has(c))) m.met++;
    t.meet.set(st.run.act, m);
  };
  opened(state);
  turnStart(state);
  for (let i = 0; i < CENSUS_CAP; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result === "won" ? "won" : "lost";
      break;
    }
    if (state.screen.screen === "encounter" && state.screen.enc.turn > CENSUS_FIGHT_TURNS) break;
    const obs = observe(game, state);
    let key = bot.decide(obs, publicModel(game, state)).key;
    const own = legalAction(game, state, key);
    if (own === null) throw new Error(`census: the player chose ${key}, which is not legal`);
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card" && (own.action.t === "takeCard" || own.action.t === "skipCard")) key = drafted(game, state, obs.legal, job.arm.draft, pick) ?? key;
    else if ((own.action.t === "buyCard" || own.action.t === "tradeCard" || own.action.t === "removeCard") && job.arm.draft !== "own") key = obs.legal.find((l) => l.action.t === "leaveFence")?.key ?? obs.legal.find((l) => l.action.t !== "buyCard" && l.action.t !== "tradeCard" && l.action.t !== "removeCard")?.key ?? key;
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`census: the drafter chose ${key}, which is not legal`);
    const inFight = state.screen.screen === "encounter";
    const r = step(game, state, legal.action, { events: inFight });
    if (!r.ok) throw new Error("census: a legal action was rejected");
    if (inFight && state.screen.screen === "encounter") {
      const at = Math.max(0, state.screen.enc.turn - 1);
      for (const ev of flat(r.events)) if (ev.e === "hp" && ev.unit.unit === "enemy" && ev.delta < 0) dealt[at] = (dealt[at] ?? 0) - ev.delta;
      if (r.state.screen.screen !== "encounter" || r.state.screen.enc.key !== state.screen.enc.key) {
        const won = r.state.run.lastEncounter?.result === "victory";
        if (won) fights++;
        // What the fight cost, by its place in the run: the health it took before its end, all of it when it was lost.
        const left = won ? hpAfterFight(flat(r.events), state.run.hp) : 0;
        t.cost[fightNo] = (t.cost[fightNo] ?? 0) + Math.max(0, hpStart - left) / Math.max(1, state.run.maxHp);
        t.costFights[fightNo] = (t.costFights[fightNo] ?? 0) + 1;
        fightNo++;
        if (won && state.screen.enc.tier === "boss") bosses.push(state.run.act);
        t.fights++;
        const len = Math.max(1, state.screen.enc.turn);
        t.lengths[len - 1] = (t.lengths[len - 1] ?? 0) + 1;
        for (let k = 0; k < len; k++) {
          t.dealt[k] = (t.dealt[k] ?? 0) + (dealt[k] ?? 0);
          t.reach[k] = (t.reach[k] ?? 0) + 1;
        }
      }
    }
    if (r.state.run.act > state.run.act) acts.push(actEnd(state));
    state = r.state;
    opened(state);
    turnStart(state);
  }
  acts.push(actEnd(state));
  const hpShare = result === "lost" ? 0 : state.run.hp / Math.max(1, state.run.maxHp);
  return { seed: s, result, act: state.run.act, fights, score: Math.round((fights + hpShare) * 1000) / 1000, acts, bosses };
}

const games = new Map<string, Game>();
const bots = new Map<string, Bot>();

/** A census job on a worker: the arm's game (made once a thread), its player, and its runs. */
export async function censusJob(job: CensusJob): Promise<CensusChunk> {
  const part = job.arm.part;
  const gk = `${job.game.module}#${job.game.export}|${[...job.arm.dealAny].sort().join(",")}|${part === undefined ? "" : `${part.name}:${part.card}`}`;
  let game = games.get(gk);
  if (game === undefined) {
    let g = withDead(await loadGame(job.game));
    if (part !== undefined) {
      const said = job.parts === undefined ? undefined : ((await import(pathToFileURL(job.parts).href)) as { readonly censusParts?: CensusParts }).censusParts?.[part.name];
      if (said === undefined) throw new Error(`census: the arm ${job.arm.id} plays the part ${part.name}, which the game does not state (${job.parts ?? "no parts file"})`);
      g = said(g, part.card);
    }
    games.set(gk, (game = dealShaped(g, new Set(job.arm.dealAny))));
  }
  // A drafter but `own` removes no card (playCensusRun), so its player prices a Fence visit with none: priced, a card
  // the Fence may remove and the dead card it stands beside (which never leaves) were met by different players, and a
  // card never playable no longer paid what a card never played pays (T5 r3).
  const spec = job.arm.draft === "own" ? job.bot : { ...job.bot, removesNone: true as const };
  const bk = `${gk}|${JSON.stringify(spec)}`;
  let bot = bots.get(bk);
  if (bot === undefined) bots.set(bk, (bot = makeBot(game, spec)));
  if (games.size > 32) games.clear();
  if (bots.size > 32) bots.clear();
  const t: Tally = { fights: 0, first: {}, dealt: [], reach: [], lengths: [], movedUp: {}, reorders: 0, meet: new Map(), cost: [], costFights: [] };
  const runs = job.seeds.map((s) => playCensusRun(game!, bot!, job, s, t));
  const r1 = (x: number): number => Math.round(x * 1000) / 1000;
  return {
    runs,
    agg: { fights: t.fights, first: Object.fromEntries(Object.entries(t.first).map(([c, f]) => [c, { with: f.with, even: r1(f.even) }])), dealt: Array.from(t.dealt, (x) => x ?? 0), reach: Array.from(t.reach, (x) => x ?? 0), lengths: Array.from(t.lengths, (x) => x ?? 0), movedUp: t.movedUp, reorders: t.reorders, meet: [...t.meet.values()].sort((a, b) => a.act - b.act), cost: Array.from(t.cost, (x) => r1(x ?? 0)), costFights: Array.from(t.costFights, (x) => x ?? 0) },
  };
}

// ---- reading arms -------------------------------------------------------------------------------------------------------

/** An arm as a measure keeps it: its spec, its runs in seed order, its readings. */
export type ArmResult = { readonly arm: CensusArm; readonly runs: readonly CensusRun[]; readonly agg: ArmAgg };

/** Two arms' runs paired by seed, by a reading of a run. */
export function pairBy(a: ArmResult, b: ArmResult, f: (r: CensusRun) => number): Est {
  const bs = new Map(b.runs.map((r) => [r.seed, r] as const));
  const xs: number[] = [];
  const ys: number[] = [];
  for (const r of a.runs) {
    const o = bs.get(r.seed);
    if (o === undefined) continue;
    xs.push(f(r));
    ys.push(f(o));
  }
  return paired(xs, ys);
}

export const scoreOf = (r: CensusRun): number => r.score;
export const wonOf = (r: CensusRun): number => (r.result === "won" ? 100 : 0);

/** The raises at the end of act `a` (the last reading for a run that ended in it). */
export const raisesBy = (a: number) => (r: CensusRun): number => (r.acts.find((x) => x.act === a) ?? r.acts.at(-1))?.raises ?? 0;
/** The run as it stood at act `a`'s end: fights won by then and the health left as a share of the most (the run's end for one that ended before). */
export const scoreBy = (a: number) => (r: CensusRun): number => {
  const x = r.acts.find((y) => y.act === a) ?? r.acts.at(-1);
  return x === undefined ? 0 : x.fights + x.hp / Math.max(1, x.maxHp);
};
export const goldBy = (a: number) => (r: CensusRun): number => (r.acts.find((x) => x.act === a) ?? r.acts.at(-1))?.gold ?? 0;

/** Runs lost in each act. */
export function lostByAct(runs: readonly CensusRun[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const r of runs) if (r.result === "lost") out[r.act] = (out[r.act] ?? 0) + 1;
  return out;
}

// ---- the stamp ----------------------------------------------------------------------------------------------------------

/**
 * A hash of every source file under `paths` (a folder, or a file; tests left out), each named from the yard folder;
 * `skip` names files, from the yard folder, that no play reads.
 */
export function sourceHash(yardRoot: string, paths: readonly string[], ends: readonly string[] = [".ts"], skip: readonly string[] = []): string {
  const h = createHash("sha256");
  for (const p of paths) {
    if (!existsSync(p)) continue;
    const files = statSync(p).isFile()
      ? [p]
      : readdirSync(p, { withFileTypes: true, recursive: true })
          .filter((e) => e.isFile() && ends.some((x) => e.name.endsWith(x)) && !e.name.endsWith(".test.ts"))
          .map((e) => join(e.parentPath, e.name))
          .filter((f) => !skip.includes(relative(yardRoot, f)))
          .sort();
    for (const f of files) h.update(relative(yardRoot, f)).update("\0").update(readFileSync(f)).update("\0");
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Who played the runs: the sim's players and the run policy tables they read (packages/sim/policy: run-policy.json,
 * which they import, and prior.json and the others, which they read by name; named by no stamp before 2026-12-15, so a
 * refit there left every result standing), the census's own run (this file, and what it reads of a game and of an
 * action), and a game's own players (its fitted run policy, `games/<id>/players/`). A result read by other players is
 * stale; a change to how a result is judged is not, since a check judges the runs again.
 */
export const playerHash = (yardRoot: string, gameDir: string | null): string =>
  sourceHash(yardRoot, [join(yardRoot, "packages/sim/src"), join(yardRoot, "packages/sim/policy"), ...["census.ts", "game.ts", "harvest.ts"].map((f) => join(yardRoot, "packages/discover/src", f)), ...(gameDir === null ? [] : [join(gameDir, "players")])], [".ts", ".json"], PLAY_SILENT);

/**
 * The sim's files no play reads: a measure's progress and timing files (progress.ts). A change there leaves every
 * result standing; before 2026-12-14 each such change sent every game's measures, and their caches, cold.
 */
export const PLAY_SILENT: readonly string[] = ["packages/sim/src/progress.ts"];

// ---- on disk ------------------------------------------------------------------------------------------------------------

/**
 * An arm as a result file keeps it: each run a row of numbers, so a census of ten thousand runs, which a run's record
 * commits whole, is a fraction of its objects' size. A row: seed, result (0 lost, 1 won, 2 capped), act, fights won,
 * score, the acts whose boss was won as bits, then each act's end as act, raises, gold, health, most health, fights won.
 */
export type PackedArm = { readonly arm: CensusArm; readonly agg: ArmAgg; readonly rows: readonly (readonly number[])[] };

const RESULTS = ["lost", "won", "capped"] as const;

export function packArms(arms: readonly ArmResult[]): PackedArm[] {
  return arms.map((a) => ({
    arm: a.arm,
    agg: a.agg,
    rows: a.runs.map((r) => [r.seed, RESULTS.indexOf(r.result), r.act, r.fights, r.score, r.bosses.reduce((m, b) => m | (1 << b), 0), ...r.acts.flatMap((x) => [x.act, x.raises, x.gold, x.hp, x.maxHp, x.fights])]),
  }));
}

/** Arms read from a result file: packed rows made runs again; arms kept as runs pass through. */
export function unpackArms(arms: readonly (ArmResult | PackedArm)[]): ArmResult[] {
  return arms.map((a) => {
    if (!("rows" in a)) return a;
    const runs = a.rows.map((row): CensusRun => {
      const [seed, result, act, fights, score, bits] = row as readonly number[];
      const acts: ActEnd[] = [];
      for (let i = 6; i + 5 < row.length; i += 6) acts.push({ act: row[i]!, raises: row[i + 1]!, gold: row[i + 2]!, hp: row[i + 3]!, maxHp: row[i + 4]!, fights: row[i + 5]! });
      const bosses = Array.from({ length: 30 }, (_, b) => b).filter((b) => (bits! & (1 << b)) !== 0);
      return { seed: seed!, result: RESULTS[result!]!, act: act!, fights: fights!, score: score!, acts, bosses };
    });
    return { arm: a.arm, agg: a.agg, runs };
  });
}
