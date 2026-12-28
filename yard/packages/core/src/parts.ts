// What an intent or a step's on-fill effect does, as data a screen draws with
// a glyph and a number and no sentence (rule 155; ui-v2 D1 to D5). The owner,
// 2026-12-04: "I want the combat to be visual. I don't want to read a bunch of
// language if I don't have to." and "Damage can be indicated by a symbol and
// then you can show if they're going to inflict a debuff." Unit: protocol (U7).
//
// An effect is read part by part in the order it runs (rule 68), each `if`
// decided where it is read, and each number as it would come out there: an
// intent is read at the state its actor comes to act in (rule 47), so its
// numbers are the ones that land if you end your turn now.

import type { IntentView } from "./observe.ts";
import { deedOpen } from "./engine/deeds.ts";
import type { ActionId, CardId, CardUid, EnemyId, EnemyUid, FlagId, StepKey, RelicId } from "./ids.ts";
import type { DeedPic, EnemySlot, HowDone, StepDef, StepGrowth } from "./content.ts";
import { asked } from "./run/difficulty.ts";
import { fixedCast, grownStep } from "./content.ts";
import { isThroughBlock } from "./ops.ts";
import type { Amount, Count, Effect, Op, RewardGrant, SelOf, PlaysYoursOp } from "./ops.ts";
import type { Sym } from "./symbols.ts";
import type { StatusId, StatusStacks } from "./statuses.ts";
import { statusKit, statusTableOf } from "./statuses.ts";
import type { EncSim, Game } from "./rules.ts";
import type { EffectCtx } from "./state.ts";
import { arriving } from "./engine/forecast.ts";
import { actionDef } from "./engine/intents.ts";
import { foeDeals, mechEnemyOpHit, mechEnemyOpNow, mechEnemyOpText } from "./mechanic.ts";
import { attackNow } from "./ops/attack.ts";
import { walkMove } from "./engine/walk.ts";
import type { Calls } from "./engine/waves.ts";
import { calledDo, calledWaves, waveSlots } from "./engine/waves.ts";
import { computeHit, factorsOf, isAttack } from "./engine/damage.ts";
import { actorOf, evalAmount, evalCondition, selectEnemies, selectUnits } from "./engine/interpreter.ts";
import { beatenHere } from "./engine/down.ts";
import { cardSaid, kindSaid } from "./engine/label.ts";
import { cardDef, enemyByUid, enemyDef, relicDef } from "./engine/lookup.ts";
import { caseSlots, progressSteps, slotComes, stepAt } from "./query.ts";
import { TIP_GOLD, tipPays } from "./run/leads.ts";
import { grantText } from "./ops/reward.ts";
import { hisCards, turned } from "./ops/playsYours.ts";
import { nextToTag } from "./ops/tag.ts";
import { tradedHealth } from "./ops/trade.ts";
import { caseHere } from "./run/jobs.ts";
import { called, strangersTo } from "./run/met.ts";
import { eachPhrase, enemyCount } from "./text/grammar.ts";

/** Enemies of one type and how many (rules 54, 55, 179). `said`: the two in words, "1 Goon", "2 Flatfoots on the Take", "Big Sal", or the name a single one is shown under, "Leon Hatch". `most`: how many of them a call lets stand at once, where that decides who comes. */
export type ArrivalView = { readonly enemy: EnemyId; readonly name: string; readonly count: number; readonly said: string; readonly most?: number; /** On a tell: what he comes in to do, where that is a move shown ahead (content ActionDef.ahead). */ readonly first?: IntentView };

/** So many of one type coming in; `cast`, the name he is shown under if he comes alone. */
export const arrivalOf = (game: Game, enemy: EnemyId, count: number, cast: string | null = null): ArrivalView => ({ enemy, name: enemyDef(game.content, enemy).name, count, said: count === 1 && cast !== null ? cast : enemyCount({ game, combat: null }, enemy, count) });

/**
 * Rule 47 made visible: a status a hit counts that is not what the screen
 * shows now, as it will stand when the hit lands ("your Exposed 0" after the
 * end of your turn, "its Grit 2" after its own Swig). ui-v2 D5 draws its glyph
 * on the number's corner. `status` is any id of the game's table; its type
 * names the classic four, as the client reads it (X5 widens it).
 */
export type ByThen = { readonly status: StatusId; readonly on: "you" | "it"; readonly stacks: number };

/**
 * Rule 37: one way of a step. A Defeat way names one enemy (rule 35): its
 * type, the cast name it is shown under, the one on the board now if any (for
 * its face), and whether it has been defeated, before or after its beat opened.
 */
