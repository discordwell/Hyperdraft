// What the cards do that the engine has no word for: who is away and comes home, what goes back into the draw pile and costs nothing
// until the reset, what waits for the reset or for the dry turn. Each word is one entry of DOES, by the name `limit(...)` gives it on a
// card; what they keep in a fight is `deeds` of the fight (night.ts). limit.ts asks here at the places its rule has anyway.

import type { Amount, CardDef, CardFace, CardNow, CardUid, DelayedEffect, Effect, EffectCtx, EncSim, EnemyState, EnemyUid, FoeHit, FoeTrait, Game, GameState, Mechanic, Op, PlayWay, RunState } from "../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, aboutToAttack, addBlock, beginModuleChoice, beginPick, cannotPlay, cardId, changeEnergy, changeStacks, cloneState, createCard, createLog, defOf, effectText, encSim, endTurn, enemyByUid, enemyDef, evalAmount, faceNow, faceOf, fireHook, gainPlace, handAtEndOfTurn, hesitate, loseHp, needsTarget, nextAction, partsInHand, playCard, playsAlone, pushEffect, redrawPiles, relicDef, relicId, rollBelow, runEffect, runPushed, showAgain, showMove, staticsOf, targetsOf, toDiscard, toExhausted, toHandFree, toHandOrDiscard, textAtEach, touchable, withNumbers, yourDoing, zoneOf } from "../../../packages/core/src/index.ts";
import { FOR_NOW, LETTER } from "./given.ts";
import * as krampus from "./krampus.ts";
import { now, set, turnNow, type Fight } from "./night.ts";
import { type Carrier, apart, badged, cardsMore, carriedBy, carriers, counted, fullIn, grows, halved, has, keptLess, learned, less as lessByThings, oneMore, ownLess, paidThisTurn, plays, printed, refill, underlined, watches, wedged } from "./things.ts";
import { firstMove } from "./ways.ts";
import { type Said, junkSays, spread } from "./said.ts";
import { inParts, limit, limitAt, type LimitWord } from "./words.ts";

/**
 * `home`: how many have come home this turn. `opened`: presents opened this turn; `back`: those of them that can still go back, into the
 * sack or to whoever gave it. `alarm`: Block that waits for the dry turn. `lights`: his Block stays until the reset. `times`: how often each kind of card was
 * played since the reset. `memo`: cards that cost nothing once a turn, `had` those that did this turn. `free`: cards of this turn that
 * still cost nothing, `first`: the next one does, on whatever turn. `less`: how much less a card costs until it is played. `aside`: cards that wait beside the hand; `sent`: cards that
 * are away, and the foe each was sent to; `builds`: what comes down at the reset, and on whom; `fixed`: a build whose foe is gone, with
 * its number, back in the hand. `mine`: cards that are in his hand again next turn. `late`: foes put off since the reset.
 * `today`: how much less a card costs this turn, `taken`: those taken out of the discard pile this turn.
 * `last`: what the last card he played this turn did, with its numbers; null where it was used up. `skip`: this turn is sat out, and what becomes of his
 * hand. `press`: the blow that comes together until the turn ends: on whom, how large, how much of the limit is in it, and how much more each attack
 * adds. `parts`: what is in a card that is paid for in parts. `stake`: presents that are lost with the next health he loses. `halves`: those nobody has opened yet. `shift`: another
 * turn comes before the foes act, or this is it. `kinds`: what he played this turn, in order; `gifts`: cards that came home by themselves, which cost nothing
 * and use up nothing that makes others cheaper. The rest is of the card being played: `spent` of the limit on it, whom it `felled`, the foe
 * `grown`: how much more each of his attacks does in this fight, `ever`: how often each kind of card was played in it, `taught`: how much more those do who are
 * sent from now on, `cached`: cards of his that are Cached in this fight besides those that say so, `learned`: how much more each hit of a card that was sent does. `push`: what his next hit is multiplied by, `pushed`: whom that hit has met so far. `clicks`: cards until the click counter pays.
 * it is `for`, how many cards it has `thrown`, and `call`, that everybody is to come home behind it, with a card to draw for each or none.
 */
export type Deeds = {
  readonly home: number; readonly opened: number; readonly back: readonly (string | null)[]; readonly alarm: number; readonly lights: boolean;
  readonly times: Readonly<Record<string, number>>; readonly memo: readonly CardUid[]; readonly had: readonly CardUid[]; readonly free: number; readonly first: boolean;
  readonly less: Readonly<Record<string, number>>; readonly aside: readonly { readonly card: CardUid; readonly less: number }[];
  readonly sent: Readonly<Record<string, EnemyUid | null>>; readonly builds: readonly { readonly card: CardUid; readonly n: number; readonly foe: EnemyUid }[];
  readonly fixed: Readonly<Record<string, number>>; readonly mine: readonly CardUid[]; readonly late: readonly EnemyUid[];
  readonly kinds: readonly string[]; readonly gifts: readonly CardUid[]; readonly today: Readonly<Record<string, number>>; readonly taken: readonly CardUid[];
  readonly last: { readonly card: CardUid; readonly effect: Effect } | null; readonly skip: "goes" | "stays" | null;
  readonly press: { readonly card: CardUid; readonly foe: EnemyUid; readonly n: number; readonly size: number; readonly more: number } | null;
  readonly parts: Readonly<Record<string, number>>; readonly stake: number; readonly halves: number; readonly shift: "next" | "now" | null;
  readonly spent: number; readonly felled: readonly string[]; readonly for: EnemyUid | null; readonly thrown: number; readonly call: number | null;
  readonly grown: number; readonly ever: Readonly<Record<string, number>>; readonly taught: number; readonly learned: Readonly<Record<string, number>>; readonly push: number; readonly pushed: readonly EnemyUid[]; readonly clicks?: number; readonly cached?: readonly CardUid[];
};
export const NO_DEEDS: Deeds = { home: 0, opened: 0, back: [], alarm: 0, lights: false, times: {}, memo: [], had: [], free: 0, first: false, less: {}, aside: [], sent: {}, builds: [], fixed: {}, mine: [], late: [], kinds: [], gifts: [], today: {}, taken: [], last: null, skip: null, press: null, parts: {}, stake: 0, halves: 0, shift: null, spent: 0, felled: [], for: null, thrown: 0, call: null, grown: 0, ever: {}, taught: 0, learned: {}, push: 1, pushed: [] };

const its = (es: EncSim): Deeds => now(es).deeds;
const put = (es: EncSim, d: Partial<Deeds>): void => set(es, { deeds: { ...its(es), ...d } });
const without = <T>(of: Readonly<Record<string, T>>, key: CardUid): Readonly<Record<string, T>> => { const { [key]: _, ...rest } = of; return rest; };

/** Which card it is; Putri's copy of one is that one. */
const kindOf = (es: EncSim, uid: CardUid): string => es.run.deck[uid]?.card.replace(FOR_NOW, "") ?? "";
/** The number behind a word of this module on a face; undefined where the word is not on it. */
const wordOn = (face: CardFace | null | undefined, ev: LimitWord): Amount | undefined => (face?.effect.find((o) => o.op === "mech" && o.id === "limit" && o.ev === ev) as { readonly n: Amount } | undefined)?.n;
const says = (es: EncSim, uid: CardUid, ev: LimitWord): boolean => wordOn(faceOf(es.game, es.run, uid), ev) !== undefined;
/** The numbers of a power or an artifact that is in force, one for each copy, by the name it has on its face. */
const inForce = (es: EncSim, of: string): readonly number[] => staticsOf(es, "mech").filter((m) => m.id === "limit" && m.of === of).map((m) => m.n);
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/** What an artifact does is said without a card. */
export const NOBODY = 0 as CardUid;
const by = (es: EncSim, card: CardUid, target: EnemyUid | null = null): EffectCtx => ({ source: card === NOBODY ? { src: "relic", relic: relicId("walkie") } : { src: "card", card, attack: defOf(es.game, es.run, card).type === "attack" }, target, subject: null, paired: false });
const blow = (amount: number): Op => ({ op: "damage", amount, times: 1, target: { sel: "chosen" } });
const sweep = (amount: number): Op => ({ op: "damage", amount, times: 1, target: { sel: "allEnemies" } });
/** Those a blow of his can get at: nobody behind the cookie banner, no Heisenbug that was looked at. */
const there = (es: EncSim): readonly EnemyState[] => touchable(es).filter((e) => e.hp > 0);
const weakest = (es: EncSim): EnemyUid | null => there(es).reduce<EnemyState | null>((least, e) => (least === null || e.hp < least.hp ? e : least), null)?.uid ?? null;

// ---- the limit as the cards see it ---------------------------------------------------------------------------------------

/** What the next reset by the clock still has to give. */
export const comes = (es: EncSim): number => gives(es, krampus.clockGives(es));
/** What he has after a clock reset of `n`: that, less what is owed of it; or what he has now, or nothing, where a card has taken the refill away. */
export function gives(es: EncSim, n: number): number {
  const is = refill(es);
  return is === "kept" ? es.enc.player.energy : krampus.comesTo(es, is === "gone" ? 0 : n - now(es).owed);
}
const isDry = (es: EncSim): boolean => turnNow(now(es)) === "dry";
/** Tokens that are missing from a whole bar, whoever took them. */
const gone = (es: EncSim): number => Math.max(0, fullIn(es) - es.enc.player.energy);
const faultsOn = (e: EnemyState | null): number => (e?.statuses as Record<string, number> | undefined)?.["bleeding"] ?? 0;
const oneAndAHalf = (n: number): number => Math.floor(1.5 * n);

