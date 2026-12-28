// What a card of the hand lands on a thing, were it played now (as asked, 2026-12-24): the card played whole on a copy by the engine itself, and all the Fright that thing gets of it, its Loud and
// what waited for the card (Chills, chalk, a trophy) among it. The card's words (words.ts) say this number, so a face
// and the fight cannot differ; test/cards.test.ts holds every card of the pool to it.

import type { CardFace, CardUid, EncSim, EnemyState, EnemyUid, EventLog, GameEvent } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, doneChoosing, encSim, faceNow, needsTarget, playCard, redrawPiles, targetsOf } from "../../../../packages/core/src/index.ts";
import type { CageState, FoeSign } from "../types.ts";
import { CAGE } from "../types.ts";
import { thingDataOf } from "./data.ts";
import { stepperIn } from "./foes/index.ts";
import { SIGN } from "./foes/words.ts";

/** The Fright an event gives a thing, its nerve's or the panic past it (rules.ts `frighten`), or null. */
export function frightIn(e: GameEvent): { readonly on: number; readonly n: number } | null {
  if (e.e === "hp" && e.cause === "bleeding" && e.delta < 0 && e.unit.unit === "enemy") return { on: e.unit.uid as unknown as number, n: -e.delta };
  if (e.e !== "mech" || e.by !== CAGE || e.ev !== "panicked" || e.n <= 0) return null;
  const on = e.about?.foe as unknown;
  return typeof on === "number" ? { on, n: e.n } : null;
}

const cageIn = (es: EncSim): CageState | null => (es.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null;

/** Nerve enough that no Fright of a turn uses it up. */
const NO_END = 1_000_000;

/**
 * Puts a thing with nothing on it, no Fright, no mark and no rule of its own, in the place of `gone`, of the same kind as
 * `like`, and gives the others nerve enough that none runs in. Returns its uid. One that is aimed at (`gone` itself) is of
 * the kind that steps in front of the others where such a one is loose, so the card lands on it. Regression (a reader,
 * 2026-12-25): beside SCP-049 Jump Scare said the 6 its noise and its Fright for the others came to.
 */
function bareFor(es: EncSim, gone: EnemyUid, like: EnemyUid): EnemyUid {
  const { enc } = es, s = cageIn(es)!;
  const th = enc.enemies.find((e) => e.uid === like)!;
  const uid = enc.arrived.push(th.origin) as EnemyUid;
  for (const e of enc.enemies) if (e.hp > 0) [e.hp, e.maxHp] = [e.hp + NO_END, e.maxHp + NO_END];
  enc.enemies[enc.enemies.findIndex((e) => e.uid === gone)] = { ...th, uid, hp: NO_END, maxHp: NO_END, block: 0, statuses: Object.fromEntries(Object.keys(th.statuses).map((k) => [k, 0])) as EnemyState["statuses"] };
  if (s.foes !== undefined) s.foes[uid] = { ask: (gone === like ? stepperIn(s) : undefined) ?? "nothing" };
  return uid;
}

/**
 * The loose things a card can be played on: those it can be aimed at, or for one that is aimed at nobody every one but what stands aside, which no card
 * reaches. Regression (a player, 2026-12-28): in SCP-3125's second fight Bump in the Night and Echo said 0, what they land on the gap in the wall.
 */
function openTo(es: EncSim, s: CageState, card: CardUid, face: CardFace): readonly EnemyUid[] {
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid as unknown as number) && thingDataOf(es.game, e.enemy)?.aside !== true).map((e) => e.uid);
  if (!needsTarget(face)) return loose;
  const targets = targetsOf(es, card, face);
  return loose.filter((uid) => targets.includes(uid));
}

/** Who gives its place to a thing with nothing on it: first one without a rule of its own, so what the others' rules do to him stays on the board. */
const placeOf = (s: CageState, of: readonly EnemyUid[]): EnemyUid | undefined => of.find((uid) => s.foes?.[uid] === undefined) ?? of[0];

/**
 * The fight an aimed card's later parts are read in (now.ts), and whom it is played on there, chosen as `landsNow` chooses:
 * the thing named, the only one there is, or of several one with nothing on it. Nobody for a card that is aimed at nobody.
 */
