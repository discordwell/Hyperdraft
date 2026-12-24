// The rules of the deals (deals/; packages/core/src/deals.ts) that are more than the numbers and lists a deal's file
// sets. Each is asked where the course already does the thing it changes, and changes nothing in a run that plays under
// another deal or none.

import type { CardId, CardUid, EncSim, EnemyId, Game, LandedOnYou } from "../../../../packages/core/src/index.ts";
import {
  addEnemy, arrivalOrigin, createCard, deckCards, gainPlace, gainedOnTheWay, loseForRun, playsDeal, raiseTier, starterTier, toDiscard, toExhausted, toHandOrDiscard, zoneOf,
} from "../../../../packages/core/src/index.ts";
import type { CourseCardData, CourseOp, CourseState, Laid, StoodFoe, WallStruck, WorkRules } from "../types.ts";
import { cardData, rowView, workRules } from "./data.ts";
import { placeOf } from "./foes/arrive.ts";
import { kindId } from "./kinds.ts";
import { onCourse } from "./ops/counts.ts";
import { OF_THE_COURSE, emitAbout, hitOutside } from "./port.ts";
import { grown } from "./row.ts";
import { idleAt } from "./tiers.ts";
import { freeBlocks } from "./work.ts";

// ---------------------------------------------------------------------------
// Double or Nothing: twice the course and twice the tools, and no edge touches another.

/** Whether no edge can touch another edge in a row (row.ts `RowView.edgesApart`). */
export const edgesApart = (game: Game): boolean => playsDeal(game, "double-or-nothing");

// ---------------------------------------------------------------------------
// Borrow What You Like: the King lends one of every rare card. One laid goes back as the fight is won, and the card laid
// after it gains a tier for good.

/** Whether the card is one the King lent this run: under the deal, every rare card is. */
export const isLent = (game: Game, card: string): boolean => playsDeal(game, "borrow-what-you-like") && game.content.cards[card as never]?.rarity === "rare";

/**
 * The cards of the row a lent card raises: the next to its right, once for each lent card in a fight, and never past
 * the metal of the act's own seam, as a raise of Keld's for nothing goes (forge.ts). A lent card after a lent card
 * wastes it, and so does one with nothing after it.
 */
export function raisedByRow(es: EncSim, c: CourseState, row: readonly Laid[], metal: number): number[] {
  const cardOf = (l: Laid) => es.run.deck[l.uid as CardUid]!;
  return row.flatMap((l, i) => {
    const next = row[i + 1];
    if (next === undefined || !isLent(es.game, cardOf(l).card) || c.lent?.includes(l.uid) === true) return [];
    return isLent(es.game, cardOf(next).card) || cardOf(next).tier >= metal ? [] : [next.uid];
  });
}

/**
 * As the Work starts: each card laid after a lent one is raised, so it fires at its new tier, and the lent ones are
 * marked to go back. Hands back the cards raised.
 */
export function layLent(es: EncSim, c: CourseState, row: readonly Laid[], metal: number): readonly number[] {
  const raised = raisedByRow(es, c, row, metal);
  for (const uid of raised) raiseTier(es, uid as CardUid);
  for (const l of row) markLent(es, c, l.uid);
  return raised;
}

/** A lent card laid, or fired from the hand, goes back once the fight is won. */
export function markLent(es: EncSim, c: CourseState, uid: number): void {
  const card = es.run.deck[uid as CardUid];
  if (card === undefined || !isLent(es.game, card.card) || c.lent?.includes(uid) === true) return;
  c.lent = [...(c.lent ?? []), uid];
}

/** As a won fight closes: the lent cards he laid leave the deck. Hands back how many. */
export function returnLent(es: EncSim, c: CourseState): number {
  const back = (c.lent ?? []).filter((uid) => es.run.deck[uid as CardUid] !== undefined);
  for (const uid of back) {
    delete es.run.deck[uid as CardUid];
    es.log.emit({ e: "cardRemoved", card: uid as CardUid });
  }
  return back.length;
}

