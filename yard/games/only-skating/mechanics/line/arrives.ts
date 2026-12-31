// What whoever steps into a cleared room does as he comes (spot-verbs.ts `arrives`): most of it in Act 3. A landing clears
// a room, so a strong line meets nobody's own move; what it does meet is this. It asks for no health: it goes after her hand,
// her line, her Block, her coin or her jacket, by the words his kind has for it (foes.ts), and no Block stops it. It is done
// once the others have had their turn, so it is there in her next one; coin, where her turn goes on after the landing, as
// they step in (spots.ts `spotTakesCoin`). The sign of who is next in and the landing's words say
// it from the same answer that does it (docs/yard/only-skating/level.md).

import type { EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { Kind, LineCard, LineState, LineView, Lot, SpotArrival } from "../types.ts";
import { KINDS } from "../types.ts";
import { lineOf } from "../state.ts";
import { mostOn } from "./bar.ts";
import { cardName } from "./card-name.ts";
import { charges, hang, hush, lineEnemyOp, paysFor, rope } from "./foes.ts";
import { KIND_WORD, numberWord } from "./say.ts";

const cardsWord = (n: number): string => (n === 1 ? "a card" : `${numberWord(n)} cards`);

/** So many cards out of her next hand; `asks` is what the number goes by. */
export const cuts = (n: number, asks: string): SpotArrival => ({ does: "lift", n, asks, says: n === 0 ? "" : `Who steps in takes ${cardsWord(n)} out of your next hand.` });

/** The kind the bar has most of, or null where two are level or there is none. */
export function mostKind(s: LineState): Kind | null {
  const most = Math.max(...KINDS.map((k) => s.bar[k]));
  const at = KINDS.filter((k) => s.bar[k] === most);
  return most > 0 && at.length === 1 ? at[0]! : null;
}
/** The kind she lands most of, for her next turn. */
export function ropesOff(s: LineState): SpotArrival {
  const kind = mostKind(s);
  return { does: "rope", n: kind === null ? 0 : 1, ...(kind === null ? {} : { kind }), asks: "He ropes off the kind you land most of. Two kinds level: nothing.", says: kind === null ? "" : `Who steps in ropes you off: no ${KIND_WORD[kind].many} next turn.` };
}

/** What Block she has left over, onto himself. `left`: how much that is as she stands, or null where her turn goes on and nobody can say yet. */
export const takesBlock = (left: number | null): SpotArrival => ({ does: "collect", n: left ?? 0, asks: "He takes the Block you have left, and wears it.", says: left === 0 ? "" : left === null ? "Who steps in takes the Block you have left as your turn ends, and wears it." : `Who steps in takes the ${left} Block you have left, and wears it.` });

/** The trick with the most points of this landing, out of her piles until he falls. */
export function hangsBest(es: EncSim, s: LineState): SpotArrival {
  const best = s.cards.filter((c) => !c.plain).reduce<LineCard | null>((a, c) => (a === null || c.points > a.points ? c : a), null);
  return { does: "frame", n: best === null ? 0 : 1, ...(best === null ? {} : { card: best.uid }), asks: "He hangs the best trick you land with on the wall. You have it back when he falls.", says: best === null ? "" : `Who steps in hangs ${cardName(es, best.uid)} on the wall until he falls.` };
}

/** Those of them she has no coin for: "the one you can't pay", "the two you can't pay". */
export const cantPay = (n: number): string => `the ${numberWord(n)} you can't pay`;
/** Coin from each of the `come` who step in, or his price in health where she can't pay it (foes.ts `paysFor`). */
export function takesCoin(es: EncSim, each: number, come: number): SpotArrival {
  const fee = { does: "fee", n: each } as const, { coin, short, health } = paysFor(es, each, come);
  if (short === 0) return { ...fee, asks: `Each of them takes ${each} coin.`, says: `Each of those who step in takes ${each} coin.` };
  // Once Bail Money has caught her nothing takes health for it: what coin she has goes, and no more is said.
  if (lineOf(es)?.bailed === true) return { ...fee, asks: `Each of them takes ${each} coin.`, says: coin === 0 ? "" : `Those who step in take ${coin} coin.` };
  const costs = `you lose ${health} health for ${cantPay(short)}`;
  return { ...fee, mark: coin > 0 ? { does: "coin", n: `${coin}` } : { does: "costs", n: `\u2212${health}` }, asks: `Each of them takes ${each} coin, and ${costs}.`, says: coin > 0 ? `Those who step in take ${coin} coin, and ${costs}.` : `Those who step in want ${each} coin each: ${costs}.` };
}

/** The first trick of her next turn, for nothing. */
export const sawIt = (): SpotArrival => ({ does: "hush", n: 1, asks: "He has seen your next trick: the first of your next turn scores nothing.", says: "Who steps in has seen it coming: your next turn's first trick scores nothing." });

/** The crowd's word for a trick like the last one, for her next turn. */
export const seenBefore = (): SpotArrival => ({ does: "heckle", n: 1, asks: "He has seen it all before: next turn a trick of the same kind as the one before it scores nothing.", says: "Who steps in has seen it before: next turn, two of a kind in a row, and the second scores nothing." });

/** A Greedygut's hand on her jacket (Act 2's Scouts, where he had hit her with the other). */
export const takesHold = (): SpotArrival => ({ does: "grab", n: 1, asks: "He has hold of you then.", says: "Who steps in has hold of you." });

/** How many tricks of the line are of the same kind as the one before them. */
export function alikes(s: LineState): number {
  const kinds = s.cards.flatMap((c) => (c.plain ? [] : [mostOn(c.put)]));
  return kinds.filter((k, i) => i > 0 && k === kinds[i - 1]).length;
}

/** Whether it comes to anything: what Block she has left is only known once she has had what her landing gives her. */
export const comesToMuch = (a: SpotArrival): boolean => a.n > 0 || a.does === "collect";

/** Those who come together, by name: "Crusher, Crawler ×3". */
export const lotNames = (lot: Lot): string => lot.map((x) => (x.n === 1 ? x.name : `${x.name} ×${x.n}`)).join(", ");
/** What is said of who steps in next: when, that nothing of a landing carries on to them, what they do as they come and the turn after, and who comes after them. `cleared`: that it is as the room is cleared is said too. */
export function nextSaid({ next, nextThen, nextHits, nextSwing, nextSays, nextDoes, nextComes }: Pick<LineView, "next" | "nextThen" | "nextHits" | "nextSwing" | "nextSays" | "nextDoes" | "nextComes">, cleared = true): string {
  const all = next.length > 1 || (next[0]?.n ?? 0) > 1 ? " between them" : "";
  const comes = nextSays !== null ? `. ${nextSays}` : nextSwing > 0 ? `. They hit you for ${nextSwing}${all} as they come.` : nextDoes !== null || nextComes !== null ? "." : ", and they do nothing the turn they come.";
  const now = nextDoes === null ? comes : `${comes} ${nextDoes.asks}`, when = nextComes ?? (cleared ? "Clear the room and they step in." : "");
  return `${when === "" ? "" : `${when} `}Nothing of a landing carries on to them${now}${nextHits === null || nextHits === 0 ? "" : ` ${nextSwing > 0 ? "The turn after" : "Then"} they hit for ${nextHits}${all}.`}${nextThen.length === 0 ? "" : ` After them: ${nextThen.map(lotNames).join("; then ")}.`}`;
}

/** One of them does it. */
export function arrives(es: EncSim, s: LineState, uid: number, a: SpotArrival): void {
  const by = uid as EnemyUid;
  if (!comesToMuch(a) || (enemyByUid(es, by)?.hp ?? 0) <= 0) return;
  switch (a.does) {
    case "lift":
      return lineEnemyOp.apply(es, s, "lift", a.n, by);
    case "rope":
      return a.kind === undefined ? undefined : rope(es, s, by, a.kind);
    case "collect":
      return lineEnemyOp.apply(es, s, "collect", 1, by);
    case "frame":
      return a.card === undefined ? undefined : hang(es, s, a.card, by);
    case "fee":
      return charges(es, s, a.n, by);
    case "hush":
      return hush(es, s, by);
    case "grab":
      return lineEnemyOp.apply(es, s, "grab", 1, by);
    case "heckle":
      return lineEnemyOp.apply(es, s, "heckle", 1, by);
  }
}
