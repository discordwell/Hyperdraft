// Shell, the moult, Might, limbs and the cast: the rule the whole game leans on. Shell is core's Block, kept from turn to
// turn and held to what her shell can take; Might is core's Grit. The cards say what they do in the names of kinds.ts: a
// new word is a line there and a line in DOES or COUNTS here.

import type { ActionId, CardDef, CardFace, CardId, CardUid, Effect, EffectCtx, EffectSource, EncSim, EnemyDef, EnemyState, EnemyUid, Game, HitAnswer, IncomingHit, Json, Mechanic, Nested, Op, Passives, Subject, Trigger, UnitRef } from "../../../packages/core/src/index.ts";
import {
  aboutToAttack, actionDef, addBlock, applyStatus, attackNow, beginModuleChoice, canPlayCard, changeEnergy, changeStacks, cloneState, computeHit, createLog, dealHit, defOf, drive, emitMech, encSim, endTurn, enemyByUid, enemyDef, evalAmount, evalCondition, evalCount, faceOf, fact, fireHook, foeDeals, handAtEndOfTurn, hesitate, hitFactors, isAttack, isFavor, loseBlock, loseHp, mechHitBonus,
  needsTarget, opsIn, playCard, playCost, pushEffect, resume, runEffect, runFoeActed, runFoeActs, showMove, staticsOf, statusTableOf, targetsOf, toDiscard, toHandOrDiscard, touchable, triggersOn,
} from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Need, Rule, Side } from "./kinds.ts";
import { ASIDE, FALL, PAST, SURE, ordered } from "./beasts/own.ts";
import { MOULT } from "./kinds.ts";
import type { Kind } from "./shells.ts";
import { OWN, TUNING, holdsIn, kindOf } from "./shells.ts";
import { cardWords, lineWords } from "./words.ts";

export { TUNING };

/** The id of the move a foe makes when it smells her. Every foe with a quiet move has one, and no order names it. */
export const LUNGE = "lunge" as ActionId;

type Event = { readonly ev: Happened; readonly n: number; readonly foe?: EnemyUid; readonly card?: CardUid; readonly seen: number };

export type Fight = {
  /** What her shell holds; at most this from now on, once a card has said so. */
  holds: number; cap: number | null;
  /** Shell shed this turn, in the last moult, in the biggest and in all of the fight; moults this turn and this fight; of the turn's own, how many are used. */
  shedNow: number; shedLast: number; shedMost: number; /** The Shell shed in the first moult of the fight. */ shedFirst?: number; shedFight: number; moultsNow: number; moults: number; own: number;
  /** Shell still on her from last turn: what she wore when their turn ended. What that added to the last moult; less than nothing where Shell that gives none took from it. */
  old: number; oldShed: number;
  /** The Shell that made 1 Might in the last moult, where that was a tight one (`tightPer`): what comes to it after is paid as it was. */
  tightShed?: number | null;
  /** And the Shell that gave an energy and a card in it. */
  windShed?: number | null;
  /** Of the Shell on her, how much gives no Might for the rest of this turn: what has paid once (Skin and All), and what is lent (Borrowed Cuirass). */
  idle: number;
  /** A foe has sprayed her this turn: of what she wears as it ends nothing is old in the next. */
  wet: boolean;
  /** What the card being played cost her: a card in the hand is worded with its own price here (`asPaid`), so what asks this in `hitBonus` shows in its number. */
  price: number;
  /** Shell and health knocked off her since her last turn ended. */
  knocked: number; hurt: number;
  /** Her health as her last turn ended, or as the fight began. */
  dusk?: number;
  /** Limbs lost; how many of them cost no card; how many she has lost in the whole fight. */
  lost: number; spared: number; lostFight: number;
  /** The cast that lies there (0: none), and the one that stands in front of her; tied to her (1), and what she sheds goes on to it (2). */
  cast: number;
  /** `in`: attacks that lie in it, for the foe that breaks it; `dead`: it is a dead beast's, and none of hers. */
  stand: { hp: number; of: number; readonly in?: readonly CardUid[]; readonly dead?: boolean } | null;
  roped: 0 | 1 | 2;
  /** Shell she gains straight after her next moult; for each of these, half of what she sheds and so much at least; the next hits that miss her. */
  eyes: number; eyesHalf: number[]; slip: number;
  /** The next hits that find an empty shell: it takes the hit (1), and falls on whoever threw it (2). */
  decoys: number[];
  /** No hit takes more health than this off her as things stand (null: any amount), and the card that said so. */
  most: { readonly n: number; readonly card: CardUid | null } | null;
  grips: { readonly foe: EnemyUid; readonly n: number; readonly might?: true }[];
  /** What she holds on to until she plays another attack: damage at the end of each turn, and how much more each time. */
  held: { readonly foe: EnemyUid; n: number; readonly more: number; readonly card: CardUid }[];
  /** This turn, a foe whose hit costs her no health is Cracked n, once or each time. */
  elbows: { readonly n: number; readonly each: boolean; readonly card: CardUid; readonly done: EnemyUid[] }[];
  /** Foes she keeps waiting, once for each time: they make no move this turn (`now`), and each doubles their next blow. The foe that is striking. */
  waiters: { readonly foe: EnemyUid; now: boolean }[]; strikes: EnemyUid | null;
  /** Foes that turned on her this turn, smelling a moult; foes busy eating, that make no move. */
  smelt: EnemyUid[]; busy: EnemyUid[];
  /** Foes that ate last turn: they eat nothing in this one. */
  ate?: EnemyUid[];
  /** Foes that make two moves this turn, and how many of them are made; those that made both last turn and rest in this one. */
  both?: { readonly foe: EnemyUid; made: number }[]; rests?: EnemyUid[]; agained?: EnemyUid | null;
  /** Damage foes have thrown at her since her last turn ended, whatever became of it; for how much of what did not hurt she gains 1 Might, once for each: if this turn ends Soft, and as the next begins. */
  thrown?: number; bets?: number[]; won?: number[];
  /** The Shell that gives an energy and a card in her next moult, in place of Might. Her turn has ended, and the next hand is not drawn yet. */
  wind?: number | null; away?: boolean;
  /** While something answers a foe that comes for her: those that were not attacking when last looked at, those told of this turn, and those whose blow drawn back never comes. */
  calm?: EnemyUid[] | null; came?: EnemyUid[]; unwound?: EnemyUid[];
  /** The foe that broke the last of her Shell since her last turn began, for whose hits she is not there, or everybody's. */
  holed?: { readonly foe: EnemyUid; readonly all: boolean } | null;
  /** The next attack this turn happens so many times more; hits so many times more; her next attacks hit so many times more. */
  again: number; twice: number;
  /** The next card, attack or not, happens so many times more. What a blow that lands more than once came to when it was first worked out. */
  anyAgain: number; size: number;
  /** For each Milk Claws in play, how many attacks yet to come hit once more since she moulted. */
  milk: number[];
  /** Attacks played Soft this turn; how many times the card being played lands. */
  softAttacks: number; swings: number;
  /** The limbs she lacked before the card being played. */
  lacked: number;
  /** The card being played ends her turn; her hand and her energy stay; the energy that comes with her. */
  ending: boolean; staying: boolean; carry: number;
  /** The next card costs nothing (Oil for New Joints). The hurdle: 0 unused, 1 foes do half this turn, 2 used. */
  oil: boolean; wedge: 0 | 1 | 2;
  /** Shell the card being played has cost her. */
  dropped: number; stuffed: number;
  /** Shell she has taken off until her turn ends. */
  hung: number;
  /** Limbs past four, for the fight. How many she has whole in a shell where it is not four. */
  grown: number; few?: number;
  /** This turn: hits that will take a limb and not health; hits go past her Shell; what a card costs more, and how often it was played. */
  better: number; chin: boolean; holding: CardId[]; raps: Record<number, number>;
  /** Hits of hers on each foe, this turn and this fight. */
  met: Record<number, number>; metEver: Record<number, number>;
  /** Foes that are to Leak n more as the turn ends if no other attack is played, and then twice as much of it. */
  waits: { readonly foe: EnemyUid; readonly n: number; readonly twice: boolean }[];
  /** Health each attack costs her until she moults, and the Shell that then makes 1 Might, or null. */
  tight: number; tightPer: number | null;
  /** If this turn ends Soft: more energy and cards next turn, and how many times. What the next turn has of it. */
  counts: { readonly more: number; readonly times: number }[]; early: { more: number; times: number };
  /** She moults as their turn ends, with what they knocked off so many times. */
  halfway: number[];
  /** This turn: the foe held in front of her, and whether it hits the others; foes hitting for twice as much, once for each; foes whose hits land on themselves, and with her Might. */
  front: { readonly foe: EnemyUid; readonly both: boolean } | null; doubled: EnemyUid[]; turned: { readonly foe: EnemyUid; readonly might: boolean }[];
  /** The health the last foe to fall had started with, in this fight or the one before (things.ts `slain`). */
  fell: number;
  /** The biggest cast she has left lying under a later one, with the Shell it still had then: only Perkin Loy has a use for it. */
  under?: number;
  /** A shell the card being played has broken round somebody who goes on without it (beasts/loy.ts): to whatever of hers looks for a kill it is one. `on`: what the blow had over goes on to him. */
  broke?: { readonly foe: EnemyUid; on?: true };
  boundless: boolean;
  /** Might she has gained this turn. */
  gained: number;
  /** The Shell being gained goes on whatever her shell holds. */
  pastFull: boolean;
  /** Her health as it was last read. Shell foes have broken while it made Might. */
  hp: number; brokenBy: number;
  /** Damage to her health waits this turn (1), and a moult puts it into every foe (2); what waits from this turn, and what is due as this one ends. */
  waiting: 0 | 1 | 2; owed: number; due: number; dueHurts: boolean;
  /** The card that made it wait. */
  putOff: CardUid | null;
  /** Foes shut in a cast, the Shell it has left, and whether she may hit them. */
  shut: { readonly foe: EnemyUid; hp: number; readonly of: number; readonly open: boolean }[];
  /** Cards still to be played by Clear the Slab, and how many times each. */
  slab: { readonly cards: CardUid[]; readonly times: number; readonly lies: readonly CardUid[] } | null; slabbed: CardUid | null;
  queue: Event[]; reacting: boolean; now: Event | null;
};

/** Again, for a copy: a list, a list of records, a record by number. A fight an earlier build saved may lack one, and its copy does then. */
const list = <T>(v: readonly T[]): T[] => v?.slice();
const each = <T extends object>(v: readonly T[]): T[] => v?.map((x) => ({ ...x }));
const byUid = <T extends object>(v: T): T => v && Object.assign({}, v);
/**
 * A copy of a fight that shares nothing with it that changes: whoever looks ahead takes one for every card, so what nests in it is
 * copied by name. `Plain` is why a list added to `Fight` and not to this does not compile, but for one that may be missing.
 */
function copied(s: Fight): Fight {
  type Plain = Omit<Fight, Nested<Fight>>;
  const c: Fight = {
    ...(s as Plain),
    eyesHalf: list(s.eyesHalf), decoys: list(s.decoys), smelt: list(s.smelt), busy: list(s.busy), milk: list(s.milk), holding: list(s.holding), halfway: list(s.halfway), doubled: list(s.doubled),
    grips: each(s.grips), held: each(s.held), waiters: each(s.waiters), waits: each(s.waits), counts: each(s.counts), turned: each(s.turned), shut: each(s.shut), queue: each(s.queue),
    elbows: s.elbows?.map((e) => ({ ...e, done: e.done.slice() })),
    raps: byUid(s.raps), met: byUid(s.met), metEver: byUid(s.metEver),
    stand: s.stand && { ...s.stand }, most: s.most && { ...s.most }, early: s.early && { ...s.early }, front: s.front && { ...s.front }, now: s.now && { ...s.now },
    slab: s.slab && { ...s.slab, cards: s.slab.cards.slice() },
  };
  if (s.ate !== undefined) c.ate = s.ate.slice();
  if (s.both !== undefined) c.both = each(s.both);
  if (s.rests !== undefined) c.rests = s.rests.slice();
  if (s.bets !== undefined) c.bets = s.bets.slice();
  if (s.won !== undefined) c.won = s.won.slice();
  if (s.calm != null) c.calm = s.calm.slice();
  if (s.came !== undefined) c.came = s.came.slice();
  if (s.unwound !== undefined) c.unwound = s.unwound.slice();
  if (s.broke !== undefined) c.broke = { ...s.broke };
  return c;
}

const PLAYER: UnitRef = { unit: "player" };
const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
type Mine = "fallOn" | "fallOnAll" | "hurl";
const own = (ev: Does | Mine, n = 1): Op => ({ op: "mech", id: MOULT, ev, n });
const s0 = (s: Fight | Json): Fight => s as unknown as Fight;
const foeUnit = (uid: EnemyUid): UnitRef => ({ unit: "enemy", uid });

