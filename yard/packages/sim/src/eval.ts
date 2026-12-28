// The turn-search bot's evaluation (bible part 3 section 4; auto-balance rec 2:
// "score HP, enemy damage, case progress against intents"). Every weight is in
// `EVAL_WEIGHTS`, in HP units: 1 is worth one point of the player's HP.
//
// A leaf is valued after the whole end of the turn and the enemy turn have run
// on the sample (core's endTurnThroughEnemyTurn), so Block against the incoming hits,
// Junk and Drunk added by intents, arrivals and Rewrites are already in the
// state as HP, cards and steps. What remains to value is the position the next
// turn starts from: health, the enemies, the case, statuses, Drunk, and the
// known window that the next hand is drawn from.

import type { DelayedEffect, Amount, CardFace, CardSymbol, CardUid, DefeatGoal, DefeatTarget, DownState, Effect, EncSim, Goal, PayWay, Statuses, StepDef, StepState, SummonOp, Sym, EnemyState } from "@yard/core";
import { actionDef, activeTriggers, answerOf, calledWaves, caseDef, caseHere, deadSpendable, deedOpen, defOf, drunkChances, drunkFree, effectiveSymbols, endsWith, enemyDef, enemyMaxHp, faceOf, hereOf, isLastAct, lying, mayGetUp, mechValue, missPaidExtra, missSweeps, observeMech, openBeatIndex, patternOf, playedEffect, progressSteps, slotComes, standingHealth, standingOr, staticTotal, upOf, wayPaid, waysHere } from "@yard/core";
import type { Clock } from "./clock.ts";
import { cameAnyway, timeCost } from "./clock.ts";
import { healthLeft } from "./health-left.ts";
import { lastingValue, wonWorth } from "./lasting.ts";
import { aboveTheLoss } from "./loss.ts";

export type EvalWeights = {
  readonly win: number;
  readonly loss: number;
  readonly hp: number;
  /** Per HP (and half per Block) left on enemies. */
  readonly enemyHp: number;
  /**
   * Per HP (and half per Block) left on an enemy an unfilled step's Defeat way names, on top of enemyHp: a
   * style, not a skill. 0 for every shipped player; a rush at the named enemy is `--eval defeatTarget=N`.
   */
  readonly defeatTarget: number;
  /**
   * What a fight won here is worth for each of a number a module shows (`mech.wick.won.lit`, its path in the observation),
   * on top of what the module itself says: a habit, not a skill. People keep Mothlight's lantern lit where the search puts
   * it out for the health (2026-12-23). Empty for every shipped player; `--wish wick.won.lit=N` sets one.
   */
  readonly wish: Readonly<Record<string, number>>;
  /**
   * What a win is worth less where such a number is 0. Near `win` and above it the player holds the last blow back for a
   * turn that leaves more, as people do for their light, while waiting costs it less health than what is over `win`: the
   * search sets a fight not yet won far below any win, so by `wish` alone it never waited (2026-12-23). `--unless wick.won.lit=N`.
   */
  readonly unless: Readonly<Record<string, number>>;
  /**
   * Per man who opens the next turn on the move he told of a turn before, with nothing given him for it (core
   * ActionDef.ahead). What the move does to the case comes after the leaf, so without this a card given him as he tells
   * of it (Harrow, 2026-12-24) read as a card thrown away.
   */
  readonly told: number;
  readonly enemyAlive: number;
  readonly enemyStatus: Statuses;
  readonly playerStatus: Statuses;
  readonly stepFilled: number;
  /** Times the share of the current symbol step's goal placed. */
  readonly stepProgress: number;
  /**
   * Rule 28 (ruling 10, game2-rules 2026-12-04): the share of stepProgress a symbol held for a later step is worth.
   * It pays only once its beat opens, and the cards that would supply it later are still to come, so it is worth less
   * than a symbol on the open beat. As it was set, at 0 T2 had no reason to spend what only a later step takes (the rag
   * chute), and at 0.35 and above it spent Old Grudge, Con Artist or Filing System on turn 1 of a long elite fight to
   * hold their symbols for the ledger. Refit by measurement inside that bracket (game2-players, 2026-12-04; expert, dev[0..200), paired): 0.3 against 0.1, act
   * damage +0.7 [-0.2, 1.7], the boss +0.9 [0.2, 1.7] HP a run; so 0.1.
   */
  readonly heldProgress: number;
  /**
   * Times the liability of the waves still to come (wavesToCome): each priced as the same enemies on the board, times
   * the chance it is in the room before the case closes. Fitted by measurement (game2-players notes).
   */
  readonly waves: number;
  /** An optional step's reward that is not a heal or gold, such as a flag a later case reads (optionalWorth). */
  readonly optionalFilled: number;
  /** HP a dollar an optional step pays is worth (optionalWorth). */
  readonly optionalGold: number;
  /** Times the share of a rival's meter filled. */
  readonly meter: number;
  /**
   * Drunk's cost at a leaf (drunkCost; rules 165-168, the owner's third design, 2026-12-04). The Drunk at the leaf is
   * read as the next turn starts and drops by 1 a turn, and each turn read above the free line costs what its
   * chances take from the deck's draw: `missScale` times the enemy HP the Attack cards it marks to miss would have
   * dealt, valued as enemyHp, while enemies stand; `deadCard` for each card whose symbols are dead, while a step
   * takes symbols. Each later turn counts `drunkLater` of the one before, since a one-turn search sees none of them.
   */
  readonly missScale: number;
  readonly deadCard: number;
  readonly drunkLater: number;
  /**
   * What the drinking relics give back (the owner, BRIEF 1.4: relics "boost the upside of being drunk and soften the
   * downside, so a player who finds them wants more booze"): Rosa's Tab gives `deadWild` back for each card with dead
   * symbols, spent as a wild; Iron Liver caps a miss at its extra energy, `drunkEnergy` each; a `cardMissed` trigger
   * gives its damage, as enemyHp, and `missDraw` for each card it draws.
   */
  readonly deadWild: number;
  readonly drunkEnergy: number;
  readonly missDraw: number;
  /** Per point of window value (windowValue). */
  readonly window: number;
  /** Per point of hand value for cards kept into the next turn (Pocket). */
  readonly kept: number;
  /** Per Junk card in the encounter's piles. */
  readonly junk: number;
  /** Per stored "next turn" effect (V11). */
  readonly delayed: number;
  /** Per energy carried into the next turn (V34e). */
  readonly carried: number;
  /**
   * The share of a turn's drawn cards that are played rather than spent, for the pace (paceOf): bible part 1
   * section 3.3 sizes enemy HP on "about 40% of cards are spent, not played".
   */
  readonly pacePlayed: number;
  /** Symbols a spent card places on average, for the pace: the bible's case sizes assume 2 to 2.5 symbols a turn from 2 spends. */
  readonly paceSymbols: number;
};

/**
 * Tuned 2026-12-03 by coordinate search on fights (bin/tune-eval.ts: 2,099
 * fights from 200 dev runs, score = HP when the fight ends, -100 for a loss):
 * enemyHp 0.4 -> 0.6 and window 0.35 -> 0.175 moved deaths 39 -> 15; no other
 * weight moved the score by two standard errors. Confirmed on whole runs of
 * the confirm pool: T2 +5.7 win points [1.8, 9.6] over 280 pairs, greedy +34.
 */
