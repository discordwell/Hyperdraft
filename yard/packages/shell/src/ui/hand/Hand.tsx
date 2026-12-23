// The hand of cards, for every game: the row, the look at one card, its places, the drag, the number keys and the
// questions a hand answers. The game says which cards it holds and where they can go (plays.ts), keeps which card is up in
// its own state (its slice drops it on Escape and on a turn's end), and draws the table; everything else is here.
//
// It is drawn once over the whole page, after the table: its box is the page's, so every rectangle it is given is the
// page's own, and it takes no pointer but on its cards and the places of the card that is up.

import type { CSSProperties, KeyboardEvent as KeyPress, PointerEvent as Press, MouseEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardFace, Rect } from "../../game.ts";
import { saysAttrs } from "../../page.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { inputKind, useInputKind } from "../../app/input.ts";
import { ActionButton, UiButton } from "../Button.tsx";
import { Card, useFlying } from "../card/Card.tsx";
import { lastPress, swallowAgain } from "../click.ts";
import type { HeldLook } from "../DragLayer.tsx";
import { DragLayer } from "../DragLayer.tsx";
import { designPoint, designRect, drags, startDrag } from "../drag.ts";
import { whereItGoes } from "./words.ts";
import { at } from "../place.ts";
import { OVER_FINGER, refusals } from "../refused.ts";
import type { TipProps, TipWords } from "../Tip.tsx";
import { TAP_WHOLE, TIP_HOVER_MS, focusQuietly, useTip } from "../Tip.tsx";
import { levelOf } from "../../stage/level.ts";
import { readByFinger, rowAt } from "./finger.ts";
import type { HandSpot } from "./lay.ts";
import { NarrowFace } from "./NarrowFace.tsx";
import type { HandKey, HandNow } from "./now.ts";
import { HAND_KEYS, handNow, takeHandKeys } from "./now.ts";
import type { HandCard, Marks, Place, Spot, Then } from "./plays.ts";
import { ARROWS, NO_MARKS, TABLE, aimedSpot, asksWhich, cardPlace, dropCard, enterCard, lifts, oneKey, onlySaid, outcome, placeThatWay, plays, pressCard, pressSpot, spotUnder, spotsOf, standing } from "./plays.ts";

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
   * this size, over the pointer or standing beside the place (DragLayer.tsx `HeldLook`); null where it is not drawn at all.
   * Absent: as it is, seen through.
   */
  readonly heldOver?: (place: string) => HeldLook | null;
  /** False where the digits are the game's own keys: they pick no card, and no card shows one. */
  readonly digits?: boolean;
  /** The question the hand is asked now ("Exhaust 2 cards"), said on the row's top edge: its cards answer it (`HandCard.answer`). */
  readonly ask?: ReactNode;
  /** What is asked where a card with several places is let go on the open table ("Which foe?"): it stays up. Absent: nothing is said there. */
  readonly which?: string;
  /** Where the question stands, where the row's top edge has something of the game's on it. */
  readonly askAt?: Pick<Rect, "x" | "y" | "w">;
  /** The look's size where it stands by its card; or the page's own drawing of the card read, in its own place (a phone's strip). */
  readonly look?: { readonly w: number; readonly h: number } | ((card: HandCard, state: CardState, close: () => void) => ReactNode);
  /** A game's own face for a card in the row; absent, the shell's card, or its narrow face. */
  readonly draw?: (card: HandCard, spot: HandSpot, state: CardState) => ReactNode;
  /** The least the words on a card in the row go down to, in px. Absent: 14, which a long rule keeps at the cost of the picture. */
  readonly least?: number;
  /** Whether they keep to it whatever it costs the picture (Card.tsx `wordsFirst`). */
  readonly wordsFirst?: boolean;
  /** The colour of the slash over the cost of a card that can't be played now. */
  readonly cantInk?: string;
  /** The size a card is dragged at, over the finger, where that is not its size in the row (a row of names). */
  readonly ghost?: { readonly w: number; readonly h: number };
  /** The kind's word on a whole face (Card.tsx `kindWord`). */
  readonly kindWord?: (card: HandCard) => boolean;
};

