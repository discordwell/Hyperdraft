// The card under the pointer while it is dragged (drag.ts), drawn over the page at the pointer, and the card that
// springs back when nothing took it. The game's view hands its faces in (`faceOf`), since only its model knows them.

import { useSyncExternalStore } from "react";
import type { CardFace } from "../game.ts";
import { Card } from "./card/Card.tsx";
import type { DragStore } from "./drag.ts";
import { BACK_MS, drags } from "./drag.ts";

export function DragLayer(props: { readonly faceOf: (uid: number) => CardFace | null; readonly w: number; readonly h: number; readonly store?: DragStore }) {
  const store = props.store ?? drags;
  const s = useSyncExternalStore(store.subscribe, store.get, store.get);
  const back = useSyncExternalStore(store.subscribe, store.getBack, store.getBack);
  const face = s === null ? null : props.faceOf(s.uid);
  const backFace = back === null ? null : props.faceOf(back.uid);
  return (
    <>
      {s !== null && face !== null && (
        <div data-drag-ghost={s.uid} data-drag-over={s.over ?? undefined} aria-hidden="true" style={{ position: "absolute", left: s.x - s.grab.x, top: s.y - s.grab.y, zIndex: "var(--z-flight)", pointerEvents: "none", transform: "rotate(-3deg)" }}>
          <Card face={face} w={props.w} h={props.h} kindWord={false} />
        </div>
      )}
      {back !== null && backFace !== null && (
        <div key={back.id} data-drag-back={back.uid} aria-hidden="true" style={{ position: "absolute", left: back.x, top: back.y, zIndex: "var(--z-flight)", pointerEvents: "none", opacity: 0, transition: `opacity ${BACK_MS}ms` }}>
          <Card face={backFace} w={props.w} h={props.h} kindWord={false} />
        </div>
      )}
    </>
  );
}
