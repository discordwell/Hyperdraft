// Her hand under the pointer: the card pointed at comes up out of the sand whole and larger, and those beside it are pushed
// aside in it (asked for by the owner, 2026-12-23, of every game: "how cards display in the hand"). What answers the
// pointer is each card's place in the row, wherever the card itself is drawn, so along the hand there is no gap and none
// is skipped, there and back; and while cards are drawn and played the one under the pointer stays under it.
//
// The arithmetic is the yard's (ui/hand: use-row.ts keeps the row, raise.ts raises a card of it), and its Hand.tsx still
// draws the row, takes every press and carries. Here is what stands between them: the row as it is kept, what is drawn
// aside in it, and the card that is up. A finger reads a card in the yard's own look, and a phone's hand is not in here.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, drags } from "../../../packages/shell/src/ui/drag.ts";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { at as placed } from "../../../packages/shell/src/ui/place.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { CardState } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { NarrowFace } from "../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import type { HandCard as OneCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { plays } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { Raised as Up } from "../../../packages/shell/src/ui/hand/raise.ts";
import { answering, raise, roofOf } from "../../../packages/shell/src/ui/hand/raise.ts";
import type { Room, Strip } from "../../../packages/shell/src/ui/hand/row.ts";
import { standAside } from "../../../packages/shell/src/ui/hand/row.ts";
import { moved, useRow } from "../../../packages/shell/src/ui/hand/use-row.ts";
import { Askew, Heaps, Hollows, LEAN_MS, bedOf, grainsOf, riseOf } from "./ground.tsx";
import { Names, PhoneFaces } from "./hand.tsx";
import { SPARED } from "./shape.tsx";
import { HAND_WORDS, raisedSize, wordsAt } from "./table.tsx";

/** How far over the row's foot the raised card's foot stands: clear of the heap at it (ground.tsx `HEAP`). */
const CLEAR = 10;
/** How far over its place a card's upper corner reaches as it leans, by its width (ground.tsx `leanOf`, 3 degrees at most). */
const CORNER = 0.03;
/** How long the cards beside it take to go aside and to come back, in ms: the time their heaps take. */
const ASIDE_MS = 180;

/** The hand as it stands now, in px of its row but for `card`, which is the page's. */
type Reading = {
  /** Each place, kept under the pointer. */
  readonly spots: readonly HandSpot[];
  /** How far each card stands aside (left is less than 0). */
  readonly by: readonly number[];
  /** Where each answers the pointer. */
  readonly hits: readonly Strip[];
  /** The card that is up, and where. */
  readonly card: { readonly uid: number; readonly rect: Rect } | null;
};

/** The raised card and those aside for it; in a window with no room for that it stands no narrower than `least`, and the others show less. */
export function raisedIn(spots: readonly HandSpot[], at: number, size: { readonly w: number; readonly h: number; readonly least: number }, room: Room, opts: { readonly top: number; readonly pointer?: number | undefined }): Up {
  const up = raise(spots, at, size, room, { lift: CLEAR, ...opts });
  const own = spots[at]!, foot = own.y + own.h - CLEAR;
  const h = Math.min(foot - opts.top, (size.h * size.least) / size.w), w = (size.w * h) / size.h;
  if (h < own.h || w <= up.rect.w) return up;
  // The cards on both sides show less by the same share, and it stands over all of its place.
  const x = Math.max(own.x + own.w - w, Math.min(own.x, room.left + ((room.right - room.left - w) * at) / (spots.length - 1)));
  return { rect: { x, y: foot - h, w, h }, by: standAside(spots, at, { x, w }, room) };
}

const dragged = (): boolean => drags.get()?.from === "hand";
/** The card of the hand at an element, by its uid. */
const cardAt = (el: EventTarget | null): number | null => {
  const uid = el instanceof Element ? el.closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"] : undefined;
  return uid === undefined ? null : Number(uid);
};