type Mods = ReturnType<typeof staticsOf<"mech">>;
/** The rules in force by name, each with its numbers in order, as last read: core's list is the same one until something in force has changed. */
let inForce: { readonly mods: Mods; readonly by: ReadonlyMap<string, readonly number[]> } | null = null;
const NO_NUMBERS: readonly number[] = [];
/** The numbers of a rule of hers in force, one for each relic and card that says it. */
export function numbersOf(es: EncSim, of: string): readonly number[] {
  const mods = staticsOf(es, "mech");
  if (mods.length === 0) return NO_NUMBERS;
  if (inForce === null || inForce.mods !== mods) {
    const by = new Map<string, number[]>();
    for (const m of mods) if (m.id === MOULT) by.set(m.of, [...(by.get(m.of) ?? []), m.n]);
    inForce = { mods, by };
  }
  return inForce.by.get(of) ?? NO_NUMBERS;
}
export const rules = (es: EncSim, of: Rule): readonly number[] => numbersOf(es, of);
export const holdsRule = (es: EncSim, of: Rule): boolean => rules(es, of).length > 0;
const sum = (es: EncSim, of: Rule): number => rules(es, of).reduce((n, x) => n + x, 0);

/** The foes a hand of hers can reach. */
const foes = (es: EncSim): EnemyUid[] => touchable(es).map((e) => e.uid);
const everyFoe = (es: EncSim): EnemyUid[] => es.enc.enemies.map((e) => e.uid);
const soft = (es: EncSim): boolean => es.enc.player.block === 0;
/** What her shell holds now. */
export const holdsNow = (s: Fight): number => Math.min(s.boundless ? ANY : s.holds, s.cap ?? Infinity);
/** Any amount, as a number that can be drawn and kept. */
export const ANY = 999;

// ---- what happened, and who answers it ------------------------------------------------------------------------------

