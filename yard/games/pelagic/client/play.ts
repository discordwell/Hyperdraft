// Where a card of the hand may go, for the yard's one hand (packages/shell/src/ui/hand/plays.ts), which does the rest: the
// press, the drop, the marks. Pure: it reads what the engine says of the card (mechanics/fall/observe.ts `HandView`: what it
// asks, what may be named) and words each play as the engine does (mechanics/how.ts `howText`).
//
// - What it can name takes it: one asked for, or the last of several, and it is played there; before that the thing is marked.
// - One that may name nothing stays up at its first drop on open water, what it could name lit, and goes at a second.
// - Where the open water takes a follower, each empty place does, and there it stands (`withSeats`).
// - A guest goes to one of hers that has room for it, or swims by itself.
// - A card that may come whole or young, and can be paid for both ways, has a place for each; else all the water is its place.
// - On a full floor a follower takes the place of the one of hers it is let go on, and the water takes none (`playsFull`). One
//   that names somebody too, or may come young, is told the two in either order: the first is marked, and the second plays it.
// - A source goes to the water or to where the sources lie.
// - Maren takes any card as ink (`giveInk`).

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { HandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { AnyNumber } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { lacking } from "../mechanics/fall/play.ts";
import { actText, howText } from "../mechanics/how.ts";
import type { Colour, Thing, Way } from "../mechanics/types.ts";
import { COLOURS, FALL } from "../mechanics/types.ts";
import { DROP } from "./shape.tsx";
import type { InkCard, StrikeRef } from "./shape.tsx";

const thingAt = (drop: string): Thing => ({ t: drop[0] as Thing["t"], id: Number(/\d+$/.exec(drop)![0]) });

/** The play of a card with what stands under these drops named. */
export function playKey(card: number, named: readonly string[] = [], way: Way = { way: "whole" }, place?: number): ActionKey {
  const foe = named.find((d) => d.startsWith("e"));
  const how = howText({ way, things: named.filter((d) => d !== foe).map(thingAt), ...(place === undefined ? {} : { place }) });
  return `play:${card}${foe === undefined ? "" : `:${foe}`}${how === "" ? "" : `>${how}`}` as ActionKey;
}

/** The drop each thing the card can name stands under: a foe, one of hers, a card of the hand or the spent pile, a laid source, a place of her floor. */
export function namesOf(view: Pick<HandView, "aims">): readonly string[] {
  const { foes, followers, cards, sources, places } = view.aims;
  return [...foes.map(DROP.foe), ...followers.map(DROP.follower), ...cards.map(DROP.card), ...sources.map(DROP.source), ...places.map(DROP.hollow)];
}

/** What a card can do now: the play at each place that takes it at once, and, for one that may stay up, what it marks and how it goes. */
export type Plays = { readonly at: ReadonlyMap<string, ActionKey>; readonly any?: AnyNumber };

/** Her six places. */
const HOLLOWS: readonly string[] = [1, 2, 3, 4, 5, 6].map(DROP.hollow);
/** Whether it may come both ways, so that an empty place stands for the choice. */
export const eitherWay = ({ at, any }: Plays): boolean => any?.of === HOLLOWS && at.has(DROP.way("whole"));

/** `takes`: whether the engine takes a key now; `marked`: what the card has named already, by its drops. */
export function playsOf(view: HandView, takes: (key: ActionKey) => boolean, marked: readonly string[] = []): Plays {
  const { card, asks } = view;
  const at = new Map<string, ActionKey>();
  const put = (drop: string, key: ActionKey): void => void (takes(key) && at.set(drop, key));
  const names = namesOf(view);
  const least = asks?.least ?? 0;
  const most = asks === null ? 0 : asks.most === "any" ? (least > 0 && names.length === 1 ? 1 : Number.POSITIVE_INFINITY) : asks.most;
  if (view.places.length > 0) return playsFull(view, takes, marked, most);
  const last = most - marked.length === 1;
  if (last) for (const d of names) if (!marked.includes(d)) put(d, playKey(card, [...marked, d]));
  for (const host of view.aboard) put(DROP.follower(host), playKey(card, [], { way: "guest", host }));
  const young = playKey(card, [], { way: "young" });
  const alone = view.young !== null && takes(young) && !takes(playKey(card)) ? young : null;
  if (view.young !== null && alone === null && takes(young)) {
    put(DROP.way("whole"), playKey(card));
    put(DROP.way("young"), young);
    // An empty place may mean either: let go there it is up, and the two are asked for at that place (ways.tsx `waysAt`). Played,
    // 2026-12-24: it sprang back from the place it was put on, and only two bubbles far to the right took it.
    if (at.size === 2) return { at, any: { of: HOLLOWS, most: 1, go: () => null } };
    // Whole it would name somebody, and can be paid for: the water means neither, and it waits there till one is pressed (naming.tsx).
  } else if (alone !== null && names.some((d) => at.has(d))) put(DROP.way("young"), alone);
  else if (alone !== null || names.length === 0) put(DROP.stage, alone ?? playKey(card));
  else if (most > 1 || least === 0) {
    const go = (named: readonly string[]): ActionKey | null => (takes(playKey(card, named)) ? playKey(card, named) : null);
    // As many of her places as can close, and no more: the last stays open.
    const of = last ? marked : asks?.of !== "place" ? names : names.filter((d) => marked.includes(d) || go([...marked, d]) !== null);
    putDone(at, go(marked));
    return { at, any: { of, most, go } };
  }
  if (view.kind === "source") put(DROP.pool, playKey(card));
  if (view.hushes === "stops") put(DROP.rule, playKey(card));
  return { at };
}

/** One that takes several things goes with what it has named where the water says so, as on the open water itself (done.tsx). */
const putDone = (at: Map<string, ActionKey>, key: ActionKey | null): void => void (key !== null && at.set(DROP.done, key));

/**
 * The same on a full floor, for a follower that must take the place of one of hers. The water takes it nowhere: let go there
 * it stays up, and the six places answer (board/skin-places.ts).
 */
function playsFull(view: HandView, takes: (key: ActionKey) => boolean, marked: readonly string[], most: number): Plays {
  const { card } = view;
  const at = new Map<string, ActionKey>();
  for (const host of view.aboard) {
    const key = playKey(card, [], { way: "guest", host });
    if (takes(key)) at.set(DROP.follower(host), key);
  }
  const hers = takesPlace(view).map(DROP.follower);
  const [small, whole] = [DROP.way("young"), DROP.way("whole")];
  // In the place of any of hers: the rules offer one of two that are alike, and that may not be the first.
  const could = (way: "young" | "whole", named: readonly string[]): boolean => hers.some((d) => takes(playKey(card, named, { way }, thingAt(d).id)));
  // One that names somebody comes unnamed only where there is nobody it could name.
  const grown = could("whole", []) || namesOf(view).some((d) => could("whole", [d]));
  const young = view.young !== null && could("young", []);
  const key = (named: readonly string[], place: string): ActionKey | null => {
    const isSmall = named.includes(small) || !grown;
    const k = playKey(card, isSmall ? [] : named.filter((d) => d !== whole), { way: isSmall ? "young" : "whole" }, thingAt(place).id);
    return takes(k) ? k : null;
  };
  const names = grown ? namesOf(view) : [];
  const tells = [...names, ...(grown && young ? [whole, small] : [])];
  // Where it may name one of hers too, the first of them is who it names and the second whose place it takes.
  const both = names.some((d) => hers.includes(d));
  const split = (all: readonly string[]) => ({ place: both ? undefined : all.find((d) => hers.includes(d)), told: both ? all : all.filter((d) => !hers.includes(d)) });
  const { place, told } = split(marked);
  const put = (drop: string, k: ActionKey | null): void => void (k !== null && !at.has(drop) && at.set(drop, k));
  const gives = (drop: string): void => (put(drop, key(told, drop)), put(DROP.seat(thingAt(drop).id), key(told, drop)));
  // Nobody to name, or somebody named: the next of hers is whose place it takes. Unasked it comes whole.
  if (names.length === 0 || told.length > 0) for (const d of hers) if (!told.includes(d)) gives(d);
  if (tells.length === 0) return { at };
  // Of one thing to tell and a place, one is marked and the other plays it; of any number the marks add up, with one place among them.
  const one = names.length === 0 || most === 1;
  if (one && place !== undefined) for (const d of tells) put(d, key([d], place));
  const of = [...tells, ...(names.length === 0 || both ? [] : one || marked.length === 0 ? hers : place === undefined ? [] : [place])];
  const go = (all: readonly string[]): ActionKey | null => {
    const now = split(all);
    return now.place === undefined ? null : key(now.told, now.place);
  };
  putDone(at, go(marked));
  return { at, any: { of, ...(one ? { most: 1 } : {}), go } };
}

/** Those of hers whose place it takes, let go on them: a guest goes aboard who has room for it. */
export const takesPlace = (view: Pick<HandView, "places" | "aboard">): readonly number[] => view.places.filter((id) => !view.aboard.includes(id));

/**
 * The same with her empty places, by their drops: a follower that the open water takes joins there. `waits`: of one that has
 * still to be told more, those it can be let go on to wait till it is (naming.tsx). None on a full floor, where it is one of
 * hers whose place it takes; and one that may come whole or young has them already.
 */
export function withSeats(plays: Plays, view: Pick<HandView, "kind" | "places">, open: readonly string[]): { readonly plays: Plays; readonly waits: readonly string[] } {
  if (view.kind !== "follower" || view.places.length > 0 || eitherWay(plays)) return { plays, waits: [] };
  const key = plays.at.get(DROP.stage);
  if (key === undefined) return { plays, waits: plays.at.size > 0 || plays.any !== undefined ? open : [] };
  return { plays: { ...plays, at: new Map([...plays.at, ...open.map((d) => [d, key] as const)]) }, waits: [] };
}

/**
 * The same with the strikes the follower may guard as it joins: let go on one, it joins and guards there, one pull for both
 * (a player of the genre, 2026-12-27, pulled Bosun's card onto a strike and had to pull him there again).
 */
export function withStrikes(plays: Plays, refs: readonly StrikeRef[]): Plays {
  const key = plays.at.get(DROP.stage);
  return key === undefined || refs.length === 0 ? plays : { ...plays, at: new Map([...plays.at, ...refs.map((ref) => [strikeDrop(ref), key] as const)]) };
}
const strikeDrop = (ref: StrikeRef): string => DROP.place({ kind: "g", guards: ref });
/** Which of these strikes a drop is, or null for any other. */
export const strikeAt = (drop: string | null | undefined, refs: readonly StrikeRef[]): StrikeRef | null => refs.find((ref) => strikeDrop(ref) === drop) ?? null;

/** The empty place of her floor a drop is, from 0, or null for any other. */
export const seatAt = (drop: string | null | undefined): number | null => (drop != null && HOLLOWS.includes(drop) ? HOLLOWS.indexOf(drop) : null);

/** Whether a card has a place under this drop now: played there, or marked there. */
export const offers = ({ at, any }: Plays, drop: string): boolean => at.has(drop) || any?.of.includes(drop) === true;

/** The bubbles a card that may come young is shown in: both, or the one she can pay for. */
export const waysOf = (plays: Plays, view: Pick<HandView, "young">): readonly ("whole" | "young")[] =>
  view.young === null ? [] : offers(plays, DROP.way("whole")) ? ["whole", "young"] : offers(plays, DROP.way("young")) ? ["young"] : [...plays.at.values()].some((key) => />young\b/.test(key)) ? ["young"] : ["whole"];

/**
 * The play to show while the card is held: what it would do where it is, or, picked up or over open water, what it would do
 * as it stands. Null where it makes none, and where she has still to say what it is for.
 */
export function keyNow(plays: Plays, now: Pick<HandNow, "by" | "over" | "marked">): ActionKey | null {
  const { over, marked } = now;
  if (over === null ? now.by === "up" : over === DROP.stage) return plays.at.get(DROP.stage) ?? plays.any?.go(marked) ?? null;
  if (over === null) return null;
  // Over a thing it has marked, the play as it stands: a press there only takes the mark back, and the mouse rests there after it marked.
  return plays.at.get(over) ?? (plays.any?.of.includes(over) === true ? plays.any.go(marked.includes(over) ? marked : [...marked, over]) : null);
}

/** The places pressed in turn, with the card up, to make the play `key`: its own place, else each thing it names and then the water. */
export function placesTo(view: HandView, takes: (key: ActionKey) => boolean, key: string): readonly string[] {
  const at = [...playsOf(view, takes).at].find(([, k]) => k === key);
  if (at !== undefined) return [at[0]];
  const place = /[>;]in=f(\d+)/.exec(key)?.[1];
  if (place !== undefined && /[>;]young/.test(key)) return [DROP.way("young"), DROP.follower(Number(place))];
  const named = namesOf(view).map((d) => [d, key.search(new RegExp(`[:>.;]${d.replace("card:", "c")}(?![0-9])`))] as const).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([d]) => d);
  if (place !== undefined) return [...named, DROP.follower(Number(place))];
  return named.length === view.asks?.most ? named : [...named, DROP.stage];
}