export const EVAL_WEIGHTS: EvalWeights = {
  win: 150,
  loss: -1000,
  hp: 1,
  enemyHp: 0.6,
  defeatTarget: 0,
  wish: {},
  unless: {},
  told: 0,
  enemyAlive: 4,
  // Exposed 2 -> 0.5 (bots-leaf, 2026-12-03), with stacks counted only for the enemy's life: sim:ab on T2, act damage
  // over dev[0..500) -1.33 [-1.98, -0.68] (1: -1.02, 0: -1.28), confirm[0..400) -1.22 [-1.93, -0.50], HP as the act's
  // last fight ends +0.54 [+0.17, +0.90]. Shaken 2 -> 1 moved nothing (+0.04 [-0.68, +0.77]), so it stays.
  enemyStatus: { grit: -1.5, exposed: 0.5, shaken: 2, bleeding: 1 },
  // bleeding: per HP of Bleeding still to take (playerBleed), 1 as HP is (Her Mark 5, Act 3; was 1.5 a stack).
  playerStatus: { grit: 2, exposed: -2.5, shaken: -2, bleeding: -1 },
  // 14 -> 40 (Her Mark 5, Act 3): at 14 a filled step was worth less than a turn of Grit gained on enemies that come
  // back (rule 182), so the expert farmed them and held the fill back: Ashworth's Mirrors passed at Grit 539 on turn 56,
  // the house stood at the rite's last step to the 100-turn cut. At 40 both are cracked; the
  // read measured Acts 1 and 2 unmoved (62 seeds, reached Act 3 +0.0 [-11.0, +11.0]).
  stepFilled: 40,
  stepProgress: 10,
  heldProgress: 0.1,
  // Measured (game2-players, 2026-12-04; expert, dev[0..200), paired): at 1 with a one-turn ramp act damage +0.9
  // [-0.7, 2.4] (ordinary fights +0.9 HP a run, rushing to crack before the wave); at 0.5 with the two-turn ramp -0.2
  // [-1.7, 1.3] (ordinary +0.6 [0.1, 1.1], elite -0.8 [-1.7, 0.2]). Neither makes the expert stronger in Act 1, where
  // its last waves come in one ordinary fight in five and cost it about 2 HP when they do; 0.5 keeps the waves in
  // sight for the elites' returning last waves and the coin's odds at no measured cost.
  waves: 0.5,
  optionalFilled: 6,
  // A guess (game2-players, 2026-12-04): ten dollars about an HP, a mild preference; the glovebox's 10 is the one case.
  optionalGold: 0.1,
  meter: -8,
  // Drinking's third design (2026-12-04): starting values, guessed from the rules and fitted below.
  missScale: 1,
  deadCard: 2,
  // tune-economy (2026-12-06, the mid check's B2): 0.7 let the expert drink itself to Drunk 9-10 in long elites, a
  // sobering it never saw (Absinthe for three cards it had no energy to play, seed 2007570). At 0.9, measured on dev
  // [0..300): fights with 3+ turns at Drunk 6+ 9 -> 4 on the expert's
  // every-elite route; act damage +0.1 [-0.1, 0.3].
  drunkLater: 0.9,
  deadWild: 2.5,
  drunkEnergy: 3,
  missDraw: 1.5,
  window: 0.175,
  kept: 0.3,
  junk: -1.5,
  delayed: 3,
  carried: 1.5,
  pacePlayed: 0.6,
  paceSymbols: 1.25,
};

// ---------------------------------------------------------------------------
// Card worth: a rough static value of a face, read from its data (content is
// public: the wiki prints every card). Used for the window, kept cards, scry
// placement, hand choices and the run policy's card scores.

function amountOf(a: Amount | number): number {
  if (typeof a === "number") return a;
  return a.base + a.per * 2;
}

export function effectWorth(effect: Effect): number {
  let v = 0;
  for (const op of effect) {
    switch (op.op) {
      case "damage": {
        const hits = typeof op.times === "number" ? op.times : amountOf(op.times);
        const per = amountOf(op.amount);
        v += op.target.sel === "player" ? -per * hits : per * hits * (op.target.sel === "allEnemies" ? 1.6 : op.target.sel === "cameIn" ? 1.3 : 1);
        break;
      }
      case "block":
        v += amountOf(op.amount) * 0.9;
        break;
      case "draw":
        v += Math.min(6, amountOf(op.n)) * (op.free === true ? 6 : 3);
        break;
      case "scry":
        v += amountOf(op.n) * 1;
        break;
      case "gainEnergy":
        v += amountOf(op.n) * 4;
        break;
      case "drink":
        v -= op.n * 1.5;
        break;
      case "applyStatus": {
        const n = amountOf(op.stacks);
        const self = op.target.sel === "player" || op.target.sel === "self";
        const per = op.status === "grit" ? 4 : op.status === "bleeding" ? 2 : 3;
        v += self ? (op.status === "grit" ? per * n : -per * n) : op.status === "grit" ? -per * n : per * n * (op.target.sel === "allEnemies" ? 1.6 : 1);
        break;
      }
      case "changeIntent":
        v += op.target.sel === "allEnemies" ? 10 : 6;
        break;
      case "fill":
        v += amountOf(op.n) * 4;
        break;
      case "spendLimit":
        v += op.delta * (op.lasts === "encounter" ? 8 : 4);
        break;
      case "changePlaces":
        // At a turn's three energy and two spends: a spend for an energy, or, raised, a spend for nothing.
        v += op.up === true ? 5 : 3;
        break;
      case "spendBeside":
        // A spend over the limit, of a card that happens to lie there: less than one freely chosen; on both sides, a card on each more often than not.
        v += op.sides === "both" ? 5 : 3;
        break;
      case "takeSymbols":
        // The damage counts two symbols in the fist (amountOf): they come off the case, and as often there is nobody worth them.
        v -= 14;
        break;
      case "putSymbolsBack":
        v += 5;
        break;
      case "gainGrit":
        v += amountOf(op.n) * 4;
        break;
      case "heal":
        v += amountOf(op.amount);
        break;
      case "if":
        v += Math.max(effectWorth(op.then), effectWorth(op.else)) * 0.8 + Math.min(effectWorth(op.then), effectWorth(op.else)) * 0.2;
        break;
      case "delay":
        v += effectWorth(op.effect) * 0.8;
        break;
      case "topdeck":
      case "exhaustFromHand":
        v += 1;
        break;
      case "meter":
        v += op.n * 3;
        break;
      case "giveBoth":
        v += 3;
        break;
      case "drawUntil":
        v += 5;
        break;
      case "hunch":
        v += 4;
        break;
      case "comeBack":
        v += 3;
        break;
      case "takeBack":
        // Two cards of your own choosing, Paired; free, their energy too.
        v += op.free === true ? 13 : 8;
        break;
      case "flee":
        v += 14;
        break;
      case "repeat":
        v += effectWorth(op.effect) * amountOf(op.times);
        break;
      case "thisTurn":
        v += op.rule === "both" ? 8 : op.rule === "wild" ? 5 : 3;
        break;
      case "sleepOn":
        v += op.all === true ? 6 : 4;
        break;
      case "goad":
        v += 2;
        break;
      case "pin":
        // Three or four wilds, for the man you then have to beat.
        v += 6;
        break;
      case "call":
        // A man in the room sooner than he was due.
        v -= 2;
        break;
      case "turnAround":
      case "twice":
        v += 8;
        break;
      case "setDrunk":
        v += 1;
        break;
      default:
        v += 1;
    }
  }
  return v;
}

