// The hand on a desk, by the shell's manners of a hand (packages/shell/src/ui/hand/row.ts), asked for so on 2026-12-23: the
// card pointed at comes up whole and larger, and the others go aside for it; the place in the row answers to the pointer,
// never the raised card; more cards than stand side by side lie one over the other, each covered by the same width, with
// their words whole or not there; and the card under the pointer stays there while others are laid and drawn (use-row.ts).
// The look is this game's: a card is as wide as the blocks it takes and stands with its feet in the ground.

import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { CardFace, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { plusesOf, titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import type { Row } from "../../../packages/shell/src/ui/hand/row.ts";
import { goAside, inSight, placeAt } from "../../../packages/shell/src/ui/hand/row.ts";
import { KeptRow, moved } from "../../../packages/shell/src/ui/hand/use-row.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Taken } from "./carried.ts";
import { byMouse } from "./carried.ts";
import { Card } from "./card.tsx";
import { useDragged } from "./course.tsx";
import { MORE_COMES } from "./found.tsx";
import { LIP } from "./frame/room.ts";
import { Lip, type Feet } from "./frame/frame.tsx";
import type { LeftChip } from "./left.tsx";
import { LIT_RISE, LeftChips, LitRing, litDelay } from "./left.tsx";
import { MossTag } from "./lifts.tsx";
import { Peekable } from "./peek.tsx";
import type { HandLies } from "./pocket.tsx";
import { Pocket } from "./pocket.tsx";
import { isPhone } from "./phone/fight.tsx";
import { useSaid } from "./phone/words.tsx";
import { bedrockOf, type Ground } from "./plan.ts";
import { drawnAs, grown, largerBy, pinsClear, titleOn } from "./reckon.ts";
import type { Reads } from "./reads.ts";
import { firstAt, readsAt } from "./reads.ts";
import { useMoves } from "./refused.tsx";
import type { DelveObs, Model } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import type { Faced, FightLayout } from "./table.tsx";
import { BLOCKS_GAP, HAND_RAISES, POCKET, blockOf, encounterOf, faceOf, handCardOf, handFull, handPlaces, handSlots, pocketRound } from "./table.tsx";
import { wholeSentence } from "./turn.tsx";

/** How far a card rises in its place as it is thrown, or while it is picked up and another one is pointed at. */
const LIFT = 12;
/** How far the raised card comes out of the ground at its foot. */
const OUT = LIP.desk - 4;
/** How much of its right edge a card can have under the next one and lose no word: its frame and the margin beside it. */
const MARGIN = 6;
/** The narrowest a card's words are tried on beside its first thing: two or three to a line. */
const WORDED = 78;
/** How far a card's notches (skin.tsx `Notches`) stand over the right edge of what is in sight of the one before it, and over its own left one. */
const NOTCHED = { over: 9, own: 2 } as const;
/** The first thing a card does with its number on a line of its own, for a strip too narrow for both at the size they are read at. */
const stacked = (first: string): string => first.replace(/ (?=[+\u00d7]?\d)|(?<=\d) /, "\n");

/**
 * The least the words of a raised card stand at, in px of the page's design (as asked, 2026-12-23): `least` in a window of 1440
 * by 900 and under it, and `most` where a larger one gives the cards all they grow by, which is 16 on the glass at 1728 by 934.
 * One with more to say than its face has the height for at that size comes up wider, never taller, so it lies over no block;
 * the others go aside for it by as much more. Its face is the one place that says them whole.
 */
export const RAISED_WORDS = { least: 13, most: 15.5 } as const;
export const raisedWords = (place: Pick<Rect, "h">): number => {
  const [low, high] = [handCardOf(1440, 900).h, handCardOf(1728, 900).h];
  return RAISED_WORDS.least + (RAISED_WORDS.most - RAISED_WORDS.least) * Math.min(1, Math.max(0, (place.h - low) / (high - low)));
};
/** What a hand of so many blocks has all its cards' letters at: what a card one block wide is read at in it. */
export function handReads(l: Pick<FightLayout, "hand" | "card">, blocks: number): Reads {
  const one = handFull(handSlots(l, Array<number>(Math.max(1, blocks)).fill(1))[0]!);
  return readsAt(one.w, one.h);
}
/** A card of a turn's hand, and how many blocks it takes. */
export type Dealt = { readonly face: CardFace; readonly takes: number };
/** What a turn's hand is read at: its cards in the row; and, at the normal size of the text, what one that comes up goes by for a player who has it `larger`. */
type HandRead = { readonly row: Reads; readonly normal: Reads; readonly larger: number };
/**
 * The same for a player who has the text `larger`, over the cards `dealt` this turn (as asked, 2026-12-25): one size for all, as large as the
 * wordiest of them lets it be (reckon.ts `grown`). Each is reckoned as it stands among others of one block.
 */
export function turnReads(l: Pick<FightLayout, "hand" | "card">, blocks: number, larger: number, dealt: readonly Dealt[]): HandRead {
  const normal = handReads(l, blocks);
  if (larger <= 1 || dealt.length === 0) return { row: normal, normal, larger: 1 };
  const standing = new Map([...new Set(dealt.map((c) => c.takes))].map((takes) => {
    const ones = Array<number>(Math.max(0, blocks - takes)).fill(1), left = handStands(handSlots(l, [takes, ...ones]), null, l.hand.w)[0]!;
    // Where they lie one over another, the last lies whole.
    return [takes, isCovered(left) ? [left, handStands(handSlots(l, [...ones, takes]), null, l.hand.w).at(-1)!] : [left]] as const;
  }));
  return { row: largerBy(normal, grown(dealt.flatMap(({ face, takes }) => standing.get(takes)!.map((stand) => ({ on: handFace(face, stand, 0, normal).rest, reads: normal }))), larger)), normal, larger };
}
/** What a card of it is read at once it has come up, `size` large: by itself, and no smaller than it stood in the row. */
export function raisedReads(face: CardFace, size: Pick<Rect, "w" | "h">, { row, normal, larger }: HandRead): Reads {
  if (larger <= 1) return row;
  const own = largerBy(normal, grown([{ on: { face, ...size }, reads: normal }], larger)), words = Math.max(own.words, row.words);
  return { ...own, words, first: firstAt(words), name: Math.max(own.name, row.name) };
}
/** The hand of the page `o`, the cards already laid too. */
export const handOf = (o: DelveObs): readonly (Dealt & { readonly uid: number })[] =>
  (encounterOf(o.inner)?.hand ?? []).map((c) => {
    const uid = c.uid as unknown as number, takes = o.turn?.widths[uid] ?? 1;
    return { uid, takes, face: faceOf(c, uid, o.inner, takes, undefined, o.turn?.counted[uid]).face };
  });
const NONE: readonly Dealt[] = [];
/** The cards of the turn that stands, each as it first came: the Work takes them from the hand one by one, and no letter of the others changes its size for that. None at the normal size of the text, where a hand's size goes by its blocks alone. */
export function useTurnHand(m: Pick<Model, "obs" | "shown" | "view" | "shell">): readonly Dealt[] {
  const larger = useTextFactor(), of = useRef<{ readonly turn: string; readonly cards: ReadonlyMap<number, Dealt>; readonly all: readonly Dealt[] }>({ turn: "", cards: new Map(), all: NONE });
  const at = m.view?.inner.encounter?.turn;
  if (larger <= 1 || at === undefined) return NONE;
  const pages = [m.shown, m.obs].flatMap((o) => (o !== null && o !== undefined && encounterOf(o.inner)?.turn === at ? [o] : []));
  const turn = `${m.shell.session}:${pages[0] === undefined ? "" : encounterOf(pages[0].inner)!.case.id}:${at}`, had = of.current.turn === turn || pages.length === 0 ? of.current.cards : new Map<number, Dealt>();
  const come = new Map(pages.flatMap(handOf).filter((c) => !had.has(c.uid)).map((c) => [c.uid, c]));
  if (come.size > 0) {
    const cards = new Map([...had, ...come]);
    of.current = { turn, cards, all: [...cards.values()] };
  }
  return of.current.all;
}

/** How many blocks the whole hand of a turn takes, the cards already laid too: they are in the pack's hand until the Work. */
export const handBlocks = (hand: readonly { readonly uid: unknown }[], widths: Readonly<Record<number, number>>): number => hand.reduce((n, c) => n + (widths[c.uid as number] ?? 1), 0);
/** What it widens by at a time, and the most it is wide, against its own width. */
const WIDENS = { by: 2, most: 2 } as const;

/** How much larger than it is laid out a card raised from `place` is drawn. */
const raisedBy = (place: Pick<Rect, "w" | "h">): number => (place.w / handFull(place).w) * HAND_RAISES;

/** The narrowest a raised card may be laid out for its words and its name: no wider than its place where that is enough, and both stand as large at every width from there to its own. Without `gives`, as wide as its own or wider. */
export function raisedWidth(face: Pick<CardFace, "title" | "upgraded" | "plus" | "rarity" | "first" | "text" | "pinned">, place: Pick<Rect, "w" | "h">, gives = true, reads?: Reads): number {
  const full = handFull(place), k = raisedBy(place), says = { title: face.title, plus: plusesOf(face), rarity: face.rarity };
  const least = Math.round(raisedWords(place) * 10) / 10;
  const stands = (w: number): boolean => {
    const at = drawnAs({ face, w, h: full.h }, reads ?? readsAt(w, full.h), false);
    return Math.round(Math.min(at.px, at.first) * k * 10) / 10 >= least;
  };
  let w = full.w;
  while (w < full.w * WIDENS.most && !stands(w)) w += WIDENS.by;
  // It gives the others no width its name needs: raised in a full hand a long one shrank to 6 px, and past that.
  const named = (w: number): number => titleOn(says, { w, h: full.h }, reads ?? readsAt(full.w, full.h)).px, name = named(full.w);
  if (gives && w === full.w) while (w - 1 >= full.w / HAND_RAISES && stands(w - 1) && named(w - 1) >= name) w -= 1;
  return w;
}

/** Where a card of the hand is drawn: its place in the row, how much of it is in sight there, and how far it is moved, how much larger drawn and how wide laid out while a card is raised. */
export type Stand = { readonly place: Rect; readonly seen: number; readonly by: { readonly x: number; readonly y: number }; readonly k: number; readonly wide: number };

/** From where to where the row may spread; two cards beside a raised one stand no closer than two blocks of the ground. */
const roomOf = (wide: number) => ({ left: 0, right: wide, tight: BLOCKS_GAP });

/** The least of itself, against what is in sight of it at rest, that a card keeps in sight while another is raised, as far as that one's words allow. */
const KEEPS = 0.72;

/** The row with the card at `up` raised, or none, laid out `needs` px wide or more for its words; `room`: how wide the row is; `pointer`: where across it the pointer is that reads the card. The first `kept` lie in the pocket: nobody there goes aside for a card of the row, nor anybody in the row for one there. */
export function handStands(spots: readonly Rect[], up: number | null, room: number, pointer?: number, needs = 0, kept = 0): readonly Stand[] {
  if (kept > 0 && kept < spots.length) {
    const from = spots[kept - 1]!.x + spots[kept - 1]!.w + POCKET.desk.side, off = (i: number): number | null => (up === null || up < i || (i === 0 && up >= kept) ? null : up - i);
    const row = handStands(spots.slice(kept).map((s) => ({ ...s, x: s.x - from })), off(kept), room - from, pointer === undefined ? undefined : pointer - from, needs);
    return [...handStands(spots.slice(0, kept), off(0), spots[kept]!.x, pointer, needs), ...row.map((s) => ({ ...s, place: { ...s.place, x: s.place.x + from } }))];
  }
  const rest = spots.map((place, i): Stand => ({ place, seen: inSight(spots, i), by: { x: 0, y: 0 }, k: 1, wide: handFull(place).w }));
  const own = up === null ? undefined : rest[up];
  if (own === undefined) return rest;
  const k = raisedBy(own.place), least = Math.max(own.place.w, needs * k), others = rest.reduce((n, s, i) => (i === up ? n : n + s.seen * (i === rest.length - 1 ? 1 : KEEPS)), 0);
  const large = Math.max(least, Math.min(own.place.w * HAND_RAISES, room - others));
  const aside = goAside(spots, up!, large, roomOf(room), pointer, large);
  return rest.map((s, i) => (i === up ? { ...s, by: { x: aside.x - s.place.x, y: OUT }, k: HAND_RAISES, wide: Math.round(aside.w / k) } : { ...s, by: { x: aside.by[i]!, y: 0 } }));
}

/** Whether a card of the row lies so far under the next one that its words would be cut. */
const isCovered = (s: Pick<Stand, "place" | "seen">): boolean => s.seen < s.place.w - MARGIN;
/** How wide a card is laid out in the row, at the size `handFull` gives it: whole, or as far as it is in sight and a little under the next one's edge. */
export const drawnAt = (s: Pick<Stand, "place" | "seen">): number => {
  const full = handFull(s.place).w;
  return isCovered(s) ? Math.round((s.seen + MARGIN / 2) * (full / s.place.w)) : full;
};

/**
 * A hand card's box. A card a small window draws smaller is laid out at its full size and scaled down, so its name and its
 * numbers fit as they do on a card at full size (T7 r2 fixer, 2026-12-09: drawn 84 px wide, "Once More" and "Staircase"
 * were cut and "Lampstone" broke inside the word). `rise`: how far it stands up in its place.
 */
function handCardBox(s: Stand, at: { readonly z: number; readonly raised: boolean; readonly rise: number; readonly order: number | null; readonly held: boolean }): CSSProperties {
  const { place, by } = s, full = handFull(place);
  return {
    position: "absolute",
    left: place.x,
    top: place.y + place.h - full.h - (at.raised ? 0 : at.rise),
    width: at.raised ? s.wide : drawnAt(s),
    height: full.h,
    // Over the others, and out of the ground they stand in.
    zIndex: at.raised ? "calc(var(--z-live) + 1)" : at.z,
    translate: `${Math.round(by.x)}px ${by.y}px`,
    transform: `scale(${Math.round((place.w / full.w) * s.k * 1000) / 1000})`,
    transformOrigin: "0 100%",
    // The place of the card in the air is where it will lie at once, so that it flies there.
    transition: at.held ? "none" : `left var(--t-fast) ease-out, top var(--t-fast) ${litDelay(at.order ?? 0)}, translate var(--t-fast) ease-out, transform var(--t-fast) ease-out`,
  };
}

/** Each block of a card has its foot in the ground. */
export const feetOf = (hand: Pick<Rect, "x">, places: readonly Pick<Rect, "x" | "w">[], takes: readonly number[]): Feet =>
  places.flatMap((r, i) => Array.from({ length: takes[i]! }, (_, k): Feet[number] => [hand.x + r.x + (k * (r.w + 6)) / takes[i]! + 2, hand.x + r.x + ((k + 1) * (r.w + 6)) / takes[i]! - 6]));

const NO_FEET: Feet = [];
/** What the hand's cards stand in: a block of the ground for each block a card takes, and none once the fight is decided and they have gone. */
export function HandFeet(props: { readonly place: Ground; readonly l: FightLayout; readonly feet: Feet }) {
  const over = useSnap().shell.decided !== undefined;
  return (
    <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, top: props.l.hand.y + props.l.hand.h, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <Lip w={props.l.size.w} rock={bedrockOf(props.place)} phone={isPhone(props.l)} feet={over ? NO_FEET : props.feet} />
    </span>
  );
}

/**
 * The keys that pick a focused hand card up, as a click does: then Tab reaches each block that takes it, and Enter lays
 * it there (T7 r7 fixer, 2026-12-10, looker-screen 4: by keyboard no hand card took focus, and the one fight action a
 * keyboard reached was a Work with nothing laid).
 */
const PICK_KEYS: ReadonlySet<string> = new Set(["Enter", " "]);

/** A card of the hand as the fight's page has it. */
export type HandItem = {
  readonly uid: number;
  readonly card: CardFaceView;
  readonly faced: Faced;
  readonly chips: readonly LeftChip[];
  /** How many levels more a free place would have it at, which its face says then (hand-lifts.tsx). */
  readonly raised?: number | undefined;
  /** How many blocks it takes. */
  readonly takes: number;
  /** Whether it is a card more than the last fight dealt, just come. */
  readonly more: boolean;
  /** Its place among the cards the row as laid fires from the hand, from 0; null for one that stays. */
  readonly order: number | null;
  readonly firing: boolean;
  /** Whether it is of use on this turn's course (table.tsx `playsNow`); one that is not lies pale. */
  readonly can: boolean;
  /** Why no block takes it this turn, in the course's words, or null. */
  readonly why: string | null;
  readonly says: Says | null;
  /** Cards that may come to its place, pictured ahead (card.tsx). */
  readonly ahead?: string | undefined;
  /** Where in the hand it lies with none held. The page has the cards in that order while one goes along the row, so that none is taken from under a hand. */
  readonly rests: number;
};

/** How far a card stands out of the ground in the pocket, whose front comes up over its foot. */
const POCKET_RISE = 14;

type Pressed = (e: PointerEvent<HTMLElement>, uid: number) => void;

/**
 * Whether another face comes up `wide` px wide than stands in the row, with no room kept for the next one's notches: a card that
 * stands clear of the next one, as wide as its words need, comes up as it is, unless the player has the text larger: up, it is read by itself.
 */
export const upAnew = (stand: Stand, wide: number, larger = 1): boolean => stand.seen < stand.place.w || wide !== handFull(stand.place).w || larger > 1;

/** How a card of the hand is drawn from its place there: as it stands in the row, and once it has come up `wide` px wide, its letters at what its hand is read at (`turnReads`), and up at `raised`. The page before a fight sets its first hand's faces by the same (faces.ts). */
export function handFace(face: CardFace, stand: Stand, wide: number, reads: Reads, raised = reads): { readonly rest: FaceAhead; readonly up: FaceAhead } {
  const full = handFull(stand.place), h = full.h, kindWord = false, strip = drawnAt(stand);
  // Where cards lie one over another, their words keep clear of the notches, the next one's and their own.
  const clear = (w: number): FaceAhead["wordsClear"] => (stand.seen < stand.place.w ? [NOTCHED.own, NOTCHED.over, 0, Math.max(NOTCHED.own, pinsClear(face.pinned, { w, h }, false)?.[3] ?? 0)] : undefined);
  const up: FaceAhead = { face, w: wide, h, kindWord, reads: raised, tips: "learned" };
  if (!isCovered(stand)) return { rest: { ...up, reads, w: full.w, wordsClear: clear(full.w) }, up };
  // All its words where they stand there whole, else the first thing it does alone, as on a strip with no room for a line of them.
  const alone = strip < WORDED;
  return { rest: { face: alone ? { ...face, text: "", ...(face.first === undefined ? {} : { first: stacked(face.first) }) } : face, w: strip, h, kindWord, reads, short: "first", windowMost: alone ? strip : undefined, wordsClear: clear(strip) }, up };
}

/**
 * A hand card, drawn with its peek (peek.tsx `Peekable`; G2): a right-click or a long press shows it raised a level.
 *
 * As asked, 2026-12-23: no note opens over a card of the hand that can be laid. It says its words once, on its own face
 * once it is up; a bold word of it explains itself when pointed at, and a right click opens everything. One that cannot be
 * laid says why.
 */
function HandCard(props: { readonly item: HandItem; readonly ground: Ground; readonly o: Observation; readonly stand: Stand; readonly reads: HandRead; /** How wide it is laid out while it is raised. */ readonly wide: number; readonly z: number; readonly raised: boolean; readonly aimed: boolean; readonly held: boolean; readonly pocketed: boolean; readonly onDown: Pressed | undefined; readonly onPick: Pressed; readonly onFocus: (uid: number | null) => void; /** Whether the pointer's own move read it. */ readonly readBy: (uid: number) => boolean }) {
  const { item, stand, wide, raised, aimed } = props, { uid, faced } = item;
  const tip = useSaid(item.why === null ? faced.said : { ...faced.said, line: wholeSentence(item.why), held: faced.said.line }, { hovers: item.why !== null });
  const moves = useMoves();
  const full = handFull(stand.place), covered = isCovered(stand), selected = aimed || item.firing;
  const strip = drawnAt(stand), under = stand.seen < stand.place.w;
  const down = useRef(props.onDown);
  down.current = props.onDown;
  const lifts = props.onDown !== undefined;
  const other = upAnew(stand, wide, props.reads.larger);
  // A face that has come up stays on the page, hidden: taken from under the pointer, it would leave no word that the pointer
  // is off the card, whose tooltip then opened as the pointer left the hand.
  const came = useRef(false);
  came.current ||= other && raised;
  // The pointer going along the hand draws no face anew but the one that comes up whole.
  const face = useMemo(() => {
    const drawn = { playable: item.can, selected, onPointerDown: lifts ? (e: PointerEvent<HTMLElement>) => down.current?.(e, uid) : undefined } as const;
    const { rest, up } = handFace(faced.face, stand, wide, props.reads.row, raisedReads(faced.face, { w: wide, h: full.h }, props.reads));
    return (
      <Peekable card={item.card} uid={uid} o={props.o} w={raised ? wide : full.w} h={full.h} face={{ w: wide, h: full.h }} side="above">
        {covered && (
          <div style={raised ? { visibility: "hidden" } : undefined}>
            <Card {...drawn} {...rest} zone={ZONE.hand} />
          </div>
        )}
        {!covered && (
          <div style={raised && other ? { visibility: "hidden" } : undefined}>
            <Card key={`${under}`} {...drawn} {...rest} {...(item.ahead === undefined ? {} : { ahead: item.ahead })} zone={ZONE.hand} />
          </div>
        )}
        {other && came.current && (
          <div style={{ position: "absolute", inset: 0, ...(raised ? {} : { visibility: "hidden" }) }}>
            <Card {...drawn} {...up} zone="peek" />
          </div>
        )}
      </Peekable>
    );
  }, [item, props.o, props.reads, full.w, full.h, wide, covered, under, raised && other, strip, selected, lifts]);
  return (
    <div
      {...tip}
      {...(item.says === null ? {} : saysAttrs(item.says))}
      role="button"
      aria-label={titleOf(faced.face)}
      aria-pressed={aimed}
      data-hand-card={uid}
      data-raised={raised ? "" : undefined}
      data-under={under ? "" : undefined}
      data-read={item.why === null ? "" : undefined}
      onPointerEnter={(e) => {
        tip.onPointerEnter(e);
        // It may come up under a pointer already at rest, from where it stood aside for another.
        if (e.pointerType === "mouse" && props.readBy(uid)) tips.cameUp();
      }}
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
      style={{ ...handCardBox(stand, { z: props.z, raised, rise: (props.pocketed ? POCKET_RISE : 0) + (selected ? LIFT : item.order === null ? 0 : LIT_RISE), order: item.order, held: props.held }), ...(item.more && moves ? { animation: MORE_COMES } : {}) }}
    >
      {item.order !== null && <LitRing order={item.order} radius={9} />}
      {(item.chips.length > 0 || item.raised !== undefined) && (
        // As asked, 2026-12-24: the gain stands clear of the name, which no sign of ours covers. On the card's top edge: its
        // letters begin 9 px under that or lower, and a card laid on the course above ends 17 px over it.
        <span className="row" style={{ position: "absolute", left: 2, bottom: "calc(100% - 5px)", alignItems: "flex-end", gap: 3, zIndex: 1, pointerEvents: "none" }}>
          {item.raised !== undefined && <MossTag says={`+${item.raised}`} phone={false} attrs={{ "data-would-gain": item.raised }} />}
          <LeftChips chips={item.chips} u={0.8} />
        </span>
      )}
      {face}
      {/* In the colour of the rock behind it. Not see-through: another card may lie under it. */}
      {!item.can && item.why !== null && <div data-pale="" aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 9, background: `color-mix(in srgb, var(--game-${bedrockOf(props.ground)}-under) 40%, transparent)`, pointerEvents: "none" }} />}
    </div>
  );
}

