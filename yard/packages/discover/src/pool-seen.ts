// What a run shows of its pool (harness unit HX-b; ledger LN332 to LN335, LN340, LN233 to LN235; BRIEF 5.43). The owner,
// 2026-12-13: "You just need enough variety where people feel like, 'Okay they can't count on a given card appearing.'"
// Whole runs are played by the run policy on the game's own offers, and every card and relic shown is counted: each card
// of a reward choice, each card and relic a shop stocks on a visit, a prize stop's and the run's opening choice. Taken or
// not, an offer is a thing shown. From the session's hand measure (yard/notes/pool-seen/seen.ts.txt, its proof in
// ours.md), made a measure every pool stage and tuning reads.
//
// A player who dies in Act 1 shows only Act 1's offers, so each run is carried whole as the hand measure carried it: in a
// fight the player holds `BIG` more health than its own (a heal still stops at its own top), out of it its own health
// comes back, and a player whose own health fell to 0 comes back at `floor` of its top (a revive, counted); a fight still
// going at `fightTurns` turns is closed as won by the engine's own close (counted). Act 1's offers match an unhelped
// player's within 0.3 cards in every build the session checked; a healthier player visits the shop a little more on a
// board game's days off.
//
// A source whose offers name the same few things in every run (an opening choice, a prize stop's stated list) is a named
// slot: it is read apart, never mixed into its rarity's draw, and listed with the share of runs it shows.

import type { CardDef, CardOffer, Game, GameState } from "@yard/core";
import { cardsBeside, cardsForSale, cardsTaken, cloneState, createLog, facesTaken, finishEndedEncounters, foundTier, legalAction, legalActions, newRun, observe, seed as seedOf, step } from "@yard/core";
import type { Bot, BotSpec, GameRef } from "@yard/sim";
import { flat, makeBot, publicModel, rand } from "@yard/sim";
import { loadGame } from "./game.ts";

/** The health a carried player holds in a fight on top of its own. */
const BIG = 1_000_000;
/** The steps a run may take before it is cut (a run that loops). */
const STEP_CAP = 20_000;

export const RARITIES = ["common", "uncommon", "rare"] as const;
export type Rarity = (typeof RARITIES)[number];
/** Relic kinds as the reference counts them: a boss's relics, and every other. */
export const RELIC_KINDS = ["other", "boss"] as const;
export type RelicKind = (typeof RELIC_KINDS)[number];

export type SeenJob = {
  readonly game: GameRef;
  readonly bot: BotSpec;
  readonly difficulty: "hard" | "regular";
  readonly seeds: readonly number[];
  /** The share of its top a carried player comes back at; 0 plays the game as it is (a run ends where the player dies). */
  readonly floor: number;
  readonly fightTurns: number;
};

/** One offer: its act, its source, the ids it showed and those that were taken. */
export type SeenOffer = { readonly a: number; readonly s: string; readonly ids: readonly string[]; readonly took?: readonly string[] };
/** What a run met: a fight, by its rank and its case, or a stop where something is chosen (`at`, its kind), by what is chosen between there. */
export type SeenMet = { readonly a: number; readonly what: "normal" | "elite" | "boss" | "event"; readonly id: string; readonly at?: string };

export type SeenRun = {
  readonly seed: number;
  /** "won", "lost", "capped", "stalled:<tier>", "stalledAtLastBoss" (a whole run: the last boss pays nothing) or "error: ...". */
  readonly result: string;
  readonly act: number;
  readonly cards: readonly SeenOffer[];
  readonly relics: readonly SeenOffer[];
  /** The cards its player took or bought. */
  readonly took: readonly string[];
  readonly met: readonly SeenMet[];
  /** What joined it without having been shown first: an event's card, a relic that lay on the way. */
  readonly given: readonly (SeenOffer & { readonly s: "card" | "relic" })[];
  /** Cards it began with and ended with, and how many of those had been made better. */
  readonly deck: { readonly first: number; readonly last: number; readonly better: number };
  /** Stops made in each act, the last one with it, or days where it has no map. */
  readonly stops: readonly number[];
  readonly revived: number;
  readonly closed: number;
};

const games = new Map<string, Game>();
const bots = new Map<string, Bot>();

/**
 * Plays one run carried whole, and returns every offer it showed. With `fightTurns` at 0 each fight is closed as won as it
 * starts, which is many times quicker; `onFight` is then handed each as it starts, with the deck the run brought to it.
 */