const LOOK = { w: 224, h: 306 } as const;
/** How far a picked card stands out of its row. */
const LIFT = 12;
const HINT = { w: 260, h: 24 } as const;
/** The question's line: between the foot of the plates and the number keys' badges on the cards' tops. */
const ASK_H = 28;
/** How far over a card's top the foot of what is said of it stands, clear of its number key's badge. */
const KEY_UP = 16;
/** How long a card held goes from the pointer to the place that keeps it still, and back (`heldOver`), in ms. */
const GLIDE_MS = 120;
/** How wide the press of the arrow at the end of a row that scrolls is. */
const MORE_W = 44;
/** What a row that scrolls leaves over its cards for one that stands out of it. */
const SCROLL_PAD = 6;
const BARE: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", letterSpacing: "normal", textAlign: "inherit", fontFamily: "var(--font-body)" };
const RING: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, boxSizing: "border-box", background: "transparent", borderWidth: 2, borderStyle: "dashed", borderColor: "var(--focus)", borderRadius: "var(--radius)" };
/** A place lit: its ring whole and its ground tinted; the open table by its ring alone, since a tint as large as the scene washes the scene out. */
const litRing = (place: string): CSSProperties => ({ borderStyle: "solid", ...(place === TABLE ? {} : { background: "color-mix(in srgb, var(--focus) 16%, transparent)" }) });

const ringAt = ({ ring, mark }: Pick<HandProps, "ring" | "mark">, place: string, lit: boolean): CSSProperties => {
  if (mark !== undefined) return { ...RING, border: "none" };
  const shone = lit ? litRing(place) : {};
  return typeof ring === "function" ? { ...RING, ...shone, ...ring(place, lit) } : { ...RING, ...ring, ...shone };
};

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

const draggedCard = (): number | null => {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.uid : null;
};
/** A card on its way home, let go where nothing took it. */
const goingHome = (): number | null => {
  const b = drags.getBack();
  return b !== null && b.from === "hand" && b.home !== null ? b.uid : null;
};
const draggedOver = (): string | null => {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.over : null;
};

/** Why a card can go nowhere, in the game's words where it has any. */
const cantSay = (card: HandCard): string => card.why ?? card.tip?.line ?? (card.face.cost === null ? "It can't be played." : "It can't be played now.");

/** What a card's control says it can do, or why it can do nothing. */
function howSaid(card: HandCard, places: readonly Place[], isUp: boolean): string {
  if (card.answer !== undefined) return card.answer === null ? "It can't be chosen now." : isUp ? "Press it again to play it." : "Press it to choose it.";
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
  return card.tip ?? { title: `${card.face.title}${card.face.upgraded ? "+" : ""}`, line: rule === null ? how : `${rule} ${how}` };
}

/** The narrowest a held card is drawn whole over a place that is smaller than the row's, in px: under it its words are too small to read, and it wears the narrow face (2026-12-23). */
const HELD_WHOLE = 118;

/** A tooltip that opens only when it is held (a finger's hold, a right click), never by pointing or by the focus. */
const onlyHeld = (tip: TipProps): TipProps => ({ ...tip, onPointerEnter: () => undefined, onPointerMove: (e) => e.pointerType !== "mouse" && tip.onPointerMove(e), onFocus: () => undefined });

