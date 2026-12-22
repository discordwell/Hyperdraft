// The run policy's features (blind spot 4, 2026-12-03): every decision outside
// an encounter is scored as a weighted sum of features read from the content's
// data and the observation, never from a card's, relic's or case's name, so a
// card written tomorrow gets a score before any refit. The weights and the play
// rates live in a table (policy/run-policy.json) that `pnpm sim:fit` writes.
//
// A card is a vector of what it does: damage, Block, draw, scry, energy,
// statuses, Grit, Fill, the spend limit, intents, drink, heal, its cost, and
// its symbols against the deck it joins. A Habit's passives and a relic's
// triggers and statics map into the same vector, as the effect times how often
// its hook fires, so one set of weights prices cards, upgrades, Habits and
// relics.

import type { ActNo, Action, Amount, CardDef, CardFace, CardSymbol, Condition, Count, Effect, Game, LegalAction, MapView, Observation, PassPay, Passives, RelicDef, RewardCard, StaticMod, StopDoes, Sym } from "@yard/core";
import { LAST_STOP, SYMBOLS, cardsForSale, fenceOnlyCards, kindPools, modulesOf, removableAt, rewardCards, secondShelfPrice } from "@yard/core";

/** A sparse feature vector. */
export type Features = Record<string, number>;

/** The policy's weights by feature name (flat, so `--run name=N` overrides one). */
export type RunWeights = Readonly<Record<string, number>>;

/**
 * How play goes, measured by the refit's census (fit.ts) over whole runs, so
 * a content change moves them: per encounter, player turns, cards played, and
 * how often each hook fires; the mean of each count where a card is played;
 * the share of plays each condition holds for; and the share of encounters
 * that reach each turn (index n is turn n).
 */
export type PlayRates = {
  readonly turns: number;
  readonly plays: number;
  readonly hooks: Readonly<Record<string, number>>;
  readonly counts: Readonly<Record<string, number>>;
  readonly cond: Readonly<Record<string, number>>;
  readonly reach: readonly number[];
  /**
   * The HP a fight cost, by its case's tier, as LOSS_QUANTILES quantiles of the census's fights (each a 1/k chance;
   * a death counting the HP going in): what an elite lead risks at the HP a run has (eliteRisk). Absent before a census.
   */
  readonly loss?: Readonly<Record<string, readonly number[]>>;
};

/** What the refit says about the table it wrote. */
export type TableAbout = Readonly<Record<string, unknown>>;

export type PolicyTable = {
  readonly version: 1;
  readonly about: TableAbout;
  readonly weights: RunWeights;
  readonly rates: PlayRates;
};

/**
 * The policy a bot plays: the table's weights (with any overrides) and rates. `removesNone`: the player removes no card
 * at the Fence (BotSpec.removesNone), so a Fence visit is priced with no removal.
 */
export type RunPolicy = { readonly weights: RunWeights; readonly rates: PlayRates; readonly deckOverrides?: RunWeights; readonly removesNone?: boolean };

// ---------------------------------------------------------------------------
// Features of what a card, a Habit or a relic does

/**
 * The sign each weight must keep (bots-check D1 and D2, game2-players 2026-12-04): what a card does for you is worth
 * zero or more, what it costs you zero or less, and a lead's enemy HP zero or less. Fitted with free signs, the labels'
 * Act 1 noise put scry at -1.26 and every unnamed operation (topdeck, the pocket) at -1.29, so a free scry lowered every
 * reward card's score; and a lead scored higher the more enemy HP its case held (caseHp +0.75), though rewards go by
 * tier (rule 100), so no player takes the harder case for the same pay. A weight the labels push past zero is held at
 * zero and the rest are fitted again (an active set).
 */
export const SIGNS: Readonly<Record<string, 1 | -1>> = {
  dmg: 1, block: 1, draw: 1, scry: 1, energy: 1, debuff: 1, grit: 1, intent: 1, fill: 1, fillOptional: 1, spend: 1, heal: 1, misc: 1,
  sym: 1, wild: 1, symFit: 1,
  selfDmg: -1, selfDebuff: -1, enemyGrit: -1, cost: -1, drink: -1, caseHp: -1, eliteDeath: -1, eliteCost: -1,
};

/** The card-value features, which the take, buy, remove, Study and relic options share. */
export const CARD_FEATURES = [
  "dmg", "selfDmg", "block", "draw", "scry", "energy", "debuff", "selfDebuff", "grit", "enemyGrit", "intent", "fill", "fillOptional",
  "spend", "heal", "gold", "drink", "misc", "cost", "exhaust", "habit", "sym", "wild", "symFit", "junk",
] as const;

/** A Spent: text happens when the card is spent, about half of the times it is drawn and used (the bible's 40% spent). */
const SPENT_SHARE = 0.5;
/** A delayed effect happens next turn unless the encounter ends first. */
const DELAY_SHARE = 0.9;

function add(x: Features, k: string, v: number): void {
  if (v !== 0 && Number.isFinite(v)) x[k] = (x[k] ?? 0) + v;
}

function countKey(c: Count): string {
  switch (c.count) {
    case "differentSymbols":
      return `differentSymbols.${c.in}`;
    case "statusStacks":
      return "statusStacks";
    case "playedThisTurn":
      return c.only === "drink" ? "playedThisTurn.drink" : "playedThisTurn";
    default:
      return c.count;
  }
}

/** A count's mean where a card is played (rates.counts), or 1 when the census never saw it. */
export function countMean(c: Count, rates: PlayRates): number {
  return rates.counts[countKey(c)] ?? 1;
}

function amountOf(a: Amount, rates: PlayRates): number {
  return typeof a === "number" ? a : a.base + a.per * countMean(a.of, rates);
}

const logistic = (z: number): number => 1 / (1 + Math.exp(-z));

/** The share of plays (or of a hook's fires) a condition holds for, from the census; turnIs reads the turn reach. */
export function condShare(c: Condition | null, rates: PlayRates): number {
  if (c === null) return 1;
  switch (c.cond) {
    case "paired":
      return rates.cond["paired"] ?? 0.35;
    case "targetDefeated":
      return rates.cond["targetDefeated"] ?? 0.3;
    case "hasMeter":
      return rates.cond["meter"] ?? 0.2;
    case "passed":
      return 0.05;
    case "turnIs":
      // Once an encounter, if it gets there; a per-turn hook fires `turns` times, so the share of fires is reach / turns.
      return (rates.reach[c.turn] ?? 0) / Math.max(1, rates.turns);
    case "flag":
    case "piece":
      return 0.5;
    case "statusesOnEnemies":
      return 0.4 ** c.statuses.length;
    case "compare": {
      const m = countMean(c.of, rates);
      // A smooth step around the threshold: the mean is a mean, so a threshold at it holds about half the time.
      return "atLeast" in c ? logistic((m - c.atLeast + 0.5) * 1.5) : logistic((c.atMost - m + 0.5) * 1.5);
    }
  }
}