export type SeenHow = Pick<SeenJob, "difficulty" | "floor" | "fightTurns"> & {
  readonly onFight?: (start: GameState) => void;
  /** What a fight that is closed at once takes, as a share of full health by its rank; absent, nothing. */
  readonly takes?: Readonly<Record<string, number>>;
  /** On the map any way is as likely as another, and the player is not asked. */
  readonly anyWay?: true;
};
export function playSeenRun(game: Game, bot: Bot, job: SeenHow, s: number): SeenRun {
  const content = game.content;
  const lastAct = Math.max(...content.acts.map((x) => x.act));
  const kinds = (content.map?.kinds ?? {}) as Readonly<Record<string, { readonly does: { readonly does: string } }>>;
  type Open = SeenOffer & { readonly took: string[] };
  const cards: Open[] = [];
  const relics: Open[] = [];
  const show = (to: Open[], s: string, ids: readonly string[]): void => void (ids.length > 0 && to.push({ a: state.run.act, s, ids, took: [] }));
  const took: string[] = [];
  const met: SeenMet[] = [];
  const choices: SeenMet[] = [];
  const stops: number[] = [];
  const given: SeenRun["given"][number][] = [];
  const ways = rand(s);
  let revived = 0;
  let closed = 0;
  let state = newRun(game, { seed: seedOf(s), difficulty: job.difficulty });
  const first = Object.keys(state.run.deck).length;
  bot.reset();
  // Where the next rewards come from: the fight under way, or the map stop the run stands on.
  let from = "?";
  const tierOf = (caseId: string): string => content.cases[caseId as never]?.tier ?? "?";
  const meets = (id: string): void => void met.push({ a: state.run.act, what: (from = tierOf(id)) as SeenMet["what"], id });
  if (state.screen.screen === "encounter") meets(state.screen.enc.caseId);
  let lastAt: string | null = null;
  const seeMap = (): void => {
    const map = state.run.map;
    if (map === undefined || map.at === null) return;
    const at = `${map.act}:${map.at}`;
    if (at !== lastAt) {
      stops[map.act - 1] = (stops[map.act - 1] ?? 0) + 1;
      const kind = map.stops.find((x) => x.id === map.at)?.kind ?? "?";
      if (kinds[kind]?.does.does !== "fight") from = `stop:${kind}`;
      const does = kinds[kind]?.does.does;
      if ((does === "event" || does === "prize") && state.screen.screen === "board") {
        // What is chosen between there, without its numbers and without going on: the event's name where it has one ("event:duck:0"), else its ways.
        const ways = legalActions(game, state).flatMap(({ action: x }) => (x.t === "mech" ? [x.payload.split(":").filter((w, i, all) => i < 2 && !(i === all.length - 1 && /^(on|leave|past|\d+)$/.test(w))).join(":")] : []));
        if (ways.length > 0) choices.push({ a: state.run.act, what: "event", at: kind, id: [...new Set(ways)].filter((w) => w !== "" && !ways.some((x) => x.startsWith(`${w}:`))).sort().join("|") });
      }
    }
    lastAt = at;
  };
  seeMap();
  const shops = new Set<string>();
  let buffered = false;
  let result = "capped";
  try {
    for (let i = 0; i < STEP_CAP; i++) {
      const sc = state.screen;
      if (sc.screen === "over") {
        result = sc.result;
        break;
      }
      if (sc.screen === "encounter" && sc.enc.turn > job.fightTurns) {
        const tier = tierOf(sc.enc.caseId);
        if (sc.enc.turn === 1) job.onFight?.(state);
        const price = job.takes?.[tier] ?? 0;
        if (job.floor <= 0) {
          result = tier === "boss" && state.run.act === lastAct ? "stalledAtLastBoss" : `stalled:${tier}`;
          break;
        }
        // Closed as won by the engine's own close: its heal, gold and reward screen.
        closed++;
        const sim = { game, state: cloneState(state), log: createLog(true) };
        (sim.state.screen as { enc: { outcome: string } }).enc.outcome = "victory";
        if (price > 0) sim.state.run.hp = Math.max(Math.ceil(sim.state.run.maxHp / 10), sim.state.run.hp - Math.round(price * sim.state.run.maxHp));
        finishEndedEncounters(sim);
        state = sim.state;
        seeMap();
        for (const e of flat(sim.log.take())) {
          if (e.e === "encounterStarted") meets(e.case);
          if (e.e === "relic") given.push({ a: state.run.act, s: "relic", ids: [e.relic] });
        }
        continue;
      }
      if (job.floor > 0) {
        if (sc.screen === "encounter" && !buffered) {
          state.run.maxHp += BIG;
          state.run.hp += BIG;
          buffered = true;
        } else if (sc.screen !== "encounter" && buffered) {
          state.run.maxHp -= BIG;
          state.run.hp -= BIG;
          buffered = false;
          if (state.run.hp <= 0) {
            revived++;
            state.run.hp = Math.ceil(state.run.maxHp * job.floor);
          }
        }
      }
      if (sc.screen === "fence") {
        const k = `${state.run.act}:${state.run.fenceVisits}`;
        if (!shops.has(k)) {
          shops.add(k);
          show(cards, "shop", [...cardsForSale(sc.stock).map((c) => c.slot.offer), ...cardsBeside(sc.stock)].map((c) => c.card));
          show(relics, "shop", sc.stock.relics.map((r) => r.relic));
        }
      }
      const obs = observe(game, state);
      const roads = job.anyWay === true ? obs.legal.filter((l) => l.action.t === "travel") : [];
      const d = roads.length > 0 ? { key: roads[ways.below(roads.length)]!.key } : bot.decide(obs, publicModel(game, state));
      const legal = legalAction(game, state, d.key);
      if (legal === null) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
      const action = legal.action;
      if (sc.screen === "reward") {
        const head = sc.queue[0];
        const answers = action.t === "takeCard" || action.t === "skipCard" || action.t === "takeRelic" || action.t === "leaveRelic" || action.t === "takeThing";
        if (head !== undefined && answers) {
          if (head.choice === "card") show(cards, head.opening === true ? "opening" : head.take === true ? "elite" : from, head.options.flatMap((o) => cardsTaken<CardOffer>(o).map((c) => c.card)));
          else if (head.choice === "thing") {
            show(cards, from, head.options.flatMap((o) => (o.gives === "card" ? [o.card.card] : [])));
            show(relics, from, head.options.flatMap((o) => (o.gives === "relic" ? [o.relic] : [])));
          } else show(relics, "opening" in head && head.opening === true ? "opening" : head.choice, head.options);
        }
      }
      if (action.t === "takeCard") took.push(...facesTaken(obs, action.card).map((c) => c.card as string));
      if (action.t === "buyCard" || action.t === "tradeCard") took.push(action.card);
      const { nextCardUid, relics: had } = state.run;
      const res = step(game, state, action, { events: true });
      if (!res.ok) throw new Error(`legal action ${d.key} was rejected`);
      state = res.state;
      // Whatever joined the run in this step was taken from what lay there, or came without having been shown.
      const joined = (to: Open[], id: string): void => {
        const at = to.at(-1);
        if ((sc.screen === "reward" || sc.screen === "fence") && at?.ids.includes(id) === true) at.took.push(id);
        else given.push({ a: state.run.act, s: to === cards ? "card" : "relic", ids: [id] });
      };
      if (state.screen.screen !== "over") {
        for (const c of Object.values(state.run.deck)) if (c.uid >= nextCardUid) joined(cards, c.card);
        for (const id of state.run.relics) if (!had.includes(id)) joined(relics, id);
      }
      // The stop first, then the fight it starts: a boss's stop is no fight kind on the map, and its fight starts in the
      // same step the run moves onto it.
      seeMap();
      for (const e of flat(res.events)) {
        if (e.e === "encounterStarted") meets(e.case);
        else if (e.e === "day" && state.run.map === undefined) stops[e.act - 1] = Math.max(stops[e.act - 1] ?? 0, e.day);
      }
    }
  } catch (err) {
    result = `error: ${err instanceof Error ? err.message : String(err)}`;
  }
  // Whoever called at the office is met as an event is, and a game that remembers what its events asked says it itself.
  for (const c of state.run.called ?? []) met.push({ a: c.act, what: "event", id: c.id });
  const { asked = [] } = state.run;
  met.push(...(asked.length > 0 ? asked.map((id): SeenMet => ({ a: 1, what: "event", id })) : choices));
  const last = Object.values(state.run.deck);
  return { seed: s, result, act: state.run.act, cards, relics, took, met, given, deck: { first, last: last.length, better: last.filter((c) => c.tier > foundTier(game)).length }, stops, revived, closed };
}