export type GoalView =
  /** `worth`: on a man himself, each worth so much of his health (content SymbolsGoal). */
  | { readonly goal: "symbols"; readonly accepts: readonly Sym[]; readonly count: number; readonly worth?: number }
  /** `symbolWorth`: once every other step of the case is full, any symbol goes on him too, each worth so much of his health (content DefeatGoal). */
  | { readonly goal: "defeat"; readonly enemy: EnemyId; readonly cast: string | null; readonly done: boolean; readonly symbolWorth?: number }
  /** Something done (content DeedGoal), its words and its tile's mark, whom it is about, and how often it is done of how often it must be. */
  | { readonly goal: "deed"; readonly says: string; readonly mark: string; /** Its picture, where `mark` is a word (content DeedGoal). */ readonly pic?: DeedPic; readonly enemy: EnemyId | null; readonly count: number; readonly done: number; /** It can be done no more: he is gone, or the round is over. */ readonly missed: boolean };

/** One thing an effect does, in order (rule 68), as a glyph and a number. */
export type PartView =
  /** Hits on you (rules 64 to 67), each `perHit` before your Block. `how` is drawn as the glyph; an action with no `how` is content the lint refuses. */
  /** `flags`: the attack's hit words (ops.ts AttackOp), for a screen to mark the hit ("reach", "batter", "rime:2"); absent with none. */
  /** `text`: a hit that a word to a game's module deals (Mechanic.enemyOp `hit`), as the module words it; absent for an attack. */
  /** `counting`: its hits are counted up as the player plays (mechanic.ts SizedAttack), so with none yet `perHit` is what each would be. */
  /**
   * `more`: a hit of the turn after that counts what your next turn makes anew or adds to, the cards you hold then or your Block:
   * `perHit` is worked out with today's, so what stands is the `least` it can be, and what is added to it, in words.
   * Regression (a reader, 2026-12-24): Major Farrell's grey number said 14 and he hit for 29 when the turn came.
   */
  | { readonly part: "hit"; readonly how: HowDone | null; readonly hits: number; readonly perHit: number; readonly byThen: readonly ByThen[]; readonly flags?: readonly string[]; readonly text?: string; readonly more?: { readonly least: number; readonly each: string; /** It is a card of yours he plays, which nobody has seen yet. */ readonly unseen?: true }; /** What its number is counted off, in words: "7, and 2 for each card of yours he holds". Absent where it is printed. */ readonly counts?: string; readonly card?: string; readonly uid?: CardUid; readonly counting?: true }
  /** Block an enemy gains, itself or the enemy on its left (rule 72). `card` and `uid`, here and on a hit: the card of yours that does it, by its name and itself, played at you (ops.ts PlaysYoursOp). */
  | { readonly part: "block"; readonly amount: number; readonly to: "self" | "all" | "left"; readonly card?: string; readonly uid?: CardUid }
  /** So many of your coming cards he plays at you, in the turn after: which they are nobody knows, for you draw first. */
  | { readonly part: "plays"; readonly n: number }
  /** Block every enemy of a type gains (rule 72), as the screen names it (`name`): the Divers' Mayor Hale. */
  | { readonly part: "block"; readonly amount: number; readonly to: "named"; readonly enemy: EnemyId; readonly name: string }
  /** HP an enemy mends (X4c), itself or every enemy of a type (`name` is the one mended), what lands: never past its max HP. */
  /** The case closes and pays nothing. */
  | { readonly part: "getOut"; readonly paid: boolean }
  | { readonly part: "mend"; readonly amount: number; readonly who: "self" | EnemyId; readonly name: string }
  /** A status and its stacks (rule 78), on you, on the actor itself, or on enemies. */
  | { readonly part: "status"; readonly status: StatusId; readonly stacks: number; readonly on: "you" | "self" | "enemies" }
  /** Rules 54 and 55: who arrives and how many, after "up to N". `himself`: it is the one whose move this is, seen for who he is (ops.ts `SummonOp.inPlace`). */
  | { readonly part: "arrives"; readonly arrivals: readonly ArrivalView[]; readonly himself?: true }
  /** Rule 58: who walks out, the actor itself or every enemy of a type, and how many. */
  | { readonly part: "flees"; readonly who: "self" | "all" | EnemyId; readonly count: number }
  /** Rule 63: a Junk card into your discard pile or onto your draw pile. */
  /** `through`: only because the blow before it gets through your Block as it stands (ops.ts `isThroughBlock`). */
  | { readonly part: "junk"; readonly card: CardId; readonly name: string; readonly to: "discard" | "drawTop"; readonly through?: true }
  /** Rule 144: a card into your hand. */
  | { readonly part: "card"; readonly card: CardId; readonly name: string }
  /** Rule 143: Drunk it pours you, after the cap. */
  | { readonly part: "drinks"; readonly n: number }
  /** Rule 60: boxes it fills on the rival's meter. */
  | { readonly part: "advance"; readonly n: number }
  /** Rule 38: wild symbols it puts on the case for you. */
  | { readonly part: "fill"; readonly n: number }
  /** Damage to the enemies of one kind it names, before Block: a Scene's (rule 60's water), or a man's own blow at another, done as `how` says. */
  | { readonly part: "harm"; readonly enemy: EnemyId; readonly name: string; readonly amount: number; readonly how?: HowDone }
  /** Rule 57: every enemy loses the move it shows. */
  | { readonly part: "hesitate" }
  /** Rule 60: boxes a Scene takes off the rival's meter. */
  | { readonly part: "drain"; readonly n: number }
  /** Rules 44, 45: a step and what it becomes; nothing if that step has filled. */
  | { readonly part: "rewrite"; readonly step: StepKey; readonly name: string; readonly goals: readonly GoalView[]; /** How many more it asks by this one's doing, where the step is the same and only longer (StepGrowth). */ readonly grows?: number; /** How many of the symbols that stand on it now come off. */ readonly back?: number; /** The most that would (EVERYTHING: whatever stands there), said as his move while nothing does yet. */ readonly upTo?: number }
  /** Energy he gives you at the start of your next turn (ops.ts NextEnergyOp). */
  | { readonly part: "energy"; readonly n: number }
  /** The relic he tags next (ops.ts TagOp), `leaves` when it is the last he needs; null with none left. */
  | { readonly part: "tag"; readonly relic: RelicId | null; readonly name: string; readonly leaves: boolean }
  /** Every tag comes off your relics. */
  | { readonly part: "untag" }
  /** You and he change places (ops.ts TradeOp): the health you would have after it and who he is. */
  | { readonly part: "trade"; readonly n: number; readonly name: string }
  /** The cards of yours somebody holds come back to your hand (ops.ts GiveBackOp): how many he holds now. */
  | { readonly part: "giveBack"; readonly n: number }
  /** A cuff he closes on you as the turn ends (ops.ts CuffOp): which it is, the first or the second. */
  | { readonly part: "cuff"; readonly n: number }
  /** Rule 139: an actor's action that becomes another (null: the Scene). */
  | { readonly part: "swap"; readonly actor: EnemyId | null; readonly from: string; readonly to: string; /** What he does instead is a blow, where it was none: he turns on you. */ readonly blow?: true }
  /** Rules 138, 176: the next wave comes in now. */
  | { readonly part: "call"; readonly arrivals: readonly ArrivalView[] }
  /** Rule 103: a flag the run keeps, and what it means in a player's words (the content's `meaning`). */
  | { readonly part: "flag"; readonly flag: FlagId; readonly meaning: string }
  /** The hot tip: the act's next elite lead tomorrow, for one day (`gold` null); or, with none left, `gold` at once. */
  | { readonly part: "tip"; readonly gold: number | null }
  /** Rule 43: a reward. */
  | { readonly part: "reward"; readonly grant: RewardGrant; readonly says: string }
  | { readonly part: "heal"; readonly amount: number }
  /** An enemy's word to a game's module (X4b; ops.ts MechOp): the module's own, as it words it. */
  | { readonly part: "mech"; readonly by: string; readonly ev: string; readonly n: number; readonly text: string };

