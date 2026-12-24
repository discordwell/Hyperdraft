// A card of her hand that is up, on a desk (asked for by the owner, 2026-12-23, of every game: "how cards display in the
// hand"). The yard's hand (ui/hand/Hand.tsx) says which and where, stands the others aside, and takes the pointer; it is
// drawn here: whole, come up out of the sand, which runs off its foot. The sand the others stand in is ground.tsx's.

import type { CSSProperties } from "react";
import { useLayoutEffect } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { CardState } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { placeLook } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard as OneCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { bedOf, grainsOf } from "./ground.tsx";
import { HAND_WORDS } from "./table.tsx";

/** How far over the row's foot its own foot stands, in px, clear of the heap it stood in: a card picked up the yard's hand lifts so far itself. */
const CLEAR = 10;
/** How far over the row's edge a card in it may reach, by its height in the sand and its corner as it leans, in px. */
const OVER_ROW = 6;

/**
 * While a card is up, the box that explains it lies on no card of the row, however tall it is: it stands on the row's upper
 * edge beside the one that is up. The lead, 2026-12-23: The Shoal Turns' lay over three neighbours, prices and names too.
 * Between the row and the water's numbers there is not always room for it, so those give way: it goes to the side where it
 * hides the least of them (Tip.tsx `placeSparing`, which weighs Maren's group first, for she is the first in the water).
 */
function useNumbersGiveWay(): void {
  useLayoutEffect(() => {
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
  }, []);
}

/**
 * The marked words of a card in the row take no pointer: they are drawn anew as the card comes up, and the browser then
 * tells of no leaving one that is gone, so the box of a card left long ago opened over the next (2026-12-23, seen by
 * explains.browser.ts). Those of the card that is up answer in their place.
 */
const ROW_WORDS = "[data-hand-card] [data-aside] [data-keyword] { pointer-events: none; }";
/** What stands on the page as long as the hand does. The grains' run is here and not with the card that comes up: keyframes that come or go have all that moves on the page styled anew. */
export const ROW_SHEET = `${ROW_WORDS}
@keyframes pg-grain { 0%, 22% { opacity: 0; transform: none; } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--gx), var(--gy)); } }`;

/** `rect`: where it stands on the page; `row`: where the hand does. Drawn with a key of its card, in the yard's own box for it. */
function Raised(props: { readonly card: OneCard; readonly on: CardState; readonly rect: Rect; readonly row: Rect; readonly backdrop: string; readonly pace: number }) {
  const { card, on, rect, row, pace } = props;
  const { heap, lit } = bedOf(props.backdrop);
  useNumbersGiveWay();
  const over = on.up ? 0 : CLEAR;
  /** A part of the page its words stand clear of, from this box. */
  const clear = (r: Rect) => <span data-tip-clear="" aria-hidden="true" style={at({ ...r, x: r.x - rect.x, y: r.y - rect.y + over })} />;
  return (
    <>
      <style>{`[data-raised="${card.uid}"] { margin-top: ${-over}px; }
[data-hand-card="${card.uid}"] [data-lean], [data-region="rise-hint"] { opacity: 0; }`}</style>
      <div style={{ filter: "drop-shadow(0 6px 10px var(--ink))" }}>
        <Card face={{ ...card.face, uid: -1 }} w={rect.w} h={rect.h} zone="peek" playable={on.playable} selected={on.up || on.picked} kindWord={false} textLeast={HAND_WORDS} nameLeast={HAND_WORDS} wordsFirst />
      </div>
      {clear({ ...row, y: row.y - OVER_ROW })}
      {/* Beside it, and not over it. */}
      {clear({ x: rect.x, y: 0, w: rect.w, h: rect.y })}
      {pace > 0 && (
        <div data-grains="" style={{ position: "absolute", left: 0, top: rect.h - 5, width: rect.w, height: 0, pointerEvents: "none" }}>
          {grainsOf(card.uid).map((g, i) => (
            <i key={i} style={{ position: "absolute", left: `${g.x * 100}%`, top: 0, width: g.r, height: g.r * 0.8, borderRadius: "50%", background: g.lit ? lit : heap, "--gx": `${g.dx}px`, "--gy": `${g.dy}px`, opacity: 0, animation: `pg-grain ${g.ms * pace}ms ${g.late * pace}ms cubic-bezier(.4, 0, .9, .7)` } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}

/** The card a desk's hand has up, for its `look`: in its place among the others, or, under a finger that goes along them, over the row. */
export const raisedLook = (o: { readonly spots: readonly HandSpot[]; readonly cards: readonly OneCard[]; readonly size: { readonly w: number; readonly h: number }; readonly row: Rect; readonly stage: Rect; readonly backdrop: string; readonly pace: number }) => (card: OneCard, on: CardState, _: () => void, place: Rect | null) => {
  const { row, stage } = o;
  if (place !== null) return <Raised key={card.uid} card={card} on={on} rect={place} row={row} backdrop={o.backdrop} pace={o.pace} />;
  const spot = o.spots[o.cards.findIndex((c) => c.uid === card.uid)];
  if (spot === undefined) return null;
  const rect = placeLook({ ...spot, x: row.x + spot.x, y: row.y + spot.y }, o.size, { x: row.x, y: stage.y, w: row.w, h: row.y + row.h - stage.y }, row.y - 8, []);
  return (
    <div data-peek="" data-peek-of={card.uid} aria-hidden="true" style={{ ...at(rect), zIndex: "calc(var(--z-live) + 2)", pointerEvents: "none" }}>
      <Raised card={card} on={on} rect={rect} row={row} backdrop={o.backdrop} pace={0} />
    </div>
  );
};
