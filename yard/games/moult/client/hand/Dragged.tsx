// The card under the pointer as it is dragged: the slip, whole, and over a foe only what it takes to know it by, clear of
// his numbers. The shell draws its own card there (ui/DragLayer.tsx) and gives it its place; this is drawn over that one,
// which is not seen.

import type { CSSProperties, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import type { DragBack, DragState } from "../../../../packages/shell/src/ui/drag.ts";
import { drags, drawnAt, heldAt, middleOf } from "../../../../packages/shell/src/ui/drag.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { nameOf } from "../pages/entry.tsx";
import { Entry, EntrySlip } from "./Entry.tsx";
import type { EntrySpot, Form, Measure } from "./lay.ts";
import { PHONE_SLIP, WORDS_PX, slipIn, slipOf } from "./lay.ts";

/** Over a foe it is its cost and its name alone and hangs above its middle, which says whom it is on, so that he, what he is about to do and what it would do to him can be read. */
export const OVER_A_FOE = { w: 168, h: 46, above: 24 } as const;
/** A finger's card hangs over the finger. */
const FINGER = 22, TOP = 8;

/** How large a jar hangs at the mouse, and over a finger. */
const JAR = { desk: 76, phone: 58 } as const;

export function Dragged(props: { readonly cards: readonly HandCard[]; /** What she carries in jars, and which picture is whose. */ readonly jars: readonly HandCard[]; readonly pictures: ReadonlyMap<number, string>; /** The places of the cards in the row. */ readonly spots: readonly EntrySpot[]; readonly phone: boolean; readonly measure: Measure }): ReactNode {
  const held = useSyncExternalStore(drags.subscribe, drags.get, drags.get), back = useSyncExternalStore(drags.subscribe, drags.getBack, drags.getBack);
  const uid = held?.uid ?? back?.uid, jar = props.jars.find((c) => c.uid === uid), card = jar ?? props.cards.find((c) => c.uid === uid);
  if (card === undefined || uid === undefined) return null;
  const hides = <style>{`:is([data-drag-ghost="${uid}"], [data-drag-back="${uid}"]) > * { visibility: hidden !important; }`}</style>;
  if (jar !== undefined) return <>{hides}<HeldJar card={jar} picture={props.pictures.get(uid)!} held={held} back={back} phone={props.phone} /></>;
  // Let go over nothing, it goes back into its place as any slip does (ui/hand/moves.ts).
  if (held === null) return hides;
  const spot = props.spots[props.cards.indexOf(card)]!, says = { title: nameOf(card.face), text: card.face.text }, face = { ...card.face, uid: -1 };
  // As large as it was raised in the row.
  const laid = spot.lifted === undefined ? slipOf(says, PHONE_SLIP.w, PHONE_SLIP.px, PHONE_SLIP.most, undefined, props.measure) : slipIn(says, spot.lifted, spot.as.form !== "long", undefined, props.measure);
  const small = held.over !== null && held.over !== TABLE, r = small ? heldAt(drawnAt(held, OVER_A_FOE)) : placeOf(held, laid, props.phone);
  return (
    <>
      {hides}
      {/* What is played flies from here (stage/fx/fx.ts `played`). */}
      <div data-peek="" data-peek-of={uid} data-slip="dragged" aria-hidden="true" style={{ ...AIR, ...(small ? UNDER : {}), left: r.x, top: Math.max(TOP, r.y), width: r.w, height: r.h }}>
        {small ? <Entry face={{ ...face, marks: [] }} w={r.w} h={r.h} written={SHORT} paint cut measure={props.measure} /> : <EntrySlip face={face} laid={laid} paint zone="drag" />}
      </div>
    </>
  );
}

/** A jar hangs as it stands in its place, by its middle, and says what it does until it is over a foe. Drawn as a card it was a cost of 0 with half a name under it (a film, 2026-12-24). */
function HeldJar(props: { readonly card: HandCard; readonly picture: string; readonly held: DragState | null; readonly back: DragBack | null; readonly phone: boolean }): ReactNode {
  const { held, back, phone, card } = props, size = phone ? JAR.phone : JAR.desk;
  const drawn = <Art artKey={`jar/${props.picture}`} w={size} h={size} fit="contain" style={{ width: size, height: size, display: "block" }} />;
  if (held === null) {
    if (back === null || back.home === null) return null;
    const from = { x: back.x + back.w / 2, y: back.y + back.h / 2 }, to = back.home;
    return <div key={back.id} data-slip="home" aria-hidden="true" style={{ ...AIR, left: from.x - size / 2, top: from.y - size / 2, animation: `yard-home ${back.ms}ms cubic-bezier(.3, .1, .2, 1) both`, ...({ "--home-x": `${to.x + to.w / 2 - from.x}px`, "--home-y": `${to.y + to.h / 2 - from.y}px`, "--home-size": Math.min(1, to.w / size), "--home-begins": back.begins } as CSSProperties) }}>{drawn}</div>;
  }
  const over = held.over !== null && held.over !== TABLE, mid = phone ? { x: held.x, y: held.y - FINGER - size / 2 } : middleOf(heldAt(held)), y = mid.y - size / 2;
  return (
    <div data-peek="" data-peek-of={card.uid} data-slip="dragged" aria-hidden="true" style={{ ...AIR, ...(over ? UNDER : {}), left: mid.x - size / 2, top: Math.max(TOP, y), width: size, height: size }}>
      {drawn}
      {!over && (
        <span style={{ position: "absolute", ...(phone ? { bottom: 0 } : { top: 0 }), right: size + 8, width: "max-content", maxWidth: 236, boxSizing: "border-box", padding: "5px 10px 6px", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", fontSize: phone ? 16 : 18, lineHeight: 1.22 }}>
          <span className="display" style={{ display: "block" }}>{nameOf(card.face)}</span>
          {card.face.text}
        </span>
      )}
    </div>
  );
}
const SHORT: Form = { form: "close", px: WORDS_PX[0], head: { beside: true, lines: 2 }, whole: false };
const AIR: CSSProperties = { position: "absolute", zIndex: "var(--z-flight)", pointerEvents: "none" };
/** Whatever is said of the play over him lies on it. */
const UNDER: CSSProperties = { zIndex: "calc(var(--z-live) - 1)" };

/** About the middle of the entry it was lifted as, which says what it is on; a finger's hangs over the finger. */
const placeOf = (held: DragState, laid: { readonly w: number; readonly h: number }, finger: boolean): Rect =>
  finger ? { x: held.x - laid.w / 2, y: held.y - FINGER - laid.h, w: laid.w, h: laid.h } : heldAt(drawnAt(held, laid));