/**
 * What a relic adds to a face's play, beside its drink triggers (form F6: a Drink card's play ends with a scry while
 * `drinkScries` is held): the worth of the steps the play runs after its own (core encounter.ts playedEffect).
 */
function addedWorth(es: EncSim, face: CardFace): number {
  const played = playedEffect(es, face);
  return played === face.effect ? 0 : effectWorth(played.slice(face.effect.length));
}

/** What a face is worth played, net of its energy. Habits get a flat value for their passives. */
export function faceWorth(face: CardFace, habit: boolean): number {
  // A face is content, never changed, and is read for every card of every hand a search values: kept by its object.
  let v = worthOf.get(face);
  if (v === undefined) worthOf.set(face, (v = effectWorth(face.effect) - face.cost * 2.5 + (face.spent === undefined ? 0 : effectWorth(face.spent) * 0.5)));
  return v + (habit ? 8 : 0);
}
const worthOf = new WeakMap<CardFace, number>();

// ---------------------------------------------------------------------------
// Windows and hands

/** The symbols the open beat's steps take now, and those the next beat's take (rule 183). */
export function neededSymbols(es: EncSim): { now: readonly Sym[]; next: readonly Sym[] } {
  const beats = es.enc.progress.beats;
  const i = openBeatIndex(beats);
  const accepts = (steps: readonly StepState[]): readonly Sym[] => {
    const out = new Set<Sym>();
    for (const s of steps) if (!s.filled) for (const g of s.def.goals) if (g.goal === "symbols") for (const x of g.accepts) out.add(x);
    return [...out];
  };
  return { now: i < 0 ? [] : accepts(beats[i]!.steps), next: i < 0 ? [] : accepts(beats[i + 1]?.steps ?? []) };
}

/** A card's value as part of a future hand: the better of playing it and spending it, Junk below zero. */
export function handCardValue(es: EncSim, uid: CardUid, need = neededSymbols(es)): number {
  const def = defOf(es.game, es.run, uid);
  if (def.type === "junk") return -4;
  const face = faceOf(es.game, es.run, uid);
  const play = face === null ? 0 : faceWorth(face, def.type === "habit") + addedWorth(es, face);
  let spend = 0;
  for (const s of effectiveSymbols(es, uid)) {
    if (s === "wild") spend += 4;
    else if (need.now.includes(s)) spend += 3.5;
    else if (need.next.includes(s)) spend += 1.5;
    else spend += 0.3;
  }
  return Math.max(play, spend) + 0.25 * Math.min(play, spend);
}

function sharesSymbol(a: readonly CardSymbol[], b: readonly CardSymbol[]): boolean {
  if (a.length === 0 || b.length === 0) return false;
  if (a.includes("wild") || b.includes("wild")) return true;
  return a.some((s) => b.includes(s));
}

function hasPairedText(effect: Effect): boolean {
  return effect.some((op) => (op.op === "if" && op.cond.cond === "paired") || (op.op === "if" && (hasPairedText(op.then) || hasPairedText(op.else))));
}

/**
 * The window's value to the coming draws (gap-search-bot-cost rec 3): the next
 * hand's cards at full weight (play or spend value against the case's current
 * and next step), later cards at a third, and adjacent cards that will pair
 * in the hand (rule 91) a bonus, larger for a card with Paired: text.
 */
export const windowValue = (es: EncSim, window: readonly CardUid[], keptLeft: CardUid | null = null): number => windowReader(es)(window, keptLeft);

/** windowValue for many windows of one state: each card is read once, however many orders it is tried in (Sparrow Quinn shows eight). */
export function windowReader(es: EncSim): (window: readonly CardUid[], keptLeft?: CardUid | null) => number {
  const need = neededSymbols(es);
  const draw = Math.max(0, es.game.content.tuning.draw + staticTotal(es, "drawPerTurn"));
  const read = new Map<CardUid, { readonly value: number; readonly symbols: readonly CardSymbol[]; readonly pairs: number }>();
  const of = (uid: CardUid) => {
    let c = read.get(uid);
    if (c === undefined) {
      const face = faceOf(es.game, es.run, uid);
      read.set(uid, (c = { value: handCardValue(es, uid, need), symbols: effectiveSymbols(es, uid), pairs: face !== null && hasPairedText(face.effect) ? 4 : 0.75 }));
    }
    return c;
  };
  return (window, keptLeft = null) => {
    let v = 0;
    let left: readonly CardSymbol[] = keptLeft === null ? [] : effectiveSymbols(es, keptLeft);
    window.forEach((uid, i) => {
      const c = of(uid);
      v += (i < draw ? 1 : 0.33) * c.value;
      if (i >= draw) return;
      if (sharesSymbol(left, c.symbols)) v += c.pairs;
      left = c.symbols;
    });
    return v;
  };
}

// ---------------------------------------------------------------------------
// The pace: what the rest of the fight looks like from a one-turn leaf (2026-12-03, bots-leaf). Read from the
// deck's faces and the rules' numbers, which are public, so a new card, enemy or case is read the same way.

/** Damage a face deals to enemies, `if` branches weighed as effectWorth weighs them. */
function damageOf(effect: Effect, enemies: number): number {
  let v = 0;
  for (const op of effect) {
    if (op.op === "damage" && op.target.sel !== "player") {
      const hits = typeof op.times === "number" ? op.times : amountOf(op.times);
      v += amountOf(op.amount) * hits * (op.target.sel === "allEnemies" ? Math.max(1, enemies) : 1);
    } else if (op.op === "if") {
      const a = damageOf(op.then, enemies);
      const b = damageOf(op.else, enemies);
      v += Math.max(a, b) * 0.8 + Math.min(a, b) * 0.2;
    } else if (op.op === "delay") v += damageOf(op.effect, enemies) * 0.8;
  }
  return v;
}

export type Pace = {
  /** Damage the deck deals to enemies a turn: a drawn card's mean, times the draw, times the share played. */
  readonly damage: number;
  /** Symbols a turn: the spend limit times the symbols a spent card places. */
  readonly symbols: number;
};

/**
 * The deck's damage over its cards that are not Junk, and how many those are, against `enemies` enemies. A search
 * values thousands of leaves of one deck, so the last deck read is kept: the same game, enemy count and card
 * instances in the same order (cards are immutable and shared by every copy of a state; an upgrade is a new one) give
 * the same sum by the same arithmetic.
 */
function deckDamage(es: EncSim): { readonly damage: number; readonly cards: number } {
  const { content } = es.game;
  const instances = Object.values(es.run.deck);
  const enemies = es.enc.enemies.length;
  const last = lastDeck;
  if (last !== null && last.content === content && last.enemies === enemies && last.instances.length === instances.length && instances.every((c, i) => c === last.instances[i])) return last;
  let damage = 0;
  let cards = 0;
  for (const c of instances) {
    const def = content.cards[c.card];
    if (def === undefined || def.type === "junk") continue;
    cards++;
    damage += damageOf((c.tier > 0 ? def.upgraded : def.base).effect, enemies);
  }
  lastDeck = { content, enemies, instances, damage, cards };
  return lastDeck;
}

let lastDeck: { readonly content: object; readonly enemies: number; readonly instances: readonly object[]; readonly damage: number; readonly cards: number } | null = null;