/** The hand's row as it stands under a pointer (use-row.ts), and how it is laid for the hand's cards: each its uid and the blocks it takes, the first `kept` in the pocket, where there is one. */
export type KeptHand = { readonly kept: KeptRow<Rect>; readonly lay: (l: Pick<FightLayout, "hand" | "card">, cards: readonly (readonly [uid: number, takes: number])[], kept?: number | null) => { readonly row: Row<Rect>; readonly pocket: Rect | null } };

/**
 * A hand's row: laid in the middle, or, while the pointer rests in it, with the card it reads where that was. Meanwhile no
 * card changes its size: with fewer of them the blocks stay as narrow as they were. `anew`: as `KeptRow`'s.
 */
function keptHand(anew: () => void): KeptHand {
  const kept = new KeptRow<Rect>(anew);
  let box = "", said = "", spots: readonly Rect[] = [], empty: Rect | null = null, wide = 0;
  return {
    kept,
    lay: (l, cards, first = null) => {
      const room = `${l.hand.w}:${l.hand.h}:${l.card.w}`, are = `${cards.join(" ")} ${first}`, rests = kept.line !== null, was = kept.now;
      if (!rests || room !== box || are !== said) {
        const blocks = rests && room === box ? cards.flatMap(([uid, takes]) => (was.uids.includes(uid) ? [blockOf(was.spots[was.uids.indexOf(uid)]!, takes)] : [])) : [];
        ({ spots, pocket: empty } = handPlaces(l, cards.map(([, takes]) => takes), first, blocks.length === 0 ? undefined : Math.max(...blocks)));
        // The row is laid anew where this changes, so it stays as it was while the pointer rests, though the widest card is laid.
        if (!rests || room !== box) wide = HAND_RAISES * Math.max(0, ...spots.map((r) => r.w));
        [box, said] = [room, are];
      }
      const row = kept.lay(cards.map(([uid]) => uid), spots, { room: roomOf(l.hand.w), wide });
      // Round its cards where the row has them now.
      return { row, pocket: first === null || first === 0 ? empty : pocketRound(row.spots[0]!, row.spots[first - 1]!, POCKET.desk.side) };
    },
  };
}