// ---------------------------------------------------------------------------
// You Broke It, You Keep It: a foe of the fight's own that he fells joins the deck as a wall with its full health, and one
// the foes break gets up. The Topple he is given comes to the hand every turn, and throws one wall (tuning.ts `toppleWalls`).

/** The part of its health a foe gets up with: the number to turn. Too strong, all of it; too weak, a quarter. */
const UP_WITH = 0.5;

/** The health the foe of a wall of `health` gets up with. */
export const risesWith = (health: number): number => Math.ceil(health * UP_WITH);

/**
 * The foes that join the deck once felled: those that stood there as the fight began and those of the room's own waves, and
 * a body that got up, which was in the deck (`getsUp`). As asked, 2026-12-24: not one that another foe called or the noise
 * woke (core `arrivalOrigin`: "<moment>/<foe>"), of which a fight drawn out had ever more.
 */
const stood = (es: EncSim, c: CourseState): readonly StoodFoe[] =>
  es.enc.enemies.filter((e) => !e.origin.includes("/") || c.stood?.some((k) => k.uid === e.uid) === true).map((e) => ({ uid: e.uid, enemy: e.enemy, hp: e.maxHp }));

/** The foes felled since the course last looked, but not those that ran as a boss fell: they stand after it in the fight's list. */
function felled(es: EncSim, c: CourseState): readonly StoodFoe[] {
  const gone = (c.stood ?? []).filter((f) => !es.enc.enemies.some((e) => e.uid === f.uid));
  const { cases, enemies, bossFallEnds } = es.game.content;
  if (bossFallEnds !== true || es.enc.outcome !== "victory" || cases[es.enc.caseId]!.tier !== "boss") return gone;
  const last = es.enc.defeated.findLastIndex((d) => enemies[d.enemy]!.role === "boss");
  for (const ran of es.enc.defeated.slice(last + 1)) {
    const at = gone.findLastIndex((f) => f.enemy === ran.enemy);
    if (at !== -1) gone.splice(at, 1);
  }
  return gone;
}

/** The card a foe becomes: its own body, at the noise level whose health it had. */
function bodyOf(game: Game, foe: StoodFoe): { readonly card: CardId; readonly health: number } {
  const bodies = Object.values(game.content.cards).flatMap((d) => {
    const data = cardData(game, d.id);
    return data?.body === foe.enemy ? [{ card: d.id, health: data.wall!.health.plus }] : [];
  });
  return bodies.reduce((best, b) => (Math.abs(b.health - foe.hp) < Math.abs(best.health - foe.hp) ? b : best));
}

/** As the Work starts: the foes that came in since the course last looked are among those it may fell. */
export function lookBeforeWork(es: EncSim, c: CourseState): void {
  if (!playsDeal(es.game, "you-broke-it")) return;
  const known = c.stood ?? [];
  c.stood = [...known, ...stood(es, c).filter((f) => !known.some((k) => k.uid === f.uid))];
}

/**
 * Each foe felled since the course last looked joins the deck, and lies on the first free block while the fight goes on:
 * the discard pile takes it where no block is free. Called as his turn starts, after the Work and as the fight closes, so
 * a foe that falls to its Cracks lies down too.
 */