export type PartKind = PartView["part"];

/** Where an effect is read: the state it runs in, its context, and for an intent how its hits are done and the screen's state now (for rule 47's "by then"). */
export type PartsAt = {
  readonly es: EncSim;
  readonly ctx: EffectCtx;
  readonly how: HowDone | null;
  readonly now: EncSim | null;
  /** The move is the turn after's, and you have a turn of your own before it. */
  readonly after?: boolean;
};

/** What your turn makes anew: the cards in your hand, what is on top of your deck, your energy, your Block and what you have played. */
const ANEW: ReadonlySet<Count["count"]> = new Set<Count["count"]>(["held", "inHand", "pairedInHand", "topCost", "energy", "block", "playedThisTurn"]);

/**
 * What your turn may only add to, but for a card that takes it off again: the cards of yours he has by then, which are one
 * more only if you leave him one, and your Drunk, which is lower only if you sober up. Regression (a player at Fingers
 * Farrow's, 2026-12-25): a card he had yet to take was in the number, and he hit for less.
 */
const MORE: ReadonlySet<Count["count"]> = new Set<Count["count"]>(["taken", "drunk"]);

/** The parts of `effect` as they would come out at `at`, a move's each from the state the parts before it leave (rule 68). */
export function partsOf(at: PartsAt, effect: Effect): PartView[] {
  return landingAndStopped(at, effect).lands;
}

