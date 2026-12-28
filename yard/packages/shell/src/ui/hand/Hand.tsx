// The hand of cards, for every game: the row, the look at one card, its places, the drag, the number keys and the
// questions a hand answers. The game says which cards it holds and where they can go (plays.ts), keeps which card is up in
// its own state (its slice drops it on Escape and on a turn's end), and draws the table; everything else is here.
//
// It is drawn once over the whole page, after the table: its box is the page's, so every rectangle it is given is the
// page's own, and it takes no pointer but on its cards and the places of the card that is up.
//
// Its manners are the owner's, 2026-12-23, for every game: a raised card comes up whole above the row, larger, and its
// neighbours go aside for it (raise.ts); what answers the pointer is a card's place in the row and not the raised card, so
// one goes along the hand card by card; and while cards are drawn and played, the card under the pointer stays there
// (use-row.ts). On a phone, and in a row that scrolls, the raised card is shown over the row and nobody goes aside.
//
// The hand lies in the player's own order (the owner, 2026-12-25, for every game; order.ts): a card dragged along the row goes
// where it is let go, and the others make room for it on the way. Over the row it is laid, out of it by its middle it is played
// or aimed. So a card that can't be played is lifted too; out of the row it says why, and let go there it goes home.
//
// A game may have a place beside the row for the one card that stays as the turn ends (`side`, side.ts).

import type { CSSProperties, KeyboardEvent as KeyPress, PointerEvent as Press, MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";
import type { CardFace, Point, Rect } from "../../game.ts";
import { saysAttrs } from "../../page.ts";
import { PAN_X } from "../../theme/touch.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { inputKind, useInputKind } from "../../app/input.ts";
import type { AimInks } from "../AimLayer.tsx";
import { AimLayer, BESIDE } from "../AimLayer.tsx";
import { ActionButton, UiButton } from "../Button.tsx";
import { Card, useFlying } from "../card/Card.tsx";
import { titleOf } from "../card/name.ts";
import { clickFor, lastPress, swallowAgain } from "../click.ts";
import { DragLayer } from "../DragLayer.tsx";
import type { Carried, DragState, HeldSize } from "../drag.ts";
import { BACK_MS, CLICK, SEAM, cancelDrags, carry, designPoint, designRect, drags, pressFor, reachOf as nearMiss, startDrag } from "../drag.ts";
import { whereItGoes } from "./words.ts";
import { at } from "../place.ts";
import { OVER_FINGER, refusals } from "../refused.ts";
import type { TipProps, TipWords } from "../Tip.tsx";
import { TAP_WHOLE, focusQuietly, tips, useTip } from "../Tip.tsx";
import { levelOf } from "../../stage/level.ts";
import { readByFinger, rowAt } from "./finger.ts";
import type { HandSpot } from "./lay.ts";
import { RAISED, laidFor, reachOf } from "./lay.ts";
import { movesOf } from "./moves.ts";
import { NarrowFace } from "./NarrowFace.tsx";
import { controlsOnPage, holesIn, pageControl } from "./page-controls.ts";
import type { HandKey, HandNow } from "./now.ts";
import { HAND_KEYS, handNow, takeHandKeys, takeLayBack } from "./now.ts";
import type { HandCard, Marks, Place, Spot, Then } from "./plays.ts";
import { ARROWS, NO_MARKS, TABLE, aimedOver, aimedSpot, asksWhich, cardPlace, clickHeld, dropCard, enterCard, hasPlace, lifts, oneKey, onlySaid, outcome, placeThatWay, plays, pressCard, pressSpot, spotUnder, spotsOf, standing } from "./plays.ts";
import { byPlace, placeIds, spotsAt } from "./places.ts";
import { movedTo, useOwnOrder } from "./order.ts";
import type { Raised, Size } from "./raise.ts";
import { answering, raise, roofOf } from "./raise.ts";
import type { Room, Strip } from "./row.ts";
import type { Side } from "./side.ts";
import { placeOf as sidePlace, spotOf } from "./side.ts";
import { lineOf, moved, useRow } from "./use-row.ts";

/** How a card stands in its row now, for a game that draws its own. */
export type CardState = { readonly playable: boolean; readonly up: boolean; readonly picked: boolean };

export type HandProps = {
  readonly cards: readonly HandCard[];
  /** The card picked up, as the game's state holds it, and how the hand changes it. */
  readonly up: number | null;
  readonly onUp: (uid: number | null) => void;
  /** A card given to a place that holds it with no action sent yet (`HandCard.gives`): the game's own state keeps it there. */
  readonly onGive?: (uid: number, at: string) => void;
  /** Where the row stands on the page, and each card in it (`layHand`). */
  readonly row: Rect;
  readonly spots: readonly HandSpot[];
  /**
   * For a game whose cards keep their places until the turn is over (places.ts `seated`): the place among `spots` each card
   * stands in, from left to right; the number each of the spots has for the turn, from 0, by which its key goes; and the
   * how manieth laying of the hand this is. A place none of the cards has is empty: it answers nobody, and its number key
   * does nothing. Absent: the cards take the spots in order, and close up.
   */
  readonly keeps?: { readonly nth: number; readonly order: readonly number[]; readonly at: readonly number[] };
  /** The place beside the row for the card that stays as the turn ends, for a game that has one now (side.ts); the row's places are then its `lay`'s and not `spots`. Not for a hand whose cards keep their places (`keeps`). */
  readonly side?: Side | undefined;
  /** False where the game's rules read the order of the hand (the leftmost stays): it lies as they have it, and no card is moved along the row. */
  readonly ordered?: boolean;
  /** How far a card that is up stands out of its row, in px, where something of the game's is nearer over the row than the usual `LIFT`. */
  readonly lift?: number;
  /** How far over its top edge a card takes a press all the same, in px, for a low row played by finger. What the game has there keeps its presses by standing over the hand. Absent: not at all. */
  readonly reach?: number;
  /** The open table: everywhere a card let go is not let go over nothing. `says`: its words after "on". */
  readonly table: Pick<Place, "rect" | "says" | "line">;
  readonly places?: readonly Place[];
  /** What a place looks like while a card can go there, over the shell's dashed ring: one look for all, or each its own, lit or not. */
  readonly ring?: CSSProperties | ((place: string, lit: boolean) => CSSProperties);
  /** The game's own mark on a place while the held card can go there, drawn over the page in the place of the shell's ring; the place's box still takes the press. `over`: the card is over one of its places. */
  readonly mark?: (place: string, lit: boolean, over: boolean) => ReactNode;
  /** The layer the places lie on while a card can go to them, for a table with something of its own to show over them (a creature's number). Absent: over all of it. */
  readonly layer?: number;
  /**
   * How a dragged card is drawn over a place of its own, where its size in the row would hide what the play makes there: at
   * this size, about its middle, or whole over it (drag.ts `HeldSize`); null where it is not drawn at all.
   * Absent, or undefined for a place: as it is, seen through. Asked for the open table too (`TABLE`), for a card that does
   * something to whoever stands there: null leaves it as it is.
   */
  readonly heldOver?: (place: string) => HeldSize | null | undefined;
  /**
   * The arrow of a card that is aimed (`HandCard.aims`), one shape for every game (AimLayer.tsx). `ink`, `on`: its colour,
   * and the one it has over somebody the card can go to; absent, the skin's. `in`: the element of the page its line is drawn in, as large as the page, where that lies under something of the
   * game's (the plates' numbers), its head over it all the same; absent, it lies over the table and under the hand's cards.
   */
  readonly arrow?: AimInks & { readonly in?: HTMLElement | null };
  /**
   * What to do next with a card that is up stands over it, and goes aside for the table's places. Where they leave it no
   * room beside them it is said over them all the same; `true`: it is not said there, for a game that shows where the card goes.
   */
  readonly hintClear?: boolean;
  /** False where the digits are the game's own keys: they pick no card, and no card shows one. */
  readonly digits?: boolean;
  /** The question the hand is asked now ("Exhaust 2 cards"), said on the row's top edge: its cards answer it (`HandCard.answer`). */
  readonly ask?: ReactNode;
  /** What is asked where a card with several places is let go on the open table ("Which foe?"): it stays up. Absent: nothing is said there. */
  readonly which?: string;
  /** Where the question stands, where the row's top edge has something of the game's on it. */
  readonly askAt?: Pick<Rect, "x" | "y" | "w">;
  /**
   * How large a raised card is (on a phone, one that has room over the row stands there); or the page's own drawing of it, in its own place (a phone's strip). A game whose spots say
   * how large each card is raised (`HandSpot.lifted`) gets its place in the row told: the others go aside for it, and the
   * pointer is the hand's. `lies`: what is in sight of the card in the row, on the page, wherever the player has laid it.
   */
  readonly look?: Size | ((card: HandCard, state: CardState, close: () => void, place: Rect | null, lies: Rect) => ReactNode);
  /** What is left between two cards that stood side by side when one of them goes aside, in px: more than the shell's 4 where something of a card stands out of its place. */
  readonly tight?: number;
  /** How far across the row its cards may spread as they go aside or as others come, where the row holds more than them (a game's jars, past the cards' end). Absent: to the row's end. */
  readonly until?: number;
  /** A game's own face for a card in the row; absent, the shell's card, or its narrow face. */
  readonly draw?: (card: HandCard, spot: HandSpot, state: CardState) => ReactNode;
  /** The least the words on a card in the row go down to, in px. Absent: 14, which a long rule keeps at the cost of the picture. */
  readonly least?: number;
  /** Whether they keep to it whatever it costs the picture (Card.tsx `wordsFirst`). */
  readonly wordsFirst?: boolean;
  /** The colour of the slash over the cost of a card that can't be played now. */
  readonly cantInk?: string;
  /**
   * How a card stands as it is lifted, where that is not as it lies in the row: so large, over the finger (a row of names); or in
   * its box on the page, by where the press is and where the card is seen (its raised picture, where it has one). The middle of
   * that box says which place it is over (drag.ts `DragState`).
   */
  readonly ghost?: Size | ((card: HandCard, press: Point, seen: Rect) => Rect);
  /**
   * A thing in the hand that is no card to look at (a jar, a tool), as it is carried and on its way home, in a box so large; null
   * for a card, which the hand draws. Regression (a game's jar, 2026-12-24): it was carried as a card with the cost 0 and half a
   * name under it. `heldOver` says how large it is over a place.
   */
  readonly carries?: (card: HandCard, w: number, h: number) => ReactNode;
  /** The kind's word on a whole face (Card.tsx `kindWord`). */
  readonly kindWord?: (card: HandCard) => boolean;
};

/** How far from where it came down a press's click may be, in the window's px. */
const STILL = 4;
/** What of the hand answers a click itself while a card goes with the mouse: its cards and their places, the one read large, and the arrows at the row's ends. */
const OF_THE_ROW = "[data-hand-card], [data-place-of], [data-raised], [data-peek], [data-own-look], [data-row-more]";
/** How far a picked card stands out of its row (`HandProps.lift`). */
const LIFT = 12;
/** What to do next with it: as wide as it is written, or a little more. */
const hintSize = (says: string) => ({ w: Math.min(260, 24 + 8 * says.length), h: 24 }) as const;
/** The question's line: between the foot of the plates and the number keys' badges on the cards' tops. */
const ASK_H = 28;

/** How much is left of a card that goes with the mouse, over a control of the page: the next click is the control's, so it is read through the card, with its price. */
const OVER_CONTROL = 0.25;

/** How a held card is seen over a place, by what the game says of its size there (`heldOver`): not at all, whole, or through. */
const seenThrough = (size: HeldSize | null | undefined): number | boolean => (size === undefined ? true : size === null ? 0 : false);

/** How far over a card's top the foot of what is said of it stands, clear of its number key's badge. */
const KEY_UP = 16;
/** How wide the press of the arrow at the end of a row that scrolls is. */
const MORE_W = 44;
/** How far such a row goes on in each frame while a card is held at its end. */
const ROLLS = 7;
/** How far the card beside the row comes over the row's end as it is raised, in px. */
const SIDE_ROOM = 32;
/** What a row that scrolls leaves over its cards for one that stands out of it, with its ring. Regression (phone pictures of twelve cards, 2026-12-23): it was half the way such a card goes, and cut its top off. */
const SCROLL_PAD = LIFT + 6;
/** And under them, for what a face draws over its lower edge. Regression (a look at a phone, 2026-12-24): the row cut the cards' lowest line. */
const SCROLL_FOOT = 4;
const BARE: CSSProperties = { position: "absolute", top: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", letterSpacing: "normal", textAlign: "inherit", fontFamily: "var(--font-body)" };
const RING: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, boxSizing: "border-box", background: "transparent", borderWidth: 2, borderStyle: "dashed", borderColor: "var(--focus)", borderRadius: "var(--radius)" };
/** A place lit: its ring whole and its ground tinted; the open table by its ring alone, since a tint as large as the scene washes the scene out. */
const litRing = (place: string): CSSProperties => ({ borderStyle: "solid", ...(place === TABLE ? {} : { background: "color-mix(in srgb, var(--focus) 16%, transparent)" }) });

const ringAt = ({ ring, mark }: Pick<HandProps, "ring" | "mark">, place: string, lit: boolean): CSSProperties => {
  if (mark !== undefined) return { ...RING, border: "none" };
  const shone = lit ? litRing(place) : {};
  return typeof ring === "function" ? { ...RING, ...shone, ...ring(place, lit) } : { ...RING, ...ring, ...shone };
};

/** Whether a card is aimed from its place: a question asked of the hand is answered by carrying it. */
const aims = (card: HandCard | null): boolean => card?.aims === true && card.answer === undefined && lifts(card);

/** A card as it was taken up to be aimed, and the row round it: it stands so, to the pixel, until it is let go. `of`: the hand it was laid in. */
type TakenUp = { readonly uid: number; readonly of: string; readonly stand: readonly HandSpot[]; readonly raised: Raised | null };

/** What a card answers beside an empty place: as far as it is seen (`own`), and the half of a gap there would be to a neighbour. */
const within = (strip: Strip, own: Strip): Strip => {
  const from = Math.max(strip.x, own.x - NEAR_EMPTY);
  return { x: from, w: Math.max(0, Math.min(strip.x + strip.w, own.x + own.w + NEAR_EMPTY) - from) };
};
/** Half of such a gap, in px. */
const NEAR_EMPTY = 6;

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where the look stands for a card: about its middle, on the row's foot, moved along to leave the table's places in sight,
 * at most `far` px: any way for the places of a card held, a little for a card only read.
 */
export function placeLook(card: Rect, size: { readonly w: number; readonly h: number }, page: Rect, foot: number, clear: readonly Rect[], far = Number.POSITIVE_INFINITY): Rect {
  const y = Math.max(page.y + 4, foot - size.h);
  const hold = (x: number) => Math.max(page.x + 4, Math.min(page.x + page.w - size.w - 4, x));
  const middle = hold(card.x + card.w / 2 - size.w / 2);
  const box = (x: number): Rect => ({ x, y, w: size.w, h: size.h });
  const free = (x: number) => !clear.some((c) => meets(box(x), c));
  const others = clear.flatMap((c) => [hold(c.x - size.w - 6), hold(c.x + c.w + 6)]).filter((x) => free(x) && Math.abs(x - middle) <= far);
  if (free(middle) || others.length === 0) return box(middle);
  return box(others.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a)));
}