// ---- the ink ------------------------------------------------------------------------------------------------------------------

export const inkKey = (cards: readonly InkCard[], places: readonly number[] = []): ActionKey => `mech:${FALL}:${actText({ act: "ink", cards, places })}` as ActionKey;

/** The arms Maren holds out for more cards now; none once she has inked, or where the hand has too few to give and none that fills them all. */
export function armsOut(fall: Pick<FallView, "ink" | "hand">, given: number): number {
  return fall.ink.done || (fall.hand.length < fall.ink.takes && !fall.hand.some((h) => h.fills > 0)) ? 0 : Math.max(0, fall.ink.takes - given);
}

/**
 * The cards in her arms once this one is given; the last she needs makes the ink (`inkOf`). A card of no colour is given the
 * one it is let go on, or none yet. One that counts as every card still missing stands in every arm that is empty.
 */
export function giveInk(fall: Pick<FallView, "ink">, view: HandView, arms: readonly InkCard[], colour: Colour | null): readonly InkCard[] {
  const one: InkCard = view.clouds.length > 0 || colour === null ? { card: view.card } : { card: view.card, colour };
  return [...arms, ...Array<InkCard>(view.fills > 0 ? Math.max(1, fall.ink.takes - arms.length) : 1).fill(one)];
}

/** The same arms, with a colour picked for the card in arm `i`: for that arm alone where each of its card's has its own, or for all that card stands in. */
export function colourInk(fall: Pick<FallView, "hand">, arms: readonly InkCard[], i: number, colour: Colour): readonly InkCard[] {
  const { card } = arms[i]!;
  const each = fall.hand.find((h) => h.card === card)?.fills === 2;
  return arms.map((c, j) => (j === i || (!each && c.card === card) ? { ...c, colour } : c));
}