/** What a card may count, by the words its text says it with. */
export const COUNTED: Readonly<Record<string, (es: EncSim, ctx: EffectCtx) => number>> = {
  "missing token": gone,
  "token you have left": (es, { source }) => (source.src === "card" && es.enc.piles.resolving === source.card ? its(es).spent : es.enc.player.energy),
  "time you have played it since the reset": (es, { source }) => (source.src === "card" ? (its(es).times[kindOf(es, source.card)] ?? 0) : 0),
  "time this foe was hit this turn": (es, { target }) => (target === null ? 0 : (now(es).kept[target]?.blows ?? 0)),
  "time you have played it this fight": (es, { source }) => (source.src === "card" ? (its(es).ever[kindOf(es, source.card)] ?? 0) : 0),
  "Fault on this foe": (es, { target }) => (target === null ? 0 : faultsOn(enemyByUid(es, target))),
  "that will not hit you this turn": (es, { target }) => { const e = target === null ? null : enemyByUid(es, target); return e !== null && !aboutToAttack(es, e) ? 1 : 0; },
  "token you spent this turn": (es) => now(es).used,
  "one and a half times your Block": (es) => oneAndAHalf(es.enc.player.block),
  "reset opened this turn": (es) => Math.min(1, its(es).opened),
};

// ---- what a card costs ---------------------------------------------------------------------------------------------------

const takesAll = (face: CardFace): boolean => wordOn(face, "allLeft") !== undefined;
export const costs = (es: EncSim, uid: CardUid, face: CardFace): number => (takesAll(face) ? es.enc.player.energy : inParts(face) ? 0 : krampus.costs(es, uid, face.cost));
/** What makes this card itself cost nothing now. */
function freeItself(es: EncSim, uid: CardUid, face: CardFace): "lasts" | "memo" | null {
  const d = its(es), kind = kindOf(es, uid);
  return now(es).again.includes(kind) || d.fixed[uid] !== undefined || (isDry(es) && wordOn(face, "dryFree") !== undefined) ? "lasts" : d.memo.includes(uid) && !d.had.includes(uid) ? "memo" : null;
}
/**
 * How far those who come back in one turn have climbed at the `n`th of them: a step at the 1st, the 3rd, the 6th, the 10th, the 15th and so on without an
 * end (the owner, 2026-12-26: "the first one scales you once, then after two more you scale again, then after 3 more you scale again", and "Subagent bonus
 * absolutely should go past the 10th; if you've made that kind of degenerate build you should get to enjoy it!"). No limit on it, nor on what it adds up to.
 */
const stepOf = (n: number): number => Math.floor((Math.sqrt(8 * n + 1) - 1) / 2), climbs = (n: number): boolean => stepOf(n) > stepOf(n - 1);
/** What pays for the next card, whichever it is. */
const paysNext = (es: EncSim): "candle" | "first" | "free" | null => { const d = its(es); return isDry(es) && paidThisTurn(es) === 0 && has(es.run, "candle") ? "candle" : d.first ? "first" : d.free > 0 ? "free" : null; };
/** What makes this card cost nothing now, the thing that lasts before the thing that is used up by it. */
const freeBy = (es: EncSim, uid: CardUid, face: CardFace) => { const own = freeItself(es, uid, face); return own === "lasts" ? own : (paysNext(es) ?? own); };
/** Crunch Time's, and Carbon Paper's for the second of a kind. */
const crunches = (es: EncSim, uid: CardUid): number => (isDry(es) && defOf(es.game, es.run, uid).type === "attack" ? inForce(es, "crunch").length : 0);
const copies = (es: EncSim, kind: string): number => (has(es.run, "carbon") && its(es).kinds.filter((k) => k === kind).length === 1 ? 1 : 0);
/** How much less it costs by what the cards do, and Carbon Paper; `itself`: without what pays for the next card, whichever it is. */
function cheaper(es: EncSim, uid: CardUid, face: CardFace, itself = false): number {
  if (takesAll(face) || inParts(face)) return 0;
  if ((itself ? freeItself : freeBy)(es, uid, face) !== null) return costs(es, uid, face);
  const d = its(es);
  return (d.less[uid] ?? 0) + (d.today[uid] ?? 0) + (wordOn(face, "lessPlayed") === undefined ? 0 : d.kinds.length) + crunches(es, uid) + copies(es, kindOf(es, uid));
}
/** The same with `also`, what the reindeer take off it. */
export const less = (es: EncSim, uid: CardUid, face: CardFace, also: number): number => (takesAll(face) ? 0 : cheaper(es, uid, face) + also);
/** What pays for so many cards and no more: not a number of any card's own, so the page draws it as marks (client/light.tsx `Marks`). */
export type Pays = ReturnType<typeof paysNext> & string | Carrier;
/** Why a card costs something else than is printed on it, and for how long: `by`, whose doing it is (signs.ts `whySays`). */
export type Why = { readonly by: string | null; readonly is: number | "nothing" | "double"; readonly until: "played" | "turn" | "next" | "reset" | "fight"; readonly once?: true };
const cardCalled = (es: EncSim, id: string): string => es.game.content.cards[id as never]!.name, thingCalled = (es: EncSim, id: string): string => relicDef(es.game.content, relicId(id)).name;
/** What pays for the next card, whichever it is, by the name of who gave it. */
const PAYER: Readonly<Record<Pays, (es: EncSim) => Why>> = {
  candle: (es) => ({ by: thingCalled(es, "candle"), is: "nothing", until: "next" }), first: (es) => ({ by: cardCalled(es, "context"), is: "nothing", until: "next" }),
  free: (es) => ({ by: cardCalled(es, "friday"), is: "nothing", until: "turn" }), haiku: (es) => ({ by: thingCalled(es, "haiku"), is: "nothing", until: "turn" }), suitcase: (es) => ({ by: thingCalled(es, "jorge"), is: "nothing", until: "turn" }),
};
/** (the owner's list, 2026-12-25) "Nobody should have to guess which of his cards is cheap for what reason." The same as `cheaper` counts, told one by one. */
function whyOf(es: EncSim, uid: CardUid, face: CardFace, free: boolean, by: Pays | null): readonly Why[] {
  const d = its(es), kind = kindOf(es, uid), lasts = inForce(es, "warm").length > 0 ? "fight" : "reset", less = (by: string | null, is: number, until: Why["until"]): readonly Why[] => (is > 0 ? [{ by, is, until }] : []);
  const itself = free ? null : freeItself(es, uid, face), own: readonly Why[] = free ? [{ by: "Back again", is: "nothing", until: "played" }]
    : itself === "memo" ? [{ by: cardCalled(es, "memoize"), is: "nothing", until: "reset", once: true }]
    : itself === "lasts" ? [now(es).again.includes(kind) ? { by: null, is: "nothing", until: lasts } : d.fixed[uid] !== undefined ? { by: "Built", is: "nothing", until: "played" } : { by: null, is: "nothing", until: "turn" }]
    : [
      ...less(cardCalled(es, "stash"), d.less[uid] ?? 0, "played"), ...less(cardCalled(es, "cherry"), d.today[uid] ?? 0, "turn"),
      ...less(null, wordOn(face, "lessPlayed") === undefined ? 0 : d.kinds.length, "turn"), ...less(cardCalled(es, "crunch"), crunches(es, uid), "turn"),
      ...less(thingCalled(es, "carbon"), copies(es, kind), "turn"), ...less(thingCalled(es, "fable"), keptLess(es, uid, costs(es, uid, face)), "turn"), ...less(thingCalled(es, "meter"), halved(es, face, costs(es, uid, face)), "turn"),
    ];
  return [...(own[0]?.is !== "nothing" && krampus.costs(es, uid, 1) > 1 ? [{ by: "On his list", is: "double" as const, until: "played" as const }] : []), ...own, ...(by === null ? [] : [PAYER[by](es)])];
}
/**
 * What each card in the hand costs by itself, and which of them would pay for it now; and how many each of them still pays for. One that was given
 * back or came home (the engine's `free`) costs nothing by itself, whatever is printed on it.
 */