/** The room a card drawn large leaves for its note at one side of it, in px: its words and what the card becomes stand there side by side. */
const NOTE_BESIDE = 316;
/** Moved along by the least that leaves its note that much, as far as the page goes. */
export function besideNote(card: Rect, page: Rect): Rect {
  const [left, right] = [card.x - page.x, page.x + page.w - card.x - card.w], lacks = NOTE_BESIDE - Math.max(left, right);
  return lacks <= 0 ? card : { ...card, x: Math.max(page.x + 4, Math.min(page.x + page.w - card.w - 4, card.x + (left > right ? lacks : -lacks))) };
}

/** How much nearer to another place than to the one it is over a card has to be to go there, in px: held still between two it goes to neither and back. */
const STEADY = 5;
/** How far along the row the pointer goes until an aimed card goes with it, in px, so many times as far as up or down (a foe may stand far to the side), and how far back until it is aimed again. */
const ALONG = { from: 30, flat: 2.5, till: 16 } as const;

const draggedCard = (): number | null => {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.uid : null;
};
/** A card on its way home, let go where nothing took it. */
const goingHome = (): number | null => {
  const b = drags.getBack();
  return b !== null && b.from === "hand" && b.home !== null ? b.uid : null;
};
/**
 * Which of these cards are still on their way here by air (stage/fx/fx.ts). Until one has landed nobody sees it in its place,
 * and a press there is not for it: it is the card's that is seen there, or nothing's. Regression (another game's lead,
 * 2026-12-24): a press where a card was still to land picked that card up.
 */
function useInFlight(uids: readonly number[]): (uid: number) => boolean {
  const { fx } = useStore();
  const now = (): string => uids.filter((uid) => fx.flying(uid)).join();
  const flying = useSyncExternalStore(fx.subscribe, now, now).split(",");
  return (uid) => flying.includes(`${uid}`);
}
/** Whether it goes with the mouse with no button held: a click took it up (`carry`). */
const goesByItself = (): boolean => drags.get()?.carried === true;
/** Whether it is aimed now, from where it lies. */
const goesByArrow = (): boolean => drags.get()?.aims === true;
const draggedOver = (): string | null => {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.over : null;
};
/** The card of the hand whose explanation is held open, and by what. */
const explained = (finger: boolean): number | null => {
  const o = tips.get();
  if (o?.pinned !== true || (o.by === "touch") !== finger) return null;
  const card = (o.from ?? o.el).closest?.<HTMLElement>("[data-hand-card], [data-raised]")?.dataset;
  const uid = card?.["raised"] ?? card?.["handCard"];
  return uid === undefined ? null : Number(uid);
};
/** By a right click or a key: it stays raised beside its words. */
const explainedHere = (): number | null => explained(false);
/** By a finger, held on it or tapped on one that can't be played: it is read large over the row, its words beside it. */
const explainedByFinger = (): number | null => explained(true);

/** Why a card can go nowhere, in the game's words where it has any. */
const cantSay = (card: HandCard): string => card.why ?? card.tip?.line ?? (card.face.cost === null ? "It can't be played." : "It can't be played now.");

/** What a card's control says it can do, or why it can do nothing. */
function howSaid(card: HandCard, places: readonly Place[], isUp: boolean): string {
  if (card.answer !== undefined) return card.answer === null ? (card.why ?? "It can't be chosen now.") : isUp ? "Press it again to play it." : card.picked === true ? "Press it to take it back." : "Press it to choose it.";
  if (!lifts(card)) return cantSay(card);
  const only = card.any === undefined ? onlySaid(spotsOf(card, places)) : null;
  if (card.why !== undefined && !isUp) return `${card.why} ${only === null ? "Press it to see where else it can go." : `It can still go to ${only}: drag it there, or press it and then ${only}.`}`;
  if (card.any !== undefined) return `${isUp ? "Press" : "Press it, then"} any of the marked places, then the open table.`;
  if (isUp) return `Now press ${only ?? "where it goes"}, or press the card again to put it back.`;
  return only === null ? "Drag it where it goes, or press it to see where that is." : `Drag it onto ${only}, or press it and then ${only}.`;
}

/** The card's rule, where its face does not say all of it. */
const ruleOf = (card: HandCard): string | null => (card.rule !== undefined && card.rule !== card.face.text ? card.rule : null);

function tipOf(card: HandCard, how: string): TipWords {
  const rule = ruleOf(card);
  return card.tip ?? { title: titleOf(card.face), line: rule === null ? how : `${rule} ${how}` };
}

/** How long the mouse rests on a raised card before the rule its face does not say is told beside it, in ms. */
const RULE_MS = 900;
/** How far a covered card is drawn under the one that covers it, in px. The rest of it is empty, and was seen white for a moment as the cards made room for one held between them (2026-12-25). */
const UNDER = 12;
/** The narrowest a held card is drawn whole over a place that is smaller than the row's, in px: under it its words are too small to read, and it wears the narrow face (2026-12-23). */
const HELD_WHOLE = 118;
/** The size a whole card is laid out at where its place is narrower than that, and shrunk from: laid out in 68 px of a phone's row of eleven it had no room for its picture. */
const SMALL_WHOLE = { w: 150, h: 205 } as const;

/** A tooltip that opens only when it is held (a finger's hold, a right click), never by pointing or by the focus. */
const onlyHeld = (tip: TipProps): TipProps => ({ ...tip, onPointerEnter: () => undefined, onPointerMove: (e) => e.pointerType !== "mouse" && tip.onPointerMove(e), onFocus: () => undefined });

/**
 * One card's control: Enter plays a card with one way to go; a pointer's press is the row's (`Hand`), which never spends it.
 * It stands where the card answers the pointer (`box`) and not where its face is seen: the face goes aside for a raised
 * card, and what answers does not go from under the pointer with it. Its explanation stands by the raised card (`by`), and
 * leaves to the card what that says while it is drawn large (`large`).
 */
function CardControl(props: { readonly card: HandCard; readonly how: string; readonly isUp: boolean; readonly looked: boolean; readonly large: (() => HTMLElement | null) | undefined; readonly box: CSSProperties; readonly ringed: boolean; readonly by: () => HTMLElement | null; readonly children: ReactNode }) {
  const { card } = props;
  // Where the card is read large it has said its words, and a note beside it opens only for what they leave out: why it
  // can't be played; or its rule, alone and once the mouse has rested on it for a while, since the note stands over the foes.
  const [rule, said] = [ruleOf(card), props.looked && (card.answer !== undefined || plays(card))];
  const words = said && rule !== null && card.tip === undefined ? { ...tipOf(card, ""), line: rule } : tipOf(card, props.how);
  const tip: TipProps = useTip({ ...words, large: props.large }, { anchor: props.by, ...(said ? { rests: RULE_MS } : {}) });
  // A card whose game has nothing to say beside it opens nothing by being pointed at.
  const quiet = card.tip?.line === "" || (said && (card.answer !== undefined || rule === null)) ? onlyHeld(tip) : tip;
  // A card that is up says so whatever a press on it does: the one a game plays by a second press is an answer by then.
  const attrs = { "data-fan": "hand", ...(props.isUp ? { "data-selected": "true" } : {}) };
  // The card's own outline says it is up, and the raised card has the keys' ring.
  const face: CSSProperties = { ...BARE, ...props.box, ...(props.ringed ? {} : { outline: "none" }) };
  if (card.picks !== undefined && card.answer != null)
    return (
      <UiButton control="pick" label={card.face.title} selected={card.picked === true} onClick={card.picks} style={face} attrs={{ ...attrs, "aria-pressed": card.picked === true ? "true" : "false" }} tip={quiet}>
        {props.children}
      </UiButton>
    );
  if (card.answer !== undefined)
    return (
      <ActionButton actionKey={card.answer} control="answer" tip={card.tip === undefined && !props.looked ? undefined : quiet} style={face} attrs={card.picked === undefined ? attrs : { ...attrs, "aria-pressed": card.picked ? "true" : "false" }}>
        {props.children}
      </ActionButton>
    );
  const one = oneKey(card);
  if (one !== null)
    return (
      <ActionButton keyboardOnly actionKey={one} control="aim" tip={quiet} style={face} attrs={attrs}>
        {props.children}
      </ActionButton>
    );
  // A card that can go nowhere still takes the focus, so the keys can read it.
  return (
    <UiButton control="aim" label={card.face.title} selected={props.isUp} onClick={() => undefined} style={{ ...face, ...(lifts(card) ? {} : { cursor: "default" }) }} attrs={lifts(card) ? attrs : { ...attrs, "aria-disabled": "true" }} tip={quiet}>
      {props.children}
    </UiButton>
  );
}

/**
 * The signs of the page's corner lie over a hand (ui/Corner.tsx): where a card drawn large reaches under them they give way
 * to it, until what this answers with is called. Regression (players by hand on a phone, 2026-12-27): the deck's sign and
 * the map's stood on the name of the card that was held to be read.
 */
function cornerGivesWay(card: HTMLElement): (() => void) | undefined {
  const corner = card.closest('[data-region="app"]')?.querySelector<HTMLElement>('[data-region="corner"]');
  if (corner == null) return undefined;
  const [from, to, w, h] = [designRect(card.offsetParent), designRect(corner), corner.offsetWidth, corner.offsetHeight];
  const [x, y] = [from.x + card.offsetLeft - to.x, from.y + card.offsetTop - to.y], foot = y + card.offsetHeight;
  if (x >= w || y >= h || x + card.offsetWidth <= 0 || foot <= 0) return undefined;
  // A little more than the corner itself, so that no hair of its own edge is left where the card goes on past it, nor a strip of the signs over a card that all but touches the page's top.
  corner.style.clipPath = `path(evenodd, "M-4 -4H${w + 4}V${h + 4}H-4ZM${x} ${y < 8 ? -4 : y}h${card.offsetWidth}V${foot}h${-card.offsetWidth}Z")`;
  return () => void corner.style.removeProperty("clip-path");
}

/**
 * The card read, drawn large over the row where nobody goes aside for it: on a phone, in a row that scrolls, and under a
 * finger that slides along the hand. The card that is up is drawn here in its own right: a press puts it back and a drag
 * lifts it, as on the card itself. A card only read lets the pointer through to the row it stands over.
 */
function Look(props: { readonly card: HandCard; readonly how: string; readonly rect: Rect; readonly solid: boolean; readonly playable: boolean; readonly up: boolean; readonly kindWord: boolean; readonly onPress: (e: Press<HTMLDivElement>) => void; readonly onClick: () => void }) {
  const { card, rect } = props;
  const here = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (here.current === null ? undefined : cornerGivesWay(here.current)), [rect.x, rect.y, rect.w, rect.h]);
  const { tabIndex: _, ...tip } = onlyHeld(useTip({ ...tipOf(card, props.how), large: () => here.current }, { acts: true, focusable: false }));
  const own = {
    ...tip,
    onPointerDown: (e: Press<HTMLDivElement>) => {
      tip.onPointerDown(e);
      props.onPress(e);
    },
    onClick: props.onClick,
  };
  return (
    <div ref={here} data-peek="" data-peek-of={card.uid} data-tip-clear="" aria-hidden="true" {...(props.solid ? own : {})} style={{ ...at(rect), zIndex: "calc(var(--z-live) + 2)", filter: "drop-shadow(0 6px 10px var(--ink))", ...(props.solid ? { pointerEvents: "auto", touchAction: "none", cursor: "pointer" } : {}) }}>
      <Card face={{ ...card.face, uid: -1 }} w={rect.w} h={rect.h} zone="peek" playable={props.playable} selected={props.up} kindWord={props.kindWord} textLeast={15} nameLeast={15} />
    </div>
  );
}

/** The parts of a raised card that say something of their own to a mouse that rests on them. */
const SAYS_MORE = "[data-tip]";

