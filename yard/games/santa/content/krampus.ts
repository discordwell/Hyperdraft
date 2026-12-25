// The last fight. Krampus sits on the clock, so each reset by the clock gives less than the one before; a present is a full one every time,
// out of the sack or given back by whoever got it tonight. He has one of three things with him, and in each of them there is another way to
// get at what the clock keeps back: the list, the basket, the chain. His moves and his health are in foes.ts.

import type { CardUid, EncSim, EnemyState, FoeTrait, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { actionDef, actionId, bossCase, changeEnergy, enemyDef, enemyId, faceOf, takeCard, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "./developers.ts";
import { ahead } from "./ahead.ts";
import { LIMIT, fightOf, nightOf, now, passedBy, set, turnNow, type Also, type Fight, type InBasket, type Last } from "./night.ts";
import { TWO } from "./levels.ts";
import { fullOf } from "./things.ts";
import { inParts } from "./words.ts";
import type { Way } from "./foe.ts";

/** What the clock gives with him on it, reset by reset; the last of them from then on. */
const GIVES = [10, 7, 4, 2];
/** For each name that was paid double, the next reset gives so much more. */
const STRUCK = 2;
/** How many names he reads out at a time. */
const READS = 2;
/** The basket has 6 health and no more (foes.ts); how many things at most fall out of it in a turn, and how much of the limit is in one. */
const MOST = 3, PIECE = 2;
/** The links he puts on for each reset: at the start of the full turn, then as the full and the middle turn end. Then 8 every time. */
const LINKS = [[1, 1, 1], [2, 2, 2], [3, 3, 2]] as const;

export const isLast = (es: EncSim): boolean => es.enc.enemies.some((e) => WAY[e.enemy] !== undefined);
const WAY: Readonly<Record<string, Last["way"]>> = { krampus_list: "list", krampus_basket: "basket", krampus_chain: "chain" };
/** What he brings besides, once his list is seven lines long: never the basket, which is somebody to hit. */
const SECOND: Readonly<Record<Last["way"], Also["way"]>> = { list: "chain", basket: "list", chain: "list" };
const links = (round: number): readonly [number, number, number] => LINKS[Math.min(round, LINKS.length - 1)]!;
const lastIs = <W extends Last["way"]>(es: EncSim, way: W): Extract<Last, { way: W }> | null => { const { last, also } = now(es), it = [last, also].find((x) => x?.way === way); return it === undefined ? null : (it as Extract<Last, { way: W }>); };
/** What he has with him has changed, whichever of the two it is. */
const put = (es: EncSim, to: Last): void => set(es, now(es).last?.way === to.way ? { last: to } : { also: to as Also });

/** What the `n`th reset by the clock gives, from 0; `last` and `also` are what he has with him as things stand, which only the next one asks. */
function gives(n: number, last?: Last, also?: Also): number {
  const plain = last?.way === "chain" ? LIMIT : GIVES[Math.min(n, GIVES.length - 1)]!;
  const by = [last, also].reduce((sum, x) => sum + (x?.way === "list" ? STRUCK * x.paid : x?.way === "chain" ? -x.links : 0), 0);
  return Math.max(0, Math.min(LIMIT, plain + by));
}
/** The reset that is there now: whole in every fight but this one. */
export const clockGives = (es: EncSim): number => (isLast(es) ? gives(now(es).resets, now(es).last, now(es).also) + fullOf(es.run) - LIMIT : fullOf(es.run));
/**
 * The links he still adds before the next reset if nothing more is done, read off the moves he makes till then: one that was put off, one begun anew and
 * a turn in which nobody acts count as they come. Regression (a reader of the text, 2026-12-25): put off by Reschedule he
 * added one more than the clock's line had said, and the reset gave 1 less.
 */
const toCome = (game: Game, state: GameState): number => (fightOf(state)?.last?.way !== "chain" ? 0
  : ahead(game, state).flatMap((t) => [...t.foes.values(), ...t.also.values()]).flatMap((does) => does?.parts ?? []).reduce((n, p) => n + (p.part === "mech" && p.ev === "links" ? p.n : 0), 0));
/** What the next three give, if nothing more is struck off or broken: the links he still adds before the first of them are counted, and what was borrowed from it. */
function nextThree(run: Pick<RunState, "relics">, { resets, last, also, owed }: Fight, more: number): readonly [number, number, number] {
  const own = fullOf(run) - LIMIT;
  return [Math.max(0, Math.max(0, gives(resets, last, also) - more) + own - owed), gives(resets + 1) + own, gives(resets + 2) + own];
}
/** The same for the page; null where he is not. */
export function clockAhead(game: Game, state: GameState): { readonly gives: readonly [number, number, number]; /** Links he adds before the first of them. */ readonly more: number } | null {
  const s = fightOf(state);
  if (s?.last === undefined) return null;
  const more = toCome(game, state);
  return { gives: nextThree(state.run, s, more), more };
}

/** As the last fight begins: whoever had to look for his basket is a tenth weaker for it. */
export function opens(es: EncSim): void {
  if (!isLast(es) || nightOf(es.run)?.moved !== true) return;
  for (const e of es.enc.enemies.filter((x) => WAY[x.enemy] !== undefined)) {
    const less = Math.floor(e.maxHp / 10);
    e.hp -= less; e.maxHp -= less;
    es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: -less, after: e.hp, cause: "damage" });
  }
}

