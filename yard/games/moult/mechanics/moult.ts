// Shell, the moult, Might, limbs and the cast: the rule the whole game leans on. Shell is core's Block, kept from turn to
// turn and held to what her shell can take; Might is core's Grit. The cards say what they do in the names of kinds.ts: a
// new word is a line there and a line in DOES or COUNTS here.

import type { ActionId, CardDef, CardFace, CardUid, Effect, EffectCtx, EncSim, EnemyDef, EnemyUid, Game, Json, Mechanic, Op, Subject, UnitRef } from "../../../packages/core/src/index.ts";
import {
  addBlock, applyStatus, changeEnergy, changeStacks, dealHit, defOf, drive, emitMech, endTurn, enemyByUid, enemyDef, evalAmount, evalCondition, evalCount, fireHook, hesitate, loseBlock, opsIn, pushEffect, resume, showMove, staticsOf, toHandOrDiscard,
} from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Need, Rule, Side } from "./kinds.ts";
import { MOULT } from "./kinds.ts";
import { cardWords, lineWords } from "./words.ts";

/** What a shell holds, what she walks in wearing, the Shell that makes 1 Might, how much more a shell holds after a moult, what a moult costs. */
export const TUNING = { holds: 30, wears: 12, per: 5, grows: 5, cost: 1, limbs: 4 };

/** The id of the move a foe makes when it smells her. Every foe with a quiet move has one, and no order names it. */
export const LUNGE = "lunge" as ActionId;

/** `deep`: how many moults of Can't Keep a Thing On came before it in the same chain. */
type Event = { readonly ev: Happened; readonly n: number; readonly foe?: EnemyUid; readonly card?: CardUid; readonly seen: number; readonly deep: number };
/** So many of them follow from one Shell gained, and then she keeps it: a turn has to end. */
const DEEPEST = 4;

export type Fight = {
  /** What her shell holds; at most this from now on, once a card has said so; it may not come off until it is full. */
  holds: number; cap: number | null; strapped: boolean;
  /** Shell shed this turn, in the last moult, in the biggest and in all of the fight; moults this turn and this fight; of the turn's own, how many are used. */
  shedNow: number; shedLast: number; shedMost: number; shedFight: number; moultsNow: number; moults: number; own: number;
  /** Shell and health knocked off her since her last turn ended. */
  knocked: number; hurt: number;
  /** Limbs lost; how many of them cost no card; how many she has lost in the whole fight. */
  lost: number; spared: number; lostFight: number;
  /** The cast that lies there (0: none), and the one that stands in front of her; tied to her (1), and what she sheds goes on to it (2). */
  cast: number;
  stand: { hp: number; of: number } | null;
  roped: 0 | 1 | 2;
  /** Shell she gains straight after her next moult; for each of these, half of what she sheds and so much at least; the next hits that miss her. */
  eyes: number; eyesHalf: number[]; slip: number;
  /** The next hits that find an empty shell: it takes the hit (1), and falls on whoever threw it (2). */
  decoys: number[];
  grips: { readonly foe: EnemyUid; readonly n: number; readonly might?: true }[];
  /** What she holds on to until she plays another attack: damage at the end of each turn, and how much more each time. */
  held: { readonly foe: EnemyUid; n: number; readonly more: number; readonly card: CardUid }[];
  /** This turn, a foe whose hit costs her no health is Cracked n, once or each time. */
  elbows: { readonly n: number; readonly each: boolean; readonly card: CardUid; readonly done: EnemyUid[] }[];
  /** Foes that turned on her this turn, smelling a moult; foes busy eating, that make no move. */
  smelt: EnemyUid[]; busy: EnemyUid[];
  /** The next attack this turn happens so many times more; hits so many times more; her next attacks hit so many times more. */
  again: number; twice: number;
  milk: { readonly hits: number; attacks: number }[];
  /** Attacks played Soft this turn; how many times the card being played lands. */
  softAttacks: number; swings: number;
  /** The card being played ends her turn; her hand and her energy stay; the energy that comes with her. */
  ending: boolean; staying: boolean; carry: number;
  /** The next card costs nothing (Tilting Oil). The wedge: 0 unused, 1 foes do half this turn, 2 used. */
  oil: boolean; wedge: 0 | 1 | 2;
  /** Shell the card being played has cost her. */
  dropped: number;
  queue: Event[]; reacting: boolean; now: Event | null; deep: number;
};

const PLAYER: UnitRef = { unit: "player" };
const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
const own = (ev: Does | "fallOn", n = 1): Op => ({ op: "mech", id: MOULT, ev, n });
const s0 = (s: Fight | Json): Fight => s as unknown as Fight;
const foeUnit = (uid: EnemyUid): UnitRef => ({ unit: "enemy", uid });

const rules = (es: EncSim, of: Rule): number[] => staticsOf(es, "mech").flatMap((s) => (s.id === MOULT && s.of === of ? [s.n] : []));
export const holdsRule = (es: EncSim, of: Rule): boolean => rules(es, of).length > 0;
const sum = (es: EncSim, of: Rule): number => rules(es, of).reduce((n, x) => n + x, 0);

const foes = (es: EncSim): EnemyUid[] => es.enc.enemies.map((e) => e.uid);
const soft = (es: EncSim): boolean => es.enc.player.block === 0;
/** What her shell holds now. */
export const holdsNow = (s: Fight): number => Math.min(s.holds, s.cap ?? Infinity);

// ---- what happened, and who answers it ------------------------------------------------------------------------------

