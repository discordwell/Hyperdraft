// Where a card of the hand may go, for the yard's one hand (packages/shell/src/ui/hand/plays.ts), which does the rest: the
// press, the drop, the marks. Pure: it reads what the engine says of the card (mechanics/fall/observe.ts `HandView`: what it
// asks, what may be named) and words each play as the engine does (mechanics/how.ts `howText`).
//
// - What it can name takes it: one asked for, or the last of several, and it is played there; before that the thing is marked.
// - One that may name nothing stays up at its first drop on open water, what it could name lit, and goes at a second.
// - A guest goes to one of hers that has room for it, or swims by itself.
// - A card that may come whole or young, and can be paid for both ways, has a place for each; else all the water is its place.
// - On a full floor a follower let go on one of hers takes that one's place (`takesPlace`); on the water a ghost, a fry or the smallest goes.
// - A source goes to the water or to where the sources lie.
// - Maren takes any card as ink (`giveInk`).

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { HandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { AnyNumber } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { actText, howText } from "../mechanics/how.ts";
import type { Colour, Thing, Way } from "../mechanics/types.ts";
import { COLOURS, FALL } from "../mechanics/types.ts";
import { DROP } from "./shape.tsx";
import type { InkCard } from "./shape.tsx";

const thingAt = (drop: string): Thing => ({ t: drop[0] as Thing["t"], id: Number(/\d+$/.exec(drop)![0]) });

/** The play of a card with what stands under these drops named. */
export function playKey(card: number, named: readonly string[] = [], way: Way = { way: "whole" }, place?: number): ActionKey {
  const foe = named.find((d) => d.startsWith("e"));
  const how = howText({ way, things: named.filter((d) => d !== foe).map(thingAt), ...(place === undefined ? {} : { place }) });
  return `play:${card}${foe === undefined ? "" : `:${foe}`}${how === "" ? "" : `>${how}`}` as ActionKey;
}

/** The drop each thing the card can name stands under: a foe, one of hers, a card of the hand or the spent pile, a laid source. */
export function namesOf(view: Pick<HandView, "aims">): readonly string[] {
  const { foes, followers, cards, sources } = view.aims;
  return [...foes.map(DROP.foe), ...followers.map(DROP.follower), ...cards.map(DROP.card), ...sources.map(DROP.source)];
}

/** What a card can do now: the play at each place that takes it at once, and, for one that may stay up, what it marks and how it goes. */
export type Plays = { readonly at: ReadonlyMap<string, ActionKey>; readonly any?: AnyNumber };

/** `takes`: whether the engine takes a key now; `marked`: what the card has named already, by its drops. */
export function playsOf(view: HandView, takes: (key: ActionKey) => boolean, marked: readonly string[] = []): Plays {
  const { card, asks } = view;
  const at = new Map<string, ActionKey>();
  const put = (drop: string, key: ActionKey): void => void (takes(key) && at.set(drop, key));
  const names = namesOf(view);
  const least = asks?.least ?? 0;
  const most = asks === null ? 0 : asks.most === "any" ? (least > 0 && names.length === 1 ? 1 : Number.POSITIVE_INFINITY) : asks.most;
  const last = most - marked.length === 1;
  if (last) for (const d of names) if (!marked.includes(d)) put(d, playKey(card, [...marked, d]));
  for (const host of view.aboard) put(DROP.follower(host), playKey(card, [], { way: "guest", host }));
  const young = playKey(card, [], { way: "young" });
  const alone = view.young !== null && takes(young) && !takes(playKey(card)) ? young : null;
  if (view.young !== null && alone === null && takes(young)) {
    put(DROP.way("whole"), playKey(card));
    put(DROP.way("young"), young);
    // Whole it would name somebody, and can be paid for: the water means neither, and it waits there till one is pressed (naming.tsx).
  } else if (alone !== null && names.some((d) => at.has(d))) put(DROP.way("young"), alone);
  else if (alone !== null || names.length === 0) put(DROP.stage, alone ?? playKey(card));
  else if (most > 1 || least === 0) {
    const go = (named: readonly string[]): ActionKey | null => (takes(playKey(card, named)) ? playKey(card, named) : null);
    return { at, any: { of: last ? marked : names, most, go } };
  }
  if (view.kind === "source") put(DROP.pool, playKey(card));
  // Whole where she can pay for that; its small bubble still brings the young one, for whom a ghost, a fry or the smallest goes.
  if (takes(alone ?? playKey(card))) for (const id of takesPlace(view)) at.set(DROP.follower(id), playKey(card, [], alone === null ? { way: "whole" } : { way: "young" }, id));
  return { at };
}

/** Those of hers whose place it takes, let go on them: none for a card that names somebody there. */
export const takesPlace = (view: Pick<HandView, "aims" | "places" | "aboard">): readonly number[] => (namesOf(view).length > 0 ? [] : view.places.filter((id) => !view.aboard.includes(id)));

/** The bubbles a card that may come young is shown in: both, or the one she can pay for. */
export const waysOf = (plays: Plays, view: Pick<HandView, "young">): readonly ("whole" | "young")[] =>
  view.young === null ? [] : plays.at.has(DROP.way("whole")) ? ["whole", "young"] : plays.at.has(DROP.way("young")) ? ["young"] : plays.at.get(DROP.stage)?.endsWith(">young") === true ? ["young"] : ["whole"];

/**
 * The play to show while the card is held: what it would do where it is, or, picked up or over open water, what it would do
 * as it stands. Null where it makes none, and where she has still to say what it is for.
 */
export function keyNow(plays: Plays, now: Pick<HandNow, "by" | "over" | "marked">): ActionKey | null {
  const { over, marked } = now;
  if (over === null ? now.by === "up" : over === DROP.stage) return plays.at.get(DROP.stage) ?? plays.any?.go(marked) ?? null;
  if (over === null) return null;
  return plays.at.get(over) ?? (plays.any?.of.includes(over) === true ? plays.any.go(marked.includes(over) ? marked.filter((d) => d !== over) : [...marked, over]) : null);
}

/** The places pressed in turn, with the card up, to make the play `key`: its own place, else each thing it names and then the water. */
export function placesTo(view: HandView, takes: (key: ActionKey) => boolean, key: string): readonly string[] {
  const at = [...playsOf(view, takes).at].find(([, k]) => k === key);
  if (at !== undefined) return [at[0]];
  const named = namesOf(view).map((d) => [d, key.search(new RegExp(`[:>.]${d.replace("card:", "c")}(?![0-9])`))] as const).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([d]) => d);
  return named.length === view.asks?.most ? named : [...named, DROP.stage];
}

