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

import type { Action, ActNo, Amount, CardDef, CardFace, CardFaceView, CardSymbol, Condition, Count, DeckCard as CoreDeckCard, DeckWork, EconomyField, Effect, Game, HubHeal, HubOffer, LegalAction, MapView, Observation, Passives, PassPay, RelicDef, RewardCard, StaticMod, StopDoes, Sym, ThingView, Trigger, Tuning } from "@yard/core";
import { cardsForSale, drunkChances, facesTaken, faceSymbols, fenceOnlyCards, fightHeal, kindPools, LAST_STOP, modulesOf, ofUse, practisable, removableAt, rewardCards, secondShelfPrice, SYMBOLS, tradeWorth } from "@yard/core";
import { restOf } from "./route-chain.ts";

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
  /**
   * What one firing of each hook gives the deck being read (deckRates; never in a table): the features of the deck's
   * relics' and Habits' triggers on that hook, so a card that sets the hook off is worth what the deck pays for it.
   * "paired" is what a card made Paired adds, "optionalFilled" what filling the optional step pays. Absent, a card is
   * worth only what its own text does.
   */
  readonly pays?: Readonly<Record<string, Features>>;
  /** What Drunk takes from the deck being read (deckRates; never in a table). Absent, Drunk is read as the table's `drink` weight alone. */
  readonly drunk?: DrunkRead;
  /**
   * The deck being read, where a module of the game says what a whole deck is worth (core Mechanic.deckWorth: a card is then
   * priced by what the deck is worth with it over without it) or what a relic is worth to one (Mechanic.relicInDeck).
   * ratesIn sets it, never a table.
   */
  readonly deck?: readonly DeckCard[];
};

/**
 * What Drunk takes from the deck being read each turn (rules 165-168), from the Drunk its own drinks build (drunkTurns):
 * the chances a card drawn is marked to miss (an Attack card) or has dead symbols, over an encounter's turns; the
 * Attack cards and cards played a turn, at the census's plays; what one missed Attack card loses (its damage, rule 167,
 * or the energy a relic charges for the hit) and one card with dead symbols (its symbols, rule 168, less any wild a
 * relic spends it as); the Drunk one Drink card adds, the deck's mean; and the cards a turn's draw rolls.
 */
export type DrunkRead = {
  readonly miss: number;
  readonly dead: number;
  readonly attacks: number;
  readonly plays: number;
  readonly missLoss: Features;
  readonly deadLoss: Features;
  readonly each: number;
  /** The cards drawn as a turn starts (rule 13), each rolled for its marks. */
  readonly hand: number;
};

/** What the refit says about the table it wrote. */
export type TableAbout = Readonly<Record<string, unknown>>;

/** The game a table was fitted on: its id (`--game`), its content's name and, where the fit wrote it, its content's hash. */
export type FittedOn = { readonly game: string; readonly name: string; readonly content?: string };

export type PolicyTable = {
  readonly version: 1;
  /** Null in a table fitted on no game (the prior). Absent in one written before 2026-12-22. own-table.ts reads it. */
  readonly fitted?: FittedOn | null;
  readonly about: TableAbout;
  readonly weights: RunWeights;
  readonly rates: PlayRates;
  /**
   * Its weights price a card or relic in the deck it would join (deckRates; the doubled pool's U4, 2026-12-19). A table
   * without it was fitted on each card's face alone and is read so.
   */
  readonly readsDeck?: true;
};

/**
 * The policy a bot plays: the table's weights (with any overrides) and rates. `removesNone`: the player removes no card
 * at the Fence (BotSpec.removesNone), so a Fence visit is priced with no removal. `readsDeck`: as its table says
 * (PolicyTable.readsDeck).
 */
export type RunPolicy = { readonly weights: RunWeights; readonly rates: PlayRates; readonly deckOverrides?: RunWeights; readonly removesNone?: boolean; readonly readsDeck?: true };

/** The rates a policy prices with in the deck the run holds: read in that deck where its table says (deckRates). */
export function ratesIn(game: Game, p: Pick<RunPolicy, "rates" | "readsDeck">, deck: readonly DeckCard[], relics: readonly string[]): PlayRates {
  const rates = p.readsDeck === true ? deckRates(game, p.rates, deck, relics) : p.rates;
  return deckWorthOf(game) === undefined && relicInDeckOf(game) === undefined ? rates : { ...rates, deck };
}

/** What the game's modules say a whole deck is worth (core Mechanic.deckWorth), or undefined where none does. */
const deckWorthOf = (game: Game) => modulesOf(game).find((m) => m.deckWorth !== undefined)?.deckWorth;
/** What they say a relic is worth to a deck (core Mechanic.relicInDeck), or undefined where none does. */
const relicInDeckOf = (game: Game) => modulesOf(game).find((m) => m.relicInDeck !== undefined)?.relicInDeck;
/** Whether a card's price is read in the whole deck (`cardFeatures`). */
const deckPriced = (game: Game, rates: PlayRates): boolean => rates.deck !== undefined && deckWorthOf(game) !== undefined;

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
      // Keep the aggregate key as a fallback for older fitted tables, while
      // allowing deckPolicy to distinguish player Grit from enemy marks.
      return `statusStacks.${c.status}.${c.target.sel}`;
    case "playedThisTurn":
      return c.only === "drink" ? "playedThisTurn.drink" : "playedThisTurn";
    case "exhausted":
      return c.in === "turn" ? "exhausted.turn" : "exhausted";
    case "dealt":
      return c.over === true ? "dealt.over" : "dealt";
    default:
      return c.count;
  }
}

/** How many a card that calls the next wave in brings, on average. */
const CALLED = 1.5;
/** What a count comes to where no census has read it: two cards spent a turn, half way through an encounter; the turn a card that waits is played on; a wave of two or so on one turn in three. */
const UNREAD: Readonly<Record<string, number>> = {
  spentThisEncounter: 5, turn: 4, comingIn: 0.6, stepsLeft: 2.5, symbolsOnCase: 5, drinksThisEncounter: 2.5, onEnemies: 3, quiet: 0.8, blows: 2, blow: 9,
  timesPlayed: 0.8, tookFromYou: 4, met: 3.5, inHand: 3, dealt: 7, torn: 0.8, goaded: 0.7, cameIn: 1.5, "dealt.over": 6, "exhausted.turn": 1.5,
};

/** A count's mean where a card is played (rates.counts), or a guess (1, but for UNREAD's) when the census never saw it. */
export function countMean(c: Count, rates: PlayRates): number {
  const n = rates.counts[countKey(c)] ?? UNREAD[countKey(c)] ?? rates.counts[c.count] ?? UNREAD[c.count] ?? 1;
  return c.count === "statusStacks" ? n / (c.every ?? 1) : n;
}

function amountOf(a: Amount, rates: PlayRates, localBlock = 0): number {
  if (typeof a === "number") return a;
  const count = a.of.count === "block" ? countMean(a.of, rates) + localBlock : countMean(a.of, rates);
  return a.base + a.per * count;
}

const logistic = (z: number): number => 1 / (1 + Math.exp(-z));

/** The share of plays (or of a hook's fires) a condition holds for, from the census; turnIs reads the turn reach. */
function condShare(c: Condition | null, rates: PlayRates): number {
  if (c === null) return 1;
  switch (c.cond) {
    case "paired":
      return rates.cond["paired"] ?? 0.35;
    case "targetDefeated":
      return rates.cond["targetDefeated"] ?? 0.3;
    case "targetHurt":
      return 0.4;
    case "targetAtMost":
      return 0.6;
    case "targetAboutToAttack": {
      const p = rates.cond["targetAboutToAttack"] ?? 0.6;
      return c.is ? p : 1 - p;
    }
    case "hasMeter":
      return rates.cond["meter"] ?? 0.2;
    case "passed":
      return 0.05;
    case "stepDone":
    case "busy":
      return 0.5;
    case "turnIs":
      // Once an encounter, if it gets there; a per-turn hook fires `turns` times, so the share of fires is reach / turns.
      return (rates.reach[c.turn] ?? 0) / Math.max(1, rates.turns);
    case "flag":
    case "piece":
    case "boss":
      return 0.5;
    case "statusesOnEnemies":
      return 0.4 ** c.statuses.length;
    case "subjectHas":
      // F2: the share of spent cards that show the symbol (a wild counting) or are Drink cards, counted by the census.
      return rates.cond[`spent.${c.has}`] ?? (c.has === "drink" ? 0.1 : 0.35);
    case "compare": {
      const m = countMean(c.of, rates);
      if ("exactly" in c) {
        // The census stores a mean, not the distribution. A narrow logistic
        // difference made deliberate one-energy and opener cards look dead.
        return Math.max(0.1, Math.exp(-Math.abs(m - c.exactly) / 1.25));
      }
      // A smooth step around the threshold: the mean is a mean, so a threshold at it holds about half the time.
      return "atLeast" in c ? logistic((m - c.atLeast + 0.5) * 1.5) : logistic((c.atMost - m + 0.5) * 1.5);
    }
  }
}

const SELF = new Set(["player", "self"]);

/** Each card a topdeck puts back is a card of next turn's hand chosen, not drawn: a guess at half a draw. */
const TOPDECK_SHARE = 0.5;
/**
 * A card kept in hand past the turn's end is the card the turn left: a guess at a quarter of a fresh draw. Priced as a
 * whole draw, Desk Drawer (keep every card, draw one fewer) became a boss relic taken at every offer, over the energy
 * relics Her Mark 5 measured, and the reference won 15 points fewer runs (the doubled pool's U4 anchor, 2026-12-19).
 */
const KEPT_SHARE = 0.25;

/** The rates with a count's mean moved to `mean` (a card's own scry opens its own window, effectFeatures). */
function withCount(rates: PlayRates, key: string, mean: number): PlayRates {
  return { ...rates, counts: { ...rates.counts, [key]: Math.max(0, mean) } };
}

/** What a card has already given by the operation being read: Block its later words may count, Grit its later hits carry. */
type Given = { block: number; grit: number };

/**
 * Adds what `effect` does, times `mult`, to `x`. Read in order: a scry, or a card put on top of the draw pile, adds to
 * the window the operations after it read (Eyes Open's own Scry 3 opens its "If your window holds 2 or more"), and a
 * draw takes from it. Each operation that sets a hook off adds what the deck being read pays for it (PlayRates.pays).
 */
