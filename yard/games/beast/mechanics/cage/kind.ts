// A card kind's shape (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): what every part's pool
// file writes its cards in (mechanics/cage/pool/<part>.ts), and the helpers they write them with. Moved here from
// cards.ts, which joins the parts' kinds, so a pool file and the join share no file and no import runs in a circle. The
// contract's file: no part writes it.
//
// A card's act is its operations, in order: `aimed` first on a card aimed at a thing (13.1), then what it does, then its
// Loud number as the cage's `loud` operation, last, on every card (0 for a quiet one): the noise lands and the run-in
// runs there (types.ts `CageCardEv`). Core's `block`, `topdeck`, `scry` and `exhaustFromHand` (a give-away: `giveAway`)
// are the chassis's; a card's draw is the cage's `draw`, so the cage counts the cards a card has drawn this turn
// (Extra! Extra!); everything else is the cage's (`{ op: "mech", id: "cage", ev, n }`) or the dare's
// (`{ op: "mech", id: "dare", ev: "bet", n }`, or another of its bets). A dare card tells the cage it was taken with its own `dared` operation
// (13.3). The card's words are the cage's (`cardText`, `cage/words.ts`), never written on a kind.
//
// A reader with a floor is two operations, the floor and the reader (Worth the Hype: `scare` 6, then `scareByHype` 3), so
// each number has one meaning.

import type { Rarity } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CardGroup, DareCardEv, Route, RouteRole } from "../types.ts";

/** Every key of the pack's content tables starts with this. */
export const PREFIX = "beast_";

/**
 * The hand's cap, above any hand a draw makes: he draws five a turn (`tuning.draw`), and what a card draws comes from
 * his own deck, so no hand is bigger than the deck. No deck the probe or its players build passes 24 cards (16.1).
 */
export const HAND_CAP = 40;

/** The cage's words that draw as the card is played. */
export const DRAWING: ReadonlySet<string> = new Set<CageCardEv>(["draw", "drawByCells", "drawByCalm", "drawByHeads", "drawByGiven", "drawTraded"]);

/** One operation of a kind's face, before it is made a core operation. The cage's trailing `loud` is the face's `loud`, never listed here. */
export type KindOp =
  | { readonly cage: Exclude<CageCardEv, "aimed" | "loud">; readonly n: number }
  | { readonly block: number }
  | { readonly topdeck: number }
  | { readonly bet: number; readonly as: DareCardEv }
  // A3 r1 (synthesis 12.2): core's look at the top of the draw pile, and a give-away (core `exhaustFromHand`: up to n
  // cards of the hand used up for the fight).
  | { readonly scry: number }
  | { readonly giveAway: number }
  // The place of a word that only a measuring tuning puts in the face (variants/free.ts): it goes out with them.
  | { readonly off: CageCardEv };

/** One face: what it does, and its Loud number (0: quiet). `again`: on a used-up card, this face is not used up as it is played (Squeeze In's better one, which its own word uses up on its second play). */
export type KindFace = { readonly ops: readonly KindOp[]; readonly loud: number; readonly again?: true };

/**
 * A card kind (synthesis 4; A3 r1 synthesis 5). `aimed`: the card is aimed at a thing (its first operation is `aimed`).
 * `usedUp`: it leaves the deck for the fight when played (core `exhaust`). `power`: its act lasts the fight (used up too).
 * `pocket`: it stays in his hand as the turn ends (core `pocket`; A3 r1 synthesis 9.6: Echo, Going Live).
 * `kept`: the Shop never takes its last copy out (core `kept`; 2.2, promise 14; T5 r5, LN255). `fenceOnly`: only the Shop's own
 * shelf sells it, and no fight, story or first choice offers it (core `fenceOnly`; LN538, 2026-12-19). `onlyOne`: a run holds one of it at the most (core `onlyOne`; 2026-12-27). `group` is its
 * archetype tag and `route` and `role` its route's.
 */
export type Kind = {
  readonly name: string;
  readonly group: CardGroup;
  readonly route?: Route;
  readonly role?: RouteRole;
  readonly aimed: boolean;
  readonly usedUp?: true;
  readonly power?: true;
  readonly pocket?: true;
  readonly kept?: true;
  readonly fenceOnly?: true;
  readonly onlyOne?: true;
  readonly rarity: Exclude<Rarity, "special">;
  readonly base: KindFace;
  readonly upgraded: KindFace;
};

/** A cage word with its number. */
export const c = (ev: Exclude<CageCardEv, "aimed" | "loud">, n = 0): KindOp => ({ cage: ev, n });
/** Core's Block, put-back, look and give-away, and the dare's bet. */
export const block = (n: number): KindOp => ({ block: n });
export const topdeck = (n: number): KindOp => ({ topdeck: n });
export const scry = (n: number): KindOp => ({ scry: n });
export const giveAway = (n: number): KindOp => ({ giveAway: n });
export const bet = (n: number): KindOp => ({ bet: n, as: "bet" });
/** A bet on n bars to spare or fewer (types.ts `DARE_CARD_EVS`). */
export const betTight = (n: number): KindOp => ({ bet: n, as: "betTight" });
/** The dare on a door with no panic in the cage. */
export const betClean = (): KindOp => ({ bet: 0, as: "betClean" });
/** The dare on a door that shuts with his hand empty. */
export const betEmpty = (): KindOp => ({ bet: 0, as: "betEmpty" });
/** A card that hits more than once (2026-12-22): its act `times` times, each hit after the first one more card aimed at its thing (ops/aims.ts `aimAgain`). */
export const hits = (times: number, ...ops: KindOp[]): readonly KindOp[] => Array.from({ length: times }, (_, i) => (i === 0 ? ops : [c("aimAgain"), ...ops])).flat();
/** A face: its Loud number, then its operations. */
export const face = (loud: number, ...ops: KindOp[]): KindFace => ({ ops, loud });
/** A used-up card's face that its play does not use up. */
export const again = (f: KindFace): KindFace => ({ ...f, again: true });
/** Half again, at least one more: the size of a better number. */
export const up = (n: number): number => n + Math.max(1, Math.round(n / 2));