/** The parts of `effect` that land, and those your Block keeps from landing as it stands (ops.ts `isThroughBlock`). */
export function landingAndStopped(at: PartsAt, effect: Effect): { readonly lands: PartView[]; readonly stopped: PartView[] } {
  const out: PartView[] = [];
  const stopped: PartView[] = [];
  const walk = walkMove(at.es, at.ctx, effect);
  effect.forEach((op, i) => {
    const here = { ...at, es: walk(i) };
    if (op.op === "playsYours") out.push(...hisParts(here, op));
    else if (op.op === "if" && isThroughBlock(op.cond)) {
      const parts = partsOf(here, op.then).map((p): PartView => (p.part === "junk" ? { ...p, through: true } : p));
      if (evalCondition(here.es, op.cond, here.ctx)) out.push(...parts);
      else stopped.push(...parts);
    }
    else if (op.op === "if") out.push(...partsOf(here, evalCondition(here.es, op.cond, here.ctx) ? op.then : op.else));
    else {
      const p = partOf(here, op);
      if (p !== null) out.push(p);
      // Whoever a call brings in does something as he comes.
      if (op.op === "call" && op.upTo === undefined) out.push(...partsOf({ ...here, ctx: { source: { src: "case" }, target: null, subject: null, paired: false } }, calledDo(here.es, op, here.ctx.source)));
    }
  });
  return { lands: out, stopped };
}

/**
 * What the next cards of yours do in his hands (ops/playsYours.ts), a part for each thing: the hits, and the Block that is his.
 * Regression (a reader, 2026-12-24): in the turn before, his numbers were those of the cards on top of the draw pile, which
 * you draw yourself first, so he never did what they said.
 */
function hisParts(at: PartsAt, op: PlaysYoursOp): PartView[] {
  const { es, ctx } = at;
  if (at.after === true) return [{ part: "plays", n: op.n }];
  const actor = actorStatuses(es, ctx);
  const lands = (n: number): number => computeHit(n, actor, es.enc.player.statuses, true, factorsOf(es, actorOf(ctx)), statusTableOf(es.game));
  return hisCards(es, op.n).flatMap((uid): PartView[] => {
    if (at.now !== null && !known(at.now, uid)) return [{ part: "hit", how: at.how, hits: 1, perHit: 0, byThen: [], more: { least: 0, each: "what a card you have not seen does", unseen: true } }];
    const card = cardSaid(es.game, es.run, uid);
    return turned(es, uid, op.throws, lands).map((t): PartView =>
      t.does === "block"
        ? { part: "block", amount: t.amount, to: "self", card, uid }
        : { part: "hit", how: at.how, hits: t.times, perHit: lands(t.amount), byThen: byThen(at, actor, true), card, uid },
    );
  });
}

/** Whether you know where this card is: it lies in your window or your hand, and not somewhere in a pile. */
export const known = (now: EncSim, uid: CardUid): boolean => now.enc.piles.window.includes(uid) || now.enc.piles.hand.some((h) => h.uid === uid);

/** The same parts with every number 0: an action that does nothing now (rule 155). */
export function zeroed(parts: readonly PartView[]): PartView[] {
  return parts.map((p): PartView => {
    switch (p.part) {
      case "hit":
        return { ...p, hits: 0, perHit: 0, byThen: [] };
      case "block":
      case "mend":
        return { ...p, amount: 0 };
      case "status":
        return { ...p, stacks: 0 };
      case "arrives":
      case "call":
        return { ...p, arrivals: p.arrivals.map((a) => ({ ...a, count: 0 })) };
      case "flees":
        return { ...p, count: 0 };
      case "energy":
      case "plays":
        return { ...p, n: 0 };
      case "drinks":
      case "advance":
      case "drain":
        return { ...p, n: 0 };
      case "heal":
      case "harm":
        return { ...p, amount: 0 };
      default:
        return p;
    }
  });
}

/** The statuses of the actor whose effect this is, an enemy on the board, or null. */
function actorStatuses(es: EncSim, ctx: EffectCtx): StatusStacks | null {
  return ctx.source.src === "enemy" ? (enemyByUid(es, ctx.source.enemy)?.statuses ?? null) : null;
}