/** A worker's chunk: the job's seeds, each a whole run. */
export async function seenJob(job: SeenJob): Promise<SeenRun[]> {
  const key = `${job.game.module}#${job.game.export}#${job.game.tuning ?? ""}`;
  let game = games.get(key);
  if (game === undefined) games.set(key, (game = await loadGame(job.game)));
  const bk = `${key}|${JSON.stringify(job.bot)}`;
  let bot = bots.get(bk);
  if (bot === undefined) bots.set(bk, (bot = makeBot(game, job.bot)));
  return job.seeds.map((s) => playSeenRun(game!, bot!, job, s));
}

// ---- reading -------------------------------------------------------------------------------------------------------

/** One rarity of cards, or one kind of relics, as a run shows it. Shares are of runs, means are per run. */
export type SeenReading = {
  /** The things a drawn offer can show (named slots' own things count where the draw can also show them). */
  readonly pool: number;
  /** Things shown a run by drawn offers, and by each source. */
  readonly offers: number;
  readonly bySource: Readonly<Record<string, number>>;
  /** Different things a run's drawn offers show. */
  readonly distinct: number;
  /** The chance a given one is shown in a run (the mean over the pool), its least and most, and by the end of Act 1. */
  readonly chance: number;
  readonly chanceMin: number;
  readonly chanceMax: number;
  readonly chanceAct1: number;
  /** What an even draw of each run's offers from the pool would give: 1 - (1 - 1/P)^N, averaged over runs. */
  readonly closed: number;
  /**
   * The same with each offer's ones drawn different from each other, as a choice and a shop draw them: 1 - the product
   * over the run's offers of (1 - k/P), k of the group in the offer. Where this meets the played chance and the plain
   * form does not, the gap is the choices' own (a small pool shown several at once).
   */
  readonly closedByOffer: number;
  /** The share of a run's drawn offers that show one already shown in the run, and the share of runs shown one twice. */
  readonly repeats: number;
  readonly twice: number;
  /** Two runs alike: of the ones either shows, the share both show (Jaccard, over every pair of runs). */
  readonly alike: number;
  /** The smallest pool whose even draw at these offers gives at most the line's chance, and the reference's. */
  readonly poolForLine: number | null;
  readonly poolForReference: number | null;
};

