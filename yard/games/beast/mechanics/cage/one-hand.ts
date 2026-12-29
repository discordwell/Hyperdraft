// A room one hand long (the owner's page brief, 2026-12-22: about half the Unknown rooms, own.md): this game's answer to
// a random event with two or three options, on its one tension. He plays one hand and shuts in as many as he dares.
//
// What is in it is asleep: it makes no move, and the bars, the push, the hold and the burst are every fight's. As his
// turn ends the door is judged as ever and the room is over. What burst out hits him once, as it would in any fight.
//
// A card that frightens a sleeper wakes it (the coordinator, 2026-12-22: 62 rooms had cost 4 health in all, and a room that
// costs nothing asks nothing). Its blow stands over it from then on, and as the door shuts the hardest of those awake
// and outside hits him, once: a card that frightens the whole row is one mistake and not four. A card's noise wakes nothing,
// for every scare makes some, and to scare one would be to wake them all. What he never touched sleeps on, so walking
// past is free.
//
// Some bars stand in the cage as he walks in (`CaseData.oneHand.bars`): enough for the first step or two, so what a dare
// costs is on the page from the start and is the next step's, not the first one's. Where some of its things are in the cage
// already (`inside`), the bars that hold them stand there too, and `bars` are those to spare.
//
// The room pays by rungs (`CaseData.oneHand`), all on the page before the first card, each another thing. A rung is
// reached by how many are shut in, by which, the thing that sleeps on it, or by how much push one door shut on. Every
// rung reached is paid. The rungs are the whole pay: no cell's squares and no cards (`cageOffer`, index.ts `run.close`).
// One reading of the cells (`gotOf`) is what the page lights, what the close pays and what the players weigh.
//
// One pay is his to make while the hand lasts: a second one of the last card he plays (`copy`). So he chooses it before the
// door shuts, by what he keeps for last, and the page shows it whole.

import type { CardUid, EncSim, EnemyState, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, cardTextAt, enemyDef, oneOfAKind, relicPool, relicText, rngKeys, rollOffered, showRelics, tierMark } from "../../../../packages/core/src/index.ts";
import type { CageState, Cell, OneHand, Rung } from "../types.ts";
import { caseDataOf, ruleCtx } from "./data.ts";
import { withPlays } from "./ops/turn.ts";
import { cagePort, dryPort, nerveGone, harderOn } from "./port.ts";
import { cagePush, canHold, headsOf, holdPrice, onceIn, pushOf, short } from "./rules.ts";
import { cageRelicWorth, moneyWorth } from "./value.ts";

/** The room's rungs, or null in a room that is a fight. */
export const oneHandOf = (game: Game, caseId: string): OneHand | null => caseDataOf(game, caseId).oneHand ?? null;

/** What a trophy's rung pays once the run holds every trophy there is: the Shop's price for a common one. */
const noneLeft = (game: Game): number => game.content.economy.relicPrice.common;

/**
 * The room as he walks in: who is in the cage already, their nerve gone as it is of anything in there; who sleeps badly,
 * with some of its nerve gone; its bars, over what those in the cage push; and the trophies it shows, for each rung its
 * own, no two alike. Nothing in a room that is a fight.
 */
export function openOneHand(es: EncSim, s: CageState): void {
  const room = oneHandOf(es.game, es.enc.caseId);
  if (room === null) return;
  let pool = relicPool(es.game, es.run, ["common", "uncommon", "rare"]);
  let drawn = 0;
  const trophies = room.rungs.map(({ pays }) => {
    if (pays.pays !== "trophy") return [];
    const of = rollOffered(es.game, es.run, rngKeys.relic(es.enc.key), pool, pays.of, drawn);
    pool = pool.filter((r) => !of.includes(r));
    drawn += pays.of;
    return of;
  });
  s.oneHand = { woken: [], trophies };
  showRelics(es.game, es.run, trophies.flat());
  for (const e of es.enc.enemies.slice(0, room.inside ?? 0)) {
    nerveGone(es, e.uid, e.hp);
    s.inCage.push(e.uid);
  }
  const dreamer = es.enc.enemies[room.inside ?? 0];
  if (dreamer !== undefined) nerveGone(es, dreamer.uid, room.dreams ?? 0);
  s.bars += room.bars + cagePush(s, cagePort(es, null), ruleCtx(es));
}