export function paying(es: EncSim): { readonly cards: Readonly<Record<number, { readonly own: number; readonly by: Pays | null; readonly why: readonly Why[] }>>; readonly marks: readonly { readonly by: Pays; readonly n: number; readonly of: number }[] } {
  const d = its(es), next = paysNext(es), more = carriers(es);
  const cards = es.enc.piles.hand.flatMap(({ uid, free }) => {
    const face = faceOf(es.game, es.run, uid);
    if (face === null || face.keywords.includes("unplayable")) return [];
    const cost = costs(es, uid, face), itself = cheaper(es, uid, face, true), all = takesAll(face) || inParts(face), by = all || d.gifts.includes(uid) ? null : (next ?? (free === true ? null : carriedBy(es, face, itself + ownLess(es, uid, face, cost) < cost)));
    return [[uid, { own: free === true ? 0 : all ? cost : Math.max(0, cost - itself - ownLess(es, uid, face, cost)), by, why: all || cost === 0 ? [] : whyOf(es, uid, face, free === true, by) }] as const];
  });
  return { cards: Object.fromEntries(cards), marks: [...(next === "candle" ? [{ by: "candle" as const, n: 1, of: 1 }] : []), ...(d.first ? [{ by: "first" as const, n: 1, of: 1 }] : []), ...(d.free > 0 ? [{ by: "free" as const, n: d.free, of: d.free }] : []), ...more] };
}
/** It is paid for: what was used up by its being cheaper. Says whether it had cost nothing without a reindeer. */
function paidFor(es: EncSim, uid: CardUid): boolean {
  const d = its(es), face = faceOf(es.game, es.run, uid)!, kind = kindOf(es, uid);
  if (d.gifts.includes(uid)) { put(es, { less: without(d.less, uid), gifts: d.gifts.filter((c) => c !== uid), felled: [] }); return true; }
  if (inParts(face)) { put(es, { felled: [], kinds: [...d.kinds, kind] }); return false; }
  const by = freeBy(es, uid, face), free = !takesAll(face) && cheaper(es, uid, face) >= costs(es, uid, face);
  put(es, { less: without(d.less, uid), today: without(d.today, uid), free: Math.max(0, d.free - 1), first: false, felled: [], kinds: [...d.kinds, kind], ...(by === "memo" ? { had: [...d.had, uid] } : {}) });
  return free;
}
/** What a card says of itself, which is not what it does. */
const ITSELF: readonly LimitWord[] = ["cached", "onTop", "stays", "above", "outlasts", "mine", "dryFree", "onlyEmpty", "allLeft", "thrown", "lessPlayed", "firstCard"];
/** It is paid for, `cost` of it: what it does now, an attack into the press where there is one, and what is remembered of it. */
export function playing(es: EncSim, uid: CardUid, cost: number, effect: Effect, given: boolean): Effect {
  const gift = its(es).gifts.includes(uid), free = paidFor(es, uid) || given, face = faceOf(es.game, es.run, uid)!, { type } = defOf(es.game, es.run, uid);
  krampus.paid(es, uid);
  const into = type === "attack" ? pressed(es, effect) : effect, does = plays(es, uid, cost, into, free);
  const noted = !gift && wordOn(face, "paste") === undefined, again = noted && type !== "habit" && type !== "junk" && !inParts(face) && !face.keywords.includes("exhaust");
  if (noted) put(es, { last: again ? { card: uid, effect: effect.filter((o) => o.op !== "mech" || !ITSELF.includes(o.ev as LimitWord)) } : null });
  return [...(again ? [limit("note", 0)] : []), ...(into === effect ? [] : [limit("press", cost)]), ...does];
}
/** With a press open an attack's blows go into it, and the rest of it happens. */
const pressed = (es: EncSim, effect: Effect): Effect =>
  its(es).press === null || !effect.some((o) => o.op === "damage") ? effect : effect.flatMap((o) => (o.op !== "damage" ? [o] : Array.from({ length: typeof o.times === "number" ? o.times : 1 }, () => limit("joins", o.amount))));
/** What this card would use of the limit now. */
const uses = (es: EncSim, uid: CardUid, face: CardFace): number => { const cost = costs(es, uid, face); return Math.max(0, cost - less(es, uid, face, lessByThings(es, uid, face, cost))); };
/** How much of the limit a blow of this card stands for: what it used, or would use now, or what the cards in the press used together, for the one that opened it. */
export function sizeOf(es: EncSim, uid: CardUid): number {
  const { press, spent } = its(es), face = faceOf(es.game, es.run, uid);
  return press?.card === uid ? press.size : es.enc.piles.resolving === uid ? spent : face === null ? 0 : uses(es, uid, face);
}
/** The limit went from `before` to `after`. */
export function moved(es: EncSim, before: number, after: number): void {
  if (after < before && es.enc.piles.resolving !== null) put(es, { spent: before - after });
  // At once, whatever emptied it: as a card is paid for nothing is running yet that would pick it up.
  if (after === 0 && before > 0) runPushed(es, () => fireHook(es, { on: "mech", id: "limit", ev: "empty" }));
}
/** So many more, over a whole bar as well. */
const gains = (es: EncSim, n: number): void => { if (n > 0) changeEnergy(es, n); };

/** "1 token", "4 tokens". */
export const tokens = (n: number): string => `${n} token${n === 1 ? "" : "s"}`;

// ---- what a card may be played at ----------------------------------------------------------------------------------------

const can = (es: EncSim, foe: EnemyUid): boolean => !its(es).late.includes(foe) && enemyByUid(es, foe)?.intent?.hesitate === false;
function waysOf(es: EncSim, uid: CardUid): readonly PlayWay[] {
  const face = faceNow(es, uid);
  if (face === null) return [];
  if (wordOn(face, "present") !== undefined) return now(es).sack > 0 ? [{ target: null, how: "" }] : [];
  if (wordOn(face, "paste") !== undefined) { const { last } = its(es); return last === null ? [] : waysAt(es, uid, { ...face, effect: last.effect }); }
  if (inParts(face)) return partsOf(es, uid).flatMap(({ how, whole }): PlayWay[] => (whole ? targetsOf(es, uid, { ...face, effect: [blow(0)] }).map((target) => ({ target, how })) : [{ target: null, how }]));
  return waysAt(es, uid, face);
}
function waysAt(es: EncSim, uid: CardUid, face: CardFace): readonly PlayWay[] {
  if (wordOn(face, "delegate") !== undefined) return [{ target: null, how: "1" }, { target: null, how: "2" }];
  if (!needsTarget(face) || playsAlone(es, uid, face)) return [{ target: null, how: "" }];
  const foes = targetsOf(es, uid, face);
  return (wordOn(face, "bothNext") !== undefined ? foes.filter((f) => can(es, f)) : wordOn(face, "plug") !== undefined ? foes.filter((f) => enemyByUid(es, f)?.intent?.hesitate === false) : foes).map((target) => ({ target, how: "" }));
}
/** As much as he likes of what he has, the most of it first; the part that makes it whole is aimed at somebody. */
export const WHOLE = 12;
const partsOf = (es: EncSim, uid: CardUid): readonly { readonly how: string; readonly whole: boolean }[] => { const more = WHOLE - (its(es).parts[uid] ?? 0); return Array.from({ length: Math.min(more, es.enc.player.energy) }, (_, i) => i + 1).reverse().map((n) => ({ how: String(n), whole: n === more })); };
const memoable = (es: EncSim, uid: CardUid): boolean => { const face = faceOf(es.game, es.run, uid); return face !== null && face.cost > 0 && !inParts(face) && !face.keywords.includes("unplayable"); };
/** What Memoize+ takes besides: whatever comes back once it is Cached, Rewrite It from Scratch too, which is paid in parts and never by it. */
const cacheable = (es: EncSim, uid: CardUid): boolean => { const face = faceOf(es.game, es.run, uid); return face !== null && !face.keywords.includes("unplayable") && !face.keywords.includes("exhaust") && defOf(es.game, es.run, uid).type !== "habit"; };
const isCached = (es: EncSim, uid: CardUid): boolean => says(es, uid, "cached") || its(es).cached?.includes(uid) === true;
/** Junk has no face: nobody puts it aside or sends it anywhere, for there is nothing it could do when it is back. */
const faced = (es: EncSim, uid: CardUid): boolean => faceOf(es.game, es.run, uid) !== null;
/** Whether a card asked for is marked first and goes only as he is done; a fight that began before 28 December 2026 takes each as it is pressed. */
const marksFirst = (es: EncSim): boolean => now(es).marks === true;
/** Not sent by Fan Out: a card that asks something as it is played, or can be played only then and then. */
const ASKS: readonly LimitWord[] = ["fan", "put", "delegate", "onlyEmpty", "firstCard", "paste", "refund"];
const stashable = (es: EncSim, uid: CardUid): boolean => faced(es, uid) && !inParts(faceOf(es.game, es.run, uid));
const handOf = (es: EncSim, but: CardUid | null, takes: (uid: CardUid) => boolean = () => true): readonly CardUid[] => es.enc.piles.hand.map((h) => h.uid).filter((uid) => uid !== but && takes(uid));
export function refused(es: EncSim, uid: CardUid, face: CardFace): string | null {
  const d = its(es), pastes = wordOn(face, "paste") !== undefined, owes = wordOn(pastes ? { ...face, effect: d.last?.effect ?? [] } : face, "owe");
  if (d.skip !== null) return "You have ended your turn.";
  if (wordOn(face, "firstCard") !== undefined && d.kinds.length > 0) return "This must be your first card this turn.";
  if (pastes && d.last === null) return d.kinds.length === 0 ? "You have played no card this turn." : "You cannot copy a power, a card that is used up or one you pay in parts.";
  if (wordOn(face, "cherry") !== undefined && inDiscard(es).length === 0) return "There is no card to take.";
  if (wordOn(face, "split") !== undefined && now(es).sack === 0) return "You have no present.";
  if (wordOn(face, "stake") !== undefined && d.stake >= now(es).sack) return "You have no present to lose.";
  if (wordOn(face, "shift") !== undefined && d.shift !== null) return "You already take another turn after this one.";
  if (inParts(face) && es.enc.player.energy === 0) return "You have no tokens to pay with.";
  if (es.enc.player.energy > 0 && wordOn(face, "onlyEmpty") !== undefined) return "You can play this only at 0 tokens.";
  if (typeof owes === "number" && refill(es) !== null) return "There is no refill at the next clock reset to take it from.";
  if (typeof owes === "number" && comes(es) < owes) return `The next clock reset gives you only ${tokens(comes(es))}. This card takes ${owes}.`;
  if ((wordOn(face, "friday") !== undefined || wordOn(face, "refund") !== undefined) && refill(es) === null && comes(es) < fullIn(es)) return `The next clock reset gives you only ${tokens(comes(es))}, not ${fullIn(es)}.`;
  if (wordOn(face, "refund") !== undefined && d.back.length === 0) return "You have opened no present this turn.";
  if (wordOn(face, "memo") !== undefined && handOf(es, uid, (c) => memoable(es, c) || (wordOn(face, "memo") === 1 && cacheable(es, c))).length === 0) return "There is no card to choose.";
  if (wordOn(face, "stash") !== undefined && es.enc.piles.unseen.length + es.enc.piles.discard.length === 0 && handOf(es, uid, (c) => stashable(es, c)).length === 0) return "There is no card to put aside.";
  if (wordOn(face, "bothNext") !== undefined && !es.enc.enemies.some((e) => can(es, e.uid))) return "You can put a foe off only once until the next reset.";
  return waysOf(es, uid).length === 0 ? (wordOn(face, "present") !== undefined ? "You have no present to open." : "There is no foe you can play it on.") : null;
}