/** Hits on you as they would land: the statuses of the two read, and those that count by then. No hits, no number, but where they are still being counted (`counting`). */
function landing(at: PartsAt, amount: number, hits: number, actor: StatusStacks | null, attack: boolean, counting = false): Extract<PartView, { part: "hit" }> {
  const { es, how } = at;
  if (hits === 0 && !counting) return { part: "hit", how, hits, perHit: 0, byThen: [] };
  const perHit = computeHit(amount, actor, es.enc.player.statuses, attack, factorsOf(es, actorOf(at.ctx)), statusTableOf(es.game));
  return { part: "hit", how, hits, perHit, byThen: byThen(at, actor, attack), ...(counting ? { counting: true } : {}) };
}

function partOf(at: PartsAt, said: Op): PartView | null {
  const { es, ctx } = at;
  const op = said.op === "attack" ? attackNow(es, said, ctx) : said;
  switch (op.op) {
    case "attack":
    case "damage": {
      if (op.op === "damage" && op.target.sel === "named") return harm(at, op.amount, op.times, op.target);
      if (op.op === "damage" && op.target.sel === "self" && ctx.source.src === "enemy") {
        const him = enemyByUid(es, ctx.source.enemy);
        return him === null ? null : { ...harm(at, op.amount, op.times, { sel: "named", enemy: him.enemy }), ...(at.how === null ? {} : { how: at.how }) } as PartView;
      }
      if (op.op === "damage" && op.target.sel !== "player") return null;
      const actor = actorStatuses(es, ctx);
      // An attacker that has left the board deals nothing (attack.ts).
      if (op.op === "attack" && ctx.source.src === "enemy" && actor === null) return { part: "hit", how: at.how, hits: 0, perHit: 0, byThen: [] };
      const hits = Math.max(0, evalAmount(es, op.times, ctx));
      const base = evalAmount(es, op.amount, ctx);
      const flags = op.op === "attack" && op.flags !== undefined && op.flags.length > 0 ? { flags: [...op.flags] } : {};
      const lands = (n: number) =>
        op.op === "attack" && op.landed === true
          ? { part: "hit" as const, how: at.how, hits, perHit: n, byThen: [] }
          : landing(at, op.op === "attack" ? foeDeals(es, ctx.source, n) : n, hits, actor, isAttack(ctx.source, op.op), op.op === "attack" && op.counting === true);
      const by = at.after === true && typeof op.amount !== "number" && op.amount.per > 0 ? op.amount : null;
      const adds = by !== null && MORE.has(by.of.count);
      const more = at.after === true && op.op === "attack" && op.more !== undefined ? { more: { least: lands(base).perHit, each: op.more } } : by === null || (!adds && !ANEW.has(by.of.count)) ? {} : { more: { least: lands(adds ? base : by.base).perHit, each: `${by.per} for each ${adds ? "more " : ""}${eachPhrase({ game: es.game, combat: null }, by.of)}` } };
      // Regression (a newcomer at Fingers', 2026-12-28): with nothing left in his hand to take the blow fell from 9 to 7, and nothing said why.
      const [fixed, each] = op.op !== "attack" || typeof op.amount === "number" || op.amount.per <= 0 || "more" in more ? [0, null] : [foeDeals(es, ctx.source, op.amount.base), op.amount];
      const counts = each === null ? {} : { counts: `${fixed > 0 ? `${fixed}, and ` : ""}${each.per} for each ${eachPhrase({ game: es.game, combat: null }, each.of)}` };
      return { ...lands(base), ...flags, ...more, ...counts };
    }
    case "gainBlock": {
      const amount = selectEnemies(es, op.target, ctx).length === 0 ? 0 : Math.max(0, op.amount);
      if (op.target.sel === "named") return { part: "block", amount, to: "named", enemy: op.target.enemy, name: op.target.cast ?? enemyDef(es.game.content, op.target.enemy).name };
      return { part: "block", amount, to: op.target.sel === "self" ? "self" : op.target.sel === "allEnemies" ? "all" : "left" };
    }
    case "mend": {
      // What lands at the state its actor comes to act in: each named enemy's mend, short of its max HP.
      const n = Math.max(0, evalAmount(es, op.amount, ctx));
      const amount = selectEnemies(es, op.target, ctx).reduce((sum, uid) => {
        const e = enemyByUid(es, uid);
        return sum + (e == null ? 0 : Math.min(n, Math.max(0, e.maxHp - e.hp)));
      }, 0);
      const self = ctx.source.src === "enemy" ? (enemyByUid(es, ctx.source.enemy) ?? undefined) : undefined;
      const named = op.target.sel === "named" ? op.target.enemy : self?.enemy;
      return { part: "mend", amount, who: op.target.sel === "self" ? "self" : op.target.enemy, name: named === undefined ? "" : enemyDef(es.game.content, named).name };
    }
    case "applyStatus": {
      const on = op.target.sel === "player" ? "you" : op.target.sel === "self" ? "self" : "enemies";
      const stacks = selectUnits(es, op.target, ctx).length === 0 ? 0 : Math.max(0, evalAmount(es, op.stacks, ctx));
      return { part: "status", status: op.status, stacks, on };
    }
    case "cuff":
      return { part: "cuff", n: (es.enc.cuffs ?? 0) + 1 };
    case "summon":
      return { part: "arrives", arrivals: [{ ...arrivalOf(es.game, op.enemy, arriving(es, op), fixedCast(op.cast)), ...(op.upTo === null || op.upTo === 1 ? {} : { most: op.upTo }) }], ...(op.inPlace === true ? { himself: true as const } : {}) };
    case "flee": {
      const leaving = selectEnemies(es, op.target, ctx).length;
      const who = op.target.sel === "self" ? "self" : op.target.sel === "named" ? op.target.enemy : "all";
      return { part: "flees", who, count: leaving };
    }
    case "addJunk":
      return { part: "junk", card: op.card, name: cardDef(es.game.content, op.card).name, to: op.to };
    case "addCard":
      return { part: "card", card: op.card, name: kindSaid(es.game, op.card, op.tier ?? (op.upgraded ? 1 : 0)) };
    case "addDrunk": {
      const cap = es.game.content.tuning.drunkCap;
      const drunk = es.enc.player.drunk;
      return { part: "drinks", n: Math.min(cap, Math.max(0, drunk + op.n)) - drunk };
    }
    case "advance":
      return { part: "advance", n: advanced(es, ctx, op.n) };
    case "fill":
      return { part: "fill", n: evalAmount(es, op.n, ctx) };
    case "meter":
      return { part: "drain", n: Math.min(Math.max(0, op.n), es.enc.progress.meter?.filled ?? 0) };
    case "rewriteStep": {
      const key = stepAt(es.enc, op.step, ctx.source.src === "enemy" ? ctx.source.enemy : null);
      if (key === null) return null;
      const to = rewrittenTo(es, key, op.to, ctx.source.src === "enemy" ? ctx.source.enemy : null);
      if (to === null) return null;
      return { part: "rewrite", step: key, name: to.name, goals: goalsOf(es, to), ...("grow" in op.to ? { grows: op.to.grow } : {}), ...("grow" in op.to && op.to.back !== undefined ? { back: Math.min(op.to.back, progressSteps(es.enc.progress).find((s) => s.key === key)?.placed ?? 0), upTo: op.to.back } : {}) };
    }
    case "swapAction":
      if (op.actor.actor === "scene") return { part: "swap", actor: null, from: op.from, to: op.to };
      return { part: "swap", actor: op.actor.enemy, from: op.from, to: op.to, ...(hitsBy(es, op.actor.enemy, op.to) && !hitsBy(es, op.actor.enemy, op.from) ? { blow: true as const } : {}) };
    case "call":
      return { part: "call", arrivals: op.upTo === undefined ? calledIn(es, op) : wavesUpTo(es, op.upTo) };
    case "setFlag":
      return { part: "flag", flag: op.flag, meaning: called(strangersTo(es.game.content, es.run, es.enc.caseId), es.game.content.flags[op.flag]?.meaning ?? op.flag) };
    case "reward":
      return { part: "reward", grant: op.grant, says: grantText(es.game, op.grant) };
    case "changeIntent":
      return { part: "hesitate" };
    case "tip":
      return { part: "tip", gold: tipPays(es.game, es.run) === null ? TIP_GOLD : null };
    case "getOut":
      return { part: "getOut", paid: op.paid === true };
    case "nextEnergy":
      return { part: "energy", n: evalAmount(es, op.n, ctx) };
    case "tag": {
      const relic = nextToTag(es);
      return { part: "tag", relic, name: relic === null ? "" : relicDef(es.game.content, relic).name, leaves: relic !== null && (es.enc.tagged?.length ?? 0) + 1 >= op.of };
    }
    case "untag":
      return { part: "untag" };
    case "trade": {
      const n = tradedHealth(es, op.with);
      return n === null ? null : { part: "trade", n, name: enemyDef(es.game.content, op.with).name };
    }
    case "giveBack":
      return { part: "giveBack", n: es.enc.taken?.length ?? 0 };
    case "heal":
      return { part: "heal", amount: Math.max(0, evalAmount(es, op.amount, ctx)) };
    case "mech": {
      const by = ctx.source.src === "enemy" ? ctx.source.enemy : null;
      const n = mechEnemyOpNow(es, op, evalAmount(es, op.n, ctx), by);
      const actor = actorStatuses(es, ctx);
      const hit = by !== null && actor !== null ? mechEnemyOpHit(es, op, n, by) : null;
      if (hit === null) {
        // A word that comes to nothing as things stand is worded empty, and is no part of the move (Mechanic.enemyOp).
        const text = mechEnemyOpText(es.game, op, { n });
        return text === "" ? null : { part: "mech", by: op.id, ev: op.ev, n, text };
      }
      const lands = landing(at, foeDeals(es, ctx.source, hit.n), hit.n > 0 ? 1 : 0, actor, true);
      const text = mechEnemyOpText(es.game, op, { n, lands: lands.perHit, ...(hit.says === undefined ? {} : { says: hit.says }) });
      return hit.now ? { ...lands, text } : { part: "mech", by: op.id, ev: op.ev, n: lands.perHit, text };
    }
    default:
      // A card's or a passive's operation: no intent or case effect holds one (ops.ts OPS_ALLOWED_IN).
      return null;
  }
}

