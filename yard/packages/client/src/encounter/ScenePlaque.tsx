// The Scene plaque (SPEC §4.2 `scene`, `stalling`): the Scene's name, its
// intent's words when it has one (or the do-nothing action it would act with,
// rule 155), and a Stalling line whenever stalling is not null (rule 153 on an
// empty board, rule 159 in a long fight).

import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useSnap } from "../shared/app/context.tsx";

export function ScenePlaque(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  const { enc, layout } = props.m;
  const intent = snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  const narrow = layout.scene.w < 290;
  return (
    <div data-region="scene" className="paper" style={at(layout.scene, { padding: "4px 8px", border: "var(--stroke) solid var(--ink)", zIndex: "var(--z-live)", boxShadow: "var(--shadow-hard)", overflow: "hidden" })}>
      <div className="display" style={{ fontSize: narrow ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1 }}>
        {enc.scene.name}
      </div>
      {intent !== null ? (
        <div style={{ fontSize: narrow ? "var(--fs-xs)" : "var(--fs-md)", lineHeight: 1.2 }}>{intent.text}</div>
      ) : enc.scene.idle !== null ? (
        <div className="small" data-idle="true">
          {enc.scene.idle}
        </div>
      ) : null}
      {enc.stalling !== null && (
        <div data-stalling={enc.stalling.why} aria-label={`${enc.stalling.text}. Rule ${enc.stalling.why === "noEnemy" ? 153 : 159}.`} style={{ fontSize: narrow ? "var(--fs-xs)" : "var(--fs-md)", lineHeight: 1.2, display: "flex", gap: 4, alignItems: "center" }}>
          <Glyph glyph={{ set: "ui", name: "clock" }} size={14} /> {enc.stalling.text}
        </div>
      )}
    </div>
  );
}
