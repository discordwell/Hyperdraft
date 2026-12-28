// The one rule for playing a card of the hand, for every game: what a press, a drop and Enter do. A game says which
// cards it holds, the ways each can be played (its legal action's key and the place it is played at) and where those
// places stand; everything here is pure, and Hand.tsx draws it.
//
// A press on a card never spends it: it picks the card up and shows its places, and a second press puts it back. A card
// is played by a press on one of its places, or by letting it go there. Let go over the open table it is played where it
// can only go one way (one foe standing takes an attack let go anywhere); with several places it stays up, its places
// shown, for a press. Let go over the hand, or over nothing, it goes back. One a click of the mouse took up goes with the mouse
// and is over a place as a dragged one is; the next click lets it go there, or lays it down again (`clickHeld`).
//
// While a question is asked of the hand ("discard one"), a press on a card answers it, and so does letting it go over the
// open table.
//
// A card that can't be played may still have somewhere to go (`why` beside its ways: a card too dear for her that Maren
// takes as ink). It is shaded, it lifts, and it goes to those places alone: let go over the open table it goes back and
// says why (ask pelagic2, 2026-12-22).

import type { ReactNode } from "react";
import type { ActionKey, CardFace, Rect } from "../../game.ts";
import type { Says } from "../../page.ts";
import type { TipWords } from "../Tip.tsx";

/** The open table's name as a place (page.ts `data-drop`): where a card with no target is played. */
export const TABLE = "stage";

/** The name a card of the hand has as a place another card is played at. */
export const cardPlace = (uid: number): string => `card:${uid}`;

/** One way to play a card: the legal action's key, and the place it is played at (`TABLE`, or a `Place`'s name). */
export type Way = {
  readonly key: ActionKey;
  readonly at: string;
  /** What this way is, where one place takes the card in two ways ("for 2 energy"): said on its own part of the place. */
  readonly says?: string;
  /** What its control claims a press there does (page.ts `Says`). */
  readonly claims?: Says;
};

/** A place a card may be played at: a foe, the hero, a creature of hers, a laid card, a pile. */
export type Place = {
  /** The game's name for it (page.ts `data-drop`). */
  readonly name: string;
  /** Where it stands, in the page's design px. */
  readonly rect: Rect;
  /** Its words, as they follow "on": "Gull", "the coal car". */
  readonly says: string;
  /** What a press there does with the card held, in a sentence, where the game says it better than "Press to play it on …". */
  readonly line?: string;
  /**
   * Taken only by a card let go right on it or pressed onto it, never for one let go on the open table: a way to play a
   * card that is not the plain one (a card laid on a car instead of played).
   */
  readonly exact?: boolean;
  /**
   * How far past its edge, in design px, it still takes a card, its own word on it: a slip off it is no play elsewhere, and the
   * ground a game keeps free beside it stays free. Absent: a near miss, half the card (drag.ts `reachOf`), where the open table is no place for the card.
   */
  readonly near?: number;
  /** The same past its lower edge, where that is another: what lies under it is the open table, which a card goes over on its way there. */
  readonly under?: number;
  /** Where what the play does there is said, while an aimed card is up and the place chosen with no drag (`HandCard.aims`): its arrow's point stands under it. Absent: in the middle of the place. */
  readonly told?: Rect;
  /** Its word while it takes no card ("FULL"): said while a card it can't take is held over it, and let go there the card goes back. */
  readonly shut?: string;
  /**
   * It is shut to the pointer alone: a card that hangs over the finger with its middle here, and the finger beside it, is over
   * the open table as if this were not there, for a row of full places the card has to pass in front of.
   */
  readonly shutUnder?: "pointer";
};

/**
 * A card that takes any number of things. A press or a drop on one marks it and the card stays up; a press on the open
 * table lets the card go with what is marked, none included.
 */
export type AnyNumber = {
  /** The places it can mark. */
  readonly of: readonly string[];
  /** The most it takes; absent, all of them. */
  readonly most?: number;
  /** The legal action's key with these marked; null where the card cannot be let go so. */
  readonly go: (marked: readonly string[]) => ActionKey | null;
};

