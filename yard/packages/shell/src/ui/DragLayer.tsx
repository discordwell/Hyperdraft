// The card under the pointer while it is dragged (drag.ts), drawn over the page at the pointer at the size of the card
// it lifted, and the card that springs back when nothing took it. The game's view hands its faces in (`faceOf`), since
// only its model knows them. (The X5 check, 2026-12-08: one size for every ghost drew a bench card two slots wide at a
// hand card's size.)

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import type { CardFace } from "../game.ts";
import { Card } from "./card/Card.tsx";
import type { DragState, DragStore } from "./drag.ts";
import { BACK_MS, drags, refit } from "./drag.ts";

/**
 * `sizeAt`: the size a held card takes over a place that is not its own size (a board's slot smaller than a hand card),
 * so it covers no more than its place; null where it keeps the size it was lifted at. `draw`: the face as it stood in its
 * place, where that is not the shell's whole card.
 */
export function DragLayer(props: { readonly faceOf: (uid: number) => CardFace | null; readonly sizeAt?: (held: DragState) => { readonly w: number; readonly h: number } | null; readonly store?: DragStore; readonly draw?: (face: CardFace, w: number, h: number) => ReactNode }) {
  const store = props.store ?? drags;
  const draw = props.draw ?? ((face, w, h) => <Card face={face} w={w} h={h} kindWord={false} />);
  const held = useSyncExternalStore(store.subscribe, store.get, store.get);
  const size = held === null ? null : (props.sizeAt?.(held) ?? null);
  const s = held === null || size === null ? held : refit(held, size, held);
  const back = useSyncExternalStore(store.subscribe, store.getBack, store.getBack);
  const face = s === null ? null : props.faceOf(s.uid);
  const backFace = back === null ? null : props.faceOf(back.uid);
  return (
    <>
      {s !== null && face !== null && (
        <div data-drag-ghost={s.uid} data-drag-over={s.over ?? undefined} aria-hidden="true" style={{ position: "absolute", left: s.x - s.grab.x, top: s.y - s.grab.y, zIndex: "var(--z-flight)", pointerEvents: "none", transform: "rotate(-3deg)" }}>
          {draw(face, s.w, s.h)}
        </div>
      )}
      {back !== null && backFace !== null && (
        <div key={back.id} data-drag-back={back.uid} aria-hidden="true" style={{ position: "absolute", left: back.x, top: back.y, zIndex: "var(--z-flight)", pointerEvents: "none", opacity: 0, transition: `opacity ${BACK_MS}ms` }}>
          {draw(backFace, back.w, back.h)}
        </div>
      )}
    </>
  );
}
