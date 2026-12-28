// What a card of his is for this fight and no longer (2026-12-22; cage/foes/scp_914.ts): kept beside the run's cells and
// not in the fight, for core reads a card's face from the run (`Mechanic.face`), so the play, its words, its horn and the
// players all read the one face. A tier is raised on the card itself, whose mark and picture every screen reads, and goes
// back as the fight closes; a second one is a card of the fight's own (core `CardLifetime` "encounter"), and one that is
// gone is used up.

import type { CardDef, CardFace, CardUid, EncSim, Json, Op, RunState } from "../../../../packages/core/src/index.ts";
import { cardOf, createCard, gainPlace, oneOfAKind, toDiscard, toExhausted, topTier } from "../../../../packages/core/src/index.ts";
import type { CageRun, MadeCard, PoolCardEv, Remade } from "../types.ts";
import { CAGE } from "../types.ts";

const blockOf = (run: Pick<RunState, "mech">): CageRun | undefined => run.mech?.[CAGE] as unknown as CageRun | undefined;

/** What a card of his is for this fight, by its uid; undefined for one that is as it always was. */
export const madeOf = (run: Pick<RunState, "mech">, uid: number | undefined): MadeCard | undefined => (uid === undefined ? undefined : blockOf(run)?.made?.[uid]);

/** Half of a number of his cards, rounded up, so that none is ever nothing; a share of something, in percent, to the quarter over it. */
const halfOf = (n: number, times: number): number => {
  let left = n;
  for (let i = 0; i < times; i++) left = left >= 25 && left % 25 === 0 ? Math.ceil(left / 50) * 25 : Math.ceil(left / 2);
  return left;
};

/** The words whose number is not halved: a price, which would then be a gift, and the three cards of a page that says three. */
const WHOLE: ReadonlySet<string> = new Set<PoolCardEv>(["pickDraw", "pickNew", "pickNewBetter", "backByHeads", "betterByHeads", "drawFewer", "giveMoney"]);

function madeOp(op: Op, { halved = 0, louder = 0 }: MadeCard): Op {
  if (op.op === "mech") {
    if (typeof op.n !== "number") return op;
    if (op.id === CAGE && WHOLE.has(op.ev)) return op;
    return { ...op, n: halfOf(op.n, halved) + (op.id === CAGE && op.ev === "loud" ? louder : 0) };
  }
  if (halved === 0) return op;
  if (op.op === "block" && typeof op.amount === "number") return { ...op, amount: halfOf(op.amount, halved) };
  return op.op === "draw" && typeof op.n === "number" ? { ...op, n: halfOf(op.n, halved) } : op;
}

/** A card's face with what it is for this fight. */
export const madeFace = (face: CardFace, made: MadeCard | undefined): CardFace =>
  made === undefined || ((made.halved ?? 0) === 0 && (made.louder ?? 0) === 0) ? face : { ...face, effect: face.effect.map((op) => madeOp(op, made)) };

/** And the whole card with both its faces so, for the words that read a card by its tier. */
export const madeCard = (def: CardDef, made: MadeCard | undefined): CardDef => (made === undefined || def.type === "junk" ? def : { ...def, base: madeFace(def.base, made), upgraded: madeFace(def.upgraded, made) } as CardDef);

/** A thing, or a card of his own, makes something else of a card of his (types.ts `CagePort.remake`). */
export function remake(es: EncSim, uid: CardUid, to: Remade, n: number): boolean {
  const card = es.run.deck[uid];
  const block = blockOf(es.run);
  if (card === undefined || block === undefined) return false;
  const { gone: _gone, ...was } = block.made?.[uid] ?? {};
  // Given to the run anew: copies of a state share what its modules keep in the run (core clone.ts).
  const now = (id: CardUid, made: MadeCard): void => {
    const kept = blockOf(es.run)!;
    es.run.mech = { ...es.run.mech, [CAGE]: { ...kept, made: { ...kept.made, [id]: made } } as unknown as Json };
  };
  if (to === "gone") {
    if (!es.enc.piles.exhausted.includes(uid)) toExhausted(es, uid);
    now(uid, { ...was, gone: true });
    return true;
  }
  if (to === "better") {
    if (card.tier >= topTier(es.game)) return false;
    es.run.deck[uid] = { ...card, tier: card.tier + 1 };
    now(uid, { ...was, was: was.was ?? card.tier });
  } else if (to === "louder") {
    now(uid, { ...was, louder: (was.louder ?? 0) + n });
  } else if (to === "half") {
    now(uid, { ...was, halved: (was.halved ?? 0) + 1, ...(was.louder === undefined ? {} : { louder: Math.ceil(was.louder / 2) }) });
  } else {
    // Of a card of which he holds one there is no second (2026-12-27).
    if (oneOfAKind(es.game, card.card)) return false;
    const louder = (was.louder ?? 0) + n;
    now(uid, { ...was, louder });
    const { was: _was, ...same } = was;
    const second = createCard(es.run, card.card, card.tier, "encounter", gainPlace(es.state));
    now(second, { ...same, louder, copy: true });
    es.log.emit({ e: "cardGained", card: second, def: card.card, tier: card.tier, lifetime: "encounter" });
    toDiscard(es, second);
  }
  if (!es.enc.piles.discard.includes(uid)) toDiscard(es, uid);
  return true;
}

/** What a screen sees of it: a card used up by a thing and back since is gone no longer. */
export function madeSeen(es: EncSim): Readonly<Record<string, MadeCard>> | undefined {
  const made = Object.entries(blockOf(es.run)?.made ?? {}).flatMap(([uid, m]): (readonly [string, MadeCard])[] => {
    if (m.gone !== true || es.enc.piles.exhausted.includes(Number(uid) as CardUid)) return [[uid, m]];
    const { gone: _gone, ...left } = m;
    return Object.keys(left).length === 0 ? [] : [[uid, left]];
  });
  return made.length === 0 ? undefined : Object.fromEntries(made);
}

/** The fight closes: every card is again the one it was. */
export function unmake(run: RunState): void {
  for (const [key, { was }] of Object.entries(blockOf(run)?.made ?? {})) {
    const uid = Number(key) as CardUid;
    if (was !== undefined && run.deck[uid] !== undefined) run.deck[uid] = { ...cardOf(run, uid), tier: was };
  }
}
