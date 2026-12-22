// The dud census (ledger LN79, LN81, LN85, LN86, LN88; the second game's WHY ask 3, ask 4 and ask 6): every card a
// player can be offered read in whole runs by each player, and why a card that does not pay its place does not. Its
// runs are census.ts's; this file makes the arms, judges them at the line targets.ts gives, and words the result.
//
// - **Pay** is the deck with the card less the deck with a card that is never played, paired by seed; **the price of a
//   place** is the deck less the deck with the dead card. A card fails when its pay is not above the line and it wins
//   no more runs beyond the noise, unless it feeds the run (LN81: it ends an act with more raises than the dead card
//   beside it, its gold spent, standing no weaker) or pays in the deck of a route that holds it (LN79).
// - **Two players**: every card is read by each; a card whose pay has one sign for one and the other for the other,
//   beyond the noise of one, is flagged, and the stage explains it before any number moves.
// - **Why**, for a card that fails: how often a first-hand rule dealt it against an even deal, and its pay dealt as any
//   other card; its damage by turn early and late against how long fights last; the act where its extra runs are lost.
// - **A rule that deals cards first** names its cards by what it moved: each card it reached is read dealt first and
//   dealt as any other; a card the rule lowers the deck by is the rule's fault.

import type { BotSpec, GameRef, LiftTable } from "@yard/sim";
import { chunk, seedsOf } from "@yard/sim";
import type { Difficulty, Game } from "@yard/core";
import { modulesOf } from "@yard/core";
import type { ArmAgg, ArmResult, CensusArm, CensusChunk, CensusJob, CensusPart, CensusRun } from "./census.ts";
import { CENSUS_DEAD, emptyAgg, goldBy, lostByAct, mergeAgg, pairBy, raisesBy, scoreBy, scoreOf, wonOf } from "./census.ts";
import type { ArmStander, StampedArm } from "./arm-standing.ts";
import type { MeasureBudget, BudgetRead, ArmReading, Sampled } from "./breadth.ts";
import { budgetLine, differences, readArm, sampleArms, settleEst, settledAt, spreadsOf } from "./breadth.ts";
import type { Making } from "./standing.ts";
import type { Pool } from "./pool.ts";
import type { Est } from "./stats.ts";
import { moduleScalesOf, scalersOf, touching } from "./scalers.ts";

export type CensusPlayer = { readonly name: string; readonly what: string; readonly spec: BotSpec };

export type CensusMeasured = {
  readonly tool: "discover:census";
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly playerHash: string;
  readonly difficulty: Difficulty;
  readonly players: readonly CensusPlayer[];
  readonly seeds: { readonly pool: "dev" | "confirm"; readonly from: number; readonly runs: number };
  readonly starter: readonly string[];
  /** The starting deck the arms add to, one entry a copy (Hard's junk included). */
  readonly deck: readonly string[];
  /** Every card a player can be offered, read. */
  readonly cards: readonly { readonly card: string; readonly name: string }[];
  /** Every card's name in the game, by id (a rule's reading names the starter's cards too). */
  readonly names?: Readonly<Record<string, string>>;
  /** The starter's cards that count or lift others, as the modules state them. */
  readonly engine: readonly string[];
  /**
   * The decks a card is meant for (LN79; harness unit HY-b, gap 4): each route the game states (`censusRoutes` in its
   * players/census.ts) or the routes measure found on this content. Absent in a result read before 2026-12-14.
   */
  readonly routes?: readonly CensusRoute[];
  /** The offered cards a module states grow with a count (scalers.ts): each is meant for a route. */
  readonly scalers?: readonly string[];
  /** Its arms; each made since changed-only measures carries what it rests on and the content it was read on. */
  readonly arms: readonly StampedArm[];
  readonly spent: { readonly runs: number; readonly threadHours: number };
  /** How its arms were come by: made on this content, or kept from the result it replaced (standing.ts). */
  readonly making?: Making;
  /**
   * How far its passes went on its budget (breadth.ts): written after every pass, so a census stopped at any point is
   * read as far as it went. Absent in a result made before 2026-12-15, every arm of which holds the full sample.
   */
  readonly budget?: BudgetRead;
};

/** The starter's engine: its scalers by the modules' statement and the starter's cards that touch what they count. */
export function engineOf(game: Game, starter: readonly string[]): string[] {
  const scales = moduleScalesOf(game);
  const sc = scalersOf(game, starter, scales).scalers.filter((s) => s.kind === "card");
  const counts = [...new Set(sc.flatMap((s) => s.reads))];
  return [...new Set([...sc.map((s) => s.id), ...touching(game, starter, counts, scales)])].sort();
}

/** An arm's id: the player, and what it is. */
export const armId = (player: string, what: string): string => `${player}:${what}`;

export type CensusInput = {
  readonly pool: Pool;
  readonly ref: GameRef;
  readonly game: Game;
  readonly difficulty: Difficulty;
  readonly players: readonly CensusPlayer[];
  /** The cards to read (every card a player can be offered, unless fewer are asked for). */
  readonly cards: readonly string[];
  readonly runs: number;
  readonly seedPool: "dev" | "confirm";
  readonly from: number;
  /** Runs a job. */
  readonly per: number;
  readonly engine: readonly string[];
  /** A card whose pay is not above this is read for its parts. */
  readonly payLine: number;
  /** The game's stated parts (census.ts CensusParts): its file and the parts it states. */
  readonly parts?: { readonly file: string; readonly names: readonly CensusPart[] };
  /** The game's routes (the routes measure's: each scaler with the partners it names), the decks a card is meant for. */
  readonly routes?: readonly CensusRoute[];
  /** Keeps each arm of the result this one replaces where what it rests on stands (arm-standing.ts); absent, plays all. */
  readonly stand?: ArmStander;
  /** The first pass's runs an arm (breadth.ts; LIMITS `measure.first-pass`); absent, every arm is played to `runs` at once. */
  readonly first?: number;
  /** The measure's budget of thread-seconds (breadth.ts); absent, no budget. */
  readonly budget?: MeasureBudget | null;
  /** Told the arms after every pass, every `writeEvery` milliseconds inside one, and at the end, with what the budget read. */
  readonly onPass?: (arms: readonly Sampled[], read: BudgetRead) => void;
  readonly writeEvery?: number;
  readonly log: (line: string) => void;
};