/** Whether a thing of a one-hand room was left where it was: loose, and not one that has just burst out. */
const leftOut = (s: CageState, uid: number): boolean => s.oneHand !== undefined && !s.inCage.includes(uid) && !(s.breaking ?? []).includes(uid);
const asleep = (s: CageState, uid: number): boolean => leftOut(s, uid) && !s.oneHand!.woken.includes(uid);

/**
 * Whether ending the turn only walks on out of a one-hand room: nobody is awake, and nothing is in the cage as the door will
 * judge it (`inside`). As asked, 2026-12-24: the button that ends the turn says that, or that it shuts the door. Null in a fight.
 */
export const walksOn = (es: EncSim, s: CageState, inside: readonly number[]): boolean | null => (s.oneHand === undefined ? null : inside.length === 0 && cagePort(es, null).things().every((th) => asleep(s, th.uid)));

/** What the move a thing shows hits for, at its size in this room: nothing for one it has lost. Regression (2026-12-25): by its kind's own size, the one that hit him was not the hardest of those left out. */
function blowOf(es: EncSim, e: EnemyState): number {
  const move = e.intent === null || e.intent.hesitate ? undefined : enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  return (move?.effect ?? []).reduce((n, op) => {
    if (op.op !== "attack") return n;
    const as = { amount: Number(op.amount), times: Number(op.times), flags: op.flags ?? [] };
    return n + (as.amount + harderOn(es, e.enemy, as)) * as.times;
  }, 0);
}

/** The one that hits him as the door shuts: of those awake and left out the hardest, the last in the row among equals. */
function biter(es: EncSim, s: CageState): number | null {
  const awake = es.enc.enemies.filter((e) => leftOut(s, e.uid) && !asleep(s, e.uid) && blowOf(es, e) > 0);
  const most = Math.max(...awake.map((e) => blowOf(es, e)));
  return awake.findLast((e) => blowOf(es, e) === most)?.uid ?? null;
}

/** Whether a thing makes no move here: left out, and asleep or behind the one that hits. */
export const staysPut = (es: EncSim, s: CageState, uid: number): boolean => leftOut(s, uid) && biter(es, s) !== uid;

/**
 * Ends a one-hand room once its one turn is over: as the turn ends, where nothing is to hit him, and else once the last
 * that does has (`hit`). Won, for what he shut in is his to keep.
 */
export function endOneHand(es: EncSim, s: CageState, hit: number | null): void {
  if (s.oneHand === undefined || es.enc.outcome !== null) return;
  const last = biter(es, s);
  const hits = es.enc.enemies.filter((e) => e.uid === last || (s.breaking ?? []).includes(e.uid)).at(-1)?.uid ?? null;
  if (hits === hit) es.enc.outcome = "victory";
}

/** Which rungs these cells reach: by the heads in all of them, by the kind the rung is under, or by the most push one of their doors shut on. */
const gotOf = (room: OneHand, cells: readonly Pick<Cell, "heads" | "kinds">[], pushed: number): readonly boolean[] => {
  const heads = cells.reduce((n, c) => n + c.heads, 0);
  return room.rungs.map(({ at }) => (typeof at === "number" ? heads >= at : typeof at === "string" ? cells.some((c) => c.kinds.includes(at)) : pushed >= at.push));
};

/** A card of his has been played: the last one of his deck is what a copy is made of. One the fight dealt him has none in the deck, one that is only in his way is nobody's to want twice, and of one he may hold one of there is no second. */
export function playedIn(es: EncSim, s: CageState, card: CardUid): void {
  const own = es.run.deck[card];
  if (s.oneHand !== undefined && own !== undefined && cardDef(es.game.content, own.card).type !== "junk" && !oneOfAKind(es.game, own.card)) s.oneHand.last = card;
}

/** What a rung pays here: its own pay, or prize money where the run holds every trophy it could show. */
function payOf(es: EncSim, s: CageState, rung: Rung, i: number): Exclude<Rung["pays"], { pays: "trophy" }> | { readonly pays: "trophy"; readonly trophies: readonly RelicId[] } {
  if (rung.pays.pays !== "trophy") return rung.pays;
  const trophies = (s.oneHand?.trophies[i] ?? []) as readonly RelicId[];
  return trophies.length === 0 ? { pays: "money", n: noneLeft(es.game) } : { pays: "trophy", trophies };
}

