// While a card is dragged (SPEC §6.1 item 3): the two destinations light at
// once, the stage labelled PLAY and the case band and clip labelled SPEND, and
// the one under the card turns solid. A targeted card lights its legal
// targets' plates instead of the whole stage. The card follows the pointer.

import { useSyncExternalStore } from "react";
import { useStore } from "../shared/app/context.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { dragOf } from "./drag.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function DragLayer(props: { readonly m: EncounterModel; readonly spendable: ReadonlySet<number> }) {
  const store = useStore();
  const drag = dragOf(store);
  const d = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  if (d === null) return null;
  const { m } = props;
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
      {targeted &&
        m.pv.enemies.map((e, i) => {
          const r = l.enemyPlates[i];
          const legal = options.some((o) => o.target === e.uid);
          if (r === undefined || !legal) return null;
          return <div key={e.uid} className="enc-zone" data-zone="target" data-hot={d.target === e.uid ? "true" : undefined} style={at({ x: r.x - 6, y: (l.enemySlots[i]?.y ?? r.y) + 40, w: r.w + 12, h: r.y + r.h - (l.enemySlots[i]?.y ?? r.y) - 34 })} />;
        })}
      {face !== null && (
        <div style={{ position: "absolute", left: d.x - d.grab.x, top: d.y - d.grab.y, transform: "rotate(-3deg)", boxShadow: "var(--shadow-hard)" }}>
          <Card face={face} act={m.act} w={l.card.w} h={l.card.h} />
        </div>
      )}
    </div>
  );
}