function effectFeatures(effect: Effect, mult: number, rates: PlayRates, x: Features, at: When = "play", before: Readonly<Given> = { block: 0, grit: 0 }): void {
  const enemies = rates.counts["enemies"] ?? 1.5;
  const given: Given = { ...before };
  // Grit adds to every hit. Only a reading that projects how much the deck holds (deckPolicy) prices it into the hits.
  const held = rates.counts["statusStacks.grit.player"];
  // Read in a deck (deckRates), an operation is priced by what it does; a table fitted on faces alone keeps the
  // features it was fitted on (an unnamed operation as `misc`, no window of the card's own).
  const taught = rates.pays !== undefined;
  const base = rates.counts["windowSize"] ?? 0;
  let own = 0;
  // Cards this effect put on the draw pile that none of its later draws takes back: next turn's hand (TOPDECK_SHARE).
  let putBack = 0;
  let r = rates;
  const opened = (delta: number) => {
    if (!taught) return;
    own = Math.max(0, own + delta);
    r = withCount(rates, "windowSize", base + own);
  };
  for (const op of effect) {
    switch (op.op) {
      case "damage": {
        const hits = typeof op.times === "number" ? op.times : amountOf(op.times, r, given.block);
        const n = (amountOf(op.amount, r, given.block) + (held === undefined ? 0 : held + given.grit)) * hits * mult;
        if (op.target.sel === "player") add(x, "selfDmg", n);
        else add(x, "dmg", op.target.sel === "allEnemies" ? n * enemies : op.target.sel === "cameIn" ? n * CALLED : n);
        break;
      }
      case "block": {
        const n = amountOf(op.amount, r, given.block);
        add(x, "block", n * mult);
        given.block += n;
        break;
      }
      case "draw": {
        // "Until your hand is full" is a number past the hand's cap: a played-out hand has room for about six.
        const n = Math.min(6, amountOf(op.n, r));
        add(x, "draw", n * mult);
        // What it draws costs nothing: about the energy a card costs.
        if (op.free === true) add(x, "energy", n * mult);
        if (own > 0) opened(-n);
        putBack = Math.max(0, putBack - n);
        break;
      }
      case "scry": {
        const n = amountOf(op.n, r);
        add(x, "scry", n * mult);
        opened(n);
        break;
      }
      case "gainEnergy":
        add(x, "energy", amountOf(op.n, r) * mult);
        break;
      case "drink":
        add(x, "drink", op.n * mult);
        break;
      case "addDrunk":
        add(x, "drink", op.n * mult);
        break;
      case "applyStatus": {
        const stacks = amountOf(op.stacks, r, given.block);
        const n = stacks * mult;
        const targets = op.target.sel === "allEnemies" ? enemies : 1;
        if (SELF.has(op.target.sel)) {
          add(x, op.status === "grit" ? "grit" : "selfDebuff", n);
          if (op.status === "grit") given.grit += stacks;
        }
        // Bleeding on an enemy is damage: n stacks tick n, n-1, ... 1 (rule 77). As a "debuff" beside Exposed and Shaken
        // its weight fitted to 0 and the expert took The Long Con on 0 of 57 offers (tune-cards, 2026-12-06).
        else if (op.status === "bleeding") add(x, "dmg", ((stacks * (stacks + 1)) / 2) * mult * targets);
        else add(x, op.status === "grit" ? "enemyGrit" : "debuff", n * targets);
        break;
      }
      case "gainGrit": {
        const n = amountOf(op.n, r, given.block);
        add(x, "grit", n * mult);
        given.grit += n;
        break;
      }
      case "changeIntent":
        add(x, "intent", (op.target.sel === "allEnemies" ? enemies : 1) * mult);
        break;
      case "fill":
        add(x, op.on === "optional" ? "fillOptional" : "fill", amountOf(op.n, r) * mult);
        break;
      case "spendLimit":
        // An encounter-long change counts for the turns an encounter has left, about half of them.
        add(x, "spend", op.delta * (op.lasts === "encounter" ? Math.max(1, r.turns / 2) : 1) * mult);
        break;
      case "changePlaces":
        // A turn opens on one energy more than its spends: a spend, for an energy you were as often as not short of. Raised, for nothing.
        add(x, "spend", mult);
        if (op.up !== true) add(x, "energy", -0.5 * mult);
        break;
      case "spendBeside":
        // A spend, where a card lies there that the case has a use for: three times in four. The second side has one less often.
        add(x, "spend", (op.sides === "both" ? 1.3 : 0.75) * mult);
        break;
      case "takeSymbols":
        // As many as put a man down, and as often none: what the case has lost of them is `torn`'s mean.
        add(x, "fill", -countMean({ count: "torn" }, r) * mult);
        break;
      case "putSymbolsBack":
        add(x, "fill", countMean({ count: "torn" }, r) * mult);
        break;
      case "giveBoth":
        // The next card played is spent as well (rule 7): one spend more, which the table prices as a spend limit of one.
        add(x, taught ? "spend" : "misc", mult);
        break;
      case "twice":
        // The next card's words again, for nothing: about a card and the energy it cost. A guess.
        add(x, "draw", mult);
        add(x, "energy", mult);
        break;
      case "spread":
        // Each other enemy gets about what one card puts on a man.
        add(x, "debuff", 3 * Math.max(0, enemies - 1) * mult);
        break;
      case "pin":
        // The one it goes on is the biggest you mean to beat: a wild for each `per` of about 32 health, three times in four.
        add(x, "fill", (32 / op.per) * 0.75 * mult);
        break;
      case "call":
        // Whoever was due later swings about a turn sooner.
        add(x, "block", -4 * CALLED * mult);
        break;
      case "sleepOn":
        // Two symbols or so of a turn's spend given up for the four of the next, on the turns whose hand fits badly.
        add(x, "fill", (op.all === true ? 1.6 : 1.1) * mult);
        break;
      case "goad":
        // One in three in the room was about to do something else: that is lost to him, and a blow comes for it.
        add(x, "intent", 0.35 * enemies * mult);
        add(x, "block", -3 * 0.35 * enemies * mult);
        break;
      case "turnAround":
        // His attack stopped, and about 8 of it on each of the others.
        add(x, "intent", mult);
        add(x, "dmg", 8 * Math.max(0, enemies - 1) * mult);
        break;
      case "drawUntil":
        // Played last, a hand of one or two cards shows two symbols: two more cards or so for four.
        add(x, "draw", Math.max(1, op.symbols - 2) * mult);
        break;
      case "hunch":
        // Two wilds, as the case's rules give it.
        add(x, "fill", 2 * mult);
        break;
      case "comeBack":
        // The card again, this turn or next: the draw it would have taken.
        add(x, "draw", mult);
        break;
      case "takeBack":
        // Two cards, near enough, of your own choosing.
        add(x, "draw", 2.2 * mult);
        if (op.free === true) add(x, "energy", 2 * mult);
        break;
      case "flee":
        // What he had left.
        add(x, "dmg", 20 * mult);
        break;
      case "takeGrit":
        // About one man in three has some, and two of it: off him and onto you.
        add(x, "grit", 0.7 * (op.target.sel === "allEnemies" ? enemies : 1) * mult);
        add(x, "enemyGrit", -0.7 * (op.target.sel === "allEnemies" ? enemies : 1) * mult);
        break;
      case "shakeOff":
        // You carry about one stack of something, most turns none.
        add(x, "selfDebuff", -mult);
        if (op.onto === true) add(x, "debuff", enemies * mult);
        break;
      case "bleedNow":
        // His Bleeding once more: about what a card puts on him.
        add(x, "dmg", 4 * mult);
        break;
      case "soberUp":
        add(x, "drink", -0.5 * mult);
        break;
      case "repeat":
        effectFeatures(op.effect, mult * amountOf(op.times, r), r, x, at, given);
        break;
      case "thisTurn":
        // Two cards or so are drawn, kept or played after it.
        if (op.rule === "both") add(x, taught ? "spend" : "misc", 2 * mult);
        else if (op.rule === "hand") add(x, "draw", 2 * KEPT_SHARE * mult);
        else if (op.rule === "block") add(x, "block", 3 * mult);
        // Two pitched cards whose every symbol fits, less the Hunch they might have been.
        else if (op.rule === "wild") add(x, "fill", 1.5 * mult);
        else if (!taught) add(x, "misc", 0.4 * mult);
        break;
      case "topdeck":
        if (taught) putBack += op.n;
        else add(x, "misc", mult);
        opened(op.n);
        break;
      case "heal":
        add(x, "heal", amountOf(op.amount, r) * mult);
        break;
      case "reward":
        if (op.grant.grant === "gold") add(x, "gold", op.grant.amount * mult);
        else add(x, "misc", 2 * mult);
        break;
      case "if": {
        const p = condShare(op.cond, r);
        effectFeatures(op.then, mult * p, r, x, at, given);
        effectFeatures(op.else, mult * (1 - p), r, x, at, given);
        break;
      }
      case "delay":
        effectFeatures(op.effect, mult * DELAY_SHARE, rates, x);
        break;
      case "setPaired":
        // What a card made Paired adds in the deck being read (deckRates "paired", added below). On a face alone, a guess:
        // about a fifth of an unnamed effect (its Paired: text, rule 94, fires only on some cards).
        if (!taught) add(x, "misc", 0.2 * mult);
        break;
      case "setDrunk":
        // Read in a deck: what the Drunk set costs or saves the deck (deckRates "drunkSet.n", added below).
        if (!taught) add(x, "misc", mult);
        break;
      case "restoreSymbols": {
        // Read in a deck: the leftmost card in hand with dead symbols gets them back, when the hand holds one.
        const d = rates.drunk;
        if (d === undefined) {
          add(x, "misc", mult);
          break;
        }
        const held = 1 - (1 - d.dead) ** d.hand;
        for (const f in d.deadLoss) add(x, f, d.deadLoss[f]! * held * mult);
        break;
      }
      default:
        add(x, "misc", mult);
    }
    if (rates.pays !== undefined && op.op !== "if" && op.op !== "delay") paysOf([op], mult, r, x, at);
  }
  // Crime Scene puts 5 back and draws 5: none is left for next turn. Stack the Deck's one is.
  if (putBack > 0) add(x, "draw", putBack * TOPDECK_SHARE * DELAY_SHARE * mult);
}

/**
 * The hooks an effect sets off, times `mult`, added to `out` under the keys hookKey reads: a scry once, a Drink card
 * once, each status put on a unit under its unit and under its unit and status, each card drawn, a fill of the optional
 * step, a card made Paired. Branches count at their condition's share, a delayed effect at DELAY_SHARE.
 */