// ---- away and home -------------------------------------------------------------------------------------------------------

const isErrand = (line: DelayedEffect): boolean => { const first = line.effect[0]; return first?.op === "mech" && first.ev === "home"; };
/** How much somebody deals who works on one foe till it is dead (`until`); null for all the others. */
const goalOf = (line: DelayedEffect): number | null => { const o = line.effect.find((x) => x.op === "mech" && x.ev === "goal"); return o?.op === "mech" && typeof o.n === "number" ? o.n : null; };
/** What whoever is sent now will do, with what the others have brought home to learn from. */
const taught = (es: EncSim, effect: Effect): Effect => { const n = its(es).taught; return n === 0 ? effect : effect.map((o) => (o.op === "damage" && typeof o.amount === "number" ? { ...o, amount: o.amount + n } : o.op === "mech" && (o.ev === "weakest" || o.ev === "goal") && typeof o.n === "number" ? { ...o, n: o.n + n } : o)); };
/** The same for a card that is sent: an attack learns it for each of its hits. (the owner, 2026-12-25: "Fan Out really should be treated as subagents for subagent dekcs") */
const learns = (es: EncSim, card: CardUid): number => (defOf(es.game, es.run, card).type === "attack" ? its(es).taught : 0);
/** Somebody sets out and is home at the start of the turn after so many, with this. */
const sends = (es: EncSim, card: CardUid, turns: number, ...effect: Effect): void => void es.enc.delayed.push({ effect: [limit("home", 0), ...taught(es, effect)], source: by(es, card).source, turn: es.enc.turn + turns });
/** Somebody works on this one foe, and is home from it next turn. */
const goes = (es: EncSim, card: CardUid, target: EnemyUid, effect: Effect): void => void es.enc.delayed.push({ effect: [limit("home", 0), ...effect], source: by(es, card).source, turn: es.enc.turn + 1, target });
/** What a line that is not due yet will bring. */
const brings = (es: EncSim, effect: Effect): string => effectText({ game: es.game, combat: null }, effect.filter((o) => o.op !== "mech" || o.ev !== "home"), null).replaceAll("all enemies", "every foe");
/** The same with each hit in it as it lands then. */
const landing = (es: EncSim, card: CardUid, turns: number, effect: Effect): Effect => effect.map((o) => (o.op === "damage" && typeof o.amount === "number" ? { ...o, amount: landsLater(es, card, turns, o.amount) } : o.op === "mech" && o.ev === "weakest" && typeof o.n === "number" ? { ...o, n: landsLater(es, card, turns, o.n, "weakest") } : o));
/** The one way a card that comes home is played, or null where there are more: then it is his to play. */
function wayHome(es: EncSim, card: CardUid, foe: EnemyUid | null | undefined): PlayWay | null {
  const ways = waysOf(es, card), at = ways.filter((w) => w.target === foe);
  return ways.length === 1 ? ways[0]! : at.length === 1 ? at[0]! : null;
}
/** A card that was sent is back: it is played for nothing, if one can see at whom; else it lies in the hand and costs nothing. */
function playsAtHome(es: EncSim, card: CardUid): void {
  const foe = its(es).sent[card];
  put(es, { sent: without(its(es).sent, card) });
  toHandFree(es, card);
  // Another card is still being played only where the next turn is looked at from the middle of its choice.
  if (zoneOf(es.enc, card) !== "hand" || es.enc.piles.resolving !== null) return;
  if (cannotPlay(es, card) !== null) return toDiscard(es, card);
  put(es, { gifts: [...its(es).gifts, card] });
  const way = wayHome(es, card, foe);
  if (way !== null) playCard(es, card, way.target, way.how === "" ? undefined : way.how);
}

/** Cards that wait: at the reset they are on top of the five, and what was being built comes down. */
export function afterReset(es: EncSim): void {
  const { aside, builds } = its(es);
  put(es, { aside: [], builds: [] });
  for (const { card, less: n } of aside) { toHandOrDiscard(es, card); put(es, { less: { ...its(es).less, [card]: n + (its(es).less[card] ?? 0) } }); }
  for (const { card, n, foe } of builds) {
    const [only, ...others] = there(es), at = there(es).some((e) => e.uid === foe) ? foe : others.length === 0 && enemyByUid(es, foe) === null ? (only?.uid ?? null) : null;
    if (at !== null) { if (zoneOf(es.enc, card) === "exhausted") toDiscard(es, card); runEffect(es, [blow(n + its(es).grown)], by(es, card, at), null); spends(es); }
    else { put(es, { fixed: { ...its(es).fixed, [card]: n + (its(es).fixed[card] ?? 0) } }); if (zoneOf(es.enc, card) === "exhausted") toHandOrDiscard(es, card); }
  }
}

// ---- the hand ------------------------------------------------------------------------------------------------------------

/** These lie in his hand from one turn to the next, on top of the five he draws; only a letter takes the place of one. */
const stay = (es: EncSim, uid: CardUid): boolean => its(es).fixed[uid] !== undefined || STAYS.some((ev) => says(es, uid, ev));
const STAYS: readonly LimitWord[] = ["stays", "half", "above", "mine"];
/** Whether this card stays in the hand from turn to turn: the page has a pin on it. */
export const pinned = (card: CardDef): boolean => card.type !== "junk" && STAYS.some((ev) => wordOn(card.type === "habit" ? null : card.base, ev) !== undefined);
const context = (es: EncSim): boolean => inForce(es, "context").length > 0;
export const keepsHand = (es: EncSim): readonly CardUid[] => handOf(es, null, (uid) => (context(es) && now(es).left === 1) || its(es).skip === "stays" || stay(es, uid));
/** A present is opened: what goes out of the hand for the new one, unless all of it `stays`. */
export const makesRoom = (es: EncSim, stays: boolean): void => { if (!stays && !context(es)) throws(es, handOf(es, null, (uid) => !stay(es, uid) && !says(es, uid, "outlasts") && !apart(es, uid))); };

/** Cards are thrown away, by him or with the hand: what some of them do then, and what a power makes of each. */
function thrown(es: EncSim, cards: readonly CardUid[]): void {
  for (const card of cards) {
    for (const uid of es.enc.piles.habits) { const n = numberOf(es, uid, "wall"); if (n > 0) runEffect(es, [blow(n)], by(es, uid, weakest(es)), null); }
    const n = wordOn(faceOf(es.game, es.run, card), "thrown");
    if (typeof n === "number") runEffect(es, [sweep(n)], by(es, card), null);
  }
}
function throws(es: EncSim, cards: readonly CardUid[]): void {
  put(es, { mine: [...its(es).mine, ...cards.filter((c) => says(es, c, "mine"))], gifts: its(es).gifts.filter((c) => !cards.includes(c)) });
  for (const card of cards) toDiscard(es, card);
  thrown(es, cards);
}

// ---- the words -----------------------------------------------------------------------------------------------------------

type At = { readonly card: CardUid; readonly target: EnemyUid | null; readonly how?: string };
const BY = "limit" as never;

