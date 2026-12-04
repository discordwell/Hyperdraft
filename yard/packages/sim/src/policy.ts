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

import type { Amount, CardDef, CardFace, CardSymbol, Condition, Count, Effect, Game, LegalAction, Observation, Passives, RelicDef, StaticMod, Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";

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
};

/** What the refit says about the table it wrote. */
export type TableAbout = Readonly<Record<string, unknown>>;

export type PolicyTable = {
  readonly version: 1;
  readonly about: TableAbout;
  readonly weights: RunWeights;
  readonly rates: PlayRates;
};

/** The policy a bot plays: the table's weights (with any overrides) and rates. */
export type RunPolicy = { readonly weights: RunWeights; readonly rates: PlayRates };

// ---------------------------------------------------------------------------
// Features of what a card, a Habit or a relic does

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
    case "reeling":
      return rates.cond["reeling"] ?? 0.01;
    case "hasMeter":
      return rates.cond["meter"] ?? 0.2;
    case "turnIs":
      // Once an encounter, if it gets there; a per-turn hook fires `turns` times, so the share of fires is reach / turns.
      return (rates.reach[c.turn] ?? 0) / Math.max(1, rates.turns);
    case "flag":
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
        const n = amountOf(op.stacks, rates) * mult;
        if (SELF.has(op.target.sel)) add(x, op.status === "grit" ? "grit" : "selfDebuff", n);
        else add(x, op.status === "grit" ? "enemyGrit" : "debuff", op.target.sel === "allEnemies" ? n * enemies : n);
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
function staticFeatures(s: StaticMod, perTurn: number, rates: PlayRates, x: Features): void {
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
      if (s.field === "healAfterCase") return add(x, "heal", (s.delta ?? 0) * perTurn / turns);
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
    case "blurredSpendWild":
    case "blurPlayable":
      return add(x, "misc", 0.1 * perTurn);
  }
}

/**
 * Passives as card features. `perFire(hook)` is what one fire of a trigger on
 * that hook counts as; statics count `perTurn` a turn.
 */
function passiveFeatures(p: Passives, perFire: (hook: string) => number, perTurn: number, rates: PlayRates, x: Features): void {
  for (const t of p.triggers) {
    const hook = t.on === "statusApplied" ? `statusApplied.${t.to}` : t.on === "playerStepFilled" && t.optional ? "playerStepFilled.optional" : t.on;
    effectFeatures(t.effect, perFire(hook) * condShare(t.when, rates), rates, x);
  }
  for (const s of p.statics) staticFeatures(s, perTurn, rates, x);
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

/** A card's features in a deck with these symbol shares: what it does, and its symbols' share of the deck's. */
export function cardFeatures(game: Game, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined) return { junk: 1 };
  const x = { ...faceFeatures(def, upgraded, rates) };
  if (def.type !== "junk") for (const s of def.symbols) if (s !== "wild") add(x, "symFit", shares[s]);
  return x;
}

/**
 * A relic's features: each trigger's effect times its hook's fires an
 * encounter over the plays a deck card gets an encounter (rates.plays over the
 * deck), so a relic that blocks 8 at every encounter's start counts as that
 * Block on as many cards as one card's plays make up; statics a turn alike.
 */