const SELF = new Set(["player", "self"]);

/** Adds what `effect` does, times `mult`, to `x`. */
export function effectFeatures(effect: Effect, mult: number, rates: PlayRates, x: Features): void {
  const enemies = rates.counts["enemies"] ?? 1.5;
  for (const op of effect) {
    switch (op.op) {
      case "damage": {
        const hits = typeof op.times === "number" ? op.times : amountOf(op.times, rates);
        const n = amountOf(op.amount, rates) * hits * mult;
        if (op.target.sel === "player") add(x, "selfDmg", n);
        else add(x, "dmg", op.target.sel === "allEnemies" ? n * enemies : n);
        break;
      }
      case "block":
        add(x, "block", amountOf(op.amount, rates) * mult);
        break;
      case "draw":
        add(x, "draw", amountOf(op.n, rates) * mult);
        break;
      case "scry":
        add(x, "scry", amountOf(op.n, rates) * mult);
        break;
      case "gainEnergy":
        add(x, "energy", amountOf(op.n, rates) * mult);
        break;
      case "drink":
        add(x, "drink", op.n * mult);
        break;
      case "addDrunk":
        add(x, "drink", op.n * mult);
        break;
      case "applyStatus": {
        const stacks = amountOf(op.stacks, rates);
        const n = stacks * mult;
        const targets = op.target.sel === "allEnemies" ? enemies : 1;
        if (SELF.has(op.target.sel)) add(x, op.status === "grit" ? "grit" : "selfDebuff", n);
        // Bleeding on an enemy is damage: n stacks tick n, n-1, ... 1 (rule 77). As a "debuff" beside Exposed and Shaken
        // its weight fitted to 0 and the expert took The Long Con on 0 of 57 offers (tune-cards, 2026-12-06).
        else if (op.status === "bleeding") add(x, "dmg", ((stacks * (stacks + 1)) / 2) * mult * targets);
        else add(x, op.status === "grit" ? "enemyGrit" : "debuff", n * targets);
        break;
      }
      case "gainGrit":
        add(x, "grit", amountOf(op.n, rates) * mult);
        break;
      case "changeIntent":
        add(x, "intent", (op.target.sel === "allEnemies" ? enemies : 1) * mult);
        break;
      case "fill":
        add(x, op.on === "optional" ? "fillOptional" : "fill", amountOf(op.n, rates) * mult);
        break;
      case "spendLimit":
        // An encounter-long change counts for the turns an encounter has left, about half of them.
        add(x, "spend", op.delta * (op.lasts === "encounter" ? Math.max(1, rates.turns / 2) : 1) * mult);
        break;
      case "heal":
        add(x, "heal", amountOf(op.amount, rates) * mult);
        break;
      case "reward":
        if (op.grant.grant === "gold") add(x, "gold", op.grant.amount * mult);
        else add(x, "misc", 2 * mult);
        break;
      case "if": {
        const p = condShare(op.cond, rates);
        effectFeatures(op.then, mult * p, rates, x);
        effectFeatures(op.else, mult * (1 - p), rates, x);
        break;
      }
      case "delay":
        effectFeatures(op.effect, mult * DELAY_SHARE, rates, x);
        break;
      case "setPaired":
        // Guess: a card made Paired is worth about a fifth of an unnamed effect (its Paired: text, rule 94, fires only on some cards).
        add(x, "misc", 0.2 * mult);
        break;
      default:
        add(x, "misc", mult);
    }
  }
}

/**
 * What a static modifier does a turn, in the card features. The census cannot
 * see a static it does not hold, so these readings are guesses written from
 * the rules (each says what it reads), scaled by the census's rates where one
 * applies.
 */
function staticFeatures(s: StaticMod, perTurn: number, rates: PlayRates, x: Features, healBase: number): void {
  const turns = Math.max(1, rates.turns);
  const hook = (h: string) => (rates.hooks[h] ?? 0) / turns;
  switch (s.mod) {
    case "drawPerTurn":
      return add(x, "draw", s.delta * perTurn);
    case "energyPerTurn":
      return add(x, "energy", s.delta * perTurn);
    case "spendLimitAlways":
      return add(x, "spend", s.delta * perTurn * condShare(s.when ?? null, rates));
    case "hunchBonus":
      return add(x, "fill", s.n * hook("hunch") * perTurn);
    case "hunchThreshold":
      // Guess: each step the threshold drops below the rules' 4 is a quarter of a Hunch a turn.
      return add(x, "fill", Math.max(0, 4 - s.n) * 0.25 * perTurn);
    case "floorRule":
      return add(x, "fill", ((s.wilds ?? 1) - 1) * hook("floor") * perTurn + (s.minSpent !== undefined ? 0.1 * perTurn : 0));
    case "symbolIsWild":
      // Guess: about one spent card a turn shows the symbol, and a wild fills where it does not.
      return add(x, "fill", 0.3 * perTurn);
    case "scryBonus":
      return add(x, "scry", s.n * hook("scried") * perTurn);
    case "economy":
      // Run numbers, read once a case (a heal) or once a day; guesses in the card features' units.
      // A `set` is read against the heal it replaces (Head Start sets it to 0: Her Mark 5, the read's defect 2).
      if (s.field === "healAfterCase") return add(x, "heal", (s.set !== undefined ? s.set - healBase : (s.delta ?? 0)) * perTurn / turns);
      return add(x, "misc", (s.field === "studyUpgrades" ? 3 : s.field === "offDutyPerAct" ? 2 : 1) * (s.delta ?? 1) * perTurn / turns);
    case "enemyStatusesStay":
      return add(x, "debuff", hook("statusApplied.enemy") * perTurn);
    case "energyCarry":
      return add(x, "energy", 0.3 * perTurn);
    case "spendFromWindow":
      return add(x, "spend", 0.3 * perTurn);
    case "endOfTurnKeep":
      return add(x, "misc", (s.which === "all" ? 2 : 1) * perTurn);
    case "hideIntents":
      return add(x, "misc", -2 * perTurn);
    case "firstDrinkFree":
      return add(x, "drink", -Math.min(1, rates.hooks["drinkPlayed"] ?? 0) * perTurn / turns);
    case "deadSpendWild":
    case "missPaid":
      // Guess: they act only on a turn read at Drunk 3 or more, as rare as the bill's turns were (drunk verify, 2.7%).
      return add(x, "misc", 0.1 * perTurn);
  }
}

/**
 * Passives as card features. `perFire(hook)` is what one fire of a trigger on
 * that hook counts as; statics count `perTurn` a turn.
 */
