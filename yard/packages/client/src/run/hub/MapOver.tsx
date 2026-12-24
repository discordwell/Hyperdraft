// The wall map over any page of a run (the corner's sign and M: shared/ui/Corner.tsx), to look at while he decides
// something else: the leads still open and until when, what the act holds and on which day, his days off left, and where
// he is. The page under it stays as it was. The corner's signs keep clear of it.

import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useFrameNow } from "../../shared/layout/phone.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { useHis } from "../../shared/ui/His.tsx";
import { signsOf } from "../../shared/ui/Corner.tsx";
import { Sheet } from "../../shared/ui/Drawer.tsx";
import { CityMap } from "./CityMap.tsx";

const RIM = 6;
/** The painting's width over its height. */
const SHAPE = 1.6;

/** Where the sheet lies: under the signs on a desk; on a phone, whose height it needs, at their left. */
export function mapSheet(frame: Frame, signs: { readonly w: number; readonly h: number }): Rect {
  const { w: W, h: H } = frame.size;
  const phone = frame.form === "phone";
  const room = phone ? { x: 8, y: 6, w: W - signs.w - 20, h: H - 12 } : { x: 40, y: signs.h + 10, w: W - 80, h: H - signs.h - 34 };
  const w = Math.min(room.w, (room.h - 2 * RIM) * SHAPE + 2 * RIM);
  const h = (w - 2 * RIM) / SHAPE + 2 * RIM;
  return { x: room.x + (room.w - w) / 2, y: room.y + (room.h - h) / 2, w, h };
}

export function MapOver() {
  const store = useStore();
  const snap = useSnap();
  const frame = useFrameNow();
  const his = useHis();
  const session = store.currentSession();
  if (frame === null || session === null) return null;
  // The act that closed stands on the pages before the next one's card.
  const closing = snap.seam !== null && (snap.seam.phase === "close" || snap.seam.phase === "closing" || snap.seam.phase === "heal");
  const signs = signsOf(snap, frame.form === "phone").length;
  const at = mapSheet(frame, { w: signs > 4 ? his.tabs : his.signs, h: his.head });
  return (
    <Sheet title="Map" kind="map" className="map-sheet" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
      <CityMap frame={{ ...frame, size: { w: at.w - 2 * RIM, h: at.h - 2 * RIM } }} over={session.city(closing)} />
    </Sheet>
  );
}
