// The Scene plaque (SPEC §4.2 `scene`, `stalling`): the Scene's name, its
// intent's words when it has one, and a Stalling line whenever stalling is
// not null (rule 153 on an empty board, rule 159 in a long fight).

import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useSnap } from "../shared/app/context.tsx";

export function ScenePlaque(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, layout } = props.m;
  const intent = snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  return (
    <div data-region="scene" className="paper" style={at(layout.scene, { padding: 6, border: "var(--stroke) solid var(--ink)", zIndex: "var(--z-live)" })}>
      <div className="display">{enc.scene.name}</div>
      {intent !== null && <div style={{ fontSize: "var(--fs-md)" }}>{intent.text}</div>}
      {enc.stalling !== null && (
        <div data-stalling={enc.stalling.why} aria-label={`${enc.stalling.text}. Rule ${enc.stalling.why === "noEnemy" ? 153 : 159}.`} style={{ fontSize: "var(--fs-md)" }}>
          <Glyph glyph={{ set: "ui", name: "clock" }} size={14} /> {enc.stalling.text}
        </div>
      )}
    </div>
  );
}