/** A route as the census reads it: its name and its cards, the scalers and the partners that feed them. */
export type CensusRoute = { readonly id: string; readonly cards: readonly string[] };

/**
 * The route decks a game states (`censusRoutes` in its players/census.ts), read at the boundary: each id once, each
 * card one of the game's own. A game states a route's cards as its deck adds them to the starter, copies and all.
 */
export function statedRoutesOf(raw: unknown, defs: Readonly<Record<string, unknown>>): CensusRoute[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new Error("censusRoutes is a list of { id, cards } (packages/discover/src/census-read.ts CensusRoute)");
  const seen = new Set<string>();
  return raw.map((r: unknown, i) => {
    const o = (typeof r === "object" && r !== null ? r : {}) as { readonly id?: unknown; readonly cards?: unknown };
    if (typeof o.id !== "string" || o.id === "" || /:/.test(o.id) || seen.has(o.id)) throw new Error(`censusRoutes[${i}]: 'id' is a name of its own with no colon`);
    seen.add(o.id);
    if (!Array.isArray(o.cards) || o.cards.length === 0 || !o.cards.every((c) => typeof c === "string" && defs[c] !== undefined)) throw new Error(`censusRoutes[${i}] (${o.id}): 'cards' lists the game's own card ids`);
    return { id: o.id, cards: o.cards as string[] };
  });
}

/** A census chunk's job: the arm's runs on `seeds`. */
export const censusJobOf = (x: Pick<CensusInput, "ref" | "difficulty" | "engine" | "parts">, a: { readonly arm: CensusArm; readonly bot: BotSpec }, seeds: readonly number[]): CensusJob => ({ game: x.ref, bot: a.bot, difficulty: x.difficulty, arm: a.arm, seeds, engine: x.engine, ...(a.arm.part === undefined || x.parts === undefined ? {} : { parts: x.parts.file }) });

/** Plays the arms whole through the pool (each chunk kept in its cache): their runs in seed order, their readings summed. */
export async function playArms(x: Pick<CensusInput, "pool" | "ref" | "difficulty" | "runs" | "seedPool" | "from" | "per" | "engine" | "parts">, arms: readonly { readonly arm: CensusArm; readonly bot: BotSpec }[]): Promise<ArmResult[]> {
  const seeds = seedsOf(x.seedPool, x.runs, x.from);
  const blocks = chunk(seeds, Math.max(1, x.per));
  const jobs = arms.flatMap((a) => blocks.map((s) => censusJobOf(x, a, s)));
  const out: CensusChunk[] = await x.pool.all("census", jobs);
  return arms.map((a, i) => {
    const mine = out.slice(i * blocks.length, (i + 1) * blocks.length);
    return { arm: a.arm, runs: mine.flatMap((c) => c.runs), agg: mine.reduce((s: ArmAgg, c) => mergeAgg(s, c.agg), emptyAgg()) };
  });
}

const plain = (player: string, what: string, added: readonly string[]): CensusArm => ({ id: armId(player, what), player, added, draft: "none", dealAny: [] });

/**
 * What the census judges each arm on while it samples it (breadth.ts), and what the judgement reads: a card's pay
 * against the dead card at the pay line for the first player (settled above as well by runs won beyond the noise), at
 * zero for the others (the flips); a card in a part the game states, in a grown deck or in its route's deck, at the pay
 * line; a card dealt as any other and an offer rule, at zero. The base, the dead card, the grown deck's dead card and a
 * route's deck are read only as the others' references.
 */
export function censusReading(firstPlayer: string, payLine: number): (id: string) => ArmReading | null {
  return (id) => {
    const m = /^([^:]+):(.+)$/.exec(id);
    if (m === null) return null;
    const p = m[1]!;
    const rest = m[2]!;
    const score = (against: string, what: string, line: number, o: { readonly flip?: true; readonly decides?: true } = {}): ArmReading => ({ against: armId(p, against), what, scale: `score:${p}`, by: scoreOf, line, ...o });
    const decides = { decides: true } as const;
    if (/^card:[^:]+$/.test(rest)) return p === firstPlayer ? { ...score("dead", "pay in fights a run", payLine, decides), orAbove: { scale: `won:${p}`, by: wonOf, line: 0 } } : score("dead", "pay in fights a run", 0);
    if (p !== firstPlayer) return null;
    let x: RegExpExecArray | null;
    if ((x = /^card:([^:]+):dealt-any$/.exec(rest)) !== null) return score(`card:${x[1]}`, "dealt as any other card, against dealt first", 0, decides);
    if ((x = /^base:dealt-any:(.+)$/.exec(rest)) !== null) return score("base", "the starter's card dealt as any other, against dealt first", 0, decides);
    if ((x = /^card:([^:]+):(beside|silent)$/.exec(rest)) !== null) return score("dead", `pay in the part ${x[2]}`, payLine);
    if ((x = /^card:([^:]+):grown$/.exec(rest)) !== null) return score("grown:dead", "pay in the deck the table drafter grows", payLine, decides);
    if ((x = /^route:(.+):([^:]+):dead$/.exec(rest)) !== null && x[2] !== "with") return score(`route:${x[1]}:with`, "pay in its route's deck", payLine, { flip: true, decides: true });
    if (/^offers:(take|leave)$/.test(rest)) return score("base", "the offer rule against judging", 0);
    return null;
  };
}

