// The Picks family (as asked, 2026-12-24): words that open a page of cards and let him choose (core `Mechanic.picks`,
// engine/pick.ts). A card opens its page before anything is paid: GO BACK there leaves it in his hand.
//
// - `pickDraw n`: his draw pile, n Hype for each card taken, as many as he can pay for (The Big Reveal).
// - `pickUsed n`: the cards used up this fight, up to n of them (Lost Episodes).
// - `pickNew n`: one of n cards he does not own, his for this fight; `pickNewBetter n`: the same, made better
//   (Free Samples). The same cards lie there until one is taken, however often the page is left.
// - `backByHeads n` (as asked, 2026-12-27): of the cards played this turn that lie in his discard pile, one for each thing
//   in the cage, each Loud n more for the fight; `betterByHeads n`: the same, each made better too, which goes back as
//   the fight closes (Just a Rehearsal). The page opens where he played more of them than that; else all come, unasked.
//   Until then every card of the turn came back.
//
// A page lists its cards by name, never by where they lie: the order of the draw pile is not told. A card cannot take
// another of itself, so a card that goes round for ever has no start here.

import type { CardFace, CardId, CardUid, EncSim, Json, ListedCard, PickAsk, PickWords } from "../../../../../packages/core/src/index.ts";
import { andList, createCard, defOf, drawFrom, emitMech, faceOf, foundTier, gainPlace, nearestRarity, oneOfAKind, rewardCards, rngKeys, rollBelow, rollRarity } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv } from "../../types.ts";
import { CAGE, POOL_WORDS } from "../../types.ts";
import { playedOut, usedUp } from "../box.ts";
import { cageOps, ruleCtx } from "../data.ts";
import { cagePort } from "../port.ts";
import { countHeads } from "../rules.ts";
import { FOE_HP } from "../value.ts";
import type { CardFight } from "../value.ts";
import type { Family, PointCtx, Quantity } from "./family.ts";
import { famOf } from "./index.ts";
import { worthOf } from "./turn.ts";

export type PicksState = {
  /** The cards that lie on Free Samples' page until he takes one, by kind; none before it is first opened. */
  three: string[];
  /** How many times he has taken one this fight. */
  took: number;
};

type PickEv = (typeof POOL_WORDS.picks)[number];
const isPick = (ev: string): ev is PickEv => (POOL_WORDS.picks as readonly string[]).includes(ev);

/** The word of a face that opens a page, with its number, or null (core `picks.first`). */
export const firstPick = (face: Pick<CardFace, "effect"> | null): { readonly ev: string; readonly n: number } | null => (face === null ? null : (cageOps(face.effect).find((o) => isPick(o.ev)) ?? null));

// ---- a rehearsal ---------------------------------------------------------------------------------------------------------

const isBack = (ev: string): boolean => ev === "backByHeads" || ev === "betterByHeads";

/** How many cards come back: one for each thing in the cage, as every card counts them. */
export const backNow = (es: EncSim, s: CageState): number => countHeads(s, cagePort(es, null), ruleCtx(es));

/** The page a card opens before it is played (core `picks.first`): none for a rehearsal that takes back all he played. */
export function opensPage(es: EncSim, s: CageState, face: Pick<CardFace, "effect"> | null): { readonly ev: string; readonly n: number } | null {
  const first = firstPick(face);
  return first !== null && isBack(first.ev) && playedOut(es).length <= backNow(es, s) ? null : first;
}

/** These cards of his discard pile are in his hand again. They are made over where they lie, which sends a card to that pile, and taken up after. */
function bringBack({ port, kit }: Pick<PointCtx, "port" | "kit">, ev: string, n: number, cards: readonly number[]): void {
  if (cards.length === 0) return;
  for (const uid of cards) {
    port.remake(uid, "louder", n);
    if (ev === "betterByHeads") port.remake(uid, "better", 0);
  }
  port.emit("picks:back", cards.length);
  port.give(cards);
  kit.gotCards();
}

// ---- the pages -----------------------------------------------------------------------------------------------------------

const asksToo = (es: EncSim, uid: CardUid, ev: string): boolean => cageOps(faceOf(es.game, es.run, uid)?.effect ?? []).some((o) => o.ev === ev);
const drawPile = (es: EncSim): readonly CardUid[] => [...es.enc.piles.window, ...es.enc.piles.unseen];

/** Whether his hand has a place for one more: the card that asks still lies in it until it is played. */
const hasRoom = (es: EncSim): boolean => es.enc.piles.hand.length - (es.enc.piles.resolving === null ? 1 : 0) < es.game.content.economy.handCap;