const DOES: Readonly<Partial<Record<LimitWord, (es: EncSim, n: number, at: At) => void>>> = {
  gain: gains,
  alarm: (es, n, { card }) => { if (isDry(es)) addBlock(es, { unit: "player" }, n, by(es, card).source); else put(es, { alarm: its(es).alarm + n }); },
  lights: (es) => put(es, { lights: true }),
  cached: (es, _, { card }) => again(es, card), onTop: (es, _, { card }) => again(es, card),
  delegate: (es, n, { card, how }) => (how === "2" ? sends(es, card, 2, sweep(n)) : sends(es, card, 1, limit("weakest", n))),
  // One goes to the foe now, and each time it comes home it does its work and sets out again by itself, for as much as it was sent with. It ends with the foe (`felled`).
  until: (es, n, { card, target }) => { if (target !== null) goes(es, card, target, taught(es, [limitAt("goal", n)])); },
  goal: (es, n, { card, target }) => { if (target === null) return; runEffect(es, [blow(n)], by(es, card, target), null); if ((enemyByUid(es, target)?.hp ?? 0) > 0) goes(es, card, target, [limitAt("goal", n)]); },
  weakest: (es, n, { card }) => pushEffect(es, [blow(n)], by(es, card, weakest(es)), null),
  home: (es) => {
    const nth = its(es).home + 1;
    put(es, { home: nth, taught: its(es).taught + (climbs(nth) ? sum(inForce(es, "onboard")) : 0) });
    badged(es);
    for (const uid of es.enc.piles.habits) { const n = numberOf(es, uid, "sync"); if (n > 0) runEffect(es, [sweep(n * stepOf(nth))], by(es, uid), null); }
  },
  callHome: (es, n) => put(es, { call: n }),
  bothNext: (es, _, { target }) => {
    const e = target === null ? null : enemyByUid(es, target);
    if (e === null || !can(es, e.uid)) return;
    set(es, { later: { ...now(es).later, [e.uid]: { turn: es.enc.turn + 1, move: e.intent!.action } } });
    hesitate(es, e.uid);
    put(es, { late: [...its(es).late, e.uid] });
  },
  pays: (es, n) => { if (its(es).felled.length > 0) gains(es, n); },
  stash: (es, n, { card }) => { put(es, { thrown: n }); beginModuleChoice(es, { id: BY, ev: "stash" }, 1, true, handOf(es, card, (c) => stashable(es, c)), marksFirst(es)); },
  triage: (es, n, { card }) => { put(es, { thrown: 0 }); pushEffect(es, [limit("redraw", 0)], by(es, card), null); beginModuleChoice(es, { id: BY, ev: "triage" }, n, false, undefined, marksFirst(es)); },
  redraw: (es, _, { card }) => { const n = its(es).thrown; put(es, { thrown: 0 }); if (n > 0) pushEffect(es, [{ op: "draw", n }], by(es, card), null); },
  mine: (es, _, { card }) => put(es, { mine: [...its(es).mine, card] }),
  memo: (es, n, { card }) => (n === 0 ? beginModuleChoice(es, { id: BY, ev: "memo" }, 1, true, handOf(es, card, (c) => memoable(es, c)), marksFirst(es)) : beginModuleChoice(es, { id: BY, ev: "cache" }, 1, true, handOf(es, card, (c) => memoable(es, c) || cacheable(es, c)), marksFirst(es))),
  build: (es, n, { card, target }) => {
    const fixed = its(es).fixed[card];
    if (fixed !== undefined) { put(es, { fixed: without(its(es).fixed, card) }); return pushEffect(es, [blow(fixed)], by(es, card, target), null); }
    if (target !== null) put(es, { builds: [...its(es).builds, { card, n: n * now(es).left + learned(es, card), foe: target }] });
  },
  fan: (es, n, { card, target }) => { put(es, { for: target }); beginModuleChoice(es, { id: BY, ev: "fan" }, n, false, handOf(es, card, (c) => faced(es, c) && !ASKS.some((ev) => says(es, c, ev))), marksFirst(es)); },
  playsHome: (es, _, { card }) => playsAtHome(es, card),
  refund: (es) => {
    const back = its(es).back, last = back.at(-1);
    // Worked twice, or pasted: there is only so much to take back.
    if (last === undefined) return;
    put(es, { back: back.slice(0, -1) });
    // (the owner, 2026-12-25: "it shouldn't send you to 0 tokens it should simply say "your tokens don't refill at the next reset"") What Deploy on Friday has taken stays taken: one refill is missing.
    set(es, { refill: refill(es) ?? "kept" });
    if (last === HALF) { put(es, { halves: its(es).halves + 1 }); return lends(es, HALF, 0); }
    set(es, { sack: now(es).sack + 1 });
  },
  plug: (es, n, { target }) => { if (target !== null) hesitate(es, target); set(es, { more: now(es).more - n }); },
  stopAll: (es) => { for (const e of [...es.enc.enemies]) hesitate(es, e.uid); },
  clear: (es, n, { card }) => {
    const all = handOf(es, null, (uid) => !apart(es, uid)), letters = all.filter((c) => kindOf(es, c) === LETTER);
    for (const c of letters) toExhausted(es, c);
    throws(es, all.filter((c) => !letters.includes(c)));
    addBlock(es, { unit: "player" }, n * all.length, by(es, card).source);
  },
  skip: (es, n) => {
    const { turn } = es.enc, late = now(es).later;
    for (const e of es.enc.enemies) hesitate(es, e.uid);
    // What one of them still owes from the turn before waits with the rest.
    if (late !== undefined) set(es, { later: Object.fromEntries(Object.entries(late).map(([uid, l]) => [uid, l.turn === turn ? { ...l, turn: turn + 1 } : l])) });
    put(es, { skip: n > 0 ? "stays" : "goes" });
  },
  cherry: (es, n) => beginPick(es, { id: BY, ev: "cherry" }, n),
  squash: (es, n, { card, target }) => { const { press } = its(es); put(es, { press: press === null ? (target === null ? null : { card, foe: target, n, size: its(es).spent, more: 0 }) : { ...press, n: press.n + press.more + n, size: press.size + its(es).spent } }); },
  more: (es, n) => { const { press } = its(es); if (press !== null) put(es, { press: { ...press, more: Math.max(press.more, n) } }); },
  press: (es, n) => { const { press } = its(es); if (press !== null) put(es, { press: { ...press, n: press.n + press.more, size: press.size + n } }); },
  joins: (es, n, { card }) => { const { press } = its(es); if (press !== null) put(es, { press: { ...press, n: press.n + n + underlined(es, card) } }); },
  push: (es, n) => put(es, { push: its(es).push * n }),
  unfault: (es, _, { target }) => { const e = target === null ? null : enemyByUid(es, target); if (e !== null) changeStacks(es, { unit: "enemy", uid: e.uid }, "bleeding", -faultsOn(e)); },
  cascade: (es, n, { target }) => { const e = target === null ? null : enemyByUid(es, target); if (e !== null) changeStacks(es, { unit: "enemy", uid: e.uid }, "bleeding", faultsOn(e) * (n - 1) + (faultsOn(e) > 0 ? oneMore(es) : 0)); },
  split: (es, n) => { set(es, { sack: now(es).sack - 1 }); put(es, { halves: its(es).halves + 2 }); lends(es, HALF, n); lends(es, HALF, n); },
  stake: (es) => put(es, { stake: its(es).stake + 1 }),
  reboot: (es, _, { target }) => { const e = target === null ? null : enemyByUid(es, target); if (e !== null) fromTheStart(es, e); },
  shift: (es) => put(es, { shift: "next" }),
  put: (es, n, { card, target, how }) => {
    const k = Number(how), { [card]: was = 0, ...parts } = its(es).parts;
    changeEnergy(es, -k);
    if (was + k < WHOLE) return put(es, { parts: { ...parts, [card]: was + k } });
    const effect = [blow(n)];
    put(es, { parts, last: { card, effect } });
    pushEffect(es, plays(es, card, WHOLE, effect, false), by(es, card, target), null);
  },
  note: (es, _, { card, target }) => { const { last } = its(es); if (last !== null) put(es, { last: { card, effect: withNumbers(es, last.effect, by(es, card, target)) } }); },
  paste: (es, _, { target, how }) => {
    const { last } = its(es);
    if (last === null) return;
    const into = defOf(es.game, es.run, last.card).type === "attack" ? pressed(es, last.effect) : last.effect;
    pushEffect(es, into === last.effect ? into : [limit("press", faceOf(es.game, es.run, last.card)!.cost), ...into], { ...by(es, last.card, target), ...(how === undefined ? {} : { how }) }, null);
  },
  friday: (es, n) => { put(es, { free: its(es).free + n }); set(es, { refill: "gone" }); },
};
const again = (es: EncSim, card: CardUid): void => { const kind = kindOf(es, card), { again: was } = now(es); if (!was.includes(kind)) set(es, { again: [...was, kind] }); };
/** The number one power has under this name. */
const numberOf = (es: EncSim, uid: CardUid, of: string): number => { const def = defOf(es.game, es.run, uid), face = es.run.deck[uid]!.tier > 0 ? "upgraded" : "base"; return def.type !== "habit" ? 0 : sum(def[face].passives.statics.flatMap((m) => (m.mod === "mech" && m.of === of ? [m.n] : []))); };

/** All Hands is offered from the second act on: with Sync Up in the first it ends every fight there. */
const LATER: readonly string[] = ["allhands"];
export const offered = (run: Pick<RunState, "act">, card: string): boolean => run.act > 1 || !LATER.includes(card);
/** Half a present, as a card for this fight. */
export const HALF = "half";
function lends(es: EncSim, id: string, tier: number): void {
  const uid = createCard(es.run, cardId(id), tier, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: cardId(id), tier, lifetime: "encounter" });
  toHandOrDiscard(es, uid);
}
/** Halves nobody opened, as whole presents again. */
export const mended = (es: EncSim): number => Math.floor(its(es).halves / 2);

/** What it has grown is gone, and it does the first of its moves in place of the one it shows. A turn it has lost stays lost. */
function fromTheStart(es: EncSim, e: EnemyState): void {
  const { uid } = e, grit = (e.statuses as Record<string, number>)["grit"] ?? 0, { [uid]: _, ...later } = now(es).later ?? {};
  if (e.block > 0) { es.log.emit({ e: "block", unit: { unit: "enemy", uid }, delta: -e.block, after: 0 }); e.block = 0; }
  if (grit > 0) changeStacks(es, { unit: "enemy", uid }, "grit", -grit);
  set(es, { later });
  e.cursor = { taken: e.cursor.from ?? 0, lastPick: null, prevPick: null, ...(e.cursor.from === undefined ? {} : { from: e.cursor.from }) };
  showMove(es, uid, firstMove(es, e, nextAction(es, { actor: "enemy", uid }, enemyDef(es.game.content, e.enemy).pattern, e.cursor, es.enc.turn)));
}

export const does = (es: EncSim, ev: string, n: number, at: At): void => DOES[ev as LimitWord]?.(es, n, at);

/** The verbs whose words the engine prints: on a card that says nothing of its own (said.ts), and of what is on its way. */
export function saysOf(ev: string, n: Amount): string {
  const k = typeof n === "number" ? n : 0;
  switch (ev as LimitWord) {
    case "weakest": return `Deal ${k} damage to the weakest foe`;
    case "goal": return `Deal ${k} damage to one foe, every turn until it is dead`;
    case "triage": return `Discard up to ${k} card${k === 1 ? "" : "s"} and draw as many`;
    default: return "";
  }
}