/**
 * Pays every rung the room's cells reached, as it closes: the prize money, which it returns, and through the fight's
 * bonus rewards a card of his made better, one out of his deck, and a choice of the trophies the room showed.
 */
export function closeOneHand(es: EncSim, s: CageState): number {
  const room = oneHandOf(es.game, es.enc.caseId)!;
  const got = gotOf(room, s.cells, s.oneHand?.pushed ?? 0);
  let money = 0;
  room.rungs.forEach((rung, i) => {
    if (!got[i]) return;
    const pay = payOf(es, s, rung, i);
    if (pay.pays === "money") money += pay.n;
    else if (pay.pays === "trophy") es.enc.bonusRewards.push({ grant: "relicOf", relics: pay.trophies });
    else if (pay.pays === "copy") es.enc.bonusRewards.push({ grant: "deck", does: "copy", n: 1, of: s.oneHand?.last === undefined ? [] : [s.oneHand.last as CardUid] });
    else es.enc.bonusRewards.push({ grant: "deck", does: pay.pays === "page" ? "upgrade" : "remove", n: 1 });
  });
  return money;
}

// ---- the page ------------------------------------------------------------------------------------------------------------

/**
 * A rung as the page draws it: what it asks (`heads`, how many shut in; `on`, the thing that sleeps on it, by uid, null
 * once it is shut in; `push`, what one door has to shut on), what it pays, and `now`: `got`, a shut cell has it; `held`, it is his if the door shuts on the
 * cage as it stands. `card`: what a copy would be of, as the turn stands: null before he has played one.
 */
export type RungView = {
  readonly heads?: number;
  readonly on?: number | null;
  readonly push?: number;
  readonly pays: Rung["pays"]["pays"];
  readonly n?: number;
  readonly trophies?: readonly { readonly relic: string; readonly name: string; readonly text: string }[];
  readonly card?: { readonly uid: number; readonly name: string; readonly text: string } | null;
  readonly now?: "got" | "held";
};

/** A thing in the cage as the door shuts on it: how hard it pushes, and what the door then costs him in health, 0 where the bars hold and null where he could not hold it at all. */
export type AtDoor = { readonly push: number; readonly costs: number | null };
/**
 * What one more thing in the cage would come to, with the cage as it stands: the rungs it would add (`wins`, their places),
 * and its door (`doors`), by how many more cards he has played by then, none first and his whole hand last. One alone where
 * no card he plays makes anything in there push harder.
 *
 * Regression (a player, 2026-12-22, in Lost Property): SCP-1507 (SCP-610 then) pushes 2 harder for each card played and takes three
 * to frighten, and its sign said the four bars would hold it, as they would have before the first.
 */
export type OneMore = { readonly uid: number; readonly wins: readonly number[]; readonly doors: readonly AtDoor[] };
/** A one-hand room in the cage's view: its rungs, who is asleep, who is awake and left out with a harder one to hit him in its place (`behind`), by uid, and what each thing left out would come to. */
export type OneHandView = { readonly rungs: readonly RungView[]; readonly asleep: readonly number[]; readonly behind: readonly number[]; readonly more: readonly OneMore[]; /** Ending the turn only walks on (`walksOn`). */ readonly walks: boolean };

/** The card a copy would be of, by the name and the words on its face. */
function copied(es: EncSim, s: CageState): NonNullable<RungView["card"]> | null {
  const own = s.oneHand?.last === undefined ? undefined : es.run.deck[s.oneHand.last as CardUid];
  if (own === undefined) return null;
  const def = cardDef(es.game.content, own.card);
  return { uid: own.uid, name: cardLabel({ name: def.name, tierMark: tierMark(es.game, def, own.tier) }), text: cardTextAt({ game: es.game, combat: null }, def, own.tier) };
}