/** A card of the hand, as the game gives it. */
export type HandCard = {
  readonly uid: number;
  readonly face: CardFace;
  /** Every way it can be played now; none for a card that can go nowhere. */
  readonly ways: readonly Way[];
  readonly any?: AnyNumber;
  /**
   * It needs a foe, and is aimed (owner, 2026-12-24): held, it stays in the hand, raised, where it was taken up, and one
   * drawn arrow goes from it to the pointer (ui/AimLayer.tsx), over every place it can go to alike. It goes to a place it is
   * let go on, and let go anywhere else, the open table too, it lies as before. Absent: it goes with the pointer.
   */
  readonly aims?: boolean;
  /** Places the game holds it at itself, no action sent yet: the first of two cards an ink takes (`HandProps.onGive`). */
  readonly gives?: readonly string[];
  /** The place beside the row that takes it, where the hand has one (side.ts): the hand says so itself. */
  readonly side?: string;
  /** While a question is asked of the hand ("discard one"): the key that answers with this card, null for one it cannot take. */
  readonly answer?: ActionKey | null;
  /** Where the question takes several cards, or a button beside the hand sends the answer: whether this one is among the picked. */
  readonly picked?: boolean;
  /** The page keeps itself that this one is picked: a press on it says so to the page and sends nothing. `answer` is then what the page's own button sends. */
  readonly picks?: () => void;
  /** The card's rule, for its tooltip where it says more than the face does; absent, the face's text. */
  readonly rule?: string;
  /**
   * Why it can't be played now ("It costs 1 energy, and you have none left."): the game knows what it lacks. Its ways, where
   * it has some, are then what else can be done with it, each at its own place and never on the open table.
   */
  readonly why?: string | undefined;
  /**
   * The page still draws a turn the game's legal actions are no longer for (a pass that wins the fight, the newest turn's
   * cards dealt into it): the card can go nowhere yet, and nothing says it can't be paid for, so it is not struck out.
   */
  readonly waits?: boolean | undefined;
  /** The game's own words for the card's tooltip, in the place of the hand's: how it is played, or why it can't be. */
  readonly tip?: TipWords;
  /** What to do next once it is up, in the game's words, where "Click where it goes." does not say what the press comes to (a player, 2026-12-27: which of hers makes room, and how). */
  readonly next?: string;
  /** What its cost mark claims playing it takes (page.ts `Says`). */
  readonly says?: Says | null;
  /** The game's own mark over the card (a lock on it), told how much of the card's width is in sight beside its neighbour. It says why the card can't be played, so its cost keeps no slash. */
  readonly over?: (inSight: number) => ReactNode;
};

type Playable = Pick<HandCard, "ways" | "any" | "gives" | "why" | "answer" | "side">;

/** Every way a card can go now: while a question is asked of the hand it goes one way, let go on the open table, and that answers. */
const waysOf = (card: Playable): readonly Way[] => (card.answer === undefined ? card.ways : card.answer === null ? [] : [{ key: card.answer, at: TABLE }]);

/** What a place does to the card held: plays it, takes a mark, lets a card of any number go, or sends it back. */
type Does = { readonly t: "play"; readonly key: ActionKey; readonly claims?: Says } | { readonly t: "mark"; readonly marked: boolean } | { readonly t: "go"; readonly key: ActionKey | null } | { readonly t: "give" } | { readonly t: "shut"; readonly word: string };

/** A place of one held card, or a part of a place that takes it in two ways. */
export type Spot = Required<Pick<Place, "name" | "rect" | "says" | "exact">> & Pick<Place, "line" | "near" | "under" | "told" | "shutUnder"> & { readonly id: string; readonly does: Does };

/** What a press or a drop comes to: the card is played, is held by the game at a place, is up with what it has marked, or is back in the hand, with why where it was refused. */
export type Then = { readonly t: "play"; readonly key: ActionKey } | { readonly t: "give"; readonly at: string } | { readonly t: "up"; readonly marked: readonly string[] } | { readonly t: "back"; readonly why?: string };

const BACK: Then = { t: "back" };
const up = (marked: readonly string[] = []): Then => ({ t: "up", marked });

/** Whether a card can go somewhere on the table. */
export const hasPlace = (card: Playable): boolean => waysOf(card).length > 0 || (card.answer === undefined && (card.any !== undefined || (card.gives ?? []).length > 0));

/** Whether a card can be picked up at all: it can go somewhere, if only to the place beside the row. */
export const lifts = (card: Playable): boolean => hasPlace(card) || (card.answer === undefined && card.side !== undefined);