// ---- the choices ---------------------------------------------------------------------------------------------------------

const TAKES: Readonly<Record<string, { readonly words: { readonly pick: string; readonly done: string; readonly what?: string }; readonly take: (es: EncSim, card: CardUid) => void }>> = {
  stash: { words: { pick: "Put a card aside", done: "Done" }, take: (es, card) => { toExhausted(es, card); put(es, { aside: [...its(es).aside, { card, less: its(es).thrown }], thrown: 0, gifts: its(es).gifts.filter((c) => c !== card) }); } },
  triage: { words: { pick: "Discard cards", done: "Done" }, take: (es, card) => { throws(es, [card]); put(es, { thrown: its(es).thrown + 1 }); } },
  memo: { words: { pick: "Choose a card that costs 0 once a turn", done: "Done" }, take: (es, card) => put(es, { memo: [...its(es).memo, card] }) },
  // (the owner, 2026-12-26: "the upgrade should be "adds cached. used up" … We have a keyword and this makes a great combo with the caching forever card") From here on it costs 0 as a Cached card does that was paid for, so Warm Cache keeps it so.
  cache: { words: { pick: "Choose a card that costs 0 and is Cached", done: "Done" }, take: (es, card) => { again(es, card); if (cacheable(es, card)) put(es, { cached: [...(its(es).cached ?? []), card] }); } },
  fan: { words: { pick: "Send cards", done: "Send them" }, take: (es, card) => { const more = learns(es, card); toExhausted(es, card); put(es, { sent: { ...its(es).sent, [card]: its(es).for }, learned: more === 0 ? without(its(es).learned, card) : { ...its(es).learned, [card]: more } }); sends(es, card, 1, limit("playsHome", 0)); } },
};
/** The dearest first, for whoever plays without a face. */
const dearest = (es: EncSim, from: readonly CardUid[]): CardUid | null => [...from].sort((a, b) => (faceOf(es.game, es.run, b)?.cost ?? -1) - (faceOf(es.game, es.run, a)?.cost ?? -1))[0] ?? null;
const open = (es: EncSim): readonly CardUid[] => { const c = es.enc.pending?.choice; return handOf(es, null, (uid) => c?.choice !== "exhaustFromHand" || ((c.cards === undefined || c.cards.includes(uid)) && c.marked?.includes(uid) !== true)); };
const handChoice: NonNullable<Mechanic<Fight>["handChoice"]> = {
  words: (ev) => TAKES[ev]!.words,
  take: (es, _, ev, card) => TAKES[ev]!.take(es, card),
  // What he cannot pay for now goes, or is sent; the rest of the hand he plays himself.
  pick: (es, _, ev) => { const from = open(es), { energy } = es.enc.player; return dearest(es, ev === "triage" || ev === "fan" ? from.filter((c) => (faceOf(es.game, es.run, c)?.cost ?? 9) > energy) : from) ?? (ev === "triage" || ev === "fan" ? null : (from[0] ?? null)); },
};

/** What he may take back: what lies in the discard pile, each card once a turn. */
const inDiscard = (es: EncSim): readonly CardUid[] => [...es.enc.piles.discard].reverse().filter((c) => !its(es).taken.includes(c));
const picks: NonNullable<Mechanic<Fight>["picks"]> = {
  first: (es, _, card) => { const n = wordOn(faceOf(es.game, es.run, card), "cherry"); return typeof n === "number" ? { ev: "cherry", n } : null; },
  list: (es, _, { taken }) => (taken > 0 ? [] : inDiscard(es).map((card) => ({ card, why: null }))),
  take: (es, _, { n }, card) => { toHandOrDiscard(es, card); put(es, { taken: [...its(es).taken, card], today: { ...its(es).today, [card]: n } }); },
  words: () => ({ title: "Take a card out of your discard pile", pick: "Take", done: "Done", back: "Leave them there" }),
  pick: (es, _, { taken, n }) => { if (taken > 0) return null; const from = inDiscard(es), { energy } = es.enc.player; return dearest(es, from.filter((c) => (faceOf(es.game, es.run, c)?.cost ?? 9) - n < energy)) ?? from[0] ?? null; },
};

// ---- the turns -----------------------------------------------------------------------------------------------------------

/** What costs nothing until the reset still does after it, once the cache is warm. */
export const staysFree = (es: EncSim): readonly string[] => (inForce(es, "warm").length > 0 ? now(es).again : []);
/** The limit is whole again, by the clock or out of a present. */
export const reset = (es: EncSim): void => { grows(es, sum(inForce(es, "learn"))); put(es, { times: {}, late: [], lights: false, stake: 0, memo: [], ...(inForce(es, "context").some((n) => n > 0) ? { first: true } : {}) }); };
/** A present is opened, or `from` half a one. */
export const opens = (es: EncSim, from: string | null): void => { const d = its(es); put(es, { opened: d.opened + 1, back: [...d.back, from], ...(from === HALF ? { halves: d.halves - 1 } : {}) }); };

export function turnStarts(es: EncSim): void {
  const { alarm, mine, learned: all, sent, kinds } = its(es), dry = isDry(es);
  // The wall planner: a turn is over in which he played no attack.
  const planned = es.enc.turn > 1 && has(es.run, "klaus") && !kinds.some((k) => es.game.content.cards[cardId(k)]?.type === "attack");
  put(es, { ...(planned ? { push: 2 } : {}), learned: Object.fromEntries(Object.entries(all).filter(([card]) => sent[card] !== undefined)), home: 0, opened: 0, back: [], free: 0, had: [], kinds: [], today: {}, taken: [], last: null, skip: null, mine: [], ...(dry ? { alarm: 0 } : {}) });
  if (dry && alarm > 0) addBlock(es, { unit: "player" }, alarm);
  for (const card of mine) if (["discard", "window", "unseen"].includes(zoneOf(es.enc, card))) toHandOrDiscard(es, card);
}
/** What comes down as the turn ends, and what the hand does before it goes. */
export function turnEnds(es: EncSim): void {
  const { press, shift } = its(es);
  if (press !== null) runEffect(es, [blow(press.n)], by(es, press.card, press.foe), null);
  put(es, { push: 1, pushed: [], press: null, shift: shift === "now" ? null : shift });
  if (es.enc.outcome === null) thrown(es, handAtEndOfTurn(es).thrown);
}
/** This turn is the one more he takes before the foes act (`shifts`, night.ts). */
export const onShift = (es: EncSim): void => put(es, { shift: "now" });
export const isShift = (es: EncSim): boolean => its(es).shift === "now";
export const sitsOut = (es: EncSim): boolean => its(es).skip !== null;
/** After a turn that was sat out they mean to do what they meant to. */
export const foesDone = (es: EncSim): void => { if (sitsOut(es)) for (const e of es.enc.enemies) showAgain(es, e.uid); };
/** He has lost health: what was at stake is gone out of the sack. */
export function lost(es: EncSim): void {
  if (its(es).stake > 0) set(es, { sack: Math.max(0, now(es).sack - its(es).stake) });
  put(es, { stake: 0 });
}
const pressDeals = (es: EncSim): number => { const { press, push } = its(es); return press === null ? 0 : watched(es, press.foe, harder(es, press.n, true), true) * push; };
/** What the press has together stands on whom it is for. */
export const marks = (es: EncSim, uid: EnemyUid): readonly FoeTrait[] => { const { press } = its(es); return press?.foe === uid ? [{ id: "squash", name: "Under the press", says: `At the end of your turn it takes ${pressDeals(es)} damage in one hit.`, n: pressDeals(es) }] : []; };
export const keepsBlock = (es: EncSim): number => (its(es).shift === "now" || its(es).lights && now(es).left > 1 ? es.enc.player.block : wedged(es));