/** Keeps what happened for whoever answers it: after the words of the card being played, or at once where none is. */
export function later(es: EncSim, s: Fight, ev: Happened, n = 0, about: { foe?: EnemyUid; card?: CardUid } = {}): void {
  const seen = es.enc.piles.habits.length, { foe, card } = about;
  s.queue.push(foe !== undefined ? { ev, n, foe, seen } : card !== undefined ? { ev, n, card, seen } : { ev, n, seen });
  if (es.enc.piles.resolving === null) react(es, s);
}
function react(es: EncSim, s: Fight): void {
  if (s.reacting || s.queue.length === 0) return;
  s.reacting = true;
  pushEffect(es, [own("react")], SELF, null);
}
function answer(es: EncSim, s: Fight): void {
  // What nobody answers is passed over at once: that is most of what happens.
  while (s.queue.length > 0 && !answered(es, s.queue[0]!.ev)) s.queue.shift();
  const next = s.queue.shift();
  s.now = next ?? null;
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

/** Of `n` Shell coming off her, how much is of the `first` that were on her. What she put on since comes off before them. */
const among = (es: EncSim, first: number, n: number): number => {
  const worn = es.enc.player.block, had = Math.min(first, worn);
  return Math.min(had, Math.max(0, n - (worn - had)));
};
/** Of `n` Shell coming off her, how much is still on from last turn. */
const oldOf = (es: EncSim, s: Fight, n: number = es.enc.player.block): number => among(es, s.old ?? 0, n);
/** What `n` Shell counts for beside itself: as much again as is still on from last turn, less what gives no Might this turn. */
const besides = (es: EncSim, s: Fight, n: number = es.enc.player.block): number => oldOf(es, s, n) - among(es, s.idle ?? 0, n);
/** Of the Shell she wears as her turn ends, how much will still be on from it in her next. */
export const oldNext = (s: Pick<Fight, "wet">, worn: number): number => (s.wet ? 0 : worn);
/** The Might that `n` Shell is worth, at 1 for every `per`. */
export const worth = (n: number, per: number = TUNING.per): number => Math.floor(n / per);
/** The Might of half her Shell shed for it. */
function halfWorth(es: EncSim, s: Fight, per: number): number {
  const half = Math.floor(es.enc.player.block / 2);
  return worth(half + besides(es, s, half), per);
}
/** The Might a moult of `n` Shell gives now, with what that counts for beside itself. */
export function mightOf(es: EncSim, s: Fight, n: number, per: number = TUNING.per, more: number = besides(es, s)): number {
  return worth(n + more, perOf(s, per)) * eachOf(es, s);
}
/** The Shell that makes a step of Might, and the Might in a step. */
const perOf = (s: Fight, per: number = TUNING.per): number => Math.min(per, s.tightPer ?? per);
const eachOf = (es: EncSim, s: Fight): number => (holdsRule(es, "broken") || s.wind != null || kindOf(es.game).throws > 0 ? 0 : rateOf(es));
const rateOf = (es: EncSim): number => Math.max(1, ...rules(es, "rate"));
/** In the Stag's shell, what a moult of `n` Shell hits the nearest foe for: all that would have made Might, so that a tighter moult and twice the Might are worth there what they are in her own. */
export const hurlsOf = (es: EncSim, s: Fight, n: number, per: number = TUNING.per, more: number = besides(es, s)): number =>
  Math.max(0, Math.floor(((n + more) * TUNING.per) / perOf(s, per))) * rateOf(es) * kindOf(es.game).throws;
/** The energy and the cards a moult of `n` Shell gives now in place of Might (Get My Wind Back); null where it gives Might. */
export const getsOf = (es: EncSim, s: Fight, n: number = es.enc.player.block, more: number = besides(es, s)): number | null => (s.wind == null ? null : worth(n + more, s.wind));
/** So much energy and so many cards: at once, or with the next hand where her turn is over. */
export function gets(es: EncSim, s: Fight, n: number): void {
  if (n <= 0) return;
  if (s.away === true) {
    s.early.more += n;
    return;
  }
  changeEnergy(es, n);
  pushEffect(es, [{ op: "draw", n }], SELF, null);
}
const inHandSides = (es: EncSim): Side[] => es.enc.piles.hand.map((h) => sideOf(es, h.uid));

export const attacks = (def: EnemyDef, action: ActionId): boolean => {
  const move = def.pattern.actions.find((a) => a.id === action);
  return move !== undefined && opsIn(move.effect).some((op) => op.op === "attack" && op.flags?.includes(ASIDE) !== true);
};
export const fightOf = (es: EncSim): Fight | null => (es.enc.mech?.[MOULT] as unknown as Fight | undefined) ?? null;
/** Whether it cannot smell her in the move it is in (beasts.ts `BeastData.blind`). */
export const cannotSmell = (es: EncSim, e: EnemyState): boolean => e.intent !== null && (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as { readonly blind?: readonly string[] } | undefined)?.blind?.includes(e.intent.action) === true;
/** The foes that would drop what they are about to do and go for her. One that is busy eating comes too. */
function turners(es: EncSim): EnemyUid[] {
  const busy = fightOf(es)?.busy ?? [];
  return es.enc.enemies.flatMap((e) => {
    const def = enemyDef(es.game.content, e.enemy);
    const i = e.intent;
    if (i === null || cannotSmell(es, e)) return [];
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

/** What she sheds goes on to the shell in front of her: the one tied to her, or the Dor's pile. */
const goesOn = (es: EncSim, s: Fight): boolean => kindOf(es.game).piles || (s.roped === 2 && s.stand !== null);
/** A shell she has left lies there, and the one before it is gone or inside it; or it goes on to the one in front of her. */
function layCast(es: EncSim, s: Fight, n: number): void {
  if (n <= 0) return;
  if (kindOf(es.game).piles) return standUp(es, s, n, "It goes on the pile in front of you.");
  if (s.roped === 2 && s.stand !== null) {
    s.stand = { ...s.stand, hp: s.stand.hp + n, of: s.stand.of + n };
    return;
  }
  const had = s.cast, nests = holdsRule(es, "nest");
  s.cast = n + (nests ? had : 0);
  if (had > 0 && !nests) {
    s.under = Math.max(s.under ?? 0, had);
    later(es, s, "gone");
  }
}
/** The Shell that would lie there if she moulted now. */
export const thrown = (es: EncSim, s: Fight): number => {
  const shed = es.enc.player.block;
  return shed <= 0 || goesOn(es, s) ? s.cast : shed + (holdsRule(es, "nest") ? s.cast : 0);
};
/** The cast that lies there is used up. */
function castGone(es: EncSim, s: Fight): number {
  const had = castTaken(s);
  if (had > 0) later(es, s, "gone");
  return had;
}

/** The Shell in her cast: the one lying there, else the one standing in front of her. */
const castOf = (s: Fight): number => (s.cast > 0 ? s.cast : (s.stand?.hp ?? 0));
function castTaken(s: Fight): number {
  const had = castOf(s);
  if (s.cast > 0) s.cast = 0;
  else Object.assign(s, { stand: null, roped: 0 });
  return had;
}

/** The Shell she gains straight after a moult of `shed`. */
const eyesOf = (s: Fight, shed: number): number => s.eyes + s.eyesHalf.reduce((n, least) => n + Math.max(least, Math.floor(shed / 2)), 0);

/** The Shell she has on after a moult by the button: what stays on, what cards give straight after it, and the Spare Shell. */
function afterMoult(es: EncSim, s: Fight): number {
  const shed = es.enc.player.block;
  return Math.min(shed, sum(es, "keeps")) + eyesOf(s, shed) + (shed >= TUNING.spare ? sum(es, "spareShell") : 0);
}

/** `more`: what counts as shed beside the Shell she wears. `keep`: it counts, and stays on. */
function moult(es: EncSim, s: Fight, per: number = TUNING.per, { more = 0, keep = false }: { readonly more?: number; readonly keep?: boolean } = {}): void {
  const worn = es.enc.player.block;
  const shed = worn + more;
  const beside = besides(es, s);
  const might = mightOf(es, s, shed, per, beside), wind = getsOf(es, s, shed, beside), hurls = hurlsOf(es, s, shed, per, beside);
  s.windShed = s.wind ?? null;
  s.wind = null;
  // Limbs grow back once a turn: with every moult of a turn they cost nothing, and Eat One of Your Own beside Split the Back
  // and Shan't Miss It went round for ever (2026-12-24, test/endless.test.ts).
  const grows = s.moultsNow === 0, back = grows ? s.lost : 0;
  if (!keep) loseBlock(es, PLAYER, worn - Math.min(worn, sum(es, "keeps")));
  s.shedLast = shed;
  s.oldShed = beside;
  s.tightShed = s.tightPer;
  s.old = 0;
  s.idle = es.enc.player.block;
  s.shedNow += shed;
  s.shedFight += shed;
  s.shedMost = Math.max(s.shedMost, shed);
  if (s.moults === 0) s.shedFirst = shed;
  layCast(es, s, shed);
  s.moultsNow += 1;
  s.moults += 1;
  s.holds += kindOf(es.game).grows;
  s.lost -= back;
  if (grows) s.grown += sum(es, "grows");
  s.tight = 0;
  s.tightPer = null;
  if (holdsRule(es, "oil")) s.oil = true;
  emitMech(es, MOULT, "moult", shed, () => (might > 0 ? `You climb out. ${shed} Shell off, ${might} Might.` : (wind ?? 0) > 0 ? `You climb out. ${shed} Shell off, ${wind} energy and ${wind} ${wind === 1 ? "card" : "cards"}.` : `You climb out. ${shed} Shell off.`));
  if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
  if (hurls > 0) pushEffect(es, [own("hurl", hurls)], SELF, null);
  gets(es, s, wind ?? 0);
  // A moult gives it afresh, and does not add to what the last one left.
  s.milk = [...rules(es, "milk")];
  const after = eyesOf(s, shed);
  s.eyes = 0;
  s.eyesHalf = [];
  if (after > 0) addBlock(es, PLAYER, after, SELF.source);
  for (const uid of es.enc.piles.discard.filter((c) => sideOf(es, c).returns === true)) if (es.enc.piles.hand.length < es.game.content.economy.handCap) toHandOrDiscard(es, uid);
  turn(es, s, smellers(es), "smells it.");
  later(es, s, "moulted", shed);
  for (let k = 0; k < back; k++) later(es, s, "regrown", 1);
  const left = s.owed + s.due, hurts = (s.owed > 0 && s.waiting === 2) || (s.due > 0 && s.dueHurts);
  if (left > 0) emitMech(es, MOULT, "leftIn", left, () => "It stays in the old shell.");
  s.owed = 0;
  s.due = 0;
  if (left > 0 && hurts) pushEffect(es, [own("fallOnAll", left)], SELF, null);
}
/** A moult no card or button made, told as those are to every rule that listens for one. */
function climbs(es: EncSim, ev: Does, n = 1): void {
  const { ownOp, id } = es.game.rules.mechanics.defining;
  ownOp!.apply(es, es.enc.mech![id]!, ev, n, SELF);
}

/** What lets her moult as often as she likes, by the health it asks for each past the turn's own. */
const oftens = (es: EncSim): number[] => [...rules(es, "often"), ...inHandSides(es).flatMap((side) => side.splits ?? [])];
/** The turn's own moults she has left, and what the next one costs her: energy, and health once those are gone. Without a
 *  price a turn need not end: Already Split beside Spare Shell (2026-12-23, test/endless.test.ts). */
export const ownMoults = (es: EncSim, s: Fight): number => Math.max(0, 1 + sum(es, "moults") - s.own);
export const moultCost = (es: EncSim): number => (holdsRule(es, "freeMoult") || oftens(es).length > 0 ? 0 : Math.max(TUNING.cost, ...rules(es, "dear")));
/** What another moult in the same turn asks in health, for its energy as well. */
const agains = (es: EncSim): number[] => (oftens(es).length > 0 ? [] : [...rules(es, "again")]);
/** What a moult past the turn's own asks in health, by each thing that lets her. */
const moultsAgain = (es: EncSim): number[] => [...oftens(es), ...agains(es)];
/** The next moult by the button is one more than the turn's own, and what lets her (the Shoehorn) has its price in it already. */
export const pressesAgain = (es: EncSim, s: Fight): boolean => ownMoults(es, s) === 0 && agains(es).length > 0;
const moultHealth = (es: EncSim, s: Fight): number => (ownMoults(es, s) > 0 ? sum(es, "strained") : Math.min(...moultsAgain(es)));

/** The card that asks it: the one in her hand, or the one in play. */
function splitter(es: EncSim): EffectSource {
  const least = Math.min(...oftens(es)), held = es.enc.piles.hand.find((h) => sideOf(es, h.uid).splits === least);
  if (held !== undefined) return { src: "card", card: held.uid, attack: false };
  const asks = (card: CardUid): boolean => (faceOf(es.game, es.run, card) as CardFace & { readonly passives: Passives }).passives.statics.some((r) => r.mod === "mech" && r.id === MOULT && r.of === ("often" satisfies Rule) && r.n === least);
  return { src: "habit", card: es.enc.piles.habits.find(asks)! };
}

/** Why nothing can make her moult now, or null. */
function whyStuck(es: EncSim, s: Fight, counts = es.enc.player.block): string | null {
  if (holdsRule(es, "riveted")) return "You have riveted it shut.";
  if (counts === 0) return "No Shell on.";
  return null;
}
function whyNotMoult(es: EncSim, s: Fight): string | null {
  const stuck = whyStuck(es, s);
  if (stuck !== null) return stuck;
  const health = moultHealth(es, s);
  if (health === Infinity) return "Moulted this turn.";
  if (es.run.hp <= health) return "Another moult would kill you.";
  if (es.enc.player.energy < moultCost(es)) return `A moult costs ${moultCost(es)} energy.`;
  return null;
}

// ---- limbs, the cast ------------------------------------------------------------------------------------------------

/** The limbs she has. `few`: her shell's, where those are not four. */
export const limbsOf = (s: Pick<Fight, "few" | "grown" | "lost">): number => (s.few ?? TUNING.limbs) + s.grown - s.lost;
/** In the Hornet's shell: the energy more she has each turn for her limbs, or less. */
const paceOf = (es: EncSim, s: Fight): number => (kindOf(es.game).runs ? limbsOf(s) - es.game.content.economy.energy : 0);
function loseLimb(es: EncSim, s: Fight, foe: EnemyUid | null = null): void {
  if (limbsOf(s) <= 1) return;
  s.lost += 1;
  s.lostFight += 1;
  if (s.spared < sum(es, "spare")) s.spared += 1;
  emitMech(es, MOULT, "limb", 1, () => "A limb is gone.");
  later(es, s, "limb", 1, foe === null ? {} : { foe });
  later(es, s, "gone");
}
/** Limbs a foe eats before it is full: a boss two. */
const mouthful = (es: EncSim, foe: EnemyUid): number => (enemyDef(es.game.content, enemyByUid(es, foe)!.enemy).role === "boss" ? 2 : 1);
/** It ate last turn, a limb or a cast, and eats nothing in this one. One hand fed a whole room turn after turn, and a boss its casts (five runs, 2026-12-23). */
const sated = (s: Fight, foe: EnemyUid): boolean => s.ate?.includes(foe) === true;
/** She has so many to spare for it, and it is hungry. */
const feeds = (es: EncSim, s: Fight, foe: EnemyUid): boolean => limbsOf(s) > mouthful(es, foe) && !sated(s, foe);
/** Whether a foe would take what this card gives it to eat. */
const takesIt = (es: EncSim, s: Fight, card: CardUid, foe: EnemyUid): boolean => {
  const { fed, bait } = sideOf(es, card);
  return (fed !== true || feeds(es, s, foe)) && (bait !== true || !sated(s, foe));
};
function eats(es: EncSim, s: Fight, foe: EnemyUid): void {
  for (let n = mouthful(es, foe); n > 0; n--) loseLimb(es, s, foe);
  busy(es, s, foe);
}
/** Cards fewer she draws for the limbs she lacks; below nothing where they bring her cards (One Is Plenty). */
const missing = (es: EncSim, s: Fight): number => (holdsRule(es, "handless") ? -sum(es, "handless") * s.lost : Math.max(0, s.lost - s.spared));

/** It eats, and makes no move this turn. */
function busy(es: EncSim, s: Fight, uid: EnemyUid): void {
  hesitate(es, uid);
  if (!s.busy.includes(uid)) s.busy.push(uid);
  emitMech(es, MOULT, "busy", 1, () => "", { foe: uid });
}
/** What stands on a foe she keeps waiting, or has. */
function waiting(s: Fight, foe: EnemyUid): readonly { readonly id: string; readonly name: string; readonly says: string; readonly n: number }[] {
  const mine = s.waiters.filter((w) => w.foe === foe);
  if (mine.length === 0) return [];
  const blow = mine.length === 1 ? "Its next blow is doubled." : `Its next blow is doubled ${mine.length === 2 ? "twice" : `${mine.length} times`}.`;
  return [{ id: "late", name: "Kept waiting", says: `${mine.some((w) => w.now) ? "It makes no move this turn. " : ""}${blow} It will not wait again before that.`, n: 2 ** mine.length }];
}
const blowOf = (es: EncSim, foe: EnemyUid): number => evalCount(es, { count: "blow", target: { sel: "chosen" } }, { ...SELF, target: foe });

/** Whether it is about to make one move this turn, and no more. */
function movesOnce(es: EncSim, s: Fight, foe: EnemyUid): boolean {
  const e = enemyByUid(es, foe);
  return e !== null && !e.justIn && e.intent !== null && !e.intent.hesitate && !(s.both ?? []).some((b) => b.foe === foe);
}
/** It makes the move after the one it shows this turn too. */
const alsoNext = (s: Fight, e: EnemyState): boolean => (s.both ?? []).some((b) => b.foe === e.uid && b.made === 0) && e.intent !== null && !e.intent.hesitate;
/** Whether a card may be aimed at this foe: one that turns a blow wants a foe about to land one, one that keeps a foe waiting a foe that has struck since it last waited. */
const willDo = (es: EncSim, s: Fight, card: CardUid, foe: EnemyUid): boolean => {
  const { atBlow, waits, moves } = sideOf(es, card);
  return (atBlow !== true || blowOf(es, foe) > 0) && (waits !== true || !s.waiters.some((w) => w.foe === foe)) && (moves !== true || movesOnce(es, s, foe));
};

/** The attacks in what a foe is about to do, as things stand. */
const attacksOf = (es: EncSim, effect: Effect, ctx: EffectCtx): Extract<Op, { readonly op: "attack" }>[] =>
  effect.flatMap((op) => (op.op === "if" ? attacksOf(es, evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx) : op.op === "attack" ? [attackNow(es, op, ctx)] : []));
/**
 * Loy's hits of a turn that nothing but her Shell stops (beasts/loy.ts `knows`). On Hard three: with one, a good deck lived by misses, and neither
 * more hits nor twice the health changed that: he ended 26 of 75 of them, with three 36, with all of them 55 (2026-12-25). With two, over the
 * same 96 starts, the strongest player won 29 in place of 19, and whoever goes by habit 6 in place of 4.
 */
export const FINDS = { regular: 1, hard: 3 } as const;
export const findsOf = (es: EncSim): number => (es.run.difficulty === "hard" ? FINDS.hard : FINDS.regular);
/** How many hits of this foe's move are of that kind: the first so many. */
export const findsHer = (es: EncSim, foe: EnemyUid): number => {
  const e = enemyByUid(es, foe), of = e === null ? undefined : (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as { readonly rules?: readonly { readonly is: string; readonly but?: readonly string[] }[] } | undefined);
  return of?.rules?.some((r) => r.is === "knows" && (e?.intent == null || r.but?.includes(e.intent.action as string) !== true)) === true ? findsOf(es) : 0;
};
/** What will come at her as this turn ends, hit by hit: what is turned aside does not, the hurdle halves it, and the next hits that miss are none. `foes`: were these all of them. `past`: without those that no cast in front of her stops. */
function hitsAtHer(es: EncSim, s: Fight, foes: readonly EnemyState[] = es.enc.enemies, past = false): number[] {
  const f = hitFactors(es.game.content.tuning);
  let { slip } = s;
  return foes.flatMap((e) => {
    const shut = shutOf(s, e.uid) !== null, elsewhere = s.turned.some((t) => t.foe === e.uid) || (s.front !== null && (s.front.foe !== e.uid || s.front.both));
    if (elsewhere || e.intent === null || !(aboutToAttack(es, e) || alsoNext(s, e))) return [];
    const ctx: EffectCtx = { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false };
    const { pattern } = enemyDef(es.game.content, e.enemy), finds = findsHer(es, e.uid), { piles } = kindOf(es.game), makes = [e.intent.action, ...(alsoNext(s, e) ? [ordered(pattern, e, 1) as ActionId] : [])];
    return makes.flatMap((move) => attacksOf(es, actionDef(pattern, move, es.run.difficulty).effect, ctx)).flatMap((op) => {
      const hit = computeHit(foeDeals(es, ctx.source, evalAmount(es, op.amount, ctx)), e.statuses, es.enc.player.statuses, isAttack(ctx.source, "attack"), f, statusTableOf(es.game));
      return Array.from({ length: Math.max(0, evalAmount(es, op.times, ctx)) }, () => (s.wedge === 1 ? Math.floor(hit / 2) : hit));
    }).filter((_, i) => {
      // Whom she has shut in hits that shell and nothing else, as the card says, and Loy too: his first hit came out of it, more than
      // half of what the last fight cost a hand who had read the card (2026-12-24, by hand).
      if (shut) return false;
      if (i < finds) return !past || piles;
      const misses = slip > 0;
      slip = Math.max(0, slip - 1);
      return !misses;
    });
  });
}

/** The hits of the moves that foes make beside those they show. */
const nextHits = (es: EncSim, s: Fight): number => es.enc.enemies.filter((e) => alsoNext(s, e)).reduce((n, e) => {
  const { pattern } = enemyDef(es.game.content, e.enemy), ctx: EffectCtx = { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false };
  return n + attacksOf(es, actionDef(pattern, ordered(pattern, e, 1) as ActionId, es.run.difficulty).effect, ctx).reduce((k, op) => k + Math.max(0, evalAmount(es, op.times, ctx)), 0);
}, 0);

/** The hurdle halves what the foes do as her turn ends now. */
const hurdled = (es: EncSim, s: Fight): boolean => soft(es) && s.wedge === 0 && holdsRule(es, "wedge");
/** What of this foe's blow meets the cast in front of her, were her turn to end as things stand. */
export const atCast = (es: EncSim, s: Fight, e: EnemyState): number => hitsAtHer(es, hurdled(es, s) ? { ...s, wedge: 1 } : s, [e], true).reduce((n, hit) => n + hit, 0);

/** A shell with `hp` Shell in it stands in front of her, with what stands there already. `dead`: it is a dead beast's. */
function standUp(es: EncSim, s: Fight, hp: number, says: string, dead = false): void {
  if (hp <= 0) return;
  const { dead: _, ...was } = s.stand ?? { hp: 0, of: 0 };
  s.stand = { ...was, hp: was.hp + hp, of: was.of + hp, ...(dead ? { dead } : {}) };
  emitMech(es, MOULT, "stood", hp, () => says);
}
/** She is asked what goes into the shell in front of her. */
const asksToLoad = (es: EncSim): boolean => { const c = es.enc.pending?.choice; return c?.choice === "exhaustFromHand" && c.by?.id === MOULT && c.by.ev === ("putsIn" satisfies Does); };
/** The cast a foe is shut in, where it is. */
const shutOf = (s: Fight, foe: EnemyUid | null) => s.shut.find((x) => x.foe === foe) ?? null;

/** Her health has gone down since it was last read, or up. */
function readHealth(es: EncSim, s: Fight, foe: { readonly foe?: EnemyUid } = {}): void {
  const lost = s.hp - es.run.hp;
  s.hp = es.run.hp;
  if (lost > 0) later(es, s, "bled", lost, foe);
}

/** Whether she is out of her Shell by the hole a foe has made in it, and its hit finds nobody. */
export const outOfIt = (s: Fight, foe: EnemyUid | null): boolean => s.holed != null && (s.holed.all || s.holed.foe === foe);

/** What of a card goes off in the face of whoever breaks the shell it lies in: its blows, its marks, and the Might it takes from her for them. */
const goesOff = (effect: Effect): Effect => effect.filter((op) => op.op === "damage" || op.op === "applyStatus" || (op.op === "mech" && (["pierce", "pierceAll", "mightGone", "mightHalf"] as readonly string[]).includes(op.ev)));
/** The attacks of her hand that can lie in the shell in front of her: not those that make their blow out of Shell they take off her as they are played. */
export function goIn(es: EncSim): CardUid[] {
  return es.enc.piles.hand.map((h) => h.uid).filter((uid) => {
    const face = faceOf(es.game, es.run, uid);
    return face !== null && !isFavor(es.run, uid) && defOf(es.game, es.run, uid).type === "attack" && !opsIn(face.effect).some((op) => op.op === "mech" && op.ev === ("stripAll" satisfies Does)) && goesOff(face.effect).some((op) => op.op !== "applyStatus");
  });
}
/** The attacks that lay in the shell this foe has broken, there and then, in the middle of its move. Nobody has played them: what counts on the turn's first attack finds none. */
function burst(es: EncSim, s: Fight, cards: readonly CardUid[], foe: EnemyUid): void {
  for (const card of cards) {
    if (es.enc.outcome !== null || enemyByUid(es, foe) === null) return;
    const face = faceOf(es.game, es.run, card), def = defOf(es.game, es.run, card);
    if (face === null || def.type !== "attack") continue;
    const { cost } = es.run.deck[card]!.tier > 0 ? def.upgraded : def.base;
    const whole = numbersOf(es, "sledge").length > 0 && cost >= 2 ? 2 : 1, hits = numbersOf(es, "trap").length > 0 && s.moultsNow === 0 ? 2 : 1;
    emitMech(es, MOULT, "burst", 1, () => `${def.name} was in it.`, { foe });
    asHeld(es, () => runEffect(es, echo(goesOff(face.effect), whole, hits), { source: { src: "card", card, attack: true }, target: foe, subject: null, paired: false }, null));
  }
}
/** Damage to what stands in front of her; what goes on to her. */
function onCast(es: EncSim, s: Fight, amount: number, from: EnemyUid | null): number {
  if (s.stand === null) return amount;
  const took = Math.min(s.stand.hp, amount);
  s.stand.hp -= took;
  emitMech(es, MOULT, "castHit", took, () => `The old shell takes ${took}.`);
  if (s.stand.hp > 0) return 0;
  const lay = s.stand.in ?? [];
  s.stand = null;
  s.roped = 0;
  emitMech(es, MOULT, "castBroken", 1, () => "The old shell goes to pieces.");
  later(es, s, "castBroken");
  later(es, s, "gone");
  if (from !== null) burst(es, s, lay, from);
  return holdsRule(es, "stout") ? 0 : amount - took;
}

/** Damage that has come as far as her health waits, once she has put it off: a fall, a ceiling and a grub's bite as much as a blow. The
 *  Stag's throw, "20 damage" on its own sign, went by Feel It Tomorrow (a player, 2026-12-23). `block`: her Shell stops what it can. */
function waits(es: EncSim, s: Fight, hit: IncomingHit, pass: number, amount: number, block: boolean): HitAnswer {
  const stops = block && !hit.flags.includes(PAST) ? es.enc.player.block : 0, over = pass - stops;
  if (s.waiting === 0 || over <= 0) return { pass, block, amount };
  s.owed += over;
  emitMech(es, MOULT, "waits", over, () => `${over} of it can wait.`, hit.source.src === "enemy" ? { foe: hit.source.enemy } : undefined);
  return { pass: stops, block, amount };
}
/** What her Might stops of a hit that finds her Soft (Barely Felt It): each so much of it, and that Might is gone. */
function barelyFelt(es: EncSim, hit: number, from: EnemyUid | null): number {
  const each = barelyNow(es), spent = each === 0 ? 0 : Math.min(es.enc.player.statuses.grit, Math.ceil(hit / each)), less = Math.min(hit, spent * each);
  if (less <= 0) return 0;
  emitMech(es, MOULT, "barely", less, () => `You barely felt it: ${less} less, for ${spent} Might.`, from === null ? undefined : { foe: from });
  changeStacks(es, PLAYER, "grit", -spent);
  if (holdsRule(es, "barelyBack") && from !== null) pushEffect(es, [own("fallOn", less)], { ...SELF, subject: { subj: "enemy", uid: from } }, null);
  return less;
}
/** How much of a hit each Might of hers stops as she stands now; 0 where it stops none. */
const barelyNow = (es: EncSim): number => (soft(es) && es.enc.player.statuses.grit > 0 ? Math.max(0, ...rules(es, "barely")) : 0);
/** What of a hit for `n` goes on to her Shell where the old of it stops more than one for one (Give It Time to Set). The new goes first; and every hit takes at least 1. */
export function throughSet(es: EncSim, s: Fight, n: number): number {
  const each = Math.max(1, ...rules(es, "sets")), old = oldOf(es, s), fresh = es.enc.player.block - old, left = n - fresh;
  return each === 1 || left <= 0 ? n : fresh + Math.min(old, Math.ceil(left / each)) + Math.max(0, left - old * each);
}
/** The most health a hit takes off her: what a card has said, or her shell. Behind the Bit of Fence half of 1 is nothing. */
const mostOf = (es: EncSim, s: Fight): number => {
  const { most } = kindOf(es.game);
  return Math.min(s.most?.n ?? Infinity, most === null ? Infinity : s.wedge === 1 ? Math.floor(most / 2) : most);
};
/** A foe's hit that nothing before her has stopped: what of it is over her Shell takes a limb, or no more than so much, or waits. */
export function arrives(es: EncSim, s: Fight, hit: IncomingHit, pass: number, amount: number): HitAnswer {
  const block = !s.chin && !hit.flags.includes(FALL), stops = block && !hit.flags.includes(PAST) ? es.enc.player.block : 0;
  if (stops > 0) pass = throughSet(es, s, pass);
  if (pass > stops && s.better > 0 && limbsOf(s) > 1 && !hit.flags.includes(SURE)) {
    s.better -= 1;
    loseLimb(es, s, hit.source.src === "enemy" ? hit.source.enemy : null);
    return { pass: 0, block, amount };
  }
  return waits(es, s, hit, Math.min(pass, stops + mostOf(es, s)), amount, block);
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

/**
 * What a foe does to her in the middle of her turn. The hurdle halves it as it would at the end, and is not used up by it: the page says that foes do
 * half damage this turn, and an arm she brought down herself did 44 for 22, the Master Gunner's last shot 80 for 40 (players, 2026-12-27 and 28).
 */
export function inHerTurn(es: EncSim, strikes: () => void): void {
  const s = fightOf(es)!, halves = hurdled(es, s);
  if (halves) s.wedge = 1;
  strikes();
  if (halves) s.wedge = 0;
}
/** A foe makes the move it shows in the middle of her turn, and none as that turn ends. */
export function movesNow(es: EncSim, uid: EnemyUid): void {
  const e = enemyByUid(es, uid);
  if (es.enc.outcome !== null || e === null || e.justIn || e.intent === null || e.intent.hesitate) return;
  const { effect } = actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty);
  inHerTurn(es, () => { if (!runFoeActs(es, uid)) runEffect(es, effect, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false }, null); });
  if (es.enc.outcome !== null || enemyByUid(es, uid) === null) return;
  runFoeActed(es, uid);
  hesitate(es, uid);
}

const DOES: { readonly [K in Does | Mine]: (es: EncSim, s: Fight, n: number, ctx: EffectCtx) => void } = {
  moult: (es, s) => void (whyStuck(es, s) === null && moult(es, s)),
  moultAt: (es, s, n) => void (whyStuck(es, s) === null && moult(es, s, n)),
  moultAgain(es, s, n) {
    if (whyStuck(es, s) === null) moult(es, s, n);
  },
  shedHalf(es, s, n) {
    const might = halfWorth(es, s, n);
    const shed = loseBlock(es, PLAYER, Math.floor(es.enc.player.block / 2));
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
  },
  strip: (es, s, n) => void (s.dropped += loseBlock(es, PLAYER, n)),
  // Taken by the foe that asked for it (mechanics/beasts.ts `given`).
  gives: () => undefined,
  stripAll: (es, s) => void (s.dropped += loseBlock(es, PLAYER, es.enc.player.block)),
  hang(es, s) { s.hung += loseBlock(es, PLAYER, es.enc.player.block); },
  dropCast: (es, s) => layCast(es, s, s.dropped),
  buckram: (es, _s, n, ctx) => addBlock(es, PLAYER, soft(es) ? 9 : n, ctx.source),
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
    s.cast = 0;
    standUp(es, s, hp, `The old shell stands in front of you, ${hp} Shell in it.`);
  },
  drag: (es, s, n) => standUp(es, s, n, `A dead beast's shell stands in front of you, ${n} Shell in it.`, true),
  dragAll(es, s, n) {
    standUp(es, s, n + s.cast, `A dead beast's shell stands in front of you, ${n + s.cast} Shell in it.`, true);
    s.cast = 0;
  },
  shutIn(es, s, n, ctx) {
    const foe = aimOf(es, ctx);
    const hp = foe === null ? 0 : castTaken(s);
    if (foe === null || hp <= 0) return;
    s.shut.push({ foe, hp, of: hp, open: n === 2 });
    emitMech(es, MOULT, "shutIn", hp, () => "In it goes.", { foe });
  },
  putsIn(es, s, n) {
    if (s.stand !== null) beginModuleChoice(es, { id: MOULT, ev: "putsIn" satisfies Does }, Math.min(n, goIn(es).length));
  },
  rope: (_es, s, n) => { if (s.stand !== null) s.roped = Math.max(s.roped, n) as 1 | 2; },
  topple(es, s, n, ctx) {
    DOES.stand(es, s, 1, ctx);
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
    emitMech(es, MOULT, "ate", ate, () => "You eat it.");
    later(es, s, "ate", ate);
  },
  wear: (es, s, _n, ctx) => addBlock(es, PLAYER, castGone(es, s), ctx.source),
  wearKeep: (es, s, _n, ctx) => addBlock(es, PLAYER, castOf(s), ctx.source),
  chip(es, s, n) {
    if (castOf(s) <= n) castGone(es, s);
    else if (s.cast > 0) s.cast -= n;
    else s.stand!.hp -= n;
  },
  prop: (_es, s, n) => void (s.stand !== null && (s.stand = { ...s.stand, hp: s.stand.hp + n, of: Math.max(s.stand.of, s.stand.hp + n) })),
  bait(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null && !sated(s, foe)) { castGone(es, s); busy(es, s, foe); } },
  baitHurt(es, s, _n, ctx) {
    const foe = aimOf(es, ctx);
    if (foe === null || sated(s, foe)) return;
    const had = castGone(es, s);
    busy(es, s, foe);
    dealHit(es, ctx.source, PLAYER, foeUnit(foe), Math.floor(had / 2), false);
  },
  feed(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null && feeds(es, s, foe)) eats(es, s, foe); },
  feedAll(es, s) {
    for (const foe of foes(es).sort((a, b) => blowOf(es, b) - blowOf(es, a))) if (feeds(es, s, foe)) eats(es, s, foe);
  },
  // A hit left when the foe has fallen is lost, as those of core's `damage` are (`repeatHitsRetarget`).
  pierce: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null) through(es, to, n, ctx); },
  pierceAll: (es, _s, n, ctx) => foes(es).forEach((uid) => through(es, uid, n, ctx)),
  hitBack: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null && foes(es).includes(to)) blow(es, ctx, to, n); },
  jab: (es, _s, n, ctx) => { const to = foes(es)[0]; if (to !== undefined) blow(es, ctx, to, n); },
  jabAll: (es, _s, n, ctx) => foes(es).forEach((uid) => blow(es, ctx, uid, n)),
  smell: (es, s) => turn(es, s, turners(es), "goes for you."),
  again: (_es, s, n) => void (s.again += n),
  anyAgain: (_es, s) => void (s.anyAgain += 1),
  size: (_es, s, n) => void (s.size = n),
  twice: (_es, s, n) => void (s.twice += n),
  mightGone: (es) => changeStacks(es, PLAYER, "grit", -es.enc.player.statuses.grit),
  mightHalf: (es) => changeStacks(es, PLAYER, "grit", -Math.ceil(es.enc.player.statuses.grit / 2)),
  fetch(es, _s, _n, ctx) {
    const card = cardOf(ctx), { piles } = es.enc;
    if (card !== null && piles.hand.length < es.game.content.economy.handCap && [...piles.discard, ...piles.unseen, ...piles.window].includes(card)) toHandOrDiscard(es, card);
  },
  better: (_es, s, n) => void (s.better += n),
  betterAll: (_es, s) => void (s.better = ANY),
  overfill(es, s, n, ctx) {
    if (holdsRule(es, "noShell")) return;
    s.pastFull = true;
    addBlock(es, PLAYER, n, ctx.source);
    s.pastFull = false;
  },
  waits(es, s, n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.waits.push({ foe, n, twice: false }); },
  waitsTwice(es, s, n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.waits.push({ foe, n, twice: true }); },
  chin: (_es, s) => void (s.chin = true),
  most: (_es, s, n, ctx) => void (s.most = { n, card: cardOf(ctx) }),
  dearer(_es, s, _n, ctx) { const card = cardOf(ctx); if (card !== null) s.raps[card] = (s.raps[card] ?? 0) + 1; },
  tight: (_es, s, n) => void (s.tight += n),
  tightFour: (_es, s, n) => { s.tight += n; s.tightPer = 4; },
  counts: (_es, s, n) => void s.counts.push({ more: n, times: 1 }),
  countsTimes: (_es, s, n) => void s.counts.push({ more: 0, times: n }),
  halfway: (_es, s, n) => void s.halfway.push(n),
  halfMoult(es, s, n) { if (whyStuck(es, s, es.enc.player.block + n) === null) moult(es, s, TUNING.per, { more: n }); },
  inFront(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.front = { foe, both: false }; },
  inFrontBoth(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.front = { foe, both: true }; },
  spill(es, s, n, ctx) {
    // Each kill passes on what it did not need, to the next in the line.
    let from = ctx.target;
    for (let left = es.enc.turnState.over ?? 0; left > 0 && from !== null; left = es.enc.turnState.over ?? 0) {
      const last = from;
      const to = foes(es).find((uid) => uid > last) ?? foes(es)[0];
      if (to === undefined) return;
      delete es.enc.turnState.over;
      if (s.broke !== undefined) s.broke.on = true;
      dealHit(es, ctx.source, PLAYER, foeUnit(to), left * n, false);
      if (s.broke !== undefined) delete s.broke.on;
      from = to;
    }
  },
  drop(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.doubled.push(foe); },
  putOff(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) { hesitate(es, foe); s.waiters.push({ foe, now: true }); } },
  skin(es, s, n, ctx) {
    if (whyStuck(es, s) !== null) return;
    if (n > 0) loseHp(es, PLAYER, n, ctx.source);
    if (es.enc.outcome === null) moult(es, s, TUNING.per, { keep: true });
  },
  pays: (es, _s, n, ctx) => void loseHp(es, PLAYER, n, ctx.source),
  tryOn: (es, s, n) => layCast(es, s, s.fell * n),
  boundless: (_es, s) => void (s.boundless = true),
  turned(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.turned.push({ foe, might: false }); },
  turnedMight(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null) s.turned.push({ foe, might: true }); },
  tomorrow: (_es, s, n, ctx) => void Object.assign(s, { waiting: Math.max(s.waiting, n), putOff: cardOf(ctx) }),
  // It is not done until all it plays is: till then it lies where it is put down and is not shuffled in, or two of them would set each other off without end.
  slab(es, s, n, ctx) {
    const card = cardOf(ctx), lies = [...(s.slab?.lies ?? []), ...(card === null ? [] : [card])];
    s.slab = { cards: [...(s.slab?.cards ?? []), ...es.enc.piles.hand.map((h) => h.uid)], times: Math.max(n, s.slab?.times ?? 1), lies };
    es.enc.turnState.out = [...(es.enc.turnState.out ?? []), ...lies];
  },
  over(es) {
    for (const uid of everyFoe(es)) movesNow(es, uid);
  },
  gets,
  props: (es, s, n) => standUp(es, s, n, `What you had no room for stands in front of you, ${n} Shell in it.`),
  mightBack(es, s, n, ctx) {
    const { grit } = es.enc.player.statuses, had = es.enc.player.block;
    DOES.overfill(es, s, n, ctx);
    if (es.enc.player.block > had) changeStacks(es, PLAYER, "grit", -grit);
  },
  bothMoves(es, s, _n, ctx) { const foe = aimOf(es, ctx); if (foe !== null && movesOnce(es, s, foe)) (s.both ??= []).push({ foe, made: 0 }); },
  bothMovesAll(es, s) { for (const foe of foes(es)) if (movesOnce(es, s, foe)) (s.both ??= []).push({ foe, made: 0 }); },
  missedMe: (_es, s, n) => void (s.bets ??= []).push(n),
  wind: (_es, s, n) => void (s.wind = n),
  endTurn: (_es, s) => { s.ending = true; s.staying = true; },
  fallOnAll: (es, _s, n) => foes(es).forEach((uid) => dealHit(es, SELF.source, PLAYER, foeUnit(uid), n, false)),
  hurl(es, _s, n) {
    const [foe] = foes(es);
    if (foe === undefined) return;
    emitMech(es, MOULT, "hurled", n, () => `The old shell hits ${enemyDef(es.game.content, enemyByUid(es, foe)!.enemy).name}.`, { foe });
    dealHit(es, SELF.source, PLAYER, foeUnit(foe), n, false);
  },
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