function passiveFeatures(p: Passives, perFire: (hook: string) => number, perTurn: number, rates: PlayRates, x: Features, healBase = 0): void {
  for (const t of p.triggers) {
    const hook = t.on === "statusApplied" ? `statusApplied.${t.to}` : t.on === "playerStepFilled" && t.optional ? "playerStepFilled.optional" : t.on;
    effectFeatures(t.effect, perFire(hook) * condShare(t.when, rates), rates, x);
  }
  for (const s of p.statics) staticFeatures(s, perTurn, rates, x, healBase);
}

/** Symbols in the deck, by kind, as shares of all non-wild symbols. */
export function deckShares(obs: Observation): Record<Sym, number> {
  return sharesOf(obs.run.deck.map((c) => c.symbols));
}

/** The shares of each symbol among these cards' non-wild symbols. */
export function sharesOf(cards: readonly (readonly CardSymbol[])[]): Record<Sym, number> {
  const counts: Partial<Record<Sym, number>> = {};
  let total = 0;
  for (const symbols of cards)
    for (const s of symbols) {
      if (s === "wild") continue;
      counts[s] = (counts[s] ?? 0) + 1;
      total++;
    }
  const share = {} as Record<Sym, number>;
  for (const s of SYMBOLS) share[s] = total === 0 ? 0 : (counts[s] ?? 0) / total;
  return share;
}

/** Keyed by the card's definition object, so content with an override (a new object on its path) is read afresh. */
const cardCache = new WeakMap<PlayRates, WeakMap<CardDef, { base?: Features; upgraded?: Features }>>();

/** What a card does, before its symbols meet the deck; cached per definition, level and rates. */
function faceFeatures(def: CardDef, upgraded: boolean, rates: PlayRates): Features {
  let byRates = cardCache.get(rates);
  if (byRates === undefined) cardCache.set(rates, (byRates = new WeakMap()));
  let entry = byRates.get(def);
  if (entry === undefined) byRates.set(def, (entry = {}));
  const known = upgraded ? entry.upgraded : entry.base;
  if (known !== undefined) return known;
  const x: Features = {};
  if (def.type === "junk") x["junk"] = 1;
  else {
    const face: CardFace = upgraded ? def.upgraded : def.base;
    effectFeatures(face.effect, 1, rates, x);
    if (face.spent !== undefined) effectFeatures(face.spent, SPENT_SHARE, rates, x);
    add(x, "cost", face.cost);
    if (face.keywords.includes("exhaust")) add(x, "exhaust", 1);
    if (face.keywords.includes("pocket") || face.keywords.includes("both")) add(x, "misc", 0.5);
    for (const s of def.symbols) add(x, s === "wild" ? "wild" : "sym", 1);
    if (def.type === "habit") {
      x["habit"] = 1;
      // In play from the turn it is played: about half the encounter's turns, and never its start.
      const turns = Math.max(1, rates.turns);
      const half = turns / 2;
      const passives = (upgraded ? def.upgraded : def.base).passives;
      passiveFeatures(passives, (h) => (h === "encounterStart" ? 0 : ((rates.hooks[h] ?? 0) / turns) * half), half, rates, x);
    }
  }
  if (upgraded) entry.upgraded = x;
  else entry.base = x;
  return x;
}

/**
 * A card its module fires: data under `mech`, and a face whose every operation is a `mech` operation of a module that
 * holds that data, or no operation at all (the second game's course lays every card through its turn's end; the fourth
 * game's train plays every card through one `mech` operation, T5 r1 finding 1). Its face says nothing a feature can
 * read, so it carries a feature of its own, `moduleCardKey`, which the fit values (`priorWeights`) and a table without
 * it leaves at 0, and the worth its module states (Mechanic.cardWorth). A2 (2026-12-12; ledger LN164): read by its face
 * alone, every delve card scored its width's cost and the take below a skip, so every harness player skipped every
 * reward, the run's first choice included.
 */
export function firedByModule(def: CardDef): boolean {
  if (def.type === "junk" || def.mech === undefined || Object.keys(def.mech).length === 0) return false;
  const data = def.mech;
  return def.base.effect.every((op) => op.op === "mech" && data[op.id] !== undefined);
}

/**
 * What the game's modules say one play of a card is worth (Mechanic.cardWorth), in the policy's `misc`; 0 for Junk and
 * where none says.
 */
export function moduleCardWorth(game: Game, def: CardDef, upgraded: boolean): number {
  if (def.type === "junk") return 0;
  return modulesOf(game).reduce((n, m) => n + (m.cardWorth?.(game, def.id, upgraded) ?? 0), 0);
}

/** The feature that values a card its module fires (`firedByModule`). */
export const moduleCardKey = (card: string): string => `card.${card}`;

/** The weights a fit pulls toward for this game: the prior's, and 0 for each card its module fires. */
export function priorWeights(game: Game, prior: RunWeights): RunWeights {
  const own = Object.values(game.content.cards).filter((d) => firedByModule(d)).map((d) => [moduleCardKey(d.id), 0] as const);
  return own.length === 0 ? prior : { ...prior, ...Object.fromEntries(own) };
}

/** A card's features in a deck with these symbol shares: what it does, and its symbols' share of the deck's. */
export function cardFeatures(game: Game, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined) return { junk: 1 };
  const x = { ...faceFeatures(def, upgraded, rates) };
  if (def.type !== "junk") for (const s of def.symbols) if (s !== "wild") add(x, "symFit", shares[s]);
  if (firedByModule(def)) x[moduleCardKey(def.id)] = 1;
  // What its module operations do, as the module prices a play (Mechanic.cardWorth; ask beast T5-run-blind; last-train
  // T5 r1 finding 1), weighed as a relic's worth is.
  const worth = moduleCardWorth(game, def, upgraded);
  if (worth !== 0) add(x, "misc", worth);
  return x;
}

/**
 * A relic's features: each trigger's effect times its hook's fires an
 * encounter over the plays a deck card gets an encounter (rates.plays over the
 * deck), so a relic that blocks 8 at every encounter's start counts as that
 * Block on as many cards as one card's plays make up; statics a turn alike. `healBase` is the run's heal after a case,
 * which a relic that sets it replaces (only boss relics do, so the elite and Fence pools pass none).
 */
export function relicFeatures(def: RelicDef, deckSize: number, rates: PlayRates, healBase = 0, game?: Game): Features {
  const x: Features = {};
  const perEncounter = Math.max(1, deckSize) / Math.max(1, rates.plays);
  passiveFeatures(def.passives, (h) => (rates.hooks[h] ?? (h === "encounterStart" || h === "caseClosed" ? 1 : 0)) * perEncounter, Math.max(1, rates.turns) * perEncounter, rates, x, healBase);
  // A relic a module reads by its id is worth what the module says a fight (Mechanic.relicWorth), weighed as a passive's
  // health a fight is (ask beast T5-relic-value).
  const worth = game === undefined ? 0 : modulesOf(game).reduce((n, m) => n + (m.relicWorth?.(game, def.id) ?? 0), 0);
  if (worth !== 0) add(x, "misc", worth * perEncounter);
  return x;
}