export type SeenSlot = { readonly source: string; readonly kind: "card" | "relic"; readonly ids: readonly string[]; readonly names: readonly string[]; readonly runs: number };

export type SeenThing = { readonly id: string; readonly name: string; readonly group: string; readonly runs: number; readonly byAct1: number; readonly times: number };

export type PoolSeenMeasured = {
  readonly tool: "discover:pool-seen";
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly playerHash: string;
  readonly difficulty: string;
  readonly players: readonly { readonly name: string; readonly what: string }[];
  readonly seeds: { readonly pool: string; readonly from: number; readonly runs: number };
  readonly help: { readonly floor: number; readonly fightTurns: number; readonly revivedPerRun: number; readonly closedPerRun: number };
  /** Runs counted: those that reached the last act's end (won, or stalled at the last boss, who pays nothing). */
  readonly whole: number;
  readonly ends: Readonly<Record<string, number>>;
  readonly acts: number;
  readonly cards: Readonly<Record<Rarity, SeenReading>>;
  readonly relics: Readonly<Partial<Record<RelicKind, SeenReading>>>;
  readonly slots: readonly SeenSlot[];
  readonly perCard: readonly SeenThing[];
  readonly perRelic: readonly SeenThing[];
  readonly spent: { readonly runs: number; readonly threadHours: number };
};

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((s, x) => s + x, 0) / xs.length);
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const r2 = (x: number): number => Math.round(x * 100) / 100;

/** The chance a given one of P is shown by N even draws: 1 - (1 - 1/P)^N. */
const drawChance = (pool: number, offers: number): number => (pool <= 0 ? 0 : 1 - (1 - 1 / pool) ** offers);

/** The smallest pool whose even draw at `offers` a run gives at most `chance`; null with no offers. */
function poolFor(offers: number, chance: number): number | null {
  if (offers <= 0) return null;
  for (let p = 1; p < 10_000; p++) if (drawChance(p, offers) <= chance) return p;
  return null;
}

/**
 * Named slots: a source whose offers, over every run, show no more different things than its widest single offer
 * (the same list every time it comes up), with at least two runs offering it.
 */
