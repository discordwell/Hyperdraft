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

import type { CardFace, CardSymbol, CardUid, DefeatTarget, EncSim, Effect, Amount, EnemyDef, EnemyState, StatusBehaviour, StatusDef, StatusStacks, StatusTicks, StepDef, StepState, SummonOp, Sym, Statuses } from "@yard/core";
import { activeTriggers, caseDef, deadSpendable, drunkChances, drunkFree, effectiveSymbols, enemyDef, faceOf, defOf, hitFactors, missPaidExtra, openBeatIndex, progressSteps, staticTotal, statusTableOf } from "@yard/core";

export type EvalWeights = {
  readonly win: number;
  readonly loss: number;
  readonly hp: number;
  /** Per HP (and half per Block) left on enemies. */
  readonly enemyHp: number;
  /**
   * Per HP (and half per Block) left on an enemy an unfilled step's Defeat way names, on top of enemyHp: a
   * style, not a skill. The model players went for the case's named enemy and killed Big Sal two turns sooner
   * than T2 for the same HP (bots-calibrate notes, 2026-12-04); 0 for the expert, the newcomer's is fitted.
   */
  readonly defeatTarget: number;
  readonly enemyAlive: number;
  /**
   * A flat value per stack of a status, keyed by the classic id of the status's behaviour (statuses.ts: grit adds to
   * hits, exposed takes more, shaken deals less, bleeding hurts over time), so a game's own statuses are read by what
   * they do. An enemy's ticking statuses count only for the turns it lives. The leaf of the anchor's tag priced every
   * status this way alone; the expert prices them over the turns they have left (statusTurns), and these are 0.
   */
  readonly enemyStatus: Statuses;
  readonly playerStatus: Statuses;
  /**
   * Times what a status is worth over the turns it has left (playerStatusWorth, enemyStatusWorth; Q4a, DESIGN.md 4.1:
   * "a status is worth its stacks times the hits still to come times the turns left"): Grit by the hits the deck lands a
   * turn over the fight's turns, an enemy's Grit by its own hits over its life, Exposed and Shaken by the damage they
   * change while they last, Bleeding by what it will tick. 0 plays the anchor's tag's leaf, which priced Grit by this
   * turn's damage at 2 a stack and left the Grit card played for 5 where a strong player spends it. Measured with the
   * enemies' statuses at the tag's flat values instead (the player's alone over turns), the expert's Act 1 on the
   * anchor, Hard, fell 11.0 [5.0, 17.0] points (81.5% to 70.5%, its elite deaths 24 to 46 in 200 runs), and Four
   * Dollars' every-elite line 13.7 [8.2, 19.1]; on the anchor's bosses at full HP the flat values kept 1 to 2 HP a fight
   * more (notes/harness-Q4a.md).
   */
  readonly statusTurns: number;
  /**
   * Times the liability of an elite's or boss's last wave coming again (rule 182; Q4a): the next time the room is
   * cleared it comes back, so a room with a weak remnant left is not cheaper than the room after a fill brings the
   * wave again. 0 plays the tag's leaf, under which the expert held 4 of 5 on a step for 175 turns in Ashworth's
   * Mirrors, killing the returning Guests (trunk.notes, the stall).
   */
  readonly waveAgain: number;
  readonly stepFilled: number;
  /** Times the share of the current symbol step's goal placed. */
  readonly stepProgress: number;
  /**
   * Rule 28 (ruling 10, game2-rules 2026-12-04): the share of stepProgress a symbol held for a later step is worth.
   * It pays only once its beat opens, and the cards that would supply it later are still to come, so it is worth less
   * than a symbol on the open beat. The behaviour tests bracket it: at 0 T2 has no reason to spend what only a later
   * step takes (leaf.test.ts, the rag chute); at 0.35 and above it spends Old Grudge, Con Artist or Filing System on
   * turn 1 of a long elite fight to hold their symbols for the ledger (new-content.test.ts, leaf.test.ts). Refit by
   * measurement inside that bracket (game2-players, 2026-12-04; expert, dev[0..200), paired): 0.3 against 0.1, act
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
  enemyAlive: 4,
  // The tag's flat values (bots-leaf, 2026-12-03: Exposed 2 -> 0.5, stacks counted only for the enemy's life) were
  // enemy { grit: -1.5, exposed: 0.5, shaken: 2, bleeding: 1 } and player { grit: 2, exposed: -2.5, shaken: -2,
  // bleeding: -1.5 }; LEAF_AT_THE_TAG holds them. Q4a prices statuses over their turns instead (statusTurns).
  enemyStatus: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 },
  playerStatus: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 },
  statusTurns: 1,
  waveAgain: 1,
  stepFilled: 14,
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
  // [0..300): fights with 3+ turns at Drunk 6+ 12 -> 8 for mid (its deaths in them 5 -> 1) and 9 -> 4 on the expert's
  // every-elite route; act damage +0.1 [-0.1, 0.3] (expert, every elite), mid's wins +1.0 [-1.2, 3.2] points.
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

/**
 * The leaf weights that play the leaf of the anchor's tag (yard-anchor, 2026-12-05), given over EVAL_WEIGHTS: the flat
 * status values it priced by, and every weight added since at the value that turns its change off. A player pinned to
 * the tag (content-anchor's shipped expert names the tag's weights, and none added since) reads these first.
 */
export const LEAF_AT_THE_TAG: Readonly<Record<string, number>> = {
  "enemyStatus.grit": -1.5, "enemyStatus.exposed": 0.5, "enemyStatus.shaken": 2, "enemyStatus.bleeding": 1,
  "playerStatus.grit": 2, "playerStatus.exposed": -2.5, "playerStatus.shaken": -2, "playerStatus.bleeding": -1.5,
  statusTurns: 0,
  waveAgain: 0,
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
        v += op.target.sel === "player" ? -per * hits : per * hits * (op.target.sel === "allEnemies" ? 1.6 : 1);
        break;
      }
      case "block":
        v += amountOf(op.amount) * 0.9;
        break;
      case "draw":
        v += amountOf(op.n) * 3;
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
      case "setDrunk":
        v += 1;
        break;
      default:
        v += 1;
    }
  }
  return v;
}