export function dot(w: RunWeights, x: Features): number {
  let s = 0;
  for (const k in x) s += (w[k] ?? 0) * x[k]!;
  return s;
}

function scaled(x: Features, m: number, into: Features = {}): Features {
  for (const k in x) add(into, k, x[k]! * m);
  return into;
}

// ---------------------------------------------------------------------------
// The options

/**
 * What the board's scoring reads, and nothing else: the run's public numbers,
 * the deck and relics, the open leads and the off-duty days left. The bot
 * reads it off its observation (boardInput); a model player's recorded board
 * (players.ts) gives the same, so both are scored alike.
 */
export type BoardInput = {
  readonly difficulty?: Observation["run"]["difficulty"];
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly deck: readonly { readonly card: string; readonly upgraded: boolean }[];
  /** The deck's symbol shares, as the screen prints its cards' symbols. */
  readonly shares: Record<Sym, number>;
  readonly relics: readonly string[];
  /**
   * The off-duty actions that can still be taken this act: the board's usable count (rule 109 as ruling 22 makes it,
   * 2026-12-04: earned, not taken up front), which is the actions left when any free day may be taken.
   */
  readonly offDutyLeft: number;
  readonly leads: readonly { readonly lead: string; readonly hints: readonly Sym[]; readonly lastDay: number; readonly soured: boolean; readonly redPencil: boolean }[];
  /** The act's map, for a run travelled on one (core run/map.ts `MapView`): what `travel` is scored by. */
  readonly map?: MapView;
  /** The act the run is in: whose last fight a stop walked past may add to (`routeFeatures`). Absent: the first act. */
  readonly act?: number;
};

export function boardInput(obs: Observation): BoardInput {
  const s = obs.screen;
  return {
    difficulty: obs.run.difficulty, day: obs.run.day, hp: obs.run.hp, maxHp: obs.run.maxHp, gold: obs.run.gold,
    deck: obs.run.deck, shares: deckShares(obs), relics: obs.run.relics.map((r) => r.relic),
    offDutyLeft: s.view === "board" ? s.offDutyUsable : 0, leads: s.view === "board" ? s.leads : [],
    ...(obs.run.map === undefined ? {} : { map: obs.run.map, act: obs.run.act }),
  };
}

const isJunk = (game: Game, card: string): boolean => game.content.cards[card as keyof typeof game.content.cards]?.type === "junk";

/** The features of each board action (follow a lead, go off duty, walk the beat; anything else empty). */
export function boardFeatures(game: Game, b: BoardInput, actions: readonly Action[], p: RunPolicy): Features[] {
  const left = Math.max(0, game.content.economy.daysPerAct - b.day);
  const actShare = b.day / Math.max(1, game.content.economy.daysPerAct);
  const urgency = b.offDutyLeft / Math.max(1, left + 1);
  const hpFrac = b.maxHp === 0 ? 0 : b.hp / b.maxHp;
  let study: Features | null = null;
  let fence: Features | null = null;
  let relic: Features | null = null;
  return actions.map((a) => {
    const x: Features = {};
    if (a.t === "follow") {
      const lead = b.leads.find((l) => l.lead === a.lead);
      x["follow"] = 1;
      if (lead !== undefined) {
        const hint = lead.hints[a.route ?? 0];
        if (hint !== undefined) add(x, "followHint", b.shares[hint] * 5);
        if (lead.lastDay <= b.day) x["followExpiring"] = 1;
        if (lead.soured) x["followSoured"] = 1;
        if (lead.redPencil) {
          // Elites as chosen risk (act1-rulings item 10; the owner, BRIEF 5.2, 2026-12-04: "because elites drop better
          // gear (they drop artifacts, the things that you will need to empower your build), then you want to be playing
          // a more risky Act 1 intentionally"): an elite lead is worth the relic it drops to this build, read as that
          // relic's features (scored by the weights that score every card and relic), against what its fight risks at
          // the HP the run has (eliteRisk), with no fixed HP line.
          x["elite"] = 1;
          scaled((relic ??= eliteRelicFeatures(game, b, p)), 1, x);
          const risk = eliteRisk(b.hp, p.rates);
          add(x, "eliteDeath", risk.death);
          add(x, "eliteCost", risk.cost / 10);
          // An elite met later meets a deck with more cards and upgrades in it.
          add(x, "eliteDay", actShare);
        }
      }
      add(x, "caseHp", caseHp(game, a.lead, a.route, b.difficulty) / 10);
    } else if (a.t === "offDuty") {
      add(x, "urgency", urgency);
      if (a.what === "rest") {
        x["restBase"] = 1;
        const heal = Math.min(b.maxHp - b.hp, Math.floor((b.maxHp * game.content.economy.restHeal) / 10000));
        add(x, "rest", heal / Math.max(1, b.maxHp));
        add(x, "restLow", Math.max(0, 0.5 - hpFrac) * 10);
      } else if (a.what === "study") {
        x["study"] = 1;
        add(x, "studyDay", actShare);
        if (!b.deck.some((c) => !c.upgraded && !isJunk(game, c.card))) x["studyNone"] = 1;
        else scaled((study ??= studyFeatures(game, b.deck, p, studyUpgrades(game, b.relics), b.shares)), 1, x);
      } else {
        x["fence"] = 1;
        scaled((fence ??= fenceFeatures(game, b, p)), 1, x);
      }
    } else if (a.t === "walkBeat") x["walk"] = 1;
    else if (a.t === "travel" && b.map !== undefined) return routeFeatures(game, b, b.map, a.stop, p);
    return x;
  });
}

/**
 * How much of what lies a row further on a route counts, against the stop taken now: what is further away is less
 * sure (the deck, the HP and the relics change on the way), so each row on counts this much of the one before.
 */
export const ROUTE_AHEAD = 0.8;

/** The HP a fight of this tier costs on average, from the census's fights (PlayRates.loss); no census, none. */
function meanLoss(rates: PlayRates, tier: string): number {
  const q = rates.loss?.[tier];
  return q === undefined || q.length === 0 ? 0 : q.reduce((a, x) => a + x, 0) / q.length;
}

/**
 * A stop of the map scored as the board scores the same thing (a fight as a lead of its tier, a harder one with what
 * an elite pays and risks; the Rest, the Study, the Fence as on a day off), at the HP the route reaches it with, and
 * the HP it leaves: a fight costs its tier's mean loss, a rest heals. A stop hidden on purpose, and the last fight that
 * every route ends on, score nothing.
 */