function byName(es: EncSim, uids: readonly CardUid[]): readonly CardUid[] {
  const name = (uid: CardUid): string => defOf(es.game, es.run, uid).name;
  const tier = (uid: CardUid): number => es.run.deck[uid]!.tier;
  return [...uids].sort((a, b) => name(a).localeCompare(name(b)) || tier(a) - tier(b) || a - b);
}

/** Why a card of the page cannot be taken now, said on the page as it is pointed at; null where it can. */
function whyNot(es: EncSim, s: CageState, { ev, n, taken }: PickAsk, uid: CardUid): string | null {
  if (ev === "pickDraw" && s.hype < n) return `it costs ${n} Hype, and you have ${s.hype}`;
  if (taken >= (ev === "pickUsed" ? n : isBack(ev) ? backNow(es, s) : Infinity)) return "you have taken back all you can";
  if (ev === "pickUsed" && oneOfAKind(es.game, defOf(es.game, es.run, uid).id)) return "there is one, and it was used up";
  if ((ev === "pickNew" || ev === "pickNewBetter") && taken > 0) return "you have taken your card";
  if (ev === "pickDraw" || ev === "pickUsed") if (asksToo(es, uid, ev)) return "a card can't take another of itself";
  return hasRoom(es) ? null : "your hand is full";
}

export function pickList(es: EncSim, s: CageState, ask: PickAsk): readonly ListedCard[] {
  const cards = ask.ev === "pickDraw" ? drawPile(es) : ask.ev === "pickUsed" ? usedUp(es) : isBack(ask.ev) ? playedOut(es) : ask.laid;
  return byName(es, cards).map((card) => ({ card, why: whyNot(es, s, ask, card) }));
}

/** Why a card that opens a page stays dark in the hand: there is nothing on it he could take. Null where there is, and for a card that opens none. */
export function pickRefused(es: EncSim, s: CageState, face: Pick<CardFace, "effect">): string | null {
  const first = firstPick(face);
  if (first === null || (first.ev !== "pickDraw" && first.ev !== "pickUsed")) return null;
  if (first.ev === "pickDraw" && s.hype < first.n) return `a card costs ${first.n} Hype, and you have ${s.hype}`;
  if (pickList(es, s, { ...first, taken: 0, laid: [] }).some((x) => x.why === null)) return null;
  return first.ev === "pickDraw" ? "your draw pile has no card it could take" : "no card it could take back was used up this fight";
}

/** Three kinds he does not own, as rare as a fight's reward has them. What it makes likelier or rarer for later offers is not touched. */
function rollNew(es: EncSim, time: number, n: number): string[] {
  const { game, run } = es;
  const key = rngKeys.laid(es.enc.key, time);
  const owned = new Set<string>(Object.values(run.deck).map((c) => c.card));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const left = rewardCards(game).filter((c) => !owned.has(c.id) && !out.includes(c.id));
    const from = nearestRarity(left, rollRarity(game.content.economy.offerOdds.normal, 0, rollBelow(run.seed, key, 2 * i, 10000)));
    const got = drawFrom(run.seed, key, 2 * i + 1, from, (c) => c.id);
    if (got !== undefined) out.push(got.id);
  }
  return out;
}

/** The cards laid out for the page alone: Free Samples' three. What he has seen once lies there again. */
export function pickLays(es: EncSim, s: CageState, ev: string, n: number): readonly CardUid[] {
  if (ev !== "pickNew" && ev !== "pickNewBetter") return [];
  const p = famOf(s, "picks");
  if (p.three.length === 0) {
    p.three = rollNew(es, p.took, n);
    // Nobody could know which: the draw of them is not undone where undo takes back only what showed nothing (core `MechAbout.news`).
    const names = p.three.map((id) => es.game.content.cards[id as CardId]!.name);
    emitMech(es, CAGE, "picks:laid", names.length, () => `Free Samples: ${andList(names)}.`, { news: true });
  }
  return p.three.map((id) => createCard(es.run, id as CardId, foundTier(es.game) + (ev === "pickNewBetter" ? 1 : 0), "encounter", gainPlace(es.state)));
}

export function pickTake({ s, port, kit }: PointCtx, es: EncSim, { ev, n }: PickAsk, uid: CardUid): void {
  if (isBack(ev)) return bringBack({ port, kit }, ev, n, [uid]);
  if (ev === "pickDraw") {
    s.hype -= n;
    port.emit("hypeSpent", n);
  } else if (ev !== "pickUsed") {
    const p = famOf(s, "picks");
    p.three = [];
    p.took += 1;
    const { card, tier } = es.run.deck[uid]!;
    es.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "encounter" });
  }
  port.give([uid]);
  kit.gotCards();
}