/** Keeps what happened for whoever answers it: after the words of the card being played, or at once where none is. */
function later(es: EncSim, s: Fight, ev: Happened, n = 0, about: { foe?: EnemyUid; card?: CardUid } = {}): void {
  s.queue.push({ ev, n, ...about, seen: es.enc.piles.habits.length, deep: s.deep });
  if (es.enc.piles.resolving === null) react(es, s);
}
function react(es: EncSim, s: Fight): void {
  if (s.reacting || s.queue.length === 0) return;
  s.reacting = true;
  pushEffect(es, [own("react")], SELF, null);
}
function answer(es: EncSim, s: Fight): void {
  const next = s.queue.shift();
  s.now = next ?? null;
  s.deep = next?.deep ?? 0;
  if (next === undefined) {
    s.reacting = false;
    return;
  }
  pushEffect(es, [own("react")], SELF, null);
  const subject: Subject | undefined = next.foe !== undefined ? { subj: "enemy", uid: next.foe } : next.card !== undefined ? { subj: "card", uid: next.card } : undefined;
  const { habits } = es.enc.piles;
  fireHook(es, { on: "mech", id: MOULT, ev: next.ev, ...(subject === undefined ? {} : { subject }) }, (by) => by.src !== "habit" || habits.indexOf(by.card) < next.seen);
}

// ---- the moult ------------------------------------------------------------------------------------------------------

/** The Might that `n` Shell shed is worth, at 1 for every `per`. */
const worth = (es: EncSim, n: number, per: number = TUNING.per): number => Math.floor(n / per) * Math.max(1, ...rules(es, "rate"));
/** The Might a moult of `n` Shell gives now. */
export function mightOf(es: EncSim, s: Fight, n: number, per: number = TUNING.per): number {
  return s.moults === 0 && holdsRule(es, "borrowed") ? 0 : worth(es, n, per);
}

const attacks = (def: EnemyDef, action: ActionId): boolean => {
  const move = def.pattern.actions.find((a) => a.id === action);
  return move !== undefined && opsIn(move.effect).some((op) => op.op === "attack");
};
const fightOf = (es: EncSim): Fight | null => (es.enc.mech?.[MOULT] as unknown as Fight | undefined) ?? null;
/** The foes that would drop what they are about to do and go for her. One that is busy eating comes too. */
function turners(es: EncSim): EnemyUid[] {
  const busy = fightOf(es)?.busy ?? [];
  return es.enc.enemies.flatMap((e) => {
    const def = enemyDef(es.game.content, e.enemy);
    const i = e.intent;
    if (i === null) return [];
    if (i.hesitate) return busy.includes(e.uid) ? [e.uid] : [];
    return attacks(def, i.action) || !def.pattern.actions.some((a) => a.id === LUNGE) ? [] : [e.uid];
  });
}
/** The foes that would do so if she moulted now. */
export const smellers = (es: EncSim): EnemyUid[] => (holdsRule(es, "unsmelt") ? [] : turners(es));
function turn(es: EncSim, s: Fight, uids: readonly EnemyUid[], says: string): void {
  for (const uid of uids) {
    const def = enemyDef(es.game.content, enemyByUid(es, uid)!.enemy);
    s.busy = s.busy.filter((x) => x !== uid);
    resume(es, uid);
    if (def.pattern.actions.some((a) => a.id === LUNGE) && !attacks(def, enemyByUid(es, uid)!.intent!.action)) showMove(es, uid, LUNGE);
    s.smelt.push(uid);
    emitMech(es, MOULT, "smelt", 1, () => `${def.name} ${says}`, { foe: uid });
  }
}

/** A shell she has left lies there, and the one before it is gone or inside it; or it goes on to the one tied to her. */
function layCast(es: EncSim, s: Fight, n: number): void {
  if (n <= 0) return;
  if (s.roped === 2 && s.stand !== null) {
    s.stand = { hp: s.stand.hp + n, of: s.stand.of + n };
    return;
  }
  const had = s.cast, nests = holdsRule(es, "nest");
  s.cast = n + (nests ? had : 0);
  if (had > 0 && !nests) later(es, s, "gone");
}
/** The cast that lies there is used up. */
function castGone(es: EncSim, s: Fight): number {
  const had = s.cast;
  s.cast = 0;
  if (had > 0) later(es, s, "gone");
  return had;
}

/** The Shell she gains straight after a moult of `shed`. */
const eyesOf = (s: Fight, shed: number): number => s.eyes + s.eyesHalf.reduce((n, least) => n + Math.max(least, Math.floor(shed / 2)), 0);

function moult(es: EncSim, s: Fight, per: number = TUNING.per): void {
  const shed = es.enc.player.block;
  const might = mightOf(es, s, shed, per);
  const back = s.lost;
  loseBlock(es, PLAYER, shed - Math.min(shed, sum(es, "keeps")));
  s.shedLast = shed;
  s.shedNow += shed;
  s.shedFight += shed;
  s.shedMost = Math.max(s.shedMost, shed);
  layCast(es, s, shed);
  s.moultsNow += 1;
  s.moults += 1;
  s.holds += TUNING.grows;
  s.lost = 0;
  if (holdsRule(es, "oil")) s.oil = true;
  emitMech(es, MOULT, "moult", shed, () => (might > 0 ? `She climbs out. ${shed} Shell off, ${might} Might.` : `She climbs out. ${shed} Shell off.`));
  if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
  if (back > 0) for (const attacks of rules(es, "milk")) s.milk.push({ hits: back, attacks });
  const after = eyesOf(s, shed);
  s.eyes = 0;
  s.eyesHalf = [];
  if (after > 0) addBlock(es, PLAYER, after, SELF.source);
  for (const uid of es.enc.piles.discard.filter((c) => sideOf(es, c).returns === true)) if (es.enc.piles.hand.length < es.game.content.economy.handCap) toHandOrDiscard(es, uid);
  turn(es, s, smellers(es), "smells it.");
  later(es, s, "moulted", shed);
  for (let k = 0; k < back; k++) later(es, s, "regrown", 1);
}