/** Whether a card in her arms has a colour still to be picked: it has none of its own, and she has not said which. */
export const isOpen = (fall: Pick<FallView, "hand">, c: InkCard): boolean => c.colour === undefined && fall.hand.find((h) => h.card === c.card)?.clouds.length === 0;

/** What her arms hold is seen in: her hand, the ink as it stands, and her floor. */
type Inking = Pick<FallView, "ink" | "hand" | "followers" | "floor">;

/** Whether a card in her arms brings a ghost: as what it is, or as what she picked for it. */
const brings = (fall: Pick<FallView, "hand">, c: InkCard): boolean => (c.colour === undefined ? fall.hand.find((h) => h.card === c.card)?.clouds.includes("drift") === true : c.colour === "drift");

/** The card in her arms that goes back to the hand where a ghost is to stay away: the last given of those that bring one. */
export const ghostCard = (fall: Pick<FallView, "hand">, arms: readonly InkCard[]): number | null => arms.findLast((c) => brings(fall, c))?.card ?? null;

/** Whose places the ghosts of this ink take, as far as she has said, and how many she has still to say: none while it wants a card or a colour. */
export function placesAsked(fall: Inking, arms: readonly InkCard[]): { readonly given: readonly number[]; readonly more: number } {
  if (arms.length === 0 || arms.length < fall.ink.takes || arms.some((c) => isOpen(fall, c))) return { given: [], more: 0 };
  const drifts = arms.filter((c) => brings(fall, c)).length;
  const want = lacking(drifts * fall.ink.times, fall.floor, fall.followers.length);
  const given = (arms.at(-1)!.places ?? []).slice(0, want);
  return { given, more: want - given.length };
}