/** What a hit of hers on this foe comes to as things stand: her Might in it, and what the foe has on it. */
function takes(es: EncSim, foe: EnemyUid, n: number, source: EffectSource, attack: boolean): number {
  const on = enemyByUid(es, foe);
  return on === null ? n : strikes(es, source, n, attack, on.statuses.exposed, foe);
}
/** Shell over what her shell holds now comes off her, as what she had no room for. */
export function trim(es: EncSim, s: Fight): void {
  const over = es.enc.player.block - holdsNow(s);
  if (over <= 0) return;
  loseBlock(es, PLAYER, over);
  later(es, s, "over", over);
}

const COUNTS: { readonly [K in CountOf]: (es: EncSim, s: Fight, ctx: EffectCtx) => number } = {
  might: (es) => es.enc.player.statuses.grit,
  holds: (_es, s) => holdsNow(s),
  room: (es, s) => holdsRule(es, "noShell") ? 0 : Math.max(0, holdsNow(s) - es.enc.player.block),
  shedNow: (_es, s) => s.shedNow,
  shedLast: (_es, s) => s.shedLast,
  shedMost: (_es, s) => s.shedMost,
  shedFight: (_es, s) => s.shedFight,
  dropped: (_es, s) => s.dropped,
  droppedFives: (_es, s) => Math.floor(s.dropped / 5),
  stretch: (_es, s) => Math.floor(s.shedNow / 3),
  stretchFar: (_es, s) => Math.floor((s.shedNow + s.knocked) / 3),
  knocked: (_es, s) => s.knocked,
  knockedAll: (_es, s) => s.knocked + s.hurt,
  halfWorn: (es) => Math.floor(es.enc.player.block / 2),
  moultsNow: (_es, s) => s.moultsNow,
  moults: (_es, s) => s.moults,
  moulted: (_es, s) => (s.moultsNow > 0 ? 1 : 0),
  limbsLost: (_es, s) => s.lost,
  limbsLeft: (_es, s) => limbsOf(s),
  limbsFight: (_es, s) => limbsOf(s) + s.lostFight,
  already: (_es, s) => (s.lacked > 0 ? 1 : 0),
  size: (_es, s) => s.size,
  cast: (_es, s) => castOf(s),
  lying: (_es, s) => s.cast,
  casts: (_es, s) => s.cast + (s.stand?.hp ?? 0),
  bitten: (es, s) => Math.min(Math.max(0, (s.dusk ?? 0) - es.run.hp), castOf(s)),
  castHalf: (_es, s) => Math.floor(castOf(s) / 2),
  standing: (_es, s) => s.stand?.hp ?? 0,
  // 45: what a run begun before 2026-12-24 has, where nobody has written it down yet; the card said 9 until then.
  felled: (_es, s) => Math.floor((s.fell || 45) / 5),
  anyCast: (_es, s) => (s.cast > 0 || s.stand !== null ? 1 : 0),
  soft: (es) => (soft(es) ? 1 : 0),
  shelled: (es) => (soft(es) ? 0 : 1),
  slips: (_es, s) => s.slip,
  grips: (_es, s) => s.grips.length,
  coming: (es, s) => hitsAtHer(es, s).reduce((n, hit) => n + hit, 0),
  hitsComing: (es, s, ctx) => evalCount(es, { count: "blows" }, ctx) + (s.both === undefined ? 0 : nextHits(es, s)),
  aimCracked: (es, _s, ctx) => ((ctx.target === null ? null : enemyByUid(es, ctx.target))?.statuses.exposed ?? 0) > 0 ? 1 : 0,
  numb: (es) => es.enc.player.statuses.shaken,
  aimCracks: (es, _s, ctx) => (ctx.target === null ? null : enemyByUid(es, ctx.target))?.statuses.exposed ?? 0,
  metNow: (_es, s, ctx) => (ctx.target === null ? 0 : 3 * (s.met[ctx.target] ?? 0)),
  metEver: (_es, s, ctx) => (ctx.target === null ? 0 : 3 * (s.met[ctx.target] ?? 0) + 2 * (s.metEver[ctx.target] ?? 0)),
  // The beasts' rules know what each has drawn back (beasts.ts `counter`).
  aimNext: () => 0,
  aimFell: (es, s, ctx) => (ctx.target !== null && (s.broke?.foe === ctx.target || enemyByUid(es, ctx.target) === null) ? 1 : 0),
  aimEights: (es, _s, ctx) => (ctx.target === null ? 0 : Math.floor(blowOf(es, ctx.target) / 8)),
  castThirds: (_es, s) => Math.floor(castOf(s) / 3),
  before: (es) => es.enc.turnState.played,
  opens: (es) => (es.enc.turnState.played === 0 ? 1 : 0),
  rapped: (_es, s, ctx) => s.raps[cardOf(ctx) ?? -1] ?? 0,
  stuffed: (_es, s) => s.stuffed,
  space: (es, s) => (holdsNow(s) === ANY ? 0 : Math.max(0, holdsNow(s) - es.enc.player.block)),
  wornFives: (es) => Math.floor(es.enc.player.block / 5),
  wornThrees: (es) => Math.floor(es.enc.player.block / 3),
  health: (es) => es.run.hp,
  mightNow: (_es, s) => s.gained,
  mightAtThree: (es, s) => (whyStuck(es, s) === null ? mightOf(es, s, es.enc.player.block, 3) + hurlsOf(es, s, es.enc.player.block, 3) : 0),
  halfAtFive: (es, s) => halfWorth(es, s, TUNING.per),
  halfAtThree: (es, s) => halfWorth(es, s, 3),
  mightBack: (es) => (holdsRule(es, "noShell") ? 0 : es.enc.player.statuses.grit),
  fits: (es, s) => (COUNTS.room(es, s, SELF) > 0 || keepsOver(es) ? 1 : 0),
  winded: (_es, s) => (s.wind == null ? 0 : 1),
  came: (_es, s) => s.now?.n ?? 0,
};

