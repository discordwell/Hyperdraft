// The last fight. Krampus sits on the clock, so each clock reset gives fewer tokens than the one before; a present still gives all of them,
// out of the sack or given back by whoever got it. He has one of three things with him, and in each of them there is another way to
// get at what the clock keeps back: the list, the basket, the chain. On Hard he has two of them, one after the other, and a bar of health for
// each (the Mac for the owner, 2026-12-25: ten turns are fine, ten turns against the same thing are not). His moves and his health are in foes.ts.

import type { CardUid, EncSim, EnemyState, FoeTrait, Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import { bossCase, changeEnergy, changeStacks, createLog, defeatEnemy, encSim, enemyDef, enemyId, faceOf, hesitate, showMove, shuffled, staticsOf, takeCard, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "./developers.ts";
import { ahead } from "./ahead.ts";
import { LIMIT, fightOf, nightOf, now, passedBy, set, turnNow, type Also, type Fight, type InBasket, type Last } from "./night.ts";
import { TWO } from "./levels.ts";
import { fullOf, lengthened } from "./things.ts";
import { inParts } from "./words.ts";
import { byClock, comesIn, hitOf, tokens, type Way } from "./foe.ts";

/** What the clock gives with him on it, reset by reset; the last of them from then on. */
const GIVES = [10, 7, 4, 2];
/** For each card that was paid double, the next clock reset gives so many more. */
const STRUCK = 2;
/** How many cards he puts on his list at a time. */
const READS = 2;
/** The basket has 6 health and no more (foes.ts); how many things at most come out of it in a turn, and how many tokens are in one. */
const MOST = 3, PIECE = 2;
/** The links he puts on for each clock reset: at the start of the full turn, then as the full and the middle turn end. Then 8 every time. */
const LINKS = [[1, 1, 1], [2, 2, 2], [3, 3, 2]] as const;

export const isLast = (es: EncSim): boolean => es.enc.enemies.some((e) => WAY[e.enemy] !== undefined);
const WAY: Readonly<Record<string, Last["way"]>> = { krampus_list: "list", krampus_basket: "basket", krampus_chain: "chain" };
/** What he brings besides, once his list is seven lines long: never the basket, which is somebody to hit. */
const SECOND: Readonly<Record<Last["way"], Also["way"]>> = { list: "chain", basket: "list", chain: "list" };
const links = (round: number): readonly [number, number, number] => LINKS[Math.min(round, LINKS.length - 1)]!;
const lastIs = <W extends Last["way"]>(es: EncSim, way: W): Extract<Last, { way: W }> | null => { const { last, also } = now(es), it = [last, also].find((x) => x?.way === way); return it === undefined ? null : (it as Extract<Last, { way: W }>); };
/** What he has with him has changed, whichever of the two it is. */
const put = (es: EncSim, to: Last): void => set(es, now(es).last?.way === to.way ? { last: to } : { also: to as Also });

/** What the `n`th clock reset gives, from 0; `last` and `also` are what he has with him as things stand, which only the next one asks. */
function gives(n: number, last?: Last, also?: Also): number {
  const plain = last?.way === "chain" ? LIMIT : GIVES[Math.min(n, GIVES.length - 1)]!;
  const by = [last, also].reduce((sum, x) => sum + (x?.way === "list" ? STRUCK * x.paid : x?.way === "chain" ? -x.links : 0), 0);
  return Math.max(0, Math.min(LIMIT, plain + by));
}
/** What the clock reset that is there now gives: all of it in every fight but this one. */
export const clockGives = (es: EncSim): number => (isLast(es) ? gives(now(es).resets, now(es).last, now(es).also) + fullOf(es.run) - LIMIT : fullOf(es.run));
/**
 * The links he still adds before the clock resets if nothing more is done, read off the moves he makes till then: one that was put off, one begun anew and
 * a turn in which nobody acts count as they come. Regression (a reader of the text, 2026-12-25): put off by Reschedule he
 * added one more than the clock's line had said, and the reset gave 1 less.
 */
const toCome = (game: Game, state: GameState): number => (fightOf(state)?.last?.way !== "chain" ? 0
  : ahead(game, state).flatMap((t) => [...t.foes.values(), ...t.also.values()]).flatMap((does) => does?.parts ?? []).reduce((n, p) => n + (p.part === "mech" && p.ev === "links" ? p.n : 0), 0));
/** What the next three give, if nothing more is struck off or broken: the links he still adds before the first of them (`more`) are counted, and what was borrowed from it. */
function nextThree(es: EncSim, more: number): readonly [number, number, number] {
  const { resets, last, also, owed } = now(es), own = fullOf(es.run) - LIMIT;
  return [comesTo(es, Math.max(0, gives(resets, last, also) - more) + own - owed), comesTo(es, gives(resets + 1) + own), comesTo(es, gives(resets + 2) + own)];
}
/** What a reset gives less with Scale Up in play. */
export const scaled = (es: EncSim): number => 3 * staticsOf(es, "mech").filter((m) => m.id === "limit" && m.of === "scale").length;
/** What a present gives now, whoever's it was. */
export const presentGives = (es: EncSim): number => Math.max(0, fullOf(es.run) - scaled(es));
/** What a clock reset of `n` tokens comes to, with that and with the Extension Cord. */
export const comesTo = (es: EncSim, n: number): number => lengthened(es, Math.max(0, n - scaled(es)));
/** The same for the page; null where he is not. */
export function clockAhead(game: Game, state: GameState): { readonly gives: readonly [number, number, number]; /** Links he adds before the first of them. */ readonly more: number } | null {
  if (fightOf(state)?.last === undefined) return null;
  const more = toCome(game, state);
  return { gives: nextThree(encSim({ game, state, log: createLog(false) }), more), more };
}
export const presentAhead = (game: Game, state: GameState): number => presentGives(encSim({ game, state, log: createLog(false) }));

/** As the last fight begins: a bar of health for each of his things; and whoever had to look for his basket is a tenth weaker for it. */
export function opens(es: EncSim): void {
  if (!isLast(es)) return;
  const ways = brought(es.game, es.run);
  for (const e of es.enc.enemies) if (WAY[e.enemy] !== undefined && es.run.difficulty === "hard") e.hp = e.maxHp = inHalves(es.run) ? e.maxHp * ways.length : Math.round(enemyDef(es.game.content, e.enemy).hp * 1.2);
  if (ways.length > 1) set(es, { bars: { of: ways.length, then: ways.slice(1) } });
  if (nightOf(es.run)?.moved !== true) return;
  for (const e of es.enc.enemies.filter((x) => WAY[x.enemy] !== undefined)) {
    const less = Math.floor(e.maxHp / 10);
    e.hp -= less; e.maxHp -= less;
    es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: -less, after: e.hp, cause: "damage" });
  }
}