/**
 * A card raised beside the others of its row. It is drawn at the hand's end (`Hand`'s `host`), over the table, and from
 * inside its own control: a press on it, its explanation and the pointer's coming and going are the card's. While the
 * pointer only reads it, it lets the pointer through to the row it stands over, so the next card is read as the pointer
 * comes to that one's place; what of it stands over the row, and its marked words over its own place (`strip`, across the
 * page), take the pointer. One that is up, or that a key raised, takes it whole. Regression (2026-12-22, three games): the
 * picture of a card that was up let every press through, so pressing it to put the card back played it at the table
 * behind its top, or picked up the card under its foot.
 */
function RaisedCard(props: { readonly uid: number; readonly rect: Rect; readonly row: number; readonly strip: Strip; readonly solid: boolean; readonly ringed: boolean; readonly through: boolean; readonly own: boolean; readonly attrs: Readonly<Record<string, string | undefined>>; readonly children: ReactNode }) {
  const { rect, strip, solid } = props;
  const ref = useRef<HTMLDivElement>(null);
  const flying = useFlying(props.uid);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const o = designRect(el);
    for (const part of el.querySelectorAll<HTMLElement>(SAYS_MORE)) {
      const r = designRect(part);
      const [x, foot] = [rect.x + r.x - o.x + r.w / 2, rect.y + r.y - o.y + r.h];
      part.style.pointerEvents = solid || foot <= props.row || (x >= strip.x && x < strip.x + strip.w) ? "auto" : "none";
    }
  });
  if (flying) return null;
  return (
    <div
      ref={ref}
      data-peek=""
      data-peek-of={props.uid}
      data-raised={props.uid}
      {...props.attrs}
      data-tip-clear=""
      {...(props.through ? { "data-tip-through": "" } : {})}
      aria-hidden="true"
      style={{ ...at(rect), zIndex: "calc(var(--z-live) + 2)", touchAction: "none", cursor: "pointer", pointerEvents: solid ? "auto" : "none", borderRadius: "var(--radius)", ...(props.ringed ? { outline: "3px solid var(--focus)", outlineOffset: 3 } : {}), ...(props.own ? {} : { filter: "drop-shadow(0 6px 10px var(--ink))" }) }}
    >
      {!solid && <span style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, props.row - rect.y), pointerEvents: "auto" }} />}
      <div style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none" }}>{props.children}</div>
    </div>
  );
}

/** What stands on a card in its place, drawn once the card is there: a card dealt or played flies on its own (stage/fx/fx.ts). */
function OnCard(props: { readonly uid: number; readonly children: ReactNode }) {
  return useFlying(props.uid) ? null : <>{props.children}</>;
}

/** A card as it leans in the row (`HandSpot.lean`). Its place itself stays straight: what flies to it and glides beside it is measured there. */
function Leaning(props: { readonly uid: number; readonly by: number | null; readonly children: ReactNode }) {
  const flying = useFlying(props.uid);
  if (props.by === null) return <>{props.children}</>;
  const lean = flying ? 0 : props.by;
  return <div data-lean={lean} style={{ width: "100%", height: "100%", rotate: `${lean}deg`, transition: "rotate var(--t-fast) ease-out" }}>{props.children}</div>;
}

/** A slash over the cost of a card that can't be played now, so it reads apart from one that can at a glance. */
function CantMark(props: { readonly narrow: boolean; readonly ink: string }) {
  const pad = props.narrow ? 5 : 7;
  return (
    <svg data-cant-play="" aria-hidden="true" width={26} height={26} viewBox="0 0 24 24" style={{ position: "absolute", left: pad, top: pad, pointerEvents: "none", overflow: "visible", zIndex: 1 }}>
      <line x1={3} y1={21} x2={21} y2={3} style={{ stroke: props.ink, strokeWidth: 3.5, strokeLinecap: "round" }} />
    </svg>
  );
}

/** Which ends of a row that scrolls hold more cards than it shows. */
type More = { readonly left: boolean; readonly right: boolean };

/** One place of the card that is up: a press there plays the card or marks the place. */
function SpotControl(props: { readonly spot: Spot; readonly card: HandCard; readonly lit: boolean; readonly look: Pick<HandProps, "ring" | "mark">; /** What of the page stays free under it (page-controls.ts). */ readonly clip?: string | undefined; readonly onPress: () => void; readonly onAt: (on: boolean, mouse: Point | null) => void }) {
  const { spot, card } = props;
  const marked = spot.does.t === "mark" && spot.does.marked;
  const press = useInputKind() === "touch" ? "Tap" : "Press";
  const said = spot.line ?? (spot.does.t === "mark" ? `${press} to ${marked ? "leave" : "add"} ${spot.says}${marked ? " out" : ""}.` : plays(card) ? `${press} to play ${card.face.title} on ${spot.says}.` : `${press} to give ${card.face.title} to ${spot.says}.`);
  const says = useTip({ title: spot.says, line: said });
  // The open table is the page itself: a mouse resting on nothing in particular gets no words for it. Regression (a blind
  // player, 2026-12-23): with a card picked, "Press to play it on the table." opened over the turn's button.
  const tip = spot.name === TABLE ? onlyHeld(says) : says;
  const style: CSSProperties = { ...at(spot.rect), ...ringAt(props.look, spot.name, props.lit || marked), pointerEvents: "auto", cursor: "pointer", zIndex: 1, ...(props.clip === undefined ? {} : { clipPath: props.clip }) };
  const attrs = { "data-spot": spot.id, ...(spot.exact ? { "data-exact": "" } : {}), ...(marked ? { "data-marked": "true" } : {}), ...(spot.does.t === "play" && spot.does.claims !== undefined ? saysAttrs(spot.does.claims) : {}) };
  const words = spotWords(spot);
  // A key the list leaves out (some sets of a card of any number) is sent by a press as a drop there sends it.
  const legal = useSnap().legal;
  const key = "key" in spot.does && legal.some((l) => l.key === (spot.does as { key: string | null }).key) ? spot.does.key : null;
  const control = spot.name === TABLE ? "play-here" : spot.does.t === "mark" ? "mark" : spot.exact ? "lay-here" : "aim-at";
  return (
    // The card is played and its places are gone with the press: the second of two quick ones presses nothing that stood
    // under them. Regression (by finger, 2026-12-23): it opened the page of the foe the card was played on.
    <span style={{ display: "contents" }} onClickCapture={(e) => e.detail !== 0 && swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp })} onPointerEnter={(e) => props.onAt(true, e.pointerType === "mouse" ? designPoint(e.clientX, e.clientY) : null)} onPointerLeave={() => props.onAt(false, null)} onFocus={() => props.onAt(true, null)} onBlur={() => props.onAt(false, null)}>
      {key !== null ? (
        <ActionButton actionKey={key} tip={tip} control={control} attrs={attrs} style={style}>
          {words}
        </ActionButton>
      ) : (
        <UiButton control={control} label={spot.says} tip={tip} attrs={attrs} selected={marked} onClick={props.onPress} style={style}>
          {words}
        </UiButton>
      )}
    </span>
  );
}

/** A part of a place says which way it is; a whole place is known by standing there. */
const spotWords = (spot: Spot): ReactNode => (spot.id === spot.name ? null : <span style={{ padding: "3px 10px", background: "var(--ink)", color: "var(--paper)", borderRadius: "var(--radius)", fontSize: 16 }}>{spot.says}</span>);

