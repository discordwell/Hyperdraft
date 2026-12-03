// The IN PLAY rail (SPEC §4.2 `habits`): each Habit as a compact card with its
// full text; 4 show, then "+N MORE" opens the deck drawer.

import { useStore } from "../shared/app/context.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function InPlayRail(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const { pv, layout, faceOf } = props.m;
  if (pv.habits.length === 0) return null;
  return (
    <div data-region="in-play" style={at(layout.inPlay, { display: "flex", flexDirection: "column", gap: 4, zIndex: "var(--z-live)" })}>
      <div className="display small">IN PLAY</div>
      {pv.habits.slice(0, 4).map((uid) => {
        const f = faceOf(uid);
        return (
          <div key={uid} data-card-uid={uid} className="paper" style={{ padding: 4, borderTop: "var(--stroke) double var(--ink)", fontSize: "var(--fs-2xs)" }}>
            <div className="display">{f?.name}</div>
            {f?.text}
          </div>
        );
      })}
      {pv.habits.length > 4 && (
        <button type="button" onClick={() => store.openDrawer("deck")}>
          +{pv.habits.length - 4} MORE
        </button>
      )}
    </div>
  );
}