/** Which of the three he has with him tonight, from the first map on; null in a game without the last house. */
export function tonight(game: Game, run: RunState): Last["way"] | null {
  const act = game.content.acts.find((a) => a.road !== undefined);
  return act === undefined ? null : (WAY[game.content.cases[bossCase(game, { ...run, act: act.act })]!.enemies[0]!.enemy] ?? null);
}

// ---- who got one gives it back ----

/** Everybody who got one tonight and has not given it back yet. */
export const lit = (es: EncSim): readonly string[] => (isLast(es) ? (nightOf(es.run)?.gave ?? []).filter((id) => !(now(es).back ?? []).includes(id)) : []);
export const light = {
  // One a turn: they are asleep, and somebody has to wake them.
  menu: (es: EncSim): string[] => (now(es).called === es.enc.turn ? [] : lit(es).map((id) => `light:${id}`)),
  problem: (es: EncSim, payload: string): string | null => (light.menu(es).includes(payload) ? null : lit(es).some((id) => payload === `light:${id}`) ? "One a turn. This turn's is open already." : "Nobody has one for you there."),
  name: (payload: string): string => `${DEVELOPERS.find((d) => `light:${d.id}` === payload)?.name ?? "Somebody"} gives it back`,
  /** It is given; what a present does then is limit.ts's. */
  apply: (es: EncSim, payload: string): void => set(es, { called: es.enc.turn, back: [...(now(es).back ?? []), payload.slice("light:".length)] }),
};
/** A present, whoever's it was, breaks every link. */
export const opened = (es: EncSim): void => { const chain = lastIs(es, "chain"); if (chain !== null) put(es, { ...chain, links: 0 }); };