/** `slots`: the hand laid out anew (table.tsx `slotsOf`), with a place more than there are cards for one on its way. `over`: what stands over the hand that a raised card is to stay under. */
function useReading(o: { readonly uids: readonly number[]; readonly slots: readonly HandSpot[]; readonly hand: Rect; readonly over: readonly Rect[]; readonly phone: boolean }): Reading {
  const { uids, slots, hand, phone } = o;
  const room: Room = { left: 0, right: hand.w };
  const size = raisedSize(hand, slots);
  // One width for a window: with another the yard lays the row anew, whatever the pointer is on.
  const row = useRow(uids, slots, { room, wide: size.least });
  const input = useInputKind();
  const carried = useSyncExternalStore(drags.subscribe, dragged, dragged);
  const byKeys = useHandNow((n) => (n === null || n.by === "drag" ? null : n.uid));
  const latest = useRef({ row, x: hand.x });
  latest.current = { row, x: hand.x };
  useEffect(() => {
    if (phone) return undefined;
    const goes = (e: PointerEvent): void => {
      const { row: r, x } = latest.current;
      if (e.pointerType !== "mouse" || !moved(e)) return;
      const uid = dragged() ? null : cardAt(e.target);
      if (uid !== null) return r.reads(uid, designPoint(e.clientX, e.clientY).x - x);
      if (r.on !== null) r.left(dragged());
    };
    const gone = (e: PointerEvent): void => void (e.relatedTarget === null && latest.current.row.on !== null && latest.current.row.left());
    window.addEventListener("pointermove", goes, { capture: true, passive: true });
    window.addEventListener("pointerout", gone, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointermove", goes, true);
      window.removeEventListener("pointerout", gone, true);
    };
  }, [phone]);

  const { spots, off = 0 } = row.row;
  const none = spots.map(() => 0);
  if (phone) return { spots: slots, by: none, hits: slots, card: null };
  const uid = carried || input === "touch" ? null : input === "keys" ? byKeys : row.on;
  const at = uid === null ? -1 : uids.indexOf(uid);
  const up = at < 0 ? null : raisedIn(spots, at, size, room, { top: roofOf(o.over, hand), pointer: input === "keys" ? undefined : (row.x ?? undefined) });
  return {
    spots,
    by: up?.by ?? none,
    hits: answering(spots, { y: row.line, by: off }, null),
    card: up === null ? null : { uid: uid!, rect: { x: Math.round(hand.x + up.rect.x), y: Math.round(hand.y + up.rect.y), w: Math.round(up.rect.w), h: Math.round(up.rect.h) } },
  };
}

/**
 * The row as it is drawn: each card aside for the one that is up, which itself has left it. A card lets the pointer
 * through but for a strip over its place, which stands there however far aside the card is drawn: so it is still the card
 * that is pressed and heard (the shell's audio/touch.ts, app/App.tsx `replayThing`), and nothing that moves takes the
 * pointer from it. `rises`: how far over the row each stands, for its place reaches down to the row's foot all the same.
 */
function Places(props: { readonly uids: readonly number[]; readonly reading: Reading; readonly rises: readonly number[]; readonly pace: number }) {
  const { uids, reading, rises, pace } = props;
  const each = uids.flatMap((uid, i) => {
    const [s, hit] = [reading.spots[i], reading.hits[i]];
    return s === undefined || hit === undefined ? [] : [`[data-hand-card='${uid}'] { --by: ${Math.round(reading.by[i] ?? 0)}px; --at: ${hit.x - s.x}px; --wide: ${hit.w}px; --mid: ${s.w / 2 - hit.x + s.x}px; --foot: ${-(rises[i] ?? 0) - 4}px; }`];
  });
  const up = reading.card;
  return (
    <style>{`${each.join("\n")}
[data-hand-card], [data-hand-card] > button, [data-hand-card] .card, [data-hand-card] .card * { pointer-events: none !important; }
[data-hand-card] > button > * { translate: var(--by, 0px) 0; transition: translate ${ASIDE_MS * pace}ms cubic-bezier(.2, .7, .2, 1); }
[data-hand-card] .card::after { content: ""; position: absolute; pointer-events: auto; left: var(--at); width: var(--wide); top: -4px; bottom: var(--foot); translate: calc(-1 * var(--by, 0px)) 0; rotate: calc(-1 * var(--leans, 0deg)); transform-origin: var(--mid) 50%; transition: translate ${ASIDE_MS * pace}ms cubic-bezier(.2, .7, .2, 1), rotate ${LEAN_MS}ms ease-out; }
[data-hand-card][data-up] .card::after { bottom: calc(var(--foot) - 12px); }
${up === null ? "" : `[data-hand-card='${up.uid}'] > button { outline: none !important; }\n[data-hand-card='${up.uid}'] > button > * { opacity: 0; }
[data-region="rise-hint"] { opacity: 0; }
[data-hand]:has([data-hand-card='${up.uid}'][data-up]) [data-where-it-goes] { top: ${up.rect.y - 30}px !important; }`}`}</style>
  );
}