/** Whether it can be played: a card with a `why` may have somewhere to go and still not be played. */
export const plays = (card: Playable): boolean => hasPlace(card) && card.why === undefined;

/** The one key a card at rest can be played by, which Enter sends; null for a card with a choice still to make, or one that can go somewhere and not be played. */
export const oneKey = (card: Playable): ActionKey | null => (plays(card) && card.any === undefined && card.ways.length === 1 && (card.gives ?? []).length === 0 ? card.ways[0]!.key : null);

/** Between the parts of a place that takes a card in two ways. */
const PART_GAP = 12;

/** The `i`th of `n` parts of a place, side by side. */
function part(r: Rect, i: number, n: number): Rect {
  const w = (r.w - PART_GAP * (n - 1)) / n;
  return { x: r.x + i * (w + PART_GAP), y: r.y, w, h: r.h };
}

/** Where a held card can go now, in the order the places are given: the open table first, so every other place lies over it. */
export function spotsOf(card: Playable, places: readonly Place[], marked: readonly string[] = []): readonly Spot[] {
  return places.flatMap((p): readonly Spot[] => {
    const base = { ...p, exact: p.exact === true };
    const ways = waysOf(card).filter((w) => w.at === p.name);
    if (ways.length > 0) return ways.map((w, i) => ({ ...base, id: ways.length === 1 ? p.name : `${p.name}#${i}`, rect: part(p.rect, i, ways.length), says: w.says ?? p.says, does: { t: "play", key: w.key, ...(w.claims === undefined ? {} : { claims: w.claims }) } }));
    if (card.answer !== undefined) return [];
    if (card.gives?.includes(p.name) === true || card.side === p.name) return [{ ...base, id: p.name, does: { t: "give" } }];
    if (card.any?.of.includes(p.name) === true) return [{ ...base, id: p.name, does: { t: "mark", marked: marked.includes(p.name) } }];
    if (card.any !== undefined && p.name === TABLE) return [{ ...base, id: p.name, does: { t: "go", key: card.any.go(marked) } }];
    return p.shut === undefined ? [] : [{ ...base, id: p.name, does: { t: "shut", word: p.shut } }];
  });
}

/** What a press on a card of the hand does: picks it up, or puts it back; null for a card that can go nowhere. */
export const pressCard = (card: Playable, isUp: boolean): Then | null => (isUp ? BACK : lifts(card) ? up() : null);

/** The card of any number that has places marked, and those places. */
export type Marks = { readonly uid: number | null; readonly marked: readonly string[] };
export const NO_MARKS: Marks = { uid: null, marked: [] };

/**
 * The marks that still stand once the card that is up went from `was` to `up`. A card has its marks from when it comes up
 * until it is put down or leaves the hand, whichever press, drop, key or UNDO did it. A play that was refused leaves the
 * card up, and its marks with it.
 */
export const standing = (marks: Marks, was: number | null, up: number | null, inHand: boolean): Marks =>
  marks.uid !== null && (!inHand || (was === marks.uid && up !== marks.uid)) ? NO_MARKS : marks;

function marking(any: AnyNumber, marked: readonly string[], name: string): Then {
  if (marked.includes(name)) return up(marked.filter((m) => m !== name));
  const room = (any.most ?? Number.POSITIVE_INFINITY) - 1;
  return up([...(marked.length > room ? marked.slice(marked.length - room) : marked), name]);
}

/** What a press on one of the places of the card held does. */
export function pressSpot(card: Playable, spot: Spot, marked: readonly string[]): Then {
  if (spot.does.t === "mark") return card.any === undefined ? up(marked) : marking(card.any, marked, spot.name);
  if (spot.does.t === "give") return { t: "give", at: spot.name };
  return spot.does.t === "shut" || spot.does.key === null ? up(marked) : { t: "play", key: spot.does.key };
}

/** The words for the one place a card goes to: its only one that is not `exact`, or its only one of all; null where it has several. */
export function onlySaid(spots: readonly Spot[]): string | null {
  const to = spots.filter((s) => s.does.t === "play" || s.does.t === "give");
  if (to.length !== spots.filter((s) => s.does.t !== "shut").length) return null;
  const plain = to.filter((s) => !s.exact);
  const one = plain.length > 0 ? plain : to;
  return one.length === 1 ? one[0]!.says : null;
}