/** The turn's own moults she has left, and what one costs now. */
export const ownMoults = (es: EncSim, s: Fight): number => 1 + sum(es, "moults") - s.own;
export const moultCost = (es: EncSim): number => (holdsRule(es, "freeMoult") ? 0 : TUNING.cost);

/** Why nothing can make her moult now, or null. */
function whyStuck(es: EncSim, s: Fight): string | null {
  if (soft(es)) return "You have no Shell to climb out of.";
  return s.strapped ? "You cannot moult until your shell is full." : null;
}
function whyNotMoult(es: EncSim, s: Fight): string | null {
  const stuck = whyStuck(es, s);
  if (stuck !== null) return stuck;
  if (ownMoults(es, s) <= 0) return "You have moulted this turn.";
  if (es.enc.player.energy < moultCost(es)) return `A moult costs ${moultCost(es)} energy.`;
  return null;
}

// ---- limbs, the cast ------------------------------------------------------------------------------------------------

const limbsOf = (s: Fight): number => TUNING.limbs - s.lost;
function loseLimb(es: EncSim, s: Fight, foe: EnemyUid | null = null): void {
  if (limbsOf(s) <= 1) return;
  s.lost += 1;
  s.lostFight += 1;
  if (s.spared < sum(es, "spare")) s.spared += 1;
  emitMech(es, MOULT, "limb", 1, () => "A limb is gone.");
  later(es, s, "limb", 1, foe === null ? {} : { foe });
  later(es, s, "gone");
}
/** Cards fewer she draws for the limbs she lacks. */
const missing = (s: Fight): number => Math.max(0, s.lost - s.spared);

/** It eats, and makes no move this turn. */
function busy(es: EncSim, s: Fight, uid: EnemyUid): void {
  hesitate(es, uid);
  if (!s.busy.includes(uid)) s.busy.push(uid);
  emitMech(es, MOULT, "busy", 1, () => null, { foe: uid });
}
const blowOf = (es: EncSim, foe: EnemyUid): number => evalCount(es, { count: "blow", target: { sel: "chosen" } }, { ...SELF, target: foe });

/** Damage to what stands in front of her; what goes on to her. */
function onCast(es: EncSim, s: Fight, amount: number): number {
  if (s.stand === null) return amount;
  const took = Math.min(s.stand.hp, amount);
  s.stand.hp -= took;
  emitMech(es, MOULT, "castHit", took, () => `The cast takes ${took}.`);
  if (s.stand.hp > 0) return 0;
  s.stand = null;
  s.roped = 0;
  emitMech(es, MOULT, "castBroken", 1, () => "The cast goes to pieces.");
  later(es, s, "castBroken");
  later(es, s, "gone");
  return holdsRule(es, "stout") ? 0 : amount - took;
}

// ---- what a card's own words do -------------------------------------------------------------------------------------

/** The foe a word is aimed at: the card's, or the one the trigger is about. */
const aimOf = (es: EncSim, ctx: EffectCtx): EnemyUid | null => {
  const uid = ctx.target ?? (ctx.subject?.subj === "enemy" ? ctx.subject.uid : null);
  return uid !== null && enemyByUid(es, uid) !== null ? uid : null;
};

/** A blow of hers beside a card's own: her Might and its marks count. */
const blow = (es: EncSim, ctx: EffectCtx, foe: EnemyUid, n: number): void => void dealHit(es, ctx.source, PLAYER, foeUnit(foe), n, true);
const cardOf = (ctx: EffectCtx): CardUid | null => (ctx.source.src === "card" ? ctx.source.card : null);