/** The census's base arm samples as its dead card does: the price of a place and the lift table read them side by side. */
const censusFollows = (id: string): string | null => {
  const m = /^([^:]+):base$/.exec(id);
  return m === null ? null : armId(m[1]!, "dead");
};

/**
 * The census's arms given what is read so far: base, dead and every card for each player, every route card in its
 * route's deck; then, as readings come in, each card a first-hand rule reached dealt as any other, each card that does
 * not pay in the parts its game states and in the deck the census's table drafter grows, and the offer rules.
 */
export function censusWants(x: CensusInput, firstRuns: number, read: ReadonlyMap<string, ArmResult>): { arm: CensusArm; bot: BotSpec }[] {
  const first = x.players[0]!;
  const stageA = x.players.flatMap((p) => [
    { arm: plain(p.name, "base", []), bot: p.spec },
    { arm: plain(p.name, "dead", [CENSUS_DEAD]), bot: p.spec },
    ...x.cards.map((c) => ({ arm: plain(p.name, `card:${c}`, [c]), bot: p.spec })),
  ]);
  // LN79: a card is a dud only when it lowers every deck it is meant for. Every offered card a route holds is read in
  // that route's deck (harness unit HY-b, gap 4: only-skating's Ask Them and Borrowed Air read -4 in a starter where no
  // 720 is possible, and five of six players played them among their strongest spin cards): the starter and the route's
  // cards against the same with a dead card in the card's place. Every route card, not only a failing one: the
  // selective drafter's table reads its worth in the route (liftTable's route contexts).
  const meant = (x.routes ?? []).flatMap((r) => {
    const cards = [...new Set(r.cards)].filter((c) => x.cards.includes(c));
    if (cards.length === 0) return [];
    return [
      { arm: plain(first.name, `route:${r.id}:with`, r.cards), bot: first.spec },
      ...cards.map((c) => ({ arm: plain(first.name, `route:${r.id}:${c}:dead`, r.cards.map((y) => (y === c ? CENSUS_DEAD : y))), bot: first.spec })),
    ];
  });
  // LN323, LN324: where a module offers what the player may leave (core HubActs.leave), the first player is read again
  // taking every such offer and leaving every one, on the same seeds (sim offers.ts), beside the base arm's judging.
  const offers = modulesOf(x.game).some((m) => m.hub?.leave !== undefined)
    ? (["take", "leave"] as const).map((rule) => ({ arm: plain(first.name, `offers:${rule}`, []), bot: { ...first.spec, offers: rule } }))
    : [];
  // Each card a first-hand rule moved up in the runs read so far: the starter's in the base arm, each card in its own.
  const base = read.get(armId(first.name, "base"));
  const reachedStarter = Object.keys(base?.agg.movedUp ?? {}).sort();
  const reachedCards = x.cards.filter((c) => (read.get(armId(first.name, `card:${c}`))?.agg.movedUp[c] ?? 0) > 0);
  const again = [
    ...reachedStarter.map((c) => ({ arm: { ...plain(first.name, `base:dealt-any:${c}`, []), dealAny: [c] }, bot: first.spec })),
    ...reachedCards.map((c) => ({ arm: { ...plain(first.name, `card:${c}:dealt-any`, [c]), dealAny: [c] }, bot: first.spec })),
  ];
  // Each card that does not pay by the runs read so far, read again in each part the game states.
  const dead = read.get(armId(first.name, "dead"));
  const cardArm = (c: string): ArmResult | undefined => read.get(armId(first.name, `card:${c}`));
  // The lowest pay first: a budget spent among these arms reads the grown decks of the cards that can be duds before
  // those whose pay may yet clear the line (the IB check: on delve's A3 pool the box's 4 thread-hours read 7 of 34 grown
  // decks, in the pool's order, and not one of the three cards whose pay was settled below, so no dud could be called).
  const payOf = (c: string): number => pairBy(cardArm(c)!, dead!, scoreOf).mean;
  const failing = dead === undefined || dead.runs.length === 0 ? [] : x.cards.filter((c) => (cardArm(c)?.runs.length ?? 0) > 0 && payOf(c) <= x.payLine).sort((a, b) => payOf(a) - payOf(b));
  const parts = (x.parts?.names ?? []).flatMap((name) => failing.map((c) => ({ arm: { ...plain(first.name, `card:${c}:${name}`, [c]), part: { name, card: c } }, bot: first.spec })));
  // LN79 for a game with no routes measure (HS not-built 7): each failing card read again in a grown deck, the deck the
  // census's own table drafter grows through the run (it takes the offered card of the highest pay above zero), with
  // the card against the same with a dead card in its place. A card that finds or draws cards has little to find in the
  // bare starter; it is a dud only when it pays in neither. The table is each card's pay on the first pass's runs, read
  // once every card has them, so the grown deck is the same deck at every later pass and start.
  const firstRead = dead !== undefined && dead.runs.length >= firstRuns && x.cards.every((c) => (cardArm(c)?.runs.length ?? 0) >= firstRuns);
  const head = (a: ArmResult): ArmResult => ({ ...a, runs: a.runs.slice(0, firstRuns) });
  const table = firstRead ? grownTable(x.cards, new Map([...read].map(([k, a]) => [k, head(a)] as const)), first.name) : {};
  const grown = failing.length === 0 || !firstRead ? [] : [{ arm: { ...plain(first.name, "grown:dead", [CENSUS_DEAD]), draft: { table } }, bot: first.spec }, ...failing.map((c) => ({ arm: { ...plain(first.name, `card:${c}:grown`, [c]), draft: { table } }, bot: first.spec }))];
  const [mine, others] = [stageA.filter((w) => w.arm.player === first.name), stageA.filter((w) => w.arm.player !== first.name)];
  return [...mine, ...meant, ...offers, ...others, ...again, ...parts, ...grown];
}