export function aimedIn(es: EncSim, card: CardUid, on: EnemyUid | null): { readonly es: EncSim; readonly aim: EnemyUid | null } {
  const s = cageIn(es), face = faceNow(es, card);
  if (s === null || face === null || !needsTarget(face)) return { es, aim: null };
  const open = openTo(es, s, card, face), at = on ?? (open.length === 1 ? open[0]! : null);
  if (at !== null) return { es, aim: targetsOf(es, card, face).includes(at) ? at : null };
  const place = placeOf(s, open);
  if (place === undefined) return { es, aim: null };
  const copy = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
  return { es: copy, aim: bareFor(copy, place, place) };
}

/** Whether a card is being played on a copy: what the things there ask of his other cards is not read (words.ts `biggestOn`), or each would be played in turn. */
let copying = false;
export const onCopy = (): boolean => copying;

/** Plays a card on a copy, its hidden piles drawn again, and adds up the Fright that lands on the thing `ready` names there (`n`), and says whether the aim went over it (`over`, cage/foes `overIt`). A card that lets him use up cards is played with none. */
function played(es: EncSim, card: CardUid, ready: (copy: EncSim) => { readonly aim: EnemyUid | null; readonly on: EnemyUid }): { readonly n: number; readonly over: boolean } {
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  let [n, over, on] = [0, false, null as EnemyUid | null];
  const log: EventLog = {
    enabled: true,
    emit(e) {
      const got = frightIn(e);
      if (got !== null && got.on === (on as unknown as number)) n += got.n;
      if (e.e === "mech" && e.by === CAGE && e.ev === SIGN && (e.about?.own as unknown as FoeSign | undefined)?.kind === "overIt") over = true;
    },
    open() {},
    close() {},
    take: () => [],
  };
  const copy = encSim({ game: es.game, state, log });
  // A choice pending for another card: this one is played as if that one were done.
  copy.enc.pending = null;
  copy.enc.piles.resolving = null;
  // The numbers on a card the viewers marked are what it does once: its mark says that it works twice (videos.ts).
  const video = cageIn(copy)?.video;
  if (video?.marked === (card as unknown as number)) delete video.marked;
  const at = ready(copy);
  on = at.on;
  copying = true;
  try {
    playCard(copy, card, at.aim);
    const choice = copy.enc.pending as { readonly choice: { readonly choice: string; readonly must?: boolean } } | null;
    if (choice?.choice.choice === "exhaustFromHand" && choice.choice.must !== true) doneChoosing(copy);
  } finally {
    copying = false;
  }
  return { n, over };
}

/**
 * What a card lands: on the thing it is aimed at, or for one that is not aimed on any one loose thing (`it`), and on a
 * loose thing of the same kind it is not aimed at (`other`); null where there is none such. `known`: `it` is on a thing
 * that is there, and not on one with nothing on it. `over`: the aim goes over that one, so `it` is only what else reaches it.
 */
export type Lands = { readonly it: number | null; readonly other: number | null; readonly known: boolean; readonly over: boolean };

/**
 * What a card of the hand lands now. `on` a thing, all of it on that one; null for a thing the card cannot be aimed at.
 * With none named, on the only loose thing there is, and of several on one with nothing on it, which gets what is true of
 * them all. `beside`: what it lands on another is asked too.
 */
export function landsNow(es: EncSim, card: CardUid, on: EnemyUid | null, beside: boolean): Lands {
  const s = cageIn(es), face = faceNow(es, card);
  if (s === null || face === null || !es.enc.piles.hand.some((h) => h.uid === card)) return { it: null, other: null, known: false, over: false };
  const aimed = needsTarget(face), targets = aimed ? targetsOf(es, card, face) : [];
  const open = openTo(es, s, card, face);
  const at = on ?? (open.length === 1 ? open[0]! : null), place = placeOf(s, open);
  const whole = (uid: EnemyUid): ReturnType<typeof played> => played(es, card, () => ({ aim: aimed ? uid : null, on: uid }));
  const bare = (gone: EnemyUid, aim: EnemyUid | null): ReturnType<typeof played> =>
    played(es, card, (copy) => {
      const uid = bareFor(copy, gone, aim ?? gone);
      return { aim: aim === gone ? uid : aim, on: uid };
    });
  const it = at !== null ? (!aimed || targets.includes(at) ? whole(at) : null) : place === undefined ? null : bare(place, aimed ? place : null);
  const next = beside && place !== undefined ? placeOf(s, open.filter((uid) => uid !== place)) : undefined;
  return { it: it?.n ?? null, other: next === undefined ? null : bare(next, place!).n, known: at !== null, over: it?.over === true };
}