const DOES: { readonly [K in Does | "fallOn"]: (es: EncSim, s: Fight, n: number, ctx: EffectCtx) => void } = {
  moult: (es, s) => void (whyStuck(es, s) === null && moult(es, s)),
  moultAt: (es, s, n) => void (whyStuck(es, s) === null && moult(es, s, n)),
  moultAgain(es, s, n) {
    if (s.deep >= DEEPEST || whyStuck(es, s) !== null) return;
    s.deep += 1;
    moult(es, s, n);
  },
  shedHalf(es, s, n) {
    const shed = loseBlock(es, PLAYER, Math.floor(es.enc.player.block / 2));
    const might = worth(es, shed, n);
    s.shedNow += shed;
    s.shedFight += shed;
    if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
  },
  eyes: (_es, s, n) => void (s.eyes += n),
  eyesHalf: (_es, s, n) => void s.eyesHalf.push(n),
  decoy: (_es, s, n) => void s.decoys.push(n),
  holds: (es, s, n) => { s.holds = Math.max(0, s.holds + n); trim(es, s); },
  holdsAtMost: (es, s, n) => { s.cap = Math.min(s.cap ?? n, n); trim(es, s); },
  straps(es, s, n) {
    s.holds *= n;
    s.strapped = true;
    fills(es, s);
  },
  strip: (es, s, n) => void (s.dropped += loseBlock(es, PLAYER, n)),
  stripAll: (es, s) => void (s.dropped += loseBlock(es, PLAYER, es.enc.player.block)),
  dropCast: (es, s) => layCast(es, s, s.dropped),
  buckram: (es, _s, n) => addBlock(es, PLAYER, soft(es) ? 9 : n, SELF.source),
  slip: (_es, s, n) => void (s.slip += n),
  elbow: (_es, s, n, ctx) => void s.elbows.push({ n, each: false, card: cardOf(ctx)!, done: [] }),
  elbowEach: (_es, s, n, ctx) => void s.elbows.push({ n, each: true, card: cardOf(ctx)!, done: [] }),
  limb: (es, s, n, ctx) => { for (let k = 0; k < n; k++) loseLimb(es, s, aimOf(es, ctx)); },
  regrow(es, s, n) {
    for (let k = 0; k < n && s.lost > 0; k++) {
      s.lost -= 1;
      later(es, s, "regrown", 1);
    }
  },
  grip: (es, s, n, ctx) => shut(es, s, n, ctx),
  gripMight: (es, s, n, ctx) => shut(es, s, n, ctx, true),
  hold(es, s, n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.held.push({ foe, n, more: 0, card: cardOf(ctx)! }); },
  holdMore(es, s, n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.held.push({ foe, n: 2 * n, more: n, card: cardOf(ctx)! }); },
  stand(es, s, n) {
    if (s.cast <= 0) return;
    const hp = Math.max(1, Math.floor(s.cast * n));
    s.stand = s.stand === null ? { hp, of: hp } : { hp: s.stand.hp + hp, of: s.stand.of + hp };
    s.cast = 0;
    emitMech(es, MOULT, "stood", hp, () => `The cast stands in front of her, ${hp} Shell in it.`);
  },
  rope: (_es, s, n) => { if (s.stand !== null) s.roped = Math.max(s.roped, n) as 1 | 2; },
  topple(es, s, n, ctx) {
    if (s.stand === null) return;
    const falls = Math.floor(s.stand.hp * n);
    s.stand = null;
    s.roped = 0;
    emitMech(es, MOULT, "toppled", falls, () => "Over it goes.");
    for (let k = 0; k < s.swings; k++) for (const uid of foes(es)) dealHit(es, ctx.source, PLAYER, foeUnit(uid), falls, ctx.source.src === "card" && ctx.source.attack);
    later(es, s, "toppled", falls);
    later(es, s, "gone");
  },
  eat(es, s) {
    const ate = castGone(es, s);
    if (ate <= 0) return;
    emitMech(es, MOULT, "ate", ate, () => "She eats it.");
    later(es, s, "ate", ate);
  },
  wear: (es, s) => addBlock(es, PLAYER, castGone(es, s), SELF.source),
  wearKeep: (es, s) => addBlock(es, PLAYER, s.cast, SELF.source),
  chip(es, s, n) { if (s.cast > n) s.cast -= n; else castGone(es, s); },
  prop: (_es, s, n) => void (s.stand !== null && (s.stand = { hp: s.stand.hp + n, of: Math.max(s.stand.of, s.stand.hp + n) })),
  bait(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) { castGone(es, s); busy(es, s, foe); } },
  baitHurt(es, s, _n, ctx) {
    const foe = aimOf(es, ctx);
    if (foe === null) return;
    const had = castGone(es, s);
    busy(es, s, foe);
    dealHit(es, ctx.source, PLAYER, foeUnit(foe), Math.floor(had / 2), false);
  },
  feed(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) { loseLimb(es, s, foe); busy(es, s, foe); } },
  feedAll(es, s) {
    for (const foe of foes(es).sort((a, b) => blowOf(es, b) - blowOf(es, a))) {
      if (limbsOf(s) <= 1) return;
      loseLimb(es, s, foe);
      busy(es, s, foe);
    }
  },
  pierce: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null) through(es, to, n, ctx); },
  pierceAll: (es, _s, n, ctx) => foes(es).forEach((uid) => through(es, uid, n, ctx)),
  hitBack: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null) blow(es, ctx, to, n); },
  jab: (es, _s, n, ctx) => { const to = aimOf(es, ctx) ?? foes(es)[0]; if (to !== undefined) blow(es, ctx, to, n); },
  jabAll: (es, _s, n, ctx) => foes(es).forEach((uid) => blow(es, ctx, uid, n)),
  smell: (es, s) => turn(es, s, turners(es), "goes for you."),
  again: (_es, s, n) => void (s.again += n),
  twice: (_es, s, n) => void (s.twice += n),
  mightGone: (es) => changeStacks(es, PLAYER, "grit", -es.enc.player.statuses.grit),
  mightHalf: (es) => changeStacks(es, PLAYER, "grit", -Math.ceil(es.enc.player.statuses.grit / 2)),
  fetch(es, _s, _n, ctx) {
    const card = cardOf(ctx), { piles } = es.enc;
    if (card !== null && piles.hand.length < es.game.content.economy.handCap && [...piles.discard, ...piles.unseen, ...piles.window].includes(card)) toHandOrDiscard(es, card);
  },
  endTurn: (_es, s) => { s.ending = true; s.staying = true; },
  fallOn: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null) dealHit(es, SELF.source, PLAYER, foeUnit(to), n, false); },
  react: (es, s) => answer(es, s),
};
function shut(es: EncSim, s: Fight, n: number, ctx: EffectCtx, might = false): void {
  const foe = aimOf(es, ctx) ?? foes(es)[0];
  if (foe !== undefined) s.grips.push({ foe, n, ...(might ? { might } : {}) });
}