/**
 * The census, breadth first (breadth.ts): every arm `censusWants` names, a first pass of `first` runs each, then the
 * arms not settled at their line widened pass by pass up to `runs`, while the budget lasts. Each arm kept from the
 * result this one replaces where `stand` keeps it. Returns the arms; `onPass` is told them after every pass.
 */
export async function measureCensus(x: CensusInput): Promise<Sampled[]> {
  const first = x.players[0]!;
  const firstRuns = Math.min(x.runs, x.first ?? x.runs);
  const said = new Set<string>();
  const wants = (read: ReadonlyMap<string, ArmResult>): readonly { arm: CensusArm; bot: BotSpec }[] => {
    const w = censusWants(x, firstRuns, read);
    const say = (kind: string, n: number, line: string): void => {
      if (n === 0 || said.has(`${kind}:${n}`)) return;
      said.add(`${kind}:${n}`);
      x.log(`census: ${line}`);
    };
    const count = (re: RegExp): number => w.filter((a) => re.test(a.arm.id)).length;
    say("arms", w.length, `${w.length} arms wanted (${x.players.map((p) => p.name).join(", ")}; ${x.cards.length} cards), ${firstRuns} runs each first, up to ${x.runs}`);
    say("again", count(/dealt-any/), `a rule deals cards first; ${count(/dealt-any/)} arms read each card it reached dealt as any other`);
    say("grown", count(/:grown$/), `${count(/:grown$/)} cards that do not pay so far read again in the deck the census's table drafter grows`);
    say("routes", count(/:route:/), `${count(/:route:/)} arms read ${x.routes?.length ?? 0} routes' cards in the decks they are meant for`);
    return w;
  };
  const stand = x.stand;
  const { arms } = await sampleArms({
    pool: x.pool,
    shape: { first: firstRuns, full: x.runs, per: x.per },
    seeds: seedsOf(x.seedPool, x.runs, x.from),
    jobOf: (w, seeds) => censusJobOf(x, w, seeds),
    wants,
    reading: censusReading(first.name, x.payLine),
    follows: censusFollows,
    stand: stand === undefined ? async (ws) => ws.map(() => ({ kept: null, widen: true })) : (ws) => stand.stand(x, ws),
    budget: x.budget ?? null,
    ...(x.onPass === undefined ? {} : { onPass: x.onPass }),
    ...(x.writeEvery === undefined ? {} : { writeEvery: x.writeEvery }),
    log: x.log,
  });
  return [...arms];
}

/**
 * How the first player answers the offers a module lets it leave (LN323, LN324): its runs judging (the base arm) beside
 * the same player taking every offer and leaving every one, paired by seed. Null where the census read no such arms.
 */
export type OffersRead = {
  readonly player: string;
  /** Taking every offer less judging, and leaving every one less judging, in fights a run and in points of runs won. */
  readonly take: { readonly score: Est; readonly won: Est };
  readonly leave: { readonly score: Est; readonly won: Est };
  /** Runs the judging player played seed for seed as each rule did: all of them means it weighs nothing. */
  readonly sameAs: { readonly take: number; readonly leave: number; readonly runs: number };
};

export function offersRead(m: CensusMeasured): OffersRead | null {
  const first = m.players[0]?.name;
  if (first === undefined) return null;
  const byId = new Map(m.arms.map((a) => [a.arm.id, a] as const));
  const base = byId.get(armId(first, "base"));
  const take = byId.get(armId(first, "offers:take"));
  const leave = byId.get(armId(first, "offers:leave"));
  if (base === undefined || take === undefined || leave === undefined) return null;
  const same = (a: ArmResult): number => {
    const by = new Map(a.runs.map((r) => [r.seed, r]));
    return base.runs.filter((r) => {
      const o = by.get(r.seed);
      return o !== undefined && o.score === r.score && o.result === r.result && o.fights === r.fights;
    }).length;
  };
  return {
    player: first,
    take: { score: pairBy(take, base, scoreOf), won: pairBy(take, base, wonOf) },
    leave: { score: pairBy(leave, base, scoreOf), won: pairBy(leave, base, wonOf) },
    sameAs: { take: same(take), leave: same(leave), runs: base.runs.length },
  };
}

/** The census's own table drafter's table: each card's pay in the bare starter (fights a run), by the first player. */
export function grownTable(cards: readonly string[], byId: ReadonlyMap<string, ArmResult>, player: string): Record<string, number> {
  const dead = byId.get(armId(player, "dead"));
  const out: Record<string, number> = {};
  if (dead === undefined) return out;
  for (const c of cards) {
    const a = byId.get(armId(player, `card:${c}`));
    if (a !== undefined) out[c] = Math.round(pairBy(a, dead, scoreOf).mean * 1000) / 1000;
  }
  return out;
}

// ---- the judgement ----------------------------------------------------------------------------------------------------

export type CensusLine = {
  /** A card fails when its pay's mean (fights a run) is not above this. */
  readonly pay: number;
  /** Players flagged when one pay's interval is on one side of zero and the other's mean on the other. */
  readonly flips: boolean;
};

export type Parts = {
  /** Fights whose first hand held it, against an even deal's share, and its pay dealt as any other card (null: no rule dealt it). */
  readonly first: { readonly share: number; readonly even: number; readonly asAny: Est | null } | null;
  /** Its damage a turn over the dead card's, on turns up to half the fights' length and after, and that length. */
  readonly byTurn: { readonly early: number; readonly late: number; readonly half: number };
  /** The act its extra runs are lost in, and how many more than the dead card's. */
  readonly lostIn: { readonly act: number; readonly extra: number } | null;
  /** Its pay in each part its game states: holding no place on the board, silent to the risk module. */
  readonly stated: Readonly<Partial<Record<CensusPart, Est>>>;
};