// ---- the ink ------------------------------------------------------------------------------------------------------------------

export const inkKey = (cards: readonly InkCard[]): ActionKey => `mech:${FALL}:${actText({ act: "ink", cards })}` as ActionKey;

/** The arms Maren holds out for more cards now; none once she has inked, or where the hand has too few to give. */
export function armsOut(fall: Pick<FallView, "ink" | "hand">, given: number): number {
  return fall.ink.done || fall.hand.length < fall.ink.takes ? 0 : Math.max(0, fall.ink.takes - given);
}

/** The cards in her arms once this one is given; the last she needs makes the ink (`inkOf`). A card of no colour is given the one it is let go on, or none yet. */
export const giveInk = (view: HandView, arms: readonly InkCard[], colour: Colour | null): readonly InkCard[] => [...arms, view.clouds.length > 0 || colour === null ? { card: view.card } : { card: view.card, colour }];

/** Whether a card in her arms has a colour still to be picked: it has none of its own, and she has not said which. */
export const isOpen = (fall: Pick<FallView, "hand">, c: InkCard): boolean => c.colour === undefined && fall.hand.find((h) => h.card === c.card)?.clouds.length === 0;

/** The ink the cards in her arms make; null while they want one more, or a colour. The game picks neither (a stranger's run, 2026-12-23: "The game chose for me without a word. Misread for a whole fight."). */
export const inkOf = (fall: Pick<FallView, "ink" | "hand">, arms: readonly InkCard[]): ActionKey | null => (arms.length < fall.ink.takes || arms.some((c) => isOpen(fall, c)) ? null : inkKey(arms));

/** The colour a place of Maren's gives a card: one held up for a card of no colour, or null for her own place. Undefined off her. */
export const colourAt = (drop: string | null): Colour | null | undefined => (drop === DROP.maren ? null : COLOURS.find((c) => DROP.pearl(c) === drop));