function namedSlots(runs: readonly SeenRun[], of: "cards" | "relics"): Map<string, Set<string>> {
  const bySource = new Map<string, { ids: Set<string>; widest: number; runs: number }>();
  for (const r of runs) {
    const here = new Set<string>();
    for (const o of r[of]) {
      const s = bySource.get(o.s) ?? { ids: new Set<string>(), widest: 0, runs: 0 };
      for (const id of o.ids) s.ids.add(id);
      s.widest = Math.max(s.widest, o.ids.length);
      if (!here.has(o.s)) s.runs++;
      here.add(o.s);
      bySource.set(o.s, s);
    }
  }
  const out = new Map<string, Set<string>>();
  for (const [source, s] of bySource) if (s.runs >= 2 && s.ids.size <= s.widest && source !== "shop") out.set(source, s.ids);
  return out;
}

type Reading = {
  readonly ids: readonly string[];
  readonly groupOf: (id: string) => string | null;
};

/** One group's reading over the runs' drawn offers (named slots apart). */
function readGroup(runs: readonly SeenRun[], of: "cards" | "relics", group: string, g: Reading, slots: ReadonlySet<string>, line: number | null, reference: number | null): SeenReading {
  const n = runs.length;
  const inGroup = (id: string) => g.groupOf(id) === group;
  const drawn = runs.map((r) => r[of].filter((o) => !slots.has(o.s)));
  const per = drawn.map((os) => os.flatMap((o) => o.ids).filter(inGroup));
  const sets = per.map((x) => new Set(x));
  const act1 = drawn.map((os) => new Set(os.filter((o) => o.a === 1).flatMap((o) => o.ids).filter(inGroup)));
  const chance = g.ids.map((id) => sets.filter((x) => x.has(id)).length / Math.max(1, n));
  const sources = [...new Set(drawn.flatMap((os) => os.map((o) => o.s)))].sort();
  let jac = 0;
  let pairs = 0;
  for (let i = 0; i < sets.length; i++)
    for (let j = i + 1; j < sets.length; j++) {
      const A = sets[i]!;
      const B = sets[j]!;
      let k = 0;
      for (const c of A) if (B.has(c)) k++;
      const u = A.size + B.size - k;
      jac += u === 0 ? 1 : k / u;
      pairs++;
    }
  const offers = mean(per.map((x) => x.length));
  const P = g.ids.length;
  return {
    pool: P,
    offers: r2(offers),
    bySource: Object.fromEntries(sources.map((s) => [s, r2(mean(drawn.map((os) => os.filter((o) => o.s === s).flatMap((o) => o.ids).filter(inGroup).length)))])),
    distinct: r2(mean(sets.map((x) => x.size))),
    chance: r3(mean(chance)),
    chanceMin: r3(chance.length === 0 ? 0 : Math.min(...chance)),
    chanceMax: r3(chance.length === 0 ? 0 : Math.max(...chance)),
    chanceAct1: r3(mean(g.ids.map((id) => act1.filter((x) => x.has(id)).length / Math.max(1, n)))),
    closed: r3(mean(per.map((x) => drawChance(P, x.length)))),
    closedByOffer: r3(mean(drawn.map((os) => (P === 0 ? 0 : 1 - os.reduce((q, o) => q * Math.max(0, 1 - o.ids.filter(inGroup).length / P), 1))))),
    repeats: r3(mean(per.filter((x) => x.length > 0).map((x) => (x.length - new Set(x).size) / x.length))),
    twice: r3(per.filter((x) => x.length > new Set(x).size).length / Math.max(1, n)),
    alike: r3(pairs === 0 ? 0 : jac / pairs),
    poolForLine: line === null ? null : poolFor(offers, line),
    poolForReference: reference === null ? null : poolFor(offers, reference),
  };
}

export type SeenStamp = Omit<PoolSeenMeasured, "help" | "whole" | "ends" | "acts" | "cards" | "relics" | "slots" | "perCard" | "perRelic" | "spent"> & { readonly floor: number; readonly fightTurns: number; readonly threadHours: number };