export function firesOf(effect: Effect, mult: number, rates: PlayRates, out: Record<string, number>, at: When = "play"): void {
  const enemies = rates.counts["enemies"] ?? 1.5;
  const bump = (k: string, v: number) => void (out[k] = (out[k] ?? 0) + v);
  for (const op of effect) {
    switch (op.op) {
      case "scry": {
        // One scry, and the cards it reveals for the counts the deck's cards read: each scried this encounter, and
        // about half kept in the window (rule 86).
        const n = amountOf(op.n, rates);
        bump("scried", mult);
        bump("count.scriedThisEncounter", n * mult);
        bump("count.windowSize", (n / 2) * mult);
        break;
      }
      case "topdeck":
        bump("count.windowSize", op.n * mult);
        break;
      case "exhaustFromHand":
        bump("count.exhausted", Math.min(4, op.n) * mult);
        break;
      case "drink":
        bump("drinkPlayed", mult);
        bump("count.playedThisTurn.drink", mult);
        bump("count.drunk", op.n * mult);
        break;
      case "addDrunk":
        bump("count.drunk", op.n * mult);
        break;
      case "setDrunk":
        bump(drunkSetKey(op.n, at), mult);
        break;
      case "gainGrit":
        bump("statusApplied.player", mult);
        bump("statusApplied.player.grit", mult);
        break;
      case "applyStatus": {
        const self = SELF.has(op.target.sel);
        const unit = self ? "statusApplied.player" : "statusApplied.enemy";
        const n = mult * (op.target.sel === "allEnemies" ? enemies : 1);
        bump(unit, n);
        bump(`${unit}.${op.status}`, n);
        break;
      }
      case "draw":
        bump("cardDrawn", amountOf(op.n, rates) * mult);
        break;
      case "fill":
        if (op.on === "optional") bump("optionalFilled", mult);
        break;
      case "setPaired":
        // A whole hand is about three cards that were not Paired.
        bump("paired", (op.all === true ? 3 : 1) * mult);
        break;
      case "thisTurn":
        if (op.rule === "paired") bump("paired", 1.5 * mult);
        break;
      case "hunch":
        bump("hunch", mult);
        break;
      case "if": {
        const p = condShare(op.cond, rates);
        firesOf(op.then, mult * p, rates, out, at);
        firesOf(op.else, mult * (1 - p), rates, out, at);
        break;
      }
      case "delay":
        firesOf(op.effect, mult * DELAY_SHARE, rates, out, at);
        break;
      default:
    }
  }
}

/**
 * When an effect happens in its encounter: at a play (a card's text, a trigger), or as the encounter starts (an
 * `encounterStart` trigger), where Drunk set is read from the first turn on.
 */
export type When = "play" | "start";

/** The key of setting Drunk to n in a deck's pays (deckRates): as the encounter starts, or at a play. */
export const drunkSetKey = (n: number, at: When): string => `drunkSet.${n}${at === "start" ? "@start" : ""}`;

/** What the deck being read pays (PlayRates.pays) for the hooks `effect` sets off, times `mult`, added to `x`. */
function paysOf(effect: Effect, mult: number, rates: PlayRates, x: Features, at: When = "play"): void {
  if (rates.pays === undefined) return;
  const fires: Record<string, number> = {};
  firesOf(effect, mult, rates, fires, at);
  paysFor(rates, fires, x);
}

/** What the deck being read pays for these fires of each hook (firesOf's keys), added to `x`; nothing outside a deck. */
function paysFor(rates: PlayRates, fires: Readonly<Record<string, number>>, x: Features): void {
  const pays = rates.pays;
  if (pays === undefined) return;
  for (const [k, n] of Object.entries(fires)) {
    const per = pays[k];
    if (per !== undefined) for (const f in per) add(x, f, per[f]! * n);
  }
}

/**
 * What a static modifier does a turn, in the card features. The census cannot
 * see a static it does not hold, so these readings are guesses written from
 * the rules (each says what it reads), scaled by the census's rates where one
 * applies.
 */
function staticFeatures(s: StaticMod, perTurn: number, rates: PlayRates, x: Features, healBase: number, tuning?: Tuning): void {
  const turns = Math.max(1, rates.turns);
  const hook = (h: string) => (hookRate(rates, h) ?? 0) / turns;
  switch (s.mod) {
    case "drawPerTurn":
      return add(x, "draw", s.delta * perTurn);
    case "energyPerTurn":
      return add(x, "energy", s.delta * perTurn);
    case "spendLimitAlways": {
      add(x, "spend", s.delta * perTurn * condShare(s.when ?? null, rates));
      // Read in a deck: held at 1, the Floor's wild comes for one spent card that places nothing (floorHeldAtOne).
      const atOne = floorHeldAtOne(s, rates, tuning);
      if (atOne !== undefined) add(x, "fill", (tuning?.floor?.wilds ?? 1) * ((atOne - (hookRate(rates, "floor") ?? 0)) / turns) * perTurn);
      return;
    }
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
    case "scryBonus": {
      const n = s.n * hook("scried") * perTurn * condShare(s.when ?? null, rates);
      add(x, "scry", n);
      // Read in a deck: the cards it adds to each scry, for the counts the deck's cards read (firesOf's "count.*").
      return paysFor(rates, { "count.scriedThisEncounter": n, "count.windowSize": n / 2 }, x);
    }
    case "drinkScries": {
      // F6: a scry of n with each Drink card played; read in a deck, each is a scry the deck's scry triggers pay for.
      const fires = hook("drinkPlayed") * perTurn;
      add(x, "scry", s.n * fires);
      return paysFor(rates, { scried: fires, "count.scriedThisEncounter": s.n * fires, "count.windowSize": (s.n * fires) / 2 }, x);
    }
    case "economy":
      // Run numbers, read once a case (a heal) or once a day; guesses in the card features' units.
      // A `set` is read against the heal it replaces (Head Start sets it to 0: Her Mark 5, the read's defect 2).
      if (s.field === "healAfterCase") return add(x, "heal", (s.set !== undefined ? s.set - healBase : (s.delta ?? 0)) * perTurn / turns);
      // Head Start's smaller Rest is in the road's own reckoning (route-chain.ts `restOf`).
      if (s.field === "restHeal") return;
      return add(x, "misc", (s.field === "studyUpgrades" ? 3 : s.field === "offDutyPerAct" ? 2 : 1) * (s.delta ?? 1) * perTurn / turns);
    case "blockStays":
      // About half a turn's Block is left when the blows are done, and is there again next turn: a guess.
      return add(x, "block", 4 * perTurn);
    case "newestInHand":
      return add(x, "draw", perTurn / turns);
    case "hurtHitHalf":
      // Half the blow of whoever attacks, while he is hurt.
      return add(x, "block", (rates.counts["enemies"] ?? 1.5) * 0.6 * (UNREAD["blow"]! / 2) * condShare({ cond: "targetHurt" }, rates) * perTurn);
    case "blowsLate":
      // The blows of the last round of a case, which never come off.
      return add(x, "block", ((rates.counts["enemies"] ?? 1.5) * 0.6 * UNREAD["blow"]! * perTurn) / turns);
    case "misfitsMatch":
      // Guess: about one symbol of a turn's spend fits nothing, and two of them are a wild.
      return add(x, "fill", 0.5 * perTurn);
    case "enemyStatusesStay":
      return add(x, "debuff", hook("statusApplied.enemy") * perTurn);
    case "bribe":
      // Each man in the room held once for a card he would have spent anyway: about two moves of a case, for two pitches.
      add(x, "spend", (-1.2 * s.times * perTurn) / turns);
      return add(x, "intent", (1.8 * s.times * perTurn) / turns);
    case "roomCarry":
      return add(x, "spend", 0.3 * perTurn);
    case "energyCarry":
      return add(x, "energy", 0.3 * perTurn);
    case "spendFromWindow":
      return add(x, "spend", 0.3 * perTurn);
    case "endOfTurnKeep": {
      if (rates.pays === undefined) return add(x, "misc", (s.which === "all" ? 2 : 1) * perTurn);
      // Read in a deck: the cards it keeps a turn, from the census's hands as turns end: kept in hand, each is a card of
      // next turn's hand beyond its draw; put on the draw pile, a card of it chosen, not drawn (TOPDECK_SHARE).
      const held = rates.counts["heldAtTurnEnd"] ?? 1.5;
      const kept = s.which === "all" ? held : s.which === "paired" ? (rates.counts["pairedHeldAtTurnEnd"] ?? 0.5) : Math.min(1, held);
      return add(x, "draw", kept * (s.to === "hand" ? KEPT_SHARE : KEPT_SHARE * TOPDECK_SHARE) * DELAY_SHARE * perTurn);
    }
    case "hideIntents":
      return add(x, "misc", -2 * perTurn);
    case "firstDrinkFree": {
      const free = Math.min(1, rates.hooks["drinkPlayed"] ?? 0) * perTurn / turns;
      add(x, "drink", -free);
      // Read in a deck: the Drunk of the encounter's first Drink card, which the deck no longer pays for.
      return paysFor(rates, { "count.drunk": -free * (rates.drunk?.each ?? 1) }, x);
    }
    case "drunkSweep": {
      const d = rates.drunk;
      // A guess on a face alone. Read in a deck: each Attack that misses gives back what the miss took, once for everybody in the room.
      if (d === undefined) return add(x, "misc", 0.3 * s.times * perTurn);
      const lands = d.miss * d.attacks * perTurn * s.times * (rates.counts["enemies"] ?? 2);
      for (const f in d.missLoss) add(x, f, d.missLoss[f]! * lands);
      return;
    }
    case "deadSpendWild":
    case "missPaid": {
      const d = rates.drunk;
      // Guess, on a face alone: they act only on a turn read at Drunk 3 or more, as rare as the bill's turns were (drunk
      // verify, 2.7%).
      if (d === undefined) return add(x, "misc", 0.1 * perTurn);
      // Read in a deck: each card with dead symbols spends as 1 wild (rule 168); each Attack card marked to miss hits for
      // the energy (rule 167), giving back what the miss took from the deck.
      if (s.mod === "deadSpendWild") return add(x, "wild", d.dead * d.plays * perTurn);
      const misses = d.miss * d.attacks * perTurn;
      for (const f in d.missLoss) add(x, f, d.missLoss[f]! * misses);
      return add(x, "energy", -s.extraCost * misses);
    }
  }
}

/**
 * Read in a deck, the Floor's fires an encounter while this static holds the spend limit at 1 (rule 29: then one spent
 * card that places nothing brings it, where at the game's limit it takes `minSpent`); undefined outside a deck, in a
 * game with no Floor or one that takes a single card, and for a static that leaves the limit above 1 or holds it only
 * at times. If each spent card places nothing with a chance q, the census's Floor comes on q^minSpent of its turns, so
 * at a limit of 1 on q of them: the root. A guess from the rules, and a low one: on the first act's 24 cases that are
 * not bosses, with the starter (T2, 2026-12-20), the Floor came on 0.110 of turns at a limit of 2 and on 0.489 at 1,
 * where the root says 0.33, and on 0.915 with Desk Job in play, whose player spends the card that fits no step.
 */
function floorHeldAtOne(s: StaticMod, rates: PlayRates, tuning: Tuning | undefined): number | undefined {
  if (s.mod !== "spendLimitAlways" || s.when !== undefined || rates.pays === undefined || tuning === undefined || tuning.floor === null) return undefined;
  const need = Math.min(tuning.floor.minSpent, tuning.spendLimit);
  if (need <= 1 || tuning.spendLimit + s.delta > 1) return undefined;
  const turns = Math.max(1, rates.turns);
  return Math.min(1, (hookRate(rates, "floor") ?? 0) / turns) ** (1 / need) * turns;
}

/**
 * The key a trigger's hook is read under, in the census's rates and in a deck's pays (deckRates): a status trigger by
 * its unit and the status it names ("statusApplied.player.grit": form F4's "Whenever you gain Grit" fires on Grit
 * alone, not on every status an enemy puts on you), and one that counts only an enemy's statuses apart.
 */