/** A card has done what it does. */
export function done(es: EncSim, card: CardUid): void {
  const d = its(es), kind = kindOf(es, card);
  if (has(es.run, "tuningfork") && printed(es, card) >= 3 && d.parts[card] === undefined && defOf(es.game, es.run, card).type !== "junk") grows(es, 1);
  if (d.parts[card] === undefined) counted(es);
  spends(es);
  put(es, { times: { ...d.times, [kind]: (d.times[kind] ?? 0) + 1 }, ever: { ...d.ever, [kind]: (d.ever[kind] ?? 0) + 1 }, spent: 0, felled: [], for: null, call: null, learned: without(d.learned, card) });
  if (isCached(es, card) && d.parts[card] === undefined) again(es, card);
  if (isCached(es, card) && zoneOf(es.enc, card) === "discard") {
    const { piles } = es.enc, at = rollBelow(es.run.seed, `santa/back/${es.enc.key}/${es.enc.turn}/${es.enc.turnState.played}` as never, 0, piles.unseen.length + 1);
    piles.discard = piles.discard.filter((c) => c !== card);
    piles.unseen = [...piles.unseen.slice(0, at), card, ...piles.unseen.slice(at)];
    es.log.emit({ e: "cardMoved", card, from: "discard", to: "unseen", index: at });
  }
  if (d.call === null) return;
  const home = es.enc.delayed.filter(isErrand);
  es.enc.delayed = es.enc.delayed.filter((line) => !isErrand(line));
  if (d.call > 0 && home.length > 0) pushEffect(es, [{ op: "draw", n: d.call * home.length }], by(es, card), null);
  for (const line of [...home].reverse()) pushEffect(es, line.effect, { source: line.source, target: line.target ?? null, subject: null, paired: false }, null);
}
export const playedTo = (es: EncSim, card: CardUid): "hand" | "top" | "exhausted" | null => (its(es).parts[card] !== undefined ? "hand" : its(es).builds.some((b) => b.card === card) ? "exhausted" : says(es, card, "onTop") ? "top" : null);
/** A hit of his is as good as spent once it has met anybody. */
const spends = (es: EncSim): void => { if (its(es).pushed.length > 0) put(es, { push: 1, pushed: [] }); };
const HARD_HIT = 40;
/** A hit has landed. */
export function hit(es: EncSim, { foe, amount, attack, source }: FoeHit): void {
  const n = inForce(es, "logging").length, e = enemyByUid(es, foe);
  if (attack && source.src === "card" && its(es).push > 1) put(es, { pushed: [...its(es).pushed, foe] });
  if (amount >= HARD_HIT && has(es.run, "glove") && e !== null && e.hp > 0 && yourDoing(source)) changeStacks(es, { unit: "enemy", uid: foe }, "shaken", 2);
  if (n > 0 && e !== null && e.hp > 0 && yourDoing(source)) changeStacks(es, { unit: "enemy", uid: foe }, "bleeding", n + oneMore(es));
}
/** An attack does more on the dry turn, with Crunch Time in play, and half as much again with Scale Up. */
export const harder = (es: EncSim, amount: number, attack: boolean): number => (attack ? Math.floor(((amount * (100 + (isDry(es) ? sum(inForce(es, "crunch")) : 0))) / 100) * 1.5 ** inForce(es, "scale").length) : amount);
/** The one hit Force Push waits for, on each foe it meets. */
const pushes = (es: EncSim, foe: EnemyUid, amount: number, attack: boolean): number => (attack && !its(es).pushed.includes(foe) ? amount * its(es).push : amount);
/** The duck looks at every foe, also at one that comes in later: half as much again, once, whatever else opens it up. */
const watched = (es: EncSim, foe: EnemyUid, amount: number, attack: boolean): number => (attack && watches(es) && ((enemyByUid(es, foe)?.statuses as Record<string, number> | undefined)?.["exposed"] ?? 0) === 0 ? Math.floor(1.5 * amount) : amount);
export const felled = (es: EncSim, foe: EnemyState): void => {
  put(es, { felled: [...its(es).felled, foe.enemy] });
  if (es.enc.delayed.some((line) => goalOf(line) !== null && line.target === foe.uid)) es.enc.delayed = es.enc.delayed.filter((line) => goalOf(line) === null || line.target !== foe.uid);
  const n = faultsOn(foe), next = weakest(es);
  if (n > 0 && next !== null && has(es.run, "handover")) changeStacks(es, { unit: "enemy", uid: next }, "bleeding", n);
};
/** With Won't Fix in play the Fault that is about to go stays, but for the one of the reset. */
export const bleeds = (es: EncSim, foe: EnemyUid): void => { if (inForce(es, "wontfix").length > 0 && now(es).left > 1) changeStacks(es, { unit: "enemy", uid: foe }, "bleeding", 1); };
/** Whether the card being played takes care that whoever falls to it leaves nothing behind. */
export const forGood = (es: EncSim): boolean => { const card = es.enc.piles.resolving; return card !== null && (says(es, card, "forGood") || (says(es, card, "paste") && its(es).last !== null && says(es, its(es).last!.card, "forGood"))); };

// ---- what is known beforehand --------------------------------------------------------------------------------------------

const hitsOnce = (face: CardFace): boolean => { const hits = face.effect.filter((o) => o.op === "damage"); return hits.length < 2 && hits.every((o) => (o.times ?? 1) === 1); };
/** Who or what comes back by itself: which card it is of (null: an artifact), its name, in how many turns (0: as soon as a present is opened, or at the reset in `turns`), and what happens then. */
export type Away = { readonly card: CardUid | null; readonly name: string; readonly turns: number; readonly says: string; /** It waits for a reset, so a present brings it at once. */ readonly reset?: true; /** The card itself is away or lies aside. */ readonly itself?: true; /** The one foe it works on, by name. */ readonly on?: string };
export function away(game: Game, state: GameState): readonly Away[] {
  if (state.screen.screen !== "encounter" || state.screen.enc.outcome !== null) return [];
  const es = encSim({ game, state, log: createLog(false) }), d = its(es), { left } = now(es);
  const name = (uid: EnemyUid | null): string => { const e = uid === null ? null : enemyByUid(es, uid); return e === null ? "a foe you choose" : game.content.enemies[e.enemy]!.name; };
  // All Hands are twenty with one errand: how it ends is played once.
  const said = new Map<string, string>(), homeWith = (card: CardUid, turns: number, effect: Effect): string => { const key = JSON.stringify([card, turns, effect]), is = said.get(key) ?? brings(es, landing(es, card, turns, effect)); said.set(key, is); return is; };
  const of = (card: CardUid): Pick<Away, "card" | "name"> => ({ card, name: defOf(game, es.run, card).name });
  return [
    ...es.enc.delayed.filter(isErrand).map((line): Away => {
      const { source } = line, card = source.src === "card" ? source.card : NOBODY, goal = goalOf(line);
      if (goal !== null) return { ...of(card), turns: line.turn - es.enc.turn, says: `${source.src === "card" ? landsLater(es, source.card, line.turn - es.enc.turn, goal, line.target ?? null) : goal} damage to ${name(line.target ?? null)}, every turn until it is dead.`, on: name(line.target ?? null) };
      const itself = d.sent[card] !== undefined, more = itself ? learned(es, card) : 0, turns = line.turn - es.enc.turn;
      return { ...(source.src === "relic" ? { card: null, name: relicDef(game.content, source.relic).name } : of(card)), turns: line.turn - es.enc.turn, says: itself ? (wayHome(es, card, d.sent[card]) === null ? "It is in your hand then, and costs 0." : needsTarget(faceOf(game, es.run, card)!) ? `It is played on ${name(d.sent[card]!)} for free.` : "It is played for free.") + (more === 0 ? "" : ` ${hitsOnce(faceOf(game, es.run, card)!) ? "It" : "Each of its hits"} deals ${landsLater(es, card, turns, more)} more damage.`) : card === NOBODY ? brings(es, line.effect) : homeWith(card, turns, line.effect), ...(itself ? { itself: true as const } : {}) };
    }),
    ...d.builds.map(({ card, n, foe }): Away => ({ ...of(card), turns: left, says: `${landsLater(es, card, "reset", (then) => n + its(then).grown, foe)} damage to ${name(foe)}.`, reset: true, itself: true })),
    ...d.aside.map(({ card, less: n }): Away => ({ ...of(card), turns: left, says: `Back in your hand, and costs ${n} less.`, reset: true, itself: true })),
    ...d.mine.map((card): Away => ({ ...of(card), turns: 1, says: "Back in your hand." })),
  ];
}

/** The parts of the module that are the cards' alone. */
export const cardRules = {
  handChoice, picks, playedTo: (es, _, card) => playedTo(es, card),
  keepsBlock, standing: (es) => [...its(es).aside.map((a) => a.card), ...its(es).builds.map((b) => b.card), ...(Object.keys(its(es).sent).map(Number) as CardUid[])],
  foeHit: (es, _, { foe, amount, attack, source }) => { const his = attack && source.src === "card"; return pushes(es, foe, watched(es, foe, harder(es, amount, his), his), his); },
  lines: {
    // Who is sent by a card that says it with the engine's own `delay` is away for as many turns as its first word has.
    set: (es, _, line) => { const first = line.effect[0]; return !isErrand(line) ? line : { ...line, effect: taught(es, line.effect), ...(first?.op === "mech" && typeof first.n === "number" && first.n > 1 ? { turn: es.enc.turn + first.n } : {}) }; },
    // Who is away is told once for all on the same errand, with everybody else who comes home (tells.ts): All Hands were twenty equal lines.
    text: (es, line) => (isErrand(line) ? "" : `Next turn: ${brings(es, line.effect)}`),
  },
  shortOf: {
    health: (es, _, short) => { const each = inForce(es, "paygo"); return each.length === 0 ? null : Math.min(...each) * short; },
    pay: (es, _, health) => { loseHp(es, { unit: "player" }, health, es.enc.piles.resolving === null ? undefined : { src: "card", card: es.enc.piles.resolving, attack: false }); lost(es); },
  },
  plays: {
    menu: (es, _, card) => waysOf(es, card),
    problem: (es, _, card, way) => (waysOf(es, card).some((w) => w.target === way.target && w.how === way.how) ? null : "It cannot be played like that."),
    name: (es, _, card, { how }) => {
      const face = faceOf(es.game, es.run, card), does = face !== null && wordOn(face, "paste") !== undefined ? { ...face, effect: its(es).last?.effect ?? [] } : face, n = wordOn(does, "delegate");
      if (face !== null && inParts(face)) return `Pay ${how}`;
      if (typeof n !== "number") return "";
      const [one, all] = delegated(es, card, n);
      return how === "2" ? `In 2 turns: ${all} damage to every foe` : `Next turn: ${one} damage to the weakest foe`;
    },
  },
  cardText: (_, card, tier, __, at) => textOf(card, tier, at),
  cardAlso: (es, card) => (its(es).cached?.includes(card) === true && !says(es, card, "cached") ? "Cached." : null),
  cardHead: (_, card, tier) => (card.type !== "junk" && takesAll(tier > 0 ? card.upgraded : card.base) ? "all" : null),
} satisfies Partial<Mechanic<Fight>>;

// ---- what a face says that the engine would not --------------------------------------------------------------------------

