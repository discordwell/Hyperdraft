// The hand on a desk, by the shell's manners of a hand (packages/shell/src/ui/hand/row.ts), asked for so on 2026-12-23: the
// card pointed at comes up whole and larger, and the others go aside for it; the place in the row answers to the pointer,
// never the raised card; more cards than stand side by side lie one over the other, each covered by the same width, with
// their words whole or not there; and the card under the pointer stays there while others are laid and drawn. The look is
// this game's: a card is as wide as the blocks it takes and stands with its feet in the ground.

import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { CardsLevel } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import type { Row } from "../../../packages/shell/src/ui/hand/row.ts";
import { goAside, inSight, placeAt, stays } from "../../../packages/shell/src/ui/hand/row.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { Card } from "./card.tsx";
import { useDragged } from "./course.tsx";
import { MORE_COMES } from "./found.tsx";
import { LIP } from "./frame/asked.ts";
import { Lip, type Feet } from "./frame/frame.tsx";
import type { LeftChip } from "./left.tsx";
import { LIT_RISE, LeftChips, LitRing, litDelay } from "./left.tsx";
import { Peekable } from "./peek.tsx";
import { isPhone } from "./phone/fight.tsx";
import { useSaid } from "./phone/words.tsx";
import { bedrockOf, type Ground } from "./plan.ts";
import { useMoves } from "./refused.tsx";
import { ZONE } from "./shape.tsx";
import type { Faced, FightLayout } from "./table.tsx";
import { HAND_RAISES, HAND_WIDEST, HAND_WORDS, blockOf, handFull, handSlots } from "./table.tsx";

/** How far a card rises in its place as it is thrown, or while it is picked up and another one is pointed at. */
const LIFT = 12;
/** How far the raised card comes out of the ground at its foot. */
const OUT = LIP.desk - 4;
/** How much of its right edge a card can have under the next one and lose no word: its frame and the margin beside it. */
const MARGIN = 6;
/** The narrowest a card's words are tried on beside its first thing: two or three to a line. */
const WORDED = 78;
/** How long after the pointer left the hand the row goes back to the middle, in ms. */
const CENTRES = 500;

/** Where a card of the hand is drawn: its place in the row, how much of it is in sight there, and how far it is moved and how much larger drawn while a card is raised. */
export type Stand = { readonly place: Rect; readonly seen: number; readonly by: { readonly x: number; readonly y: number }; readonly k: number };

/** The row with the card at `up` raised, or none; `room`: how wide the row is. */
export function handStands(spots: readonly Rect[], up: number | null, room: number): readonly Stand[] {
  const own = up === null ? undefined : spots[up];
  const aside = up === null || own === undefined ? null : goAside(spots, up, own.w * HAND_RAISES, { left: 0, right: room });
  return spots.map((place, i) => {
    const stand = { place, seen: inSight(spots, i), by: { x: aside?.by[i] ?? 0, y: 0 }, k: 1 };
    return aside === null || i !== up ? stand : { ...stand, by: { x: aside.x - place.x, y: OUT }, k: aside.w / place.w };
  });
}

/** Whether a card of the row lies so far under the next one that its words would be cut. */
export const isCovered = (s: Pick<Stand, "place" | "seen">): boolean => s.seen < s.place.w - MARGIN;
/** How wide a card is laid out in the row, at the size `handFull` gives it: whole, or as far as it is in sight and a little under the next one's edge. */
export const drawnAt = (s: Pick<Stand, "place" | "seen">): number => {
  const full = handFull(s.place).w;
  return isCovered(s) ? Math.round((s.seen + MARGIN / 2) * (full / s.place.w)) : full;
};

/**
 * A hand card's box. A card a small window draws smaller is laid out at its full size and scaled down, so its name and its
 * numbers fit as they do on a card at full size (T7 r2 fixer, 2026-12-09: drawn 84 px wide, "Swing Through" and "Read the
 * Grain" were cut and "Lampstone" broke inside the word). `rise`: how far it stands up in its place.
 */