function hookKey(t: Trigger): string {
  if (t.on === "statusApplied") return t.by === "enemy" ? `statusApplied.${t.to}.byEnemy` : t.status === undefined ? `statusApplied.${t.to}` : `statusApplied.${t.to}.${t.status}`;
  if (t.on === "playerStepFilled" && t.optional) return "playerStepFilled.optional";
  return t.on;
}

/** A hook's fires an encounter: its own rate, or for a status hook the census never split, its unit's. */
function hookRate(rates: PlayRates, key: string): number | undefined {
  // "Whenever a step fills" hears the optional step too.
  const own = key === "playerStepFilled" && rates.hooks[key] !== undefined ? rates.hooks[key] + (rates.hooks["playerStepFilled.optional"] ?? 0) : rates.hooks[key];
  // No census has read who attacks: about six in ten of the enemies on the board, each turn.
  // Nor who plays what Paired: the cards played, by the share of plays that are.
  if (own === undefined && key === "pairedPlayed") return rates.turns * 3 * (rates.cond["paired"] ?? 0.35);
  // Nor whose first symbol it is: four of the five in a case, whenever it is played (passiveFeatures reads half).
  if (own === undefined && key === "symbolSpent") return 8;
  if (own === undefined && key === "firstHit") return 1;
  if (own === undefined && key === "enemyAttacked") return rates.turns * (rates.counts["enemies"] ?? 1.5) * 0.6;
  if (own !== undefined || !key.startsWith("statusApplied.")) return own;
  return rates.hooks[key.split(".").slice(0, 2).join(".")];
}

/**
 * Passives as card features. `perFire(hook)` is what one fire of a trigger on
 * that hook counts as; statics count `perTurn` a turn.
 */
function passiveFeatures(p: Passives, perFire: (hook: string) => number, perTurn: number, rates: PlayRates, x: Features, healBase = 0, tuning?: Tuning): void {
  for (const t of p.triggers) effectFeatures(t.effect, perFire(hookKey(t)) * condShare(t.when, rates), rates, x, t.on === "encounterStart" ? "start" : "play");
  for (const s of p.statics) staticFeatures(s, perTurn, rates, x, healBase, tuning);
}