function stopFeatures(game: Game, b: BoardInput, kind: string, row: number, rows: number, hp: number, p: RunPolicy): { readonly x: Features; readonly hp: number } {
  const def = game.content.map?.kinds[kind];
  if (def === undefined || kind === LAST_STOP) return { x: {}, hp };
  return doesFeatures(game, b, def.does, row, rows, hp, p);
}

/** stopFeatures by what the stop does; a stop of one thing or another (`StopDoes` either) is worth the best it offers. */
function doesFeatures(game: Game, b: BoardInput, does: StopDoes, row: number, rows: number, hp: number, p: RunPolicy): { readonly x: Features; readonly hp: number } {
  const x: Features = {};
  const share = (row + 1) / Math.max(1, rows + 1);
  const at = { ...b, hp };
  const def = { does };
  switch (def.does.does) {
    case "either": {
      const each = def.does.of.map((o) => doesFeatures(game, b, { does: o }, row, rows, hp, p));
      return each.reduce((a, c) => (dot(p.weights, c.x) > dot(p.weights, a.x) ? c : a));
    }
    case "fight": {
      x["follow"] = 1;
      if (def.does.tier !== "elite") return { x, hp: Math.max(1, hp - meanLoss(p.rates, "normal")) };
      x["elite"] = 1;
      scaled(eliteRelicFeatures(game, at, p), 1, x);
      const risk = eliteRisk(hp, p.rates);
      add(x, "eliteDeath", risk.death);
      add(x, "eliteCost", risk.cost / 10);
      add(x, "eliteDay", share);
      return { x, hp: Math.max(1, hp - meanLoss(p.rates, "elite")) };
    }
    case "rest": {
      const heal = Math.min(b.maxHp - hp, Math.floor((b.maxHp * game.content.economy.restHeal) / 10000));
      x["restBase"] = 1;
      add(x, "rest", heal / Math.max(1, b.maxHp));
      add(x, "restLow", Math.max(0, 0.5 - hp / Math.max(1, b.maxHp)) * 10);
      return { x, hp: hp + heal };
    }
    case "study":
      x["study"] = 1;
      add(x, "studyDay", share);
      if (!b.deck.some((c) => !c.upgraded && !isJunk(game, c.card))) x["studyNone"] = 1;
      else scaled(studyFeatures(game, b.deck, p, studyUpgrades(game, b.relics), b.shares), 1, x);
      return { x, hp };
    case "fence":
      x["fence"] = 1;
      scaled(fenceFeatures(game, at, p), 1, x);
      return { x, hp };
    case "prize":
      // No fight, so no HP spent: what its relics give, scored as an elite's relic is.
      x["prize"] = 1;
      if ((def.does.relics ?? 0) > 0) scaled(eliteRelicFeatures(game, at, p), 1, x);
      return { x, hp };
    case "event":
      // No fight either: a choice the game's modules give there (delve's events, A4 r3), scored as a prize stop is, so a
      // policy fitted on the prize stop it replaced (delve's bench) keeps its weight for it.
      x["prize"] = 1;
      return { x, hp };
  }
}

/**
 * The HP an enemy costs in a fight: its moves' hits on the mean, each turn of a fight as long as the census's (PlayRates
 * `turns`). What a flag adds to a later fight is priced so, from the content's own numbers.
 */
function enemyCost(game: Game, enemy: string, rates: PlayRates): number {
  const def = game.content.enemies[enemy as keyof typeof game.content.enemies];
  if (def === undefined || def.pattern.actions.length === 0) return 0;
  const hits = (effect: Effect): number =>
    effect.reduce((t, op) => t + (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? op.amount * op.times : op.op === "if" ? Math.max(hits(op.then), hits(op.else)) : 0), 0);
  return (def.pattern.actions.reduce((t, a) => t + hits(a.effect), 0) / def.pattern.actions.length) * rates.turns;
}

/**
 * What walking past a stop of `kind` costs the act's last fight (harness unit HR-A: on the map's fixture plan each hard
 * fight walked past is one more enemy at the boss, and a planner that scored only the stops it took routed round them
 * and lost 48% of Hard runs where a random route lost 28%): the enemies the `passed` flag of its case adds to the act's
 * boss (a slot of its, or of a wave's, held by the flag, rule 105), priced by `enemyCost`, on the mean over the cases
 * the kind deals. Nothing for a kind whose cases set no flag a boss reads.
 */
function passedCost(game: Game, act: number, kind: string, rates: PlayRates): number {
  const rules = game.content.map;
  const d = rules?.kinds[kind];
  if (rules?.passed === undefined || d === undefined || d.does.does !== "fight") return 0;
  const pool = kindPools(game, act as ActNo, rules).get(kind) ?? [];
  const a = game.content.acts.find((x) => x.act === act);
  if (pool.length === 0 || a === undefined) return 0;
  const bosses = [a.boss.fallback, ...a.boss.variants.map((v) => v.case)].flatMap((c) => (game.content.cases[c] === undefined ? [] : [game.content.cases[c]!]));
  const adds = (flag: string): number =>
    Math.max(0, ...bosses.map((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].filter((slot) => slot.ifFlag === flag).reduce((t, slot) => t + enemyCost(game, slot.enemy, rates), 0)));
  return pool.reduce((t, c) => t + (rules.passed![c] === undefined ? 0 : adds(rules.passed![c]!)), 0) / pool.length;
}

/**
 * What walking past stops costs as the route walks past them: the HP their flags add to the act's last fight
 * (`passedCost`), read as an elite lead's risk is (eliteRisk's cost, and the death it adds), on the census's last fights
 * at the HP the route has there, with what earlier stops of the route already added. Nothing when nothing is added, so
 * a map whose stops set no flag a boss reads is planned as before.
 */
/**
 * What a fight stop carries into the run (core Mechanic.carry; ask delve A1-route-carry), priced as walking past a stop
 * is (`passingFeatures`), the other way: the act's last fight costs `carry` less, so its risk of death falls.
 */
function carryFeatures(hp: number, before: number, carry: number, rates: PlayRates): Features {
  if (carry <= 0) return {};
  const q = rates.loss?.["boss"];
  const loss = q === undefined || q.length === 0 ? [0] : q;
  const death = (added: number): number => loss.filter((x) => x + added >= hp).length / loss.length;
  return { eliteCost: -carry / 10, eliteDeath: death(before - carry) - death(before) };
}

/** What winning a fight of a stop's kind carries into the run, by the game's modules (core Mechanic.carry); 0 for any other stop. */
function carryOf(game: Game, kind: string): number {
  const d = game.content.map?.kinds[kind]?.does;
  if (d?.does !== "fight") return 0;
  const { defining, risk } = game.rules.mechanics;
  return [defining, risk].reduce((t, m) => t + (m?.carry?.(game, d.tier === "elite" ? "elite" : "normal") ?? 0), 0);
}