/** What a face is worth played, net of its energy. Habits get a flat value for their passives. */
export function faceWorth(face: CardFace, habit: boolean): number {
  return effectWorth(face.effect) - face.cost * 2.5 + (face.spent === undefined ? 0 : effectWorth(face.spent) * 0.5) + (habit ? 8 : 0);
}

// ---------------------------------------------------------------------------
// Windows and hands

/** The symbols the open beat's steps take now, and those the next beat's take (rule 183). */
function neededSymbols(es: EncSim): { now: readonly Sym[]; next: readonly Sym[] } {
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
  const play = face === null ? 0 : faceWorth(face, def.type === "habit");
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
export function windowValue(es: EncSim, window: readonly CardUid[], keptLeft: CardUid | null = null): number {
  const need = neededSymbols(es);
  const draw = Math.max(0, es.game.content.tuning.draw + staticTotal(es, "drawPerTurn"));
  let v = 0;
  let left: readonly CardSymbol[] = keptLeft === null ? [] : effectiveSymbols(es, keptLeft);
  for (let i = 0; i < window.length; i++) {
    const uid = window[i]!;
    const w = i < draw ? 1 : 0.33;
    v += w * handCardValue(es, uid, need);
    if (i < draw) {
      const syms = effectiveSymbols(es, uid);
      if (sharesSymbol(left, syms)) {
        const face = faceOf(es.game, es.run, uid);
        v += face !== null && hasPairedText(face.effect) ? 4 : 0.75;
      }
      left = syms;
    }
  }
  return v;
}

// ---------------------------------------------------------------------------
// The pace: what the rest of the fight looks like from a one-turn leaf (2026-12-03, bots-leaf). Read from the
// deck's faces and the rules' numbers, which are public, so a new card, enemy or case is read the same way.

/** Damage, and the hits a status that adds to hits adds to (rule 65: an attack's), a turn or a play. */
type Strike = { readonly damage: number; readonly hits: number };

const NO_STRIKE: Strike = { damage: 0, hits: 0 };

/**
 * What an effect deals: to enemies (`toPlayer` false; every enemy of `enemies` for a hit on all), its `damage` ops,
 * whose hits count when the card is an Attack (`attack`, rule 65 through core's isAttack); or to the player (`toPlayer`
 * true), an enemy's `attack` ops, whose hits count, and any `damage` op aimed at the player. `if` branches are weighed
 * as effectWorth weighs them, a delayed effect at 0.8.
 */
function strikeOf(effect: Effect, enemies: number, toPlayer: boolean, attack: boolean): Strike {
  let damage = 0;
  let hits = 0;
  for (const op of effect) {
    if (op.op === "damage" && (op.target.sel === "player") === toPlayer) {
      const n = (typeof op.times === "number" ? op.times : amountOf(op.times)) * (op.target.sel === "allEnemies" ? Math.max(1, enemies) : 1);
      damage += amountOf(op.amount) * n;
      if (attack && !toPlayer) hits += n;
    } else if (op.op === "attack" && toPlayer) {
      const n = typeof op.times === "number" ? op.times : amountOf(op.times);
      damage += amountOf(op.amount) * n;
      hits += n;
    } else if (op.op === "if") {
      const a = strikeOf(op.then, enemies, toPlayer, attack);
      const b = strikeOf(op.else, enemies, toPlayer, attack);
      const [hi, lo] = a.damage >= b.damage ? [a, b] : [b, a];
      damage += hi.damage * 0.8 + lo.damage * 0.2;
      hits += hi.hits * 0.8 + lo.hits * 0.2;
    } else if (op.op === "delay") {
      const d = strikeOf(op.effect, enemies, toPlayer, attack);
      damage += d.damage * 0.8;
      hits += d.hits * 0.8;
    }
  }
  return { damage, hits };
}

/** Damage a face deals to enemies, `if` branches weighed as effectWorth weighs them. */
function damageOf(effect: Effect, enemies: number): number {
  return strikeOf(effect, enemies, false, false).damage;
}

export type Pace = {
  /** Damage the deck deals to enemies a turn: a drawn card's mean, times the draw, times the share played. */
  readonly damage: number;
  /** Symbols a turn: the spend limit times the symbols a spent card places. */
  readonly symbols: number;
  /** Hits of Attack cards the deck lands a turn, read as `damage` is: what a stack that adds to hits adds a turn. */
  readonly hits: number;
};

/**
 * The deck's damage and hits over its cards that are not Junk, and how many those are, against `enemies` enemies. A
 * search values thousands of leaves of one deck, so the last deck read is kept: the same game, enemy count and card
 * instances in the same order (cards are immutable and shared by every copy of a state; an upgrade is a new one) give
 * the same sum by the same arithmetic.
 */
function deckDamage(es: EncSim): { readonly damage: number; readonly hits: number; readonly cards: number } {
  const { content } = es.game;
  const instances = Object.values(es.run.deck);
  const enemies = es.enc.enemies.length;
  const last = lastDeck;
  if (last !== null && last.content === content && last.enemies === enemies && last.instances.length === instances.length && instances.every((c, i) => c === last.instances[i])) return last;
  let damage = 0;
  let hits = 0;
  let cards = 0;
  for (const c of instances) {
    const def = content.cards[c.card];
    if (def === undefined || def.type === "junk") continue;
    cards++;
    const s = strikeOf((c.upgraded ? def.upgraded : def.base).effect, enemies, false, def.type === "attack");
    damage += s.damage;
    hits += s.hits;
  }
  lastDeck = { content, enemies, instances, damage, hits, cards };
  return lastDeck;
}

let lastDeck: { readonly content: object; readonly enemies: number; readonly instances: readonly object[]; readonly damage: number; readonly hits: number; readonly cards: number } | null = null;

export function paceOf(es: EncSim, w: EvalWeights = EVAL_WEIGHTS): Pace {
  const { content } = es.game;
  const draw = Math.max(1, content.tuning.draw + staticTotal(es, "drawPerTurn"));
  const { damage, hits, cards } = deckDamage(es);
  const limit = content.tuning.spendLimit + staticTotal(es, "spendLimitAlways") + es.enc.encounterSpendDelta;
  return {
    damage: Math.max(1, (damage / Math.max(1, cards)) * draw * w.pacePlayed),
    symbols: Math.max(1, limit * w.paceSymbols),
    hits: (hits / Math.max(1, cards)) * draw * w.pacePlayed,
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

/**
 * Turns the case has left at the pace: each unfilled step's way that fills soonest (symbols at the pace's
 * symbols, a Defeat at its targets' HP and Block over the pace's damage, a Survive at its turns left), summed.
 * Arrivals no step has brought yet are left out.
 */
export function caseTurnsLeft(es: EncSim, pace: Pace = paceOf(es)): TurnsLeft {
  let turns = 0;
  let symbolTurns = 0;
  for (const s of progressSteps(es.enc.progress)) {
    if (s.filled) continue;
    let best = Infinity;
    let bySymbols = false;
    for (const g of s.def.goals) {
      let t: number;
      if (g.goal === "symbols") t = Math.max(0, g.count - s.placed) / pace.symbols;
      else if (es.enc.defeated.some((d) => defeats(g.enemy, d))) t = 0;
      else {
        // Rule 35: a Defeat way fills only once its enemy is defeated. One not on the board yet (waiting behind his desk,
        // in a later wave) is still to beat at its full HP; read as no HP at all, Big Sal's "Talk terms, or put Sal down"
        // and the Peacoat's step counted as done before either came (core2-check, the players' item 5; game2-rules).
        let hp = 0;
        let seen = false;
        for (const e of es.enc.enemies) {
          if (!defeats(g.enemy, e)) continue;
          hp += e.hp + e.block;
          seen = true;
        }
        t = (seen ? hp : comingHp(es, g.enemy)) / pace.damage;
      }
      if (t < best) {
        best = t;
        bySymbols = g.goal === "symbols";
      }
    }
    if (!Number.isFinite(best)) continue;
    turns += best;
    if (bySymbols) symbolTurns += best;
  }
  return { turns, symbolTurns };
}

/** The full HP of the enemy a Defeat way names that is not on the board yet: by type, or by the fixed cast of a slot in its case's waves; Infinity if none can come. */
function comingHp(es: EncSim, target: DefeatTarget): number {
  const { content } = es.game;
  if (typeof target === "string") return enemyDef(content, target).hp;
  const kase = caseDef(content, es.enc.caseId);
  for (const slot of [...kase.enemies, ...kase.waves.flatMap((w) => w.enemies)]) {
    if (slot.cast !== null && slot.cast.cast === "fixed" && slot.cast.name === target.cast) return enemyDef(content, slot.enemy).hp;
  }
  return Infinity;
}

/** Rule 55: how many of a summon would arrive on the board as it stands. */
function arrivals(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  const onBoard = es.enc.enemies.filter((e) => e.enemy === op.enemy).length;
  return Math.max(0, Math.min(op.count, op.upTo - onBoard));
}

/**
 * The liability of the enemies a step's on-fill effect brings: its summons, the wave its call brings, and once each the summons of an action
 * it swaps in (rule 139) for an actor on the board, as a Scene that starts calling bulls. Each is priced as the
 * leaf prices the same enemy on the board (enemyHp, enemyAlive, and defeatTarget when an unfilled Defeat way names
 * it), so a fill moves nothing but where the enemy stands: priced lower here, a fill read as a loss of the
 * difference and the newcomer, whose defeatTarget is 0.6, left the step unfilled until Stalling killed it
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
      const next = es.enc.waves.findIndex((x) => x.came === 0);
      const wave = next === -1 ? undefined : caseDef(content, es.enc.caseId).waves[next];
      for (const slot of wave?.enemies ?? []) {
        if (slot.ifFlag !== undefined && !es.run.flags.includes(slot.ifFlag)) continue;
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
 * 178), a roll the player cannot see at the root, is read at its public odds and not at the sample's result.
 */
export type LeafContext = { readonly habits: ReadonlyMap<CardUid, number>; readonly dues: readonly WaveDue[] | null };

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
  if (enc.waves.length === 0 || w.waves === 0) return 0;
  const { content } = es.game;
  const kase = caseDef(content, enc.caseId);
  const left = caseTurnsLeft(es, pace).turns;
  // A wave an unfilled step's call brings (rule 138: the first still to come) is met whenever the case is cracked, and
  // fillArrivals prices it with that step; here it would count twice.
  let called = progressSteps(enc.progress).filter((s) => !s.filled && s.def.onFill.some((op) => op.op === "call")).length;
  const slots = (i: number) => (kase.waves[i]?.enemies ?? []).filter((slot) => slot.ifFlag === undefined || es.run.flags.includes(slot.ifFlag));
  const waveCost = (i: number): number => {
    let cost = 0;
    for (const slot of slots(i)) {
      const target = named.some((t) => defeats(t, { enemy: slot.enemy, cast: slot.cast?.cast === "fixed" ? slot.cast.name : null }));
      cost += (w.enemyHp + (target ? w.defeatTarget : 0)) * enemyDef(content, slot.enemy).hp + w.enemyAlive;
    }
    return cost;
  };
  let v = 0;
  enc.waves.forEach((st, i) => {
    if (st.came > 0) return;
    if (called > 0) {
      called--;
      return;
    }
    const due = ctx.dues?.[i] ?? st.due;
    if (due === null || due === undefined) return;
    const p = typeof due === "number" ? metChance(due, enc.turn, left) : (metChance(due[0], enc.turn, left) + metChance(due[1], enc.turn, left)) / 2;
    if (p <= 0) return;
    v += p * waveCost(i);
  });
  return w.waves * v + (w.waveAgain === 0 ? 0 : w.waveAgain * roomAgain(es, w, pace, named, left, waveCost));
}

/**
 * Rule 182 (Q4a, the stall): once every wave has come, an elite's or boss's last wave comes again each time the room is
 * cleared, for as long as the case is open, so the room it is in for ever holds at least that wave fresh. A board
 * weaker than the fresh wave is priced up to it, by the chance the case outlasts the board (its HP and Block at the
 * pace's damage against the case's turns left, ramped over two turns as metChance). Left out, a weak remnant read as
 * the whole room, so a fill that made the remnant flee and brought the wave back fresh read as a loss against the room
 * before, when it is the room the case stays in until that fill: the expert held 4 of 5 on Ashworth's gate for 175
 * turns, killing the Guests that came back (trunk.notes, the stall). The board is priced as evaluate prices it.
 */
function roomAgain(es: EncSim, w: EvalWeights, pace: Pace, named: readonly DefeatTarget[], left: number, waveCost: (i: number) => number): number {
  const enc = es.enc;
  if (enc.tier === "normal" || !enc.waves.every((st) => st.came > 0)) return 0;
  let board = 0;
  let hp = 0;
  for (const e of enc.enemies) {
    board += (w.enemyHp + (named.some((t) => defeats(t, e)) ? w.defeatTarget : 0)) * (e.hp + e.block * 0.5) + w.enemyAlive;
    hp += e.hp + e.block;
  }
  const fresh = waveCost(enc.waves.length - 1);
  if (fresh <= board) return 0;
  const p = Math.min(1, Math.max(0, (left - hp / pace.damage) / 2 + 0.5));
  return p * (fresh - board);
}

// ---------------------------------------------------------------------------
// Statuses (Q4a): what each is worth over the turns it has left, read from the game's status table (statuses.ts) by
// what it does and how it ticks, never by its id.

/** The classic id of each behaviour, which keys the flat weights (EvalWeights.enemyStatus and playerStatus). */
const FLAT_KEY: Readonly<Record<StatusBehaviour, keyof Statuses>> = { hitBonus: "grit", takesMore: "exposed", dealsLess: "shaken", overTime: "bleeding" };

/**
 * The stacks in force summed over `turns` turns: all of them every turn for a status that lasts the encounter, and one
 * fewer each turn for one that ticks (rule 76's drop, rule 77's Bleeding), so 3 stacks over 2 turns are 3 + 2.
 */
export function stackTurns(stacks: number, ticks: StatusTicks, turns: number): number {
  if (stacks <= 0 || turns <= 0) return 0;
  if (ticks === "never") return stacks * turns;
  const n = Math.min(stacks, turns);
  return n * stacks - (n * (n - 1)) / 2;
}

/** The turns of `turns` a status is in force: every one, or one a stack for a status that ticks. */
function onTurns(stacks: number, ticks: StatusTicks, turns: number): number {
  if (stacks <= 0 || turns <= 0) return 0;
  return ticks === "never" ? turns : Math.min(stacks, turns);
}

const strikes = new WeakMap<EnemyDef, Strike>();

/**
 * An enemy's hits and damage on the player a turn, read from its pattern (rule 48): the mean over the part that
 * repeats (a cycle's order, or a pick's options by weight). Kept per definition, which content never changes.
 */
function enemyStrike(def: EnemyDef): Strike {
  const known = strikes.get(def);
  if (known !== undefined) return known;
  const p = def.pattern;
  const of = (id: string) => {
    const a = p.actions.find((x) => x.id === id);
    return a === undefined ? NO_STRIKE : strikeOf(a.effect, 1, true, true);
  };
  const parts: { s: Strike; weight: number }[] = p.then.kind === "cycle" ? p.then.order.map((id) => ({ s: of(id), weight: 1 })) : p.then.options.map((o) => ({ s: of(o.action), weight: o.weight }));
  const total = parts.reduce((a, x) => a + x.weight, 0);
  const s: Strike = total <= 0 ? NO_STRIKE : { damage: parts.reduce((a, x) => a + x.s.damage * x.weight, 0) / total, hits: parts.reduce((a, x) => a + x.s.hits * x.weight, 0) / total };
  strikes.set(def, s);
  return s;
}

/** A unit's stacks of the status `def`, by the id the game's table gives it. */
const stacksOf = (statuses: Statuses, def: StatusDef): number => (statuses as unknown as StatusStacks)[def.id] ?? 0;

/** The flat values (EvalWeights.playerStatus): stacks times the weight of the status's behaviour. */
function playerFlat(es: EncSim, s: Statuses, w: Statuses): number {
  let v = 0;
  for (const def of statusTableOf(es.game)) v += stacksOf(s, def) * w[FLAT_KEY[def.behaviour]];
  return v;
}

/**
 * The flat values of an enemy's statuses (EvalWeights.enemyStatus), each stack of a status that ticks counted only for
 * the enemy turns it can still act in (bots-leaf, 2026-12-03). Rules 74-77: Exposed and Shaken change a hit by a factor
 * whatever their stacks, and lose a stack a turn, so stacks past an enemy's life do nothing. T2 kept a 6 HP Ragman alive
 * for ten turns to keep 27 Shaken and 7 Exposed on him, worth 60 HP-equivalents at a flat rate a stack.
 */
function enemyFlat(es: EncSim, e: { readonly hp: number; readonly block: number; readonly statuses: Statuses }, w: Statuses, pace: Pace): number {
  const life = enemyLife(e, pace);
  let v = 0;
  for (const def of statusTableOf(es.game)) {
    const n = stacksOf(e.statuses, def);
    v += (def.ticks === "never" ? n : Math.min(n, life)) * w[FLAT_KEY[def.behaviour]];
  }
  return v;
}

/** What a takes-more status adds to a hit, and what a deals-less one takes off it, as shares (rules 74, 75). */
function factorsOf(es: EncSim): { readonly more: number; readonly less: number } {
  const f = hitFactors(es.game.content.tuning);
  return { more: f.exposed / 10000 - 1, less: 1 - f.shaken / 10000 };
}

/** An enemy's damage on the player a turn with the stacks it holds that add to its hits. */
function enemyDamage(es: EncSim, e: EnemyState): number {
  const s = enemyStrike(enemyDef(es.game.content, e.enemy));
  let bonus = 0;
  for (const def of statusTableOf(es.game)) if (def.behaviour === "hitBonus") bonus += stacksOf(e.statuses, def);
  return s.damage + s.hits * bonus;
}

/**
 * The player's statuses over the turns the fight has left (`turns`), in HP: a stack that adds to hits deals one more
 * on every hit the deck lands a turn (pace.hits), as enemy HP, up to the enemy HP there is to take (`hpLeft`); taking
 * more costs its share of the enemies' damage a turn while it lasts; dealing less, its share of the deck's; a status
 * that hurts over time, what it will tick.
 */
function playerStatusWorth(es: EncSim, w: EvalWeights, pace: Pace, turns: number, hpLeft: number): number {
  const { more, less } = factorsOf(es);
  const s = es.enc.player.statuses;
  let incoming = -1;
  let v = 0;
  for (const def of statusTableOf(es.game)) {
    const n = stacksOf(s, def);
    if (n <= 0) continue;
    switch (def.behaviour) {
      case "hitBonus":
        v += w.enemyHp * Math.min(pace.hits * stackTurns(n, def.ticks, turns), hpLeft);
        break;
      case "takesMore":
        if (incoming < 0) incoming = es.enc.enemies.reduce((a, e) => a + enemyDamage(es, e), 0);
        v -= w.hp * more * incoming * onTurns(n, def.ticks, turns);
        break;
      case "dealsLess":
        v -= w.enemyHp * less * pace.damage * onTurns(n, def.ticks, turns);
        break;
      case "overTime":
        v -= w.hp * stackTurns(n, def.ticks, turns);
        break;
    }
  }
  return v;
}

/**
 * An enemy's statuses over the enemy turns it lives (enemyLife), in HP: a stack that adds to its hits costs one HP on
 * each of its hits a turn; taking more adds its share of the deck's damage on it (an even share of the board's) while
 * it lasts, up to its HP; dealing less takes its share of the enemy's damage; a status that hurts over time deals what
 * it will tick, up to its HP.
 */
function enemyStatusWorth(es: EncSim, e: EnemyState, w: EvalWeights, pace: Pace): number {
  const { more, less } = factorsOf(es);
  const life = enemyLife(e, pace);
  let v = 0;
  for (const def of statusTableOf(es.game)) {
    const n = stacksOf(e.statuses, def);
    if (n <= 0) continue;
    switch (def.behaviour) {
      case "hitBonus":
        v -= w.hp * enemyStrike(enemyDef(es.game.content, e.enemy)).hits * stackTurns(n, def.ticks, life);
        break;
      case "takesMore":
        v += w.enemyHp * Math.min(more * (pace.damage / Math.max(1, es.enc.enemies.length)) * onTurns(n, def.ticks, life), e.hp);
        break;
      case "dealsLess":
        v += w.hp * less * enemyDamage(es, e) * onTurns(n, def.ticks, life);
        break;
      case "overTime":
        v += w.enemyHp * Math.min(stackTurns(n, def.ticks, life), e.hp);
        break;
    }
  }
  return v;
}

/** The enemy HP still to take: the board's HP and Block, and the full HP of every wave still to come. */
function enemyHpLeft(es: EncSim): number {
  const { content } = es.game;
  let hp = es.enc.enemies.reduce((a, e) => a + e.hp + e.block, 0);
  const waves = caseDef(content, es.enc.caseId).waves;
  es.enc.waves.forEach((st, i) => {
    if (st.came > 0) return;
    for (const slot of waves[i]?.enemies ?? []) if (slot.ifFlag === undefined || es.run.flags.includes(slot.ifFlag)) hp += enemyDef(content, slot.enemy).hp;
  });
  return hp;
}

// ---------------------------------------------------------------------------
// The leaf

function stepGoalCount(def: StepDef): { symbols: number | null } {
  let symbols: number | null = null;
  for (const g of def.goals) if (g.goal === "symbols") symbols = g.count;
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
export function drunkCost(es: EncSim, w: EvalWeights): number {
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
    const face = c.upgraded ? def.upgraded : def.base;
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
  const perMiss = paid === null ? perAttack - missGain(es, w) : Math.min(perAttack, paid * w.drunkEnergy);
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
    for (const s of b.steps) {
      if (s.filled) {
        v += w.stepFilled;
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
  });
  const o = enc.progress.optional;
  if (o !== null && o.filled) v += optionalWorth(o.def.reward, w);
  const m = enc.progress.meter;
  if (m !== null && m.size > 0 && !m.done) v += (w.meter * m.filled) / m.size;
  return v;
}

/**
 * The value of a sample at a leaf: after the enemy turn, or an encounter that has ended. `ctx` holds what the
 * search's root knows (LeafContext): a Habit it saw in hand is worth its value while it is in play here.
 */
export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT): number {
  const enc = es.enc;
  const hp = es.run.hp;
  if (enc.outcome === "loss" || hp <= 0) return w.loss + hp;
  if (enc.outcome === "victory") return w.win + w.hp * hp;
  let v = w.hp * hp + caseValue(es, w);
  const pace = paceOf(es, w);
  const named = w.defeatTarget === 0 ? [] : progressSteps(enc.progress).flatMap((s) => (s.filled ? [] : s.def.goals.flatMap((g) => (g.goal === "defeat" ? [g.enemy] : []))));
  for (const e of enc.enemies) {
    const target = named.some((t) => defeats(t, e));
    v -= (w.enemyHp + (target ? w.defeatTarget : 0)) * (e.hp + e.block * 0.5) + w.enemyAlive;
    v += enemyFlat(es, e, w.enemyStatus, pace);
    if (w.statusTurns !== 0) v += w.statusTurns * enemyStatusWorth(es, e, w, pace);
  }
  // The enemies an unfilled step's fill brings (rule 138) are on the case's track, so they count as if on the
  // board (bots-leaf, 2026-12-03): with them left out, filling such a step read as a loss of their HP, and T2
  // kept the board empty under it until Stalling killed it at full HP.
  for (const s of progressSteps(enc.progress)) if (!s.filled) v -= fillArrivals(es, s.def.onFill, w, named);
  v -= wavesToCome(es, w, ctx, pace, named);
  v += playerFlat(es, enc.player.statuses, w.playerStatus);
  // The fight's turns left from the next one (at least it), as the pace reads the case (caseTurnsLeft).
  if (w.statusTurns !== 0) v += w.statusTurns * playerStatusWorth(es, w, pace, Math.max(1, caseTurnsLeft(es, pace).turns), enemyHpLeft(es));
  for (const uid of enc.piles.habits) v += ctx.habits.get(uid) ?? 0;
  // 2026-12-04, drinking's third design: the next turn reads this Drunk before it drops (rules 13, 165), and each
  // turn after reads it 1 lower. An encounter that has ended returned above, so its Drunk costs nothing (rule 83).
  v -= drunkCost(es, w);
  const kept = enc.piles.hand;
  if (kept.length > 0) {
    const need = neededSymbols(es);
    for (const h of kept) v += w.kept * handCardValue(es, h.uid, need);
  }
  v += w.window * windowValue(es, enc.piles.window, kept.length > 0 ? kept[kept.length - 1]!.uid : null);
  let junk = 0;
  for (const uid of enc.piles.unseen) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  for (const uid of enc.piles.discard) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  for (const uid of enc.piles.window) if (defOf(es.game, es.run, uid).type === "junk") junk++;
  v += w.junk * junk;
  v += w.delayed * enc.delayed.length;
  v += w.carried * enc.player.energy;
  return underTheWin(v, w.win + w.hp * hp);
}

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