/** A blow of hers that goes past Shell: the hit as her Might and its marks make it, with the foe's Shell stepped round. */
function through(es: EncSim, uid: EnemyUid, n: number, ctx: EffectCtx): void {
  const e = enemyByUid(es, uid);
  if (e === null) return;
  const shell = e.block;
  e.block = 0;
  dealHit(es, ctx.source, PLAYER, { unit: "enemy", uid }, n, ctx.source.src === "card");
  const still = enemyByUid(es, uid);
  if (still !== null) still.block += shell;
}

/** Shell over what her shell holds now is gone. */
function trim(es: EncSim, s: Fight): void {
  const over = es.enc.player.block - holdsNow(s);
  if (over > 0) loseBlock(es, PLAYER, over);
  fills(es, s);
}
/** A shell let out to its last hole can come off once it is full. */
function fills(es: EncSim, s: Fight): void {
  if (es.enc.player.block >= holdsNow(s)) s.strapped = false;
}

const COUNTS: { readonly [K in CountOf]: (es: EncSim, s: Fight, ctx: EffectCtx) => number } = {
  might: (es) => es.enc.player.statuses.grit,
  holds: (_es, s) => holdsNow(s),
  room: (es, s) => Math.max(0, holdsNow(s) - es.enc.player.block),
  shedNow: (_es, s) => s.shedNow,
  shedLast: (_es, s) => s.shedLast,
  shedMost: (_es, s) => s.shedMost,
  shedFight: (_es, s) => s.shedFight,
  dropped: (_es, s) => s.dropped,
  droppedFives: (_es, s) => Math.floor(s.dropped / 5),
  droppedHalfAgain: (_es, s) => Math.floor(1.5 * s.dropped),
  stretch: (_es, s) => Math.floor(s.shedNow / 6),
  stretchFar: (_es, s) => Math.floor((s.shedNow + s.knocked) / 6),
  knocked: (_es, s) => s.knocked,
  knockedAll: (_es, s) => s.knocked + s.hurt,
  halfWorn: (es) => Math.floor(es.enc.player.block / 2),
  moultsNow: (_es, s) => s.moultsNow,
  moults: (_es, s) => s.moults,
  moulted: (_es, s) => (s.moultsNow > 0 ? 1 : 0),
  limbsLost: (_es, s) => s.lost,
  limbsLeft: (_es, s) => limbsOf(s),
  limbsFight: (_es, s) => limbsOf(s) + s.lostFight,
  already: (_es, s) => (s.lost > 1 ? 1 : 0),
  cast: (_es, s) => s.cast,
  castTens: (_es, s) => Math.floor(s.cast / 10),
  castHalf: (_es, s) => Math.floor(s.cast / 2),
  standing: (_es, s) => s.stand?.hp ?? 0,
  anyCast: (_es, s) => (s.cast > 0 || s.stand !== null ? 1 : 0),
  soft: (es) => (soft(es) ? 1 : 0),
  shelled: (es) => (soft(es) ? 0 : 1),
  slips: (_es, s) => s.slip,
  grips: (_es, s) => s.grips.length,
  coming: (es) => foes(es).reduce((n, uid) => n + blowOf(es, uid), 0),
  hitsComing: (es, _s, ctx) => evalCount(es, { count: "blows" }, ctx),
  aimCracked: (es, _s, ctx) => ((ctx.target === null ? null : enemyByUid(es, ctx.target))?.statuses.exposed ?? 0) > 0 ? 1 : 0,
  numb: (es) => es.enc.player.statuses.shaken,
  mightAtThree: (es, s) => (whyStuck(es, s) === null ? mightOf(es, s, es.enc.player.block, 3) : 0),
  halfAtFive: (es) => worth(es, Math.floor(es.enc.player.block / 2)),
  halfAtThree: (es) => worth(es, Math.floor(es.enc.player.block / 2), 3),
  came: (_es, s) => s.now?.n ?? 0,
};

// ---- the cards' own data --------------------------------------------------------------------------------------------

const sideOf = (es: EncSim, card: CardUid): Side => {
  const def: CardDef = defOf(es.game, es.run, card);
  if (def.type === "junk") return {};
  return (def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0] ?? {};
};
const cardCtx = (card: CardUid): EffectCtx => ({ source: { src: "card", card, attack: false }, target: null, subject: null, paired: false });
const met = (es: EncSim, need: Need, card: CardUid): boolean => evalCondition(es, need.is, cardCtx(card));

function costLess(es: EncSim, s: Fight, card: CardUid, face: CardFace): number {
  if (s.oil) return face.cost;
  const { less } = sideOf(es, card);
  const mine = less === undefined ? 0 : "by" in less ? evalAmount(es, less.by, cardCtx(card)) : evalCondition(es, less.free, cardCtx(card)) ? face.cost : 0;
  if (!soft(es) || defOf(es.game, es.run, card).type !== "attack") return mine;
  return mine + (s.softAttacks === 0 && holdsRule(es, "softFree") ? face.cost : sum(es, "softCheap"));
}