/**
 * Whether this run is one of the new kind, with a bar for each thing he brings on Hard. A run that had its first house behind it on 25 December 2026,
 * 21:30 UTC, keeps the Krampus it was begun with. When the owner's run of that day is over, this and what asks it can go, and `also` with it.
 */
const inHalves = (run: RunState): boolean => { const night = nightOf(run); return night?.halves === true || (run.act === 1 && night?.bested === undefined); };
/** What he brings to the last fight of this run, from the first map on, in the order he takes it up; nothing in a game without the last house. */
export function brought(game: Game, run: RunState): readonly Last["way"][] {
  const act = game.content.acts.find((a) => a.road !== undefined), first = act === undefined ? undefined : WAY[game.content.cases[bossCase(game, { ...run, act: act.act })]!.enemies[0]!.enemy];
  if (first === undefined) return [];
  const n = !inHalves(run) || run.difficulty !== "hard" ? 1 : run.tuning === TWO ? 3 : 2;
  return [first, ...shuffled(run.seed, "santa/brings" as never, Object.values(WAY).filter((w) => w !== first)).slice(0, n - 1)];
}

// ---- one bar after the other ----

/** The health at which the bar he stands in is empty: 0 in his last one. */
const floorOf = (es: EncSim, foe: EnemyState): number => { const { bars } = now(es); return bars === undefined ? 0 : Math.ceil((foe.maxHp * bars.then.length) / bars.of); };
/** He has put one thing down this turn, and nothing hurts him before the next (the Mac for the owner, 2026-12-25: never both bars in one go, and the change costs the player the turn as well). */
const changing = (es: EncSim): boolean => now(es).bars?.put?.turn === es.enc.turn;
/** That bar is empty: what he has with him is over, all it held is given back, and he takes up the next. It costs him the turn. */
function takesUpNext(es: EncSim, foe: EnemyState): void {
  const { bars, last, owed, later, resets } = now(es), [way, ...then] = bars!.then, { [foe.uid]: _, ...others } = later ?? {};
  while (lastIs(es, "basket")?.things.length) knockOut(es);
  for (const e of [...es.enc.enemies]) if (e.enemy === "basket") defeatEnemy(es, e.uid, "fled");
  // What was struck off the list still counts at the next reset; the chain's clock gives all there is anyhow.
  if (last?.way === "list" && way !== "chain") set(es, { owed: owed - Math.min(STRUCK * last.paid, LIMIT - gives(resets)) });
  (foe as { enemy: EnemyState["enemy"] }).enemy = enemyId(`krampus_${way!}`);
  set(es, { bars: { ...bars!, then, ...(last === undefined ? {} : { put: { way: last.way, turn: es.enc.turn } }) }, last: brings(es, way!), later: others });
  if (way === "basket") comesIn(es, "basket", es.enc.enemies.indexOf(foe) + 1);
  showMove(es, foe.uid, byClock(es, foe, turnNow(now(es))));
  hesitate(es, foe.uid);
}