/** The place a card let go on the open table goes to: its only one that is not `exact`; none for a card that can't be played. */
function onlyPlace(card: Playable, spots: readonly Spot[]): Spot | null {
  const plain = spots.filter((s) => plays(card) && !s.exact && (s.does.t === "play" || s.does.t === "give"));
  return plain.length === 1 ? plain[0]! : null;
}

/**
 * What letting a dragged card go does. `over` is where (`spotUnder`): a spot's id, `TABLE` for the open table where the
 * card has no place of its own, or null for the hand and for nothing. `held` is what it was before the drag.
 */
export function dropCard(card: Playable, spots: readonly Spot[], over: string | null, held: { readonly up: boolean; readonly marked: readonly string[] }): Then {
  if (over === null) return BACK;
  const spot = spots.find((s) => s.id === over) ?? onlyPlace(card, spots);
  if (spot === null && card.why !== undefined) return { t: "back", why: card.why };
  if (spot === null) return spots.every((s) => s.name === card.side) ? BACK : up(held.marked);
  if (spot.does.t === "shut") return { t: "back", why: spot.does.word };
  // A card that may be let go with nothing marked is not spent by its first drop: it stays up and shows what it can take.
  if (spot.does.t === "go" && !held.up && held.marked.length === 0) return up();
  return pressSpot(card, spot, held.marked);
}

/** Whether a card let go on the open table has to be told where: it stays up, for it has several places and none of them is there. */
export const asksWhich = (spots: readonly Spot[], over: string | null, then: Then): boolean => then.t === "up" && over !== null && spots.length > 1 && !spots.some((s) => s.id === over);

/**
 * What a click does with a card that goes with the mouse (drag.ts `carry`), over what a dragged one would be: what letting it go
 * there does, but that it lies down again where nothing takes it, with several places too. It is up already, and stays so only
 * for what it marks.
 */
export function clickHeld(card: Playable, spots: readonly Spot[], over: string | null, marked: readonly string[]): Then {
  const then = dropCard(card, spots, over, { up: true, marked });
  return then.t === "up" && !spots.some((s) => s.id === over) ? BACK : then;
}

/** What Enter does with the card up: plays it where it has one place or something marked; else null, and its places are next. */
export function enterCard(card: Playable, spots: readonly Spot[], marked: readonly string[]): Then | null {
  if (card.any !== undefined) {
    const key = marked.length > 0 ? card.any.go(marked) : null;
    return key === null ? null : { t: "play", key };
  }
  const open = spots.filter((s) => s.does.t !== "shut");
  return open.length === 1 ? pressSpot(card, open[0]!, marked) : null;
}

const holds = (r: Rect, x: number, y: number, by = 0, under = by): boolean => x >= r.x - by && x <= r.x + r.w + by && y >= r.y - by && y <= r.y + r.h + under;

/** How far a point is past a box's edge. */
const past = (r: Rect, x: number, y: number): number => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));

/** How far past a place's edge a card still lands on it: the line between two places is no place of its own. */
const SEAM = 4;

/** The place at a point, the last given first; one that a point is on before one it is just past. */
const placeAt = (places: readonly Spot[], x: number, y: number): Spot | undefined => places.findLast((s) => holds(s.rect, x, y)) ?? places.findLast((s) => holds(s.rect, x, y, SEAM, Math.min(SEAM, s.under ?? SEAM)));

/**
 * Where a dragged card is, by the point of the page its middle is at (drag.ts `DragState`; an arrow's, by its own point): over
 * one of its places, the last given first; else over the one at the height of the finger it hangs clear of (`low`); over the
 * hand (null); with its middle on none, or on one that is shut, over the one that takes it under the `pointer` itself or just
 * past it, for the open table is everywhere else and never wins over a place (the owner's rule and its one line more,
 * 2026-12-24, drag.ts); just past a place (`reach`), the nearest, and one that is shut last of two as near; over the shut one
 * the pointer is on, which sends it home; over the open table (`TABLE`); or over nothing (null). A place that says itself how
 * far it reaches past its edge (`Place.near`) keeps to that; of the others only one that takes the card does, and only where
 * the open table is none for it itself. One that is shut to the pointer alone (`Place.shutUnder`) is nothing to its middle.
 */