const costOf = (es: EncSim) => (uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? 0;

// ---- the list ----

/** What a card uses: twice as much with its name on the list. */
export const costs = (es: EncSim, card: CardUid, cost: number): number => (lastIs(es, "list")?.names.includes(card) === true ? cost * 2 : cost);
/** A card is played: a name that was paid for is struck off for good. */
export function paid(es: EncSim, card: CardUid): void {
  const list = lastIs(es, "list");
  if (list?.names.includes(card) && !inParts(faceOf(es.game, es.run, card))) put(es, { ...list, names: list.names.filter((n) => n !== card), struck: [...list.struck, card], paid: list.paid + 1 });
}
/** He reads out the dearest cards in the hand that he has not read out before. */
function reads(es: EncSim): void {
  const list = lastIs(es, "list");
  if (list === null) return;
  const cost = costOf(es), unread = es.enc.piles.hand.map((c) => c.uid).filter((uid) => cost(uid) > 0 && !inParts(faceOf(es.game, es.run, uid)) && !list.names.includes(uid) && !list.struck.includes(uid));
  const names = unread.map((uid, i) => ({ uid, i })).sort((a, b) => cost(b.uid) - cost(a.uid) || a.i - b.i).slice(0, READS).map((x) => x.uid);
  if (names.length > 0) put(es, { ...list, names: [...list.names, ...names] });
}

// ---- the basket ----

/** What lies on top falls out first. */
function knockOut(es: EncSim): void {
  const basket = lastIs(es, "basket"), top = basket?.things.at(-1);
  if (basket === null || top === undefined) return;
  put(es, { ...basket, things: basket.things.slice(0, -1), out: basket.out + 1 });
  if ("card" in top) toHandOrDiscard(es, top.card);
  else changeEnergy(es, "limit" in top ? top.limit : 1);
}
/** Nothing falls out of it now: three have this turn, or there is nothing in it. */
const isShut = (es: EncSim): boolean => { const basket = lastIs(es, "basket"); return basket === null || basket.things.length === 0 || basket.out >= MOST; };
/** Its health again, and no healing that a page would show. A night saved in a fight before 25 December 2026, 20:00 UTC, has a basket of 40 with it. */
const wholeAgain = (es: EncSim, foe: EnemyState): void => {
  const whole = enemyDef(es.game.content, foe.enemy).hp, delta = whole - foe.hp;
  foe.maxHp = whole;
  if (delta === 0) return;
  foe.hp = whole;
  es.log.emit({ e: "hp", unit: { unit: "enemy", uid: foe.uid }, delta, after: foe.hp, cause: "damage" });
};
const pieces = (n: number): readonly InBasket[] => Array.from({ length: Math.ceil(n / PIECE) }, (_, i) => ({ limit: Math.min(PIECE, n - i * PIECE) }));

// ---- the three of them, as ways.ts asks ----

/** One of the three as the fight begins. */
function brings(es: EncSim, way: Last["way"]): Last {
  const night = nightOf(es.run), passed = night === null ? [] : passedBy(night);
  return way === "list" ? { way, names: [], struck: [], paid: 0 } : way === "basket" ? { way, things: passed.map((light) => ({ light })), out: 0 } : { way, links: links(0)[0] };
}
/** As his turn begins: what the reset has settled, and what he does with what it did not give. */
function begins(es: EncSim, foe: EnemyState, fresh: boolean): void {
  const { resets, last, also } = now(es), way = WAY[foe.enemy]!;
  if (last === undefined) return set(es, { last: brings(es, way), ...(es.run.tuning === TWO ? { also: brings(es, SECOND[way]) as Also } : {}) });
  if (last.way === "basket") put(es, { ...last, out: 0, things: fresh ? [...last.things, ...pieces(LIMIT - gives(resets - 1))] : last.things });
  if (fresh) for (const x of [last, also]) if (x?.way === "list") put(es, { ...x, paid: 0 }); else if (x?.way === "chain") put(es, { ...x, links: links(resets - 1)[0] });
}
const clock = (es: EncSim, more: number): FoeTrait => { const next = nextThree(es.run, now(es), more); return { id: "clock", name: "Sitting on the clock", says: `Each reset gives less than the one before. The next three: ${next.join(", ")}. A present is a full ${fullOf(es.run)} every time.`, n: next[0] }; };
/** His blow on the dry turn, by what he came with. */
const BLOW: Readonly<Record<Last["way"], string>> = { list: "roll", basket: "swing", chain: "pull" };
/** How much harder that blow is for each name, thing or link of this one; 0 for the second he has with him, which it does not count. */
export function eachHits(game: Game, state: GameState, way: Last["way"]): number {
  if (fightOf(state)?.last?.way !== way) return 0;
  const [op] = actionDef(enemyDef(game.content, enemyId(`krampus_${way}`)).pattern, actionId(BLOW[way]), state.run.difficulty).effect;
  return op?.op === "attack" && typeof op.amount === "object" && "per" in op.amount ? op.amount.per : 0;
}
const alsoHits = (es: EncSim, way: Last["way"]): string => { const n = eachHits(es.game, es.state, way); return n === 0 ? "" : ` On the dry turn each hits you for ${n} more.`; };
/** What he does in all three, and what the list and the chain do, whichever of his two they are. */
const him = (more: Way = {}): Way => ({
  turn, ...more,
  // The list he has beside something else is no move of his: he reads it by the clock.
  dealt: (es) => {
    const list = lastIs(es, "list");
    if (list === null || (now(es).last?.way === "list" ? list.on !== true && es.enc.turn > 1 : now(es).left === 1)) return;
    put(es, { ...list, on: false });
    reads(es);
  },
  hit: (es) => { const chain = lastIs(es, "chain"); if (chain !== null && chain.links > 0) put(es, { ...chain, links: chain.links - 1 }); },
  traits: (es) => {
    const list = lastIs(es, "list"), chain = lastIs(es, "chain"), more = toCome(es.game, es.state);
    return [clock(es, more),
      ...(list === null ? [] : [{ id: "names", name: "Names on the list", says: `A card he has read out uses twice as much.${alsoHits(es, "list")} Play it all the same and it is struck off for good, and the next reset gives 2 more, up to a whole one.`, n: list.names.length }]),
      ...(chain === null ? [] : [{ id: "links", name: "Links in the chain", says: `Each takes 1 off your next reset${more > 0 ? `, and he adds ${more} more before it` : ""}.${alsoHits(es, "chain")} Every blow that hits him breaks one, however small, and a present breaks them all.`, n: chain.links }])];
  },
});
const each = (es: EncSim, f: (foe: EnemyState) => void): void => { for (const e of es.enc.enemies) if (WAY[e.enemy] !== undefined) f(e); };
const turn = (es: EncSim, fresh: boolean): void => each(es, (e) => begins(es, e, fresh));

export const KRAMPUS: Readonly<Record<string, Way>> = {
  krampus_list: him(),
  krampus_chain: him(),
  krampus_basket: him({
    // It is out of the hand before the rest of it is thrown away.
    ends: (es) => {
      const basket = lastIs(es, "basket"), foe = es.enc.enemies.find((e) => e.enemy === "krampus_basket"), hand = es.enc.piles.hand.map((c) => c.uid);
      if (basket === null || foe === undefined || foe.intent?.hesitate !== false || turnNow(now(es)) !== "middle" || hand.length === 0) return;
      const cost = costOf(es), card = hand.reduce((a, b) => (cost(b) > cost(a) ? b : a));
      takeCard(es, card, foe.uid);
      put(es, { ...basket, things: [...basket.things, { card }] });
    },
  }),
  basket: {
    follows: true,
    turn: (es) => { for (const e of es.enc.enemies) if (e.enemy === "basket") wholeAgain(es, e); },
    // (the owner, 2026-12-25: "it should be hittable but only show the HP that it needs to knock something out!") One hit knocks one thing out, however large it is.
    reach: (es) => !isShut(es),
    takes: (es, _, amount) => (isShut(es) ? 0 : amount),
    bleeds: (es, _, n) => (isShut(es) ? 0 : n),
    emptied: (es, foe) => { knockOut(es); wholeAgain(es, foe); },
    traits: (es, foe) => { const basket = lastIs(es, "basket"), n = basket?.things.length ?? 0; return [{ id: "things", name: "In the basket", says: `Take ${foe.maxHp} health from it and the top thing falls out, up to ${MOST} a turn. What a reset holds back goes in here, ${PIECE} to a piece. A piece of your limit is yours again at once, a card comes back into your hand, and a light goes home and leaves you 1 of your limit.${alsoHits(es, "basket")}`, n }, { id: "knocks", name: "Things you can still knock out this turn", says: `Up to ${MOST} a turn. As your turn begins it has its ${foe.maxHp} health again.`, n: MOST - (basket?.out ?? 0) }]; },
  },
};

/** So many links he adds as this turn ends. */
export const adds = (es: EncSim): number => links(now(es).resets - 1)[now(es).left === 3 ? 1 : 2];
export const readsOn = (es: EncSim): void => { const list = lastIs(es, "list"); if (list !== null) put(es, { ...list, on: true }); };
export const addLinks = (es: EncSim, n: number): void => { const chain = lastIs(es, "chain"); if (chain !== null) put(es, { ...chain, links: chain.links + n }); };
/** What his blow on the dry turn counts. */
export const countOf = (es: EncSim): number => { const { last } = now(es); return last === undefined ? 0 : last.way === "list" ? last.names.length : last.way === "basket" ? last.things.length : last.links; };