export function paceOf(es: EncSim, w: EvalWeights = EVAL_WEIGHTS): Pace {
  const { content } = es.game;
  const draw = Math.max(1, content.tuning.draw + staticTotal(es, "drawPerTurn"));
  const { damage, cards } = deckDamage(es);
  const limit = content.tuning.spendLimit + staticTotal(es, "spendLimitAlways") + es.enc.encounterSpendDelta;
  return {
    damage: Math.max(1, (damage / Math.max(1, cards)) * draw * w.pacePlayed),
    symbols: Math.max(1, limit * w.paceSymbols),
  };
}

/** Turns of the pace's damage an enemy needs before it falls: the enemy turns its statuses can still count for. */
function enemyLife(e: { readonly hp: number; readonly block: number }, pace: Pace): number {
  return Math.max(1, Math.ceil((e.hp + e.block) / pace.damage));
}

/** Whether an enemy on the board is one a Defeat goal names (rule 35). */
function defeats(target: DefeatTarget, e: { readonly enemy: string; readonly cast: string | null }): boolean {
  if (typeof target === "string") return e.enemy === target;
  return e.cast === target.cast;
}

/** Turns the case has left at the pace, from the start of the turn a state stands in (caseTurnsLeft). */
export type TurnsLeft = {
  /** Every unfilled step's way that fills soonest, summed. */
  readonly turns: number;
  /** The part of `turns` spent on steps whose soonest way is symbols: the turns symbols still count for. */
  readonly symbolTurns: number;
};

/** Turns at the pace until one way of a step fills it; Infinity for one that never can. */
function wayTurns(es: EncSim, s: StepState, g: Goal, pace: Pace): number {
  if (g.goal === "symbols") return Math.max(0, g.count - s.placed) / pace.symbols;
  if (g.goal === "deed") {
    if (!deedOpen(es, g.deed)) return Infinity;
    const d = g.deed;
    if (!("enemy" in d)) return g.count - (s.deeds?.times ?? 0);
    const hp = es.enc.enemies.find((e) => e.enemy === d.enemy)?.hp ?? 0;
    return d.did === "blow" ? Math.max(1, d.atLeast / pace.damage) : d.did === "leaves" ? Math.max(0, hp - d.atMost) / pace.damage : Math.max(hp / pace.damage, d.turn - es.enc.turn);
  }
  if (es.enc.defeated.some((d) => defeats(g.enemy, d))) return 0;
  // Rule 35: a Defeat way fills only once its enemy is defeated. One not on the board yet (waiting behind his desk,
  // in a later wave) is still to beat at its full HP; read as no HP at all, Big Sal's "Talk terms, or put Sal down"
  // and the Peacoat's step counted as done before either came (core2-check, the players' item 5; game2-rules).
  const named = es.enc.enemies.filter((e) => defeats(g.enemy, e));
  return (named.length > 0 ? named.reduce((n, e) => n + healthLeft(es.enc.progress, e) + e.block, 0) : comingHp(es, g.enemy)) / pace.damage;
}

/**
 * Turns the case has left at the pace: each unfilled step's way that fills soonest (symbols at the pace's
 * symbols, a Defeat at its targets' HP and Block over the pace's damage, a Survive at its turns left), summed.
 * Arrivals no step has brought yet are left out.
 */
export function caseTurnsLeft(es: EncSim, pace: Pace = paceOf(es)): TurnsLeft {
  let turns = 0;
  let symbolTurns = 0;
  // One named by a Defeat step who lies beaten (core engine/down.ts) is done with, unless he is up again before the rest is.
  const lain: DownState[] = [];
  const { enc } = es;
  for (const [i, b] of enc.progress.beats.entries()) {
    // Any one of its steps is enough: the soonest.
    if (b.any === true) {
      const soonest = Math.min(...b.steps.map((s) => (s.filled ? 0 : Math.min(...s.def.goals.map((g) => wayTurns(es, s, g, pace))))));
      if (Number.isFinite(soonest)) turns += soonest;
      continue;
    }
    // A man whose fall ends the case is all of its last beat; one who gets up is beaten once and a half, or once with the rest done.
    const his = b.steps.find((s) => s.key === endsWith(es.game.content, enc.caseId, enc.progress.beats, i));
    if (his !== undefined) {
      if (!his.filled) {
        const till = hisTurns(es, b.steps, his, pace);
        turns += till.turns;
        symbolTurns += till.symbolTurns;
      }
      continue;
    }
    for (const s of b.steps) {
      if (s.filled) continue;
      const down = s.def.goals.length === 1 && s.def.goals[0].goal === "defeat" ? lying(es).find((d) => defeats((s.def.goals[0] as { readonly enemy: DefeatTarget }).enemy, d.enemy)) : undefined;
      if (down !== undefined) {
        lain.push(down);
        continue;
      }
      let best = Infinity;
      let bySymbols = false;
      for (const g of s.def.goals) {
        const t = wayTurns(es, s, g, pace);
        if (t < best) {
          best = t;
          bySymbols = g.goal === "symbols";
        }
      }
      if (!Number.isFinite(best)) continue;
      turns += best;
      if (bySymbols) symbolTurns += best;
    }
  }
  const rest = turns;
  for (const d of lain) turns += (metChance(upOf(es, d), es.enc.turn, rest) * standingHealth(es, d.enemy)) / pace.damage;
  return { turns, symbolTurns };
}

/**
 * Turns until the man whose fall ends the case is down for good (core engine/down.ts): his health, and the half he gets up
 * with or the steps that keep him down. Where any symbol goes on him once the others are full (`symbolWorth`), the way
 * there is those steps first and then both at once, if that is sooner than hitting him alone.
 */
function hisTurns(es: EncSim, steps: readonly StepState[], his: StepState, pace: Pace): TurnsLeft {
  const goal = his.def.goals[0] as DefeatGoal;
  const others = (): number => steps.reduce((n, s) => n + (s === his || s.filled ? 0 : Math.min(...s.def.goals.map((g) => wayTurns(es, s, g, pace)))), 0);
  if (goal.symbolWorth !== undefined) {
    const alone = wayTurns(es, his, goal, pace);
    const rest = others();
    if (Number.isFinite(alone) && Number.isFinite(rest) && rest < alone) {
      const turns = rest + ((alone - rest) * pace.damage) / (pace.damage + goal.symbolWorth * pace.symbols);
      return { turns, symbolTurns: turns };
    }
  }
  return { turns: hitDown(es, his, goal, others, pace), symbolTurns: 0 };
}

/** The same by blows alone. */
function hitDown(es: EncSim, his: StepState, goal: DefeatGoal, others: () => number, pace: Pace): number {
  const down = lying(es).find((d) => defeats(goal.enemy, d.enemy));
  const he = es.enc.enemies.find((e) => defeats(goal.enemy, e));
  const first = down === undefined ? wayTurns(es, his, goal, pace) : 0;
  if (typeof goal.enemy !== "string" || !mayGetUp(es, goal.enemy) || (he?.falls ?? 0) > 0) return Number.isFinite(first) ? first : 0;
  const rest = others();
  const again = standingHealth(es, down?.enemy ?? he ?? { enemy: goal.enemy, maxHp: enemyDef(es.game.content, goal.enemy).hp }) / pace.damage;
  return (Number.isFinite(first) ? first : 0) + Math.min(rest, again);
}

/** The full HP of the enemy a Defeat way names that is not on the board yet: by type, or by the fixed cast of a slot in its case's waves; Infinity if none can come. */
function comingHp(es: EncSim, target: DefeatTarget): number {
  const { content } = es.game;
  if (typeof target === "string") return enemyDef(content, target).hp;
  const kase = caseHere(es);
  for (const slot of [...kase.enemies, ...kase.waves.flatMap((w) => w.enemies)]) {
    if (slot.cast !== null && slot.cast.cast === "fixed" && slot.cast.name === target.cast) return enemyDef(content, slot.enemy).hp;
  }
  return Infinity;
}

