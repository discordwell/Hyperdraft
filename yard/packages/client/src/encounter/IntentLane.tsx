// The intent lane (SPEC §4.2 `IntentView`, §1 #7): one bubble per enemy slot at
// one height, the intent's text verbatim, a fist when it attacks, a dashed
// frame when it hesitates, "?" under hidden intents. `intent.action` is never
// drawn. Bubbles flip as `intent` cues land.

import { useSnap, useStore } from "../shared/app/context.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function IntentLane(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const store = useStore();
  const { enc, pv, layout } = props.m;
  return (
    <>
      <div data-region="intent-lane" style={at(layout.intentLane, { pointerEvents: "none" })} />
      {pv.enemies.map((e, i) => {
        const r = layout.bubbles[i];
        if (r === undefined) return null;
        const key = `e${e.uid}`;
        const intent = snap.intents.has(key) ? snap.intents.get(key)! : (enc.enemies.find((x) => x.uid === e.uid)?.intent ?? null);
        if (enc.intentsHidden)
          return (
            <div key={e.uid} data-bubble={e.uid} className="paper display" style={at(r, { textAlign: "center", border: "var(--stroke) solid var(--ink)" })}>
              ?
            </div>
          );
        if (intent === null) return null;
        return (
          <div
            key={e.uid}
            data-bubble={e.uid}
            className="paper"
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            style={at(r, { padding: 4, border: `var(--stroke) ${intent.hesitate ? "dashed" : "solid"} var(--ink)`, fontSize: "var(--fs-md)", overflow: "hidden", display: "flex", gap: 4, alignItems: "flex-start", zIndex: "var(--z-live)" })}
          >
            {intent.attack !== null && <Glyph glyph={{ set: "intent", name: "attack" }} size={18} title="attack" />}
            <span style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{intent.text}</span>
          </div>
        );
      })}
    </>
  );
}
