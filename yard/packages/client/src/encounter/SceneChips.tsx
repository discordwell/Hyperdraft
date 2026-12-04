// The Scene's chips (rule 49; ui-v2 D1), in place of the Scene plaque's words
// (audit 5.3 C2; the owner, 2026-12-04, BRIEF 5.4: "there are way too many
// words"): what the room does this enemy turn as chips, the cold water or the
// fire and the number that lands, the drain's arrival dashed with 0 when it
// would do nothing (rule 155). They stand in the lane between Augie's reach
// and the enemies' row (behind him when his spot leaves no room there): the
// observation does not say where in the picture the room's hazard is
// (notes/screen-core-asks.md item 4). A wave's tell stands at its way in
// (TellChip.tsx). The Scene's name and its sentence are each chip's tooltip
// and the row's accessible name. Once settled its move is the plan's
// (plan.ts): none when a staged spend closes the case first.

import { useSnap } from "../shared/app/context.tsx";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { ScreenPlan } from "./plan.ts";
import { plannedIntent, sceneActor } from "./plan.ts";

export function SceneChips(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m, plan } = props;
  const { enc, layout } = m;
  const intent = plan !== null ? plannedIntent(plan, sceneActor(plan.plan)) : snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  const steps = stepsOf(enc.beats);
  const chips: Chip[] = intent === null ? [] : intentChips(intent, { actor: null, you: m.pv.statuses, meter: enc.meter, stepName: (key) => steps.find((s) => s.key === key)?.name ?? key });
  const said = intent === null ? "" : `${enc.scene.name}: ${intent.text}`;
  const r = layout.scene;
  return (
    <>
      {/* The Scene's room in the lane: no drawing of its own. */}
      <div data-region="scene" aria-hidden="true" style={at(r, { pointerEvents: "none" })} />
      {chips.length > 0 && (
        <ChipRow
          m={m}
          chips={chips}
          slot={{ x: r.x, w: r.w, foot: r.y + r.h, over: r.x + r.w / 2, align: "centre" }}
          reduced={props.reduced}
          row={{ "aria-label": said, "data-scene-chips": "true", "data-nothing": intent?.nothing ?? undefined }}
        />
      )}
    </>
  );
}
