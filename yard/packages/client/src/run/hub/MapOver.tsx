// The wall map over any page of a run (the corner's sign and M: shared/ui/Corner.tsx), to look at while he decides
// something else: the leads still open and until when, what the act holds and on which day, his days off left, and where
// he is. The page under it stays as it was, and what he is choosing from there stays in sight beside it. The corner's
// signs keep clear of it.

import { wordsOf } from "@yard/core";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useFrameNow } from "../../shared/layout/phone.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { useHis } from "../../shared/ui/His.tsx";
import { signsOf } from "../../shared/ui/Corner.tsx";
import { Sheet } from "../../shared/ui/Drawer.tsx";
import { offerLay, onOffer } from "../on-offer.ts";
import { CityMap } from "./CityMap.tsx";
import { OnOffer } from "./OnOffer.tsx";

const RIM = 6;
/** The painting's width over its height. */
const SHAPE = 1.6;

/** The air between the map and what he is choosing from, and from there to the page's edge. */
const BESIDE = { gap: 14, edge: 10 } as const;

/** Where the sheet lies: under the signs on a desk; on a phone, whose height it needs, at their left. `beside`: how wide what lies at its right is (OnOffer.tsx), which it makes room for. */
export function mapSheet(frame: Frame, signs: { readonly w: number; readonly h: number }, beside = 0): Rect {
  const { w: W, h: H } = frame.size;
  const phone = frame.form === "phone";
  const room = phone ? { x: 8, y: 6, w: W - Math.max(signs.w, beside) - 20, h: H - 12 } : { x: 40, y: signs.h + 10, w: W - 80, h: H - signs.h - 34 };
  const most = beside === 0 ? room.w : Math.min(room.w, W - BESIDE.edge - beside - BESIDE.gap - room.x);
  const w = Math.min(most, (room.h - 2 * RIM) * SHAPE + 2 * RIM);
  const h = (w - 2 * RIM) / SHAPE + 2 * RIM;
  const middle = room.x + (room.w - w) / 2;
  return { x: beside === 0 ? middle : Math.min(middle, W - BESIDE.edge - beside - BESIDE.gap - w), y: room.y + (room.h - h) / 2, w, h };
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
  const phone = frame.form === "phone";
  const top = his.head + (phone ? 6 : 10), high = frame.size.h - top - (phone ? 6 : 24);
  // A shop only looked at is his page as well, before the day is spent on it.
  const page = snap.ask === "fence" ? session.lookDayOff("fence") : snap.shown;
  const offered = page === null || snap.seam !== null || snap.cutscene !== null ? [] : onOffer(page, wordsOf(store.game));
  const lay = page === null || offered.length === 0 ? null : offerLay(offered, phone, { w: frame.size.w, h: high });
  const at = mapSheet(frame, { w: signs > 4 ? his.tabs : his.signs, h: his.head }, lay?.w);
  return (
    <Sheet title="Map" kind="map" className="map-sheet" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
      <CityMap frame={{ ...frame, size: { w: at.w - 2 * RIM, h: at.h - 2 * RIM } }} over={session.city(closing)} />
      {lay !== null && <OnOffer offered={offered} lay={lay} act={page!.run.act} phone={phone} style={{ left: at.w - RIM + BESIDE.gap, top: top - at.y - RIM, maxHeight: high }} />}
    </Sheet>
  );
}