function passingFeatures(hp: number, before: number, extra: number, rates: PlayRates): Features {
  if (extra <= 0) return {};
  const q = rates.loss?.["boss"];
  const loss = q === undefined || q.length === 0 ? [0] : q;
  const death = (added: number): number => loss.filter((x) => x + added >= hp).length / loss.length;
  return { eliteCost: extra / 10, eliteDeath: death(before + extra) - death(before) };
}

/**
 * Going on to `stop`: its own features, then the best route on from it to the last fight, each row on counted by
 * `ROUTE_AHEAD` (a route is scored by the policy's weights, so the bot weighs the whole act ahead as it weighs a day's
 * leads). The HP each stop is met with is carried along the route (`stopFeatures`), and so is what the stops a route
 * walks past add to the act's last fight (`passedCost`), scored at the step that walks past them
 * (`passingFeatures`). Routes are walked once a stop, an HP and an added cost, so a long map costs no more than its
 * stops times those.
 */
export function routeFeatures(game: Game, b: BoardInput, map: MapView, stop: string, p: RunPolicy): Features {
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const onFrom = new Map<string, string[]>();
  for (const [a, c] of map.paths) onFrom.set(a, [...(onFrom.get(a) ?? []), c]);
  const cost = new Map<string, number>();
  const passing = (kind: string): number => {
    let c = cost.get(kind);
    if (c === undefined) cost.set(kind, (c = passedCost(game, b.act ?? game.content.acts[0].act, kind, p.rates)));
    return c;
  };
  // Going to `id` walks past the rest of its row, each stop not yet behind the player.
  const walkedPast = (id: string): number => {
    const s = byId.get(id);
    return s === undefined ? 0 : map.stops.filter((o) => o.row === s.row && o.id !== id && o.been === undefined).reduce((t, o) => t + passing(o.kind), 0);
  };
  const memo = new Map<string, { readonly x: Features; readonly v: number }>();
  /** The route on through `id`, reached at `hp` with `added` already added to the last fight, and walking past `extra` more to reach it. */
  const via = (id: string, hp: number, added: number, extra: number): { readonly x: Features; readonly v: number } => {
    const c = best(id, hp, added + extra);
    const x = { ...c.x };
    scaled(passingFeatures(hp, added, extra, p.rates), 1, x);
    return { x, v: dot(p.weights, x) };
  };
  const best = (id: string, hp: number, added: number): { readonly x: Features; readonly v: number } => {
    const key = `${id}@${Math.round(hp)}@${Math.round(added)}`;
    const known = memo.get(key);
    if (known !== undefined) return known;
    const s = byId.get(id)!;
    const here = stopFeatures(game, b, s.kind, s.row, map.rows, hp, p);
    // What a fight here carries makes the last fight cost less from here on (core Mechanic.carry).
    const carry = s.been === undefined ? carryOf(game, s.kind) : 0;
    let on: { readonly x: Features; readonly v: number } | null = null;
    for (const n of onFrom.get(id) ?? []) {
      const c = via(n, here.hp, added - carry, walkedPast(n));
      if (on === null || c.v > on.v) on = c;
    }
    const x = { ...here.x };
    scaled(carryFeatures(here.hp, added, carry, p.rates), 1, x);
    if (on !== null) scaled(on.x, ROUTE_AHEAD, x);
    const out = { x, v: dot(p.weights, x) };
    memo.set(key, out);
    return out;
  };
  return byId.has(stop) ? via(stop, b.hp, 0, walkedPast(stop)).x : {};
}

/**
 * The relic an elite case pays (rule 100, the maintainer's ruling 23, 2026-12-04: the choice of `eliteRelicOffer`
 * drawn evenly from the common, uncommon and rare relics the run does not own): the features of the one this policy
 * would take, in expectation over the draw. Each relic of the pool is scored by the weights that score every card and
 * relic; the one ranked i-th of n is taken when it is drawn and none ranked above it is, a chance of C(n-i, k-1) / C(n,
 * k) for a choice of k (the first i-1 left out, it and k-1 of the n-i below drawn).
 */
export function eliteRelicFeatures(game: Game, b: BoardInput, p: RunPolicy): Features {
  const owned = new Set(b.relics);
  const pool = Object.values(game.content.relics)
    .filter((r) => (r.rarity === "common" || r.rarity === "uncommon" || r.rarity === "rare") && !owned.has(r.id))
    .map((r) => {
      const x = relicFeatures(r, b.deck.length, p.rates, 0, game);
      return { x, v: dot(p.weights, x) };
    })
    .sort((a, c) => c.v - a.v);
  const n = pool.length;
  const k = Math.min(n, Math.max(1, game.content.economy.eliteRelicOffer));
  const out: Features = {};
  // C(n-i, k-1) / C(n, k) for i = 1..n, worked out as a running ratio so no factorial is formed.
  let chance = n === 0 ? 0 : k / n;
  pool.forEach((r, i) => {
    if (chance > 0) scaled(r.x, chance, out);
    // From rank i+1 to i+2: C(n-i-2, k-1) / C(n-i-1, k-1) = (n-i-k) / (n-i-1).
    chance = n - i - 1 <= 0 ? 0 : (chance * Math.max(0, n - i - k)) / (n - i - 1);
  });
  return out;
}

/**
 * What an elite's fight risks at `hp`, from the census's elite fights (PlayRates.loss, each quantile a 1/k chance): the
 * chance it costs `hp` or more, which is a death, and the HP it costs, a death counted at `hp`. No census, no risk read.
 */
export function eliteRisk(hp: number, rates: PlayRates): { readonly death: number; readonly cost: number } {
  const q = rates.loss?.["elite"];
  if (q === undefined || q.length === 0) return { death: 0, cost: 0 };
  return { death: q.filter((x) => x >= hp).length / q.length, cost: q.reduce((a, x) => a + Math.min(x, hp), 0) / q.length };
}

/** The features of taking or buying a card into a deck of `deckSize` cards with these symbol shares on `day`. */
function gainFeatures(game: Game, deckSize: number, day: number, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = cardFeatures(game, card, upgraded, rates, shares);
  add(x, "takeDeck", Math.max(0, deckSize - 16));
  add(x, "takeDay", day / Math.max(1, game.content.economy.daysPerAct));
  return x;
}

/**
 * A card reward's take: its features and `take`, the cost of one more card in the deck (the draws it dilutes), which a
 * card that costs nothing and draws a card does not pay: played, it gives back the draw it took. Without this the refit
 * of 2026-12-05 (take -3.0) skipped a free scry that draws, which no competent player does (bots-check D1's test).
 */