export function relicFeatures(def: RelicDef, deckSize: number, rates: PlayRates): Features {
  const x: Features = {};
  const perEncounter = Math.max(1, deckSize) / Math.max(1, rates.plays);
  passiveFeatures(def.passives, (h) => (rates.hooks[h] ?? (h === "encounterStart" || h === "caseClosed" ? 1 : 0)) * perEncounter, Math.max(1, rates.turns) * perEncounter, rates, x);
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

/** Days the act has left after today, and the encounters the run can still play in them. */
function daysLeft(game: Game, obs: Observation): number {
  return Math.max(0, game.content.economy.daysPerAct - obs.run.day);
}

/** The features of taking or buying a card into this deck. */
function gainFeatures(game: Game, obs: Observation, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = cardFeatures(game, card, upgraded, rates, shares);
  add(x, "takeDeck", Math.max(0, obs.run.deck.length - 16));
  add(x, "takeDay", obs.run.day / Math.max(1, game.content.economy.daysPerAct));
  return x;
}

/** The value Study's upgrades add: the `left` best upgrade differences (only those that add value). */
export function studyFeatures(game: Game, obs: Observation, p: RunPolicy, left: number, shares: Record<Sym, number>): Features {
  const diffs: { v: number; x: Features }[] = [];
  for (const c of obs.run.deck) {
    if (c.upgraded || c.type === "junk") continue;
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
function studyUpgrades(game: Game, obs: Observation): number {
  let n = game.content.economy.studyUpgrades;
  for (const r of obs.run.relics) {
    const def = game.content.relics[r.relic];
    for (const s of def?.passives.statics ?? []) if (s.mod === "economy" && s.field === "studyUpgrades") n = s.set ?? n + (s.delta ?? 0);
  }
  return n;
}

type Buy = { readonly x: Features; readonly v: number; readonly group: "card" | "relic" | "remove" };

/**
 * The Fence seen from the board: the expected features of the best purchase
 * the visit would make, over the public stock it rolls (rule 126: cards from
 * every reward card, relics from every relic not owned, one removal), given
 * the gold. A purchase is best when it scores highest among those shown,
 * affordable and above zero; shelves are drawn without replacement, so the
 * chance that item i is the best is the chance it is shown and every better
 * item of its shelf is not, times every better item of the other shelf not
 * shown. The half-price slot is left out.
 */
export function fenceFeatures(game: Game, obs: Observation, p: RunPolicy, shares: Record<Sym, number>): Features {
  const eco = game.content.economy;
  const gold = obs.run.gold;
  const owned = new Set(obs.run.relics.map((r) => r.relic));
  const buys: Buy[] = [];
  const cardPool = Object.values(game.content.cards).filter((c) => c.type !== "junk" && (c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare"));
  const relicPool = Object.values(game.content.relics).filter((r) => r.rarity !== "boss" && !owned.has(r.id));
  for (const c of cardPool) {
    const price = eco.cardPrice[c.rarity as "common" | "uncommon" | "rare"];
    if (price > gold) continue;
    const x = buyCardFeatures(game, obs, c.id, false, price, p.rates, shares);
    buys.push({ x, v: dot(p.weights, x), group: "card" });
  }
  for (const r of relicPool) {
    const price = eco.relicPrice[r.rarity === "fence" ? "common" : (r.rarity as "common" | "uncommon" | "rare")];
    if (price > gold) continue;
    const x = buyRelicFeatures(game, obs, r, price, p.rates);
    buys.push({ x, v: dot(p.weights, x), group: "relic" });
  }
  // Removal at its base price (the board does not show how many removals were bought).
  if (eco.removal.base <= gold) {
    let worst: Buy | null = null;
    for (const c of obs.run.deck) {
      const x = removeFeatures(game, obs, c.card, c.upgraded, eco.removal.base, p.rates, shares);
      const v = dot(p.weights, x);
      if (worst === null || v > worst.v) worst = { x, v, group: "remove" };
    }
    if (worst !== null) buys.push(worst);
  }
  const good = buys.filter((b) => b.v > 0).sort((a, b) => b.v - a.v);
  const shown = { card: Math.min(eco.fence.cards, cardPool.length), relic: Math.min(eco.fence.relics, relicPool.length), remove: 1 };
  const pool = { card: cardPool.length, relic: relicPool.length, remove: 1 };
  // P(none of `b` given items of a shelf of N, m shown, is shown) and P(a given item is shown and none of `b` better ones).
  const noneOf = (N: number, m: number, b: number) => {
    let q = 1;
    for (let i = 0; i < b; i++) q *= Math.max(0, N - m - i) / (N - i);
    return q;
  };
  const shownAndNone = (N: number, m: number, b: number) => (N === 0 ? 0 : (m / N) * noneOf(N - 1, m - 1, b));
  const better = { card: 0, relic: 0, remove: 0 };
  const out: Features = {};
  for (const b of good) {
    const others = (["card", "relic", "remove"] as const).filter((g) => g !== b.group);
    let prob = b.group === "remove" ? 1 : shownAndNone(pool[b.group], shown[b.group], better[b.group]);
    for (const g of others) prob *= g === "remove" ? (better.remove > 0 ? 0 : 1) : noneOf(pool[g], shown[g], better[g]);
    if (prob > 0) scaled(b.x, prob, out);
    better[b.group]++;
  }
  return out;
}

function buyCardFeatures(game: Game, obs: Observation, card: string, upgraded: boolean, price: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = gainFeatures(game, obs, card, upgraded, rates, shares);
  add(x, "buyCard", 1);
  add(x, "price", price / 100);
  return x;
}

function buyRelicFeatures(game: Game, obs: Observation, def: RelicDef, price: number, rates: PlayRates): Features {
  const x = relicFeatures(def, obs.run.deck.length, rates);
  add(x, "buyRelic", 1);
  add(x, "price", price / 100);
  add(x, "takeDay", obs.run.day / Math.max(1, game.content.economy.daysPerAct));
  return x;
}

function removeFeatures(game: Game, obs: Observation, card: string, upgraded: boolean, price: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = scaled(cardFeatures(game, card, upgraded, rates, shares), -1);
  add(x, "removeCard", 1);
  add(x, "price", price / 100);
  return x;
}

/** The case a follow leads to, and its enemies' HP as the case starts. */
function caseHp(game: Game, lead: string, route: number | null): number {
  const def = game.content.leads[lead as keyof typeof game.content.leads];
  if (def === undefined) return 0;
  const caseId = def.target.kind === "case" ? def.target.case : def.target.routes[route ?? 0]?.case;
  const c = caseId === undefined ? undefined : game.content.cases[caseId];
  if (c === undefined) return 0;
  return c.enemies.reduce((s, e) => s + (game.content.enemies[e.enemy]?.hp ?? 0), 0);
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
  const hpFrac = obs.run.maxHp === 0 ? 0 : obs.run.hp / obs.run.maxHp;
  switch (screen.view) {
    case "board": {
      const left = daysLeft(game, obs);
      const actShare = obs.run.day / Math.max(1, game.content.economy.daysPerAct);
      const urgency = screen.offDutyLeft / Math.max(1, left + 1);
      let study: Features | null = null;
      let fence: Features | null = null;
      return obs.legal.map((legal) => {
        const a = legal.action;
        const x: Features = {};
        if (a.t === "follow") {
          const lead = screen.leads.find((l) => l.lead === a.lead);
          x["follow"] = 1;
          if (lead !== undefined) {
            const hint = lead.hints[a.route ?? 0];
            if (hint !== undefined) add(x, "followHint", shares[hint] * 5);
            if (lead.lastDay <= obs.run.day) x["followExpiring"] = 1;
            if (lead.soured) x["followSoured"] = 1;
            if (lead.redPencil) {
              x["elite"] = 1;
              add(x, "eliteMiss", (1 - hpFrac) * 10);
              // An elite met later meets a deck with more cards and upgrades in it.
              add(x, "eliteDay", actShare);
            }
          }
          add(x, "caseHp", caseHp(game, a.lead, a.route) / 10);
        } else if (a.t === "offDuty") {
          add(x, "urgency", urgency);
          if (a.what === "rest") {
            x["restBase"] = 1;
            const heal = Math.min(obs.run.maxHp - obs.run.hp, Math.floor((obs.run.maxHp * game.content.economy.restHeal) / 10000));
            add(x, "rest", heal / Math.max(1, obs.run.maxHp));
            add(x, "restLow", Math.max(0, 0.5 - hpFrac) * 10);
          } else if (a.what === "study") {
            x["study"] = 1;
            add(x, "studyDay", actShare);
            if (!obs.run.deck.some((c) => !c.upgraded && c.type !== "junk")) x["studyNone"] = 1;
            else scaled((study ??= studyFeatures(game, obs, p, studyUpgrades(game, obs), shares)), 1, x);
          } else {
            x["fence"] = 1;
            scaled((fence ??= fenceFeatures(game, obs, p, shares)), 1, x);
          }
        } else if (a.t === "walkBeat") x["walk"] = 1;
        return { legal, x };
      });
    }
    case "reward": {
      if (screen.choice.choice === "card") {
        const choice = screen.choice;
        return obs.legal.flatMap((legal) => {
          const a = legal.action;
          if (a.t === "skipCard") return [{ legal, x: {} }];
          if (a.t !== "takeCard") return [];
          const view = choice.options.find((o) => o.card === a.card);
          const x = gainFeatures(game, obs, a.card, view?.upgraded ?? false, rates, shares);
          x["take"] = 1;
          return [{ legal, x }];
        });
      }
      return obs.legal.flatMap((legal) => {
        const a = legal.action;
        if (a.t !== "takeRelic") return [];
        const def = game.content.relics[a.relic];
        return [{ legal, x: def === undefined ? { unknown: 1 } : relicFeatures(def, obs.run.deck.length, rates) }];
      });
    }
    case "fence": {
      return obs.legal.map((legal) => {
        const a = legal.action;
        if (a.t === "buyCard") {
          const item = screen.cards.find((c) => c.card.card === a.card && !c.sold);
          return { legal, x: item === undefined ? { unknown: 1 } : buyCardFeatures(game, obs, a.card, item.card.upgraded, item.price, rates, shares) };
        }
        if (a.t === "buyRelic") {
          const item = screen.relics.find((r) => r.relic === a.relic && !r.sold);
          const def = game.content.relics[a.relic];
          return { legal, x: item === undefined || def === undefined ? { unknown: 1 } : buyRelicFeatures(game, obs, def, item.price, rates) };
        }
        if (a.t === "removeCard") {
          const card = obs.run.deck.find((c) => c.uid === a.card);
          return { legal, x: card === undefined ? { unknown: 1 } : removeFeatures(game, obs, card.card, card.upgraded, screen.removalPrice, rates, shares) };
        }
        return { legal, x: {} };
      });
    }
    default:
      return obs.legal.map((legal) => ({ legal, x: {} }));
  }
}

/** What a run holds as an act ends: its cards (id, upgraded) for the rest of the run, its relics and its gold. */
export type BuildEnd = { readonly deck: readonly (readonly [string, boolean])[]; readonly relics: readonly string[]; readonly gold: number };

/**
 * What a build is worth to the policy for one more act like this one: each
 * card's value in that deck, each relic's, and the gold. The labels add it
 * to the act's own result (fit.ts `carry`), because in a run whose last act
 * is this one nothing a build leaves is worth anything, and an Act 1 policy
 * fitted to act damage alone learns to skip both elites (bots-scorer notes).
 */
export function buildValue(game: Game, end: BuildEnd, p: RunPolicy): number {
  const defs = end.deck.map(([id]) => game.content.cards[id as keyof typeof game.content.cards]);
  const shares = sharesOf(defs.map((d) => (d === undefined || d.type === "junk" ? [] : d.symbols)));
  let v = (p.weights["gold"] ?? 0) * end.gold;
  for (const [id, up] of end.deck) v += dot(p.weights, cardFeatures(game, id, up, p.rates, shares));
  for (const r of end.relics) {
    const def = game.content.relics[r as keyof typeof game.content.relics];
    if (def !== undefined) v += dot(p.weights, relicFeatures(def, end.deck.length, p.rates));
  }
  return v;
}