// ---- who got one gives it back ----

/** Everybody who got one and has not given it back yet. */
export const lit = (es: EncSim): readonly string[] => (isLast(es) ? (nightOf(es.run)?.gave ?? []).filter((id) => !(now(es).back ?? []).includes(id)) : []);
export const light = {
  // One a turn: they are asleep, and somebody has to wake them.
  menu: (es: EncSim): string[] => (now(es).called === es.enc.turn ? [] : lit(es).map((id) => `light:${id}`)),
  problem: (es: EncSim, payload: string): string | null => (light.menu(es).includes(payload) ? null : lit(es).some((id) => payload === `light:${id}`) ? "You can open one of these a turn, and you have." : "Nobody has one for you there."),
  name: (payload: string): string => `${DEVELOPERS.find((d) => `light:${d.id}` === payload)?.name ?? "Somebody"} gives it back`,
  /** It is given; what a present does then is limit.ts's. */
  apply: (es: EncSim, payload: string): void => set(es, { called: es.enc.turn, back: [...(now(es).back ?? []), payload.slice("light:".length)] }),
};
/** A present, whoever's it was, breaks every link. */
export const opened = (es: EncSim): void => { const chain = lastIs(es, "chain"); if (chain !== null) put(es, { ...chain, links: 0 }); };