function takeFeatures(game: Game, deckSize: number, day: number, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  return { ...gainFeatures(game, deckSize, day, card, upgraded, rates, shares), take: replacesItself(game, card, upgraded) ? 0 : 1 };
}

/** A card that costs 0 energy and draws at least one card whatever happens: it takes no draw from a hand. */
function replacesItself(game: Game, card: string, upgraded: boolean): boolean {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return false;
  const face = upgraded ? def.upgraded : def.base;
  return face.cost === 0 && face.effect.some((op) => op.op === "draw" && typeof op.n === "number" && op.n >= 1);
}

/**
 * What passing a card pays (core rewards.ts `passPay`; the owner, 2026-12-22, BRIEF 5.95), by the features that price
 * health and money elsewhere: the health as a rest's, a share of the most she can have, and the money as money gained.
 */
export function passFeatures(pay: PassPay | undefined, maxHp: number): Features {
  const x: Features = {};
  if (pay === undefined) return x;
  add(x, "rest", pay.health / Math.max(1, maxHp));
  add(x, "gold", pay.gold);
  return x;
}

/** One of the run's money in points of health, by the weights `passFeatures` reads; 0 where they price no health. */
export function moneyInHealth(w: RunWeights, maxHp: number): number {
  const health = (w["rest"] ?? 0) / Math.max(1, maxHp);
  return health > 0 ? Math.max(0, w["gold"] ?? 0) / health : 0;
}

/** The symbol shares of a deck given as card ids, read from each card's printed symbols. */
export function printedShares(game: Game, deck: readonly (readonly [string, boolean])[]): Record<Sym, number> {
  return sharesOf(deck.map(([id]) => {
    const d = game.content.cards[id as keyof typeof game.content.cards];
    return d === undefined || d.type === "junk" ? [] : d.symbols;
  }));
}

/**
 * A card reward's options as the reward screen scores them (each take, then
 * the skip last), for a deck of these cards (id, upgraded) on `day`: so a
 * reward someone else saw, such as a model player's (players.ts), is scored
 * as the bot would score it. `pass`: what the skip paid, and the most health
 * the run could have; absent, nothing.
 */
export function rewardFeatures(game: Game, deck: readonly (readonly [string, boolean])[], day: number, options: readonly (readonly [string, boolean])[], rates: PlayRates, pass?: { readonly pay: PassPay; readonly maxHp: number }): Features[] {
  const shares = printedShares(game, deck);
  return [...options.map(([card, upgraded]) => takeFeatures(game, deck.length, day, card, upgraded, rates, shares)), passFeatures(pass?.pay, pass?.maxHp ?? 0)];
}

/** The value Study's upgrades add: the `left` best upgrade differences (only those that add value). */
export function studyFeatures(game: Game, deck: BoardInput["deck"], p: RunPolicy, left: number, shares: Record<Sym, number>): Features {
  const diffs: { v: number; x: Features }[] = [];
  for (const c of deck) {
    if (c.upgraded || isJunk(game, c.card)) continue;
    const up = cardFeatures(game, c.card, true, p.rates, shares);
    const x = scaled(cardFeatures(game, c.card, false, p.rates, shares), -1, { ...up });
    diffs.push({ v: dot(p.weights, x), x });
  }
  diffs.sort((a, b) => b.v - a.v);
  const out: Features = {};
  for (const d of diffs.slice(0, left)) if (d.v > 0) scaled(d.x, 1, out);
  return out;
}

/** Upgrades Study gives now: the economy's number with relics' changes (V32). */
function studyUpgrades(game: Game, relics: readonly string[]): number {
  let n = game.content.economy.studyUpgrades;
  for (const r of relics) {
    const def = game.content.relics[r as keyof typeof game.content.relics];
    for (const s of def?.passives.statics ?? []) if (s.mod === "economy" && s.field === "studyUpgrades") n = s.set ?? n + (s.delta ?? 0);
  }
  return n;
}

type Buy = { readonly x: Features; readonly v: number; readonly group: "card" | "second" | "relic" | "remove" };

/**
 * The Fence seen from the board: the expected features of the best purchase
 * the visit would make, over the public stock it rolls (rule 126: cards from
 * every reward card, relics from every relic not owned, one removal; and
 * where the game has one, its second shelf of the cards only the Fence sells,
 * at their own price: core content `SecondShelf`, LN538), given the gold. A
 * purchase is best when it scores highest among those shown, affordable and
 * above zero; shelves are drawn without replacement, so the chance that item
 * i is the best is the chance it is shown and every better item of its shelf
 * is not, times every better item of each other shelf not shown. The
 * half-price slot is left out.
 */
export function fenceFeatures(game: Game, b: BoardInput, p: RunPolicy): Features {
  const eco = game.content.economy;
  const gold = b.gold;
  const shares = b.shares;
  const owned = new Set(b.relics);
  const buys: Buy[] = [];
  // Each shelf's pool as core rolls it (run/fence.ts rollFenceStock): a card only the shop sells is on the second shelf alone.
  const cardPool = rewardCards(game);
  const secondPool = eco.fence.secondShelf === undefined ? [] : fenceOnlyCards(game);
  const relicPool = Object.values(game.content.relics).filter((r) => r.rarity !== "boss" && !owned.has(r.id));
  const shelf = (group: "card" | "second", pool: readonly RewardCard[], priceOf: (c: RewardCard) => number) => {
    for (const c of pool) {
      const price = priceOf(c);
      if (price > gold) continue;
      const x = buyCardFeatures(game, b.deck.length, b.day, c.id, false, price, p.rates, shares);
      buys.push({ x, v: dot(p.weights, x), group });
    }
  };
  shelf("card", cardPool, (c) => eco.cardPrice[c.rarity]);
  shelf("second", secondPool, (c) => secondShelfPrice(game, c));
  for (const r of relicPool) {
    const price = eco.relicPrice[r.rarity === "fence" ? "common" : (r.rarity as "common" | "uncommon" | "rare")];
    if (price > gold) continue;
    const x = buyRelicFeatures(game, b.deck.length, b.day, r, price, p.rates);
    buys.push({ x, v: dot(p.weights, x), group: "relic" });
  }
  // Removal at its base price (the board does not show how many removals were bought), of a card the Fence may remove
  // (core `removableAt`): priced on Hard's Ear Tag, which never leaves, every Fence read as worth a junk card's removal
  // and last-train's measuring player took the Fence over every rest (T5 r2). None for a player that removes none.
  if (p.removesNone !== true && eco.removal.base <= gold) {
    let worst: Buy | null = null;
    const may = removableAt(game, b.deck);
    for (const [i, c] of b.deck.entries()) {
      if (!may[i]) continue;
      const x = removeFeatures(game, c.card, c.upgraded, eco.removal.base, p.rates, shares);
      const v = dot(p.weights, x);
      if (worst === null || v > worst.v) worst = { x, v, group: "remove" };
    }
    if (worst !== null) buys.push(worst);
  }
  const good = buys.filter((b) => b.v > 0).sort((a, b) => b.v - a.v);
  const shown = { card: Math.min(eco.fence.cards, cardPool.length), second: Math.min(eco.fence.secondShelf?.cards ?? 0, secondPool.length), relic: Math.min(eco.fence.relics, relicPool.length), remove: 1 };
  const pool = { card: cardPool.length, second: secondPool.length, relic: relicPool.length, remove: 1 };
  // P(none of `b` given items of a shelf of N, m shown, is shown) and P(a given item is shown and none of `b` better ones).
  const noneOf = (N: number, m: number, b: number) => {
    let q = 1;
    for (let i = 0; i < b; i++) q *= Math.max(0, N - m - i) / (N - i);
    return q;
  };
  const shownAndNone = (N: number, m: number, b: number) => (N === 0 ? 0 : (m / N) * noneOf(N - 1, m - 1, b));
  const better = { card: 0, second: 0, relic: 0, remove: 0 };
  const out: Features = {};
  for (const b of good) {
    const others = (["card", "second", "relic", "remove"] as const).filter((g) => g !== b.group);
    let prob = b.group === "remove" ? 1 : shownAndNone(pool[b.group], shown[b.group], better[b.group]);
    for (const g of others) prob *= g === "remove" ? (better.remove > 0 ? 0 : 1) : noneOf(pool[g], shown[g], better[g]);
    if (prob > 0) scaled(b.x, prob, out);
    better[b.group]++;
  }
  return out;
}