/** Rule 55: how many of a summon would arrive on the board as it stands. */
function arrivals(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  return Math.max(0, Math.min(op.count, op.upTo - hereOf(es, op.enemy)));
}

/**
 * The liability of the enemies a step's on-fill effect brings: its summons, the wave its call brings, and once each the summons of an action
 * it swaps in (rule 139) for an actor on the board, as a Scene that starts calling bulls. Each is priced as the
 * leaf prices the same enemy on the board (enemyHp, enemyAlive, and defeatTarget when an unfilled Defeat way names
 * it), so a fill moves nothing but where the enemy stands: priced lower here, a fill read as a loss of the
 * difference and a player whose defeatTarget was 0.6 left the step unfilled until Stalling killed it
 * (bots-check, 2026-12-04).
 */
function fillArrivals(es: EncSim, onFill: Effect, w: EvalWeights, named: readonly DefeatTarget[]): number {
  const { content } = es.game;
  const liability = (effect: Effect): number => {
    let v = 0;
    for (const op of effect) {
      if (op.op !== "summon") continue;
      const target = named.some((t) => defeats(t, { enemy: op.enemy, cast: op.cast?.cast === "fixed" ? op.cast.name : null }));
      v += arrivals(es, op) * ((w.enemyHp + (target ? w.defeatTarget : 0)) * enemyDef(content, op.enemy).hp + w.enemyAlive);
    }
    return v;
  };
  let v = liability(onFill);
  for (const op of onFill) {
    if (op.op === "call") {
      // Rules 138 and 176: the call brings the first wave still to come, so its enemies are on the track as a summon's
      // are. Left out, a fill that called the Ragman down to Sorkin's Vault read as 140 HP lost, and the expert kept
      // one shaken rat alive for a hundred turns rather than read the last ticket (game2-b3, 2026-12-04).
      for (const slot of calledWaves(es, op).flatMap((i) => caseHere(es).waves[i]!.enemies)) {
        if (!slotComes(es.run, slot)) continue;
        const target = named.some((t) => defeats(t, { enemy: slot.enemy, cast: slot.cast?.cast === "fixed" ? slot.cast.name : null }));
        v += (w.enemyHp + (target ? w.defeatTarget : 0)) * enemyDef(content, slot.enemy).hp + w.enemyAlive;
      }
      continue;
    }
    if (op.op !== "swapAction") continue;
    const actor = op.actor;
    const pattern =
      actor.actor === "scene" ? caseDef(content, es.enc.caseId).scene.pattern : es.enc.enemies.some((e) => e.enemy === actor.enemy) ? enemyDef(content, actor.enemy).pattern : null;
    const to = pattern?.actions.find((a) => a.id === op.to);
    if (to !== undefined) v += liability(to.effect);
  }
  return v;
}

/** A wave's turn as the root saw it (WaveState.due): one turn, the two a coin not yet tossed chooses between, or none. */
export type WaveDue = number | readonly [number, number] | null;

/**
 * What a search knows at its root and values the same at every leaf (bots-leaf, 2026-12-03): for each Habit in
 * hand there, what it is worth in play (its value per turn times the turns the case has left after this one); and
 * each wave's turn as the root saw it (game2-players, 2026-12-04), so a coin tossed inside a leaf's enemy turn (rule
 * 178), a roll the player cannot see at the root, is read at its public odds and not at the sample's result. In a fight
 * past its ordinary length, `clock` (clock.ts).
 */
export type LeafContext = { readonly habits: ReadonlyMap<CardUid, number>; readonly dues: readonly WaveDue[] | null; readonly clock?: Clock };

export const NO_CONTEXT: LeafContext = { habits: new Map(), dues: null };

/**
 * The chance a wave still to come is in the room before the case closes: it comes in at the end of the enemy turn
 * before its turn, so it is met if the case still needs more than the player turns left before then. The case's
 * turns left are the pace's estimate (caseTurnsLeft), a turn either way, so the chance ramps over two turns around the boundary.
 */
function metChance(due: number, turn: number, turnsLeft: number): number {
  const before = due - 1 - turn;
  return Math.min(1, Math.max(0, (turnsLeft - before) / 2 + 0.5));
}

/**
 * The liability of the waves still to come that come on their turn (rules 176 to 179; encounter v2 section 8 items 1
 * to 3; game2-players, 2026-12-04): each priced as the same enemies on the board (fillArrivals), times the chance it
 * is in the room before the case closes at the pace. A coin not yet tossed at the root is even odds on its two turns.
 * Waves with no turn come by a step's call (priced with that step, fillArrivals) or by a cleared room, which the
 * search plays within the turn. Left out, a kill that clears the room read as bringing a wave that would otherwise
 * never come, so the expert left a last enemy it could kill standing at 44% of ordinary turn ends while the wave's own
 * turn was coming anyway, and a fight toward passing showed no progress.
 */
export function wavesToCome(es: EncSim, w: EvalWeights, ctx: LeafContext, pace: Pace, named: readonly DefeatTarget[]): number {
  const enc = es.enc;
  if (enc.waves.length === 0 || (w.waves === 0 && es.game.content.tuning.roomWaves !== true)) return 0;
  const { content } = es.game;
  const kase = caseHere(es);
  const left = caseTurnsLeft(es, pace).turns;
  // A wave an unfilled step's call brings (rule 138: the first still to come) is met whenever the case is cracked, and
  // fillArrivals prices it with that step; here it would count twice.
  let called = progressSteps(enc.progress).filter((s) => !s.filled).reduce((n, s) => n + s.def.onFill.reduce((m, op) => m + (op.op === "call" ? (op.waves ?? 1) : 0), 0), 0);
  let v = 0;
  // A wave a cleared room brings, where the game says so (content tuning `roomWaves`; ask delve T3-wave-leaf): priced
  // as foes already in the room, whole, so clearing the room moves nothing but where they stand.
  let room = 0;
  const roomWaves = es.game.content.tuning.roomWaves === true;
  const costOf = (i: number): number => {
    let cost = 0;
    for (const slot of kase.waves[i]?.enemies ?? []) {
      if (!slotComes(es.run, slot)) continue;
      const target = named.some((t) => defeats(t, { enemy: slot.enemy, cast: slot.cast?.cast === "fixed" ? slot.cast.name : null }));
      cost += (w.enemyHp + (target ? w.defeatTarget : 0)) * enemyMaxHp(es.game, es.run, enemyDef(content, slot.enemy)) + w.enemyAlive;
    }
    return cost;
  };
  enc.waves.forEach((st, i) => {
    if (st.came > 0) return;
    if (called > 0) {
      called--;
      return;
    }
    const due = ctx.dues?.[i] ?? st.due;
    if (due === null || due === undefined) {
      if (roomWaves) room += costOf(i);
      return;
    }
    const p = typeof due === "number" ? metChance(due, enc.turn, left) : (metChance(due[0], enc.turn, left) + metChance(due[1], enc.turn, left)) / 2;
    if (p <= 0) return;
    v += p * costOf(i);
  });
  return w.waves * v + room;
}

/**
 * The liability of those lying beaten who get up again (core engine/down.ts): each as he will stand, times the chance the
 * case still runs when he does, as a wave that comes on its turn is priced.
 */
