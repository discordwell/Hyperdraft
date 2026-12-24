// A place before anyone can be drawn in it: its small copy (shared/assets/tiny.ts), then the painting itself, laid where the
// stage will draw it. It stands under the stage's canvas while the stage comes (StageCanvas.tsx), and by itself while the
// fight's whole screen is still on its way (`ComingFight`).

import { useEffect, useRef } from "react";
import { useSnap } from "../shared/app/context.tsx";
import { plateOf, resolveAsset } from "../shared/assets/resolve.ts";
import { tinyOf } from "../shared/assets/tiny.ts";
import { useWhole } from "../shared/assets/whole.ts";
import { encounterLayout } from "../shared/layout/encounter.ts";
import type { Frame, Rect } from "../shared/layout/screens.ts";
import { shadeCss, shadeStops } from "./shade.ts";

export type Place = { readonly plateKey: string; readonly act: number; readonly mirror: boolean; readonly picture: Rect };

/** `painted`: the painting too, not its small copy alone. `onHere`: the painting has come, or cannot. */
export function SoftPlace(props: { readonly place: Place; readonly painted: boolean; readonly onHere: () => void }) {
  const s = props.place;
  const tiny = tinyOf(s.plateKey, s.act);
  const url = resolveAsset(s.plateKey, s.act)?.url ?? null;
  const none = props.painted && url === null;
  useEffect(() => {
    if (none) props.onHere();
  }, [none]);
  const at = useRef<HTMLImageElement>(null);
  useWhole(at, props.painted ? url : null);
  if (tiny === null && !props.painted) return null;
  return (
    <div data-soft-place={s.plateKey} style={{ position: "absolute", left: s.picture.x, top: s.picture.y, width: s.picture.w, height: s.picture.h, background: tiny === null ? undefined : `center / 100% 100% no-repeat url(${tiny})`, transform: s.mirror ? "scaleX(-1)" : undefined }}>
      {props.painted && url !== null && <img ref={at} src={url} alt="" draggable={false} fetchPriority="high" decoding="sync" onLoad={props.onHere} onError={props.onHere} style={{ display: "block", width: "100%", height: "100%" }} />}
    </div>
  );
}

/** Who stands in the row moves nobody's place: the picture's rectangle is the window's alone. */
const NOBODY = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** What a fight leaves behind it: its place with nobody in it, and the shade under the table, each where the stage drew it, so that nothing moves as the stage goes. */
export function PlaceAfter(props: { readonly frame: Frame; readonly plateKey: string; readonly act: number; readonly mirror: boolean }) {
  const { picture, bottom, unit } = encounterLayout(props.frame, NOBODY);
  const st = shadeStops({ bandTop: bottom.y, unit, picture });
  return (
    <>
      <SoftPlace place={{ plateKey: props.plateKey, act: props.act, mirror: props.mirror, picture }} painted onHere={() => undefined} />
      <div style={{ position: "absolute", left: 0, right: 0, top: st.top, bottom: 0, background: shadeCss(st) }} />
    </>
  );
}

/** The fight's place, while the fight's own screen is on its way. */
export function ComingFight(props: { readonly frame: Frame; readonly onHere: () => void }) {
  const snap = useSnap();
  const enc = snap.encounter;
  if (enc === null) return null;
  const act = snap.obs?.run.act ?? 1;
  const place = snap.stage?.place ?? enc.stage.place;
  return (
    <div data-region="encounter-coming" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <SoftPlace place={{ plateKey: plateOf(place.plate, enc.case.id, act), act, mirror: place.mirror, picture: encounterLayout(props.frame, NOBODY).picture }} painted onHere={props.onHere} />
    </div>
  );
}