/** Nothing in a room that is a fight. `inside`: who is in the cage as the door will judge it. */
export function oneHandView(es: EncSim, s: CageState, inside: readonly number[]): { readonly oneHand?: OneHandView } {
  const room = s.oneHand === undefined ? null : oneHandOf(es.game, es.enc.caseId);
  if (room === null) return {};
  const ctx = ruleCtx(es);
  const port = cagePort(es, null);
  const things = port.things();
  const pushed = s.oneHand?.pushed ?? 0;
  const got = gotOf(room, s.cells, pushed);
  const reached = (cage: CageState): readonly boolean[] => {
    const caged = things.filter((th) => cage.inCage.includes(th.uid));
    return gotOf(room, [...s.cells, { heads: caged.reduce((n, th) => n + headsOf(cage, th, ctx), 0), kinds: caged.map((th) => th.enemy) }], Math.max(pushed, cagePush(cage, port, ctx)));
  };
  const now: CageState = { ...s, inCage: [...inside] };
  const then = reached(now);
  const more = things.filter((th) => !inside.includes(th.uid)).map(({ uid }): OneMore => {
    const one = onceIn(now, dryPort(es).port, ctx, uid);
    const wins = reached(one).flatMap((is, i) => (is && !then[i] ? [i] : []));
    const doors = Array.from({ length: es.enc.piles.hand.length + 1 }, (_, n): AtDoor => {
      const cage = withPlays(one, n);
      return { push: pushOf(cage, port, ctx, things.find((th) => th.uid === uid)!), costs: short(cage, port, ctx) === 0 ? 0 : canHold(cage, port, ctx) ? holdPrice(cage, port, ctx) : null };
    });
    return { uid, wins, doors: doors.every((d) => d.push === doors[0]!.push && d.costs === doors[0]!.costs) ? doors.slice(0, 1) : doors };
  });
  const rungs = room.rungs.map((rung, i): RungView => {
    const pay = payOf(es, s, rung, i);
    return {
      ...(typeof rung.at === "number" ? { heads: rung.at } : typeof rung.at === "string" ? { on: things.find((th) => th.enemy === rung.at)?.uid ?? null } : { push: rung.at.push }),
      pays: pay.pays,
      ...(pay.pays === "money" ? { n: pay.n } : pay.pays === "trophy" ? { trophies: pay.trophies.map((relic) => ({ relic, name: es.game.content.relics[relic]!.name, text: relicText({ game: es.game, combat: null }, es.game.content.relics[relic]!) })) } : {}),
      ...(pay.pays === "copy" ? { card: copied(es, s) } : {}),
      ...(got[i] ? { now: "got" as const } : then[i] ? { now: "held" as const } : {}),
    };
  });
  const still = things.map((th) => th.uid).filter((uid) => staysPut(es, s, uid));
  return { oneHand: { rungs, asleep: still.filter((uid) => asleep(s, uid)), behind: still.filter((uid) => !asleep(s, uid)), more, walks: walksOn(es, s, inside) === true } };
}

// ---- the players ---------------------------------------------------------------------------------------------------------

/** What a rung is worth to a run, in health: its prize money, or what the Shop asks for the like, in prize money's worth. */
function rungWorth(es: EncSim, s: CageState, rung: Rung, i: number): number {
  const pay = payOf(es, s, rung, i);
  const { cardPrice, removal } = es.game.content.economy;
  const money = moneyWorth(es.game);
  switch (pay.pays) {
    case "money":
      return money * pay.n;
    case "page":
      return money * cardPrice.common;
    case "off":
      return money * removal.base;
    case "copy": {
      const own = s.oneHand?.last === undefined ? undefined : es.run.deck[s.oneHand.last as CardUid];
      const rarity = own === undefined ? "starter" : cardDef(es.game.content, own.card).rarity;
      return rarity === "common" || rarity === "uncommon" || rarity === "rare" ? money * cardPrice[rarity] : 0;
    }
    case "trophy":
      return Math.max(money * es.game.content.economy.relicPrice.common, ...pay.trophies.map((r) => cageRelicWorth(es.game, r)));
  }
}

/** What the room has paid at a leaf (value.ts `cageValue`): the worth of every rung its cells reach. Null in a room that is a fight. */
export function oneHandWorth(es: EncSim, s: CageState): number | null {
  const room = s.oneHand === undefined ? null : oneHandOf(es.game, es.enc.caseId);
  if (room === null) return null;
  const got = gotOf(room, s.cells, s.oneHand?.pushed ?? 0);
  return room.rungs.reduce((v, rung, i) => v + (got[i] ? rungWorth(es, s, rung, i) : 0), 0);
}