export type CardRead = {
  readonly card: string;
  readonly name: string;
  readonly player: string;
  readonly pay: Est;
  readonly payWins: Est;
  /** LN81: the act it feeds the run in (raises over the dead card at that act's end), or null. */
  readonly feeds: { readonly act: number; readonly raises: Est; readonly gold: Est } | null;
  /**
   * "partners": it pays nothing in the starter, and pays in a route's deck it is meant for (LN79); "grown": it pays
   * nothing in the bare starter and pays in the deck the census's table drafter grows (LN79, for a game with no routes);
   * "unread": it pays nothing in the starter nor a grown deck, and it is meant for a route (a module states it grows with
   * a count) that no route deck the census was given holds, so where it is meant to pay was not read. "open": not
   * settled (harness unit IB): its interval, or that of a deck it is meant for, straddles the line at the runs it rests
   * on, so it is listed for tuning and faulted nowhere. A card is a dud only when its interval is below the line.
   */
  readonly verdict: "pays" | "dud" | "feeds" | "partners" | "grown" | "unread" | "open";
  /** The runs its pay rests on, and the full sample. */
  readonly runs: number;
  readonly parts: Parts | null;
  /** Its pay in each route's deck that holds it: the route's cards with it against them with a dead card in its place. */
  readonly routes: readonly { readonly route: string; readonly pay: Est }[];
  /** Its pay in the deck the census's table drafter grows, with it against a dead card in its place; null: not read. */
  readonly grown: Est | null;
};

export type RuleRead = { readonly card: string; readonly name: string; readonly inStarter: boolean; /** Read on the starter as dealt, or with the card added to it. */ readonly deck: "starter" | "added"; readonly first: number; readonly even: number; readonly effect: Est; readonly lowers: boolean };

export type CensusJudged = {
  readonly players: readonly { readonly name: string; readonly what: string; readonly won: number; readonly runs: number; readonly price: Est; readonly priceWins: Est; readonly capped: number }[];
  readonly cards: readonly CardRead[];
  /** The first player's cards that fail: each one's interval below the line. */
  readonly duds: readonly CardRead[];
  /** The first player's cards not settled at the runs they rest on: listed for tuning, faulted nowhere. */
  readonly open: readonly CardRead[];
  readonly flips: readonly { readonly card: string; readonly name: string; readonly a: Est; readonly b: Est }[];
  readonly rules: readonly RuleRead[];
  /** The first player's cards that play the same in every run, card for card: what sets them apart does nothing the runs see. */
  readonly alike: readonly (readonly string[])[];
};

const meanBy = (agg: ArmAgg, from: number, to: number): number => {
  let s = 0;
  let n = 0;
  for (let t = from; t < Math.min(to, agg.dealt.length); t++) {
    if ((agg.reach[t] ?? 0) === 0) continue;
    s += agg.dealt[t]! / agg.reach[t]!;
    n++;
  }
  return n === 0 ? 0 : s / n;
};

/** Half the fights are over by this many turns. */
export function halfLength(agg: ArmAgg): number {
  const total = agg.lengths.reduce((a, b) => a + b, 0);
  let seen = 0;
  for (let i = 0; i < agg.lengths.length; i++) {
    seen += agg.lengths[i]!;
    if (seen * 2 >= total) return i + 1;
  }
  return agg.lengths.length;
}

/** Why a card pays what it pays (Parts). */
export function partsOf(card: ArmResult, dead: ArmResult, asAny: ArmResult | null, stated: Readonly<Partial<Record<CensusPart, ArmResult>>> = {}): Parts {
  const id = card.arm.added[0] ?? "";
  const reached = (card.agg.movedUp[id] ?? 0) > 0;
  const f = card.agg.first[id];
  const half = halfLength(dead.agg);
  const lostC = lostByAct(card.runs);
  const lostD = lostByAct(dead.runs);
  const extra = Object.keys({ ...lostC, ...lostD })
    .map((a) => ({ act: Number(a), extra: (lostC[Number(a)] ?? 0) - (lostD[Number(a)] ?? 0) }))
    .sort((a, b) => b.extra - a.extra)[0];
  const r2 = (x: number): number => Math.round(x * 100) / 100;
  return {
    first: card.agg.fights === 0 || f === undefined ? null : { share: r2(f.with / card.agg.fights), even: r2(f.even / card.agg.fights), asAny: reached && asAny !== null ? pairBy(asAny, dead, scoreOf) : null },
    byTurn: { early: r2(meanBy(card.agg, 0, half) - meanBy(dead.agg, 0, half)), late: r2(meanBy(card.agg, half, 99) - meanBy(dead.agg, half, 99)), half },
    lostIn: extra === undefined || extra.extra <= 0 ? null : extra,
    stated: Object.fromEntries(Object.entries(stated).map(([k, a]) => [k, pairBy(a, dead, scoreOf)] as const)),
  };
}

/**
 * LN81: the first act at whose end the card's runs hold more raises than the dead card's (the resource it gave, spent),
 * with no more gold left, and stand no weaker by then (fights won and health). A card whose runs end the act with more
 * raises and fewer fights won did not leave the deck stronger: more of its runs died before the raises could tell.
 */
export function feedsOf(card: ArmResult, dead: ArmResult): CardRead["feeds"] {
  const acts = [...new Set(card.runs.flatMap((r) => r.acts.map((a) => a.act)))].sort((a, b) => a - b);
  for (const a of acts) {
    const raises = pairBy(card, dead, raisesBy(a));
    const gold = pairBy(card, dead, goldBy(a));
    const standing = pairBy(card, dead, scoreBy(a));
    if (raises.n >= 2 && raises.lo > 0 && gold.lo <= 0 && standing.hi >= 0) return { act: a, raises, gold };
  }
  return null;
}