/**
 * The card a mouse's press at `x` along the hand means, where it came to this card's face: the one whose place it is in, though
 * another may still be on its way over it. Asked of the row as it stands now. Regression (2026-12-24): it was the card read as
 * the page was last drawn, so where a quick move and a press came together on a busy page the card read before was lifted: a
 * Pick 336 px away for the Mattock pressed.
 */
export const pressedAt = (kept: KeptRow<Rect>, uid: number, x: number): number => (kept.on === null ? uid : (kept.under(x) ?? uid));

/** The hand's cards in their row, and the ground at their feet. `aim`: the card picked up. */
export function HandRow(props: { readonly l: FightLayout; readonly ground: Ground; readonly o: Observation; readonly items: readonly HandItem[]; /** How many of them lie in the pocket, and how many it holds. */ readonly lies: Pick<HandLies, "kept" | "holds">; /** Of the whole hand (`handBlocks`). */ readonly blocks: number; /** Its cards (`useTurnHand`). */ readonly dealt: readonly Dealt[]; readonly aim: number | null; readonly onDown: ((uid: number, e: PointerEvent<HTMLElement>, card: Rect) => void) | undefined; /** `by`: the mouse's own click, after which the card goes on with it. */ readonly onPick: (uid: number, by: Taken | null) => void }) {
  const { l, items } = props;
  const uids = items.map((c) => c.uid), takes = items.map((c) => c.takes);
  const held = useDragged();
  const root = useRef<HTMLDivElement>(null), ref = useRef<KeptHand | null>(null);
  const [focused, setFocused] = useState<number | null>(null), [, draw] = useReducer((n: number) => n + 1, 0);
  const inPocket = props.lies.holds === 0 ? 0 : props.lies.kept, { kept, lay } = (ref.current ??= keptHand(draw)), { row, pocket } = lay(l, items.map((c) => [c.uid, c.takes] as const), props.lies.holds === 0 ? null : inPocket);
  /** The card a move of the pointer last read: not one that came under it as another was laid. */
  const read = useRef<number | null>(null);
  /** What the pointer does to the row, which is drawn anew where that changed it. */
  const tell = (what: () => void) => {
    const on = kept.on, was = kept.now;
    what();
    if (on !== kept.on || was !== kept.now) draw();
  };
  useEffect(() => () => kept.stop(), [kept]);
  // While a card is held over the page the row is left to itself.
  const drags = held !== null;
  useEffect(() => {
    if (drags) tell(() => kept.left(true));
  }, [drags]);

  const placeOf = (uid: number | null): number | null => (uid === null || !uids.includes(uid) ? null : uids.indexOf(uid));
  const under = drags ? null : placeOf(kept.on);
  // The one picked up stays up while the pointer goes to its block.
  const up = drags ? null : (under ?? placeOf(focused) ?? placeOf(props.aim));
  // By the whole hand, so that no letter of it changes its size while cards are laid (as asked, 2026-12-24); and by the most
  // it had this turn, since the Work spends it card by card.
  const dealt = useRef({ turn: -1, blocks: 0 }), turn = encounterOf(props.o)?.turn ?? 0, { blocks } = props;
  if (dealt.current.turn !== turn) dealt.current = { turn, blocks };
  else dealt.current.blocks = Math.max(dealt.current.blocks, blocks);
  const larger = useTextFactor(), reads = useMemo(() => turnReads(l, dealt.current.blocks, larger, props.dealt), [l.hand.w, l.card.w, l.card.h, dealt.current.blocks, larger, props.dealt]);
  const needs = useMemo(() => items.map((c, i) => raisedWidth(c.faced.face, row.spots[i]!, i === up, reads.row)), [items, row.spots, up, reads]);
  const stands = handStands(row.spots, up, l.hand.w, under === null ? undefined : (kept.x ?? undefined), up === null ? 0 : needs[up]!, inPocket);
  /** Where across the hand an event of the pointer is. */
  const across = (e: PointerEvent<HTMLElement>): number => designPoint(e.clientX, e.clientY).x - designRect(root.current).x;
  /** The card the last press meant: a click the shell makes for one (click.ts `clickFor`) says no pointer of its own. */
  const last = useRef<number | null>(null);
  /** The card a press means (`pressedAt`); of a finger the one it is on. */
  const meant = (e: PointerEvent<HTMLElement>, uid: number): number => (e.nativeEvent.pointerType === "mouse" ? pressedAt(kept, uid, across(e)) : e.type === "click" && e.detail > 0 && e.nativeEvent.pointerType === undefined ? (last.current ?? uid) : uid);
  /** The box of a card of the row as it is drawn. */
  const boxOf = (uid: number, e: PointerEvent<HTMLElement>): Rect => designRect(root.current?.querySelector(`[data-hand-card="${uid}"]`) ?? e.currentTarget);
  return (
    <>
      <div
        ref={root}
        data-zone={ZONE.hand}
        onPointerMove={(e) => {
          // What a card opens over the page is drawn elsewhere, though its moves are told here.
          if (e.pointerType !== "mouse" || drags || !moved(e) || !e.currentTarget.contains(e.target as Node)) return;
          // The pocket's cloth beside the cards is no card's.
          const x = across(e), { spots, uids, off = 0 } = kept.now, i = (e.target as Element).closest("[data-pocket], [data-pocket-front]") !== null ? null : placeAt(spots, x + off);
          tell(() => (i === null ? kept.left() : kept.reads(uids[i]!, x)));
          read.current = kept.on;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse" || kept.on === null || moved(e)) return tell(() => kept.left());
          // A browser says a leave of a mouse at rest too, where a card has moved from under it: the mouse's own next move
          // elsewhere ends the reading.
          const goes = (m: globalThis.PointerEvent): void => {
            if (m.pointerType !== "mouse" || !moved(m)) return;
            window.removeEventListener("pointermove", goes, { capture: true });
            if (root.current?.contains(m.target as Node | null) !== true) tell(() => kept.left());
          };
          window.addEventListener("pointermove", goes, { capture: true, passive: true });
        }}
        style={at(l.hand)}
      >
        {pocket !== null && <Pocket r={pocket} lies={props.lies} phone={false} foot={LIP.desk} z={{ behind: 0, front: inPocket + 1 }} />}
        {items.map((c, i) => ({ c, i })).sort((a, b) => a.c.rests - b.c.rests).map(({ c, i }) => (
          <HandCard
            key={c.uid}
            item={c}
            ground={props.ground}
            o={props.o}
            stand={stands[i]!}
            reads={reads}
            wide={i === up ? stands[i]!.wide : Math.max(stands[i]!.wide, needs[i]!)}
            z={i < inPocket ? i + 1 : i + 2}
            raised={i === up}
            aimed={props.aim === c.uid && held !== c.uid}
            held={held === c.uid}
            pocketed={i < inPocket}
            onDown={props.onDown === undefined ? undefined : (e, uid) => {
              const is = (last.current = meant(e, uid));
              props.onDown!(is, e, boxOf(is, e));
            }}
            onPick={(e, uid) => {
              const is = meant(e, uid);
              props.onPick(is, byMouse(e) ? { at: e, card: boxOf(is, e) } : null);
            }}
            onFocus={setFocused}
            readBy={(uid) => read.current === uid && kept.on === uid}
          />
        ))}
      </div>
      {(pocket === null || items.length > inPocket) && <HandFeet place={props.ground} l={l} feet={feetOf(l.hand, row.spots.slice(inPocket), takes.slice(inPocket))} />}
    </>
  );
}