/**
 * Rule 44: the step a Rewrite puts in place of `key`'s: its `to`, or a growth of the step as it stands now (StepGrowth),
 * whose Defeat way names the acting enemy (by his cast name when he has one, rule 146). Null when the step is not in the
 * case being played.
 */
export function rewrittenTo(es: EncSim, key: StepKey, to: StepDef | StepGrowth, actor: EnemyUid | null): StepDef | null {
  if ("goals" in to) return asked(es.game, to, es.run.difficulty);
  const current = progressSteps(es.enc.progress).find((s) => s.key === key);
  if (current === undefined) return null;
  const e = actor === null ? undefined : enemyByUid(es, actor);
  return grownStep(current.def, to, e === undefined || e === null ? null : e.cast !== null ? { cast: e.cast } : e.enemy);
}

/** Whether this move of his is a blow at you. */
const hitsBy = (es: EncSim, enemy: EnemyId, move: ActionId): boolean => actionDef(enemyDef(es.game.content, enemy).pattern, move).effect.some((op) => op.op === "attack");

/**
 * A damage operation aimed at every enemy of one kind, as what each of them takes before Block, all its hits together; 0
 * with none of them on the board. A Scene's (rule 60's water) is no attack, so no status changes it; an enemy's is.
 */
function harm(at: PartsAt, amount: Amount, times: number | Amount, target: SelOf<"named">): PartView {
  const { es, ctx } = at;
  const { enemy, cast } = target;
  const [first] = selectEnemies(es, target, ctx);
  const struck = first === undefined ? null : enemyByUid(es, first);
  const attack = isAttack(ctx.source, "damage", target);
  const hit = struck === null ? 0 : computeHit(evalAmount(es, amount, ctx), actorStatuses(es, ctx), struck.statuses, attack, factorsOf(es, actorOf(ctx)), statusTableOf(es.game));
  return { part: "harm", enemy, name: cast ?? enemyDef(es.game.content, enemy).name, amount: hit * Math.max(0, evalAmount(es, times, ctx)), ...(attack && at.how !== null ? { how: at.how } : {}) };
}

