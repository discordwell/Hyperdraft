// The four marks: what hangs over a fight that is a debt's (docs/yard/only-skating/daemons.md, 2). Each pulls at the one question of
// every turn, to land or to ride on, so both buttons can say it. The place keeps its own rule, and the mark's is on top of it.
//
//   the axe         as her turn ends with nobody fallen in it, it comes down: so much health, past her Block; never on turn 1.
//   the flies       a landing that fells somebody and leaves another of those who stood there gets everybody it felled up again, whole.
//   the whip        as she ends two turns running the same way: so much health, past her Block; not where only one way was open to her.
//   the long hand   it takes the first trick of every turn out of her line, with its points and its symbols. As she rides on it is back,
//                   counted twice; as she lands he keeps it, and the card is gone for this fight.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { andList, capitalize, emitMech, toExhausted } from "../../../../packages/core/src/index.ts";
import { numberAt } from "../debt/daemons.ts";
import { debtTuning } from "../debt/tuning.ts";
import { debtOf } from "../state.ts";
import type { Bar, Ended, Kind, LineCard, LineState, MarkView } from "../types.ts";
import { KINDS, LINE, LINE_EV } from "../types.ts";
import { cardName } from "./card-name.ts";
import { jams, loseHealth } from "./effects.ts";
import { offLine } from "./foes.ts";
import { keeps, watchedOf } from "./watched.ts";

/** What hangs there, in the words the map, the fight and the wiki say of it. */
export const MARK_SAYS: Readonly<Record<Kind, string>> = {
  spin: "Somebody falls every turn, or the axe does.",
  grind: "Land and leave one standing, and whoever fell gets up again, whole.",
  flip: "End two turns the same way, and the whip cracks.",
  hands: "He takes your first trick. Ride on: it's back, twice. Land: he keeps it.",
};

/** What a fight under one pays (`DebtTuning.markPays`), as the map says it. */
export const MARK_PAYS = "It pays double coin.";

/** Whose mark hangs over this fight, or null: it goes out with the debt, wherever she is rid of that (The Bought take one over). */
export function markHere(es: EncSim): Kind | null {
  const debt = debtOf(es), here = debt?.here ?? null;
  return here?.is === "mark" && debt!.owed.some((d) => d.id === here.debt) ? here.god : null;
}
/** The health its blow takes in an act. */
export const markBlow = (es: EncSim, god: Kind): number => ((t) => numberAt(t, t.marks[god], es.run.act, es.run.difficulty === "hard", "blow"))(debtTuning(es.game));

// ---- the axe and the whip ------------------------------------------------------------------------------------------------

/** What comes down as a turn ends this way, or null. */
function strikes(es: EncSim, s: LineState, how: Ended, forced: boolean): string | null {
  const god = markHere(es), { fell, last } = watchedOf(s);
  if (god === "spin") return es.enc.turn > 1 && !fell ? `Nobody fell, so the axe does: it takes ${markBlow(es, god)}.` : null;
  if (god === "flip") return last === how && !forced ? `${how === "land" ? "You land" : "You ride on"} twice running, and the whip takes ${markBlow(es, god)}.` : null;
  return null;
}
/** Her turn has ended, and all that came of it is over: the axe or the whip comes down, where it does. */
export function markEnds(es: EncSim, s: LineState): void {
  const { end } = watchedOf(s), says = end === null || es.enc.outcome !== null ? null : strikes(es, s, end.how, end.forced);
  if (says === null) return;
  const n = markBlow(es, markHere(es)!);
  emitMech(es, LINE, LINE_EV.mark, n, () => says);
  loseHealth(es, s, n);
}

// ---- the flies ----------------------------------------------------------------------------------------------------------

/** Whom the flies get up again of those a landing fells, and who would not by themselves (`up`): all of them, where it leaves one of those who stood there. */
export const fliesRaise = (es: EncSim, fells: readonly number[], up: readonly number[]): readonly number[] =>
  markHere(es) !== "grind" || !es.enc.enemies.some((e) => e.hp > 0 && (!fells.includes(e.uid as number) || up.includes(e.uid as number))) ? [] : fells;