/** What is another number for each foe. */
const BY_FOE: readonly string[] = ["Fault on this foe", "that will not hit you this turn", "time this foe was hit this turn"];
/** Which of what it does is its first verb: what a card says of itself (when it can be played) is none. */
const verbOf = (effect: Effect): number => Math.max(0, effect.findIndex((o) => !(o.op === "mech" && o.id === "limit" && ITSELF.includes(o.ev as LimitWord))));
/** The number of its first verb as he plays it now, once for each foe there where it is a blow; none where it goes by the foe and cannot be told. */
function numbersNow(es: EncSim, uid: CardUid, effect: Effect): readonly number[] {
  const verb = verbOf(effect), op = effect[verb], foes = there(es);
  if (op?.op !== "damage" || foes.length < 2) return ((n) => (n === null ? [] : [n]))(numberNow(es, uid, effect));
  const all = op.target.sel === "chosen" ? null : (partsInHand(es, uid)(verb).combat?.landed ?? []);
  if (all !== null) return all.length > 0 ? all.map((h) => h.amount) : [numberNow(es, uid, effect) ?? 0];
  const each = foes.flatMap((foe) => { const hits = partsInHand(es, uid, undefined, foe.uid)(verb).combat?.landed; return hits === undefined ? [] : [hits.find((h) => h.target === foe.uid)?.amount ?? 0]; });
  return each.some((n) => n > 0) ? each : [];
}
/** The number of its first verb as he plays it now; null where it goes by the foe and there are several. */
function numberNow(es: EncSim, uid: CardUid, effect: Effect): number | null {
  const verb = verbOf(effect), op = effect[verb], foes = there(es), each = op?.op === "damage" && typeof op.amount !== "number" && op.amount.of?.count === "mech" && BY_FOE.includes(op.amount.of.of);
  if (each && foes.length !== 1) return null;
  const at = by(es, uid, each ? foes[0]!.uid : null);
  if (op?.op === "mech") return op.ev === "build" ? evalAmount(es, op.n, by(es, uid)) * now(es).left + learned(es, uid) : evalAmount(es, op.n, by(es, uid));
  if (op?.op === "block") return evalAmount(es, op.amount, by(es, uid));
  if (op?.op !== "damage") return 0;
  // What it lands for on whoever is hit, where that is the same for all of them.
  const [first, ...rest] = partsInHand(es, uid)(verb).combat?.landed ?? [];
  if (first !== undefined && rest.every((h) => h.amount === first.amount)) return first.amount;
  const { source } = by(es, uid);
  return harder(es, evalAmount(es, op.amount, at) + (source.src === "card" && source.attack ? underlined(es, uid) : 0), source.src === "card" && source.attack);
}
/** When a hit lands: so many turns from now, as the clock resets, as this turn ends, or as the card is played now. */
type When = number | "reset" | "end" | "now";
/** The fight as it is then, if he does nothing till then: the turns are played on a copy that knows no more than he does, and with nobody of his on the way, for each hit is asked about alone. */
function fightAt(es: EncSim, when: When, log: EncSim["log"]): EncSim {
  const state = cloneState(es.state, es.game), then = encSim({ game: es.game, state, log: createLog(false) }), { turn } = es.enc, { resets } = now(es);
  then.enc.pending = null;
  then.enc.piles.resolving = null;
  if (when !== "end" && when !== "now") {
    redrawPiles(state, SCREEN_SEED);
    state.run.hp += UNHURT;
    state.run.maxHp += UNHURT;
    then.enc.delayed = then.enc.delayed.filter((line) => !isErrand(line));
    put(then, { builds: [], press: null });
    while (then.enc.outcome === null && (when === "reset" ? now(then).resets === resets : then.enc.turn < turn + when)) endTurn(then, "");
    // What makes his next hit harder is his to use, and it has a sign of its own.
    put(then, { push: 1, pushed: [] });
  }
  return encSim({ game: es.game, state, log });
}
/**
 * What a hit of `n` lands for that a card sets going now and that comes later: the blow itself, struck on a copy of the fight as it is then, so all that makes
 * his hits harder counts as it does in the fight. On `foe`, or on everybody, where it is the same for all of them; else by what goes for every foe alike.
 * Regression (26 December 2026): with Scale Up in play, or the Duck, every card with a later hit told its plain number and landed for half as much again.
 */
function landsLater(es: EncSim, card: CardUid, when: When, n: number | ((then: EncSim) => number), foe: EnemyUid | "weakest" | null = null): number {
  const hits: number[] = [], then = fightAt(es, when, { enabled: true, emit: (e) => { if (e.e === "hit" && e.target.unit === "enemy") hits.push(e.amount); }, open() {}, close() {}, take: () => [] });
  const amount = typeof n === "number" ? n : n(then), on = foe === "weakest" ? weakest(then) : foe, { source } = by(es, card);
  if (when === "now") then.enc.piles.resolving = card;
  if (then.enc.outcome === null) runEffect(then, [on === null ? sweep(amount) : blow(amount)], by(then, card, on), null);
  return hits.length > 0 && hits.every((h) => h === hits[0]) ? hits[0]! : harder(then, amount, source.src === "card" && source.attack);
}
/** What lands of a hit that goes with the hand as the turn ends: the next hit is over by then. */
const thrownNow = (es: EncSim, uid: CardUid, n: number): number => { const over = encSim({ game: es.game, state: cloneState(es.state, es.game), log: createLog(false) }); put(over, { push: 1, pushed: [] }); return landsLater(over, uid, "end", n); };
/** The later hits a card's own words tell of, by the card: each number in them as it lands. Whoever is sent now has learned what the others brought home. */
const LATER_HITS: Readonly<Record<string, (es: EncSim, uid: CardUid, says: string) => string>> = {
  night: (es, uid, says) => says.replace(/(each deals )(\d+)/, (_, a: string, n: string) => `${a}${landsLater(es, uid, 2, Number(n) + its(es).taught)}`),
  allhands: (es, uid, says) => says.replace(/(each deals )(\d+)/, (_, a: string, n: string) => `${a}${landsLater(es, uid, 1, Number(n) + its(es).taught, "weakest")}`),
  until: (es, uid, says) => says.replace(/(deals )(\d+)/, (_, a: string, n: string) => `${a}${landsLater(es, uid, 1, Number(n) + its(es).taught)}`),
  delegate: (es, uid, says) => says.replace(/(\d+)( damage to the weakest foe next turn, or )/, (_, n: string, a: string) => { const [one, all] = delegated(es, uid, Number(n)); return `${one}${a}${all === one ? "" : `${all} `}`; }),
  // What waits under the press lands as one hit, with all that makes it harder: so does what the press adds.
  squash: (es, uid, says) => says.replace(/(with |and )(\d+)( more)/g, (_, a: string, n: string, b: string) => `${a}${landsLater(es, uid, "end", Number(n))}${b}`),
};
/** What somebody who is given a goal deals next turn to the weakest foe, and in 2 turns to every foe. */
const delegated = (es: EncSim, uid: CardUid, n: number): readonly [number, number] => [landsLater(es, uid, 1, n + its(es).taught, "weakest"), landsLater(es, uid, 2, n + its(es).taught)];
/** What a hit lands for that this card deals as it is played now. */
const landsNow = (es: EncSim, uid: CardUid, n: number): number => landsLater(es, uid, "now", n);
const textOf = (card: CardDef, tier: number, at: CardNow | undefined): string | null => {
  const text = saidOf(card, tier, at);
  return text !== null && card.type !== "junk" && (tier > 0 ? card.upgraded : card.base).keywords.includes("exhaust") ? `${text} Used up.` : text;
};
function saidOf(card: CardDef, tier: number, at: CardNow | undefined): string | null {
  if (card.type === "junk") return junkSays(card.id);
  const said = card.mech?.["limit"] as Said | undefined, side = tier > 0 ? 1 : 0, face = side === 1 ? card.upgraded : card.base, es = at?.fight ?? null, uid = at?.inHand ?? null;
  if (es === null || uid === null) return said?.says[side] ?? null;
  const fixed = its(es).fixed[uid];
  if (fixed !== undefined) return `Deal ${landsNow(es, uid, fixed)} damage. The foe it was meant for is gone.`;
  const { last, parts } = its(es);
  if (wordOn(face, "paste") !== undefined && last !== null) return `Do again what ${defOf(es.game, es.run, last.card).name} did, with the same numbers.`;
  if (wordOn(face, "put") !== undefined) return `${parts[uid] ?? 0} of ${WHOLE} tokens are paid. Once all ${WHOLE} are, it deals ${landsNow(es, uid, numberNow(es, uid, face.effect) ?? 0)} damage.`;
  if (wordOn(face, "build") !== undefined) return `At the next reset, this foe takes ${landsLater(es, uid, "reset", (then) => (numberNow(es, uid, face.effect) ?? 0) + its(then).grown)} damage.`;
  // The chassis says it for one foe, and for several where it is the same for all of them.
  if (said === undefined) { const all = there(es).length < 2 ? [] : textAtEach(es, uid).map((a) => a.text); return new Set(all).size < 2 ? null : spread(all); }
  const later = LATER_HITS[card.id];
  if (later !== undefined) return later(es, uid, said.says[side]);
  if (said.hand === undefined) return said.says[side];
  const all = numbersNow(es, uid, face.effect), n = spread(all.map(String)), goes = wordOn(face, "thrown");
  const text = all.length === 0 || n === null || said.says[side].match(/\d+/)?.[0] === n ? said.says[side] : said.hand[side].replace("#", n).replace(/\b1 tokens\b/, "1 token");
  return typeof goes !== "number" ? text : text.replace(`it deals ${goes} to`, `it deals ${thrownNow(es, uid, goes)} to`);
}