/** Rules 60 to 62: the boxes an Advance fills now: only an enemy on the board that its rival names, never past the meter's size. */
function advanced(es: EncSim, ctx: EffectCtx, n: number): number {
  const meter = es.enc.progress.meter;
  const rival = caseHere(es).rival;
  if (ctx.source.src !== "enemy" || meter === null || rival === null || meter.done || n <= 0) return 0;
  const enemy = enemyByUid(es, ctx.source.enemy);
  if (enemy === null || !rival.advancedBy.includes(enemy.enemy)) return 0;
  return Math.min(meter.size, meter.filled + n) - meter.filled;
}

/**
 * Rule 47: the statuses a hit counts as it lands, where they differ from the
 * screen now: the attacker's that add to hits or make it deal less (its Grit
 * and Shaken), then yours that make you take more (your Exposed), each in the
 * table's order. The Scene's damage is no attack (rule 64), so no status
 * changes it.
 */
function byThen(at: PartsAt, actor: StatusStacks | null, attack: boolean): ByThen[] {
  if (at.now === null || !attack) return [];
  const out: ByThen[] = [];
  const table = statusTableOf(at.es.game);
  if (actor !== null && at.ctx.source.src === "enemy") {
    const before: StatusStacks | undefined = enemyByUid(at.now, at.ctx.source.enemy)?.statuses;
    if (before !== undefined) {
      for (const d of table) {
        if (d.behaviour !== "hitBonus" && d.behaviour !== "dealsLess") continue;
        const then = actor[d.id] ?? 0;
        if ((before[d.id] ?? 0) !== then) out.push({ status: d.id as StatusId, on: "it", stacks: then });
      }
    }
  }
  const now: StatusStacks = at.now.enc.player.statuses;
  const later: StatusStacks = at.es.enc.player.statuses;
  for (const id of statusKit(table).byBehaviour.takesMore) {
    const you = later[id] ?? 0;
    if ((now[id] ?? 0) !== you) out.push({ status: id as StatusId, on: "you", stacks: you });
  }
  return out;
}