/** How many times more a hit of the attack she plays next lands. */
const moreHits = (s: Fight): number => (s.roped > 0 && s.stand !== null ? 1 : 0) + s.twice + s.milk.reduce((n, m) => n + m.hits, 0);
/** What the next attack does beside its own words, for the card to say in the hand. */
export const nextAttack = (es: EncSim): { readonly happens: number; readonly hits: number } => { const s = fightOf(es); return s === null ? { happens: 1, hits: 1 } : { happens: 1 + s.again, hits: 1 + moreHits(s) }; };
/** An effect whose blows each land `hits` times, and which all happens `whole` times, step by step: the second of each is as big as the first. */
function echo(effect: Effect, whole: number, hits: number): Effect {
  return effect.flatMap((op): Op[] => {
    const one: Op[] =
      op.op === "damage" || (op.op === "mech" && (op.ev === "pierce" || op.ev === "pierceAll")) ? Array.from({ length: hits }, () => op)
        : op.op === "if" ? [{ ...op, then: echo(op.then, 1, hits), else: echo(op.else, 1, hits) }] : op.op === "repeat" ? [{ ...op, effect: echo(op.effect, 1, hits) }] : [op];
    return Array.from({ length: whole }, () => one).flat();
  });
}

// ---- the module -----------------------------------------------------------------------------------------------------

/** What the fight's page shows of it (client). */
export type MoultView = {
  readonly holds: number; readonly shell: number; readonly soft: boolean;
  /** The turn's own moult: why it cannot be done now, or null; what it costs; what it would give; who would smell it. */
  readonly moult: { readonly why: string | null; readonly cost: number; readonly might: number; readonly left: number; readonly smells: readonly EnemyUid[]; readonly after: number };
  readonly limbs: number; readonly lost: number; readonly fewer: number;
  readonly cast: number; readonly stand: { readonly hp: number; readonly of: number } | null;
  readonly eyes: number; readonly slip: number; readonly grips: readonly { readonly foe: EnemyUid; readonly n: number }[];
  readonly moults: number; readonly moultsNow: number; readonly shedMost: number; readonly smelt: readonly EnemyUid[]; readonly halved: boolean;
  /** What waits for something to happen: hits that will find an empty shell; what she holds on to, and what it does as the turn ends. */
  readonly decoys: number; readonly held: readonly { readonly foe: EnemyUid; readonly n: number }[];
  /** The next attack happens so many times, each of its hits so often. A standing cast is tied to her. */
  readonly next: { readonly happens: number; readonly hits: number }; readonly roped: boolean;
  readonly busy: readonly EnemyUid[]; readonly strapped: boolean;
};
export const viewOf = (enc: { readonly mech?: Readonly<Record<string, Json>> | undefined }): MoultView | null => (enc.mech?.[MOULT] as unknown as MoultView | undefined) ?? null;

export const RULES = [
  { id: "moult.shell", text: `What is left of your Shell stays on from turn to turn. A shell holds ${TUNING.holds}; what goes over is lost.` },
  { id: "moult.moult", text: `Once a turn, for ${TUNING.cost} energy, moult: shed all your Shell. Gain 1 Might for every ${TUNING.per} Shell shed, your shell holds ${TUNING.grows} more, and lost limbs grow back.` },
  { id: "moult.smell", text: "Foes smell a moult. One that was going to do anything but attack goes for you instead." },
  { id: "moult.limb", text: "Each limb you have lost is one card fewer drawn each turn. You have four and can lose three." },
  { id: "moult.cast", text: "The cast is the last shell you shed. It lies there until a card uses it. A standing cast takes the hits before you do." },
] as const;

const PAYLOAD = "moult";
const options = (): readonly string[] => [""];