export function handCardBox(s: Stand, at: { readonly z: number; readonly raised: boolean; readonly rise: number; readonly order: number | null }): CSSProperties {
  const { place, by } = s, full = handFull(place);
  return {
    position: "absolute",
    left: place.x,
    top: place.y + place.h - full.h - (at.raised ? 0 : at.rise),
    width: at.raised ? full.w : drawnAt(s),
    height: full.h,
    // Over the others, and out of the ground they stand in.
    zIndex: at.raised ? "calc(var(--z-live) + 1)" : at.z,
    translate: `${Math.round(by.x)}px ${by.y}px`,
    transform: `scale(${Math.round((place.w / full.w) * s.k * 1000) / 1000})`,
    transformOrigin: "0 100%",
    transition: `left var(--t-fast) ease-out, top var(--t-fast) ${litDelay(at.order ?? 0)}, translate var(--t-fast) ease-out, transform var(--t-fast) ease-out`,
  };
}

/** Each block of a card has its foot in the ground. */
export const feetOf = (hand: Pick<Rect, "x">, places: readonly Pick<Rect, "x" | "w">[], takes: readonly number[]): Feet =>
  places.flatMap((r, i) => Array.from({ length: takes[i]! }, (_, k): Feet[number] => [hand.x + r.x + (k * (r.w + 6)) / takes[i]! + 2, hand.x + r.x + ((k + 1) * (r.w + 6)) / takes[i]! - 6]));

/** What the hand's cards stand in: a block of the ground for each block a card takes. */
export const HandFeet = (props: { readonly place: Ground; readonly l: FightLayout; readonly feet: Feet }) => (
  <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, top: props.l.hand.y + props.l.hand.h, pointerEvents: "none", zIndex: "var(--z-live)" }}>
    <Lip w={props.l.size.w} rock={bedrockOf(props.place)} phone={isPhone(props.l)} feet={props.feet} />
  </span>
);

/**
 * The keys that pick a focused hand card up, as a click does: then Tab reaches each block that takes it, and Enter lays
 * it there (T7 r7 fixer, 2026-12-10, looker-screen 4: by keyboard no hand card took focus, and the one fight action a
 * keyboard reached was a Work with nothing laid).
 */
export const PICK_KEYS: ReadonlySet<string> = new Set(["Enter", " "]);

/** A card of the hand as the fight's page has it. */
export type HandItem = {
  readonly uid: number;
  readonly card: CardFaceView;
  readonly faced: Faced;
  readonly chips: readonly LeftChip[];
  /** How many blocks it takes. */
  readonly takes: number;
  /** Whether it is a card more than the last fight dealt, just come. */
  readonly more: boolean;
  /** Its place among the cards the row as laid fires from the hand, from 0; null for one that stays. */
  readonly order: number | null;
  readonly firing: boolean;
  readonly can: boolean;
  readonly says: Says | null;
  /** Cards that may come to its place, pictured ahead (card.tsx). */
  readonly ahead?: string | undefined;
};

type Pressed = (e: PointerEvent<HTMLElement>, uid: number) => void;

