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

import type { CardFace, CardSymbol, CardUid, EncSim, Effect, Amount, StepDef, Sym, Statuses } from "@yard/core";
import { activeTriggers, billOf, blurPlayExtra, effectiveSymbols, faceOf, defOf, hasStatic, staticTotal } from "@yard/core";

export type EvalWeights = {
  readonly win: number;
  readonly loss: number;
  readonly hp: number;
  /** Per HP (and half per Block) left on enemies. */
  readonly enemyHp: number;
  readonly enemyAlive: number;
  readonly enemyStatus: Statuses;
  readonly playerStatus: Statuses;
  readonly stepFilled: number;
  /** Times the share of the current symbol step's goal placed. */
  readonly stepProgress: number;
  /** Times the share of a Survive step's turns survived. */
  readonly survive: number;
  readonly optionalFilled: number;
  /** Times the share of a rival's meter filled. */
  readonly meter: number;
  /**
   * Per point of the bill the next turn starts with (rule 165: Drunk above the
   * free line, read before it drops), plus half a point per point of the bill
   * of the turn after it, when Drunk has dropped once more: a night at Drunk 4
   * is paid over two turns, and a one-turn search sees neither turn.
   */
  readonly drunkOver: number;
  /**
   * The bill's upside (the maintainer's ruling item 9, 2026-12-03: relics that
   * turn a cost into an upside, so "their finder wants more booze"), taken off
   * drunkOver's cost per point of bill (billRelief): per Blurred card that a
   * relic lets spend as a wild (Rosa's Tab, `blurWild`) or with its own symbols
   * (Fork 3's `blurSpendable`, `blurSpend`), or play for more energy (Iron
   * Liver, `blurPlay`), and per card that a relic draws when a card misses
   * (Bootlegger's Truck, `missDraw`; its damage is valued as enemyHp).
   */
  readonly blurWild: number;
  readonly blurSpend: number;
  readonly blurPlay: number;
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
  enemyAlive: 4,
  enemyStatus: { grit: -1.5, exposed: 2, shaken: 2, bleeding: 1 },
  playerStatus: { grit: 2, exposed: -2.5, shaken: -2, bleeding: -1.5 },
  stepFilled: 14,
  stepProgress: 10,
  survive: 8,
  optionalFilled: 6,
  meter: -8,
  // The bill's term (2026-12-03), fitted with sim:ab on 300 dev pairs (HP as the boss starts: 0 -> -3 +0.40
  // [-0.02, 0.82], -3 -> -6 +0.34 [0.01, 0.67]) and checked on 300 confirm pairs: -6 against 0 +0.76 [0.20, 1.31],
  // wins +0.7 [-0.6, 2.0]. T2 wins 98% of runs, so the win rate barely moves.
  drunkOver: -6,
  // 2026-12-03, drunk verify finding 9: T2 held Rosa's Tab or the Truck and drank less than without (74 and 75 turns
  // at Drunk 3+ against 87 on dev[0..100)), as the leaf charged the bill whatever was held. Held from run start, a
  // leaf charging -3 a point in place of -6 drank to 3+ on 129 (Truck) and 121 (Rosa's) turns with HP as the boss
  // starts +0.42 [-0.19, 1.03] and +0.32 [-0.19, 0.83]: these relieve about 3 a point. With these weights, held from
  // run start: Truck 139 turns at 3+ (fires 15 -> 30), Rosa's 128 (Blurred spends 26 -> 49), Iron Liver 105 (Blurred
  // plays 18 -> 26); HP as the boss starts +0.49, +0.32, +0.15, none past its interval. blurSpend and blurPlay are
  // not fitted: no run sees `blurSpendable` (finding 16), and Iron Liver is valued below Rosa's Tab as it costs energy.
  blurWild: 3,
  blurSpend: 2,
  blurPlay: 1.5,
  missDraw: 1.5,
  window: 0.175,
  kept: 0.3,
  junk: -1.5,
  delayed: 3,
  carried: 1.5,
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

/** The symbol step that takes progress now, and the next one, or null. */
function neededSymbols(es: EncSim): { now: readonly Sym[]; next: readonly Sym[] } {
  const steps = es.enc.progress.steps;
  const i = steps.findIndex((s) => !s.filled);
  const accepts = (def: StepDef | undefined): readonly Sym[] => {
    if (def === undefined) return [];
    for (const g of def.goals) if (g.goal === "symbols") return g.accepts;
    return [];
  };
  return { now: i < 0 ? [] : accepts(steps[i]?.def), next: i < 0 ? [] : accepts(steps[i + 1]?.def) };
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
// The leaf

function statusValue(s: Statuses, w: Statuses): number {
  return s.grit * w.grit + s.exposed * w.exposed + s.shaken * w.shaken + s.bleeding * w.bleeding;
}

function stepGoalCount(def: StepDef): { symbols: number | null; survive: number | null } {
  let symbols: number | null = null;
  let survive: number | null = null;
  for (const g of def.goals) {
    if (g.goal === "symbols") symbols = g.count;
    if (g.goal === "survive") survive = g.turns;
  }
  return { symbols, survive };
}

/**
 * What the relics in force give back per point of bill (rules 166, 169; EvalWeights.blurWild): a point brings
 * `blurPerPoint` of each drawn card Blurred and `reelPerPoint` of a Reeling turn, whose miss fires `cardMissed`.
 */
export function billRelief(es: EncSim, w: EvalWeights): number {
  const t = es.game.content.tuning;
  const blurred = (Math.max(0, t.draw + staticTotal(es, "drawPerTurn")) * t.blurPerPoint) / 10000;
  const spend = hasStatic(es, "blurredSpendWild") ? w.blurWild : t.blurSpendable ? w.blurSpend : 0;
  const perBlurred = spend + (blurPlayExtra(es) === null ? 0 : w.blurPlay);
  let perMiss = 0;
  for (const { trigger, source } of activeTriggers(es)) {
    if (trigger.on !== "cardMissed" || source.src === "enemy") continue;
    for (const op of trigger.effect) {
      if (op.op === "damage" && op.target.sel !== "player") {
        const each = amountOf(op.amount) * (typeof op.times === "number" ? op.times : amountOf(op.times)) * w.enemyHp;
        perMiss += op.target.sel === "allEnemies" ? each * es.enc.enemies.length : each;
      } else if (op.op === "draw") perMiss += amountOf(op.n) * w.missDraw;
    }
  }
  return blurred * perBlurred + (t.reelPerPoint / 10000) * perMiss;
}

/** The value of a sample at a leaf: after the enemy turn, or an encounter that has ended. */
export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS): number {
  const enc = es.enc;
  const hp = es.run.hp;
  if (enc.outcome === "loss" || hp <= 0) return w.loss + hp;
  if (enc.outcome === "victory") return w.win + w.hp * hp;
  let v = w.hp * hp;
  for (const e of enc.enemies) {
    v -= w.enemyHp * (e.hp + e.block * 0.5) + w.enemyAlive;
    v += statusValue(e.statuses, w.enemyStatus);
  }
  v += statusValue(enc.player.statuses, w.playerStatus);
  let current = true;
  for (const s of enc.progress.steps) {
    if (s.filled) {
      v += w.stepFilled;
      continue;
    }
    if (!current) break;
    current = false;
    const g = stepGoalCount(s.def);
    if (g.symbols !== null && g.symbols > 0) v += (w.stepProgress * Math.min(s.placed, g.symbols)) / g.symbols;
    if (g.survive !== null && g.survive > 0) v += (w.survive * Math.min(s.survived, g.survive)) / g.survive;
  }
  const o = enc.progress.optional;
  if (o !== null && o.filled) v += w.optionalFilled;
  const m = enc.progress.meter;
  if (m !== null && m.size > 0 && !m.done) v += (w.meter * m.filled) / m.size;
  // 2026-12-03, the bill: the next turn reads this Drunk before it drops (rules 13, 165), and the turn after reads
  // it 1 lower, discounted a turn. An encounter that has ended returned above, so its Drunk is never billed (rule 83).
  const tuning = es.game.content.tuning;
  const nights = billOf(enc.player.drunk, tuning) + 0.5 * billOf(enc.player.drunk - 1, tuning);
  if (nights > 0) v += (w.drunkOver + billRelief(es, w)) * nights;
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
  return v;
}