export function layFelled(es: EncSim, c: CourseState): void {
  if (!playsDeal(es.game, "you-broke-it")) return;
  const down = felled(es, c);
  c.stood = stood(es, c);
  for (const foe of down) {
    const { card, health } = bodyOf(es.game, foe);
    const tier = starterTier(es.game);
    const uid = createCard(es.run, card, tier, "run", gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
    if (es.enc.outcome !== null) {
      emitAbout(es, "landed", health, { card: uid });
      continue;
    }
    const free = freeBlocks(c, es.enc.turn, workRules(es.game, c.place));
    const at = free.findIndex((f, x) => f && !c.built.some((b) => b.at <= x && x < b.at + b.width));
    if (at === -1) {
      toDiscard(es, uid);
      emitAbout(es, "landed", health, { card: uid });
      continue;
    }
    toExhausted(es, uid);
    c.built.push({ uid, card, tier, at, width: 1, health, flat: false, n: 0 });
    c.built.sort((a, b) => a.at - b.at);
    emitAbout(es, "landed", health, { card: uid, block: at });
  }
}

/** A body the foes broke gets up at the back, and its card leaves the deck until it is felled again. False for any other wall. */
export function getsUp(es: EncSim, c: CourseState, wall: { readonly uid: number; readonly at: number }): boolean {
  const uid = wall.uid as CardUid;
  const data = cardData(es.game, es.run.deck[uid]?.card ?? "");
  if (data?.body === undefined) return false;
  const enemy = data.body as EnemyId;
  const hp = data.wall!.health.plus;
  emitAbout(es, "rose", risesWith(hp), { card: uid, block: wall.at });
  loseForRun(es, uid);
  const up = addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null, hp, left: risesWith(hp), ...placeOf(es, enemy) });
  c.stood = [...(c.stood ?? []), { uid: up, enemy, hp }];
  return true;
}

/** As a turn starts, before its draw: the Topple he was given goes to the hand from wherever it lies, so it comes beside the cards drawn. */
export function handTopple(es: EncSim): void {
  if (!playsDeal(es.game, "you-broke-it")) return;
  const given = deckCards(es.run).find((d) => d.card === kindId("topple") && !gainedOnTheWay(d));
  if (given !== undefined && zoneOf(es.enc, given.uid) !== "hand") toHandOrDiscard(es, given.uid);
}

// ---------------------------------------------------------------------------
// Pass It Down: the two words the row stands on change places. The swap is made here once, on a card's data as the
// course reads it (data.ts `cardData`), so its face, the preview, the wiki and the test players all say and do the same.

export const passesDown = (game: Game): boolean => playsDeal(game, "pass-it-down");

/** An op that reached the next card reaches every card to the right, and the other way about; Temper's, which names no reach, the next card alone. */
const turned = (op: CourseOp): CourseOp => {
  if (op.op === "edgeTier") return { ...op, at: "next" };
  if (!("at" in op) || (op.at !== "next" && op.at !== "right")) return op;
  return { ...op, at: op.at === "next" ? "right" : "next" } as CourseOp;
};

/** A card as a run under the deal plays it. */
export const passedDown = (d: CourseCardData): CourseCardData => ({
  ...d,
  ops: d.ops.map(turned),
  ...(d.onBuild === undefined ? {} : { onBuild: d.onBuild.map(turned) }),
  ...(d.onFace === undefined ? {} : { onFace: d.onFace.map(turned) }),
});

/**
 * The deal's bound: a card whose words say "the next card" or "every card to the right" fires once a Work, whatever
 * stands before it. Without it a Once More before a Once More before a Step Up doubled again with each card added.
 * A Brace asks whether "a card to the right" digs, so it says neither.
 */
const saysEither = (d: CourseCardData, own: number): boolean =>
  d.ops.some((op) => "at" in op && (op.at === "next" || op.at === "right") && op.op !== "guardIfDigs" && !idleAt(op, own));

// ---------------------------------------------------------------------------
// Just the One: one card a turn, fired once for each card left in the hand, and the hand is the plan of the turns to
// come: it stays until one card is left of it, and only then is a new one drawn.

/** Whether a row is one card and no more (row.ts `RowView.one`). */
export const oneCard = (game: Game): boolean => playsDeal(game, "just-the-one");

/** The cards left at which the hand is spent and a new one is drawn (the deal's face says it): higher, and long fights are easier while the first turn stays as it is. */
const HAND_SPENT = 1;

/**
 * The cards of the hand that stay as the turn ends: all that are left, Rubble too, while they are more than that and one of
 * them can be laid on the course as the Work left it. Otherwise what is left goes to the discard pile as ever, and the
 * next turn draws.
 */