/** Whether a card can be played now, or can answer what is asked: as the yard's hand has it. */
const canPlay = (c: OneCard): boolean => (c.answer !== undefined ? c.answer !== null : c.waits === true || plays(c));

/** A desk's card too narrow for its words: the yard's narrow face, and its slash over the price of one that can't be played, which it leaves out for a game that draws its own. */
export function Thin(props: { readonly card: OneCard; readonly spot: HandSpot; readonly on: CardState }) {
  const { card: c, spot: s, on } = props;
  return (
    <>
      <NarrowFace face={c.face} w={s.w} h={s.h} inSight={s.inSight} zone="hand" playable={on.playable} selected={on.up || on.picked} says={c.says} />
      {c.over === undefined && c.answer === undefined && !on.playable && c.face.cost !== null && (
        <svg data-cant-play="" aria-hidden="true" width={26} height={26} viewBox="0 0 24 24" style={{ position: "absolute", left: 5, top: 5, pointerEvents: "none", overflow: "visible", zIndex: 1 }}>
          <line x1={3} y1={21} x2={21} y2={3} style={{ stroke: "var(--hot)", strokeWidth: 3.5, strokeLinecap: "round" }} />
        </svg>
      )}
    </>
  );
}

/**
 * The card that is up: whole, its words large. It grows out of its place and goes back into it by the yard's own hand
 * (ui/hand/moves.ts), which knows it by `data-peek`; the sand it stood in runs off its foot. It takes no pointer: a press
 * is its place's, and the water behind it is the water.
 */