function lyingToStand(es: EncSim, w: EvalWeights, pace: Pace, named: readonly DefeatTarget[]): number {
  const down = lying(es);
  if (down.length === 0) return 0;
  const left = caseTurnsLeft(es, pace).turns;
  let v = 0;
  for (const d of down) {
    const target = named.some((t) => defeats(t, d.enemy));
    v += metChance(upOf(es, d), es.enc.turn, left) * ((w.enemyHp + (target ? w.defeatTarget : 0)) * standingHealth(es, d.enemy) + w.enemyAlive);
  }
  return v;
}

// ---------------------------------------------------------------------------
// The leaf

/**
 * A status's stacks, 0 where the game's status table has no such status (beast's ask T4-leaf-statuses: a table without
 * the classic four read undefined here, every leaf was NaN, and the searching players lost every fight in a turn).
 */
const stacks = (n: number | undefined): number => n ?? 0;

/**
 * What the player's Bleeding will still take (rules 76 and 77: n HP as a turn starts, then a stack less): n, n - 1, ...,
 * over the turns the case has left, at least the next. Her Mark 5, Act 3: priced 1.5 a stack, 7 Bleeding (28 HP to come)
 * read as 10.5, and the expert stood four turns at the Ashworth House's last rite step with the lens in hand while the
 * glass's cuts stacked, and bled out.
 */
function playerBleed(n: number, turnsLeft: number): number {
  const m = Math.min(n, Math.max(1, Math.ceil(turnsLeft)));
  return n <= 0 ? 0 : (m * (2 * n - m + 1)) / 2;
}

function statusValue(s: Statuses, w: Statuses): number {
  return stacks(s.grit) * w.grit + stacks(s.exposed) * w.exposed + stacks(s.shaken) * w.shaken + stacks(s.bleeding) * w.bleeding;
}

/**
 * An enemy's statuses, each stack of Exposed, Shaken and Bleeding counted only for the enemy turns it can still
 * act in (bots-leaf, 2026-12-03). Rules 74-77: Exposed and Shaken change a hit by a factor whatever their stacks,
 * and lose a stack a turn, so stacks past an enemy's life do nothing. T2 kept a 6 HP Ragman alive for ten turns
 * to keep 27 Shaken and 7 Exposed on him, worth 60 HP-equivalents at a flat rate a stack.
 */
function enemyStatusValue(e: { readonly hp: number; readonly block: number; readonly statuses: Statuses }, w: Statuses, pace: Pace): number {
  const life = enemyLife(e, pace);
  const s = e.statuses;
  return stacks(s.grit) * w.grit + Math.min(stacks(s.exposed), life) * w.exposed + Math.min(stacks(s.shaken), life) * w.shaken + Math.min(stacks(s.bleeding), life) * w.bleeding;
}

function stepGoalCount(def: StepDef): { symbols: number | null } {
  let symbols: number | null = null;
  // What lies on a man himself is counted as health he has lost.
  for (const g of def.goals) if (g.goal === "symbols" && g.worth === undefined) symbols = g.count;
  return { symbols };
}

/** Whether a trigger in force gives dead symbols back when a Drink card is played (Hair of the Dog, V36). */
function restoresOnDrink(es: EncSim): boolean {
  return activeTriggers(es).some(({ trigger, source }) => source.src !== "enemy" && trigger.on === "drinkPlayed" && trigger.effect.some((op) => op.op === "restoreSymbols"));
}

/** What one Attack card that misses gives back through `cardMissed` triggers (Bootlegger's Truck): its damage as enemyHp, and its draws. */
function missGain(es: EncSim, w: EvalWeights): number {
  let gain = 0;
  for (const { trigger, source } of activeTriggers(es)) {
    if (trigger.on !== "cardMissed" || source.src === "enemy") continue;
    for (const op of trigger.effect) {
      if (op.op === "damage" && op.target.sel !== "player") {
        const each = amountOf(op.amount) * (typeof op.times === "number" ? op.times : amountOf(op.times)) * w.enemyHp;
        gain += op.target.sel === "allEnemies" ? each * es.enc.enemies.length : each;
      } else if (op.op === "draw") gain += amountOf(op.n) * w.missDraw;
    }
  }
  return gain;
}

/**
 * Drunk's cost at a leaf (rules 165-168; EvalWeights.missScale): the Drunk here is read as the next turn starts, then
 * drops by 1 a turn (Breath Mints' faster drop is left out), and each turn read above the free line costs its
 * chances of the deck's draw, read from the deck's faces, which are public: the Attack cards a turn plays (the
 * draw's share of Attack cards, times pacePlayed) times the miss chance times what a miss costs; and the draw times
 * the dead chance, less what Hair of the Dog gives back (a drink a turn at the deck's share of drinks), times what a
 * card with dead symbols costs. Positive; the leaf subtracts it.
 */
function drunkCost(es: EncSim, w: EvalWeights): number {
  const enc = es.enc;
  const { content } = es.game;
  const free = drunkFree(content.tuning);
  if (enc.player.drunk <= free) return 0;
  const draw = Math.max(0, content.tuning.draw + staticTotal(es, "drawPerTurn"));
  let cards = 0;
  let attacks = 0;
  let attackDamage = 0;
  let drinks = 0;
  for (const c of Object.values(es.run.deck)) {
    const def = content.cards[c.card];
    if (def === undefined || def.type === "junk") continue;
    const face = c.tier > 0 ? def.upgraded : def.base;
    cards++;
    if (def.type === "attack") {
      attacks++;
      attackDamage += damageOf(face.effect, enc.enemies.length);
    }
    if (face.effect.some((op) => op.op === "drink")) drinks++;
  }
  if (cards === 0) return 0;
  const attacksPlayed = ((draw * attacks) / cards) * w.pacePlayed;
  const perAttack = attacks === 0 ? 0 : (attackDamage / attacks) * w.enemyHp * w.missScale;
  const paid = missPaidExtra(es);
  // With Drunk and Disorderly in play a miss is a gain: everybody in the room takes what one would have.
  const perMiss = paid === null ? perAttack * (1 - missSweeps(es) * enc.enemies.length) - missGain(es, w) : Math.min(perAttack, paid * w.drunkEnergy);
  const perDead = deadSpendable(es) ? w.deadCard - w.deadWild : w.deadCard;
  const restored = restoresOnDrink(es) ? (draw * drinks) / cards : 0;
  const fighting = enc.enemies.length > 0;
  const symbolsWanted = progressSteps(enc.progress).some((s) => !s.filled && s.def.goals.some((g) => g.goal === "symbols"));
  let cost = 0;
  let k = 1;
  for (let d = enc.player.drunk; d > free; d--, k *= w.drunkLater) {
    const c = drunkChances(d, content.tuning);
    const missCost = fighting ? (c.miss / 10000) * attacksPlayed * perMiss : 0;
    const deadCost = symbolsWanted ? Math.max(0, (c.dead / 10000) * draw - restored) * perDead : 0;
    cost += k * (missCost + deadCost);
  }
  return cost;
}

/**
 * What an optional step's reward is worth (rule 43), from what it does: a heal nothing more, since it has happened by
 * the leaf and the HP it restored is in the leaf's HP; gold at `optionalGold` an HP a dollar; anything else (a flag a
 * later case reads) at `optionalFilled`. At a flat value for every reward the expert shared the coffee at full HP
 * (game2-b3) and filled an optional step before the case's own (core2-check, the players' item 7).
 */