/** The Floor's fires an encounter, read in a deck, while these passives hold the spend limit at 1 (floorHeldAtOne). */
function floorOf(p: Passives, rates: PlayRates, tuning: Tuning | undefined): number | undefined {
  for (const s of p.statics) {
    const n = floorHeldAtOne(s, rates, tuning);
    if (n !== undefined) return n;
  }
  return undefined;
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

/**
 * What a card does, before its symbols meet the deck; cached per definition, level and rates (`tuning` is read only in a
 * deck, whose rates are the game's own: deckRates).
 */
function faceFeatures(def: CardDef, upgraded: boolean, rates: PlayRates, tuning: Tuning): Features {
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
    // It comes back free at a step filled, where it lies in the discard pile then: twice a case or so, as a card drawn.
    if (face.returns !== undefined) add(x, "draw", 1.5), add(x, "energy", 1.5);
    add(x, "cost", face.cost);
    if (face.keywords.includes("exhaust")) {
      add(x, "exhaust", 1);
      // A card Exhausted by its play adds one to the count of cards Exhausted the deck's cards may read.
      for (const [k, v] of Object.entries(rates.pays?.["count.exhausted"] ?? {})) add(x, k, v);
    }
    if (face.keywords.includes("pocket") || face.keywords.includes("both")) add(x, "misc", 0.5);
    if (face.keywords.includes("steady")) add(x, "misc", 0.5);
    for (const s of face.symbols ?? def.symbols) add(x, s === "wild" ? "wild" : "sym", 1);
    if (def.type === "habit") {
      x["habit"] = 1;
      // In play from the turn it is played: about half the encounter's turns, and never its start.
      const turns = Math.max(1, rates.turns);
      const half = turns / 2;
      const passives = (upgraded ? def.upgraded : def.base).passives;
      // Its own static read first: a Habit that holds the spend limit at 1 sees the Floor that limit brings (Desk Job).
      const floor = floorOf(passives, rates, tuning);
      const fires = (h: string) => (h === "floor" ? floor : undefined) ?? hookRate(rates, h) ?? 0;
      passiveFeatures(passives, (h) => (h === "encounterStart" ? 0 : (fires(h) / turns) * half), half, rates, x, 0, tuning);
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
  // A game that prices the whole deck: the card is what it does to the deck's worth, weighed as a relic's worth a fight is.
  const whole = rates.deck === undefined || def.type === "junk" ? undefined : deckWorthOf(game);
  if (whole !== undefined) {
    const deck = rates.deck as readonly CoreDeckCard[];
    return { misc: (whole(game, [...deck, { card: def.id, upgraded }]) - whole(game, deck)) * (Math.max(1, deck.length) / Math.max(1, rates.plays)) };
  }
  const x = { ...faceFeatures(def, upgraded, rates, game.content.tuning) };
  for (const s of faceSymbols(def, upgraded ? 1 : 0)) if (s !== "wild") add(x, "symFit", shares[s]);
  if (def.type === "habit" && game.content.tuning.habitInPlayFirst === true && rates.pays !== undefined) ownTextFires(upgraded ? def.upgraded : def.base, rates, x);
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
  const perEncounter = Math.max(1, deckSize) / Math.max(1, rates.plays);
  const inDeck = game === undefined || rates.deck === undefined ? undefined : relicInDeckOf(game);
  if (inDeck !== undefined) return { misc: inDeck(game!, def.id, rates.deck as readonly CoreDeckCard[]) * perEncounter };
  const x: Features = {};
  const floor = floorOf(def.passives, rates, game?.content.tuning);
  const fires = (h: string) => (h === "floor" ? floor : undefined) ?? hookRate(rates, h) ?? (h === "encounterStart" || h === "caseClosed" ? 1 : 0);
  passiveFeatures(def.passives, (h) => fires(h) * perEncounter, Math.max(1, rates.turns) * perEncounter, rates, x, healBase, game?.content.tuning);
  // A relic a module reads by its id is worth what the module says a fight (Mechanic.relicWorth), weighed as a passive's
  // health a fight is (ask beast T5-relic-value).
  const worth = game === undefined ? 0 : modulesOf(game).reduce((n, m) => n + (m.relicWorth?.(game, def.id, rates.deck as readonly CoreDeckCard[] | undefined) ?? 0), 0);
  if (worth !== 0) add(x, "misc", worth * perEncounter);
  return x;
}

/**
 * Form F5 (Tuning.habitInPlayFirst): a Habit is in play before its own text happens, so each hook its text sets off
 * fires its own triggers on that hook once more (Hothead's own Grit deals its damage).
 */
function ownTextFires(face: CardFace & { readonly passives: Passives }, rates: PlayRates, x: Features): void {
  const fires: Record<string, number> = {};
  firesOf(face.effect, 1, rates, fires);
  for (const t of face.passives.triggers) {
    const n = fires[hookKey(t)] ?? 0;
    if (n > 0) effectFeatures(t.effect, n * condShare(t.when, rates), rates, x);
  }
}

// ---------------------------------------------------------------------------
// The deck a card or relic would join

/** A Habit in the deck is in play from the turn it is played: about half an encounter's turns (faceFeatures). */
const HABIT_IN_PLAY = 0.5;
/** The turns a drink's Drunk is read on, about: it is read the next turn and drops by 1 a turn (rules 82, 165). */
const DRUNK_TURNS = 1.5;

/** A card the deck holds, and whether it is upgraded. */
export type DeckCard = { readonly card: string; readonly upgraded: boolean };

const deckMemo = new WeakMap<Game, WeakMap<PlayRates, Map<string, PlayRates>>>();
/** How many decks' readings are kept per game and rates before the memo starts again. */
const DECK_MEMO = 512;

/**
 * The play rates as the deck a card or relic would join plays them (the doubled pool's plan, U4: a scry, a Drink card,
 * a status or a pair is worth what the deck does with it, and a payoff is worth what the deck makes for it; a fitted
 * scalar cannot say either, since scry alone measures about nothing in the starter's slot and a drink costs only where
 * the deck drinks). From the census's rates:
 *
 * - `pays`: what one firing of each hook gives through the triggers and statics of the relics held (whole) and the
 *   Habits in the deck (HABIT_IN_PLAY); what a card made Paired adds, the mean over the deck's cards of their Paired
 *   text and the deck's spent-while-Paired triggers at the census's spends a draw; and what filling the optional step
 *   pays, its reward over the game's cases that have one.
 * - `hooks`: each hook's fires an encounter, raised to what the deck's own cards set off at the census's plays a card
 *   (never lowered: the census counts what the run's enemies and relics set off too).
 * - `cond`: the share of spent cards that show each symbol (a wild counting) or are Drink cards, as the deck's cards do.
 * - `counts`: the window, the cards scried this encounter, the cards Exhausted and the drinks this turn the deck's own
 *   cards build where a card is played, where above the census's.
 * - `drunk`: what Drunk takes from the deck a turn, from the Drunk its own drinks build (drunkPlan); in `pays`, what one
 *   more Drunk and Drunk set to n cost it ("count.drunk", "drunkSet.n"), and in `hooks` its misses (drunkCosts). Read
 *   so since the U4 verifier's reading (2026-12-20): with the table's drink weight at 0 and nothing else, the drinking
 *   relics were worth nothing to the drafter.
 */
export function deckRates(game: Game, rates: PlayRates, deck: readonly DeckCard[], relics: readonly string[]): PlayRates {
  let byRates = deckMemo.get(game);
  if (byRates === undefined) deckMemo.set(game, (byRates = new WeakMap()));
  let memo = byRates.get(rates);
  if (memo === undefined) byRates.set(rates, (memo = new Map()));
  const key = `${[...relics].sort().join(",")}|${deck.map((c) => `${c.card}${c.upgraded ? "+" : ""}`).sort().join(",")}`;
  const known = memo.get(key);
  if (known !== undefined) return known;
  if (memo.size >= DECK_MEMO) memo.clear();
  const read = readDeck(game, rates, deck, relics);
  memo.set(key, read);
  return read;
}

function addInto(into: Record<string, Features>, k: string, x: Features, m: number): void {
  const f = (into[k] ??= {});
  for (const n in x) add(f, n, x[n]! * m);
}

function readDeck(game: Game, census: PlayRates, deck: readonly DeckCard[], relics: readonly string[]): PlayRates {
  const pays: Record<string, Features> = {};
  const faces: DeckFace[] = [];
  for (const c of deck) {
    const def = game.content.cards[c.card as keyof typeof game.content.cards];
    if (def === undefined || def.type === "junk") continue;
    faces.push({ def, face: c.upgraded ? def.upgraded : def.base, symbols: faceSymbols(def, c.upgraded ? 1 : 0) });
  }
  // What Drunk takes from the deck, from the Drunk its own drinks build; the deck's own passives are read as a deck
  // reads them, with nothing paid on top (no pays: no chain of payoffs).
  const drunk = drunkPlan(game, census, faces, relics);
  const rates: PlayRates = { ...census, pays: {}, drunk: drunk.read };
  // What each hook's firing pays through the passives in play.
  let drinkScries = 0;
  const passives = (p: Passives, share: number) => {
    for (const t of p.triggers) {
      const x: Features = {};
      effectFeatures(t.effect, share * condShare(t.when, rates), rates, x);
      addInto(pays, hookKey(t), x, 1);
    }
    for (const st of p.statics) {
      if (st.mod === "scryBonus") addInto(pays, "scried", { scry: st.n }, share * condShare(st.when ?? null, rates));
      if (st.mod === "drinkScries") {
        addInto(pays, "drinkPlayed", { scry: st.n }, share);
        drinkScries += share;
      }
    }
  };
  for (const r of relics) {
    const def = game.content.relics[r as keyof typeof game.content.relics];
    if (def !== undefined) passives(def.passives, 1);
  }
  for (const { def, face } of faces) if (def.type === "habit") passives((face as CardFace & { readonly passives: Passives }).passives, HABIT_IN_PLAY);
  // Form F6: with a relic that makes a Drink card scry, each Drink card played is a scry too.
  if (drinkScries > 0 && pays["scried"] !== undefined) addInto(pays, "drinkPlayed", pays["scried"], Math.min(1, drinkScries));
  // A card made Paired: the deck's Paired text, a card's worth paired less unpaired, over the deck; and the deck's
  // triggers on a Paired card spent, at the census's spends a card drawn.
  if (faces.length > 0) {
    const at = (p: number): PlayRates => ({ ...rates, cond: { ...rates.cond, paired: p } });
    const lift: Features = {};
    for (const { face } of faces) {
      const on: Features = {};
      const off: Features = {};
      effectFeatures(face.effect, 1, at(1), on);
      effectFeatures(face.effect, 1, at(0), off);
      if (face.spent !== undefined) {
        effectFeatures(face.spent, SPENT_SHARE, at(1), on);
        effectFeatures(face.spent, SPENT_SHARE, at(0), off);
      }
      for (const k in on) add(lift, k, on[k]! / faces.length);
      for (const k in off) add(lift, k, -off[k]! / faces.length);
    }
    addInto(pays, "paired", lift, 1);
    const spentPerDrawn = (rates.hooks["cardSpent"] ?? 0) / Math.max(1, rates.hooks["cardDrawn"] ?? 1);
    const pairedSpent = (p: Passives, share: number) => {
      for (const t of p.triggers) {
        if (t.on !== "cardSpent" || t.when?.cond !== "paired") continue;
        const x: Features = {};
        effectFeatures(t.effect, share * spentPerDrawn, rates, x);
        addInto(pays, "paired", x, 1);
      }
    };
    for (const r of relics) {
      const def = game.content.relics[r as keyof typeof game.content.relics];
      if (def !== undefined) pairedSpent(def.passives, 1);
    }
    for (const { def, face } of faces) if (def.type === "habit") pairedSpent((face as CardFace & { readonly passives: Passives }).passives, HABIT_IN_PLAY);
  }
  const optional = optionalPays(game, census);
  if (optional !== null) pays["optionalFilled"] = optional;

  // What the deck's own cards set off and build, at the census's plays a card.
  const perCard = rates.plays / Math.max(1, deck.length);
  const turns = Math.max(1, rates.turns);
  const fires: Record<string, number> = {};
  let scry = 0;
  let exhausted = 0;
  for (const { face } of faces) {
    firesOf(face.effect, perCard, rates, fires);
    scry += scryOf(face.effect, rates) * perCard;
    if (face.keywords.includes("exhaust")) exhausted += Math.min(1, perCard);
    exhausted += exhaustOf(face.effect) * perCard;
  }
  if (drinkScries > 0) fires["scried"] = (fires["scried"] ?? 0) + (fires["drinkPlayed"] ?? 0) * Math.min(1, drinkScries);
  const hooks: Record<string, number> = { ...rates.hooks };
  // Hooks only: a count a card adds to, a pair it makes, the optional step it fills and the Drunk it sets are no hook's fires.
  for (const [k, n] of Object.entries(fires)) if (!k.startsWith("count.") && !k.startsWith("drunkSet.") && k !== "paired" && k !== "optionalFilled" && n > (hookRate(rates, k) ?? 0)) hooks[k] = n;
  // A count at a play: half of what the deck builds over its span (an encounter, or a turn for the window and the
  // drinks this turn), and of a turn's scry about half is kept to be read (the rest discarded, rule 86).
  const counts: Record<string, number> = { ...rates.counts };
  const over = (k: string, v: number) => void (v > (counts[k] ?? 0) && (counts[k] = v));
  over("scriedThisEncounter", scry / 2);
  over("windowSize", scry / turns / 4);
  over("exhausted", exhausted / 2);
  over("playedThisTurn.drink", (fires["drinkPlayed"] ?? 0) / turns / 2);
  // Drunk: a drink's Drunk is read on the turns after it until it has dropped away (rules 82, 165), about a turn and a half.
  over("drunk", ((fires["count.drunk"] ?? 0) / turns) * DRUNK_TURNS);
  // What one more of a count the deck reads pays it: each reader's worth at the count's mean plus one less at its mean,
  // over its readings that come after the one more is made. A card's text is read at its plays an encounter, a relic's
  // or a Habit's trigger at its hook's fires (a Habit's about half the encounter); the window and the drinks this turn
  // last the turn (a turn's end reading the window always comes after), Drunk about DRUNK_TURNS turns, the others the
  // encounter, and half the readings in that span come after. A card that adds to the count is worth that much for each
  // it adds (firesOf "count.*").
  const read: PlayRates = { ...rates, counts };
  const readers: { readonly passives: Passives; readonly share: number }[] = [
    ...relics.flatMap((r) => {
      const def = game.content.relics[r as keyof typeof game.content.relics];
      return def === undefined ? [] : [{ passives: def.passives, share: 1 }];
    }),
    ...faces.flatMap(({ def, face }) => (def.type === "habit" ? [{ passives: (face as CardFace & { readonly passives: Passives }).passives, share: HABIT_IN_PLAY }] : [])),
  ];
  const spans = [["windowSize", 1 / turns], ["playedThisTurn.drink", 1 / turns], ["drunk", DRUNK_TURNS / turns], ["scriedThisEncounter", 1], ["exhausted", 1]] as const;
  for (const [k, span] of spans) {
    const up: PlayRates = { ...read, counts: { ...counts, [k]: (counts[k] ?? 0) + 1 } };
    const lift: Features = {};
    const diff = (effect: Effect, m: number, when: Condition | null) => {
      const on: Features = {};
      const off: Features = {};
      effectFeatures(effect, m * condShare(when, up), up, on);
      effectFeatures(effect, m * condShare(when, read), read, off);
      for (const f in on) add(lift, f, on[f]!);
      for (const f in off) add(lift, f, -off[f]!);
    };
    for (const { face } of faces) diff(face.effect, (perCard * span) / 2, null);
    for (const { passives, share } of readers) {
      for (const t of passives.triggers) {
        const after = t.on === "turnEnd" && span === 1 / turns ? 1 : 0.5;
        diff(t.effect, share * (hookRate(read, hookKey(t)) ?? 0) * span * after, t.when);
      }
      // A static whose condition reads the count (Case Board's window): its turns within the span, a turn's read at
      // the spend, after every play of it.
      for (const st of passives.statics) {
        if (!("when" in st) || st.when === undefined) continue;
        const on: Features = {};
        const off: Features = {};
        const perTurn = share * span * turns * (span === 1 / turns ? 1 : 0.5);
        staticFeatures(st, perTurn, up, on, 0);
        staticFeatures(st, perTurn, read, off, 0);
        for (const f in on) add(lift, f, on[f]!);
        for (const f in off) add(lift, f, -off[f]!);
      }
    }
    for (const f in lift) if (Math.abs(lift[f]!) < 1e-9) delete lift[f];
    if (Object.keys(lift).length > 0) pays[`count.${k}`] = lift;
  }
  // Drunk's own cost: what one more Drunk, or Drunk set to n, takes in misses and dead symbols, less what the deck's
  // relics pay for a miss (Bootlegger's Truck); and the misses an encounter, for what pays on a miss.
  const costs = drunkCosts(game, drunk, pays["cardMissed"] ?? {});
  addInto(pays, "count.drunk", costs.more, 1);
  for (const [k, x] of Object.entries(costs.set)) pays[k] = x;
  if (costs.missed > (hooks["cardMissed"] ?? 0)) hooks["cardMissed"] = costs.missed;
  const cond: Record<string, number> = { ...rates.cond };
  if (faces.length > 0) {
    for (const sym of SYMBOLS) cond[`spent.${sym}`] = faces.filter(({ symbols }) => symbols.includes(sym) || symbols.includes("wild")).length / faces.length;
    cond["spent.drink"] = faces.filter(({ face }) => hasDrink(face.effect)).length / faces.length;
  }
  return { ...census, hooks, counts, cond, pays, drunk: drunk.read };
}

type DeckFace = { readonly def: CardDef; readonly face: CardFace; readonly symbols: readonly CardSymbol[] };

/** A deck's drinking: what Drunk takes from it a turn (PlayRates.drunk), and the Drunk it builds over an encounter (drunkTurns). */
type DrunkPlan = {
  readonly read: DrunkRead;
  /** The encounter's turns, its Drink cards a turn, and the Drunk a relic sets as it starts. */
  readonly turns: number;
  readonly perTurn: number;
  readonly start: number;
};

/**
 * The Drunk a deck builds and what each mark costs it (rules 13, 80, 165-168): its Drink cards played at the census's
 * plays a card, each its mean Drunk; the Drunk a relic sets as each encounter starts (Gin Mill's 5); an Attack card's
 * damage, the mean over the deck's, lost to a miss, or the energy Iron Liver's static charges for the hit; a card's
 * symbols, the mean over the deck's, lost to dead symbols, less the wild Rosa's Tab's static spends it as.
 */
function drunkPlan(game: Game, census: PlayRates, faces: readonly DeckFace[], relics: readonly string[]): DrunkPlan {
  const { tuning } = game.content;
  const turns = Math.max(1, census.turns);
  const perCard = census.plays / Math.max(1, faces.length);
  let drinks = 0;
  let drunk = 0;
  for (const { face } of faces) {
    const d = drinksOf(face.effect, census);
    drinks += d.drinks * perCard;
    drunk += d.drunk * perCard;
  }
  const held = relics.flatMap((r) => {
    const def = game.content.relics[r as keyof typeof game.content.relics];
    return def === undefined ? [] : [def.passives];
  });
  let start = 0;
  for (const p of held) for (const t of p.triggers) if (t.on === "encounterStart") for (const op of t.effect) if (op.op === "setDrunk") start = Math.max(start, op.n);
  const missPaid = held.flatMap((p) => p.statics.flatMap((st) => (st.mod === "missPaid" ? [st.extraCost] : [])));
  const deadWild = held.some((p) => p.statics.some((st) => st.mod === "deadSpendWild"));
  const attacks = faces.filter(({ def }) => def.type === "attack");
  const missLoss: Features = {};
  if (missPaid.length > 0) missLoss["energy"] = Math.min(...missPaid);
  else for (const { face } of attacks) effectFeatures(damageOnly(face.effect), 1 / attacks.length, census, missLoss);
  const deadLoss: Features = {};
  const shares = sharesOf(faces.map(({ symbols }) => symbols));
  for (const { symbols } of faces) {
    for (const sym of symbols) {
      if (sym === "wild") add(deadLoss, "wild", 1 / faces.length);
      else {
        add(deadLoss, "sym", 1 / faces.length);
        add(deadLoss, "symFit", shares[sym] / faces.length);
      }
    }
  }
  if (deadWild) add(deadLoss, "wild", -1);
  const perTurn = drinks / turns;
  const plan = { turns: Math.max(1, Math.round(turns)), perTurn, start };
  const marks = drunkTurns(tuning, plan.turns, perTurn, drinks > 0 ? drunk / drinks : 1, start, null);
  const mean = (k: "miss" | "dead") => marks.reduce((a, m) => a + m[k], 0) / marks.length;
  const plays = census.plays / turns;
  const read: DrunkRead = {
    miss: mean("miss"),
    dead: mean("dead"),
    attacks: faces.length === 0 ? 0 : (plays * attacks.length) / faces.length,
    plays,
    missLoss,
    deadLoss,
    each: drinks > 0 ? drunk / drinks : 1,
    hand: Math.max(1, tuning.draw),
  };
  return { read, ...plan };
}

/** The Drink cards an effect plays and the Drunk they add, its branches at their shares. */
function drinksOf(effect: Effect, rates: PlayRates): { drinks: number; drunk: number } {
  let drinks = 0;
  let drunk = 0;
  for (const op of effect) {
    if (op.op === "drink") {
      drinks += 1;
      drunk += op.n;
    } else if (op.op === "if") {
      const p = condShare(op.cond, rates);
      const a = drinksOf(op.then, rates);
      const b = drinksOf(op.else, rates);
      drinks += p * a.drinks + (1 - p) * b.drinks;
      drunk += p * a.drunk + (1 - p) * b.drunk;
    }
  }
  return { drinks, drunk };
}

/** An effect's damage operations alone, its branches kept: what a miss takes (rule 167: the rest of its text happens). */
function damageOnly(effect: Effect): Effect {
  return effect.flatMap((op): Effect => {
    if (op.op === "damage") return [op];
    if (op.op === "if") return [{ ...op, then: damageOnly(op.then), else: damageOnly(op.else) }];
    return [];
  });
}

/** Drink cards in a turn: a Poisson count of mean `mean`, up to `most` (the rest of the tail at `most`). */
function drinkCounts(mean: number, most = 8): number[] {
  const p: number[] = [];
  let term = Math.exp(-mean);
  for (let k = 0; k < most; k++) {
    p.push(term);
    term *= mean / (k + 1);
  }
  p.push(Math.max(0, 1 - p.reduce((a, b) => a + b, 0)));
  return p;
}

/**
 * The chances each turn of an encounter gives a card drawn (rule 165), read from the Drunk as the turn starts: it starts
 * at `start`; each turn it is read, drops by 1 (rule 13), and the turn's Drink cards add `each` Drunk apiece, as many
 * as drinkCounts says, up to the cap; `change` adds Drunk to a turn's, or sets it, after that turn's drinks (index 0 the
 * first turn). The Drunk is a distribution over 0 to the cap, a fraction of a Drunk split between its two neighbours.
 */
function drunkTurns(tuning: Tuning, turns: number, perTurn: number, each: number, start: number, change: { readonly at: number; readonly add?: number; readonly set?: number } | null): { miss: number; dead: number }[] {
  const cap = tuning.drunkCap;
  const counts = drinkCounts(perTurn);
  const clamp = (d: number) => Math.max(0, Math.min(cap, d));
  const put = (into: number[], d: number, p: number) => {
    const lo = Math.floor(d);
    into[clamp(lo)]! += p * (1 - (d - lo));
    if (d > lo) into[clamp(lo + 1)]! += p * (d - lo);
  };
  let dist = new Array<number>(cap + 1).fill(0);
  put(dist, start, 1);
  const out: { miss: number; dead: number }[] = [];
  for (let t = 0; t < turns; t++) {
    let miss = 0;
    let dead = 0;
    dist.forEach((p, d) => {
      const c = drunkChances(d, tuning);
      miss += (p * c.miss) / 10000;
      dead += (p * c.dead) / 10000;
    });
    out.push({ miss, dead });
    const next = new Array<number>(cap + 1).fill(0);
    dist.forEach((p, d) => {
      if (p > 0) counts.forEach((q, k) => put(next, Math.max(0, d - 1) + k * each, p * q));
    });
    if (change !== null && change.at === t) {
      if (change.set !== undefined) {
        next.fill(0);
        put(next, change.set, 1);
      } else if (change.add !== undefined) {
        const moved = new Array<number>(cap + 1).fill(0);
        next.forEach((p, d) => put(moved, d + change.add!, p));
        next.splice(0, next.length, ...moved);
      }
    }
    dist = next;
  }
  return out;
}

/**
 * What Drunk costs a deck, in card features (negative: lost): one more Drunk added at a play, at a turn of the encounter
 * taken evenly (deckRates' "count.drunk"); Drunk set to each n the game's cards and relics set it to, at a play and as
 * the encounter starts ("drunkSet.n"); each the difference it makes to the misses and dead symbols of the turns after
 * it. A miss also pays what the deck's relics pay on one (`perMiss`). `missed`: the deck's misses an encounter.
 */
function drunkCosts(game: Game, plan: DrunkPlan, perMiss: Features): { readonly more: Features; readonly set: Record<string, Features>; readonly missed: number } {
  const { tuning } = game.content;
  const d = plan.read;
  const base = drunkTurns(tuning, plan.turns, plan.perTurn, d.each, plan.start, null);
  const total = (m: readonly { miss: number; dead: number }[]) => m.reduce((a, x) => ({ miss: a.miss + x.miss, dead: a.dead + x.dead }), { miss: 0, dead: 0 });
  const was = total(base);
  const priced = (m: { miss: number; dead: number }): Features => {
    const x: Features = {};
    const misses = (m.miss - was.miss) * d.attacks;
    for (const f in d.missLoss) add(x, f, -d.missLoss[f]! * misses);
    for (const f in perMiss) add(x, f, perMiss[f]! * misses);
    const dead = (m.dead - was.dead) * d.plays;
    for (const f in d.deadLoss) add(x, f, -d.deadLoss[f]! * dead);
    return x;
  };
  // A play's change happens in one of the encounter's turns, each as likely.
  const atAPlay = (change: { readonly add?: number; readonly set?: number }): Features => {
    const x: Features = {};
    for (let t = 0; t < plan.turns; t++) {
      const m = priced(total(drunkTurns(tuning, plan.turns, plan.perTurn, d.each, plan.start, { at: t, ...change })));
      for (const f in m) add(x, f, m[f]! / plan.turns);
    }
    return x;
  };
  const set: Record<string, Features> = {};
  for (const n of drunkSets(game)) {
    set[drunkSetKey(n, "play")] = atAPlay({ set: n });
    set[drunkSetKey(n, "start")] = priced(total(drunkTurns(tuning, plan.turns, plan.perTurn, d.each, n, null)));
  }
  return { more: atAPlay({ add: 1 }), set, missed: was.miss * d.attacks };
}

const setsMemo = new WeakMap<Game, readonly number[]>();

/** Every Drunk the game's cards and relics set it to (Black Coffee's 0, Gin Mill's 5). */
function drunkSets(game: Game): readonly number[] {
  const known = setsMemo.get(game);
  if (known !== undefined) return known;
  const ns = new Set<number>();
  const walk = (effect: Effect): void => {
    for (const op of effect) {
      if (op.op === "setDrunk") ns.add(op.n);
      else if (op.op === "if") {
        walk(op.then);
        walk(op.else);
      } else if (op.op === "delay") walk(op.effect);
    }
  };
  for (const c of Object.values(game.content.cards)) {
    if (c.type === "junk") continue;
    for (const f of [c.base, c.upgraded]) {
      walk(f.effect);
      if (f.spent !== undefined) walk(f.spent);
      if (c.type === "habit") for (const t of (f as CardFace & { readonly passives: Passives }).passives.triggers) walk(t.effect);
    }
  }
  for (const r of Object.values(game.content.relics)) for (const t of r.passives.triggers) walk(t.effect);
  const out = [...ns].sort((a, b) => a - b);
  setsMemo.set(game, out);
  return out;
}

function hasDrink(effect: Effect): boolean {
  return effect.some((op) => op.op === "drink" || (op.op === "if" && (hasDrink(op.then) || hasDrink(op.else))));
}

/** The cards an effect scries, its branches at half. */
function scryOf(effect: Effect, rates: PlayRates): number {
  return effect.reduce((n, op) => n + (op.op === "scry" ? amountOf(op.n, rates) : op.op === "if" ? (scryOf(op.then, rates) + scryOf(op.else, rates)) / 2 : 0), 0);
}

/** The cards an effect Exhausts from the hand. */
function exhaustOf(effect: Effect): number {
  return effect.reduce((n, op) => n + (op.op === "exhaustFromHand" ? Math.min(4, op.n) : op.op === "if" ? (exhaustOf(op.then) + exhaustOf(op.else)) / 2 : 0), 0);
}

const optionalMemo = new WeakMap<Game, WeakMap<PlayRates, Features | null>>();

/** What filling the optional step pays: its reward, over the game's cases, a case without one paying nothing. */
function optionalPays(game: Game, rates: PlayRates): Features | null {
  let byRates = optionalMemo.get(game);
  if (byRates === undefined) optionalMemo.set(game, (byRates = new WeakMap()));
  if (byRates.has(rates)) return byRates.get(rates)!;
  const cases = Object.values(game.content.cases);
  const x: Features = {};
  for (const c of cases) if (c.optional !== null) effectFeatures(c.optional.reward, 1 / Math.max(1, cases.length), rates, x);
  const out = Object.keys(x).length === 0 ? null : x;
  byRates.set(rates, out);
  return out;
}

/** The deck an observation's run holds, for deckRates. */
export const deckOf = (obs: Observation): DeckCard[] => obs.run.deck.map((c) => ({ card: c.card, upgraded: c.upgraded }));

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
/**
 * Whether the Study could practise this card: core's own rule (run/off-duty.ts `practisable`), so a Study stop is priced
 * by the cards it could make better and no others. It counted every card not Junk, a basic card and a card of one form
 * among them, which core's Study never offers (asks T4-basic-study, T4-one-form-study, 2026-12-20).
 */
const studies = (game: Game, card: string): boolean => {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  return def !== undefined && practisable(def);
};

/** The features of each board action (follow a lead, go off duty, walk the beat; anything else empty). */
export function boardFeatures(game: Game, b: BoardInput, actions: readonly Action[], policy: RunPolicy): Features[] {
  // Study's upgrades, the Fence's shelf and an elite's relic, each priced in the deck the run holds (ratesIn).
  const p = { ...policy, rates: ratesIn(game, policy, b.deck, b.relics) };
  const left = Math.max(0, game.content.economy.daysPerAct - b.day);
  const actShare = b.day / Math.max(1, game.content.economy.daysPerAct);
  const urgency = b.offDutyLeft / Math.max(1, left + 1);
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
        scaled(restFeatures(b, Math.min(b.maxHp - b.hp, restOf(game, b.relics, b.difficulty ?? "regular", b.maxHp))), 1, x);
      } else if (a.what === "study") {
        x["study"] = 1;
        add(x, "studyDay", actShare);
        if (!b.deck.some((c) => !c.upgraded && studies(game, c.card))) x["studyNone"] = 1;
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
function stopFeatures(game: Game, b: BoardInput, s: MapView["stops"][number], rows: number, hp: number, p: RunPolicy): { readonly x: Features; readonly hp: number } {
  const def = game.content.map?.kinds[s.kind];
  if (def === undefined || s.kind === LAST_STOP) return { x: {}, hp };
  const at = doesFeatures(game, b, def.does, s.row, rows, hp, p, s.offers ?? []);
  // What a side road holds is won with this stop's fight and shown by name (core `Detour.holds`): weighed as that relic is.
  const held = s.holds === undefined || s.been !== undefined || b.relics.includes(s.holds) ? undefined : game.content.relics[s.holds];
  // Into features of its own: `doesFeatures` may answer with a constant (STOP_ACT).
  return held === undefined ? at : { x: scaled(relicFeatures(held, b.deck.length, p.rates, 0, game), 1, scaled(at.x, 1)), hp: at.hp };
}

/**
 * One of the modules' own choices at a stop that offers a rest or one of them (core `StopDoes` either, `acts`; delve's
 * bunk: a raise for nothing, or a card burned): a Study's worth, on the base the rest there stands on, which a run
 * spends by coming to the stop whichever it takes.
 */
export const STOP_ACT: Features = { restBase: 1, study: 1 };

/**
 * One of them that heals (core `HubOffer.heals`; mothlight's warm bed): the rest it is taken in place of, for the health
 * it gives and the gold it asks. As a Study it lost to every rest worth taking, and no run slept in one (2026-12-22).
 */
export function healActFeatures(run: Pick<Observation["run"], "hp" | "maxHp">, heals: HubHeal): Features {
  return { ...restFeatures(run, heals.hp), price: heals.gold / 100 };
}

/** A rest that gives `heal` health to a run that stands at `hp`. */
function restFeatures({ hp, maxHp }: { readonly hp: number; readonly maxHp: number }, heal: number): Features {
  return { restBase: 1, rest: heal / Math.max(1, maxHp), restLow: Math.max(0, 0.5 - hp / Math.max(1, maxHp)) * 10 };
}

/**
 * stopFeatures by what the stop does; a stop of one thing or another (`StopDoes` either) is worth the best it offers; a
 * stop of a module's act, what its module offers there (`offers`, the map's `MapStopView.offers`).
 */
function doesFeatures(game: Game, b: BoardInput, does: StopDoes, row: number, rows: number, hp: number, p: RunPolicy, offers: readonly HubOffer[] = []): { readonly x: Features; readonly hp: number } {
  const x: Features = {};
  const share = (row + 1) / Math.max(1, rows + 1);
  const at = { ...b, hp };
  const def = { does };
  switch (def.does.does) {
    case "either": {
      const each = def.does.of.map((o) => doesFeatures(game, b, { does: o }, row, rows, hp, p));
      if (def.does.acts !== undefined) each.push({ x: STOP_ACT, hp });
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
      const heal = Math.min(b.maxHp - hp, restOf(game, b.relics, b.difficulty ?? "regular", b.maxHp));
      return { x: restFeatures(at, heal), hp: hp + heal };
    }
    case "study":
      x["study"] = 1;
      add(x, "studyDay", share);
      if (!b.deck.some((c) => !c.upgraded && studies(game, c.card))) x["studyNone"] = 1;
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
      // One of the things it holds: worth no less than the gold among them.
      for (const t of def.does.oneOf?.of ?? []) if (t.gives === "gold") add(x, "price", -t.n / 100);
      return { x, hp };
    case "mech": {
      // A module's act at the stop (core StopDoes mech; last-train A1): one of its offers, each priced by its module's
      // `leave.worth` in health a fight and weighed as a relic's worth is. A single forced offer is taken whatever it is
      // worth; otherwise the best above nothing, since each may be left. A module that prices none is worth nothing here.
      const id = def.does.id;
      const worth = modulesOf(game).find((m) => m.id === id)?.hub?.leave?.worth;
      if (worth === undefined || offers.length === 0) return { x, hp };
      const each = offers.map((o) => worth(game, o.payload));
      const v = offers.length === 1 && offers[0]!.forced === true ? each[0]! : Math.max(0, ...each);
      if (v !== 0) add(x, "misc", (v * Math.max(1, b.deck.length)) / Math.max(1, p.rates.plays));
      return { x, hp };
    }
    case "event":
      // No fight either: a choice the game's modules give there (delve's events, A4 r3), scored as a prize stop is, so a
      // policy fitted on the prize stop it replaced (delve's bench) keeps its weight for it. One the game prices itself
      // (`StopDoes` event `worth`) is weighed as a module's act's stop is.
      if (def.does.worth === undefined) x["prize"] = 1;
      else add(x, "misc", (def.does.worth * Math.max(1, b.deck.length)) / Math.max(1, p.rates.plays));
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
    const bare = stopFeatures(game, b, s, map.rows, hp, p), more = s.kind === LAST_STOP ? 0 : (s.costs?.more ?? 0);
    // What the game's modules say it costs more than its kind (core `MapStopView.costs`) is health a fight there costs, as an elite's is.
    // Coin it pays over what its kind does (core `MapStopView.coinTimes`) is that much less to pay elsewhere.
    const coin = s.been !== undefined || s.coinTimes === undefined ? 0 : (s.pays?.gold ?? 0) * (1 - 1 / s.coinTimes);
    const here = more <= 0 && coin === 0 ? bare : { x: scaled({ eliteCost: more / 10, price: -coin / 100 }, 1, scaled(bare.x, 1)), hp: Math.max(1, bare.hp - more) };
    // What a fight here carries makes the last fight cost less from here on (core Mechanic.carry; `MapStopView.costs`).
    const carry = s.been === undefined ? carryOf(game, s.kind) + (s.costs?.last ?? 0) : 0;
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
  // What the modules say already waits at the last fight.
  const waits = map.stops.find((s) => s.kind === LAST_STOP)?.costs?.more ?? 0;
  return byId.has(stop) ? via(stop, b.hp, waits, walkedPast(stop)).x : {};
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
function eliteRisk(hp: number, rates: PlayRates): { readonly death: number; readonly cost: number } {
  const q = rates.loss?.["elite"];
  if (q === undefined || q.length === 0) return { death: 0, cost: 0 };
  return { death: q.filter((x) => x >= hp).length / q.length, cost: q.reduce((a, x) => a + Math.min(x, hp), 0) / q.length };
}

/** The features of taking or buying a card into a deck of `deckSize` cards with these symbol shares on `day`. */
function gainFeatures(game: Game, deckSize: number, day: number, card: string, upgraded: boolean, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = cardFeatures(game, card, upgraded, rates, shares);
  // A price read in the whole deck holds what one more card dilutes.
  if (deckPriced(game, rates)) return x;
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
  const x = gainFeatures(game, deckSize, day, card, upgraded, rates, shares);
  return deckPriced(game, rates) ? x : { ...x, take: replacesItself(game, card, upgraded) ? 0 : 1 };
}

/** A take's features, summed over the cards it gives: a card with a partner (core `RewardOffer`) is priced as both, the second into a deck one larger. */
function takesFeatures(game: Game, deckSize: number, day: number, cards: readonly (readonly [string, boolean])[], rates: PlayRates, shares: Record<Sym, number>): Features {
  const x: Features = {};
  cards.forEach(([card, upgraded], i) => scaled(takeFeatures(game, deckSize + i, day, card, upgraded, rates, shares), 1, x));
  return x;
}

/** A card that costs 0 energy and draws at least one card whatever happens: it takes no draw from a hand. */
function replacesItself(game: Game, card: string, upgraded: boolean): boolean {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return false;
  const face = upgraded ? def.upgraded : def.base;
  return face.cost === 0 && face.effect.some((op) => op.op === "draw" && typeof op.n === "number" && op.n >= 1);
}

/**
 * What passing a card pays (core rewards.ts `passPay`; in a game whose deck is chosen from a collection: BRIEF 5.101), by the features that price
 * health and money elsewhere: the health as a rest's, a share of the most she can have, and the money as money gained.
 */
function passFeatures(pay: PassPay | undefined, maxHp: number): Features {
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

/** The symbol shares of a deck given as card ids and whether each is upgraded, read from the symbols each shows. */
export function printedShares(game: Game, deck: readonly (readonly [string, boolean])[]): Record<Sym, number> {
  return sharesOf(deck.map(([id, upgraded]) => {
    const d = game.content.cards[id as keyof typeof game.content.cards];
    return d === undefined ? [] : faceSymbols(d, upgraded ? 1 : 0);
  }));
}

/** A card offered at a reward, as the records keep it: its id, whether it was upgraded, and the partner one take brings with it, if any. */
export type PickOption = readonly [card: string, upgraded: boolean, partner?: string];

/**
 * A card reward's options as the reward screen scores them (each take, then
 * the skip last), for a deck of these cards (id, upgraded) on `day`: so a
 * reward someone else saw, such as a model player's (players.ts), is scored
 * as the bot would score it, in that deck where the policy reads the deck
 * (its relics unknown here, so none). `pass`: what the skip paid, and the most
 * health the run could have; absent, nothing.
 */
export function rewardFeatures(game: Game, deck: readonly (readonly [string, boolean])[], day: number, options: readonly PickOption[], p: Pick<RunPolicy, "rates" | "readsDeck">, pass?: { readonly pay: PassPay; readonly maxHp: number }): Features[] {
  const shares = printedShares(game, deck);
  const read = ratesIn(game, p, deck.map(([card, upgraded]) => ({ card, upgraded })), []);
  return [...options.map(([card, upgraded, partner]) => takesFeatures(game, deck.length, day, partner === undefined ? [[card, upgraded]] : [[card, upgraded], [partner, upgraded]], read, shares)), passFeatures(pass?.pay, pass?.maxHp ?? 0)];
}

/** The value Study's upgrades add: the `left` best upgrade differences (only those that add value). */
export function studyFeatures(game: Game, deck: BoardInput["deck"], p: RunPolicy, left: number, shares: Record<Sym, number>): Features {
  const diffs: { v: number; x: Features }[] = [];
  for (const c of deck) {
    if (c.upgraded || !studies(game, c.card)) continue;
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
 * half-price slot is left out. A first shelf that is traded for (core
 * `FenceDef.trade`) is priced in the deck's own cards: each card on it by the
 * one of the deck best given for it.
 */
function fenceFeatures(game: Game, b: BoardInput, p: RunPolicy): Features {
  const eco = game.content.economy;
  const gold = b.gold;
  const shares = b.shares;
  const owned = new Set(b.relics);
  const buys: Buy[] = [];
  // Each shelf's pool as core rolls it (run/fence.ts rollFenceStock): a card only the shop sells is on the second shelf alone.
  const cardPool = ofUse(game, b.deck, [], rewardCards(game));
  const secondPool = eco.fence.secondShelf === undefined ? [] : ofUse(game, b.deck, [], fenceOnlyCards(game));
  const relicPool = Object.values(game.content.relics).filter((r) => r.rarity !== "boss" && !owned.has(r.id));
  const shelf = (group: "card" | "second", pool: readonly RewardCard[], priceOf: (c: RewardCard) => number) => {
    for (const c of pool) {
      const price = priceOf(c);
      if (price > gold) continue;
      const x = buyCardFeatures(game, b.deck.length, b.day, c.id, false, price, p.rates, shares);
      buys.push({ x, v: dot(p.weights, x), group });
    }
  };
  if (eco.fence.trade === undefined) shelf("card", cardPool, (c) => eco.cardPrice[c.rarity]);
  else {
    // What is given up weighs the same whatever it is given for, so each rarity has one card of the deck best given for it.
    const give = new Map<string, { readonly card: string; readonly upgraded: boolean; readonly gold: number; readonly v: number }>();
    const may = removableAt(game, b.deck);
    for (const [i, c] of b.deck.entries()) {
      const worth = may[i] ? tradeWorth(game, c.card) : null;
      if (worth === null || worth.gold > gold) continue;
      const v = dot(p.weights, givenFeatures(game, c.card, c.upgraded, worth.gold, p.rates, shares));
      if (v > (give.get(worth.rarity)?.v ?? -Infinity)) give.set(worth.rarity, { ...c, gold: worth.gold, v });
    }
    for (const c of cardPool) {
      const g = give.get(c.rarity);
      if (g === undefined || g.card === c.id) continue;
      const x = tradeFeatures(game, g.card, c.id, g.upgraded, g.gold, p.rates, shares);
      buys.push({ x, v: dot(p.weights, x), group: "card" });
    }
  }
  shelf("second", secondPool, (c) => secondShelfPrice(game, c));
  for (const r of relicPool) {
    // A common one at the cheap one's price, where a shop always has one (core `FenceDef.cheapRelic`).
    const price = r.rarity === "common" ? (eco.fence.cheapRelic ?? eco.relicPrice.common) : eco.relicPrice[r.rarity === "fence" ? "common" : (r.rarity as "uncommon" | "rare")];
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

/** A card of the deck given up in a trade, and the gold that goes with it: its own worth lost. The deck is no smaller for it. */
function givenFeatures(game: Game, give: string, upgraded: boolean, gold: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  const x = scaled(cardFeatures(game, give, upgraded, rates, shares), -1);
  if (gold > 0) add(x, "price", gold / 100);
  return x;
}

/** A trade (core `tradeCard`): what the card got does, at the tier of the one given, less what is given up. No price of one more card in the deck. */
function tradeFeatures(game: Game, give: string, card: string, upgraded: boolean, gold: number, rates: PlayRates, shares: Record<Sym, number>): Features {
  return scaled(cardFeatures(game, card, upgraded, rates, shares), 1, givenFeatures(game, give, upgraded, gold, rates, shares));
}

function buyRelicFeatures(game: Game, deckSize: number, day: number, def: RelicDef, price: number, rates: PlayRates): Features {
  const x = relicFeatures(def, deckSize, rates, 0, game);
  add(x, "buyRelic", 1);
  add(x, "price", price / 100);
  add(x, "takeDay", day / Math.max(1, game.content.economy.daysPerAct));
  return x;
}

export function removeFeatures(game: Game, card: string, upgraded: boolean, price: number, rates: PlayRates, shares: Record<Sym, number>): Features {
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

/** What work on the deck does to one card of it (core `DeckWork`), for `costs` of her money, or null where it can do nothing there. */
export function workFeatures(game: Game, obs: Observation, does: DeckWork, card: Observation["run"]["deck"][number], rates: PlayRates, shares: Record<Sym, number>, costs = 0): Features | null {
  if (does === "remove") return removeFeatures(game, card.card, card.upgraded, costs, rates, shares);
  if (card.type === "junk") return null;
  if (does === "copy") return gainFeatures(game, obs.run.deck.length, obs.run.day, card.card, card.upgraded, rates, shares);
  if (card.upgraded) return null;
  return scaled(cardFeatures(game, card.card, false, rates, shares), -1, { ...cardFeatures(game, card.card, true, rates, shares) });
}

/** How many cards the held relics take out of the deck for a card passed, and the money each costs (core `Economy` "passRemoves", "passCosts"); none where she has not got it. */
function passOut(game: Game, obs: Observation): { readonly n: number; readonly costs: number } {
  const of = (field: EconomyField): number => obs.run.relics.flatMap(({ relic }) => game.content.relics[relic]?.passives.statics ?? []).reduce((n, s) => (s.mod === "economy" && s.field === field ? s.set ?? n + (s.delta ?? 0) : n), 0);
  const costs = of("passCosts");
  return { n: costs > obs.run.gold ? 0 : of("passRemoves"), costs };
}

/** What a thing of a prize stop is worth (core `PrizeThing`): its card, its gold as money saved, or the best cards of the deck its work would be done to. */
function thingFeatures(game: Game, obs: Observation, thing: ThingView, p: RunPolicy, rates: PlayRates, shares: Record<Sym, number>, costs = 0): Features {
  if (thing.gives === "gold") return { price: -thing.n / 100 };
  // A relic by its own numbers; an exhibit about what a favor and a page for the last act are; which lead comes next, nothing it can tell.
  if (thing.gives === "relic") return relicFeatures(game.content.relics[thing.relic]!, obs.run.deck.length, rates, fightHeal(game.content, obs.run.act)[obs.run.difficulty], game);
  if (thing.gives === "exhibit") return { price: -0.3 };
  if (thing.gives === "lead") return {};
  if (thing.gives === "card") return takesFeatures(game, obs.run.deck.length, obs.run.day, [[thing.card.card, thing.card.upgraded]], rates, shares);
  const x: Features = {};
  // Only a card that may go is one to be rid of: priced on a Junk that never leaves, passing was worth more than any card.
  const may = thing.does === "remove" ? removableAt(game, obs.run.deck) : null;
  const each = obs.run.deck.flatMap((c, i) => {
    const f = may?.[i] === false ? null : workFeatures(game, obs, thing.does, c, rates, shares, costs);
    return f === null ? [] : [{ f, v: dot(p.weights, f) }];
  });
  for (const { f, v } of each.sort((a, b) => b.v - a.v).slice(0, thing.n)) if (v > 0) scaled(f, 1, x);
  return x;
}

/**
 * Every legal action of a screen outside an encounter, with its features. The
 * scores are the policy's (run-policy.ts); a screen with nothing to decide
 * gives empty features.
 */
export function optionFeatures(game: Game, obs: Observation, p: RunPolicy): { legal: LegalAction; x: Features }[] {
  const screen = obs.screen;
  // Each card and relic priced in the deck the run holds (ratesIn); the board reads it in boardFeatures.
  const rates = ratesIn(game, p, deckOf(obs), obs.run.relics.map((r) => r.relic));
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
          if (a.t === "skipCard") {
            // A held relic may take cards out for a card passed (core `Economy` "passRemoves").
            const { n, costs } = passOut(game, obs);
            const x = passFeatures(choice.pass, obs.run.maxHp);
            return [{ legal, x: n === 0 ? x : scaled(thingFeatures(game, obs, { gives: "deck", does: "remove", n }, p, rates, shares, costs), 1, x) }];
          }
          if (a.t === "mech") return [{ legal, x: {} }];
          if (a.t !== "takeCard") return [];
          const got = facesTaken(obs, a.card);
          const cards = got.length === 0 ? [[a.card, false] as const] : got.map((c) => [c.card, c.upgraded] as const);
          return [{ legal, x: takesFeatures(game, obs.run.deck.length, obs.run.day, cards, rates, shares) }];
        });
      }
      if (screen.choice.choice === "thing") {
        const things = screen.choice.options;
        const leave = obs.legal.some((l) => l.action.t === "leaveRelic");
        return obs.legal.flatMap((legal) => {
          const thing = legal.action.t === "takeThing" ? things[legal.action.at] : undefined;
          const x = thing === undefined ? {} : thingFeatures(game, obs, thing, p, rates, shares);
          // Work worth doing to no card, where the things can be left: its page has a way back to them, and a player who
          // weighs both the same would go round for good.
          return leave && thing?.gives === "deck" && Object.keys(x).length === 0 ? [] : [{ legal, x }];
        });
      }
      return obs.legal.flatMap((legal) => {
        const a = legal.action;
        if (a.t === "mech") return [{ legal, x: {} }];
        if (a.t !== "takeRelic") return [];
        const def = game.content.relics[a.relic];
        return [{ legal, x: def === undefined ? { unknown: 1 } : relicFeatures(def, obs.run.deck.length, rates, fightHeal(game.content, obs.run.act)[obs.run.difficulty], game) }];
      });
    }
    case "fence": {
      // The card on the same tray comes too (content `FenceDef.trays`): what it does for the deck is part of the buy.
      const beside = (item: { readonly with?: CardFaceView }, x: Features): Features =>
        item.with === undefined ? x : scaled(gainFeatures(game, obs.run.deck.length + 1, obs.run.day, item.with.card, item.with.upgraded, rates, shares), 1, x);
      return obs.legal.map((legal) => {
        const a = legal.action;
        if (a.t === "buyCard") {
          // Either shelf's card (core `cardsForSale`, LN538): no card is on both.
          const item = cardsForSale(screen).find((c) => c.slot.card.card === a.card && !c.slot.sold)?.slot;
          return { legal, x: item === undefined ? { unknown: 1 } : beside(item, buyCardFeatures(game, obs.run.deck.length, obs.run.day, a.card, item.card.upgraded, item.price, rates, shares)) };
        }
        if (a.t === "buyRelic") {
          const item = screen.relics.find((r) => r.relic === a.relic && !r.sold);
          const def = game.content.relics[a.relic];
          return { legal, x: item === undefined || def === undefined ? { unknown: 1 } : beside(item, buyRelicFeatures(game, obs.run.deck.length, obs.run.day, def, item.price, rates)) };
        }
        if (a.t === "tradeCard") {
          const give = obs.run.deck.find((c) => c.uid === a.give);
          return { legal, x: give === undefined ? { unknown: 1 } : tradeFeatures(game, give.card, a.card, give.upgraded, tradeWorth(game, give.card)?.gold ?? 0, rates, shares) };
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
