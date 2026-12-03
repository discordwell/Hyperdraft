// The intent lane (SPEC §4.2 `IntentView`, §1 #7): one bubble per enemy slot at
// one height, the intent's text verbatim, a fist when it attacks, a dashed
// frame when it hesitates, "?" under hidden intents. When a number counts a
// status the screen does not show yet (rule 47, `byThen`), the bubble says
// which. An enemy with no intent that would act with a do-nothing action
// shows that action in a dashed bubble (rule 155). `intent.action` is never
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
        const view = enc.enemies.find((x) => x.uid === e.uid) ?? null;
        const intent = snap.intents.has(key) ? snap.intents.get(key)! : (view?.intent ?? null);
        const small = r.w < 130;
        const base = { padding: "3px 5px", fontSize: small ? "var(--fs-xs)" : "var(--fs-md)", lineHeight: 1.2, overflow: "hidden", display: "flex", gap: 4, alignItems: "flex-start", zIndex: "var(--z-live)", height: "auto", maxHeight: r.h } as const;
        if (enc.intentsHidden)
          return (
            <div key={e.uid} data-bubble={e.uid} className="paper display" aria-label="Intent hidden" style={at(r, { ...base, justifyContent: "center", border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-xl)" })}>
              ?
            </div>
          );
        if (intent === null) {
          if (view?.idle == null) return null;
          return (
            <div key={e.uid} data-bubble={e.uid} data-idle="true" className="ink" style={at(r, { ...base, border: "var(--stroke-hair) dashed var(--paper)" })}>
              <Glyph glyph={{ set: "intent", name: "hesitate" }} size={14} />
              <span>{view.idle}</span>
            </div>
          );
        }
        return (
          <div
            key={e.uid}
            data-bubble={e.uid}
            data-attack={intent.attack !== null ? "true" : undefined}
            className="paper"
            role="note"
            aria-label={`${view?.cast ?? view?.name ?? "Enemy"} intends: ${intent.text}${intent.byThen.length > 0 ? `, counting ${intent.byThen.join(", ")}` : ""}`}
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            style={at(r, { ...base, border: `var(--stroke) ${intent.hesitate ? "dashed" : "solid"} var(--ink)`, boxShadow: "var(--shadow-hard)" })}
          >
            {intent.attack !== null && <Glyph glyph={{ set: "intent", name: "attack" }} size={small ? 14 : 18} title="attack" />}
            <span style={{ display: "-webkit-box", WebkitLineClamp: intent.byThen.length > 0 ? 2 : 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {intent.text}
              {intent.byThen.length > 0 && (
                <span className="small" data-by-then="true" style={{ display: "block" }}>
                  by then: {intent.byThen.join(", ")}
                </span>
              )}
            </span>
          </div>
        );
      })}
    </>
  );
}
