// The Scene's chips in the lane (rule 49; ui-v2 D1), in place of the Scene
// plaque's words (audit 5.3 C2; the owner, 2026-12-04, BRIEF 5.4: "there are
// way too many words"), for a room that acts nowhere in particular: in the lane
// between Augie's reach and the enemies' row (behind him when his spot leaves no
// room there). A room that acts at a hazard (`scene.at`: the cellar's drain,
// Pier Nine's cold water, Tar Street's fire) stands its chips there, placed with
// the tell and the arrivals (WayChips.tsx). The Scene's name and its sentence
// are each chip's tooltip and the row's accessible name. Once settled its move
// is the plan's (plan.ts): none when a staged spend closes the case first.

import { useSnap } from "../shared/app/context.tsx";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { ScreenPlan } from "./plan.ts";
import { sceneMove, useSceneChips } from "./WayChips.tsx";

export function SceneChips(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, plan } = props;
  const { enc, layout } = m;
  const r = layout.scene;
  const { intent, justIn } = sceneMove(m, plan, snap.intents);
  const scene = useSceneChips(m, intent);
  const chips = enc.scene.at === null ? scene.chips : [];
  return (
    <>
      {/* The Scene's room in the lane: no drawing of its own. */}
      <div data-region="scene" aria-hidden="true" style={at(r, { pointerEvents: "none" })} />
      {chips.length > 0 && (
        <ChipRow
          m={m}
          chips={chips}
          justIn={justIn}
          slot={{ x: r.x, w: r.w, foot: r.y + r.h, over: r.x + r.w / 2, align: "centre" }}
          reduced={props.reduced}
          row={{ "aria-label": `${enc.scene.name}: ${justIn ? "next turn: " : ""}${intent?.text ?? ""}`, "data-scene-chips": "true", "data-nothing": intent?.nothing ?? undefined, onClick: scene.press }}
          cursor="pointer"
        />
      )}
    </>
  );
}
