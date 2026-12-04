// The Scene's chips (rule 49; ui-v2 D1), in place of the Scene plaque's words
// (audit 5.3 C2; the owner, 2026-12-04, BRIEF 5.4: "there are way too many
// words"): what the room does this enemy turn as chips, the cold water or the
// fire and the number that lands, the drain's arrival dashed with 0 when it
// would do nothing (rule 155). They stand on the hazard, where the room acts
// (`scene.at`: the cellar's drain, Pier Nine's cold water, Tar Street's fire),
// above whoever stands there; a room that acts nowhere in particular keeps them
// in the lane between Augie's reach and the enemies' row (behind him when his
// spot leaves no room there). A wave's tell stands at its way in
// (TellChip.tsx). The Scene's name and its sentence are each chip's tooltip
// and the row's accessible name. Once settled its move is the plan's
// (plan.ts): none when a staged spend closes the case first.

import type { Mark } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { standAt } from "../shared/layout/stand.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import type { ScreenPlan } from "./plan.ts";
import { plannedIntent, sceneActor } from "./plan.ts";

/** About a room chip row's width at u = 1 (a glyph and a number), what it keeps clear of under it. */
const ROW_W = 96;
/** The gap a room's chips keep over what stands under them. */
const GAP = 6;

/**
 * Where the room's chips stand for a hazard at `at`: their foot on its spot in the picture, centred over it, raised
 * above any head and chip that stands under them, and kept under the run bar and clear of the case band.
 */
export function roomSlot(m: EncounterModel, at: Mark): ChipSlot {
  const l = m.layout;
  const u = l.u;
  const half = (ROW_W * u) / 2;
  const spot = standAt(l.picture, at);
  const x = Math.max(8 + half, Math.min(l.backdrop.w - 8 - half, spot.x));
  const under = (a: number, w: number) => a < x + half && a + w > x - half;
  let foot = spot.y;
  l.enemySlots.forEach((sl, i) => {
    if (!under(sl.x, sl.w)) return;
    const chips = l.chips[i];
    foot = Math.min(foot, l.floor - (l.enemyHeights[i] ?? 0) - GAP * u, chips === undefined ? Infinity : chips.foot - CHIP_H * u - GAP * u);
  });
  if (under(l.augie.feet.x - l.augie.height * 0.2, l.augie.height * 0.4)) foot = Math.min(foot, l.augie.feet.y - l.augie.height - GAP * u);
  // Never in the band: a hazard high in the picture (Tar Street's fire) stands under it there.
  const top = (under(l.band.x, l.band.w) ? Math.max(l.band.y + l.band.h, l.runBar.y + l.runBar.h) : l.runBar.y + l.runBar.h) + CHIP_H * u + 4;
  foot = Math.max(top, foot);
  const from = Math.max(4, x - 2 * half);
  return { x: from, w: Math.min(l.backdrop.w - 4, x + 2 * half) - from, foot, over: x, align: "centre" };
}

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
          slot={enc.scene.at !== null ? roomSlot(m, enc.scene.at) : { x: r.x, w: r.w, foot: r.y + r.h, over: r.x + r.w / 2, align: "centre" }}
          reduced={props.reduced}
          row={{ "aria-label": said, "data-scene-chips": "true", "data-scene-at": enc.scene.at === null ? undefined : "hazard", "data-nothing": intent?.nothing ?? undefined }}
        />
      )}
    </>
  );
}
