// The card under the pointer as it is dragged: the slip, whole, and over a foe only what it takes to know it by, clear of
// his numbers. The shell draws its own card there (ui/DragLayer.tsx) and gives it its place; this is drawn over that one,
// which is not seen.

import type { CSSProperties, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { DragState } from "../../../../packages/shell/src/ui/drag.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { nameOf } from "../pages/entry.tsx";
import { Entry, EntrySlip } from "./Entry.tsx";
import type { EntrySpot, Form, Measure } from "./lay.ts";
import { PHONE_SLIP, WORDS_PX, slipIn, slipOf } from "./lay.ts";

/** Over a foe it is its cost and its name alone and hangs above the pointer, so that he, what he is about to do and what it would do to him can be read. */
export const OVER_A_FOE = { w: 168, h: 46, above: 24 } as const;
/** A finger's card hangs over the finger. */
const FINGER = 22, TOP = 8;

export function Dragged(props: { readonly cards: readonly HandCard[]; /** Their places in the row. */ readonly spots: readonly EntrySpot[]; readonly phone: boolean; readonly measure: Measure }): ReactNode {
  const held = useSyncExternalStore(drags.subscribe, drags.get, drags.get), back = useSyncExternalStore(drags.subscribe, drags.getBack, drags.getBack);
  const uid = held?.uid ?? back?.uid, card = props.cards.find((c) => c.uid === uid);
  if (card === undefined || uid === undefined) return null;
  const hides = <style>{`:is([data-drag-ghost="${uid}"], [data-drag-back="${uid}"]) > * { visibility: hidden !important; }`}</style>;
  // Let go over nothing, it goes back into its place as any slip does (ui/hand/moves.ts).
  if (held === null) return hides;
  const spot = props.spots[props.cards.indexOf(card)]!, says = { title: nameOf(card.face), text: card.face.text }, face = { ...card.face, uid: -1 };
  // As large as it was raised in the row.
  const laid = spot.lifted === undefined ? slipOf(says, PHONE_SLIP.w, PHONE_SLIP.px, PHONE_SLIP.most, undefined, props.measure) : slipIn(says, spot.lifted, spot.as.form !== "long", undefined, props.measure);
  const small = held.over !== null && held.over !== TABLE, r = small ? { x: held.x - OVER_A_FOE.w / 2, y: held.y - OVER_A_FOE.above - OVER_A_FOE.h, w: OVER_A_FOE.w, h: OVER_A_FOE.h } : placeOf(held, laid, props.phone);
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
const SHORT: Form = { form: "close", px: WORDS_PX[0], head: { beside: true, lines: 2 }, whole: false };
const AIR: CSSProperties = { position: "absolute", zIndex: "var(--z-flight)", pointerEvents: "none" };
/** Whatever is said of the play over him lies on it. */
const UNDER: CSSProperties = { zIndex: "calc(var(--z-live) - 1)" };

/** Held where it was taken: at the same place of the slip as of the entry in the row. */
const placeOf = (held: DragState, laid: { readonly w: number; readonly h: number }, finger: boolean): Rect =>
  finger ? { x: held.x - laid.w / 2, y: held.y - FINGER - laid.h, w: laid.w, h: laid.h } : { x: held.x - (held.grab.x / held.w) * laid.w, y: held.y - (held.grab.y / held.h) * laid.h, w: laid.w, h: laid.h };
