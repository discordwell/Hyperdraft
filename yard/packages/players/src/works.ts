// Of a card or a thing on offer, which of the player's cards interact with it: the number that a game's page draws on it, in
// the sentence it says when that is pointed at. The shell reckons both (packages/shell/src/ui/works-with.ts), and here as there.

import type { CardFaceView, CardId, Game, GameState, Observation } from "@yard/core";
import { cardLabel, foundTier, offerView } from "@yard/core";
import type { PageOptions } from "@yard/protocol";
import type { PageWords } from "./words.ts";

// Laid over the build of a game that is live (screen.ts), whose shell may be older than this: its page says nothing of it.
const shell = await Promise.all([import("../../shell/src/kept/run-look.ts"), import("../../shell/src/ui/works-with.ts")]).catch(() => null);

/** The games whose page says it in a way of its own (`GameClient.worksWith`, in a client that no session loads). */
export const SAYS_ITSELF: ReadonlySet<string> = new Set(["only-skating"]);

/** What a page of this state says of each thing it offers; nothing where it draws no number on it. */
export function worksOf({ terms }: PageWords, obs: Observation): NonNullable<PageOptions["works"]> {
  if (shell === null || SAYS_ITSELF.has(terms.game)) return () => undefined;
  const [{ cardsIn, lookOf, tierOf }, { worksLine, worksWith }] = shell, run = lookOf({}, obs);
  if (run === null || run.deck.length === 0) return () => undefined;
  const seen = cardsIn(obs);
  const pieceOf = (x: CardFaceView | { readonly name: string; readonly text: string }) => ("card" in x ? (seen.get(`${x.card}+${tierOf(x)}`) ?? x) : { name: x.name, text: x.text });
  return (x) => {
    const works = worksWith(terms, pieceOf(x), run, (c) => cardLabel({ tierMark: { word: null, plus: tierOf(c) }, ...c }));
    return works === null ? undefined : worksLine(works);
  };
}

/**
 * The one event whose page lays its cards out as a reward's are, with the number on each: Pelagic's Unknown, once a way of
 * it that gives one of three was taken (the module `fall`). Every other page draws what an answer gives without one.
 */
const TAKES = /^mech:fall:take:(.+)$/;

/** The cards that the event on the screen lays out to be taken, by the key of the answer that takes each. */
export function takenAt(game: Game, state: GameState, { screen }: Observation): ReadonlyMap<string, CardFaceView> {
  if (screen.view !== "board") return new Map();
  return new Map((screen.hub ?? []).flatMap(({ key }) => ((card) => (card === undefined ? [] : [[key, offerView(game, { card: card as CardId, tier: foundTier(game) }, new Set(), state.run)] as const]))(TAKES.exec(key)?.[1])));
}