/** Exact wording asked for, 2026-12-24: "Pick a card", "Go back" and "Done". */
export const pickWords = ({ ev, n }: PickAsk): PickWords => ({ title: "Pick a card", ...(ev === "pickDraw" ? { cost: `${n} Hype each` } : {}), pick: "take", back: "go back", done: "done" });

/** The test players' answer: the best card there, and out of the page once what is left is not worth its Hype. */
export function pickBest(es: EncSim, s: CageState, ask: PickAsk): CardUid | null {
  const cards = pickList(es, s, ask).flatMap((x) => (x.why === null ? [{ uid: x.card, v: worthOf(es, x.card) }] : []));
  const best = cards.reduce<(typeof cards)[number] | null>((a, b) => (a === null || b.v > a.v ? b : a), null);
  const enough = es.enc.piles.resolving !== null && best !== null && best.v < (ask.ev === "pickDraw" ? ask.n * HYPE : 0);
  return enough ? null : (best?.uid ?? null);
}

// ---- the words -----------------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: Quantity): string {
  const num = q(() => "");
  switch (ev) {
    // Exact wording asked for, 2026-12-24, for all of these.
    case "pickDraw":
      return `look through your draw pile. Every ${num} Hype you spend takes a card of your choice`;
    case "pickUsed":
      return k === 1 ? "take back a card that was used up this fight" : `take back ${num} cards that were used up this fight`;
    case "pickNew":
    case "pickNewBetter":
      return `pick one of three cards you don't own${ev === "pickNewBetter" ? ", upgraded" : ""}. It is yours for this fight`;
    // That quiet cards come back loud: a reader, 2026-12-25, whose card had not said so.
    case "backByHeads":
      return `take back one of this turn's cards for each thing in the cage, Loud +${num} this fight, quiet ones too`;
    case "betterByHeads":
      return `take back one of this turn's cards for each thing in the cage, upgraded and Loud +${num} this fight`;
    default:
      return ev;
  }
}

/** A card of his choice is a card drawn, and as much again as a hand's worst card traded for a mean one; `hype` what a turn that plays The Big Reveal has saved up, `heads` the things in the cage as a rehearsal is called. A point of Hype as ops/turn.ts prices it. */
const CHOSEN = 4.5, HYPE = 0.45, BETTER = 1.5, MET = { hype: 6, used: 1.5, heads: 1.5 } as const;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  switch (ev) {
    case "pickDraw":
      return Math.floor(MET.hype / n) * Math.max(0, CHOSEN - n * HYPE);
    case "pickUsed":
      return Math.min(n, MET.used) * CHOSEN;
    case "pickNew":
      return CHOSEN;
    case "pickNewBetter":
      return CHOSEN + BETTER;
    case "backByHeads":
    case "betterByHeads":
      return MET.heads * (CHOSEN + FOE_HP * Math.min(n, k.nerve) + (ev === "betterByHeads" ? BETTER : 0));
    default:
      return 0;
  }
}

export const picks: Family = {
  id: "picks",
  part: "P-picks",
  words: POOL_WORDS.picks,
  fresh: (): Json => ({ three: [], took: 0 }) satisfies PicksState,
  apply: (ev, w) => {
    const out = isBack(ev) ? w.port.playedOut() : null;
    if (out !== null && out.length <= w.kit.heads()) bringBack(w, ev, w.n, out);
    else w.port.askPick(ev, w.n);
  },
  refuse: (ev, { s, port, ctx }) => (!isBack(ev) ? null : port.playedOut().length === 0 ? "no card you played this turn is in your discard pile" : countHeads(s, port, ctx) === 0 ? "the cage is empty: it takes back a card for each thing in there" : null),
  text,
  worth,
  grows: { pickDraw: "your Hype", backByHeads: "things in the cage", betterByHeads: "things in the cage" },
  line: (ev, n) => {
    if (ev === "picks:laid") return `Free Samples: ${n === 1 ? "1 card" : `${n} cards`} to pick from.`;
    if (ev === "picks:back") return `${n === 1 ? "1 card comes" : `${n} cards come`} back from your discard pile, louder.`;
    return null;
  },
  counts: () => [],
  value: () => 0,
  at: {},
  trophies: {},
  hypeWorth: (ev, n) => (ev === "pickDraw" ? CHOSEN / n : 0),
};