export function judgeCensus(m: CensusMeasured, line: CensusLine): CensusJudged {
  const byId = new Map(m.arms.map((a) => [a.arm.id, a] as const));
  const nameOf = new Map([...Object.entries(m.names ?? {}), ...m.cards.map((c) => [c.card, c.name] as const)]);
  // Every interval a verdict turns on is the one the measure settled its arms by (breadth.ts): the same readings, the
  // same spreads, so the result says no more than its sample.
  const firstName = m.players[0]?.name ?? "";
  const readingOf = censusReading(firstName, line.pay);
  const spreads = spreadsOf(byId, readingOf);
  const settledEst = (id: string, r: ArmReading | null = readingOf(id)): Est | null => (r === null || !byId.has(id) ? null : readArm(byId, id, r, spreads).est);
  // A census made on a budget wants a failing card's grown deck: one not read is not read, never a deck that pays nothing.
  const grownWanted = m.budget !== undefined;
  const players = m.players.flatMap((p) => {
    const base = byId.get(armId(p.name, "base"));
    const dead = byId.get(armId(p.name, "dead"));
    if (base === undefined || dead === undefined) return [];
    const capped = m.arms.filter((a) => a.arm.player === p.name).reduce((n, a) => n + a.runs.filter((r) => r.result === "capped").length, 0);
    return [{ name: p.name, what: p.what, won: base.runs.filter((r) => r.result === "won").length, runs: base.runs.length, price: pairBy(base, dead, scoreOf), priceWins: pairBy(base, dead, wonOf), capped }];
  });
  const cards: CardRead[] = [];
  for (const p of m.players) {
    const dead = byId.get(armId(p.name, "dead"));
    if (dead === undefined) continue;
    for (const { card, name } of m.cards) {
      const id = armId(p.name, `card:${card}`);
      const arm = byId.get(id);
      if (arm === undefined) continue;
      const r = readingOf(id)!;
      const pay = settledEst(id, r)!;
      // Runs won are what the owner reads: a card that wins more runs beyond the noise pays, whatever its score.
      const payWins = r.orAbove === undefined ? pairBy(arm, dead, wonOf) : settleEst(differences(arm, dead, wonOf), spreads.get(r.orAbove.scale) ?? 0);
      const feeds = feedsOf(arm, dead);
      const routes = m.arms.flatMap((a) => {
        const at = a.arm.id.match(/^[^:]+:route:(.+):([^:]+):dead$/);
        if (a.arm.player !== p.name || at === null || at[2] !== card) return [];
        // The route's deck: one arm a route, or (a result read before 2026-12-14) one a card.
        const withIt = byId.get(armId(p.name, `route:${at[1]}:with`)) ?? byId.get(armId(p.name, `route:${at[1]}:${card}:with`));
        if (withIt === undefined) return [];
        return [{ route: at[1]!, pay: byId.has(armId(p.name, `route:${at[1]}:with`)) ? (settledEst(a.arm.id) ?? pairBy(withIt, a, scoreOf)) : pairBy(withIt, a, scoreOf) }];
      });
      const grownArm = byId.get(armId(p.name, `card:${card}:grown`));
      const grownDead = byId.get(armId(p.name, "grown:dead"));
      const grown = grownArm === undefined || grownDead === undefined ? null : (settledEst(grownArm.arm.id) ?? pairBy(grownArm, grownDead, scoreOf));
      const meantFor = (m.scalers ?? []).includes(card) && !(m.routes ?? []).some((x) => x.cards.includes(card));
      const above = (e: Est): boolean => settledAt(e, line.pay) === "above";
      const below = (e: Est): boolean => settledAt(e, line.pay) === "below";
      // A first player's card is a dud only where every reading it rests on is below the line: its pay, every deck of a
      // route that holds it, and its grown deck where the census wanted one. One meant for a route no deck holds is
      // unread only once its pay in the starter is below the line. Another player's card is read for the flips.
      const firstOne = p.name === firstName;
      const settledBelow = below(pay) && routes.every((x) => below(x.pay)) && (grown === null ? !(grownWanted && firstOne) : below(grown));
      const verdict: CardRead["verdict"] =
        above(pay) || (payWins.n >= 2 && payWins.lo > 0) ? "pays" : feeds !== null ? "feeds" : routes.some((x) => above(x.pay)) ? "partners" : grown !== null && above(grown) ? "grown" : meantFor && below(pay) ? "unread" : settledBelow && !meantFor ? "dud" : "open";
      const asAny = byId.get(armId(p.name, `card:${card}:dealt-any`)) ?? null;
      const stated: Partial<Record<CensusPart, ArmResult>> = {};
      for (const part of ["beside", "silent"] as const) {
        const a = byId.get(armId(p.name, `card:${card}:${part}`));
        if (a !== undefined) stated[part] = a;
      }
      cards.push({ card, name, player: p.name, pay, payWins, feeds, verdict, runs: pay.n, parts: verdict === "pays" ? null : partsOf(arm, dead, asAny, stated), routes, grown });
    }
  }
  const first = m.players[0]?.name;
  const duds = cards.filter((c) => c.player === first && c.verdict === "dud");
  const open = cards.filter((c) => c.player === first && c.verdict === "open");
  const flips: CensusJudged["flips"][number][] = [];
  if (line.flips && m.players.length > 1) {
    const second = m.players[1]!.name;
    for (const { card, name } of m.cards) {
      const a = cards.find((c) => c.card === card && c.player === first)?.pay;
      const b = cards.find((c) => c.card === card && c.player === second)?.pay;
      if (a === undefined || b === undefined) continue;
      const shown = (x: Est, y: Est): boolean => (x.lo > 0 && y.mean < 0) || (x.hi < 0 && y.mean > 0);
      if (shown(a, b) || shown(b, a)) flips.push({ card, name, a, b });
    }
  }
  const rules: RuleRead[] = [];
  if (first !== undefined) {
    const base = byId.get(armId(first, "base"));
    for (const a of m.arms) {
      if (a.arm.player !== first || a.arm.dealAny.length !== 1) continue;
      const card = a.arm.dealAny[0]!;
      const deck = a.arm.id === armId(first, `base:dealt-any:${card}`) ? "starter" : "added";
      const built = deck === "starter" ? base : byId.get(armId(first, `card:${card}`));
      if (built === undefined) continue;
      const effect = settleEst(differences(built, a, scoreOf), spreads.get(`score:${first}`) ?? 0);
      const fights = Math.max(1, built.agg.fights);
      const f = built.agg.first[card] ?? { with: 0, even: 0 };
      rules.push({ card, name: nameOf.get(card) ?? card, inStarter: m.starter.includes(card), deck, first: Math.round((100 * f.with) / fights) / 100, even: Math.round((100 * f.even) / fights) / 100, effect, lowers: effect.n >= 2 && effect.hi < 0 });
    }
  }
  // Cards whose arms play the same runs, score for score: their own parts change nothing a run sees.
  const same = new Map<string, string[]>();
  for (const a of m.arms) {
    const at = first === undefined ? null : a.arm.id.match(new RegExp(`^${first}:card:([^:]+)$`));
    if (at === null || at === undefined || a.runs.length === 0) continue;
    const k = a.runs.map((r) => `${r.seed}:${r.score}:${r.result}`).join("|");
    same.set(k, [...(same.get(k) ?? []), nameOf.get(at[1]!) ?? at[1]!]);
  }
  const alike = [...same.values()].filter((g) => g.length > 1);
  return { players, cards, duds, open, flips, rules, alike };
}

