// The wall map over any page of a run (the corner's sign and M: shared/ui/Corner.tsx), to look at while he decides
// something else: the leads still open and until when, what the act holds and on which day, his days off left, and where
// he is. The page under it stays as it was, and what he is choosing from there stays in sight beside it. The corner's
// signs keep clear of it.

import { wordsOf } from "@yard/core";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useFrameNow } from "../../shared/layout/phone.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { useHis } from "../../shared/ui/His.tsx";
import { roomOf, signsOf } from "../../shared/ui/Corner.tsx";
import { Sheet } from "../../shared/ui/Drawer.tsx";
import { offerLay, onOffer } from "../on-offer.ts";
import { CityMap } from "./CityMap.tsx";
import { OnOffer } from "./OnOffer.tsx";

const RIM = 6;
/** The painting's width over its height. */
const SHAPE = 1.6;

/** The air between the map and what he is choosing from, and from there to the page's edge; and how much of its size the map keeps before it moves over. */
const BESIDE = { gap: 14, edge: 10, least: 0.86 } as const;

/** Where the sheet lies: under the signs on a desk; on a phone, whose height it needs, at their left. `beside`: how wide what lies at its right is (OnOffer.tsx), which it makes room for. */
function mapSheet(frame: Frame, signs: { readonly w: number; readonly h: number }, beside = 0): Rect {
  const { w: W, h: H } = frame.size;
  const phone = frame.form === "phone";
  const room = phone ? { x: 8, y: 6, w: W - Math.max(signs.w, beside) - 20, h: H - 12 } : { x: 40, y: signs.h + 10, w: W - 80, h: H - signs.h - 34 };
  const across = Math.min(room.w, (room.h - 2 * RIM) * SHAPE + 2 * RIM), middle = room.x + (room.w - across) / 2;
  const tall = (w: number) => (w - 2 * RIM) / SHAPE + 2 * RIM;
  if (beside === 0) return { x: middle, y: room.y + (room.h - tall(across)) / 2, w: across, h: tall(across) };
  // It gives up a little of its size before it lies over his leaf, whose money he weighs a price against.
  const end = W - BESIDE.edge - beside - BESIDE.gap;
  const w = Math.min(across, end - room.x, Math.max(across * BESIDE.least, end - middle));
  return { x: Math.min(middle, end - w), y: phone ? room.y + (room.h - tall(w)) / 2 : room.y, w, h: tall(w) };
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
  // The page's foot stays free on a desk: UNDO, and the way on without any of it.
  const top = his.head + (phone ? 6 : 10), high = frame.size.h - top - (phone ? 6 : 80);
  // A shop only looked at is his page as well, before the day is spent on it.
  const page = snap.ask === "fence" ? session.lookDayOff("fence") : snap.shown;
  const offered = page === null || snap.seam !== null || snap.cutscene !== null ? [] : onOffer(page, wordsOf(store.game));
  const lay = page === null || offered.length === 0 ? null : offerLay(offered, phone, { w: frame.size.w, h: high });
  const at = mapSheet(frame, { w: roomOf(signs) === "--his-tabs" ? his.tabs : his.signs, h: his.head }, lay?.w);
  return (
    <Sheet title="Map" kind="map" className="map-sheet" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
      <CityMap frame={{ ...frame, size: { w: at.w - 2 * RIM, h: at.h - 2 * RIM } }} over={session.city(closing)} />
      {lay !== null && <OnOffer offered={offered} lay={lay} act={page!.run.act} phone={phone} style={{ left: at.w - RIM + BESIDE.gap, top: top - at.y - RIM, maxHeight: high }} />}
    </Sheet>
  );
}