// ---- the cards' own data --------------------------------------------------------------------------------------------

const sideOf = (es: EncSim, card: CardUid): Side => {
  const def: CardDef = defOf(es.game, es.run, card);
  if (def.type === "junk") return {};
  return (def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0] ?? {};
};
/** A card that gives a foe something to eat. */
export const givesFood = (def: CardDef | undefined): boolean => { const own = (def === undefined || def.type === "junk" ? undefined : def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[0]; return own?.fed === true || own?.bait === true; };
/** A card that puts Shell on and does nothing else. */
const onlyShell = (effect: Effect): boolean => effect.length > 0 && effect.every((op) => op.op === "block" || (op.op === "repeat" && onlyShell(op.effect)));
const isFor = (t: Trigger, ev: string): boolean => t.on === "mech" && t.id === MOULT && t.ev === ev;
/** What the relics and cards in play listen for: core's list of them is the same one until something in force has changed. */
const heard = fact((of: ReturnType<typeof triggersOn>): ReadonlySet<string> => new Set(of.flatMap(({ trigger: t }) => (t.on === "mech" && t.id === MOULT ? [t.ev] : []))));
export const answered = (es: EncSim, ev: Happened): boolean => heard(triggersOn(es, "mech")).has(ev) || es.enc.enemies.some((e) => enemyDef(es.game.content, e.enemy).triggers.some((t) => isFor(t, ev)));
/** Whether Shell she has no room for is worth something to her (Keep the Scraps). */
export const keepsOver = (es: EncSim): boolean => answered(es, "over") && !holdsRule(es, "noShell");
const cardCtx = (card: CardUid): EffectCtx => ({ source: { src: "card", card, attack: false }, target: null, subject: null, paired: false });
const met = (es: EncSim, need: Need, card: CardUid): boolean => ("cond" in need.is ? [need.is] : need.is).some((is) => evalCondition(es, is, cardCtx(card)));

/** A card's cost with nothing paid in Shell, while this is on. */
let inEnergy = false;
/** The energy she lacks for a card, that Shell pays (Pay in Shell). */
function lacks(es: EncSim, card: CardUid, face: CardFace, has: number): number {
  inEnergy = true;
  try {
    return Math.max(0, playCost(es, card, face) - has);
  } finally {
    inEnergy = false;
  }
}
/** The Shell a card in the hand takes in place of the energy she lacks; 0 where it takes none. */
export function shellPrice(es: EncSim, card: CardUid): number {
  const pays = rules(es, "pays");
  if (pays.length === 0) return 0;
  const face = faceOf(es.game, es.run, card), each = Math.min(...pays);
  if (face === null) return 0;
  const price = each * lacks(es, card, face, es.enc.player.energy);
  return price <= es.enc.player.block ? price : 0;
}
const costMore = (s: Fight, card: CardUid): number => s.raps[card] ?? 0;
function costLess(es: EncSim, s: Fight, card: CardUid, face: CardFace): number {
  if (s.slab !== null) return ANY;
  const less = lessOf(es, s, card, face);
  return inEnergy || shellPrice(es, card) === 0 ? less : less + lacks(es, card, face, es.enc.player.energy);
}
function lessOf(es: EncSim, s: Fight, card: CardUid, face: CardFace): number {
  if (s.oil) return face.cost + costMore(s, card);
  const { less } = sideOf(es, card);
  const mine = less === undefined ? 0 : "by" in less ? evalAmount(es, less.by, cardCtx(card)) : evalCondition(es, less.free, cardCtx(card)) ? face.cost : 0;
  if (!soft(es) || defOf(es.game, es.run, card).type !== "attack") return mine;
  return mine + (s.softAttacks === 0 && holdsRule(es, "softFree") ? face.cost + costMore(s, card) : sum(es, "softCheap"));
}

/** How many times more a hit of the attack she plays next lands. */
const moreHits = (s: Fight): number => (s.roped > 0 && s.stand !== null ? 1 : 0) + s.twice + s.milk.length;
/** An effect whose blows each land `hits` times, and which all happens `whole` times, step by step: the second of each is as big as the first, so what a blow counts is counted once. */
function echo(effect: Effect, whole: number, hits: number): Effect {
  if (whole * hits === 1) return effect;
  const many = (n: number, op: Op): Op[] => Array.from({ length: n }, () => op);
  return effect.flatMap((op): Op[] => {
    if (op.op === "damage" && typeof op.times !== "number") return [{ ...op, times: { ...op.times, base: whole * hits * op.times.base, per: whole * hits * op.times.per } }];
    if (op.op === "damage") return typeof op.amount === "number" ? many(whole * hits, op) : [{ op: "mech", id: MOULT, ev: "size" satisfies Does, n: op.amount }, ...many(whole * hits, { ...op, amount: SIZE })];
    if (op.op === "mech" && (op.ev === "pierce" || op.ev === "pierceAll")) return typeof op.n === "number" ? many(whole * hits, op) : [{ ...op, ev: "size" satisfies Does }, ...many(whole * hits, { ...op, n: SIZE })];
    if (op.op === "if") return many(whole, { ...op, then: echo(op.then, 1, hits), else: echo(op.else, 1, hits) });
    return many(whole, op.op === "repeat" ? { ...op, effect: echo(op.effect, 1, hits) } : op);
  });
}
const SIZE: Extract<Op, { op: "damage" }>["amount"] = { base: 0, per: 1, of: { count: "mech", id: MOULT, of: "size" satisfies CountOf } };
/** What she wears makes the card being played happen twice; or, with `blows`, its blows land twice and the rest of it happens once. */
export function twiceOver(es: EncSim, effect: Effect, blows = false): Effect {
  fightOf(es)!.swings *= 2;
  return blows ? echo(effect, 1, 2) : echo(effect, 2, 1);
}

/** Takes the Shell a card cost beside the energy paid for it. */
function paid(es: EncSim, s: Fight, card: CardUid, cost: number): void {
  const face = faceOf(es.game, es.run, card)!;
  const price = Math.min(...rules(es, "pays")) * lacks(es, card, face, cost), beside = besides(es, s, price);
  const took = loseBlock(es, PLAYER, price);
  if (took === 0 || !holdsRule(es, "paysShed")) return;
  s.shedNow += took;
  s.shedFight += took;
  const might = worth(took + beside);
  if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
}
/** The fight with a card's Shell already taken, for the words of a card that is paid for so. */
export function asPaid(es: EncSim, card: CardUid): EncSim {
  const face = faceOf(es.game, es.run, card);
  if (face === null) return es;
  const now = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), s = fightOf(now)!;
  s.price = playCost(es, card, face);
  if (shellPrice(es, card) > 0) paid(now, s, card, now.enc.player.energy);
  return now;
}
/** A hit on a foe whose cracks do not mend: a quarter bigger again for each past the first. */
const worse = (es: EncSim, cracks: number, hit: number): number => (holdsRule(es, "worse") && cracks > 1 ? Math.floor((hit * (3 + cracks)) / 4) : hit);