export function handWaits(es: EncSim, c: CourseState, row: readonly Laid[]): readonly number[] {
  if (!oneCard(es.game)) return [];
  const left = es.enc.piles.hand.map((h) => h.uid as number).filter((uid) => !row.some((l) => l.uid === uid));
  return left.length > HAND_SPENT && grown(rowView(es, c), []).some(([first]) => left.includes(first!.uid)) ? left : [];
}

/** The turn's draw: none while the hand that waited is there. */
export const drawnTo = (es: EncSim, n: number): number => (oneCard(es.game) && es.enc.turn > 1 && es.enc.piles.hand.length > HAND_SPENT ? 0 : n);

// ---------------------------------------------------------------------------
// Stop Hitting Yourself: nothing she lays hurts a foe. What her Guard and walls stop of a foe's blow goes back at him, and
// once more for each wall standing as it lands.

/** Whether no card of hers hurts a foe. */
export const harmsNone = (game: Game): boolean => playsDeal(game, "stop-hitting-yourself");

/** The ops that do nothing but hit, or make a hit more. */
const HITS: ReadonlySet<CourseOp["op"]> = new Set<CourseOp["op"]>([
  "hit", "hits", "hitStanding", "hitPer", "hitStatus", "hitPerStatuses", "hitGuard", "hitBack", "strikeOff", "oreHits", "topple", "cairnfall", "robWalls", "oreOnFall", "statusOnHits", "statusByNext", "statusLifts",
]);
const hurtsNone = (ops: readonly CourseOp[]): CourseOp[] => ops.filter((op) => !HITS.has(op.op)).map((op) => (op.op === "foldMend" ? { ...op, who: null } : op));

/** A card as a run under the deal plays it: with no hit, so its face says none; the walls by a Ring Wall gain and strike nobody. */
export const harmless = (d: CourseCardData): CourseCardData => ({ ...d, ops: hurtsNone(d.ops), ...(d.onBuild === undefined ? {} : { onBuild: hurtsNone(d.onBuild) }), ...(d.onFace === undefined ? {} : { onFace: hurtsNone(d.onFace) }) });

/**
 * What goes back at the foe whose blow has landed (core's `afterHit`): the part of it that did not reach her health, once
 * from the wall or the Guard that stopped it, and once more from each wall that stood as it landed, one it broke too.
 * Each is a hit like any other. A foe one of them fells takes no more, and does no more of its move.
 */
export function sendBack(es: EncSim, c: CourseState, blow: LandedOnYou, struck: readonly WallStruck[]): void {
  if (!harmsNone(es.game) || blow.source.src !== "enemy") return;
  const by = blow.source.enemy;
  const amount = blow.amount - (blow.lost ?? 0);
  if (amount <= 0) return;
  const broke = struck.filter((w) => w.fell !== null).map((w) => ({ uid: w.uid, at: w.at }));
  const standing = c.built.filter((b) => onCourse(b) && b.health > 0 && cardData(es.game, b.card)?.wall !== undefined).map((b) => ({ uid: b.uid, at: b.at }));
  const walls = [...standing, ...broke].sort((a, b) => b.at - a.at);
  const first = struck[0];
  for (const w of [first === undefined ? { uid: OF_THE_COURSE, at: -1 } : { uid: first.uid, at: first.at }, ...walls]) {
    if (es.enc.outcome !== null || !es.enc.enemies.some((e) => e.uid === by)) return;
    hitOutside(es, c, by, { card: w.uid, block: w.at, width: 1, laid: false, edge: false, amount });
  }
}

// ---------------------------------------------------------------------------

/** How often a card or a thing fires in a Work, where a deal has a word on it (`WorkRules.fires`). */
export function firesRule(game: Game): Pick<WorkRules, "fires"> {
  if (passesDown(game)) return { fires: (s, times) => (saysEither(s.data, s.tier) ? 1 : times) };
  // What fires the laid card once more (a Twin Cairn before it) still does; with no card left in the hand it does not fire.
  if (oneCard(game)) return { fires: (s, times, left) => (!s.laid ? times : left === 0 ? 0 : left + times - 1) };
  return {};
}
