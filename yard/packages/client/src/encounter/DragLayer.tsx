// While a card is dragged (SPEC §6.1 item 3): the two destinations light at
// once, the stage labelled PLAY and the case band and clip labelled SPEND, and
// the one under the card turns solid. The card follows the pointer, except a
// card that names a target over the stage: it stands lifted in its place and
// the aim's rings and line (AimLayer) say where it goes, so it never covers
// the target's plate, bar or chips (screen look 1, defect 6).

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { Card } from "../shared/ui/card/Card.tsx";
import type { DragBack } from "./drag.ts";
import { BACK_MS, dragOf } from "./drag.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** A card springing back from where it was let go to its place in the hand or the clip. */
function Back(props: { readonly m: EncounterModel; readonly back: DragBack; readonly home: Rect; readonly reduced: boolean }) {
  const { m, back, home } = props;
  const [landed, setLanded] = useState(props.reduced);
  useLayoutEffect(() => {
    const raf = requestAnimationFrame(() => setLanded(true));
    return () => cancelAnimationFrame(raf);
  }, [back.id]);
  const face = m.faceOf(back.uid);
  if (face === null) return null;
  const p = landed ? { x: home.x, y: home.y } : { x: back.x, y: back.y };
  return (
    <div data-springing={back.uid} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${p.x}px, ${p.y}px)`, transition: props.reduced ? undefined : `transform ${BACK_MS}ms cubic-bezier(.2, 1.3, .4, 1)`, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={face} act={m.act} w={home.w} h={home.h} />
    </div>
  );
}

export function DragLayer(props: { readonly m: EncounterModel; readonly spendable: ReadonlySet<number>; readonly parked: Rect | null; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const d = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const back = useSyncExternalStore(drag.subscribe, drag.getBack, drag.getBack);
  const { m } = props;
  if (d === null) {
    if (back === null) return null;
    const slot = back.from === "hand" ? m.layout.handCards[m.hand.findIndex((h) => h.uid === back.uid)] : m.layout.clipSlots[snap.staging.spend.indexOf(back.uid)];
    return slot === undefined ? null : <Back m={m} back={back} home={back.from === "hand" ? slot : { ...slot, w: m.layout.card.w, h: m.layout.card.h }} reduced={props.reduced} />;
  }
  const l = m.layout;
  const face = m.faceOf(d.uid);
  const options = m.playsOf(d.uid);
  const targeted = options.some((o) => o.target !== null);
  const canSpend = d.from === "hand" && props.spendable.has(d.uid);
  const playLabel = options.length === 0 ? "CANNOT BE PLAYED NOW" : targeted ? "PLAY ON A TARGET" : "PLAY";
  return (
    <div data-region="drag" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      <div className="enc-zone" data-zone="play" data-hot={d.zone === "play" ? "true" : undefined} style={at({ x: l.stage.x + 8, y: l.stage.y + 8, w: l.stage.w - 16, h: l.stage.h - 16 })}>
        <span className="enc-zone-label">{playLabel} ▲</span>
      </div>
      {canSpend && (
        <>
          <div className="enc-zone" data-zone="spend" data-hot={d.zone === "spend" ? "true" : undefined} style={at({ x: l.caseBand.x + 4, y: l.caseBand.y + 4, w: l.caseBand.w - 8, h: l.caseBand.h - 8 })}>
            <span className="enc-zone-label" style={{ marginTop: l.caseBand.h / 2 - 22 }}>
              SPEND ON THE CASE ▸
            </span>
          </div>
          <div className="enc-zone" data-zone="spend" data-hot={d.zone === "spend" ? "true" : undefined} style={at({ x: l.clip.x - 4, y: l.clip.y - 4, w: l.clip.w + 8, h: l.endTurn.y - l.clip.y })}>
            <span className="enc-zone-label">SPEND ▸</span>
          </div>
        </>
      )}
      {face !== null && props.parked !== null && (
        <div data-dragged={d.uid} data-parked="true" style={{ position: "absolute", left: props.parked.x, top: props.parked.y, boxShadow: "0 0 0 3px var(--aim-ring), var(--shadow-hard)", borderRadius: "var(--radius-card)" }}>
          <Card face={face} act={m.act} w={props.parked.w} h={props.parked.h} />
        </div>
      )}
      {face !== null && props.parked === null && (
        <div data-dragged={d.uid} style={{ position: "absolute", left: d.x - d.grab.x, top: d.y - d.grab.y, transform: "rotate(-3deg)", boxShadow: "var(--shadow-hard)" }}>
          <Card face={face} act={m.act} w={l.card.w} h={l.card.h} />
        </div>
      )}
    </div>
  );
}