// ---- words --------------------------------------------------------------------------------------------------------------

const f2 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(2)}`;
const f1 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;
export const est = (e: Est, f: (x: number) => string = f2): string => `${f(e.mean)} [${f(e.lo)}, ${f(e.hi)}]`;
const pct = (x: number): string => `${Math.round(100 * x)}%`;

/** Why a card fails, in a sentence of its measured parts. */
export function whyOf(c: CardRead): string {
  const p = c.parts;
  if (p === null) return "";
  const out: string[] = [];
  if (p.first !== null && p.first.asAny !== null)
    out.push(`a rule deals it into the first hand in ${pct(p.first.share)} of fights where an even deal gives ${pct(p.first.even)}; dealt as any other card it pays ${est(p.first.asAny)}`);
  else if (p.first !== null) out.push(`it is in the first hand in ${pct(p.first.share)} of fights, about what an even deal gives (${pct(p.first.even)})`);
  out.push(`it adds ${f1(p.byTurn.early)} damage a turn up to turn ${p.byTurn.half} and ${f1(p.byTurn.late)} after, and half the fights are over by turn ${p.byTurn.half}`);
  if (p.lostIn !== null) out.push(`its extra lost runs fall in act ${p.lostIn.act} (${p.lostIn.extra} more than with the dead card)`);
  if (p.stated.beside !== undefined) out.push(`holding no place on the board it pays ${est(p.stated.beside)}`);
  if (p.stated.silent !== undefined) out.push(`silent to the risk module it pays ${est(p.stated.silent)}`);
  for (const r of c.routes) out.push(`in the deck of its route ${r.route} it pays ${est(r.pay)}`);
  if (c.verdict === "unread") out.push("it grows with a count, and no route deck the census was given holds it: where it is meant to pay was not read");
  return out.join("; ");
}

/** What to retune in a card that fails, from the part of its pay the census found: the first hand, the turn, the act. */
export function causeOf(c: CardRead): string {
  const p = c.parts;
  if (p === null) return `make ${c.name} pay for its place`;
  if (p.first?.asAny != null && p.first.asAny.mean > 0 && p.first.asAny.mean > c.pay.mean)
    return `the first hand is what it costs: dealt as any other card it pays ${est(p.first.asAny)}, so the rule that deals it first leaves it out, or ${c.name} is made to pay from the first hand`;
  if (p.byTurn.early <= 0 && p.byTurn.late > 0) return `it pays only after turn ${p.byTurn.half}, when half the fights are over, so ${c.name} is made to pay sooner`;
  const lost = p.lostIn === null ? "" : `, and its runs are lost in act ${p.lostIn.act}, so give it what saves those runs`;
  return `over a card never played it adds ${p.byTurn.early >= 0 ? "+" : ""}${p.byTurn.early.toFixed(1)} damage a turn early and ${p.byTurn.late >= 0 ? "+" : ""}${p.byTurn.late.toFixed(1)} late and still costs the run, so what it does is not worth the play it takes${lost}`;
}

/** The census as a page: the line, the players, the price of a place, every card, the flips, the rules. */
export function renderCensus(m: CensusMeasured, j: CensusJudged, line: CensusLine): string {
  const L: string[] = [];
  L.push(`# The dud census: ${m.game}`, "");
  L.push(`${m.difficulty}, ${m.seeds.runs} runs an arm on ${m.seeds.pool} seeds from ${m.seeds.from}, paired by seed; content ${m.contentHash}, engine ${m.engineHash}, players ${m.playerHash}. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above ${line.pay} (census.pay-line), unless it feeds the run (LN81).`, "");
  if (m.making !== undefined) L.push("## How these readings were made", "", ...m.making.lines.map((l) => `- ${l}`), "");
  if (m.budget !== undefined) L.push("## How far it went", "", budgetLine(m.budget), "");
  // A reading kept from an earlier content says so beside its card: a standing reading is never shown as fresh.
  const onOf = new Map(m.arms.flatMap((a) => (a.read === undefined || a.read.on === m.contentHash ? [] : [[a.arm.id, a.read] as const])));
  const standing = (player: string, card: string): string => {
    const r = onOf.get(armId(player, `card:${card}`));
    return r === undefined ? "" : ` (read on content ${r.on}${r.at === "" ? "" : ` of ${r.at.slice(0, 10)}`})`;
  };
  L.push("## The players and the price of a place", "");
  for (const p of j.players) L.push(`- ${p.name} (${p.what}): the starter wins ${p.won} of ${p.runs}; a place costs ${est(p.price)} fights a run, ${est(p.priceWins, f1)} points of runs won; ${p.capped} runs of all its arms stalled (scored as they stood)`);
  L.push("", `The starter's engine as the modules state it: ${m.engine.length === 0 ? "none" : m.engine.join(", ")}.`, "");
  const named = (c: string): string => m.names?.[c] ?? m.cards.find((x) => x.card === c)?.name ?? c;
  L.push(m.routes === undefined || m.routes.length === 0 ? "No route decks: a card meant for a route is read in the bare starter and the deck the census's table drafter grows only." : `The decks a card is meant for (LN79), each the starter and its route's cards: ${m.routes.map((r) => `${r.id} (${r.cards.map(named).join(", ")})`).join("; ")}.`, "");
  for (const p of m.players) {
    L.push(`## ${p.name}`, "", "| Card | Runs | Pay | Runs won | Verdict | Why |", "|---|---|---|---|---|---|");
    for (const c of j.cards.filter((x) => x.player === p.name).sort((a, b) => a.pay.mean - b.pay.mean))
      L.push(`| ${c.name}${standing(p.name, c.card)} | ${c.runs} | ${est(c.pay)} | ${est(c.payWins, f1)} | ${c.verdict === "open" ? "not settled" : c.verdict}${c.feeds === null ? "" : ` (act ${c.feeds.act}: raises ${est(c.feeds.raises)})`} | ${whyOf(c)} |`);
    L.push("");
  }
  L.push("## Not settled: for tuning, faulted nowhere", "");
  L.push(j.open.length === 0 ? "None." : j.open.map((c) => `- ${c.name}: ${est(c.pay)} fights a run on ${c.runs} runs, across the line of ${line.pay}`).join("\n"), "");
  L.push("## A card whose pay changes sign between the players", "");
  L.push(j.flips.length === 0 ? "None." : j.flips.map((f) => `- ${f.name}: ${est(f.a)} and ${est(f.b)}`).join("\n"), "");
  L.push("## Cards that play the same in every run", "");
  L.push(j.alike.length === 0 ? "None." : j.alike.map((g) => `- ${g.join(", ")}: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)`).join("\n"), "");
  L.push("## Rules that deal cards first", "");
  L.push(j.rules.length === 0 ? "No module reordered the draw pile before a first hand." : j.rules.map((r) => `- ${r.name} (${r.deck === "starter" ? "the starter's own" : "one more added"}): in the first hand in ${pct(r.first)} of fights, an even deal ${pct(r.even)}; dealt first against dealt as any other card ${est(r.effect)}${r.lowers ? ": the rule lowers the deck" : ""}`).join("\n"), "");
  return `${L.join("\n")}\n`;
}