/** A step's ways as data (rule 37). */
export function goalsOf(es: EncSim, def: StepDef, deeds = 0): GoalView[] {
  return def.goals.map((g): GoalView => {
    if (g.goal === "symbols") return { goal: "symbols", accepts: g.accepts, count: g.count, ...(g.worth === undefined ? {} : { worth: g.worth }) };
    if (g.goal === "deed") return { goal: "deed", says: g.says, mark: g.mark, ...(g.pic === undefined ? {} : { pic: g.pic }), enemy: "enemy" in g.deed ? g.deed.enemy : null, count: g.count, done: Math.min(g.count, deeds), missed: !deedOpen(es, g.deed) };
    const target = g.enemy;
    const cast = typeof target === "object" ? target.cast : null;
    // A cast name names its slot's enemy (rule 146).
    const enemy = typeof target === "object" ? (caseSlots(caseHere(es)).find((s) => s.cast?.cast === "fixed" && s.cast.name === target.cast)?.enemy ?? null) : target;
    const done = beatenHere(es, target);
    if (enemy === null) throw new Error(`no enemy is shown as ${cast}`);
    return { goal: "defeat", enemy, cast, done, ...(g.symbolWorth === undefined ? {} : { symbolWorth: g.symbolWorth }) };
  });
}

/** Rules 138 and 176: who a call would bring if it came now (a told wave, what its tell said, ruling 24). */
function calledIn(es: EncSim, call: Calls): ArrivalView[] {
  return calledWaves(es, call).flatMap((i) => waveArrivals(es, waveSlots(es, i), caseHere(es).waves[i]!.upTo, false));
}

/** Who a call with `upTo` brings in now, wave after wave until `n` stand; with the room full, who is next, 0 of them. */
function wavesUpTo(es: EncSim, n: number): ArrivalView[] {
  const waves = caseHere(es).waves;
  const coming = es.enc.waves.flatMap((w, i) => (w.came === 0 ? [waveArrivals(es, waveSlots(es, i), waves[i]!.upTo, false)] : []));
  const out: ArrivalView[] = [];
  let standing = es.enc.enemies.length;
  for (const wave of coming) {
    if (standing >= n) break;
    for (const a of wave) {
      const at = out.findIndex((x) => x.enemy === a.enemy);
      if (at === -1) out.push(a);
      else out[at] = arrivalOf(es.game, a.enemy, out[at]!.count + a.count);
      standing += a.count;
    }
  }
  return out.length > 0 ? out : (coming[0] ?? []).map((a) => arrivalOf(es.game, a.enemy, 0));
}

/**
 * Who a wave brings in now, by type in slot order (rules 55, 176): a slot its
 * flag leaves out brings no one, and `upTo` counts the board as it stands, or
 * an empty one when the wave comes in on a cleared room.
 */
export function waveArrivals(es: EncSim, slots: readonly Pick<EnemySlot, "enemy" | "cast" | "ifFlag" | "ifFists">[], upTo: number | undefined, cleared: boolean): ArrivalView[] {
  const standing = new Map<EnemyId, number>();
  if (!cleared) for (const e of es.enc.enemies) standing.set(e.enemy, (standing.get(e.enemy) ?? 0) + 1);
  const out: ArrivalView[] = [];
  for (const slot of slots) {
    if (!slotComes(es.run, slot)) continue;
    const now = standing.get(slot.enemy) ?? 0;
    if (upTo !== undefined && now >= upTo) continue;
    standing.set(slot.enemy, now + 1);
    const at = out.findIndex((a) => a.enemy === slot.enemy);
    if (at === -1) out.push(arrivalOf(es.game, slot.enemy, 1, fixedCast(slot.cast)));
    else out[at] = arrivalOf(es.game, slot.enemy, out[at]!.count + 1);
  }
  return out;
}