/** A hand card, drawn with its peek (peek.tsx `Peekable`; G2): a right-click or a long press shows it raised a level. */
function HandCard(props: { readonly item: HandItem; readonly o: Observation; readonly stand: Stand; readonly z: number; readonly raised: boolean; readonly aimed: boolean; readonly onDown: Pressed | undefined; readonly onPick: Pressed; readonly onFocus: (uid: number | null) => void }) {
  const { item, stand, raised, aimed } = props, { uid, faced } = item;
  const tip = useSaid(faced.said);
  const moves = useMoves();
  const full = handFull(stand.place), covered = isCovered(stand), selected = aimed || item.firing;
  const strip = drawnAt(stand);
  const down = useRef(props.onDown);
  down.current = props.onDown;
  const lifts = props.onDown !== undefined, whole = !covered || raised;
  // The pointer going along the hand draws no face anew but the one that comes up whole.
  const face = useMemo(() => {
    const shared = { face: faced.face, h: full.h, kindWord: false, playable: item.can, selected, onPointerDown: lifts ? (e: PointerEvent<HTMLElement>) => down.current?.(e, uid) : undefined } as const;
    const words = full.w > HAND_WIDEST ? HAND_WORDS : undefined;
    return (
      <Peekable card={item.card} uid={uid} o={props.o} w={full.w} h={full.h} side="above">
        {covered && (
          <div style={whole ? { visibility: "hidden" } : undefined}>
            {/* All its words where they stand there whole, else the first thing it does alone, as on a strip with no room for a line of them. */}
            <Card {...shared} face={strip < WORDED ? { ...faced.face, text: "" } : faced.face} w={strip} zone={ZONE.hand} short="first" textLeast={HAND_WORDS} windowMost={strip < WORDED ? strip : undefined} />
          </div>
        )}
        {whole &&
          (covered ? (
            // On a level of its own, or the row's words would move as it comes up.
            <div style={{ position: "absolute", inset: 0 }}>
              <CardsLevel>
                <Card {...shared} w={full.w} zone="peek" textLeast={words} />
              </CardsLevel>
            </div>
          ) : (
            <Card {...shared} {...(item.ahead === undefined ? {} : { ahead: item.ahead })} w={full.w} zone={ZONE.hand} textLeast={words} />
          ))}
      </Peekable>
    );
  }, [item, props.o, full.w, full.h, covered, whole, strip, selected, lifts]);
  return (
    <div
      {...tip}
      {...(item.says === null ? {} : saysAttrs(item.says))}
      role="button"
      aria-label={faced.face.title}
      aria-pressed={aimed}
      data-hand-card={uid}
      data-raised={raised ? "" : undefined}
      onKeyDown={(e) => {
        if (!PICK_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        props.onPick(e as unknown as PointerEvent<HTMLElement>, uid);
        // Picked up, the keyboard goes to the first block that takes it.
        requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-region="course"] [data-action-key^="lay:${uid}@"]`)?.focus());
      }}
      onClick={(e) => props.onPick(e as unknown as PointerEvent<HTMLElement>, uid)}
      onFocus={(e) => {
        tip.onFocus(e);
        if (e.currentTarget.matches(":focus-visible")) props.onFocus(uid);
      }}
      onBlur={(e) => {
        tip.onBlur(e);
        props.onFocus(null);
      }}
      data-hand-fires={item.firing ? "" : undefined}
      data-tip-clear=""
      data-tip-through=""
      {...(item.more ? { "data-hand-more": "" } : {})}
      style={{ ...handCardBox(stand, { z: props.z, raised, rise: selected ? LIFT : item.order === null ? 0 : LIT_RISE, order: item.order }), ...(item.more && moves ? { animation: MORE_COMES } : {}) }}
    >
      {item.order !== null && <LitRing order={item.order} radius={9} />}
      {item.chips.length > 0 && (
        <span className="row" style={{ position: "absolute", left: 2, bottom: "calc(100% - 4px)", alignItems: "flex-end", gap: 3, zIndex: 1, pointerEvents: "none" }}>
          <LeftChips chips={item.chips} u={0.8} />
        </span>
      )}
      {face}
    </div>
  );
}

/** A row as it is drawn: what it was laid for, and its cards with the blocks they take. */
export type Drawn = { readonly box: string; readonly cards: string; readonly row: Row<Rect> };

/**
 * The row to draw for these cards: laid anew, in the middle; or, while the pointer rests in it at `x`, the row as it `was`
 * with the card under the pointer where it stood. `cards`: each card's uid and the blocks it takes.
 */
export function rowDrawn(l: Pick<FightLayout, "hand" | "card">, cards: readonly (readonly [uid: number, takes: number])[], was: Drawn | null, x: number | null): Drawn {
  const room = l.hand.w, box = `${room}:${l.hand.h}:${l.card.w}`, said = cards.map((c) => c.join(":")).join(" ");
  const now = (most?: number): Row<Rect> => ({ uids: cards.map(([uid]) => uid), spots: handSlots(l, cards.map(([, takes]) => takes), most) });
  if (x === null || was === null || was.box !== box) return { box, cards: said, row: now() };
  if (was.cards === said) return was;
  // Under the pointer no card changes its size: with fewer of them the blocks stay as narrow as they were.
  const [first] = was.row.spots, takes = Number(was.cards.split(/[: ]/)[1]), anew = now(first === undefined ? undefined : blockOf(first, takes));
  return { box, cards: said, row: stays(was.row, anew, x, { room: { left: 0, right: room }, wide: HAND_RAISES * Math.max(0, ...anew.spots.map((s) => s.w)) }) };
}

/** The hand's cards in their row, and the ground at their feet. `aim`: the card picked up. */
export function HandRow(props: { readonly l: FightLayout; readonly ground: Ground; readonly o: Observation; readonly items: readonly HandItem[]; readonly aim: number | null; readonly onDown: ((uid: number, e: PointerEvent<HTMLElement>, card: Rect) => void) | undefined; readonly onPick: (uid: number) => void }) {
  const { l, items } = props;
  const uids = items.map((c) => c.uid), takes = items.map((c) => c.takes);
  const held = useDragged();
  const root = useRef<HTMLDivElement>(null), last = useRef<Drawn | null>(null);
  /** Where in the row the pointer rests; null once it has been away for `CENTRES`. */
  const x = useRef<number | null>(null), away = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [on, setOn] = useState<number | null>(null), [focused, setFocused] = useState<number | null>(null), [, centre] = useReducer((n: number) => n + 1, 0);
  useEffect(() => () => clearTimeout(away.current), []);

  // While a card is held over the page the row is left to itself.
  const rests = held === null ? x.current : null;
  const drawn = rowDrawn(l, items.map((c) => [c.uid, c.takes] as const), last.current, rests), { row } = drawn;
  useLayoutEffect(() => {
    last.current = drawn;
  });

  const under = on === null || rests === null ? null : placeAt(row.spots, rests + (row.off ?? 0));
  const placeOf = (uid: number | null): number | null => (uid === null || !uids.includes(uid) ? null : uids.indexOf(uid));
  // The one picked up stays up while the pointer goes to its block.
  const up = held !== null ? null : (under ?? placeOf(focused) ?? placeOf(props.aim));
  const stands = handStands(row.spots, up, l.hand.w);
  /** The card a press means: of a mouse the one whose place it is in, though another may still be on its way over it. */
  const meant = (e: PointerEvent<HTMLElement>, uid: number): number => (e.nativeEvent.pointerType === "mouse" && under !== null ? uids[under]! : uid);
  return (
    <>
      <div
        ref={root}
        data-zone={ZONE.hand}
        onPointerMove={(e) => {
          // What a card opens over the page is drawn elsewhere, though its moves are told here.
          if (e.pointerType !== "mouse" || held !== null || !e.currentTarget.contains(e.target as Node)) return;
          clearTimeout(away.current);
          x.current = designPoint(e.clientX, e.clientY).x - designRect(e.currentTarget).x;
          setOn(placeAt(row.spots, x.current + (row.off ?? 0)));
        }}
        onPointerLeave={() => {
          setOn(null);
          clearTimeout(away.current);
          away.current = setTimeout(() => {
            x.current = null;
            centre();
          }, CENTRES);
        }}
        style={at(l.hand)}
      >
        <CardsLevel>
          {items.map((c, i) => (
            <HandCard
              key={c.uid}
              item={c}
              o={props.o}
              stand={stands[i]!}
              z={i + 1}
              raised={i === up}
              aimed={props.aim === c.uid}
              onDown={props.onDown === undefined ? undefined : (e, uid) => {
                const is = meant(e, uid);
                props.onDown!(is, e, designRect(root.current?.querySelector(`[data-hand-card="${is}"]`) ?? e.currentTarget));
              }}
              onPick={(e, uid) => props.onPick(meant(e, uid))}
              onFocus={setFocused}
            />
          ))}
        </CardsLevel>
      </div>
      <HandFeet place={props.ground} l={l} feet={feetOf(l.hand, row.spots, takes)} />
    </>
  );
}
