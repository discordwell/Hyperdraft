// The IN PLAY rail (SPEC §4.2 `habits`): each Habit as a compact card under a
// double rule, as its face prints the type, its name at rest and its text its
// tooltip (screen look 5, defect 8, 2026-12-05: The Fix Is In printed its whole
// 16-word sentence at rest and a hand of ten reached 53 words); 4 show, then
// "+N MORE" opens the deck drawer. A Habit flashes here when it triggers.

import type { CardFaceView, CardUid } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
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
      {pv.habits.slice(0, 4).map((uid) => (
        <Habit key={uid} uid={uid} face={faceOf(uid)} onInspect={() => store.inspect({ kind: "card", uid: uid as CardUid })} />
      ))}
      {pv.habits.length > 4 && (
        <button type="button" onClick={() => store.openDrawer("deck")} style={{ minHeight: 28 }}>
          +{pv.habits.length - 4} MORE
        </button>
      )}
    </div>
  );
}

/** One Habit in play: its name, its words a tooltip; a right click inspects the card. */
function Habit(props: { readonly uid: number; readonly face: CardFaceView | null; readonly onInspect: () => void }) {
  const f = props.face;
  const name = `${f?.name ?? ""}${f?.upgraded === true ? "+" : ""}`;
  const tip = useTip({ title: name, line: f?.text ?? "" });
  return (
    <div
      {...tip}
      data-card-uid={props.uid}
      className="paper display"
      aria-label={`${name}. ${f?.text ?? ""}`}
      onContextMenu={(e) => {
        e.preventDefault();
        props.onInspect();
      }}
      style={{ padding: "3px 6px", borderTop: "var(--stroke) double var(--ink)", borderBottom: "var(--stroke-hair) solid var(--ink)", fontSize: "var(--fs-sm)", lineHeight: 1.2, boxShadow: "var(--shadow-hard)" }}
    >
      {name}
    </div>
  );
}