export function spotUnder(spots: readonly Spot[], hand: Rect, table: Rect, x: number, y: number, low: number | null = null, reach = SEAM, pointer: { readonly x: number; readonly y: number } | null = null): string | null {
  const own = spots.filter((s) => s.name !== TABLE);
  const hung = own.filter((s) => s.shutUnder === undefined);
  const under = placeAt(hung, x, y) ?? (low === null ? undefined : placeAt(hung, x, low));
  const shut = (s: Spot): boolean => s.does.t === "shut";
  if (under !== undefined && !shut(under)) return under.id;
  if (under === undefined && holds(hand, x, y)) return null;
  const further = (s: Spot): number => s.near ?? (own.length < spots.length || shut(s) ? 0 : reach);
  const close = (x: number, y: number, of = own): Spot | undefined => of.filter((s) => holds(s.rect, x, y, further(s), s.under)).sort((a, b) => past(a.rect, x, y) - past(b.rect, x, y) || Number(shut(a)) - Number(shut(b)))[0];
  const pointed = pointer === null || holds(hand, pointer.x, pointer.y) ? undefined : (placeAt(own.filter((s) => !shut(s)), pointer.x, pointer.y) ?? placeAt(own, pointer.x, pointer.y) ?? close(pointer.x, pointer.y));
  if (pointed !== undefined && !shut(pointed)) return pointed.id;
  // With its middle or the pointer on a full one the card is not spent on the ground beside it: it goes home, and that one says why.
  const by = under ?? close(x, y, hung) ?? pointed;
  if (by !== undefined) return by.id;
  const open = spots.find((s) => s.name === TABLE && holds(s.rect, x, y, PART_GAP));
  return open !== undefined ? open.id : holds(table, x, y) ? TABLE : null;
}

/** Where a card that is aimed is (`HandCard.aims`), of what it is over (`spotUnder`): on a place of its own, or nowhere, and that the open table is too. */
export const aimedOver = (spots: readonly Spot[], over: string | null): string | null => (spots.some((s) => s.id === over) ? over : null);

/** The spot a held card would go to from `over`: the one under it, or, dragged over the open table, its only one. */
export const aimedSpot = (card: Playable, spots: readonly Spot[], over: string | null, dragged: boolean): Spot | null => (over === null ? null : (spots.find((s) => s.id === over) ?? (dragged ? onlyPlace(card, spots) : null)));

/** The place a held card's next move is at, and the action it would send: what the game draws a card's outcome from. */
export function outcome(card: Playable, spots: readonly Spot[], over: string | null, held: { readonly up: boolean; readonly marked: readonly string[] }, dragged: boolean): { readonly over: string | null; readonly key: ActionKey | null } {
  const spot = aimedSpot(card, spots, over, dragged);
  if (spot === null) return { over: null, key: null };
  const then = dragged ? dropCard(card, spots, over, held) : pressSpot(card, spot, held.marked);
  return { over: spot.name, key: then.t === "play" ? then.key : null };
}

/** The way an arrow key points, on the page: its steps along and down. */
export const ARROWS: Readonly<Record<string, readonly [dx: number, dy: number]>> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };

/**
 * The place an arrow goes to from the one at `from`: the nearest that way, one off to its side counting for further. Along,
 * it keeps to places more beside than over or under it, and past the last goes round to the other end; up or down it stops
 * there (null). Regression (a player's look, 2026-12-22): the places were gone through in the order they were made, so Down
 * from the last foe went up to the first carriage. Pure.
 */
export function placeThatWay(places: readonly Rect[], from: number, [dx, dy]: readonly [dx: number, dy: number]): number | null {
  const mid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const at = mid(places[from]!);
  const others = places.flatMap((r, i) => {
    const [x, y] = [mid(r).x - at.x, mid(r).y - at.y];
    const [on, off] = [x * dx + y * dy, Math.abs(x * dy) + Math.abs(y * dx)];
    return i === from || Math.abs(on) < 1 || (dx !== 0 && off > Math.abs(on)) ? [] : [{ i, on, cost: on + 2 * off }];
  });
  const least = (of: typeof others): number | null => (of.length === 0 ? null : of.reduce((a, b) => (b.cost < a.cost ? b : a)).i);
  const ahead = others.filter((o) => o.on > 0);
  return ahead.length > 0 || dx === 0 ? least(ahead) : least(others);
}