/** One card's control: Enter plays a card with one way to go; a pointer's press is the row's (`Hand`), which never spends it. */
function CardControl(props: { readonly card: HandCard; readonly how: string; readonly isUp: boolean; readonly looked: boolean; readonly children: ReactNode }) {
  const { card } = props;
  const tip: TipProps = useTip(tipOf(card, props.how));
  // Where the look says the card's words, a tooltip beside it opens only for what the look does not say.
  // The same for a card whose game has nothing to say beside it.
  const quiet = card.tip?.line === "" || (props.looked && (card.answer !== undefined || (ruleOf(card) === null && plays(card)))) ? onlyHeld(tip) : tip;
  // A card that is up says so whatever a press on it does: the one a game plays by a second press is an answer by then.
  const attrs = { "data-fan": "hand", ...(props.isUp ? { "data-selected": "true" } : {}) };
  // The card's own outline says it is up.
  const face: CSSProperties = props.isUp ? { ...BARE, outline: "none" } : BARE;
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
 * The card read, drawn large by its place in the row. The card that is up is drawn here in its own right: a press puts it
 * back and a drag lifts it, as on the card itself. A card only read lets the pointer through to the row it stands over, so
 * the next card can be pointed at. Regression (2026-12-22, three games): the picture of a card that was up let every press
 * through, so pressing it to put the card back played it at the table behind its top, or picked up the card under its foot.
 */
function Look(props: { readonly card: HandCard; readonly how: string; readonly rect: Rect; readonly solid: boolean; readonly playable: boolean; readonly up: boolean; readonly kindWord: boolean; readonly onPress: (e: Press<HTMLDivElement>) => void; readonly onClick: () => void }) {
  const { card, rect } = props;
  const { tabIndex: _, ...tip } = onlyHeld(useTip(tipOf(card, props.how), { acts: true, focusable: false }));
  const own = {
    ...tip,
    onPointerDown: (e: Press<HTMLDivElement>) => {
      tip.onPointerDown(e);
      props.onPress(e);
    },
    onClick: props.onClick,
  };
  return (
    <div data-peek="" data-peek-of={card.uid} data-tip-clear="" aria-hidden="true" {...(props.solid ? own : {})} style={{ ...at(rect), zIndex: "calc(var(--z-live) + 2)", filter: "drop-shadow(0 6px 10px var(--ink))", ...(props.solid ? { pointerEvents: "auto", touchAction: "none", cursor: "pointer" } : {}) }}>
      <Card face={{ ...card.face, uid: -1 }} w={rect.w} h={rect.h} zone="peek" playable={props.playable} selected={props.up} kindWord={props.kindWord} textLeast={15} nameLeast={15} />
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
function SpotControl(props: { readonly spot: Spot; readonly card: HandCard; readonly lit: boolean; readonly look: Pick<HandProps, "ring" | "mark">; readonly onPress: () => void; readonly onAt: (on: boolean) => void }) {
  const { spot, card } = props;
  const marked = spot.does.t === "mark" && spot.does.marked;
  const press = useInputKind() === "touch" ? "Tap" : "Press";
  const said = spot.line ?? (spot.does.t === "mark" ? `${press} to ${marked ? "leave" : "add"} ${spot.says}${marked ? " out" : ""}.` : plays(card) ? `${press} to play ${card.face.title} on ${spot.says}.` : `${press} to give ${card.face.title} to ${spot.says}.`);
  const tip = useTip({ title: spot.says, line: said });
  const style: CSSProperties = { ...at(spot.rect), ...ringAt(props.look, spot.name, props.lit || marked), pointerEvents: "auto", cursor: "pointer", zIndex: 1 };
  const attrs = { "data-spot": spot.id, ...(spot.exact ? { "data-exact": "" } : {}), ...(marked ? { "data-marked": "true" } : {}), ...(spot.does.t === "play" && spot.does.claims !== undefined ? saysAttrs(spot.does.claims) : {}) };
  const words = spotWords(spot);
  // A key the list leaves out (some sets of a card of any number) is sent by a press as a drop there sends it.
  const legal = useSnap().legal;
  const key = "key" in spot.does && legal.some((l) => l.key === (spot.does as { key: string | null }).key) ? spot.does.key : null;
  const control = spot.name === TABLE ? "play-here" : spot.does.t === "mark" ? "mark" : spot.exact ? "lay-here" : "aim-at";
  return (
    // The card is played and its places are gone with the press: the second of two quick ones presses nothing that stood
    // under them. Regression (by finger, 2026-12-23): it opened the page of the foe the card was played on.
    <span style={{ display: "contents" }} onClickCapture={(e) => e.detail !== 0 && swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp })} onPointerEnter={() => props.onAt(true)} onPointerLeave={() => props.onAt(false)} onFocus={() => props.onAt(true)} onBlur={() => props.onAt(false)}>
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
  const { cards, row, spots: stand } = props;
  const store = useStore();
  /** The game's own face says itself that a card can't be played. */
  const drawnWhole = store.skin.card?.whole !== undefined;
  const { shell } = useSnap();
  const blocked = shell.replayKind === "other";
  const still = levelOf(shell.settings.motion) === "off";
  const phone = useForm() === "phone";
  const input = useInputKind();
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [finger, setFinger] = useState<number | null>(null);
  /** A card that can go nowhere, tapped, or slid where the game has a look of its own: read until the next press. */
  const [pinned, setPinned] = useState<number | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [more, setMore] = useState<More>({ left: false, right: false });
  const upWas = useRef<number | null>(null);
  const [marks, setMarks] = useState<Marks>(NO_MARKS);
  const drag = useSyncExternalStore(drags.subscribe, draggedCard, draggedCard);
  const dragOver = useSyncExternalStore(drags.subscribe, draggedOver, draggedOver);
  const home = useSyncExternalStore(drags.subscribe, goingHome, goingHome);

  const cardAt = (uid: number | null): HandCard | null => (uid === null ? null : (cards.find((c) => c.uid === uid) ?? null));
  const rectOf = (uid: number): Rect => {
    const s = stand[cards.findIndex((c) => c.uid === uid)];
    return s === undefined ? row : { x: row.x + s.x, y: row.y + s.y, w: s.inSight, h: s.h };
  };
  const wanted = (card: HandCard): readonly Place[] => {
    const names = new Set([...card.ways.map((w) => w.at), ...(card.any?.of ?? [])]);
    const inHand = cards.filter((c) => c.uid !== card.uid && names.has(cardPlace(c.uid))).map((c): Place => ({ name: cardPlace(c.uid), rect: rectOf(c.uid), says: c.face.title }));
    return [{ name: TABLE, ...props.table }, ...(props.places ?? []), ...inHand];
  };
  const up = cardAt(props.up);
  const held = cardAt(drag) ?? up;
  const markedOf = (uid: number): readonly string[] => (marks.uid === uid ? marks.marked : []);
  const marked = held === null ? [] : markedOf(held.uid);
  const spots = held === null ? [] : spotsOf(held, wanted(held), marked);
  /** The places that take it. */
  const open = spots.filter((s) => s.does.t !== "shut");
  const dragged = drag !== null && held !== null;

  const settle = (uid: number, then: Then | null): void => {
    if (then === null) return;
    if (then.t === "play") return void store.send({ kind: "act", key: then.key });
    setMarks(then.t === "up" ? { uid, marked: then.marked } : NO_MARKS);
    const next = then.t === "up" ? uid : null;
    setPinned(null);
    if (next !== props.up) props.onUp(next);
    if (then.t === "give") props.onGive?.(uid, then.at);
  };
  const cardEl = (uid: number): HTMLElement | null => root.current?.querySelector<HTMLElement>(`[data-hand-card="${uid}"]`) ?? null;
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
  const cant = (card: HandCard, at: { readonly x: number; readonly y: number }): void => (ownLook ? setPinned(card.uid) : refuse(cantSay(card), at));
  const placeEls = (): HTMLElement[] => [...(root.current?.querySelectorAll<HTMLElement>("[data-spot]") ?? [])];
  /** Gives the first of the card's places the focus, or, where one has it, the one that way. */
  const focusPlace = (way: readonly [dx: number, dy: number] | null): boolean => {
    const all = placeEls();
    if (all.length === 0) return false;
    const now = all.indexOf(document.activeElement as HTMLElement);
    // The plain play first: a card laid by an Enter too many is spent as surely as one played.
    const next = now < 0 || way === null ? Math.max(0, all.findIndex((el) => el.dataset["exact"] === undefined)) : (placeThatWay(all.map(designRect), now, way) ?? now);
    focusQuietly(all[next]!);
    return true;
  };

  /** Where a card stands as it is lifted: in its place, or, for a row of names, a card over the finger that hides none of it. */
  const inHand = (r: Rect): Rect => (props.ghost === undefined ? r : { x: r.x + r.w / 2 - props.ghost.w / 2, y: r.y - props.ghost.h - 8, ...props.ghost });
  const lift = (uid: number, event: Parameters<typeof startDrag>[0]["event"], card: Rect): void => {
    const held = cardAt(uid);
    startDrag({
      uid,
      from: "hand",
      event,
      card,
      away: true,
      blocked: () => latest.current.blocked,
      over: (x, y) => latest.current.under(uid, x, y),
      onDrop: (_, over, held) => latest.current.drop(uid, over, held),
      onLost: () => latest.current.lost(uid),
      ...(held !== null && !lifts(held) ? { refuse: (at) => latest.current.cant(held, at) } : {}),
    });
  };
  const now = {
    blocked,
    under: (uid: number, x: number, y: number): string | null => {
      const card = cardAt(uid);
      if (card === null) return null;
      const o = designRect(root.current);
      return spotUnder(spotsOf(card, wanted(card), markedOf(uid)), row, props.table.rect, x - o.x, y - o.y);
    },
    drop: (uid: number, over: string | null, at: { readonly x: number; readonly y: number }): "taken" | "none" => {
      const card = cardAt(uid);
      if (card === null) return "none";
      const m = markedOf(uid);
      const spots = spotsOf(card, wanted(card), m), then = dropCard(card, spots, over, { up: props.up === uid, marked: m });
      settle(uid, then);
      if (props.which !== undefined && asksWhich(spots, over, then)) refuse(props.which, at);
      if (then.t === "back" && then.why !== undefined) refuse(then.why, at);
      return then.t === "back" ? "none" : "taken";
    },
    lost: (uid: number) => settle(uid, { t: "back" }),
    cant,
    lift: (uid: number, e: PointerEvent) => {
      const card = cardAt(uid);
      const el = cardEl(uid);
      if (card === null || el === null) return;
      if (!lifts(card)) return cant(card, designPoint(e.clientX, e.clientY));
      const r = el.getBoundingClientRect();
      // Held as if it had been pressed under the finger, a little under its top.
      lift(uid, { button: 0, isPrimary: true, pointerId: e.pointerId, pointerType: e.pointerType, target: null, clientX: Math.max(r.left, Math.min(r.right, e.clientX)), clientY: r.top + r.height * 0.3 }, inHand(designRect(el)));
    },
    key: (e: HandKey): boolean => {
      const n = e.key.length === 1 && props.digits !== false ? HAND_KEYS.indexOf(e.key) : -1;
      if (n >= 0) {
        const card = cards[n];
        if (card === undefined) return false;
        pointAt(null);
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
        if (!lifts(card)) {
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
  useLayoutEffect(() => () => handNow.set(null), []);

  // The pointer and the keys each read the card they last went to: a key that goes to a card ends the pointer's reading,
  // and the pointer's next move on a card (never the page moving under it) begins it again.
  const ownLook = typeof props.look === "function";
  const readUid = finger ?? (ownLook ? null : hover) ?? focus ?? pinned;
  // What leaves the page under the pointer or with the focus says no leave of its own. Regression (2026-12-22): a foe
  // pressed to play a card stood lit, as if aimed at, for the next card picked up.
  useLayoutEffect(() => {
    if (cardAt(hover) === null) setHover(null);
    if (cardAt(focus) === null) setFocus(null);
    if (cardAt(pinned) === null) setPinned(null);
    if (!spots.some((s) => s.id === pointed)) setPointed(null);
    // Regression (ask pelagic2, 2026-12-22): a card played kept its marks, so undone and dragged out once more it was played
    // at once with the old ones.
    setMarks(standing(marks, upWas.current, props.up, cardAt(marks.uid) !== null));
  });
  const holding = held === null ? null : outcome(held, spots, dragged ? dragOver : pointed, { up: props.up === held.uid, marked }, dragged);
  const said: HandNow | null = held !== null && holding !== null ? { uid: held.uid, by: dragged ? "drag" : "up", ...holding, marked } : cardAt(readUid) === null ? null : { uid: readUid!, by: "read", over: null, key: null, marked: [] };
  useLayoutEffect(() => handNow.set(said));

  useLayoutEffect(() => {
    if (pinned === null) return;
    const off = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || e.target.closest(`[data-hand-card="${pinned}"], [data-own-look]`) === null) setPinned(null);
    };
    window.addEventListener("pointerdown", off, { capture: true });
    return () => window.removeEventListener("pointerdown", off, { capture: true });
  }, [pinned]);

  // A card lifted has its own words where it goes.
  useLayoutEffect(() => {
    if (dragged) refusals.clear();
  }, [dragged]);

  useLayoutEffect(() => {
    if (toPlaces.current && up !== null && focusPlace(null)) toPlaces.current = false;
    // Put back by the keys while a place had them: the card has them again.
    if (up === null && upWas.current !== null && inputKind() === "keys" && document.activeElement === document.body) focusQuietly(control(upWas.current));
    upWas.current = props.up;
  }, [props.up]);

  const rest = useRef<{ readonly uid: number; readonly timer: ReturnType<typeof setTimeout> } | null>(null);
  /**
   * The mouse is on this card of the row now, or on none. It is read at once; while another card is up it is read once the
   * mouse rests on it, so crossing the row to the picture of the card that is up leaves that picture where it is.
   */
  const pointAt = (uid: number | null): void => {
    if (uid !== null && rest.current?.uid === uid) return;
    if (rest.current !== null) clearTimeout(rest.current.timer);
    rest.current = null;
    if (uid === null || up === null || up.uid === uid) return setHover(uid);
    const timer = setTimeout(() => {
      rest.current = null;
      setHover(uid);
    }, TIP_HOVER_MS);
    rest.current = { uid, timer };
  };

  const press = (card: HandCard) => (e: Press<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (card.answer === undefined || lifts(card)) lift(card.uid, e.nativeEvent, inHand(designRect(el)));
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    readByFinger({
      event: e.nativeEvent,
      uid: card.uid,
      atOnce: ownLook,
      under: (x, y) => {
        const all = [...(root.current?.querySelectorAll<HTMLElement>("[data-hand-card]") ?? [])].map((c) => {
          const { left, top, bottom } = c.getBoundingClientRect();
          return { uid: Number(c.dataset["handCard"]), left, top, bottom };
        });
        const row = rowAt(all, y);
        return (row.filter((c) => c.left <= x).at(-1) ?? row[0])?.uid ?? null;
      },
      row: () => root.current!.querySelector('[data-zone="hand"]')!.getBoundingClientRect(),
      read: setFinger,
      lift: (uid, at) => latest.current.lift(uid, at),
    });
  };
  const pressLook = (card: HandCard) => (e: Press<HTMLDivElement>) => {
    const s = stand[cards.indexOf(card)];
    if (s === undefined) return;
    // Lifted off its picture, it is the size it has in the row, held where the picture was.
    const from = designRect(e.currentTarget);
    const p = designPoint(e.clientX, e.clientY);
    lift(card.uid, e.nativeEvent, { x: p.x - ((p.x - from.x) / from.w) * s.w, y: p.y - ((p.y - from.y) / from.h) * s.h, w: s.w, h: s.h });
  };
  /** A press on the arrow at the row's end: let go there it rolls the row on; a finger that goes on from it slides the row, or lifts the card under it, as anywhere in the row. */
  const pressMore = (e: Press<HTMLDivElement>) => {
    const card = [...(root.current?.querySelectorAll<HTMLElement>("[data-hand-card]") ?? [])].filter((c) => {
      const { left, right } = c.getBoundingClientRect();
      return left <= e.clientX && e.clientX < right;
    }).at(-1);
    if (card === undefined) return;
    const { button, isPrimary, pointerId, pointerType, clientX, clientY } = e.nativeEvent;
    lift(Number(card.dataset["handCard"]), { button, isPrimary, pointerId, pointerType, clientX, clientY, target: card }, inHand(designRect(card)));
  };
  /** The row goes on that way by what it shows, less one card. */
  const roll = (side: "left" | "right") => () => {
    const el = root.current?.querySelector('[data-zone="hand"]');
    const by = Math.max(1, row.w - Math.max(...stand.map((s) => s.w)));
    el?.scrollBy({ left: side === "left" ? -by : by, behavior: still ? "instant" : "smooth" });
  };
  const click = (card: HandCard) => (e: MouseEvent) => {
    if (card.answer !== undefined) {
      // The row closes up as the card leaves it. Regression (2026-12-22): a double press to pick one card of two picked
      // the next one too, which had come under the pointer between the presses.
      const first = lastPress();
      if (e.detail !== 0 && first !== null) swallowAgain(first);
      return;
    }
    if (e.detail !== 0) {
      const reads = !lifts(card) && (ownLook || input === "touch") && pinned !== card.uid;
      settle(card.uid, pressCard(card, props.up === card.uid) ?? { t: "back" });
      if (reads) setPinned(card.uid);
    } else if (oneKey(card) === null) enter(card);
  };

  /** A pointer's press gives nothing here the keyboard's focus, so Enter is only ever for a card that is up or one the keys went to. */
  const keepKeys = (e: MouseEvent) => {
    e.preventDefault();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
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
  const state = (c: HandCard): CardState => ({ playable: playable(c), up: props.up === c.uid, picked: c.picked === true });
  const faceIn = (c: HandCard, s: HandSpot): ReactNode =>
    props.draw?.(c, s, state(c)) ??
    (s.narrow ? (
      <NarrowFace face={c.face} w={s.w} h={s.h} inSight={s.inSight} zone="hand" playable={playable(c)} selected={props.up === c.uid || c.picked === true} says={c.says} />
    ) : (
      <Card face={c.face} w={s.w} h={s.h} zone="hand" playable={playable(c)} selected={props.up === c.uid || c.picked === true} kindWord={props.kindWord?.(c) ?? false} says={c.says} textLeast={least} wordsFirst={props.wordsFirst} nameLeast={least} tips />
    ));

  /** Whether a card stands straight now, whatever its lean: it is pointed at, read, up, held or on its way home. */
  const straight = (uid: number): boolean => [hover, readUid, props.up, drag, home].includes(uid);

  const lookUid = dragged ? null : (cardAt(readUid)?.uid ?? up?.uid ?? null);
  const lookCard = cardAt(lookUid);
  const lookSpot = lookCard === null ? undefined : stand[cards.indexOf(lookCard)];
  const looks = (s: HandSpot | undefined): boolean => finger !== null || pinned !== null || ownLook || s?.narrow === true;
  const size = typeof props.look === "object" ? props.look : LOOK;
  const looked = lookCard === null || lookSpot === undefined || !looks(lookSpot) ? null : lookCard;
  const isHeld = looked !== null && looked.uid === held?.uid;
  const clear = isHeld ? open.filter((s) => s.name !== TABLE).map((s) => s.rect) : (props.places ?? []).map((p) => p.rect);
  // Along the row, clear of what stands at its ends (the energy, the piles, END TURN), where the row is wide enough.
  const along: Rect = row.w >= size.w + 8 ? { ...page, x: row.x - 4, w: row.w + 8 } : page;
  const lookRect = looked === null || typeof props.look === "function" ? null : placeLook(rectOf(looked.uid), size, along, finger !== null || pinned !== null ? row.y - 8 : row.y + row.h, clear, isHeld ? Number.POSITIVE_INFINITY : size.w * 0.7);
  // An empty place the game keeps at the row's end (a card on its way there) is scrolled to as a card is.
  const last = stand.at(-1);
  const hintOver = up === null || dragged ? null : lookRect !== null && looked?.uid === up.uid ? lookRect : { ...rectOf(up.uid), y: rectOf(up.uid).y - LIFT };
  const span = last === undefined ? 0 : last.x + last.w;
  const scrolls = span > row.w + 1;
  const pad = scrolls ? SCROLL_PAD : 0;
  const readMore = (): void => {
    const el = root.current?.querySelector('[data-zone="hand"]');
    const next: More = el == null || !scrolls ? { left: false, right: false } : { left: el.scrollLeft > 1, right: el.scrollLeft < el.scrollWidth - el.clientWidth - 1 };
    setMore((was) => (was.left === next.left && was.right === next.right ? was : next));
  };
  useLayoutEffect(readMore);
  const close = () => settle(props.up ?? -1, { t: "back" });
  const lit = held === null ? null : aimedSpot(held, spots, dragged ? dragOver : pointed, dragged);
  const only = onlySaid(open);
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
      style={{ ...at(rect), pointerEvents: "auto", zIndex: 1 }}
    />
  );

  return (
    <div ref={root} data-hand="" data-dragged={dragged ? "" : undefined} onMouseDown={keepKeys} onKeyDown={space} onKeyUp={(e) => e.key === " " && e.preventDefault()} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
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
            ) : dragged ? (
              <div key={s.id} data-play-ring={s.id} aria-hidden="true" style={{ ...at(s.rect), display: "grid", placeItems: "center", ...ringAt(props, s.name, lit?.id === s.id || (s.does.t === "mark" && s.does.marked)) }}>
                {spotWords(s)}
              </div>
            ) : (
              <SpotControl key={s.id} spot={s} card={held} lit={lit?.id === s.id} look={props} onPress={() => settle(held.uid, pressSpot(held, s, marked))} onAt={(on) => setPointed((p) => (on ? s.id : p === s.id ? null : p))} />
            ),
          )}
        </div>
      )}
      <div data-zone="hand" onScroll={readMore} style={{ ...at({ ...row, y: row.y - pad, h: row.h + pad }), isolation: "isolate", ...(scrolls ? { overflowX: "auto", overflowY: "hidden", overscrollBehavior: "contain", pointerEvents: "auto" } : {}) }}>
        {scrolls && <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: span, height: 1 }} />}
        {cards.map((c, i) => {
          const s = stand[i];
          if (s === undefined) return null;
          const isUp = props.up === c.uid;
          return (
            <div
              key={c.uid}
              data-hand-card={c.uid}
              data-up={isUp ? "" : undefined}
              // A press on it can be taken back, so it goes on through an explanation it closes (Tip.tsx).
              {...(c.answer === undefined ? { "data-tip-through": "" } : {})}
              // A tap reads it in the game's own look: no explanation opens over that.
              {...(ownLook ? { [TAP_WHOLE]: "" } : {})}
              data-cant={c.answer === undefined && !playable(c) ? "true" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && input !== "keys" && pointAt(c.uid)}
              onPointerMove={(e) => e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0) && pointAt(c.uid)}
              onPointerLeave={(e) => e.pointerType === "mouse" && pointAt(null)}
              onFocus={(e) => {
                if (!e.target.matches(":focus-visible")) return;
                setFocus(c.uid);
                pointAt(null);
              }}
              onBlur={() => setFocus((f) => (f === c.uid ? null : f))}
              onPointerDown={press(c)}
              onClick={click(c)}
              style={{ position: "absolute", left: s.x, top: s.y + pad - (isUp ? LIFT : 0), width: s.w, height: s.h, zIndex: i + 1, pointerEvents: "auto", touchAction: scrolls && c.answer !== undefined ? "pan-x" : "none", ...(drag === c.uid || home === c.uid ? { opacity: 0.35 } : {}) }}
            >
              <CardControl card={c} how={howSaid(c, wanted(c), isUp)} isUp={isUp} looked={looks(s)}>
                <Leaning uid={c.uid} by={s.lean === undefined ? null : straight(c.uid) ? 0 : s.lean}>
                  {faceIn(c, s)}
                  {props.draw === undefined && !drawnWhole && c.over === undefined && c.answer === undefined && !playable(c) && c.face.cost !== null && (
                    <OnCard uid={c.uid}>
                      <CantMark narrow={s.narrow} ink={props.cantInk ?? "var(--hot)"} />
                    </OnCard>
                  )}
                  {c.over !== undefined && (
                    <OnCard uid={c.uid}>
                      <div data-over="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>{c.over(Math.min(s.w, s.inSight))}</div>
                    </OnCard>
                  )}
                </Leaning>
              </CardControl>
              {input === "keys" && !phone && props.digits !== false && i < HAND_KEYS.length && (
                <OnCard uid={c.uid}>
                  <span data-hand-key={HAND_KEYS[i]} aria-hidden="true" className="display" style={{ position: "absolute", left: s.inSight / 2 - 11, top: -13, width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", fontSize: 15, lineHeight: 1, pointerEvents: "none" }}>
                    {HAND_KEYS[i]}
                  </span>
                </OnCard>
              )}
            </div>
          );
        })}
      </div>
      {looked !== null && typeof props.look === "function" && <div data-own-look="" style={{ display: "contents", pointerEvents: "auto" }}>{props.look(looked, state(looked), close)}</div>}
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
      {hintOver !== null && !ownLook && (
        <div data-where-it-goes="" data-words="prompt" style={{ position: "absolute", left: Math.max(4, Math.min(page.w - HINT.w - 4, hintOver.x + hintOver.w / 2 - HINT.w / 2)), top: hintOver.y - HINT.h - (input === "keys" && lookRect === null ? 16 : 6), width: HINT.w, height: HINT.h, zIndex: "calc(var(--z-live) + 3)", display: "grid", placeItems: "center" }}>
          <span style={{ padding: "0 9px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--focus)", borderRadius: "var(--radius)", fontSize: 15, lineHeight: "22px", whiteSpace: "nowrap" }}>{whereItGoes(input, only)}</span>
        </div>
      )}
      <DragLayer
        faceOf={(uid) => cardAt(uid)?.face ?? null}
        // Seen through over a place, so it hides nothing of what it is about to be played on.
        clear={(over) => over !== null && over !== TABLE && (props.heldOver === undefined || (props.heldOver(over) === null ? 0 : false))}
        glide={still ? 0 : GLIDE_MS}
        sizeAt={({ over }) => (over === null || over === TABLE ? null : (props.heldOver?.(over) ?? null))}
        draw={(face: CardFace, w, h) => ((w < HELD_WHOLE && stand.every((s) => w < s.w)) || stand.some((s) => s.narrow) || props.draw !== undefined ? <NarrowFace face={face} w={w} h={h} inSight={w} playable /> : <Card face={face} w={w} h={h} kindWord={false} textLeast={least} nameLeast={least} />)}
      />
      {dragged && lit?.does.t === "shut" && (
        <div data-shut={lit.name} aria-hidden="true" style={{ ...at(lit.rect), pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)", boxSizing: "border-box", border: "3px solid var(--ink)", borderRadius: 6, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
          <span className="display" style={{ marginTop: -14, padding: "1px 10px", borderRadius: 5, background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>{lit.does.word}</span>
        </div>
      )}
    </div>
  );
}
