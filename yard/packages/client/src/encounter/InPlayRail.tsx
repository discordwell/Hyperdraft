// The IN PLAY rail (SPEC §4.2 `habits`): each Habit as a compact card under a
// double rule, as its face prints the type, with its full text; 4 show, then
// "+N MORE" opens the deck drawer. A Habit flashes here when it triggers.

import type { CardUid } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { RulesText } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function InPlayRail(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const { pv, layout, faceOf } = props.m;
  if (pv.habits.length === 0) return <div data-region="in-play" style={at({ ...layout.inPlay, h: 1 }, { pointerEvents: "none" })} />;
  return (
    <div data-region="in-play" style={at(layout.inPlay, { display: "flex", flexDirection: "column", gap: 4, zIndex: "var(--z-live)", height: "auto", maxHeight: layout.inPlay.h, overflow: "hidden" })}>
      <div className="enc-line enc-panel" style={{ alignSelf: "flex-start", padding: "0 4px", boxShadow: "none" }}>
        IN PLAY
      </div>
      {pv.habits.slice(0, 4).map((uid) => {
        const f = faceOf(uid);
        return (
          <div
            key={uid}
            data-card-uid={uid}
            className="paper"
            onContextMenu={(e) => {
              e.preventDefault();
              store.inspect({ kind: "card", uid: uid as CardUid });
            }}
            style={{ padding: "3px 6px", borderTop: "var(--stroke) double var(--ink)", borderBottom: "var(--stroke-hair) solid var(--ink)", fontSize: "var(--fs-2xs)", lineHeight: 1.2, boxShadow: "var(--shadow-hard)" }}
          >
            <div className="display" style={{ fontSize: "var(--fs-sm)" }}>
              {f?.name}
              {f?.upgraded === true ? "+" : ""}
            </div>
            {f !== null && <RulesText text={f.text} />}
          </div>
        );
      })}
      {pv.habits.length > 4 && (
        <button type="button" onClick={() => store.openDrawer("deck")} style={{ minHeight: 28 }}>
          +{pv.habits.length - 4} MORE
        </button>
      )}
    </div>
  );
}