const mechanic: Mechanic<Fight & Json> = {
  id: MOULT, role: "defining", secondWay: false, writes: ["statuses", "block", "hp", "energy"], tuning: {}, rules: RULES, check: () => [],
  init: (es) => ({
    holds: TUNING.holds + sum(es, "holds"), cap: null, strapped: false,
    shedNow: 0, shedLast: 0, shedMost: 0, shedFight: 0, moultsNow: 0, moults: 0, own: 0, knocked: 0, hurt: 0, lost: 0, spared: 0, lostFight: 0,
    cast: 0, stand: null, roped: 0, eyes: 0, eyesHalf: [], slip: 0, decoys: [], grips: [], held: [], elbows: [], smelt: [], busy: [],
    again: 0, twice: 0, milk: [], softAttacks: 0, swings: 1, ending: false, staying: false, carry: 0,
    oil: false, wedge: 0, dropped: 0, queue: [], reacting: false, now: null, deep: 0,
  } satisfies Fight) as unknown as Fight & Json,
  acts: {
    menu: (es, s) => (whyNotMoult(es, s) === null ? [PAYLOAD] : []),
    problem: (es, s, payload) => (payload === PAYLOAD ? whyNotMoult(es, s) : "There is no such thing to do."),
    name: (es, s) => `moult: ${es.enc.player.block} Shell for ${mightOf(es, s, es.enc.player.block)} Might`,
    apply(es, s) {
      s.own += 1;
      changeEnergy(es, -moultCost(es));
      moult(es, s);
    },
    play: true,
  },
  ownOp: { apply: (es, s, ev, n, ctx) => (DOES[ev as Does](es, s, n, ctx), true), text: (ev) => ev },
  counter: (es, s, of, ctx) => COUNTS[of as CountOf](es, s, ctx),
  costLess: (es, s, card, face) => costLess(es, s, card, face),
  canPlay: (es, s, card) => {
    const { needs, limb, moults } = sideOf(es, card);
    if (limb === true && limbsOf(s) <= 1) return "You have no limb to spare.";
    const stuck = moults === true ? whyStuck(es, s) : null;
    return stuck ?? (needs === undefined || met(es, needs, card) ? null : needs.why);
  },
  cardText: cardWords,
  lines: { text: lineWords },
  keepsBlock: (es) => es.enc.player.block,
  keepsHand: (es, s) => (s.staying ? es.enc.piles.hand.map((h) => h.uid) : []),
  draw: (_es, s, chassis) => Math.max(1, chassis - missing(s)),
  foes: {
    traits: (_es, s, foe) => (s.busy.includes(foe) ? [{ id: "busy", name: "Eating", says: "It is eating and makes no move this turn. A moult calls it off." }] : []),
  },
  beforeBlock(es, s, hit) {
    if (!hit.attack) return { pass: hit.amount, block: true };
    const from = hit.source.src === "enemy" ? hit.source.enemy : null;
    const foe = from === null ? undefined : { foe: from };
    let amount = hit.amount + (soft(es) ? sum(es, "softHurt") : 0);
    if (s.wedge === 1) amount = Math.floor(amount / 2);
    const barely = Math.max(0, ...rules(es, "barely"));
    if (barely > 0 && amount <= es.enc.player.statuses.grit) {
      emitMech(es, MOULT, "barely", amount, () => "She barely felt it.", foe);
      if (barely === 1 || from === null) return { pass: 0, block: true, amount: 0 };
      later(es, s, "shrugged", amount, foe);
      return { pass: amount, block: true, to: from };
    }
    if (s.slip > 0) {
      s.slip -= 1;
      emitMech(es, MOULT, "missed", amount, () => "It misses.", foe);
      later(es, s, "missed", amount, foe);
      return { pass: 0, block: true, amount: 0 };
    }
    const pass = onCast(es, s, amount);
    if (pass > 0 && s.decoys.length > 0 && whyStuck(es, s) === null) {
      const falls = s.decoys.shift() === 2;
      const shed = es.enc.player.block;
      moult(es, s);
      emitMech(es, MOULT, "decoy", pass, () => "It has hold of an empty shell.", foe);
      if (!falls || from === null) DOES.chip(es, s, pass, SELF);
      else {
        castGone(es, s);
        pushEffect(es, [own("fallOn", shed)], { ...SELF, subject: { subj: "enemy", uid: from } }, null);
      }
      return { pass: 0, block: true, amount };
    }
    return { pass, block: true, amount };
  },
  afterHit(es, s, hit) {
    const from = hit.source.src === "enemy" ? hit.source.enemy : null;
    const foe = from === null ? {} : { foe: from };
    const absorbed = hit.absorbed ?? 0, lost = hit.lost ?? 0;
    s.knocked += absorbed;
    s.hurt += lost;
    if (absorbed > 0 && holdsRule(es, "nestKnocked")) s.cast += absorbed;
    if (absorbed > 0 && soft(es)) later(es, s, "broken", absorbed, foe);
    if (lost > 0) later(es, s, "hurt", lost, foe);
    if (!hit.attack || from === null || lost > 0) return;
    later(es, s, "shrugged", 0, foe);
    for (const e of s.elbows) {
      if (!e.each && e.done.includes(from)) continue;
      e.done.push(from);
      applyStatus(es, foeUnit(from), "exposed", e.n, { ...SELF, source: { src: "card", card: e.card, attack: false } });
    }
  },
  foeFell(_es, s, foe) {
    s.grips = s.grips.filter((g) => g.foe !== foe.uid);
    s.held = s.held.filter((h) => h.foe !== foe.uid);
  },
  playing(es, s, card, _cost, effect: Effect) {
    s.oil = false;
    if (defOf(es.game, es.run, card).type !== "attack") return effect;
    const whole = 1 + s.again, hits = 1 + moreHits(s);
    if (soft(es)) s.softAttacks += 1;
    Object.assign(s, { again: 0, twice: 0, swings: whole * hits });
    for (const m of s.milk) m.attacks -= 1;
    s.milk = s.milk.filter((m) => m.attacks > 0);
    return whole * hits === 1 ? effect : echo(effect, whole, hits);
  },
  hooks: {
    turnStart(es, s) {
      Object.assign(s, { shedNow: 0, moultsNow: 0, own: 0, smelt: [], busy: [], elbows: [], again: 0, twice: 0, softAttacks: 0, staying: false, oil: false, dropped: 0, wedge: s.wedge === 1 ? 2 : s.wedge });
      if (es.enc.turn === 1) addBlock(es, PLAYER, TUNING.wears, SELF.source);
    },
    afterDraw(es, s) {
      if (s.carry > 0) changeEnergy(es, s.carry);
      s.carry = 0;
    },
    blockComing(es, s, n) {
      const room = Math.max(0, holdsNow(s) - es.enc.player.block);
      if (n > room) later(es, s, "over", n - room);
      return Math.min(n, room);
    },
    blockGained(es, s, n) {
      fills(es, s);
      later(es, s, "shell", n);
    },
    cardExhausted: (es, s) => later(es, s, "gone"),
    cardPlayed(es, s, card) {
      Object.assign(s, { dropped: 0, swings: 1 });
      if (defOf(es.game, es.run, card).type === "attack") s.held = [];
    },
    cardDone(es, s) {
      react(es, s);
      if (!s.ending) return;
      s.ending = false;
      drive(es);
      if (es.enc.outcome !== null || es.enc.pending !== null) return;
      // The turn's end is told beside the card and not inside it, as the End turn button's is.
      es.log.close();
      endTurn(es, "");
      es.log.open("play", "");
    },
    turnEnd(es, s) {
      Object.assign(s, { knocked: 0, hurt: 0, carry: s.staying ? es.enc.player.energy : 0 });
      if (soft(es) && s.wedge === 0 && holdsRule(es, "wedge")) {
        s.wedge = 1;
        emitMech(es, MOULT, "wedge", 1, () => "The wedge goes under the door.");
      }
      for (const { foe, n, might } of [...s.grips]) {
        if (es.enc.outcome !== null) return;
        const to = enemyByUid(es, foe);
        if (to === null) continue;
        emitMech(es, MOULT, "pinch", n, () => null, { foe });
        dealHit(es, SELF.source, PLAYER, foeUnit(foe), n, might === true);
      }
      for (const h of [...s.held]) {
        if (es.enc.outcome !== null) return;
        if (enemyByUid(es, h.foe) === null) continue;
        emitMech(es, MOULT, "pinch", h.n, () => null, { foe: h.foe });
        dealHit(es, { src: "card", card: h.card, attack: true }, PLAYER, foeUnit(h.foe), h.n, true);
        h.n += h.more;
      }
      fireHook(es, { on: "mech", id: MOULT, ev: "dusk" satisfies Happened });
      drive(es);
      fireHook(es, { on: "turnEnd" });
      drive(es);
    },
  },
  value: (es, s) => leftStanding(es, s0(s)),
  wonValue: () => 0,
  turnsLeft: (es) => Math.min(6, Math.max(1, es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0) / ([20, 38, 65][es.run.act - 1] ?? 65))),
  observe: (es, s): Json => ({
    holds: holdsNow(s), shell: es.enc.player.block, soft: soft(es),
    moult: { why: whyNotMoult(es, s), cost: moultCost(es), might: mightOf(es, s, es.enc.player.block), left: ownMoults(es, s), smells: smellers(es), after: Math.min(es.enc.player.block, sum(es, "keeps")) + eyesOf(s, es.enc.player.block) },
    limbs: limbsOf(s), lost: s.lost, fewer: missing(s), cast: s.cast, stand: s.stand, eyes: eyesOf(s, es.enc.player.block), slip: s.slip, grips: s.grips,
    moults: s.moults, moultsNow: s.moultsNow, shedMost: s.shedMost, smelt: s.smelt, halved: s.wedge === 1,
    decoys: s.decoys.length, held: s.held.map(({ foe, n }) => ({ foe, n })), next: { happens: 1 + s.again, hits: 1 + moreHits(s) }, roped: s.roped > 0, busy: s.busy, strapped: s.strapped,
  } satisfies MoultView) as unknown as Json,
  narrate: (view) => {
    const v = view as unknown as MoultView;
    return [
      `Shell ${v.shell} of ${v.holds}${v.lost > 0 ? `, ${v.lost} ${v.lost === 1 ? "limb" : "limbs"} lost` : ""}${v.cast > 0 ? `, a cast of ${v.cast} lies there` : ""}${v.stand === null ? "" : `, a cast stands in front with ${v.stand.hp}`}${v.slip > 0 ? `, the next ${v.slip} hits miss` : ""}`,
      v.moult.why ?? `A moult now: ${v.moult.might} Might for ${v.shell} Shell${v.moult.smells.length > 0 ? `; ${v.moult.smells.length} will smell it` : ""}`,
    ];
  },
  counts: [
    { id: "holds", name: "Shell", on: "fight", says: RULES[0].text, read: (es: EncSim) => es.enc.player.block, set: (es: EncSim, _s: Json, n: number) => void (es.enc.player.block = n), claims: { raisedBy: ["card"], loweredBy: ["turn", "card"], does: [{ move: "guards", when: "foes" }] } },
  ],
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options, reorder: true },
    problem: (_es, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."),
    name: () => "end turn",
  },
};