/** The reading of every run: `line` is the count-on line, `reference` the reference game's chance by rarity and kind. */
export function readSeen(game: Game, played: readonly SeenRun[], stamp: SeenStamp, line: number, reference: { readonly cards: Readonly<Record<Rarity, number>>; readonly relics: Readonly<Record<RelicKind, number>> }): PoolSeenMeasured {
  const content = game.content;
  const lastAct = Math.max(...content.acts.map((x) => x.act));
  const defs = content.cards as Readonly<Record<string, CardDef>>;
  const relicDefs = content.relics as Readonly<Record<string, { readonly rarity: string; readonly name: string }>>;
  const ends: Record<string, number> = {};
  for (const r of played) {
    const k = r.result.startsWith("error") ? "error" : r.result;
    ends[k] = (ends[k] ?? 0) + 1;
  }
  const runs = played.filter((r) => r.result === "won" || r.result === "stalledAtLastBoss");
  // The card pool as the engine draws it: playable cards of the three reward rarities.
  const cardGroup = (id: string): Rarity | null => {
    const d = defs[id];
    return d !== undefined && d.type !== "junk" && (RARITIES as readonly string[]).includes(d.rarity) ? (d.rarity as Rarity) : null;
  };
  const relicGroup = (id: string): RelicKind | null => (relicDefs[id] === undefined ? null : relicDefs[id]!.rarity === "boss" ? "boss" : "other");
  const cardSlots = namedSlots(runs, "cards");
  const relicSlots = namedSlots(runs, "relics");
  // A thing only a named slot ever shows (the third game's opening relics) is the slot's, not the draw's: left out of
  // its group's pool, so the draw is not read as showing it in no run.
  const drawnIds = (of: "cards" | "relics", slots: Map<string, Set<string>>) => new Set(runs.flatMap((r) => r[of].filter((o) => !slots.has(o.s)).flatMap((o) => o.ids)));
  const slotOnly = (slots: Map<string, Set<string>>, drawn: Set<string>) => new Set([...slots.values()].flatMap((ids) => [...ids]).filter((id) => !drawn.has(id)));
  const cardSlotOnly = slotOnly(cardSlots, drawnIds("cards", cardSlots));
  const relicSlotOnly = slotOnly(relicSlots, drawnIds("relics", relicSlots));
  const cardIds = Object.keys(defs).filter((id) => cardGroup(id) !== null && !cardSlotOnly.has(id));
  const relicIds = Object.keys(relicDefs).filter((id) => !relicSlotOnly.has(id));
  const cards = Object.fromEntries(RARITIES.map((r) => [r, readGroup(runs, "cards", r, { ids: cardIds.filter((id) => cardGroup(id) === r), groupOf: cardGroup }, new Set(cardSlots.keys()), r === "common" ? null : line, reference.cards[r])])) as Record<Rarity, SeenReading>;
  const relics: Partial<Record<RelicKind, SeenReading>> = {};
  for (const k of RELIC_KINDS) {
    const ids = relicIds.filter((id) => relicGroup(id) === k);
    if (ids.length > 0) relics[k] = readGroup(runs, "relics", k, { ids, groupOf: relicGroup }, new Set(relicSlots.keys()), line, reference.relics[k]);
  }
  const n = Math.max(1, runs.length);
  const slotRuns = (of: "cards" | "relics", source: string) => runs.filter((r) => r[of].some((o) => o.s === source)).length / n;
  const slots: SeenSlot[] = [
    ...[...cardSlots].map(([source, ids]) => ({ source, kind: "card" as const, ids: [...ids], names: [...ids].map((id) => defs[id]?.name ?? id), runs: r3(slotRuns("cards", source)) })),
    ...[...relicSlots].map(([source, ids]) => ({ source, kind: "relic" as const, ids: [...ids], names: [...ids].map((id) => relicDefs[id]?.name ?? id), runs: r3(slotRuns("relics", source)) })),
  ];
  const thing = (of: "cards" | "relics", id: string, name: string, group: string): SeenThing => {
    const all = runs.map((r) => r[of].flatMap((o) => o.ids).filter((x) => x === id).length);
    return { id, name, group, runs: r3(all.filter((k) => k > 0).length / n), byAct1: r3(runs.filter((r) => r[of].some((o) => o.a === 1 && o.ids.includes(id))).length / n), times: r2(mean(all)) };
  };
  return {
    tool: "discover:pool-seen",
    game: stamp.game,
    contentHash: stamp.contentHash,
    engineHash: stamp.engineHash,
    playerHash: stamp.playerHash,
    difficulty: stamp.difficulty,
    players: stamp.players,
    seeds: stamp.seeds,
    help: { floor: stamp.floor, fightTurns: stamp.fightTurns, revivedPerRun: r2(mean(runs.map((r) => r.revived))), closedPerRun: r2(mean(runs.map((r) => r.closed))) },
    whole: runs.length,
    ends,
    acts: lastAct,
    cards,
    relics,
    slots,
    perCard: cardIds.map((id) => thing("cards", id, defs[id]!.name, cardGroup(id)!)),
    perRelic: relicIds.map((id) => thing("relics", id, relicDefs[id]!.name, relicGroup(id)!)),
    spent: { runs: played.length, threadHours: stamp.threadHours },
  };
}