/** No foe of any fight: asked about it, the rules answer with her side alone. */
export const NOBODY = -1 as EnemyUid;
/** What a blow of hers for `n` comes to on a foe with no Shell and no rule of its own, Cracked `cracks`: with her Might where it is an attack, what her relics add, and Numb. */
export function strikes(es: EncSim, source: EffectCtx["source"], n: number, attack: boolean, cracks = 0, foe: EnemyUid = NOBODY): number {
  const more = attack ? mechHitBonus(es, foe, source) : 0;
  return worse(es, cracks, computeHit(n + more, es.enc.player.statuses, cracks > 0 ? { exposed: cracks } : {}, attack, hitFactors(es.game.content.tuning), statusTableOf(es.game)));
}
/** What she holds on to is hit again as each turn of hers ends, and that is never the turn's first attack. */
export function asHeld<T>(es: EncSim, pull: () => T): T {
  const { turnState } = es.enc, { attacksPlayed } = turnState;
  turnState.attacksPlayed = Math.max(1, attacksPlayed ?? 0);
  try { return pull(); } finally { if (attacksPlayed === undefined) delete turnState.attacksPlayed; else turnState.attacksPlayed = attacksPlayed; }
}
/** Plays the next of the cards Clear the Slab has taken up, each at the first foe it can be aimed at. */
function nextOfSlab(es: EncSim, s: Fight): void {
  while (s.slab !== null) {
    const uid = s.slab.cards.shift();
    if (uid === undefined) {
      const { lies } = s.slab;
      es.enc.turnState.out = (es.enc.turnState.out ?? []).filter((c) => !lies.includes(c));
      s.slab = null;
      return;
    }
    if (!es.enc.piles.hand.some((h) => h.uid === uid)) continue;
    const face = faceOf(es.game, es.run, uid);
    if (face === null || !canPlayCard(es, uid)) continue;
    s.slabbed = uid;
    playCard(es, uid, needsTarget(face) ? (targetsOf(es, uid, face)[0] ?? null) : null);
    return;
  }
}

// ---- the module -----------------------------------------------------------------------------------------------------

/** In the Stag's shell: the foe an old shell would hit now, for how much, and how often all that is in it counts. */
export type Hurl = { readonly foe: EnemyUid | null; readonly n: number; readonly rate: number };
/** What the fight's page shows of it (client). */
export type MoultView = {
  /** `old`: how much of her Shell is still on from last turn. `idle`: how much of it gives no Might this turn. */
  readonly holds: number; readonly shell: number; readonly old: number; readonly idle: number; readonly soft: boolean;
  /** Shell she has hung up until her turn ends. */
  readonly hung: number;
  /** The turn's own moult: why it cannot be done now, or null; what it costs, in energy and in health; what it would give; who would smell it. */
  readonly moult: { readonly why: string | null; readonly cost: number; readonly health: number; /** Of that health, what a foe that has sewn her up makes it cost. */ readonly torn?: number; readonly might: number; /** How that comes about (client/stage/worth.ts): the Shell that makes a step of it, and the Might in a step. */ readonly per: number; readonly each: number; /** The energy and the cards it gives in place of Might (Get My Wind Back). */ readonly gets?: number; /** In the Stag's shell: what it hits the nearest foe for, and who that is. */ readonly hurls?: Hurl; /** And what the foes take of it. */ readonly taken?: number; /** What counts as Shell beside what she wears: with nothing on, and for the health she has lost; and the Might that comes with no Shell. */ readonly lent?: number; readonly hurt?: number; readonly cord?: number; /** The Might that comes as limbs grow back. */ readonly back?: number; readonly left: number; /** It is the one moult of this turn, and she is in the first act: later she knows. */ readonly once?: true; readonly smells: readonly EnemyUid[]; readonly after: number };
  readonly limbs: number; readonly lost: number; /** Cards fewer she draws for those she lacks; below nothing where they bring her more. */ readonly fewer: number;
  readonly cast: number; readonly stand: Fight["stand"];
  /** The attacks that lie in the shell in front of her, by name. */
  readonly inIt?: readonly string[];
  /** The attacks of her hand that can go into it, while she is asked for them. */
  readonly goIn?: readonly CardUid[];
  /** How much of a hit each Might of hers stops now, at the price of itself (Barely Felt It); 0 where it stops none. */
  readonly barely: number;
  readonly eyes: number; readonly slip: number; readonly grips: readonly { readonly foe: EnemyUid; readonly n: number }[];
  readonly moults: number; readonly moultsNow: number; readonly shedMost: number; readonly smelt: readonly EnemyUid[]; readonly halved: boolean;
  /** What waits for something to happen: hits that will find an empty shell; what she holds on to, and what it does as the turn ends. */
  readonly decoys: number; readonly most: Fight["most"]; readonly held: readonly { readonly foe: EnemyUid; readonly n: number }[];
  /** The next attack happens so many times, each of its hits so often. A standing cast is tied to her. */
  readonly next: { readonly happens: number; readonly hits: number }; readonly roped: boolean;
  readonly busy: readonly EnemyUid[];
  /** Her shell holds any amount (`holds` is then a number too big to draw). Damage to her health that waits, and when it lands: as this turn ends, or as the next does. */
  readonly boundless: boolean; readonly owed: number; readonly due: number;
  /** Foes shut in a cast, and the Shell they have still to break. */
  readonly shut: readonly { readonly foe: EnemyUid; readonly hp: number; readonly of: number; readonly open: boolean }[];
  /** This turn: her Shell stops nothing; hits that take a limb and not health; the foe held in front of her; foes whose hits land on themselves. Health an attack costs her. */
  readonly chin: boolean; readonly better: number; readonly front: EnemyUid | null; readonly turned: readonly EnemyUid[]; readonly tight: number;
  /** The damage that makes a Might, for each Missed Me she has played this turn. */
  readonly bets?: readonly number[];
  /** Cards more she draws for each limb she lacks (One Is Plenty). */
  readonly brings?: number;
  /** The shell she walked out in, where it is not her own (shells.ts). */
  readonly inShell?: string;
  /** In the Hornet's shell: the energy more she has each turn for her limbs, or less. */
  readonly pace?: number;
  /** What is told in health costs her this part of it, in a shell that has so much less (shells.ts `Kind`). */
  readonly part?: number;
};
export const viewOf = (enc: { readonly mech?: Readonly<Record<string, Json>> | undefined }): MoultView | null => (enc.mech?.[MOULT] as unknown as MoultView | undefined) ?? null;

/** The words for it wherever it is said: the rules, the wiki, the lesson and the note on her Shell, where a stranger looked for it (the lead, 2026-12-23). */
export const DOUBLE = "Shell still on from last turn counts double.";
/** The rules as they are in this shell: her own, or one of a boss (shells.ts). */
export const rulesIn = (kind: Kind) => [
  { id: "moult.shell", text: `What is left of your Shell stays on from turn to turn. ${kind.swells === null ? `${kind.wears === 0 ? "You walk into each fight with none on. " : ""}A shell holds ${kind.holds}${kind.grows === 0 ? "" : " at first"}; what goes over is lost.` : `Yours holds ${kind.holds} at first, and you walk into each fight with it full. A won fight makes it hold ${kind.swells.won} more for good, a hard one or a boss ${kind.swells.hard}. What goes over is lost.`}` },
  { id: "moult.moult", text: `Once a turn, for ${TUNING.cost} energy, moult: shed all your Shell. ${kind.throws > 0 ? `${HURLS} Your` : `Gain 1 Might for every ${TUNING.per} Shell shed, ${kind.grows > 0 ? "your" : "and"}`} ${kind.grows > 0 ? `shell holds ${kind.grows} more, and ` : ""}lost limbs grow back, once a turn. ${DOUBLE}` },
  ...(kind.most === null ? [] : [{ id: "moult.most", text: `No hit takes more than ${kind.most} health off you, and what heals you or costs you health on the road is a quarter of what it was.` }]),
  { id: "moult.smell", text: "Foes smell a moult. One that was not going to attack goes for you instead." },
  { id: "moult.limb", text: `${kind.runs ? "You have as much energy each turn as limbs. " : ""}You draw one card fewer each turn for each limb lost. The first moult of a turn grows them all back. You start with ${COUNT[kind.limbs]!} and never lose the last.` },
  { id: "moult.cast", text: kind.piles ? "The shells you shed pile up in front of you and take the hits before you do. To a card the whole pile is your old shell." : "Your old shell is the last one you shed. Cards use it. One that stands in front of you takes the hits before you do. With one behind you and one in front, cards use the one behind you first." },
];
export const COUNT: Readonly<Record<number, string>> = { 3: "three", 4: "four" };
/** What the old shell does that is thrown, where a moult gives no Might. */
export const HURLS = "The old shell hits the nearest foe for three times the Shell in it, and gives no Might.";
export const RULES = rulesIn(OWN);

const PAYLOAD = "moult";
const options = (): readonly string[] => [""];

/** What the first hand of a run is never without. */
const OPENS: readonly string[] = ["crusher", "cut", "plate"];
/**
 * The first hand of a run is a fair sight of the game: the Crusher, a Cut and a Plate, and no junk. The deck is shuffled as
 * ever, and only a card that is missing or unwanted changes places with one further down. Every later hand is chance alone.
 */
function firstHand(es: EncSim): void {
  if (es.run.lastEncounter !== null) return;
  const { unseen } = es.enc.piles, n = es.game.content.tuning.draw;
  const id = (k: number): string => es.run.deck[unseen[k]!]!.card, junk = (k: number): boolean => defOf(es.game, es.run, unseen[k]!).type === "junk";
  const top = unseen.slice(0, n).map((_, k) => k), below = unseen.slice(n).map((_, k) => n + k);
  const trade = (k: number, from: number | undefined): void => { if (from !== undefined) [unseen[k], unseen[from]] = [unseen[from]!, unseen[k]!]; };
  for (const card of OPENS) {
    if (top.some((k) => id(k) === card)) continue;
    const spare = top.find(junk) ?? top.findLast((k) => !OPENS.includes(id(k)) || top.some((other) => other < k && id(other) === id(k)));
    if (spare !== undefined) trade(spare, below.find((k) => id(k) === card));
  }
  for (const k of top.filter(junk)) trade(k, below.find((from) => !junk(from)));
}