function Raised(props: { readonly card: OneCard; readonly rect: Rect; readonly up: boolean; readonly playable: boolean; readonly backdrop: string; readonly pace: number }) {
  const { card, rect, pace } = props;
  const keys = useInputKind() === "keys";
  const { heap, lit } = bedOf(props.backdrop);
  return (
    <>
      <div data-peek="" data-peek-of={card.uid} data-raised={card.uid} aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: "calc(var(--z-live) + 2)", pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))", ...(keys ? { outline: "3px solid var(--focus)", outlineOffset: 2, borderRadius: 11 } : {}) }}>
        <Card face={{ ...card.face, uid: -1 }} w={rect.w} h={rect.h} zone="peek" playable={props.playable} selected={props.up} kindWord={false} textLeast={HAND_WORDS} nameLeast={HAND_WORDS} wordsFirst />
      </div>
      {/* Its words stand beside where it comes to stand, not over it: what opened while it still grew lay on its name and its price. */}
      <span data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: 0, width: rect.w, height: rect.y + rect.h, pointerEvents: "none" }} />
      {pace > 0 && (
        <div aria-hidden="true" data-grains="" style={{ position: "absolute", left: rect.x, top: rect.y + rect.h - 5, width: rect.w, height: 0, zIndex: "calc(var(--z-live) + 2)", pointerEvents: "none" }}>
          <style>{`@keyframes pg-grain { 0%, 22% { opacity: 0; transform: none; } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--gx), var(--gy)); } }`}</style>
          {grainsOf(card.uid).map((g, i) => (
            <i key={i} style={{ position: "absolute", left: `${g.x * 100}%`, top: 0, width: g.r, height: g.r * 0.8, borderRadius: "50%", background: g.lit ? lit : heap, "--gx": `${g.dx}px`, "--gy": `${g.dy}px`, opacity: 0, animation: `pg-grain ${g.ms * pace}ms ${g.late * pace}ms cubic-bezier(.4, 0, .9, .7)` } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}

/**
 * While a card is up, the box that explains it lies on no card of the row, however tall it is: it stands on the row's upper
 * edge beside the one that is up. The lead, 2026-12-23: The Shoal Turns' lay over three neighbours, prices and names too.
 * Between the row and the water's numbers there is not always room for it, so those give way: it goes to the side where it
 * hides the least of them (Tip.tsx `placeSparing`, which weighs Maren's group first, for she is the first in the water).
 */
function useNumbersGiveWay(up: boolean): void {
  useLayoutEffect(() => {
    if (!up) return undefined;
    const numbers = [...document.querySelectorAll<HTMLElement>('[data-region="water"] [data-tip-clear]')];
    for (const { dataset } of numbers) {
      delete dataset["tipClear"];
      dataset["tipSpare"] = "numbers";
    }
    return () => {
      for (const { dataset } of numbers) {
        delete dataset["tipSpare"];
        dataset["tipClear"] = "";
      }
    };
  }, [up]);
}

/**
 * Her row in the sand and what stands on it. The pointer is read here, so as it goes along the row this is drawn anew and
 * the hunt's page is not; nor is the yard's hand, whose cards stand as they did.
 */
export function InSand(props: {
  readonly cards: readonly OneCard[];
  /** The row laid anew (table.tsx `slotsOf`), with a place more than there are cards for one on its way. */
  readonly laid: readonly HandSpot[];
  /** How far each card stands out of the row. */
  readonly rises: readonly number[];
  readonly hand: Rect;
  readonly phone: boolean;
  readonly askew: boolean;
  /** What stands over the hand that a raised card is to stay under. */
  readonly over: readonly Rect[];
  readonly up: number | null;
  readonly backdrop: string;
  readonly pace: number;
  /** The yard's hand with each card at its spot; `thin`: those with no room for their words. */
  readonly draw: (spots: readonly HandSpot[], thin: ReadonlySet<number>) => ReactNode;
  /** What stands on the cards or beside them, by where each place is seen on the page now. */
  readonly beside: (seen: (i: number) => Rect | undefined) => ReactNode;
}) {
  const { cards, laid, rises, hand, phone, askew, backdrop, pace, draw } = props;
  const uids = cards.map((c) => c.uid);
  const reading = useReading({ uids, slots: laid, hand, over: props.over, phone });
  const { spots, by, card } = reading;
  useNumbersGiveWay(card !== null);
  const drawn = useMemo(
    // A desk's card is read where it comes up: the yard's own look, which a narrow place opens, stays shut there.
    () => draw(spots.map((s, i) => ({ ...s, y: s.y - (rises[i] ?? 0), ...(phone ? {} : { narrow: false }) })), new Set(phone ? [] : cards.flatMap((c, i) => (spots[i]?.narrow === true ? [c.uid] : [])))),
    [draw, spots],
  );
  const seen = (i: number): Rect | undefined => {
    const s = spots[i];
    if (s === undefined) return undefined;
    return card !== null && card.uid === uids[i] ? card.rect : { x: hand.x + s.x + (by[i] ?? 0), y: hand.y + s.y - (rises[i] ?? 0), w: s.w, h: s.h };
  };
  // Where each lies in the ground, and lay before it was picked up.
  const lain = !askew ? [] : cards.flatMap(({ uid }, i) => { const s = spots[i]; return s === undefined ? [] : [{ uid, rect: { x: hand.x + s.x + (by[i] ?? 0), y: hand.y + s.y - riseOf(uid, phone), w: s.w, h: s.h } }]; });
  const read = cards.find((c) => c.uid === card?.uid);
  const [first] = spots;
  return (
    <>
      <Hollows backdrop={backdrop} cards={lain} pace={pace} />
      {cards.map((c, i) => { const r = seen(i); return r === undefined ? null : <span key={c.uid} {...(card === null || phone ? SPARED : { "data-tip-clear": "" })} aria-hidden="true" style={placed({ ...r, y: r.y - r.w * CORNER, h: r.h + r.w * CORNER }, { pointerEvents: "none" })} />; })}
      {drawn}
      {!phone && <Places uids={uids} reading={reading} rises={rises} pace={pace} />}
      {card !== null && read !== undefined && <Raised key={read.uid} card={read} rect={card.rect} up={props.up === read.uid || read.picked === true} playable={canPlay(read)} backdrop={backdrop} pace={pace} />}
      <Heaps backdrop={backdrop} cards={phone ? [] : lain} pace={pace} />
      {first !== undefined && (phone ? <PhoneFaces w={first.w} /> : <Names w={first.w} least={wordsAt(first)} />)}
      {askew && <Askew uids={cards.filter((c) => c.picked !== true).map((c) => c.uid)} />}
      {props.beside(seen)}
    </>
  );
}