/** The same arms, with one more place given to a ghost, or with one that was given taken back. */
export const givePlace = (arms: readonly InkCard[], id: number): readonly InkCard[] => arms.map((c, i) => (i === arms.length - 1 ? { ...c, places: c.places?.includes(id) === true ? c.places.filter((x) => x !== id) : [...(c.places ?? []), id] } : c));

/** The ink the cards in her arms make; null while they want one more, a colour, or a place for a ghost. The game picks neither (a stranger's run, 2026-12-23: "The game chose for me without a word. Misread for a whole fight."). */
export function inkOf(fall: Inking, arms: readonly InkCard[]): ActionKey | null {
  if (arms.length < fall.ink.takes || arms.some((c) => isOpen(fall, c))) return null;
  const { given, more } = placesAsked(fall, arms);
  return more > 0 ? null : inkKey(arms, given);
}

/**
 * What the ink in her arms has been told so far, to be shown before it is made: every arm that knows what it does, and the
 * ghosts that have a place, one that lacks it left out. Null where no arm knows. The other arms stay unsaid and are not
 * filled with the colour pointed at: one Heat may do all there is to do, and then it is to be seen that two arms are free.
 */
export function inkSoFar(fall: Inking, arms: readonly InkCard[]): ActionKey | null {
  const told = arms.filter((c) => !isOpen(fall, c));
  if (told.length === 0) return null;
  const { given } = placesAsked(fall, arms);
  // Every arm is written out: `actText` says one colour once, which is a card that fills them all.
  const cards = [...new Set(told.map((c) => c.card))].map((card) => `c${card}${told.flatMap((c) => (c.card === card && c.colour !== undefined ? [c.colour[0]] : [])).join("")}`);
  return `mech:${FALL}:ink:${cards.join(".")}${given.length === 0 ? "" : `;in=${given.map((id) => `f${id}`).join(".")}`}` as ActionKey;
}

/** The colour a place of Maren's gives a card: one held up for a card of no colour, or null for her own place. Undefined off her. */
export const colourAt = (drop: string | null): Colour | null | undefined => (drop === DROP.maren ? null : COLOURS.find((c) => DROP.pearl(c) === drop));