function buyCardFeatures(game: Game, deckSize: number, day: number, card: string, upgraded: boolean, price: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = gainFeatures(game, deckSize, day, card, upgraded, rates, shares);
  add(x, "buyCard", 1);
  add(x, "price", price / 100);
  return x;
}

function buyRelicFeatures(game: Game, deckSize: number, day: number, def: RelicDef, price: number, rates: PlayRates): Features {
  const x = relicFeatures(def, deckSize, rates, 0, game);
  add(x, "buyRelic", 1);
  add(x, "price", price / 100);
  add(x, "takeDay", day / Math.max(1, game.content.economy.daysPerAct));
  return x;
}

function removeFeatures(game: Game, card: string, upgraded: boolean, price: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = scaled(cardFeatures(game, card, upgraded, rates, shares), -1);
  add(x, "removeCard", 1);
  add(x, "price", price / 100);
  return x;
}

/**
 * The case a follow leads to, and the HP of every enemy its waves bring (rule 176): the first wave and each later one,
 * once each. Read from the first wave alone, a case with a hard last wave looked as easy as its opening (core2-check,
 * the players' item 4).
 */
export function caseHp(game: Game, lead: string, route: number | null, difficulty: BoardInput["difficulty"] = "regular"): number {
  const def = game.content.leads[lead as keyof typeof game.content.leads];
  if (def === undefined) return 0;
  const caseId = def.target.kind === "case" ? def.target.case : def.target.routes[route ?? 0]?.case;
  const c = caseId === undefined ? undefined : game.content.cases[caseId];
  if (c === undefined) return 0;
  const hp = (slots: typeof c.enemies) => slots.reduce((sum, slot) => {
    const enemy = game.content.enemies[slot.enemy];
    const base = difficulty === "hard" ? enemy?.hardBaseHp ?? enemy?.hp : enemy?.hp;
    return sum + (base ?? 0);
  }, 0);
  return hp(c.enemies) + c.waves.reduce((s, w) => s + hp(w.enemies), 0);
}

/**
 * Every legal action of a screen outside an encounter, with its features. The
 * scores are the policy's (run-policy.ts); a screen with nothing to decide
 * gives empty features.
 */
export function optionFeatures(game: Game, obs: Observation, p: RunPolicy): { legal: LegalAction; x: Features }[] {
  const screen = obs.screen;
  const rates = p.rates;
  const shares = deckShares(obs);
  switch (screen.view) {
    case "board": {
      const b = boardInput(obs);
      const xs = boardFeatures(game, b, obs.legal.map((l) => l.action), p);
      return obs.legal.map((legal, i) => ({ legal, x: xs[i]! }));
    }
    case "reward": {
      // A module's act between fights is listed on a reward too, and scored by run-policy.ts (HUB_FIRST): dropped here,
      // the player skipped the reward with the act unbought (HT-a item 1).
      if (screen.choice.choice === "card") {
        const choice = screen.choice;
        return obs.legal.flatMap((legal) => {
          const a = legal.action;
          if (a.t === "skipCard") return [{ legal, x: passFeatures(choice.pass, obs.run.maxHp) }];
          if (a.t === "mech") return [{ legal, x: {} }];
          if (a.t !== "takeCard") return [];
          const view = choice.options.find((o) => o.card === a.card);
          return [{ legal, x: takeFeatures(game, obs.run.deck.length, obs.run.day, a.card, view?.upgraded ?? false, rates, shares) }];
        });
      }
      return obs.legal.flatMap((legal) => {
        const a = legal.action;
        if (a.t === "mech") return [{ legal, x: {} }];
        if (a.t !== "takeRelic") return [];
        const def = game.content.relics[a.relic];
        return [{ legal, x: def === undefined ? { unknown: 1 } : relicFeatures(def, obs.run.deck.length, rates, game.content.economy.healAfterCase[obs.run.difficulty], game) }];
      });
    }
    case "fence": {
      return obs.legal.map((legal) => {
        const a = legal.action;
        if (a.t === "buyCard") {
          // Either shelf's card (core `cardsForSale`, LN538): no card is on both.
          const item = cardsForSale(screen).find((c) => c.slot.card.card === a.card && !c.slot.sold)?.slot;
          return { legal, x: item === undefined ? { unknown: 1 } : buyCardFeatures(game, obs.run.deck.length, obs.run.day, a.card, item.card.upgraded, item.price, rates, shares) };
        }
        if (a.t === "buyRelic") {
          const item = screen.relics.find((r) => r.relic === a.relic && !r.sold);
          const def = game.content.relics[a.relic];
          return { legal, x: item === undefined || def === undefined ? { unknown: 1 } : buyRelicFeatures(game, obs.run.deck.length, obs.run.day, def, item.price, rates) };
        }
        if (a.t === "removeCard") {
          const card = obs.run.deck.find((c) => c.uid === a.card);
          return { legal, x: card === undefined ? { unknown: 1 } : removeFeatures(game, card.card, card.upgraded, screen.removalPrice, rates, shares) };
        }
        return { legal, x: {} };
      });
    }
    default:
      return obs.legal.map((legal) => ({ legal, x: {} }));
  }
}