/**
 * What a turn that has ended leaves standing, in health, for the players that measure the game: the Shell she still wears
 * (worth most of what it will stop), a standing cast, limbs she lacks, what her shell holds, hits that will miss and
 * limbs that hold on. Core counts the health, the foes and her Might, of which a long fight makes more.
 */
function leftStanding(es: EncSim, s: Fight): number {
  if (es.enc.outcome !== null) return 0;
  const left = es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0);
  const turns = Math.min(5, Math.max(0.5, left / ([20, 38, 65][es.run.act - 1] ?? 65)));
  const shell = es.enc.player.block;
  return (
    0.75 * Math.min(shell, 18 * es.run.act) + 0.35 * Math.max(0, shell - 18 * es.run.act) + 0.6 * (s.stand?.hp ?? 0) - 3 * missing(s) * Math.min(2, turns)
    + 0.05 * holdsNow(s) + 0.35 * (s.eyes + 14 * s.eyesHalf.length) + 6 * Math.min(3, s.slip) + 8 * s.decoys.length + s.held.reduce((n, h) => n + 0.7 * (h.n + es.enc.player.statuses.grit) * turns, 0) + s.grips.reduce((n, g) => n + 0.6 * g.n * turns, 0) + es.enc.player.statuses.grit * (1.1 * turns - 1) + (s.cast > 0 ? 0.04 * s.cast : 0)
  );
}

export const moultRule = mechanic as unknown as Mechanic;
/** The deck's worth is by the card's own numbers until a table is measured (HOW, section 3). */
export const relicWorthless = (_game: Game): number => 0;