const costOf = (es: EncSim) => (uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? 0;

// ---- the list ----

/** What a card costs: double while it is on the list. */
export const costs = (es: EncSim, card: CardUid, cost: number): number => (lastIs(es, "list")?.names.includes(card) === true ? cost * 2 : cost);
/** A card is played: one that was paid double is off the list for good. */
export function paid(es: EncSim, card: CardUid): void {
  const list = lastIs(es, "list");
  if (list?.names.includes(card) && !inParts(faceOf(es.game, es.run, card))) put(es, { ...list, names: list.names.filter((n) => n !== card), struck: [...list.struck, card], paid: list.paid + 1 });
}
/** He puts the most expensive cards in the hand on it that have not been on it before. */
function reads(es: EncSim): void {
  const list = lastIs(es, "list");
  if (list === null) return;
  const cost = costOf(es), unread = es.enc.piles.hand.map((c) => c.uid).filter((uid) => cost(uid) > 0 && !inParts(faceOf(es.game, es.run, uid)) && !list.names.includes(uid) && !list.struck.includes(uid));
  const names = unread.map((uid, i) => ({ uid, i })).sort((a, b) => cost(b.uid) - cost(a.uid) || a.i - b.i).slice(0, READS).map((x) => x.uid);
  if (names.length > 0) put(es, { ...list, names: [...list.names, ...names] });
}

// ---- the basket ----

/** What lies on top comes out first. A developer who got no present is 1 token in it. */
function knockOut(es: EncSim): void {
  const basket = lastIs(es, "basket"), top = basket?.things.at(-1);
  if (basket === null || top === undefined) return;
  put(es, { ...basket, things: basket.things.slice(0, -1), out: basket.out + 1 });
  if ("card" in top) toHandOrDiscard(es, top.card);
  else changeEnergy(es, "limit" in top ? top.limit : 1);
}
/** Nothing comes out of it now: three have this turn, or there is nothing in it. */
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
  return way === "list" ? { way, names: [], struck: [], paid: 0, ...(es.enc.turn > 1 ? { on: true } : {}) } : way === "basket" ? { way, things: passed.map((light) => ({ light })), out: 0 } : { way, links: links(Math.max(0, now(es).resets - 1))[0] };
}
/** As your turn begins: what the clock reset has settled, and what he does with what it did not give. */
function begins(es: EncSim, foe: EnemyState, fresh: boolean): void {
  const { resets, last, also } = now(es), way = WAY[foe.enemy]!;
  if (last === undefined) return set(es, { last: brings(es, way), ...(es.run.tuning === TWO && !inHalves(es.run) ? { also: brings(es, SECOND[way]) as Also } : {}) });
  if (fresh && inHalves(es.run)) changeStacks(es, { unit: "enemy", uid: foe.uid }, "grit", angerOf(es, foe));
  if (last.way === "basket") put(es, { ...last, out: 0, things: fresh ? [...last.things, ...pieces(LIMIT - gives(resets - 1))] : last.things });
  if (fresh) for (const x of [last, also]) if (x?.way === "list") put(es, { ...x, paid: 0 }); else if (x?.way === "chain") put(es, { ...x, links: links(resets - 1)[0] });
}
/** What each clock reset adds to every later hit of his, so that waiting him out costs something (foes.ts). */
const angerOf = (es: EncSim, foe: EnemyState): number => (enemyDef(es.game.content, foe.enemy).mech?.["limit"] as { readonly harder?: readonly [regular: number, hard: number] } | undefined)?.harder?.[es.run.difficulty === "hard" ? 1 : 0] ?? 0;
const PUTS_DOWN: Readonly<Record<Last["way"], string>> = { list: "tears up the list, so nothing costs double", basket: "drops the basket, and you get back everything in it", chain: "drops the chain, and its links are gone" };
const THINGS: Readonly<Record<Last["way"], string>> = { list: "his list", basket: "his basket", chain: "his chain" };
const clock = (es: EncSim): FoeTrait => {
  const [next, then, last] = nextThree(es, toCome(es.game, es.state));
  const gives = then !== last ? `The next clock resets give you ${next}, ${then} and ${tokens(last)}, and after that always ${last}.` : next !== last ? `The next clock reset gives you ${tokens(next)}, and after that always ${last}.` : `Each clock reset from now on gives you ${tokens(last)}.`;
  return { id: "clock", name: "Sitting on the clock", says: `${gives} A present still gives you ${presentGives(es)}.`, n: next };
};
/** His hit on the dry turn, by what he came with. */
const HIT: Readonly<Record<Last["way"], string>> = { list: "roll", basket: "swing", chain: "pull" };
/** How much harder that hit is for each card, thing or link of this one; 0 for the second he has with him, which it does not count. */
export const eachHits = (game: Game, state: GameState, way: Last["way"]): number => (fightOf(state)?.last?.way === way ? hitOf({ game, run: state.run }, `krampus_${way}`, HIT[way]).per : 0);
/** What he does in all three, and what the list and the chain do, whichever of his two they are. */
const him = (way: Last["way"], more: Way = {}): Way => ({
  // The rule of the case he came with is asked to the end, whatever he has with him by then (ways.ts `inPlay`).
  turn: (es, fresh) => { for (const e of es.enc.enemies) if (WAY[e.enemy] === way) begins(es, e, fresh); },
  ...more,
  // The list he has beside something else is no move of his: he reads it by the clock.
  dealt: (es) => {
    const list = lastIs(es, "list");
    if (list === null || (now(es).last?.way === "list" ? list.on !== true && es.enc.turn > 1 : now(es).left === 1)) return;
    put(es, { ...list, on: false });
    reads(es);
  },
  hit: (es, foe) => {
    const chain = lastIs(es, "chain");
    if (chain !== null && chain.links > 0) put(es, { ...chain, links: chain.links - 1 });
    if (foe.hp <= floorOf(es, foe) && foe.hp > 0) takesUpNext(es, foe);
  },
  // A hit goes no further than the bar it is in, and neither do Faults.
  takes: (es, foe, amount) => (changing(es) ? 0 : floorOf(es, foe) === 0 ? amount : Math.min(amount, foe.hp - floorOf(es, foe) + foe.block)),
  bleeds: (es, foe, n) => {
    if (changing(es)) return 0;
    const left = foe.hp - floorOf(es, foe);
    if (floorOf(es, foe) === 0 || n < left) return n;
    foe.hp -= left;
    es.log.emit({ e: "hp", unit: { unit: "enemy", uid: foe.uid }, delta: -left, after: foe.hp, cause: "damage" });
    takesUpNext(es, foe);
    return 0;
  },
  traits: (es, foe) => {
    const list = lastIs(es, "list"), chain = lastIs(es, "chain");
    const { last, bars } = now(es), next = bars?.then[0], anger = inHalves(es.run) ? angerOf(es, foe) : 0;
    return [clock(es),
      ...(next === undefined || last === undefined ? [] : [{ id: "bars", name: "Not his last bar", says: `When this bar is empty, he ${PUTS_DOWN[last.way]}. For the rest of that turn nothing hurts him, and he makes no move. Then he has ${THINGS[next]} and a new bar.`, n: bars!.then.length }]),
      ...(anger === 0 ? [] : [{ id: "anger", name: "Hits harder and harder", says: `Each time the clock resets, his hits deal ${anger} more damage.`, n: anger }]),
      ...(list === null ? [] : [{ id: "names", name: "Names on the list", says: `Cards on his list cost double. Play one, and it is off the list and the next clock reset gives ${STRUCK} more tokens.`, n: list.names.length }]),
      ...(chain === null ? [] : [{ id: "links", name: "Links in the chain", says: "Each link takes 1 token from the next clock reset. Every hit on him breaks one, and a present breaks them all.", n: chain.links }])];
  },
});