/** Those the landing under way fells for the flies, by fight: settled before its blow (`payload.ts` `landOn`). */
const swarm = new WeakMap<object, readonly number[]>();
/** Deals a landing's blow with the flies about those it said they get up. */
export function underFlies<T>(es: EncSim, flies: readonly number[] | undefined, deals: () => T): T {
  if (flies === undefined) return deals();
  swarm.set(es.enc, flies);
  try {
    return deals();
  } finally {
    swarm.delete(es.enc);
  }
}
export const fliesAbout = (es: EncSim, uid: number): boolean => swarm.get(es.enc)?.includes(uid) === true;
/** What the flies do of it, in a sentence; "" for nobody. */
export const fliesSay = (names: readonly string[]): string => (names.length === 0 ? "" : `The flies get ${andList(names)} up again, whole.`);

// ---- the long hand -------------------------------------------------------------------------------------------------------

/** A trick of hers has gone into the line: the turn's first is his, for now. */
export function handTakes(es: EncSim, s: LineState, uid: number): void {
  const c = s.cards.at(-1), { taken } = watchedOf(s);
  if (taken || markHere(es) !== "hands" || c === undefined || c.uid !== uid || c.plain || es.enc.outcome !== null) return;
  offLine(s, c);
  jams(es, s);
  keeps(s, { hand: { card: c, at: s.cards.length }, taken: true });
  emitMech(es, LINE, LINE_EV.baited, uid, () => `The long hand takes ${cardName(es, uid as CardUid)}.`, { card: uid as CardUid });
}
/** The trick he has, as it would lie in the line again: twice what it was. */
const doubled = (b: Bar): Bar => Object.fromEntries(KINDS.map((k) => [k, b[k] * 2])) as Bar;
const twice = (c: LineCard): LineCard => ({ ...c, points: c.points * 2, put: doubled(c.put), ...(c.also === undefined ? {} : { also: doubled(c.also) }) });
/** She rides on: it is back where it lay, and counts twice. */
export function handGives(es: EncSim, s: LineState): void {
  const { hand } = watchedOf(s);
  if (hand === null) return;
  const c = twice(hand.card);
  keeps(s, { hand: null });
  s.cards.splice(Math.min(hand.at, s.cards.length), 0, c);
  s.trickPoints += c.points;
  for (const k of KINDS) s.bar[k] = Math.max(0, s.bar[k] + c.put[k] + (c.also?.[k] ?? 0));
  jams(es, s);
  emitMech(es, LINE, LINE_EV.givenBack, c.uid, () => handSays(es, s, "ride", hand.card)!, { card: c.uid as CardUid });
}
/** Her turn has ended on a landing: he keeps it, and the card is gone for this fight. */
export function handKeeps(es: EncSim, s: LineState): void {
  const { hand } = watchedOf(s);
  if (hand === null || es.enc.outcome !== null) return;
  keeps(s, { hand: null });
  const uid = hand.card.uid as CardUid;
  if (es.run.deck[uid] !== undefined && !es.enc.piles.exhausted.includes(uid)) toExhausted(es, uid);
  emitMech(es, LINE, LINE_EV.kept, hand.card.uid, () => handSays(es, s, "land", hand.card)!, { card: uid });
}
/** What becomes of the trick he has as the turn ends this way, in a sentence; null with none in his hand. */
export const handSays = (es: EncSim, s: LineState, how: Ended, c: LineCard | undefined = watchedOf(s).hand?.card): string | null =>
  c === undefined ? null : how === "land" ? `He keeps ${cardName(es, c.uid as CardUid)} for this fight.` : `${capitalize(cardName(es, c.uid as CardUid))} is back, and counts twice.`;

// ---- what is read of it -----------------------------------------------------------------------------------------------------

/** The mark over this fight as a screen reads it, or null. `forced`: only one way is open to her. */
export function markView(es: EncSim, s: LineState, forced: boolean): MarkView | null {
  const god = markHere(es);
  if (god === null) return null;
  const { fell, last, hand } = watchedOf(s), c = hand?.card;
  return {
    god, says: MARK_SAYS[god], n: markBlow(es, god), due: strikes(es, s, "ride", forced) !== null,
    ...(god === "spin" ? { fell } : god === "flip" ? { last } : god === "hands" ? { has: c === undefined ? null : { uid: c.uid, name: cardName(es, c.uid as CardUid), points: c.points, bar: Object.fromEntries(KINDS.map((k) => [k, c.put[k] + (c.also?.[k] ?? 0)])) as Bar } } : {}),
  };
}
