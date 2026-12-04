// The Scene's chips (rules 49, 179; ui-v2 D1, D12), in place of the Scene
// plaque's words (audit 5.3 C2; the owner, 2026-12-04, BRIEF 5.4: "there are
// way too many words"): what the room does this enemy turn as chips, the cold
// water or the fire and the number that lands, the drain's arrival dashed with
// 0 when it would do nothing (rule 155), and a wave's tell, the paper door with
// the faces of who comes in and how many. They stand in the lane between
// Augie's reach and the enemies' row. The Scene's name and its sentences are
// each chip's tooltip and the row's accessible name.

import { useSnap } from "../shared/app/context.tsx";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips, tellChip } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function SceneChips(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const snap = useSnap();
  const { m } = props;
  const { enc, layout } = m;
  const intent = snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
  const tell = enc.scene.tell;
  const steps = stepsOf(enc.beats);
  const chips: Chip[] = [
    ...(intent === null ? [] : intentChips(intent, { actor: null, you: m.pv.statuses, meter: enc.meter, stepName: (key) => steps.find((s) => s.key === key)?.name ?? key })),
    ...(tell === null ? [] : [tellChip(tell)]),
  ];
  const said = [intent === null ? null : `${enc.scene.name}: ${intent.text}`, tell === null ? null : tell.text].filter((x) => x !== null).join(". ");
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
          row={{ "aria-label": said, "data-scene-chips": "true", "data-nothing": intent?.nothing ?? undefined, "data-tell": tell === null ? undefined : tell.text }}
        />
      )}
    </>
  );
}