export const KRAMPUS: Readonly<Record<string, Way>> = {
  krampus_list: him("list"),
  krampus_chain: him("chain"),
  krampus_basket: him("basket", {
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
    // (the owner, 2026-12-25: "it should be hittable but only show the HP that it needs to knock something out!") One hit gets one thing out, however large it is.
    reach: (es) => !isShut(es),
    takes: (es, _, amount) => (isShut(es) ? 0 : amount),
    bleeds: (es, _, n) => (isShut(es) ? 0 : n),
    emptied: (es, foe) => { knockOut(es); wholeAgain(es, foe); },
    traits: (es, foe) => { const basket = lastIs(es, "basket"), left = MOST - (basket?.out ?? 0); return [{ id: "things", name: "In the basket", says: `It holds tokens the clock kept back and cards he took. Deal ${foe.maxHp} damage to it, and you get the top one back.`, n: basket?.things.length ?? 0 }, { id: "knocks", name: "Things you can still knock out this turn", says: left === 0 ? "You can get nothing more out of it this turn." : `You can get ${left} more ${left === 1 ? "thing" : "things"} out of it this turn, but only 1 with each hit.`, n: left }]; },
  },
};

/** So many links he adds as this turn ends. */
export const adds = (es: EncSim): number => links(now(es).resets - 1)[now(es).left === 3 ? 1 : 2];
export const readsOn = (es: EncSim): void => { const list = lastIs(es, "list"); if (list !== null) put(es, { ...list, on: true }); };
export const addLinks = (es: EncSim, n: number): void => { const chain = lastIs(es, "chain"); if (chain !== null) put(es, { ...chain, links: chain.links + n }); };
/** What his hit on the dry turn counts. */
export const countOf = (es: EncSim): number => { const { last } = now(es); return last === undefined ? 0 : last.way === "list" ? last.names.length : last.way === "basket" ? last.things.length : last.links; };