function optionalWorth(reward: Effect, w: EvalWeights): number {
  let v = 0;
  for (const op of reward) {
    if (op.op === "heal") continue;
    v += op.op === "reward" && op.grant.grant === "gold" ? op.grant.amount * w.optionalGold : w.optionalFilled;
  }
  return v;
}

/**
 * The case's progress terms of a leaf: steps filled, the symbols on the open beat's steps (rule 183) and those held
 * for later steps (rule 28), the optional step, the rival's meter. A Habit's worth in play reads these apart from the
 * rest (turn-search.ts habitWorth).
 */
export function caseValue(es: EncSim, w: EvalWeights = EVAL_WEIGHTS): number {
  const enc = es.enc;
  let v = 0;
  const open = openBeatIndex(enc.progress.beats);
  // Rule 28 (ruling 10, game2-rules 2026-12-04): a held symbol is progress on the later step it waits for, valued as if
  // placed there, the steps taken in the case's order and wilds last.
  const held = [...enc.progress.held.symbols];
  let wilds = enc.progress.held.wilds;
  enc.progress.beats.forEach((b, i) => {
    // Of steps any one of which is enough, only how near the nearest of them is counts.
    let near = 0;
    for (const s of b.steps) {
      if (s.over === true) continue;
      if (!s.filled && s.def.goals.some((g) => g.goal === "deed")) {
        const ways = s.def.goals.map((g) => (g.goal === "symbols" ? s.placed / g.count : g.goal === "deed" && deedOpen(es, g.deed) ? (s.deeds?.times ?? 0) / g.count : -1));
        // A deed that can be done no more is a way gone.
        if (ways.includes(-1)) v -= w.stepFilled / 2;
        if (i === open) (b.any === true ? (near = Math.max(near, ...ways)) : (v += w.stepProgress * Math.max(0, ...ways)));
        continue;
      }
      if (!s.filled && b.any === true) {
        const g = stepGoalCount(s.def);
        if (i === open && g.symbols !== null && g.symbols > 0) near = Math.max(near, s.placed / g.symbols);
        continue;
      }
      if (s.filled) {
        // Somebody lost is a step out of the way and no more: he is worth half of one sent home.
        v += s.lost === true ? w.stepFilled / 2 : w.stepFilled;
        continue;
      }
      const g = stepGoalCount(s.def);
      if (g.symbols === null || g.symbols <= 0) continue;
      if (i === open) v += (w.stepProgress * Math.min(s.placed, g.symbols)) / g.symbols;
      else if (i > open && (held.length > 0 || wilds > 0)) {
        const accepts = s.def.goals.flatMap((x) => (x.goal === "symbols" ? x.accepts : []));
        let room = g.symbols - s.placed;
        for (let k = held.length - 1; k >= 0 && room > 0; k--) {
          if (!accepts.includes(held[k]!)) continue;
          held.splice(k, 1);
          room--;
        }
        const fromWilds = Math.min(room, wilds);
        wilds -= fromWilds;
        room -= fromWilds;
        v += (w.heldProgress * w.stepProgress * (g.symbols - s.placed - room)) / g.symbols;
      }
    }
    v += w.stepProgress * near;
  });
  const o = enc.progress.optional;
  if (o !== null && o.filled) v += optionalWorth(o.def.reward, w);
  const m = enc.progress.meter;
  if (m !== null && m.size > 0 && !m.done) v += (w.meter * m.filled) / m.size;
  return v;
}

/**
 * The value of a sample at a leaf: after the enemy turn, or an encounter that has ended. `ctx` holds what the
 * search's root knows (LeafContext): a Habit it saw in hand is worth its value while it is in play here. What the fight
 * has done to the run's deck for good counts at every leaf the run lives through (lasting.ts), and past a fight's
 * ordinary length so does the time (clock.ts). However low that comes, it stays over a death's (loss.ts).
 */
export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT): number {
  const v = fightValue(es, w, ctx);
  return es.enc.outcome === "loss" || es.run.hp <= 0 ? v : aboveTheLoss(v + lastingValue(es) - timeCost(ctx.clock, es), w.loss);
}

/** He is about to make the move he told of a turn before, and it can still be stopped (EvalWeights.told). */
const doesAsTold = (es: EncSim, e: EnemyState): boolean =>
  answerOf(es, e) !== null && actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent!.action, es.run.difficulty).ahead === true;

/** What the player's own wishes make of a win (EvalWeights.wish, `unless`): 0 where the module shows no such number. */
function wished(es: EncSim, { wish, unless }: EvalWeights): number {
  let sum = 0;
  for (const path in wish) sum += wish[path]! * (shownAt(es, path) ?? 0);
  for (const path in unless) if (shownAt(es, path) === 0) sum -= unless[path]!;
  return sum;
}

/** The number a module shows at this path of the observation's `mech`, if it shows one. */
function shownAt(es: EncSim, path: string): number | undefined {
  const shown = path.split(".").reduce<unknown>((at, k) => (at as Readonly<Record<string, unknown>> | null | undefined)?.[k], observeMech(es));
  return typeof shown === "number" ? shown : undefined;
}

/** How much of what a blow took of you and you do not feel yet counts as lost: it never comes where the case closes first. */
const LATE = 0.85;