/**
 * The census as the selective drafter reads it (the sim's `LiftTable`): for the starter as dealt, each offered card's
 * lift (the starter with it less the starter) and pay (less the starter with a card never played), by the first player.
 * `maxHp`: the game's most health, whose share the score counts, so a point of health is one part in it.
 */
export function liftTable(m: CensusMeasured, maxHp: number): LiftTable {
  const first = m.players[0]!.name;
  const byId = new Map(m.arms.map((a) => [a.arm.id, a] as const));
  const base = byId.get(armId(first, "base"))!;
  const dead = byId.get(armId(first, "dead"))!;
  const cards: Record<string, LiftTable["contexts"][number]["cards"][string]> = {};
  for (const { card } of m.cards) {
    const arm = byId.get(armId(first, `card:${card}`));
    if (arm === undefined) continue;
    const lift = pairBy(arm, base, scoreOf);
    cards[card] = { lift: lift.mean, lo: lift.lo, hi: lift.hi, pay: pairBy(arm, dead, scoreOf).mean, n: lift.n };
  }
  // Each route's deck (harness unit HY-b, gap 4): its cards' worth where they are meant to pay, read by a drafter whose
  // run has started that route. The worth is the card in its place against a dead card there (its pay): the census
  // plays the route's deck once, not the deck less each card.
  const routes = (m.routes ?? []).flatMap((r) => {
    const withIt = byId.get(armId(first, `route:${r.id}:with`));
    if (withIt === undefined) return [];
    const read: Record<string, LiftTable["contexts"][number]["cards"][string]> = {};
    for (const c of new Set(r.cards)) {
      const without = byId.get(armId(first, `route:${r.id}:${c}:dead`));
      if (without === undefined) continue;
      const pay = pairBy(withIt, without, scoreOf);
      read[c] = { lift: pay.mean, lo: pay.lo, hi: pay.hi, pay: pay.mean, n: pay.n };
    }
    return Object.keys(read).length === 0 ? [] : [{ deck: [...m.deck, ...r.cards], route: r.id, cards: read }];
  });
  return { tool: "discover:census", game: m.game, contentHash: m.contentHash, difficulty: m.difficulty, player: m.players[0]!.what, unit: "fights a run (fights won and the health left as a share of the most)", health: 1 / maxHp, contexts: [{ deck: m.deck, cards }, ...routes] };
}

/** Runs of an arm lost, won and capped. */
export const tally = (runs: readonly CensusRun[]): { won: number; lost: number; capped: number } => ({
  won: runs.filter((r) => r.result === "won").length,
  lost: runs.filter((r) => r.result === "lost").length,
  capped: runs.filter((r) => r.result === "capped").length,
});