const mechanic: Mechanic<Fight & Json> = {
  id: MOULT, role: "defining", secondWay: false, writes: ["statuses", "block", "hp", "energy"], tuning: {}, rules: RULES, rulesAt: (game) => rulesIn(kindOf(game)), check: () => [],
  init: (es) => {
    const kind = kindOf(es.game);
    firstHand(es);
    return {
      holds: holdsIn(kind, es.run) + sum(es, "holds"), cap: null, ...(kind.limbs === TUNING.limbs ? {} : { few: kind.limbs }),
      shedNow: 0, shedLast: 0, shedMost: 0, shedFight: 0, moultsNow: 0, moults: 0, own: 0, old: 0, oldShed: 0, idle: 0, wet: false, knocked: 0, hurt: 0, lost: 0, spared: 0, lostFight: 0,
      cast: 0, stand: null, roped: 0, eyes: 0, eyesHalf: [], slip: 0, decoys: [], most: null, grips: [], held: [], elbows: [], smelt: [], busy: [], waiters: [], strikes: null,
      again: 0, twice: 0, anyAgain: 0, size: 0, milk: [], softAttacks: 0, swings: 1, lacked: 0, ending: false, staying: false, carry: 0,
      oil: false, wedge: 0, dropped: 0, stuffed: 0, hung: 0, grown: 0, better: 0, chin: false, holding: [], raps: {}, met: {}, metEver: {}, waits: [], tight: 0, tightPer: null,
      counts: [], early: { more: 0, times: 1 }, halfway: [], front: null, doubled: [], turned: [], fell: ((es.run.mech?.[MOULT] ?? {}) as { readonly slain?: number }).slain ?? 0, boundless: false, gained: 0, pastFull: false, hp: es.run.hp, dusk: es.run.hp, brokenBy: 0,
      price: 0, waiting: 0, owed: 0, due: 0, dueHurts: false, putOff: null, shut: [], slab: null, slabbed: null, queue: [], reacting: false, now: null,
    } satisfies Fight as unknown as Fight & Json;
  },
  copy: (s) => copied(s) as Fight & Json,
  acts: {
    menu: (es, s) => (whyNotMoult(es, s) === null ? [PAYLOAD] : []),
    problem: (es, s, payload) => (payload === PAYLOAD ? whyNotMoult(es, s) : "There is no such thing to do."),
    name: (es, s) => `moult: ${es.enc.player.block} Shell for ${mightOf(es, s, es.enc.player.block)} Might`,
    apply(es, s) {
      const health = moultHealth(es, s), by = ownMoults(es, s) > 0 || pressesAgain(es, s) ? SELF.source : splitter(es);
      s.own += 1;
      changeEnergy(es, -moultCost(es));
      if (health > 0) loseHp(es, PLAYER, health, by);
      if (es.enc.outcome === null) moult(es, s);
    },
    play: true,
  },
  ownOp: { apply: (es, s, ev, n, ctx) => (DOES[ev as Does](es, s, n, ctx), true), text: (ev) => ev },
  counter: (es, s, of, ctx) => COUNTS[of as CountOf](es, s, ctx),
  costs: (_es, s, card, face) => face.cost + costMore(s, card),
  costLess: (es, s, card, face) => costLess(es, s, card, face),
  // Where no foe will do, every one is let through, so that `canPlay` can say why in the game's words and not the engine's.
  aimable: (es, s, foe, card) => { const open = foes(es); return open.includes(foe) && (willDo(es, s, card, foe) || !open.some((f) => willDo(es, s, card, f))) && (takesIt(es, s, card, foe) || !open.some((f) => takesIt(es, s, card, f))); },
  canPlay: (es, s, card, face) => {
    const { needs, limb, moults, holds, atBlow } = sideOf(es, card);
    if (holds !== undefined && s.holding.includes(es.run.deck[card]!.card)) return holds;
    if (s.tight > 0 && es.run.hp <= s.tight && defOf(es.game, es.run, card).type === "attack") return `An attack costs you ${s.tight} health.`;
    if (limb === true && limbsOf(s) <= 1) return "You have no limb to spare.";
    // With nobody she can touch, none of them is asked: a card that needs one has the engine's word for it, and every other can be played.
    const all = foes(es), nobody = (will: typeof takesIt): boolean => all.length > 0 && !all.some((foe) => will(es, s, card, foe));
    if (nobody(takesIt)) return all.every((foe) => sated(s, foe)) ? (all.length > 1 ? "They ate last turn." : "It ate last turn.") : "A boss wants two limbs.";
    if (nobody(willDo)) return atBlow === true ? (es.enc.enemies.some((e) => !all.includes(e.uid) && blowOf(es, e.uid) > 0) ? "You cannot reach whoever is about to hit you." : "Nothing is about to hit you.") : sideOf(es, card).moves === true ? "Nobody here has a move to make." : "First it must strike.";
    if (onlyShell(face.effect) && !answered(es, "over") && !answered(es, "skill")) {
      if (holdsRule(es, "noShell")) return "You gain no more Shell.";
      if (es.enc.player.block - shellPrice(es, card) >= holdsNow(s)) return "Your shell is full.";
    }
    const stuck = moults === undefined ? null : whyStuck(es, s);
    return stuck ?? (needs === undefined || met(es, needs, card) ? null : needs.why);
  },
  cardText: cardWords,
  lines: { text: lineWords },
  keepsBlock: (es) => es.enc.player.block,
  keepsHand: (es, s) => (s.staying ? es.enc.piles.hand.map((h) => h.uid) : []),
  draw: (es, s, chassis) => (Math.max(1, chassis - missing(es, s) + s.grown) + s.early.more) * s.early.times,
  foes: {
    acts(es, s, foe) {
      s.strikes = aboutToAttack(es, enemyByUid(es, foe)!) ? foe : null;
      return false;
    },
    acted(es, s, foe) {
      if (s.strikes === foe) s.waiters = s.waiters.filter((w) => w.foe !== foe);
      s.strikes = null;
      const both = s.both?.find((b) => b.foe === foe), e = enemyByUid(es, foe);
      if (both === undefined || e === null) return;
      both.made += 1;
      if (both.made === 2) e.nextStopped = true;
    },
    // A second move it is kept from is not made, and then it has next turn's.
    again(_es, s, foe) {
      const both = s.both?.find((b) => b.foe === foe && b.made === 1);
      if (both === undefined || s.agained === foe) return false;
      s.agained = foe;
      return true;
    },
    reach: (_es, s, foe) => shutOf(s, foe)?.open !== false,
    traits: (es, s, foe) => {
      const cast = shutOf(s, foe);
      return [
        ...(s.busy.includes(foe) ? [{ id: "busy", name: "Eating", says: `It is eating and makes no move this turn.${cannotSmell(es, enemyByUid(es, foe)!) ? "" : " A moult calls it off."} Next turn it takes nothing to eat.` }] : sated(s, foe) ? [{ id: "sated", name: "Has eaten", says: "It ate last turn, so this turn it takes no limb and no old shell." }] : []),
        ...waiting(s, foe),
        ...((s.both ?? []).some((b) => b.foe === foe) ? [{ id: "both", name: "Two moves", says: "It makes its next two moves this turn, and none next turn." }] : (s.rests ?? []).includes(foe) ? [{ id: "rested", name: "Has had its turn", says: "It made two moves last turn and makes none in this one." }] : []),
        ...(cast === null ? [] : [{ id: "shutIn", name: "Shut in", says: `It hits the old shell it is shut in until it breaks.${cast.open ? "" : " Nothing hits it."}`, n: cast.hp }]),
        ...(s.front?.foe === foe ? [{ id: "inFront", name: "Held in front", says: s.front.both ? "This turn the others hit it, and it hits them." : "This turn the others hit it and not you." }] : []),
        ...(s.turned.some((t) => t.foe === foe) ? [{ id: "turned", name: "Between its own legs", says: "This turn its hits land on itself." }] : []),
      ];
    },
  },
  foeDeals: (es, s, foe, amount) => {
    const might = s.turned.some((t) => t.foe === foe && t.might) ? es.enc.player.statuses.grit : 0;
    return (amount + might + (soft(es) ? sum(es, "softHurt") : 0)) * 2 ** (s.doubled.filter((x) => x === foe).length + s.waiters.filter((w) => w.foe === foe).length);
  },
  foeHit: (es, _s, hit) => worse(es, enemyByUid(es, hit.foe)?.statuses.exposed ?? 0, hit.amount),
  beforeBlock(es, s, hit) {
    if (!hit.attack) {
      const { most } = kindOf(es.game), stops = hit.flags.includes(PAST) ? 0 : es.enc.player.block;
      return waits(es, s, hit, most === null ? hit.amount : Math.min(hit.amount, stops + most), hit.amount, true);
    }
    const from = hit.source.src === "enemy" ? hit.source.enemy : null;
    const foe = from === null ? undefined : { foe: from };
    const cast = shutOf(s, from);
    const sure = hit.flags.includes(SURE);
    if (cast !== null) {
      cast.hp -= hit.amount;
      emitMech(es, MOULT, "castHit", hit.amount, () => `It hits the old shell it is shut in for ${hit.amount}.`, foe);
      if (cast.hp <= 0) {
        s.shut = s.shut.filter((x) => x !== cast);
        emitMech(es, MOULT, "castBroken", 1, () => "It is out.", foe);
        later(es, s, "gone");
      }
      return { pass: 0, block: true, amount: 0 };
    }
    if (from !== null && s.turned.some((t) => t.foe === from)) return { pass: hit.amount, block: true, to: from };
    if (from !== null && s.front !== null) {
      const to = from !== s.front.foe ? s.front.foe : s.front.both ? everyFoe(es).find((uid) => uid !== from) : undefined;
      if (to !== undefined) return { pass: hit.amount, block: true, to };
    }
    s.thrown = (s.thrown ?? 0) + hit.amount;
    const amount = s.wedge === 1 ? Math.floor(hit.amount / 2) : hit.amount;
    // What she has piled up is the whole of the Dor's shell, and Loy gets no hit past it.
    const walled = s.stand !== null && kindOf(es.game).piles;
    if (sure && !walled && (s.slip > 0 || s.stand !== null || s.decoys.length > 0 || s.better > 0)) emitMech(es, MOULT, "knows", amount, () => "Loy knows where to hit you.", foe);
    if (outOfIt(s, from) && !sure) {
      emitMech(es, MOULT, "missed", amount, () => "You are not in it any more.", foe);
      later(es, s, "missed", amount, foe);
      return { pass: 0, block: true, amount: 0 };
    }
    if (s.slip > 0 && !sure) {
      s.slip -= 1;
      emitMech(es, MOULT, "missed", amount, () => "It misses.", foe);
      later(es, s, "missed", amount, foe);
      return { pass: 0, block: true, amount: 0 };
    }
    const pass = sure && !walled ? amount : onCast(es, s, amount, from);
    if (pass > 0 && s.decoys.length > 0 && !sure && whyStuck(es, s) === null) {
      const falls = s.decoys.shift() === 2;
      const shed = es.enc.player.block;
      climbs(es, "moult");
      emitMech(es, MOULT, "decoy", pass, () => "It has hold of your old shell.", foe);
      if (!falls || from === null) DOES.chip(es, s, pass, SELF);
      else {
        castGone(es, s);
        pushEffect(es, [own("fallOn", shed)], { ...SELF, subject: { subj: "enemy", uid: from } }, null);
      }
      return { pass: 0, block: true, amount };
    }
    const less = barelyFelt(es, pass, from);
    return arrives(es, s, hit, pass - less, amount - less);
  },
  afterFoeHit(_es, s, hit) {
    if (!hit.attack) return;
    s.met[hit.foe] = (s.met[hit.foe] ?? 0) + 1;
    s.metEver[hit.foe] = (s.metEver[hit.foe] ?? 0) + 1;
  },
  afterHit(es, s, hit) {
    const from = hit.source.src === "enemy" ? hit.source.enemy : null;
    const foe = from === null ? {} : { foe: from };
    const absorbed = hit.absorbed ?? 0, lost = hit.lost ?? 0;
    s.knocked += absorbed;
    s.hurt += lost;
    if (absorbed > 0 && holdsRule(es, "nestKnocked")) s.cast += absorbed;
    if (absorbed > 0 && soft(es)) {
      later(es, s, "broken", absorbed, foe);
      if (from !== null && holdsRule(es, "holed")) s.holed = { foe: from, all: Math.max(...rules(es, "holed")) > 1 };
    }
    if (lost > 0) later(es, s, "hurt", lost, foe);
    readHealth(es, s, foe);
    const pays = rules(es, "breaks");
    if (absorbed > 0 && pays.length > 0) {
      const had = s.brokenBy;
      s.brokenBy += absorbed;
      const might = pays.reduce((n, per) => n + worth(s.brokenBy, per) - worth(had, per), 0);
      if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
    }
    if (!hit.attack || from === null || lost > 0) return;
    later(es, s, "shrugged", 0, foe);
    for (const e of s.elbows) {
      if (!e.each && e.done.includes(from)) continue;
      e.done.push(from);
      applyStatus(es, foeUnit(from), "exposed", e.n, { ...SELF, source: { src: "card", card: e.card, attack: false } });
    }
  },
  foeFell(_es, s, foe) {
    s.fell = foe.maxHp;
    s.shut = s.shut.filter((x) => x.foe !== foe.uid);
    if (s.front?.foe === foe.uid) s.front = null;
    s.turned = s.turned.filter((t) => t.foe !== foe.uid);
    s.grips = s.grips.filter((g) => g.foe !== foe.uid);
    s.held = s.held.filter((h) => h.foe !== foe.uid);
    s.waiters = s.waiters.filter((w) => w.foe !== foe.uid);
    if (s.both !== undefined) s.both = s.both.filter((b) => b.foe !== foe.uid);
  },
  playing(es, s, card, cost, effect: Effect) {
    if (s.slab === null && rules(es, "pays").length > 0) paid(es, s, card, cost);
    s.oil = false;
    delete s.broke;
    s.price = cost;
    const { type } = defOf(es.game, es.run, card), stays = type === "habit";
    // What stays in play does nothing as it is played, and leaves the pepper for the next card.
    const over = (s.slabbed === card ? s.slab!.times : 1) * (stays ? 1 : 1 + s.anyAgain);
    if (!stays) s.anyAgain = 0;
    if (type !== "attack") return echo(effect, over, 1);
    const whole = over * (1 + s.again), hits = 1 + moreHits(s);
    if (soft(es)) s.softAttacks += 1;
    s.again = 0;
    s.twice = 0;
    s.swings = whole * hits;
    s.milk = s.milk.map((left) => left - 1).filter((left) => left > 0);
    return echo(effect, whole, hits);
  },
  handChoice: {
    // One that cannot go in stays in the hand; the page offers none such.
    take(es, s, _ev, card) {
      if (s.stand === null || !goIn(es).includes(card)) return;
      s.stand = { ...s.stand, in: [...(s.stand.in ?? []), card] };
      toDiscard(es, card);
      emitMech(es, MOULT, "loaded", 1, () => `${defOf(es.game, es.run, card).name} goes into the old shell.`);
    },
    words: () => ({ pick: "Put in", done: "No more go in" }),
    // The test players put in what costs the most, and all they may.
    pick(es) {
      const cost = (uid: CardUid): number => playCost(es, uid, faceOf(es.game, es.run, uid)!), dear = goIn(es).filter((uid) => !canPlayCard(es, uid) || cost(uid) > 0);
      return dear.length === 0 ? null : dear.reduce((a, b) => (cost(b) > cost(a) ? b : a));
    },
  },
  // Dusk and what she holds come before what ends a turn, so the module fires that itself, once, and says so.
  firesTurnEnd: true,
  hooks: {
    turnStart(es, s) {
      s.most = s.most == null ? null : { ...s.most, n: s.most.n + 1 }; s.old = es.enc.turn > 1 ? oldNext(s, es.enc.player.block) : 0; s.idle = 0;
      s.wet = false; s.shedNow = 0; s.moultsNow = 0; s.gained = 0; s.own = 0; s.smelt = []; s.ate = s.busy; s.busy = []; s.elbows = []; s.again = 0;
      s.twice = 0; s.anyAgain = 0; s.softAttacks = 0; s.staying = false; s.oil = false; s.dropped = 0; s.wedge = s.wedge === 1 ? 2 : s.wedge;
      s.better = 0; s.chin = false; s.holding = []; s.raps = {}; s.met = {}; s.front = null; s.doubled = [];
      s.waiters = s.waiters.map((w) => ({ ...w, now: false })); s.turned = []; s.due = s.due + s.owed; s.dueHurts = s.waiting === 2; s.owed = 0;
      s.waiting = 0; s.holed = null;
      if (s.both !== undefined) { s.rests = s.both.filter((b) => b.made === 2).map((b) => b.foe); s.both = []; s.agained = null; }
      readHealth(es, s);
      if (s.won !== undefined && s.won.length > 0) {
        const clear = Math.max(0, (s.thrown ?? 0) - s.hurt), might = s.won.reduce((n, per) => n + worth(clear, per), 0);
        s.won = [];
        emitMech(es, MOULT, "missedMe", clear, () => `${clear} of what they threw did not hurt you.`);
        if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
      }
      for (const times of s.halfway.splice(0)) climbs(es, "halfMoult", times * s.knocked);
      if (es.enc.turn === 1) addBlock(es, PLAYER, kindOf(es.game).swells === null ? kindOf(es.game).wears : holdsNow(s), SELF.source);
    },
    afterDraw(es, s) {
      const more = s.carry + s.early.more + paceOf(es, s);
      if (more !== 0) changeEnergy(es, more);
      if (s.early.times > 1) changeEnergy(es, es.enc.player.energy * (s.early.times - 1));
      s.carry = 0;
      s.early = { more: 0, times: 1 };
      s.away = false;
    },
    blockComing(es, s, n) {
      if (holdsRule(es, "noShell")) return 0;
      if (s.pastFull) return n;
      const room = Math.max(0, holdsNow(s) - es.enc.player.block);
      if (n > room) later(es, s, "over", n - room);
      return Math.min(n, room);
    },
    statusApplied(_es, s, put) {
      if (put.status === "grit" && put.unit.unit === "player") s.gained += Math.max(0, put.n);
    },
    blockGained(es, s, n, by) {
      // What came off her earlier this turn does not come back old.
      s.old = Math.min(s.old ?? 0, es.enc.player.block - n);
      s.idle = Math.min(s.idle ?? 0, es.enc.player.block - n);
      later(es, s, "shell", n);
      if (by?.src === "card") later(es, s, "given", n);
    },
    cardExhausted(es, s) {
      if (es.enc.piles.resolving !== null) s.stuffed += 1;
      later(es, s, "gone");
    },
    cardPlayed(es, s, card) {
      s.dropped = 0;
      s.stuffed = 0;
      s.swings = 1;
      s.lacked = s.lost;
      if (sideOf(es, card).holds !== undefined) s.holding.push(es.run.deck[card]!.card);
      const type = defOf(es.game, es.run, card).type;
      if (type !== "attack") return isFavor(es.run, card) ? undefined : later(es, s, "skill");
      s.held = [];
      if (s.tight > 0) loseHp(es, PLAYER, s.tight, { src: "card", card, attack: false });
    },
    cardDone(es, s) {
      readHealth(es, s);
      react(es, s);
      if (s.slab !== null) {
        s.slabbed = null;
        drive(es);
        if (es.enc.outcome === null) nextOfSlab(es, s);
        if (s.slab !== null) return;
      }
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
      s.knocked = 0;
      s.dusk = es.run.hp;
      s.hurt = 0;
      s.thrown = 0;
      // What stays by itself (Long Belt) does not come a second time.
      s.carry = s.staying ? Math.max(0, es.enc.player.energy - Math.max(0, ...staticsOf(es, "energyCarry").map(({ cap }) => cap))) : 0;
      if (hurdled(es, s)) {
        s.wedge = 1;
        emitMech(es, MOULT, "wedge", 1, () => "She gets down behind the hurdle.");
      }
      const alone = (es.enc.turnState.attacksPlayed ?? 0) <= 1;
      for (const { foe, n, twice } of s.waits.splice(0)) {
        if (!alone || enemyByUid(es, foe) === null) continue;
        applyStatus(es, foeUnit(foe), "bleeding", n, SELF);
        if (twice) applyStatus(es, foeUnit(foe), "bleeding", enemyByUid(es, foe)!.statuses.bleeding, SELF);
      }
      if (soft(es)) for (const { more, times } of s.counts) s.early = { more: s.early.more + more, times: s.early.times * times };
      s.counts = [];
      if (s.bets !== undefined) { s.won = soft(es) ? s.bets : []; s.bets = []; }
      // Before the nail gives her Shell back: she has ended her turn Soft for whatever asks that.
      fireHook(es, { on: "mech", id: MOULT, ev: "dusk" satisfies Happened });
      drive(es);
      if (es.enc.outcome !== null) return;
      if (s.hung > 0) addBlock(es, PLAYER, s.hung);
      s.hung = 0;
      const rags = sum(es, "rags");
      if (rags > 0) for (const _ of handAtEndOfTurn(es).thrown) addBlock(es, PLAYER, rags);
      for (const { foe, n, might } of [...s.grips]) {
        if (es.enc.outcome !== null) return;
        if (!foes(es).includes(foe)) continue;
        emitMech(es, MOULT, "pinch", n, () => "", { foe });
        dealHit(es, SELF.source, PLAYER, foeUnit(foe), n, might === true);
      }
      for (const h of [...s.held]) {
        if (es.enc.outcome !== null) return;
        if (!foes(es).includes(h.foe)) continue;
        emitMech(es, MOULT, "pinch", h.n, () => "", { foe: h.foe });
        asHeld(es, () => dealHit(es, { src: "card", card: h.card, attack: true }, PLAYER, foeUnit(h.foe), h.n, true));
        h.n += h.more;
      }
      fireHook(es, { on: "turnEnd" });
      drive(es);
      if (s.due > 0 && es.enc.outcome === null) {
        const due = s.due;
        s.due = 0;
        loseHp(es, PLAYER, due, s.putOff == null ? undefined : { src: "card", card: s.putOff, attack: false });
      }
      if (es.enc.outcome === null) readHealth(es, s);
      s.away = true;
      if (!holdsRule(es, "unhealed")) return;
      for (const e of es.enc.enemies) if (e.statuses.exposed > 0) e.exposedFresh = true;
    },
  },
  value: (es, s) => leftStanding(es, s0(s)),
  wonValue: () => 0,
  turnsLeft: (es) => Math.min(6, Math.max(1, es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0) / ([20, 38, 65][es.run.act - 1] ?? 65))),
  observe: (es, s): Json => ({
    holds: holdsNow(s), shell: es.enc.player.block, old: oldOf(es, s), idle: among(es, s.idle ?? 0, es.enc.player.block), soft: soft(es), hung: s.hung ?? 0,
    moult: { why: whyNotMoult(es, s), cost: moultCost(es), health: whyNotMoult(es, s) === null ? moultHealth(es, s) : 0, might: mightOf(es, s, es.enc.player.block), per: s.wind ?? perOf(s), each: s.wind == null ? eachOf(es, s) : 1, ...(s.wind == null ? {} : { gets: getsOf(es, s)! }), ...(kindOf(es.game).throws > 0 ? { hurls: { foe: foes(es)[0] ?? null, n: hurlsOf(es, s, es.enc.player.block), rate: rateOf(es) * kindOf(es.game).throws } satisfies Hurl } : {}), left: ownMoults(es, s), ...(es.run.act === 1 && ownMoults(es, s) === 1 && moultsAgain(es).length === 0 ? { once: true as const } : {}), smells: smellers(es), after: afterMoult(es, s) },
    limbs: limbsOf(s), lost: s.lost, fewer: missing(es, s), cast: s.cast, stand: s.stand, ...(s.stand?.in === undefined ? {} : { inIt: s.stand.in.map((uid) => defOf(es.game, es.run, uid).name) }), ...(asksToLoad(es) ? { goIn: goIn(es) } : {}), barely: barelyNow(es), eyes: eyesOf(s, es.enc.player.block), slip: s.slip, grips: s.grips.map(({ foe, n, might }) => ({ foe, n: takes(es, foe, n, SELF.source, might === true) })),
    moults: s.moults, moultsNow: s.moultsNow, shedMost: s.shedMost, smelt: s.smelt, halved: s.wedge === 1,
    decoys: s.decoys.length, most: s.most ?? null, held: s.held.map(({ foe, n, card }) => ({ foe, n: asHeld(es, () => takes(es, foe, n, { src: "card", card, attack: true }, true)) })), next: { happens: 1 + s.again, hits: 1 + moreHits(s) }, roped: s.roped > 0, busy: s.busy,
    boundless: s.boundless, owed: s.owed, due: s.due, shut: s.shut, chin: s.chin, better: s.better, front: s.front?.foe ?? null, turned: s.turned.map((t) => t.foe), tight: s.tight, ...((s.bets?.length ?? 0) > 0 ? { bets: s.bets! } : {}), ...(holdsRule(es, "handless") ? { brings: sum(es, "handless") } : {}), ...(kindOf(es.game).part === 1 ? {} : { part: kindOf(es.game).part }), ...(kindOf(es.game).runs ? { pace: paceOf(es, s) } : {}), ...(es.game.content.deal === undefined ? {} : { inShell: es.game.content.deal }),
  } satisfies MoultView) as unknown as Json,
  counts: [
    { id: "holds", name: "Shell", on: "fight", says: RULES[0]!.text, read: (es: EncSim) => es.enc.player.block, set: (es: EncSim, _s: Json, n: number) => void (es.enc.player.block = n), claims: { raisedBy: ["card"], loweredBy: ["turn", "card"], does: [{ move: "guards", when: "foes" }] } },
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
    0.75 * Math.min(shell, 18 * es.run.act) + 0.35 * Math.max(0, shell - 18 * es.run.act) + 0.6 * (s.stand?.hp ?? 0) + 9 * (s.stand?.in?.length ?? 0) - 3 * missing(es, s) * Math.min(2, turns) + (s.wind == null ? 0 : 2.5 * (getsOf(es, s) ?? 0)) + (s.bets?.length ?? 0) * 3
    + 0.05 * Math.min(120, holdsNow(s)) + 0.35 * (s.eyes + 14 * s.eyesHalf.length) + 6 * Math.min(3, s.slip) + 8 * s.decoys.length + s.held.reduce((n, h) => n + 0.7 * (h.n + es.enc.player.statuses.grit) * turns, 0) + s.grips.reduce((n, g) => n + 0.6 * g.n * turns, 0) - s.waiters.reduce((n, w) => n + 0.25 * blowOf(es, w.foe), 0) + es.enc.player.statuses.grit * (1.1 * turns - 1) + (s.cast > 0 ? 0.04 * s.cast : 0)
  );
}

export const moultRule = mechanic as unknown as Mechanic;
/** The deck's worth is by the card's own numbers until a table is measured (HOW, section 3). */
export const relicWorthless = (_game: Game): number => 0;