/** What the fight itself is worth at a leaf. */
function fightValue(es: EncSim, w: EvalWeights, ctx: LeafContext): number {
  const enc = es.enc;
  const hp = es.run.hp;
  if (enc.outcome === "loss" || hp <= 0) return w.loss + hp;
  // X4b: what the game's modules say their state is worth (core mechanic.ts `value`), at a won leaf too: the ore dug
  // in the winning Work is carried out. 0 for the first game, whose modules state none.
  // A favor kept is one for a later fight, and the run's last fight has none after it.
  const owed = enc.rack === undefined || (caseDef(es.game.content, enc.caseId).tier === "boss" && isLastAct(es.game, es.run)) ? 0 : OWED * enc.rack.length;
  // Gold paid in the fight is gold the run does not have, at what an optional step's is worth.
  const paid = (enc.goldPaid ?? 0) * w.optionalGold + (enc.noRelic === true ? RELIC : 0) + (feeLost(es) ? FEE : 0);
  const mech = mechValue(es) + owed;
  // A blow felt late is lost, unless the case closes first.
  const late = LATE * ((enc.late?.due ?? 0) + (enc.late?.waits ?? 0));
  if (enc.outcome === "victory") return w.win + w.hp * hp + mech + wished(es, w) - paid - (enc.unpaid === true || paysNothing(es) ? UNPAID : 0) - (hounded(es) ? HOUNDED : 0);
  let v = w.hp * (hp - late) + caseValue(es, w) + mech - paid;
  const pace = paceOf(es, w);
  if (enc.sleptOn !== undefined) v += w.stepProgress * sleptWorth(enc.progress, SLEPT[enc.sleptOn]);
  const named = w.defeatTarget === 0 ? [] : progressSteps(enc.progress).flatMap((s) => (s.filled ? [] : s.def.goals.flatMap((g) => (g.goal === "defeat" ? [g.enemy] : []))));
  for (const e of enc.enemies) {
    const target = named.some((t) => defeats(t, e));
    // Two who are one man (EnemyDef.shares) are not there to be beaten: health off them is no way on.
    const hp = enemyDef(es.game.content, e.enemy).shares === true ? e.maxHp : healthLeft(enc.progress, e);
    v -= (w.enemyHp + (target ? w.defeatTarget : 0)) * (hp + e.block * 0.5) + w.enemyAlive;
    v += enemyStatusValue(e, w.enemyStatus, pace);
    if (w.told !== 0 && doesAsTold(es, e)) v -= w.told;
  }
  // The enemies an unfilled step's fill brings (rule 138) are on the case's track, so they count as if on the
  // board (bots-leaf, 2026-12-03): with them left out, filling such a step read as a loss of their HP, and T2
  // kept the board empty under it until Stalling killed it at full HP.
  for (const s of progressSteps(enc.progress)) if (!s.filled) v -= fillArrivals(es, s.def.onFill, w, named);
  // Rule 183: what a beat not yet open brings as it opens is on the track the same way (Her Mark 5, Act 3): left out, the
  // fill that opens the Ashworth House's glass read as Ashworth's 286 HP lost, and the expert held the rite's last step
  // back for 40 to 73 turns until rule 182's returns passed the case with Ashworth never met.
  const open = openBeatIndex(enc.progress.beats);
  if (open !== -1) caseDef(es.game.content, enc.caseId).beats.forEach((b, i) => {
    if (i > open && b.onOpen !== undefined) v -= fillArrivals(es, b.onOpen, w, named);
  });
  v -= wavesToCome(es, w, ctx, pace, named);
  v -= lyingToStand(es, w, pace, named);
  // The player's Bleeding is priced by the HP it will still take before the case ends (playerBleed), the rest of the
  // player's statuses a stack each.
  v += statusValue({ ...enc.player.statuses, bleeding: 0 }, w.playerStatus) + w.playerStatus.bleeding * playerBleed(stacks(enc.player.statuses.bleeding), caseTurnsLeft(es, pace).turns);
  for (const uid of enc.piles.habits) v += ctx.habits.get(uid) ?? 0;
  // 2026-12-04, drinking's third design: the next turn reads this Drunk before it drops (rules 13, 165), and each
  // turn after reads it 1 lower. An encounter that has ended returned above, so its Drunk costs nothing (rule 83).
  v -= drunkCost(es, w);
  const kept = enc.piles.hand;
  if (kept.length > 0) {
    const need = neededSymbols(es);
    // One that costs nothing next turn is played on top of what the turn's energy buys: most of its worth.
    for (const h of kept) v += (h.free === true ? 2 : 1) * w.kept * handCardValue(es, h.uid, need);
  }
  v += w.window * windowValue(es, enc.piles.window, kept.length > 0 ? kept[kept.length - 1]!.uid : null);
  let junk = 0;
  for (const uid of enc.piles.unseen) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  for (const uid of enc.piles.discard) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  for (const uid of enc.piles.window) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  v += w.junk * junk;
  // A module that keeps the lines set for next turn (core Mechanic.lines) says in `value` what each will do.
  if (es.game.rules.mechanics.defining.lines === undefined) v += enc.delayed.reduce((n, d) => n + w.delayed + blowSet(es, d, w), 0);
  v += w.carried * enc.player.energy;
  v += cameAnyway(ctx.clock, es, w);
  // A3 r2 (delve's fixer): under the win as a won leaf now would hold the modules' worth (lasting.ts `wonWorth`), not the
  // open state's own worth, part of which is the fight yet to come. What a won leaf pays for being hounded, an open one
  // pays too: unpaid here, every open state outranked the win by it, and a fight one spend from its end was never closed.
  const dogged = hounded(es) ? HOUNDED : 0;
  return underTheWin(v - dogged, w.win + w.hp * hp + wonWorth(es) + owed - paid - dogged);
}

/** A blow set for later turns on somebody standing (the `delay` operation), as health he has lost, what is over his health not counted. */
function blowSet(es: EncSim, line: DelayedEffect, w: EvalWeights): number {
  const uid = line.target === undefined ? null : standingOr(es, line.target);
  const him = es.enc.enemies.find((e) => e.uid === uid);
  return him === undefined ? 0 : w.enemyHp * 0.9 * Math.min(him.hp, damageOf(line.effect, 1) * (line.turns ?? 1));
}

/** Symbols a turn on which they count twice puts on the case beyond another: about as many as two cards bring that fit. */
const SLEPT = { symbols: 2, all: 2.5 } as const;
/** So many symbols to come, as part of the open step they will stand on: what they would count for there now. */
function sleptWorth(progress: EncSim["enc"]["progress"], n: number): number {
  const open = progress.beats[openBeatIndex(progress.beats)]?.steps.flatMap((s) => { const g = s.filled ? null : stepGoalCount(s.def).symbols; return g === null || g <= 0 ? [] : [g]; }) ?? [];
  return open.length === 0 ? 0 : Math.min(1, n / Math.min(...open));
}

/** What somebody who owes you one is worth unasked, in health: he is asked only for more than that. */
const OWED = 12;
/**
 * What a closed case that pays nothing is worth less than one that pays: more than the whole of a win, so a player gets
 * out of a fight, or takes the way through it that pays nothing, only where staying in it would kill him.
 */
const UNPAID = 500;

/** What it costs, in health, to have somebody join every ordinary case for the rest of the act (content `ActDef.joins`). */
const HOUNDED = 30;
const hounded = (es: EncSim): boolean => {
  const joins = es.game.content.acts.find((a) => a.act === es.run.act)?.joins;
  return joins !== undefined && es.run.flags.includes(joins.flag);
};
/** A case that could have paid, closing in the way that pays nothing (content `CaseDef.pays`: a widow made). A way whose gold is counted pays, though the count stands at nothing now. */
function paysNothing(es: EncSim): boolean {
  if (es.enc.job !== undefined) return false;
  const pays = (w: PayWay): boolean => w.card || w.gold !== 0 || w.counts !== undefined || w.each !== undefined;
  const way = wayPaid(es);
  return way !== null && !pays(way) && waysHere(es)!.some(pays);
}
/** What a kind of lead's better pay is worth, in health: gone with the first man put down in a Quiet Job, or the last turn of a Rush Job. */
const FEE = 15;
/** Whether the better of two ways a kind of lead pays is gone for good (core run/jobs.ts: the best is listed first, and nothing brings it back). */
const feeLost = (es: EncSim): boolean => es.enc.job !== undefined && (waysHere(es)?.length ?? 0) > 1 && wayPaid(es) !== null && wayPaid(es)!.says !== waysHere(es)![0]!.says;
/** What an elite's relic is worth, in health: lost with whoever the case says to spare. */
const RELIC = 15;

/** How far under a win's value an open state's value starts to bend (underTheWin). */
const OPEN_BEND = 50;

/**
 * A won encounter outranks every state of it that has not ended, with no more HP (teeth, 2026-12-07: the fight tool's
 * expert farmed the Ledger Cage's returning Ragpickers with Lead Pipe to Grit 228 on turn 32 instead of spending the
 * key that closed it, because an open state's Grit, 2 a stack, outgrew the win's 150). An open state's value is kept as
 * it is up to OPEN_BEND under `win` (winning with its HP), then bends toward `win` without reaching it, so open states
 * keep their order and never pass the win.
 */
export function underTheWin(v: number, win: number): number {
  const bend = win - OPEN_BEND;
  // Toward win - 1, so no rounding ever ties an open state with the win.
  return v <= bend ? v : win - 1 - (OPEN_BEND - 1) * Math.exp(-(v - bend) / (OPEN_BEND - 1));
}
