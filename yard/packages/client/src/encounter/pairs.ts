// Whose business a pair is. That two cards of the hand are Paired (core engine/pairs.ts) means something only to a card, a
// Habit or a relic whose rules ask for it (core `readsPaired`), so the hand shows the chain while you have one here, and
// says whose it is. With none there is no chain, no mark on a card, no word and no sound of it.

import type { CardFaceView, CardUid, Content, Observation } from "@yard/core";
import { readsPaired, sharesSymbol } from "@yard/core";
import type { Presented } from "./model.ts";
import { cardName } from "../shared/ui/card/words.ts";

/** One who goes by pairs: its name, and where it stands on the page, the first of these that is drawn. */
export type PairReader = { readonly name: string; readonly on: readonly string[] };

type Face = Pick<CardFaceView, "card" | "name" | "tier" | "tierMark">;

const faceReads = (content: Content, f: Face): boolean => {
  const def = content.cards[f.card];
  return def !== undefined && def.type !== "junk" && readsPaired(f.tier > 0 ? def.upgraded : def.base);
};

/** Everyone you have here that goes by pairs: in the hand, in play, on the sill, in the draw pile, among the cards done with. A card used up has no more to say. */
export function pairReaders(content: Content, run: Observation["run"], pv: Pick<Presented, "hand" | "habits" | "window" | "unseen" | "discard">, faceOf: (uid: number) => Face | null): readonly PairReader[] {
  const among = (uids: readonly CardUid[], on: (uid: CardUid) => readonly string[]): PairReader[] =>
    uids.flatMap((uid) => {
      const f = faceOf(uid);
      return f === null || !faceReads(content, f) ? [] : [{ name: cardName(f), on: on(uid) }];
    });
  return [
    ...among(pv.hand.map((h) => h.uid), (uid) => [`[data-hand-uid="${uid}"]`]),
    ...among(pv.habits, (uid) => [`[data-region=in-play] [data-card-uid="${uid}"]`, "[data-region=in-play] button"]),
    ...run.relics.filter((r) => r.off !== true && readsPaired(content.relics[r.relic]!)).map((r) => ({ name: r.name, on: [`.relic-shelf [data-relic-id="${r.relic}"]`, ".relic-shelf"] })),
    ...among([...pv.window, ...pv.unseen], () => ["[data-pile=draw]"]),
    ...among(pv.discard, () => ["[data-pile=discard]"]),
  ];
}

/** Whether anything of yours goes by pairs. */
export const pairsMatter = (content: Content, run: Observation["run"]): boolean =>
  run.relics.some((r) => readsPaired(content.relics[r.relic]!)) || run.deck.some((c) => faceReads(content, c));

/** What a chain says: what the two have in common, and who goes by it. */
export function pairLine(readers: readonly PairReader[]): string {
  const names = [...new Set(readers.map((r) => r.name))];
  const who = names.length <= 2 ? names.join(" and ") : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
  return `They share a symbol. ${who} ${names.length === 1 ? "wants" : "want"} that.`;
}

type Held = { readonly uid: CardUid; readonly paired: boolean; readonly staged: boolean };
type Shows = { readonly symbols: CardFaceView["symbols"]; readonly deadSymbols?: CardFaceView["symbols"] };

/** The cards of the hand tied to the one after them, by uid: both Paired and with a symbol in common, side by side. */
export function tiedToNext(hand: readonly Held[], faceOf: (uid: number) => Shows | null): ReadonlySet<CardUid> {
  const shows = (uid: number) => {
    const f = faceOf(uid);
    return f === null ? [] : [...f.symbols, ...(f.deadSymbols ?? [])];
  };
  return new Set(hand.filter((h, i) => {
    const next = hand[i + 1];
    return next !== undefined && h.paired && next.paired && !h.staged && !next.staged && sharesSymbol(shows(h.uid), shows(next.uid));
  }).map((h) => h.uid));
}
