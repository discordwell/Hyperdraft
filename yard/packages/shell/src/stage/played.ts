// What a play does with its card, read off the engine's log: which card leaves the hand, and where it ends.

import type { Beat, Block, GameEvent, Log } from "../game.ts";
import { isBlock } from "../game.ts";

/** The engine's zones that are piles, by the names a `card` beat gives them. */
const PILES: Readonly<Record<string, string>> = { discard: "discard", exhausted: "exhausted", unseen: "draw", window: "draw", deck: "deck" };
/** Those names. Any other zone is a place in play. */
const PILE_ZONES: ReadonlySet<string> = new Set(Object.values(PILES));
const HAND = "hand";

type Moved = { readonly e: "cardMoved"; readonly card: number; readonly from: string; readonly to: string };

const flat = <E extends GameEvent>(log: Log<E>): readonly E[] => log.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));
const isMoved = (e: GameEvent): boolean => e.e === "cardMoved";

/** The card a play takes out of the hand, and where it ends, by a `card` beat's name (null: in no pile); null where the block plays none from the hand. */
export function playedIn(block: Block<GameEvent>): { readonly uid: number; readonly to: string | null } | null {
  if (block.block !== "play") return null;
  const moves = flat(block.children).filter(isMoved) as unknown as readonly Moved[];
  const up = moves.find((m) => m.from === HAND && m.to === "resolving");
  if (up === undefined) return null;
  const down = moves.findLast((m) => m.card === up.card && m.from === "resolving");
  return { uid: up.card, to: down === undefined ? null : down.to === HAND ? HAND : (PILES[down.to] ?? null) };
}

/** Whether an event brings the played card back to the hand. */
export function isBack(e: GameEvent, uid: number): boolean {
  const m = e as unknown as Moved;
  return isMoved(e) && m.card === uid && m.from === "resolving" && m.to === HAND;
}

/** The beat that sends a card out of the hand, of a cue's, or null. */
export const sentFrom = (beats: readonly Beat[], uid: number): Extract<Beat, { readonly beat: "card" }> | null =>
  beats.find((b): b is Extract<Beat, { readonly beat: "card" }> => b.beat === "card" && b.uid === uid && b.from === HAND) ?? null;
export const isPile = (zone: string): boolean => PILE_ZONES.has(zone);

/** Whom a beat acts on, null for one that acts on no figure; undefined for one that is no effect of a card. */
export function actsOn(b: Beat): string | null | undefined {
  switch (b.beat) {
    case "hit":
      return b.over ?? b.who;
    case "guard":
    case "heal":
    case "status":
    case "defeat":
    case "arrive":
      return b.who;
    case "card":
      return null;
    default:
      return undefined;
  }
}