export function Hand(props: HandProps) {
  const { row } = props;
  const store = useStore();
  /** The game's own face says itself that a card can't be played. */
  const drawnWhole = store.skin.card?.whole !== undefined;
  const { shell } = useSnap();
  const blocked = shell.replayKind === "other";
  const still = levelOf(shell.settings.motion) === "off";
  const phone = useForm() === "phone";
  const { lift: outBy = LIFT, reach: above = 0 } = props;
  const input = useInputKind();
  const root = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  /** Where a raised card is drawn: at the hand's end, over the table (`RaisedCard`). */
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  /** The card a key put back, until the focus goes to one anew (now.ts `HandNow.back`). */
  const [back, setBack] = useState<number | null>(null);
  const [finger, setFinger] = useState<number | null>(null);
  /** A card that can go nowhere, tapped, or slid where the game has a look of its own: read until the next press. */
  const [pinned, setPinned] = useState<number | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  /** Where the mouse came onto that place, for the arrow that goes on with it from there; null for one a key chose. */
  const [mouseAt, setMouseAt] = useState<Point | null>(null);
  /** Whether the mouse is on the card beside the row. */
  const [onSide, setOnSide] = useState(false);
  const [more, setMore] = useState<More>({ left: false, right: false });
  const upWas = useRef<number | null>(null);
  const [marks, setMarks] = useState<Marks>(NO_MARKS);
  const drag = useSyncExternalStore(drags.subscribe, draggedCard, draggedCard);
  const dragOver = useSyncExternalStore(drags.subscribe, draggedOver, draggedOver);
  const byItself = useSyncExternalStore(drags.subscribe, goesByItself, goesByItself);
  const home = useSyncExternalStore(drags.subscribe, goingHome, goingHome);
  const byArrow = useSyncExternalStore(drags.subscribe, goesByArrow, goesByArrow);
  /** The place along the row the dragged card is over, by its number from the left: it is laid there if it is let go now. Null while it is out of the row. */
  const overRow = useRef<(held: DragState) => number | null>(() => null);
  const goesTo = (): number | null => ((held) => (held === null ? null : overRow.current(held)))(drags.get());
  const to = useSyncExternalStore(drags.subscribe, goesTo, goesTo);
  /** Whether the card let go last was laid in the row. */
  const laying = useRef(false);
  const told = useSyncExternalStore(tips.subscribe, explainedHere, explainedHere);
  const toldByFinger = useSyncExternalStore(tips.subscribe, explainedByFinger, explainedByFinger);

  // An empty place the game keeps at the row's end (a card on its way there) is scrolled to as a card is.
  const { side } = props, byRule = props.cards.map((c) => c.uid);
  /** The card beside the row, and whether it is held over the row now, where it lies in it as any other. */
  const apart = side !== undefined && side.holds !== null && byRule.includes(side.holds) ? side.holds : null, joins = apart !== null && drag === apart && to !== null;
  const given = side === undefined ? props.spots : side.lay(byRule.length - (apart === null || joins ? 0 : 1));
  const span = Math.max(0, ...given.map((s) => s.x + s.w));
  const scrolls = span > row.w + 1;
  const ownLook = typeof props.look === "function";
  const lifted = given.some((s) => s.lifted !== undefined);
  /** Whether a raised card stands in the row, beside the others: not on a phone, in a row that scrolls, or where the game draws it in a place of its own. */
  const beside = !phone && !scrolls && (!ownLook || lifted);
  const sizeOf = (s: HandSpot): Size => s.lifted ?? (typeof props.look === "object" ? props.look : RAISED);
  const room: Room = { left: 0, right: props.until ?? Math.max(row.w, span), ...(props.tight === undefined ? {} : { tight: props.tight }) };
  // A face of the game's own may have no room to be covered.
  // The places from left to right as the player has laid them, and as they lie while he holds a card over the row: one with a card that keeps its place for the turn, or the cards themselves.
  const { keeps: seated } = props, ordered = props.ordered !== false;
  const ruled = seated === undefined ? byRule : placeIds(seated.nth, seated.order);
  const idOf = (uid: number): number => (seated === undefined ? uid : (ruled[seated.at[byRule.indexOf(uid)] ?? -1] ?? -1));
  const cardIn = seated === undefined ? undefined : new Map(byRule.map((uid) => [idOf(uid), uid]));
  const { seen: laid0, lay } = useOwnOrder(ruled, ordered, cardIn), laidOut = apart === null ? laid0 : laid0.filter((x) => x !== apart);
  const ids = to === null || drag === null || !byRule.includes(drag) ? laidOut : movedTo(laidOut, idOf(drag), to);
  const inRow = props.cards.filter((c) => joins || c.uid !== apart).sort((a, b) => ids.indexOf(idOf(a.uid)) - ids.indexOf(idOf(b.uid)));
  /** All of the hand, the row's cards from left to right and then the one beside it. */
  const cards = [...inRow, ...props.cards.filter((c) => !joins && c.uid === apart)].map((c) => (side === undefined || c.uid === apart ? c : { ...c, side: side.name })), uids = cards.map((c) => c.uid);
  const seats = seated === undefined ? undefined : { ...seated, at: uids.map((uid) => ids.indexOf(idOf(uid))) };
  const beyond = apart === null || joins ? null : spotOf(side!, row), last = inRow.length;
  const given0 = ruled.filter((id) => ids.includes(id)), laidAs = (order: readonly number[]): readonly HandSpot[] => laidFor(given, order.map((id) => given0.indexOf(id)));
  const lies = laidAs(ids);
  const inFlight = useInFlight(uids);
  const rests = useRow(ids, lies, { room, wide: beside ? Math.max(0, ...given.map((s) => sizeOf(s).w)) : 0, ...(props.draw === undefined ? {} : { gives: 1 }) }, seats !== undefined);
  const kept = seats === undefined ? rests : byPlace(rests, ids, uids, seats.at);
  /** Which place a card has, by its number in the hand: its key's. */
  const placeOf = (i: number): number => (seats === undefined ? i : (seats.order[seats.at[i]!] ?? i));
  const cardAt = (uid: number | null): HandCard | null => (uid === null ? null : (cards.find((c) => c.uid === uid) ?? null));
  /** The card that is aimed now: held, and still in its place. */
  const aimed = drag !== null && byArrow && aims(cardAt(drag)) ? drag : null;
  /** Whether a card stands out of its row: it is up and not in the air, or is aimed from a row with no room to raise it in. */
  const stands = (uid: number): boolean => (props.up === uid && (drag !== uid || aimed === uid)) || (!beside && aimed === uid);
  const laid = JSON.stringify([uids, lies, row, seats]);
  const taken = useRef<TakenUp | null>(null);
  const stood = aimed !== null && taken.current?.uid === aimed && taken.current.of === laid ? taken.current : null;
  const stand = stood?.stand ?? (seats === undefined ? kept.row.spots : spotsAt(kept.row.spots, seats.at));
  /** The place of each card of the hand, the one beside the row among them. */
  const spotAt = (i: number): HandSpot | undefined => (i === last && beyond !== null ? beyond : stand[i]);
  /** The card the pointer reads. */
  const reads = kept.on ?? (onSide ? apart : null);
  // The pointer and the keys each read the card they last went to: a key that goes to a card ends the pointer's reading,
  // and the pointer's next move on a card (never the page moving under it) begins it again.
  // A card a finger holds, or tapped where it can't be played, is read as one its slide reads is. One that is up is read large already.
  const tapped = pinned ?? (ownLook || toldByFinger === props.up ? null : (cardAt(toldByFinger)?.uid ?? null));
  const readUid = finger ?? (beside || !ownLook ? reads : null) ?? focus ?? tapped;
  const lookUid = aimed !== null && beside ? aimed : drag !== null ? null : ((beside ? cardAt(told)?.uid : undefined) ?? cardAt(readUid)?.uid ?? cardAt(props.up)?.uid ?? null);
  /** The card raised beside the others. A finger's slide, its hold, and a tap that only reads show theirs over the row. */
  const raisedAt = !beside || (aimed === null && (finger !== null || tapped !== null || lookUid === home)) ? -1 : cards.findIndex((c) => c.uid === lookUid);
  const raisedIsUp = raisedAt >= 0 && cards[raisedAt]!.uid === props.up;
  /** Whether it takes the pointer itself: a card the pointer only reads lets it through to its place. */
  const solid = raisedAt >= 0 && (raisedIsUp || cards[raisedAt]!.uid !== reads);
  const under = raisedAt >= 0 && cards[raisedAt]!.uid === reads;
  /** The card at `raisedAt` as large as it is asked to be, under what stands `over` the row. */
  const raisedUnder = (over: readonly Rect[]): Raised | null => {
    const s = spotAt(raisedAt), how = { lift: raisedIsUp ? outBy : 0, top: roofOf(over, row), pointer: under ? (kept.x ?? undefined) : undefined };
    if (s === undefined) return null;
    // Beside the row it comes up in its own place, and nobody goes aside for it.
    return s === beyond ? { ...raise([s], 0, sizeOf(s), { left: s.x - SIDE_ROOM, right: s.x + s.w + SIDE_ROOM / 4 }, how), by: [] } : raise(stand, raisedAt, sizeOf(s), room, how);
  };
  const whole = raisedUnder([]);
  // Read, it stands over whatever is there. One that is up, once the pointer has left it, stands under the places over it, so that they are seen as one of them is chosen.
  const hidden = whole === null || !raisedIsUp || under ? [] : (props.places ?? []).map((p) => p.rect).filter((r) => meets(r, { ...whole.rect, x: row.x + whole.rect.x, y: row.y + whole.rect.y }));
  const raised = stood?.raised ?? (hidden.length === 0 ? whole : raisedUnder(hidden));
  /** The place kept open for the card held over the row, as wide as the card, and until it has come home there. */
  const opens = !beside || raised !== null ? -1 : uids.indexOf(to !== null ? drag! : laying.current ? (home ?? Number.NaN) : Number.NaN);
  const gap = stand[opens] === undefined ? null : raise(stand, opens, { w: stand[opens]!.w, h: stand[opens]!.h }, room);
  const aside = (i: number): number => (raised !== null ? (raised.by[i] ?? 0) : gap === null ? 0 : i === opens ? gap.rect.x - stand[i]!.x : (gap.by[i] ?? 0));
  const answer: readonly Strip[] = beside ? answering(stand, { line: kept.line, by: kept.row.off ?? 0 }, solid && raised !== null && spotAt(raisedAt) !== beyond ? { at: raisedAt, raised } : null) : stand;
  // An empty place is no card's: beside one a card answers no farther than it is seen.
  const seen = (i: number): Strip => (solid && i === raisedAt && raised !== null ? raised.rect : { x: stand[i]!.x + (solid ? aside(i) : -(kept.row.off ?? 0)), w: stand[i]!.w });
  const hits = seats === undefined || !beside ? answer : answer.map((strip, i) => within(strip, seen(i)));
  /**
   * Where a card is besides, past the ends of the row as it answers: as it is seen, gone aside for the one the pointer reads, and
   * where it goes once the pointer has left the row, which is kept for as long as that is on it. A press there is this card's, for
   * the pointer may come and press before the page has been drawn again.
   * Regression (a newcomer, 2026-12-27): a card was given to a foe by a press, and the hand did not close up under the pointer
   * as it does for a card pulled out of it. The next pull began where the last card was going to be, found nobody and said nothing.
   */
  const alsoAt = (i: number): readonly Strip[] => {
    if (drag !== null || seats !== undefined || !beside || spotAt(i) === beyond) return [];
    const own = stand[i], next = kept.next.spots[i];
    return own === undefined || next === undefined ? [] : [{ x: next.x, w: next.w }, { x: own.x + aside(i), w: own.w }].filter((s) => s.x !== own.x);
  };
  const hitAt = (i: number): Strip | undefined => (spotAt(i) === beyond ? (beyond ?? undefined) : hits[i]);

  /** What is in sight of a card where it is seen now, on the page. */
  const rectOf = (uid: number): Rect => {
    const i = cards.findIndex((c) => c.uid === uid), s = spotAt(i);
    return s === undefined ? row : { x: row.x + s.x + aside(i), y: row.y + s.y, w: s.inSight, h: s.h };
  };
  /** The place along the row a card held here is over: the one whose middle is nearest its own, of its line. Null while it is out of the row, and for one that is aimed or goes with no button held. */
  const overPlace = (held: DragState): number | null => {
    const i = inRow.findIndex((c) => c.uid === held.uid), comes = held.uid === apart && i < 0;
    if ((!ordered && !comes) || (i < 0 && !comes) || held.from !== "hand" || held.over !== null || held.aims === true || (held.carried === true && held.uid !== apart)) return null;
    // The one from beside the row has no place in it yet.
    const lies1 = comes ? side!.lay(last + 1) : lies, own = comes ? null : (seats?.at[i] ?? i), page = designRect(root.current), at = held.at ?? held, w = lies1[own ?? 0]!.w;
    const low = (y: number): boolean => y >= page.y + row.y && (page.h === 0 || y <= page.y + page.h);
    const x = held.x - page.x - row.x;
    if (!(low(held.y) || low(at.y)) || x < -w / 2 || x > Math.max(row.w, scrolls ? 0 : span) + (held.uid === apart ? 0 : w / 2)) return null;
    /** The `k`th place as it is with this card in it. */
    const its = (k: number): HandSpot => (comes ? lies1 : laidAs(movedTo(laidOut, idOf(held.uid), k)))[k]!;
    // One that was raised beside the others is held about the middle of what is in sight of its place (`holdOf`).
    const off = (k: number): number => ((s) => Math.abs(s.x + (beside ? s.inSight : s.w) / 2 - x - (zone.current?.scrollLeft ?? 0)))(its(k));
    const near = lineOf(lies1, lies1[own ?? 0]!).filter((k) => k < ids.length + (comes ? 1 : 0)).reduce((a, b) => (off(b) < off(a) ? b : a), own ?? 0);
    return own !== null && off(own) - off(near) <= 2 * STEADY ? own : near;
  };
  useLayoutEffect(() => {
    overRow.current = overPlace;
  });
  const wanted = (card: HandCard): readonly Place[] => {
    const names = new Set([...card.ways.map((w) => w.at), ...(card.any?.of ?? [])]);
    const inHand = cards.filter((c) => c.uid !== card.uid && names.has(cardPlace(c.uid))).map((c): Place => ({ name: cardPlace(c.uid), rect: rectOf(c.uid), says: c.face.title }));
    return [{ name: TABLE, ...props.table }, ...(props.places ?? []), ...inHand, ...(side === undefined ? [] : [sidePlace(side)])];
  };
  const up = cardAt(props.up);
  const held = cardAt(drag) ?? up;
  const markedOf = (uid: number): readonly string[] => (marks.uid === uid ? marks.marked : []);
  const marked = held === null ? [] : markedOf(held.uid);
  const spots = held === null ? [] : spotsOf(held, wanted(held), marked);
  /** The places that take it. */
  const open = spots.filter((s) => s.does.t !== "shut");
  const dragged = drag !== null && held !== null;
  /** It goes with the mouse, taken up by a click: the next click is what lets it go. */
  const carries = dragged && byItself;
  /** Where the page's controls stand, read again as the hand is drawn. */
  const controls = useRef<readonly Rect[]>([]);
  const isControl = (p: Point): boolean => controls.current.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  const goesOverControl = (): boolean => goesByItself() && draggedCard() !== null && draggedOver() === null && isControl(drags.get()!);
  /** Whether the card that goes with the mouse is over one, and none of its own places is there: the next click is the control's. */
  const overControl = useSyncExternalStore(drags.subscribe, goesOverControl, goesOverControl);

  /** The card that goes with the mouse, and what ends that; and the click that takes one up, until the page has it up. */
  const carrying = useRef<{ readonly uid: number; readonly stop: Carried } | null>(null);
  const clicked = useRef<{ readonly uid: number; readonly at: { readonly clientX: number; readonly clientY: number }; readonly card: Rect } | null>(null);
  /** Whether the card that was up until now went with the mouse to the last: put back by Escape, it goes home as a dragged one does and the keys get no hold on it. */
  const withMouse = useRef(false);
  const ends: Carried = (back, refused) => {
    carrying.current?.stop(back, refused);
    carrying.current = null;
  };
  const settle = (uid: number, then: Then | null): void => {
    if (then === null) return;
    const from = then.t === "give" ? drags.letGo(uid) : null;
    if (then.t === "play") {
      store.send({ kind: "act", key: then.key });
      return ends(false);
    }
    if (then.t === "give") ends(false);
    setMarks(then.t === "up" ? { uid, marked: then.marked } : NO_MARKS);
    const next = then.t === "up" ? uid : null;
    setPinned(null);
    if (next !== props.up) props.onUp(next);
    if (then.t === "give") then.at === side?.name ? putAside(uid, from ?? seenAt(uid)) : props.onGive?.(uid, then.at);
  };
  /** A card of the row goes to the place beside it, from where it is seen; the one that lies there goes to its place in the row. */
  const putAside = (uid: number, from: Rect): void => {
    if (apart !== null) lay(laidOut.map((x) => (x === uid ? apart : x)));
    flushSync(() => side!.put(uid));
    if (!still) drags.comesHome(uid, from, BACK_MS);
  };
  /** The card beside the row goes back into it, to this place of its. */
  const takeBack = (to: number): void => {
    if (apart === null) return;
    lay(movedTo(laidOut, apart, to));
    flushSync(() => side!.back());
  };
  /** Whether a card's face is still a good way from the place it has in the row. One that only goes aside for the card read is not. */
  const glides = (uid: number): boolean => {
    const [face, place] = [faceEl(uid), root.current?.querySelector(`[data-place-of="${uid}"]`)].map((el) => el?.getBoundingClientRect());
    return face !== undefined && place !== undefined && Math.abs(face.left + face.right - place.left - place.right) / 2 > place.width / 3;
  };
  /** What the mouse last came down on, told before the page does anything with that press, which hurries on what still moves: the card, and where it was held. */
  const came = useRef<{ readonly uid: number; readonly x: number; readonly y: number; readonly hold: Rect } | null>(null);
  const cameOn = useRef<(uid: number, e: PointerEvent, also: Rect | null) => typeof came.current>(() => null);
  const pressedOn = (e: { readonly clientX: number; readonly clientY: number }): typeof came.current => (came.current !== null && Math.hypot(e.clientX - came.current.x, e.clientY - came.current.y) <= STILL ? came.current : null);
  useLayoutEffect(() => {
    const down = (e: PointerEvent): void => {
      const on = e.pointerType === "mouse" && e.target instanceof Element && zone.current?.contains(e.target) === true ? e.target.closest<HTMLElement>("[data-hand-card], [data-place-of], [data-also-of]") : null;
      came.current = null;
      if (on !== null) came.current = cameOn.current(Number(on.dataset["handCard"] ?? on.dataset["placeOf"] ?? on.dataset["alsoOf"]), e, on.dataset["alsoOf"] === undefined ? null : designRect(on));
    };
    window.addEventListener("pointerdown", down, { capture: true, passive: true });
    return () => window.removeEventListener("pointerdown", down, { capture: true });
  }, []);
  const cardEl = (uid: number): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-hand-card="${uid}"]`) ?? null;
  /** Where a card is seen now: raised, or its face in the row. */
  const raisedEl = (uid: number): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-raised="${uid}"]`) ?? null;
  const faceEl = (uid: number): HTMLElement | null => cardEl(uid)?.querySelector<HTMLElement>("[data-aside]") ?? cardEl(uid);
  /** Where it is drawn large, raised beside the others or over the row. */
  const largeEl = (uid: number): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-peek-of="${uid}"]`) ?? null;
  const control = (uid: number): HTMLElement | null => cardEl(uid)?.querySelector<HTMLElement>("button") ?? null;

  /** Set when the keys pick a card with several places up: the first of them takes the focus once it is drawn. */
  const toPlaces = useRef(false);
  const enter = (card: HandCard): void => {
    const isUp = props.up === card.uid;
    const then = isUp ? enterCard(card, spotsOf(card, wanted(card), markedOf(card.uid)), markedOf(card.uid)) : null;
    if (then !== null) return settle(card.uid, then);
    toPlaces.current = lifts(card);
    if (!isUp) settle(card.uid, pressCard(card, false));
    else focusPlace(null);
  };
  /** Says why nothing came of a card, over a point of the page. */
  const refuse = (why: string, at: { readonly x: number; readonly y: number }): void => refusals.say(why, { x: at.x, y: at.y - (inputKind() === "touch" ? OVER_FINGER : 0) });
  /** A card that can go nowhere, slid or carried: a game's own look at it says why, else the words over the finger. */
  const cantGo = (card: HandCard, at: { readonly x: number; readonly y: number }): void => (ownLook && !beside ? setPinned(card.uid) : refuse(cantSay(card), at));
  const placeEls = (): HTMLElement[] => [...(root.current?.querySelectorAll<HTMLElement>("[data-spot]") ?? [])];
  /** Where they stand, for an arrow that goes along: the place beside the row is the next one past the end of the others, though it stands lower. */
  const inLine = (all: readonly HTMLElement[], now: number, [dx]: readonly [dx: number, dy: number]): readonly Rect[] => {
    const rects = all.map(designRect), own = all.findIndex((el) => el.dataset["spot"] === side?.name), { y, h } = rects[now === own ? all.findIndex((_, i) => i !== own) : now] ?? rects[0]!;
    return dx === 0 ? rects : rects.map((r, i) => (i === own ? { ...r, y, h } : r));
  };
  /** Gives the first of the card's places the focus, or, where one has it, the one that way. */
  const focusPlace = (way: readonly [dx: number, dy: number] | null): boolean => {
    const all = placeEls();
    if (all.length === 0) return false;
    const now = all.indexOf(document.activeElement as HTMLElement);
    // The plain play first: a card laid by an Enter too many is spent as surely as one played.
    const next = now < 0 || way === null ? Math.max(0, all.findIndex((el) => el.dataset["exact"] === undefined)) : (placeThatWay(inLine(all, now, way), now, way) ?? now);
    focusQuietly(all[next]!);
    return true;
  };

  /** Where a card stands as it is lifted (`ghost`): in its place, or, for a row of names, a card over the finger that hides none of it. */
  const asLifted = (card: HandCard, press: Point, seen: Rect): Rect => {
    const { ghost } = props;
    if (typeof ghost === "function") return ghost(card, press, seen);
    return ghost === undefined ? seen : { x: seen.x + seen.w / 2 - ghost.w / 2, y: seen.y - ghost.h - 8, w: ghost.w, h: ghost.h };
  };
  const lift = (uid: number, event: Parameters<typeof startDrag>[0]["event"], card: Rect, now?: PointerEvent): void => {
    const held = cardAt(uid);
    startDrag({
      uid,
      from: "hand",
      event,
      card,
      away: true,
      blocked: () => latest.current.blocked,
      aims: aims(held),
      over: (x, y, low, reach, pointer) => latest.current.under(uid, x, y, low, reach, pointer),
      stands: (over) => latest.current.stands(uid, over),
      onDrop: (_, over, held) => latest.current.drop(uid, over, held),
      onLost: () => latest.current.lost(uid),
      along: (at, start, was) => latest.current.goesAlong(at, start, was),
      ...(held !== null && !lifts(held) && !ordered ? { refuse: (at) => latest.current.cantGo(held, at) } : {}),
      ...(now === undefined ? {} : { now }),
    });
  };
  const now = {
    blocked,
    under: (uid: number, x: number, y: number, low: number | null, reach: number, pointer: Point): string | null => {
      const card = cardAt(uid);
      if (card === null) return null;
      const o = designRect(root.current);
      // An aimed card is over nobody with the pointer in the row, though it goes along it with its middle over a foe.
      const all = spotsOf(card, wanted(card), markedOf(uid)), spots = aims(card) && pointer.y >= o.y + row.y ? all.filter((s) => s.name === side?.name) : all;
      const over = spotUnder(spots, row, props.table.rect, x - o.x, y - o.y, low === null ? null : low - o.y, reach, { x: pointer.x - o.x, y: pointer.y - o.y });
      return aims(card) ? aimedOver(spots, over) : over;
    },
    stands: (uid: number, over: string): Rect | null => {
      const card = cardAt(uid), o = designRect(root.current);
      const s = card === null ? undefined : spotsOf(card, wanted(card), markedOf(uid)).find((x) => x.id === over);
      return s === undefined ? null : { ...s.rect, x: o.x + s.rect.x, y: o.y + s.rect.y };
    },
    /** Whether an aimed card goes with the pointer: along the row, from where it was pressed. */
    goesAlong: (at: Point, start: Point, was: boolean): boolean => ordered && at.y >= designRect(root.current).y + row.y && Math.abs(at.x - start.x) > (was ? ALONG.till : Math.max(ALONG.from, ALONG.flat * Math.abs(at.y - start.y))),
    drop: (uid: number, over: string | null, held: DragState): "taken" | "none" => {
      const card = cardAt(uid), at = held.at ?? held, to = overPlace({ ...held, over });
      if (card === null) return "none";
      laying.current = to !== null;
      if (to !== null) uid === apart ? takeBack(to) : lay(movedTo(laidOut, idOf(uid), to));
      const m = markedOf(uid);
      const spots = spotsOf(card, wanted(card), m), then = dropCard(card, spots, over, { up: props.up === uid, marked: m });
      settle(uid, then);
      if (props.which !== undefined && asksWhich(spots, over, then)) refuse(props.which, at);
      if (then.t === "back" && then.why !== undefined) refuse(then.why, at);
      return then.t === "back" ? "none" : "taken";
    },
    /** A press on a control of the page: the card that is up lies down again, and the control does its work. */
    laysBack: (): void => void (props.up !== null && settle(props.up, { t: "back" })),
    /** Whether a control of the page is there and no place of the card's stands over it: a press there is the control's, so the card is over nothing. */
    onControl: (uid: number, over: string, at: Point): boolean => {
      const place = over === TABLE ? null : latest.current.stands(uid, over);
      return !(place !== null && at.x >= place.x && at.x <= place.x + place.w && at.y >= place.y && at.y <= place.y + place.h) && isControl(at);
    },
    /** Whether the card that goes with the mouse is over the row, which takes back the one from beside it. */
    overRow: (): boolean => ((s) => s !== null && overPlace(s) !== null)(drags.get()),
    /** A click with the card that goes with the mouse, where it is now. */
    click: (e: MouseEvent["nativeEvent"]): void => {
      const s = drags.get(), card = s === null ? null : cardAt(s.uid);
      if (s === null || card === null) return;
      const to = overPlace(s);
      if (to !== null) {
        laying.current = true;
        takeBack(to);
        settle(card.uid, { t: "back" });
        return ends(true);
      }
      const m = markedOf(card.uid), then = clickHeld(card, spotsOf(card, wanted(card), m), s.over, m);
      settle(card.uid, then);
      if (then.t !== "back") return swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
      ends(true, then.why !== undefined);
      if (then.why !== undefined) refuse(then.why, s.at ?? s);
    },
    lost: (uid: number) => settle(uid, { t: "back" }),
    cantGo,
    lift: (uid: number, e: PointerEvent) => {
      const card = cardAt(uid);
      const el = faceEl(uid);
      if (card === null || el === null) return;
      if (card.answer === null || (!lifts(card) && !ordered)) return cantGo(card, designPoint(e.clientX, e.clientY));
      const r = el.getBoundingClientRect();
      // Held as if it had been pressed under the finger, a little under its top.
      const at = { clientX: Math.max(r.left, Math.min(r.right, e.clientX)), clientY: r.top + r.height * 0.3 };
      lift(uid, { button: 0, isPrimary: true, pointerId: e.pointerId, pointerType: e.pointerType, target: null, ...at }, asLifted(card, designPoint(at.clientX, at.clientY), designRect(el)), e);
    },
    key: (e: HandKey): boolean => {
      const n = e.key.length === 1 && props.digits !== false ? HAND_KEYS.indexOf(e.key) : -1;
      if (n >= 0) {
        const card = cards.find((_, i) => placeOf(i) === n);
        if (card === undefined) return false;
        kept.left();
        if (props.up === card.uid) {
          // Let go of altogether: the keys keep no hold on it either (`upWas`).
          upWas.current = null;
          settle(card.uid, { t: "back" });
          control(card.uid)?.blur();
          return true;
        }
        focusQuietly(control(card.uid));
        if (card.answer !== undefined) return true;
        settle(card.uid, pressCard(card, false) ?? (props.up === null ? null : { t: "back" }));
        if (!hasPlace(card)) {
          const [r, o] = [rectOf(card.uid), designRect(root.current)];
          refusals.say(cantSay(card), { x: o.x + r.x + r.w / 2, y: o.y + r.y - KEY_UP });
        }
        return true;
      }
      if (e.key === "Enter") {
        const onControl = typeof Element !== "undefined" && e.target instanceof Element && e.target.closest("button, a[href], [role=button]") !== null;
        if (up === null || onControl) return false;
        enter(up);
        return true;
      }
      const way = ARROWS[e.key];
      if (way === undefined) return false;
      if (e.shiftKey === true) {
        // The card that is up, or the one the keys are on, goes a place along the row.
        const uid = up?.uid ?? cardAt(focus)?.uid, at = uid === undefined ? -1 : laidOut.indexOf(idOf(uid));
        if (way[0] === 0 || uid === undefined) return false;
        kept.left(true);
        // The place beside the row is the next one past its end.
        const crosses = side !== undefined && cardAt(uid)!.answer === undefined && (uid === apart ? way[0] < 0 : at === laidOut.length - 1 && way[0] > 0);
        if (crosses) {
          settle(uid, { t: "back" });
          uid === apart ? takeBack(laidOut.length) : putAside(uid, seenAt(uid));
          return true;
        }
        if (!ordered || at < 0) return uid === apart;
        lay(movedTo(laidOut, idOf(uid!), Math.max(0, Math.min(laidOut.length - 1, at + way[0]))));
        return true;
      }
      if (up !== null) return focusPlace(way);
      const i = cards.findIndex((c) => c.uid === focus);
      const next = i < 0 ? undefined : cards[i + way[0] + way[1]];
      if (next === undefined) return false;
      control(next.uid)?.focus();
      return true;
    },
  };
  const latest = useRef(now);
  useLayoutEffect(() => {
    latest.current = now;
  });
  useLayoutEffect(() => takeHandKeys((e) => latest.current.key(e)), []);
  useLayoutEffect(() => takeLayBack(() => latest.current.laysBack()), []);
  // A card a click of the mouse took up goes on with the mouse, no button held (the owner's wish for every hand, 2026-12-24),
  // for as long as the page has it up. A finger's tap and a key leave it raised in its place.
  useLayoutEffect(() => {
    const was = carrying.current, now = clicked.current;
    clicked.current = null;
    withMouse.current = was !== null;
    if (was !== null && was.uid !== up?.uid) ends(cardAt(was.uid) !== null);
    if (up === null || now?.uid !== up.uid) return;
    const from = designPoint(now.at.clientX, now.at.clientY), aimed = aims(up), reach = aimed ? SEAM : nearMiss(now.card);
    // It is over nothing as near as this to the click that took it up, so the second of two quick ones never plays it (`CLICK`).
    const over = (x: number, y: number): string | null => {
      const on = Math.hypot(x - from.x, y - from.y) < CLICK.near ? null : latest.current.under(now.uid, x, y, null, reach, { x, y });
      return on === null || latest.current.onControl(now.uid, on, { x, y }) ? null : on;
    };
    carrying.current = { uid: now.uid, stop: carry({ uid: now.uid, from: "hand", card: now.card, at: now.at, aims: aimed, over, onLost: () => latest.current.lost(now.uid) }) };
  }, [up?.uid]);
  useLayoutEffect(() => () => ends(false), []);
  // What opens over the page puts it back.
  useEffect(() => void (shell.drawer !== null && carrying.current !== null && cancelDrags()), [shell.drawer]);
  // A press on a control of the page is that control's (page-controls.ts). Any other click lets a card go that goes with the
  // mouse, wherever on the page; one on the hand is its own cards'. A click is heard before what lies there, and after what lets
  // a press go by (app/App.tsx). The keys, a finger and a script find the card up in its place.
  const someUp = up !== null;
  useLayoutEffect(() => {
    if (!someUp) return;
    const page = document.getElementById("root") ?? document.body;
    const click = (e: globalThis.MouseEvent): void => {
      const on = e.target instanceof Element ? e.target : null;
      if (e.detail === 0) return void (on?.closest("[data-spot]") != null && ends(false));
      if (e.defaultPrevented || e.cancelBubble || latest.current.blocked) return;
      if (pageControl(on) !== null) return latest.current.laysBack();
      // A finger's tap on nothing puts it back too. Regression (a newcomer on a phone, 2026-12-27): they tapped the open ground twice, and nothing on the page said how one lets go of a card.
      if (!goesByItself() && inputKind() === "touch" && on !== null && on.closest(`${OF_THE_ROW}, [data-hand], [data-tip]`) === null) return latest.current.laysBack();
      if (!goesByItself() || (on?.closest(OF_THE_ROW) != null && !latest.current.overRow())) return;
      e.preventDefault();
      e.stopPropagation();
      latest.current.click(e);
    };
    // A browser tells of no click on a control that is shut, so the mouse's press is let go there as a click anywhere else is.
    // Regression (2026-12-24): with a card carried, a click on UNDO with nothing to undo did nothing, and the card stayed with the mouse.
    const onShut = (e: PointerEvent): void => {
      const on = e.target instanceof Element ? pageControl(e.target) : null;
      if (e.pointerType === "mouse" && e.button === 0 && goesByItself() && !latest.current.blocked && on?.hasAttribute("disabled") === true) latest.current.laysBack();
    };
    const other = (e: PointerEvent): void => void (e.pointerType !== "mouse" && ends(false));
    page.addEventListener("click", click, { capture: true });
    window.addEventListener("pointerup", onShut, { capture: true });
    window.addEventListener("pointerdown", other, { capture: true });
    return () => {
      page.removeEventListener("click", click, { capture: true });
      window.removeEventListener("pointerup", onShut, { capture: true });
      window.removeEventListener("pointerdown", other, { capture: true });
    };
  }, [someUp]);
  const [holes, setHoles] = useState<string | undefined>(undefined);
  useLayoutEffect(() => {
    controls.current = held === null ? [] : controlsOnPage();
    const o = designRect(root.current), { rect } = props.table;
    setHoles(held === null ? undefined : holesIn({ ...rect, x: rect.x + o.x, y: rect.y + o.y }, controls.current));
  });
  useLayoutEffect(() => () => handNow.set(null), []);

  // What leaves the page under the pointer or with the focus says no leave of its own. Regression (2026-12-22): a foe
  // pressed to play a card stood lit, as if aimed at, for the next card picked up.
  useLayoutEffect(() => {
    if (cardAt(focus) === null) setFocus(null);
    // Nor does a card's control that has become another as its ways did (`CardControl`): the card has the focus still. Regression
    // (2026-12-24): the keys went on from nowhere, and the card stood up under no pointer for the rest of a fight.
    else if (document.activeElement === document.body) {
      focusQuietly(control(focus!));
      if (document.activeElement === document.body) setFocus(null);
    }
    if (cardAt(pinned) === null) setPinned(null);
    if (!spots.some((s) => s.id === pointed)) setPointed(null);
    // Regression (ask pelagic2, 2026-12-22): a card played kept its marks, so undone and dragged out once more it was played
    // at once with the old ones.
    setMarks(standing(marks, upWas.current, props.up, cardAt(marks.uid) !== null));
  });
  const holding = held === null ? null : outcome(held, spots, dragged ? dragOver : pointed, { up: props.up === held.uid, marked }, dragged);
  const said: HandNow | null = held !== null && holding !== null ? { uid: held.uid, by: dragged ? "drag" : "up", ...(carries ? { carried: true } : {}), ...holding, marked } : cardAt(readUid) === null ? null : { uid: readUid!, by: "read", over: null, key: null, marked: [], ...(readUid === back && finger === null && kept.on === null ? { back: true } : {}) };
  useLayoutEffect(() => handNow.set(said));

  // What a sign of the corner opens lies over the page, which stands under it as it was.
  useLayoutEffect(() => {
    if (pinned === null) return;
    const off = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || e.target.closest(`[data-hand-card="${pinned}"], [data-own-look], [data-region="corner"]`) === null) setPinned(null);
    };
    window.addEventListener("pointerdown", off, { capture: true });
    return () => window.removeEventListener("pointerdown", off, { capture: true });
  }, [pinned]);

  // A card lifted has its own words where it goes.
  useLayoutEffect(() => {
    if (dragged) refusals.clear();
  }, [dragged]);
  // One that can go nowhere says so as it leaves the row.
  const cantLeave = dragged && !hasPlace(held!) && dragOver === TABLE;
  useLayoutEffect(() => {
    const at = drags.get();
    if (cantLeave && at !== null) latest.current.cantGo(held!, at.at ?? at);
  }, [cantLeave]);
  // Held at the end of a row that scrolls, it has the row go on.
  const rolls = to !== null && scrolls;
  useEffect(() => {
    if (!rolls) return;
    let next = requestAnimationFrame(function on() {
      const [held, el] = [drags.get(), zone.current];
      next = requestAnimationFrame(on);
      if (held === null || el === null) return;
      const x = held.x - designRect(el).x, was = el.scrollLeft;
      if (x < MORE_W) el.scrollLeft -= ROLLS;
      else if (x > row.w - MORE_W) el.scrollLeft += ROLLS;
      if (el.scrollLeft !== was) drags.set({ ...held });
    });
    return () => cancelAnimationFrame(next);
  }, [rolls, row.w]);

  useLayoutEffect(() => {
    if (toPlaces.current && up !== null && focusPlace(null)) toPlaces.current = false;
    // Put back by the keys while a place had them: the card has them again.
    if (up === null && upWas.current !== null && !withMouse.current && inputKind() === "keys") {
      if (document.activeElement === document.body) focusQuietly(control(upWas.current));
      setBack(upWas.current);
    }
    upWas.current = props.up;
  }, [props.up]);

  /** Whose place it is at `x` across the row, for a mouse that is on this card there (use-row.ts `whose`): this one's, where another is still to land. */
  const whose = (uid: number, x: number): number => ((there) => (inFlight(there) ? uid : there))(kept.whose(uid, x));
  /** Across the row, from its left end, where a pointer is. */
  const across = (e: { readonly clientX: number; readonly clientY: number }): number => designPoint(e.clientX, e.clientY).x - designRect(zone.current).x + (zone.current?.scrollLeft ?? 0);
  /**
   * The mouse has moved on a card: the one whose place that is is read. One come to where it is seen beside a raised card is
   * read there, and what stands over the row of a raised card is that card's as far as it reaches.
   */
  const point = (i: number) => (e: Press<HTMLDivElement>): void => {
    if (e.pointerType !== "mouse" || !moved(e) || drag !== null || (ownLook && !beside)) return;
    setOnSide(spotAt(i) === beyond);
    if (spotAt(i) === beyond) return kept.left();
    const [uid, x] = [cards[i]!.uid, across(e)];
    if (solid) kept.reads(uid, x, -aside(i));
    else kept.reads(e.target instanceof Element && e.target.closest("[data-raised]") !== null ? uid : whose(uid, x), x);
  };
  /**
   * The card a press of the mouse on this one's face is for: the one whose place that is, as a move there reads it (`point`).
   * Regression (2026-12-24): after two quick moves along the hand the press came before the page was drawn again. The face
   * of the card read before still lay over its neighbour's place, and that card was lifted.
   *
   * Its own, while it is still on its way to its place: that is the card he sees there. Regression (a newcomer on Hard,
   * 2026-12-24): as drawn cards came in the row closed up under the pointer, and a drag of Night Watch took the card whose
   * place it stood over by then: another one, or an attack the open sea does not take.
   */
  const placed = (card: HandCard, e: { readonly target: EventTarget | null; readonly clientX: number; readonly clientY: number; readonly pointerType: string }): HandCard => {
    if (e.pointerType !== "mouse" || solid || drag !== null || (ownLook && !beside) || (e.target instanceof Element && e.target.closest("[data-raised]") !== null) || glides(card.uid)) return card;
    const uid = whose(card.uid, across(e));
    return cards.find((c) => c.uid === uid) ?? card;
  };
  /** The card a press or its click is for: the one it came down on as the hand lay then (`cameOn`). */
  const meant = (card: HandCard, e: Parameters<typeof placed>[1]): HandCard => {
    const on = pressedOn(e);
    return (on === null ? undefined : cards.find((c) => c.uid === on.uid)) ?? placed(card, e);
  };
  const leave = (e: Press<HTMLDivElement>): void => {
    if (e.pointerType !== "mouse" || drag !== null || (reads !== null && !moved(e))) return;
    setOnSide(false);
    kept.left();
  };
  // Where what was under the mouse has left the page the browser says no leave, and where that has only moved from under it
  // none is meant: the next move elsewhere on the page is one.
  const reading = useRef(kept);
  useLayoutEffect(() => {
    reading.current = kept;
  });
  const keeps = kept.line !== null && drag === null;
  useEffect(() => {
    if (!keeps) return;
    const gone = (e: PointerEvent): void => {
      const at = e.target instanceof Element ? e.target : null;
      if (e.pointerType === "mouse" && moved(e) && at !== null && zone.current?.contains(at) !== true && at.closest("[data-raised]") === null) reading.current.left();
    };
    window.addEventListener("pointermove", gone, { capture: true, passive: true });
    return () => window.removeEventListener("pointermove", gone, { capture: true });
  }, [keeps]);
  // A card taken off the row by the pointer is read no more, and the row is laid anew at once. One that is aimed stands as
  // it was taken up until it is let go.
  useLayoutEffect(() => {
    if (drag !== null) setOnSide(false);
    if (drag !== null && aimed === null) reading.current.left(true);
    if (aimed === null) return;
    return () => {
      taken.current = null;
      reading.current.left(true);
    };
  }, [drag, aimed]);
  useLayoutEffect(() => {
    if (aimed === null) return;
    if (stood === null || stood.raised !== raised) taken.current = { uid: aimed, of: laid, stand, raised };
    // Played, it goes from there.
    drags.standsAt(seenAt(aimed));
  });

  /** Where a card is held as it is lifted by a press at this point: off its raised picture at the size it has in the row, where the picture was; else by its face as it is seen. */
  const holdOf = (card: HandCard, e: { readonly clientX: number; readonly clientY: number }, large: HTMLElement | null): Rect => {
    const s = spotAt(cards.indexOf(card)), p = designPoint(e.clientX, e.clientY), on = pressedOn(e);
    if (on !== null && on.uid === card.uid) return on.hold;
    if (large === null || s === undefined || props.ghost !== undefined) return asLifted(card, p, designRect(typeof props.ghost === "function" && large !== null ? large : faceEl(card.uid)));
    const from = designRect(large);
    return { x: p.x - ((p.x - from.x) / from.w) * s.w, y: p.y - ((p.y - from.y) / from.h) * s.h, w: s.w, h: s.h };
  };
  /** The cards that are in their places. */
  const landed = (): readonly HTMLElement[] => [...(root.current?.querySelectorAll<HTMLElement>("[data-hand-card]") ?? [])].filter((c) => !inFlight(Number(c.dataset["handCard"])));
  useLayoutEffect(() => {
    cameOn.current = (uid, e, also) => {
      const on = cardAt(uid);
      if (on === null) return null;
      const card = placed(on, e);
      // Where its face is not yet, or no more, it is held as if it lay there.
      return { uid: card.uid, x: e.clientX, y: e.clientY, hold: also ?? holdOf(card, e, raisedEl(card.uid)) };
    };
  });
  const press = (pressed: HandCard, bare = false) => (e: Press<HTMLDivElement>) => {
    const card = meant(pressed, e);
    const large = raisedEl(card.uid);
    // It is aimed from where it stands under the press, wherever the row would have it as the pointer goes.
    taken.current = aims(card) ? { uid: card.uid, of: laid, stand, raised: cards[raisedAt]?.uid === card.uid ? raised : null } : null;
    const lifted = (): void => void ((card.answer === undefined || lifts(card)) && lift(card.uid, card === pressed && !bare ? e.nativeEvent : pressFor(e.nativeEvent), holdOf(card, e, large)));
    if (e.pointerType === "mouse" || !e.isPrimary || large !== null) return lifted();
    // Asked before the drag at each of the finger's moves: one that comes after the hold's time is no drag.
    readByFinger({
      event: e.nativeEvent,
      uid: card.uid,
      onHold: ownLook,
      under: (x, y) => {
        const all = landed().map((c) => {
          const { left, top, bottom } = c.getBoundingClientRect();
          return { uid: Number(c.dataset["handCard"]), left, top, bottom };
        });
        const row = rowAt(all, y);
        return (row.filter((c) => c.left <= x).at(-1) ?? row[0])?.uid ?? null;
      },
      row: () => zone.current!.getBoundingClientRect(),
      read: setFinger,
      lift: (uid, at) => latest.current.lift(uid, at),
    });
    lifted();
  };
  const pressLook = (card: HandCard) => (e: Press<HTMLDivElement>) => lift(card.uid, e.nativeEvent, holdOf(card, e, e.currentTarget));
  /** A press on the arrow at the row's end: let go there it rolls the row on; a finger that goes on from it slides the row, or lifts the card under it, as anywhere in the row. */
  const pressMore = (e: Press<HTMLDivElement>) => {
    const on = landed().filter((c) => {
      const { left, right } = c.getBoundingClientRect();
      return left <= e.clientX && e.clientX < right;
    }).at(-1);
    const card = on === undefined ? null : cardAt(Number(on.dataset["handCard"]));
    if (on === undefined || card === null) return;
    const { button, isPrimary, pointerId, pointerType, clientX, clientY } = e.nativeEvent;
    lift(card.uid, { button, isPrimary, pointerId, pointerType, clientX, clientY, target: on }, holdOf(card, e, null));
  };
  /** The row goes on that way by what it shows, less one card. */
  const roll = (side: "left" | "right") => () => {
    const by = Math.max(1, row.w - Math.max(...stand.map((s) => s.w)));
    zone.current?.scrollBy({ left: side === "left" ? -by : by, behavior: still ? "instant" : "smooth" });
  };
  const click = (pressed: HandCard) => (e: MouseEvent) => {
    // A key's click has no place of its own. One the page makes for a press (`clickFor`) does not say what made it.
    const by = (e.nativeEvent as Partial<PointerEvent>).pointerType || (inputKind() === "touch" ? "touch" : "mouse");
    const card = e.detail === 0 ? pressed : meant(pressed, { target: e.target, clientX: e.clientX, clientY: e.clientY, pointerType: by });
    if (card.answer !== undefined) {
      // The row closes up as the card leaves it. Regression (2026-12-22): a double press to pick one card of two picked
      // the next one too, which had come under the pointer between the presses.
      const first = lastPress();
      if (e.detail !== 0 && first !== null) swallowAgain(first);
      if (e.detail !== 0 && card.answer === null) refuse(card.why ?? "It can't be chosen now.", designPoint(e.clientX, e.clientY));
      return;
    }
    if (e.detail !== 0) {
      const reads = !lifts(card) && (ownLook || input === "touch") && pinned !== card.uid;
      if (by === "mouse" && props.up !== card.uid) clicked.current = { uid: card.uid, at: { clientX: e.clientX, clientY: e.clientY }, card: holdOf(card, e, raisedEl(card.uid)) };
      settle(card.uid, pressCard(card, props.up === card.uid) ?? { t: "back" });
      // A game that did not take it up has let the click go by.
      setTimeout(() => (clicked.current = null));
      if (reads) setPinned(card.uid);
    } else if (oneKey(card) === null) enter(card);
  };

  /**
   * A pointer's press gives nothing here the keyboard's focus, and takes it from what had it, so Enter is only ever for a card
   * that is up or one the keys went to. It is taken once the press is over, its click with it: a card the keys had raised goes
   * back then, and the row closing up under the finger would give the click to another card, or to none.
   */
  const keepKeys = (e: MouseEvent) => {
    e.preventDefault();
    const had = document.activeElement;
    if (had instanceof HTMLElement) window.addEventListener("mouseup", () => void setTimeout(() => had === document.activeElement && had.blur()), { once: true, capture: true });
  };
  /**
   * Space presses a card, and so never spends one, nor any other control here: it is also the key that skips an animation,
   * and comes a moment after it as often as not (app/keys.ts takes it while one plays).
   */
  const space = (e: KeyPress) => {
    if (e.key !== " " || store.getSnapshot().shell.busy) return;
    e.preventDefault();
    const card = e.target instanceof Element ? cardAt(Number(e.target.closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"] ?? Number.NaN)) : null;
    if (e.repeat || card === null || card.answer !== undefined) return;
    settle(card.uid, pressCard(card, props.up === card.uid));
  };

  const least = props.least ?? 14;
  const page: Rect = { x: 0, y: 0, w: Math.max(props.table.rect.x + props.table.rect.w, row.x + row.w), h: row.y + row.h };
  const playable = (c: HandCard) => (c.answer !== undefined ? c.answer !== null : c.waits === true || plays(c));
  /** The mark of a card that can't be played now, or not be chosen where one is asked for. Regression (a player, 2026-12-27): asked for three to send he pressed one that cannot go, twice; it was as bright as the one beside it, and no word came. */
  const cant = (c: HandCard): "true" | undefined => (playable(c) ? undefined : "true");
  const state = (c: HandCard): CardState => ({ playable: playable(c), up: stands(c.uid), picked: c.picked === true });
  /** The whole card in a box of this size, whatever the row shows of it. */
  const wholeIn = (face: CardFace, w: number, h: number, how: Pick<Parameters<typeof Card>[0], "kindWord" | "wordsFirst">): ReactNode => {
    const s = w < HELD_WHOLE ? Math.min(w / SMALL_WHOLE.w, h / SMALL_WHOLE.h) : 1, at = s === 1 ? { w, h } : SMALL_WHOLE;
    const card = <Card face={face} w={at.w} h={at.h} {...how} textLeast={least} nameLeast={least} />;
    return s === 1 ? card : <div style={{ position: "absolute", left: (w - at.w * s) / 2, top: (h - at.h * s) / 2, width: at.w, height: at.h, transform: `scale(${s})`, transformOrigin: "0 0" }}>{card}</div>;
  };
  /** `says`: whether its marked words explain themselves there, which a raised card's do on the raised one. */
  const faceIn = (c: HandCard, s: HandSpot, says: boolean): ReactNode =>
    props.draw?.(c, s, state(c)) ??
    (s.narrow ? (
      <NarrowFace face={c.face} w={s.w} h={s.h} inSight={s.inSight} zone="hand" playable={playable(c)} selected={stands(c.uid) || c.picked === true} says={c.says} least={least}
        whole={(w, h) => wholeIn({ ...c.face, uid: -1 }, w, h, { kindWord: props.kindWord?.(c) ?? false, wordsFirst: props.wordsFirst })} />
    ) : (
      <Card face={c.face} w={s.w} h={s.h} zone="hand" playable={playable(c)} selected={stands(c.uid) || c.picked === true} kindWord={props.kindWord?.(c) ?? false} says={c.says} textLeast={least} wordsFirst={props.wordsFirst} nameLeast={least} tips={says} />
    ));

  /** One that is carried, or on its way home: as the game draws it, else its whole face, whatever the row showed of it, or its narrow one where it is held as small as that. */
  const carried = (face: CardFace, w: number, h: number): ReactNode => {
    const card = cardAt(face.uid), own = card === null ? null : (props.carries?.(card, w, h) ?? null);
    if (own !== null) return own;
    if ((w < HELD_WHOLE && stand.every((s) => w < s.w)) || props.draw !== undefined) return <NarrowFace face={face} w={w} h={h} inSight={w} playable />;
    return wholeIn(face, w, h, { kindWord: false });
  };

  /** What stands on a card's face, in the row and raised: the slash over a cost that can't be paid, the game's own mark. */
  const marksOn = (c: HandCard, narrow: boolean, w: number): ReactNode => (
    <>
      {props.draw === undefined && !drawnWhole && c.over === undefined && c.answer === undefined && !playable(c) && c.face.cost !== null && (
        <OnCard uid={c.uid}>
          <CantMark narrow={narrow} ink={props.cantInk ?? "var(--hot)"} />
        </OnCard>
      )}
      {c.over !== undefined && (
        <OnCard uid={c.uid}>
          <div data-over="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>{c.over(w)}</div>
        </OnCard>
      )}
    </>
  );
  /** A card raised beside the others, whole at this place of the page; `strip`: what answers for it in the row. */
  const raisedCard = (c: HandCard, rect: Rect, strip: Strip): ReactNode => {
    const own = typeof props.look === "function";
    // What refuses a press in its place refuses it here (ui/refused.ts, audio/touch.ts).
    const attrs = { "data-cant": cant(c), "aria-disabled": (c.answer === undefined ? !lifts(c) : c.answer === null) ? "true" : undefined };
    const drawn = (
      <RaisedCard key={c.uid} uid={c.uid} rect={rect} row={row.y + (spotAt(raisedAt)?.y ?? 0)} strip={strip} solid={solid} ringed={input === "keys" && focus === c.uid} through={c.answer === undefined} own={own} attrs={attrs}>
        {typeof props.look === "function" ? (
          props.look(c, state(c), close, rect, rectOf(c.uid))
        ) : (
          <>
            <Card face={{ ...c.face, uid: -1 }} w={rect.w} h={rect.h} zone="peek" playable={playable(c)} selected={props.up === c.uid || c.picked === true} kindWord={props.kindWord?.(c) ?? false} says={c.says} textLeast={15} nameLeast={15} tips />
            {marksOn(c, false, rect.w)}
          </>
        )}
      </RaisedCard>
    );
    return host === null ? drawn : createPortal(drawn, host);
  };

  /** The cards with their places, one after the other as they were laid: while one is held over the row none changes its place in the document. */
  const inTurn = cards.map((c, i) => [c, i] as const);
  if (to !== null) inTurn.sort(([a], [b]) => laidOut.indexOf(idOf(a.uid)) - laidOut.indexOf(idOf(b.uid)));

  /** Whether a card stands straight now, whatever its lean: it is pointed at, read, up, held or on its way home. */
  const straight = (uid: number): boolean => [reads, readUid, props.up, drag, home].includes(uid);

  // Where no raised card stands beside the others the card read is shown over the row, or as the game draws it in its own place.
  const lookCard = raised !== null ? null : cardAt(lookUid);
  const lookSpot = lookCard === null ? undefined : spotAt(cards.indexOf(lookCard));
  const looks = (s: HandSpot | undefined): boolean => beside || finger !== null || tapped !== null || ownLook || s?.narrow === true;
  const size = typeof props.look === "object" ? props.look : RAISED;
  const looked = lookCard === null || lookSpot === undefined || !looks(lookSpot) ? null : lookCard;
  const isHeld = looked !== null && looked.uid === held?.uid;
  // One that goes to the table leaves everybody who stands there in sight. Regression (a newcomer on a phone, 2026-12-27): a card that gives Block, taken up to be read, stood on the foe whose hits it is weighed against.
  const aimsAt = isHeld ? open.filter((s) => s.name !== TABLE).map((s) => s.rect) : [], clear = aimsAt.length > 0 ? aimsAt : (props.places ?? []).map((p) => p.rect);
  // Along the row, clear of what stands at its ends (the energy, the piles, END TURN), where the row is wide enough.
  const along: Rect = row.w >= size.w + 8 ? { ...page, x: row.x - 4, w: row.w + 8 } : page;
  // One small enough for the room over the row stands there and hides no card. Regression (a newcomer on a phone, 2026-12-27): with eight cards in the
  // row the large one stood in it, and nobody could get at the other seven.
  const overAll = phone && typeof props.look === "object" && size.h + 4 <= row.y - props.table.rect.y;
  const lookAt = looked === null || typeof props.look === "function" ? null : placeLook(rectOf(looked.uid), size, along, finger !== null || tapped !== null ? row.y - 8 : overAll ? row.y - 4 : row.y + row.h, clear, isHeld ? Number.POSITIVE_INFINITY : size.w * 0.7);
  const lookRect = lookAt !== null && looked!.uid === toldByFinger ? besideNote(lookAt, page) : lookAt;
  /** Whether a card is drawn large now, its words whole, by the hand itself: what a game draws in its place says what it likes. */
  const isLarge = (uid: number): boolean => typeof props.look !== "function" && uid === (raised !== null ? cards[raisedAt]!.uid : looked?.uid);
  const raisedRect: Rect | null = raised === null ? null : { ...raised.rect, x: row.x + raised.rect.x, y: row.y + raised.rect.y };
  // One that goes with the mouse is told what to do next too while that rests over the row. Regression (a new player, 2026-12-27): their
  // mouse stood still after the press, and the energy went down with nothing to say whether the card had been played.
  const restsThere = up !== null && carries && dragOver === null;
  // Over the card that is up, as it is seen: none while another one is raised beside it. One in the air has its own (DragLayer).
  const hintOver = up === null || (dragged && !(restsThere && aimed !== null)) ? null : raisedRect !== null ? (raisedIsUp ? raisedRect : null) : lookRect !== null && looked?.uid === up.uid ? lookRect : { ...rectOf(up.uid), y: rectOf(up.uid).y - outBy };
  /** What to do next with it, moved along to leave the table's places in sight (`hintClear`). Regression (a player's look, 2026-12-24): it stood on the health of the foe behind the card. */
  const next = side?.line !== undefined && pointed === side.name ? side.line : (up?.next ?? whereItGoes(input, onlySaid(open)));
  const lineOver = (card: Rect, off: number): ReactNode => {
    const lies = placeLook(card, hintSize(next), page, card.y - off, (props.places ?? []).map((p) => p.rect), card.w / 2);
    if (props.hintClear === true && (props.places ?? []).some((p) => meets(lies, p.rect))) return null;
    return (
      <div data-where-it-goes={carries ? "rests" : ""} data-words="prompt" style={{ ...at(lies), zIndex: `calc(var(${carries ? "--z-flight" : "--z-live"}) + 3)`, display: "grid", placeItems: "center" }}>
        <span style={{ padding: "0 9px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--focus)", borderRadius: "var(--radius)", fontSize: 15, lineHeight: "22px", whiteSpace: "nowrap" }}>{next}</span>
      </div>
    );
  };
  const pad = scrolls ? SCROLL_PAD : 0;
  const readMore = (): void => {
    const el = zone.current;
    const next: More = el === null || !scrolls ? { left: false, right: false } : { left: el.scrollLeft > 1, right: el.scrollLeft < el.scrollWidth - el.clientWidth - 1 };
    setMore((was) => (was.left === next.left && was.right === next.right ? was : next));
  };
  useLayoutEffect(readMore);
  const close = () => settle(props.up ?? -1, { t: "back" });
  /** How the faces go aside and back, at the player's speed; at once where nothing moves. */
  const moves = movesOf(store.game.handMoves, shell.settings);
  const goes = moves === null ? undefined : `translate ${raised === null ? moves.back : moves.grows}ms cubic-bezier(.2, .7, .2, 1)`;
  const by = (i: number): CSSProperties => ({ ...(aside(i) === 0 ? {} : { translate: `${aside(i)}px 0px` }), ...(goes === undefined ? {} : { transition: goes }) });
  const lit = held === null ? null : aimedSpot(held, spots, dragged ? dragOver : pointed, dragged);
  /** The place under the mouse or the keys, or no longer. A press puts the page's focus where the mouse is already: that is no key's choice. */
  const pointsAt = (id: string, on: boolean, mouse: Point | null): void => {
    // A place the keys go to is the one that is lit and played: the card goes with the mouse no more.
    if (on && mouse === null && inputKind() === "keys") ends(false);
    setPointed((p) => (on ? id : p === id ? null : p));
    if (on && (mouse !== null || pointed !== id)) setMouseAt(mouse);
  };
  /** Where a card that is up or aimed is seen, on the page. */
  const seenAt = (uid: number): Rect => {
    if (raisedRect !== null && cards[raisedAt]?.uid === uid) return raisedRect;
    const r = rectOf(uid);
    return { ...r, x: r.x - (zone.current?.scrollLeft ?? 0), y: r.y - (stands(uid) ? outBy : 0) };
  };
  // A card that is up and waits for a press shows its arrow to the pointer while that is on a place, or standing still to the
  // one the keys are on, and none over the open table: it would lie across the page while somebody only reads there.
  const points = aimed ?? (!dragged && up !== null && aims(up) && lit?.does.t === "play" && lit.name !== TABLE ? up.uid : null);
  const ask = props.askAt ?? { x: row.x, y: row.y - ASK_H - 12, w: row.w };
  /** Over a place that takes no card: a press there says why and goes no further (`dropCard` for one let go there). */
  const refusal = (name: string, rect: Rect, why: string): ReactNode => (
    <div
      key={`no:${name}`}
      data-refuses={name}
      aria-hidden="true"
      onClick={(e) => {
        if (name === TABLE) settle(held!.uid, { t: "back" });
        refuse(why, designPoint(e.clientX, e.clientY));
      }}
      style={{ ...at(rect), pointerEvents: "auto", zIndex: 1, ...(name === TABLE ? { clipPath: holes } : {}) }}
    />
  );

  const arrow = (): ReactNode => {
    if (points === null || props.arrow?.in === null) return null;
    const card = seenAt(points), from: Point = { x: card.x + card.w / 2, y: card.y };
    /** Its point on a place that takes the card, chosen with no drag: under what is said of the blow there, or in the middle. */
    const on = (over: string): Point | null => {
      const s = spots.find((x) => x.id === over);
      if (s === undefined || s.does.t === "shut" || s.name === TABLE) return null;
      const said = s.id === s.name ? s.told : undefined;
      return said === undefined ? { x: s.rect.x + s.rect.w / 2, y: s.rect.y + s.rect.h / 2 } : { x: said.x + said.w / 2, y: said.y + said.h + BESIDE };
    };
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
        <AimLayer uid={points} from={from} on={on} rests={aimed === null ? (lit?.id ?? null) : null} mouse={mouseAt} small={phone} inks={props.arrow ?? {}} {...(props.arrow?.in === undefined ? {} : { under: props.arrow.in })} />
      </div>
    );
  };

  return (
    <div ref={root} data-hand="" data-dragged={!dragged ? undefined : carries ? "by-click" : ""} onMouseDown={keepKeys} onKeyDown={space} onKeyUp={(e) => e.key === " " && e.preventDefault()} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div data-drop={TABLE} aria-hidden="true" style={at(props.table.rect)} />
      {(props.places ?? []).map((p) => (
        <div key={p.name} data-drop={p.name} aria-hidden="true" style={at(p.rect)} />
      ))}
      {held !== null && (
        // A card picked up is played as fast as the player can press, in a game that has new controls wait (ui/settle.ts).
        <div data-at-once="" style={{ position: "absolute", inset: 0, zIndex: props.layer ?? "calc(var(--z-live) + 1)" }}>
          {!dragged && held.why !== undefined && !open.some((s) => s.name === TABLE) && refusal(TABLE, props.table.rect, held.why)}
          {props.mark !== undefined && open.map((s) => (
            <div key={`mark:${s.id}`} data-mark={s.name} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {props.mark!(s.name, lit?.id === s.id || (s.does.t === "mark" && s.does.marked), lit !== null)}
            </div>
          ))}
          {/* In the places' own order, the last over the first. Regression (ask pelagic2, 2026-12-23): what refuses a press on a
              place that is shut lay under the open table's control, and the press there played the card on the table. */}
          {spots.map((s) =>
            s.does.t === "shut" ? (
              dragged ? null : refusal(s.name, s.rect, s.does.word)
            ) : dragged && !carries ? (
              <div key={s.id} data-play-ring={s.id} aria-hidden="true" style={{ ...at(s.rect), display: "grid", placeItems: "center", ...ringAt(props, s.name, lit?.id === s.id || (s.does.t === "mark" && s.does.marked)) }}>
                {spotWords(s)}
              </div>
            ) : (
              <SpotControl key={s.id} spot={s} card={held} lit={lit?.id === s.id} look={props} clip={s.name === TABLE ? holes : undefined} onPress={() => settle(held.uid, pressSpot(held, s, marked))} onAt={(on, mouse) => pointsAt(s.id, on, mouse)} />
            ),
          )}
        </div>
      )}
      {side !== undefined && <div data-side={side.name} data-drop={side.name} data-empty={beyond === null ? "" : undefined} style={at(side.rect)}>{beyond === null && side.empty}</div>}
      <div ref={zone} data-zone="hand" data-goes-aside={beside ? (reads === null ? "" : "read") : undefined} onScroll={readMore} onPointerLeave={leave} style={{ ...at({ ...row, y: row.y - pad, h: row.h + pad + (scrolls ? SCROLL_FOOT : 0) }), isolation: "isolate", ...(scrolls ? { overflowX: "auto", overflowY: "hidden", overscrollBehavior: "contain" } : {}) }}>
        {/* What stands over the row is the table's: only the row itself takes a finger between its cards. */}
        {scrolls && <div aria-hidden="true" style={{ position: "absolute", left: 0, top: pad, width: span, height: row.h, pointerEvents: "auto" }} />}
        {/* Under the cards the place each will have: while they glide there it answers between them, as the card it is of. At rest
            the card covers it, but for what it takes over its top edge (`HandProps.reach`). Regression (2026-12-24): for the 130 ms
            the row closed up a press there met nothing. */}
        {inTurn.flatMap(([c, i]) => alsoAt(i).map((s, n) => <div key={`also:${c.uid}:${n}`} data-also-of={c.uid} aria-hidden="true" onPointerDown={press(c, true)} onPointerMove={leave} onClick={(e) => ((on) => on !== null && clickFor(on, e))(control(c.uid))} style={{ position: "absolute", left: s.x, top: stand[i]!.y + pad, width: s.w, height: stand[i]!.h, pointerEvents: inFlight(c.uid) ? "none" : "auto", touchAction: "none" }} />))}
        {inTurn.map(([c, i]) => {
          const [s, hit] = [spotAt(i), hitAt(i)];
          return s === undefined || hit === undefined ? null : <div key={`place:${c.uid}`} data-place-of={c.uid} aria-hidden="true" onPointerDown={press(c, true)} onClick={(e) => ((on) => on !== null && clickFor(on, e))(control(c.uid))} style={{ position: "absolute", left: hit.x, top: s.y + pad - above, width: hit.w, height: s.h + above, pointerEvents: inFlight(c.uid) ? "none" : "auto", touchAction: scrolls && c.answer !== undefined ? PAN_X : "none" }} />;
        })}
        {inTurn.map(([c, i]) => {
          const [s, hit] = [spotAt(i), hitAt(i)];
          if (s === undefined || hit === undefined) return null;
          const isUp = props.up === c.uid, isRaised = i === raisedAt, out = stands(c.uid);
          // Its face answers for it where it is seen. While the pointer reads a card it is the places that answer, wherever the faces have gone or are on their way.
          const there = !inFlight(c.uid), live = there && (raised === null || (solid && !isRaised));
          const strip = Math.min(s.w, s.inSight);
          return (
            <div
              key={c.uid}
              data-hand-card={c.uid}
              data-up={isUp ? "" : undefined}
              // A press on it can be taken back, so it goes on through an explanation it closes (Tip.tsx).
              {...(c.answer === undefined ? { "data-tip-through": "" } : {})}
              // A tap reads it in the game's own look: no explanation opens over that.
              {...(ownLook ? { [TAP_WHOLE]: "" } : {})}
              data-cant={cant(c)}
              onPointerMove={point(i)}
              onFocus={(e) => {
                if (!e.target.matches(":focus-visible")) return;
                setFocus(c.uid);
                setBack(null);
                kept.left();
              }}
              onBlur={() => setFocus((f) => (f === c.uid ? null : f))}
              onPointerDown={press(c)}
              onClick={click(c)}
              style={{ position: "absolute", left: s.x, top: s.y + pad - (out ? outBy : 0), width: s.w, height: s.h, zIndex: i + 1, pointerEvents: "none", touchAction: scrolls && c.answer !== undefined ? PAN_X : "none", ...((drag === c.uid && aimed === null) || home === c.uid ? { opacity: 0.35 } : {}) }}
            >
              {/* A card that stands out of its row answers at its foot still: the press that took it up puts it back from the same point. */}
              <CardControl card={c} how={howSaid(c, wanted(c), isUp)} isUp={isUp} looked={looks(s)} large={isLarge(c.uid) ? () => largeEl(c.uid) : undefined} ringed={!isUp && !isRaised} by={() => raisedEl(c.uid)} box={{ left: hit.x - s.x, width: hit.w, height: s.h + (out && beside ? outBy : 0), pointerEvents: there ? "auto" : "none" }}>
                <div data-aside="" style={{ position: "absolute", left: s.x - hit.x, top: 0, width: s.w, height: s.h, pointerEvents: live ? "auto" : "none", ...by(i), ...((over) => (over > 0 ? { clipPath: `inset(-24px ${over}px -24px -24px)` } : {}))(isRaised ? s.w - strip : s.narrow && props.draw === undefined && i !== opens ? s.w - strip - UNDER : 0) }}>
                  <Leaning uid={c.uid} by={s.lean === undefined ? null : straight(c.uid) ? 0 : s.lean}>
                    {faceIn(c, s, !isRaised)}
                    {marksOn(c, s.narrow, strip)}
                  </Leaning>
                  {input === "keys" && !phone && props.digits !== false && placeOf(i) < HAND_KEYS.length && (
                    <OnCard uid={c.uid}>
                      <span data-hand-key={HAND_KEYS[placeOf(i)]} aria-hidden="true" className="display" style={{ position: "absolute", left: s.inSight / 2 - 11, top: -13, width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", fontSize: 15, lineHeight: 1 }}>
                        {HAND_KEYS[placeOf(i)]}
                      </span>
                    </OnCard>
                  )}
                </div>
                {isRaised && raisedRect !== null && raisedCard(c, raisedRect, { x: row.x + hit.x, w: hit.w })}
              </CardControl>
            </div>
          );
        })}
      </div>
      {beyond !== null && side?.sign !== undefined && held === null && home !== apart && !(raisedAt === last && raised !== null) && <div data-side-sign="" style={{ ...at(side.rect), pointerEvents: "none", zIndex: "calc(var(--z-live) + 1)" }}>{side.sign}</div>}
      {looked !== null && typeof props.look === "function" && <div data-own-look="" style={{ display: "contents", pointerEvents: "auto" }}>{props.look(looked, state(looked), close, null, rectOf(looked.uid))}</div>}
      {(["left", "right"] as const).map((side) => more[side] && (
        <div key={side} data-row-more={side} aria-hidden="true" onPointerDown={pressMore} onClick={roll(side)} style={{ position: "absolute", left: side === "left" ? row.x : row.x + row.w - MORE_W, top: row.y, width: MORE_W, height: row.h, display: "grid", alignItems: "center", justifyItems: side === "left" ? "start" : "end", padding: "0 2px", boxSizing: "border-box", pointerEvents: "auto", touchAction: "none", cursor: "pointer", zIndex: "var(--z-live)" }}>
          <span className="display" style={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", fontSize: 18, lineHeight: 1 }}>{side === "left" ? "\u2039" : "\u203a"}</span>
        </div>
      ))}
      {props.ask !== undefined && (
        <div role="status" data-region="choice" data-words="prompt" style={{ position: "absolute", left: ask.x, width: ask.w, top: ask.y, height: ASK_H, zIndex: "calc(var(--z-live) + 1)", display: "grid", placeItems: "center" }}>
          <span className="display" style={{ padding: "0 14px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--focus)", borderRadius: "var(--radius)", fontSize: 18, lineHeight: `${ASK_H - 2}px`, whiteSpace: "nowrap" }}>{props.ask}</span>
        </div>
      )}
      {looked !== null && lookRect !== null && (
        <Look key={looked.uid} card={looked} how={howSaid(looked, wanted(looked), props.up === looked.uid)} rect={lookRect} solid={props.up === looked.uid && finger === null} playable={playable(looked)} up={props.up === looked.uid} kindWord={props.kindWord?.(looked) ?? false} onPress={pressLook(looked)} onClick={close} />
      )}
      <div ref={setHost} style={{ display: "contents" }} />
      {/* What stands in the row is no place for a note while a card is raised over it: the note goes beside the card. */}
      {raised !== null && <div data-tip-clear="" aria-hidden="true" style={at(reachOf(row, stand))} />}
      {hintOver !== null && (!ownLook || beside) && lineOver(hintOver, input === "keys" && lookRect === null && raisedRect === null ? 16 : 6)}
      {arrow()}
      <DragLayer
        faceOf={(uid) => (uid === aimed ? null : (cardAt(uid)?.face ?? null))}
        // Seen through over a place, so it hides nothing of what it is about to be played on, nor of a control about to be pressed.
        clear={(over) => (overControl ? OVER_CONTROL : over === side?.name ? false : over !== null && over !== TABLE && seenThrough(props.heldOver?.(over)))}
        sizeAt={({ over }) => (over === null ? null : (props.heldOver?.(over) ?? null))}
        draw={carried}
        // Regression (a new player at a desk, 2026-12-28): it stood over the card's place in the row, and the card at the pointer hid it.
        over={restsThere && (!ownLook || beside) ? (card) => lineOver(card, 6) : undefined}
      />
      {dragged && lit?.does.t === "shut" && (
        <div data-shut={lit.name} aria-hidden="true" style={{ ...at(lit.rect), pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)", boxSizing: "border-box", border: "3px solid var(--ink)", borderRadius: 6, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
          <span className="display" style={{ marginTop: -14, padding: "1px 10px", borderRadius: 5, background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>{lit.does.word}</span>
        </div>
      )}
    </div>
  );
}
