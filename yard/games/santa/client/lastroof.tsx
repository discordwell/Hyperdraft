// The last roof (under.md, "The last fight"): the ridge of the last house, the sea behind Krampus, and to the left the whole dark world, roof behind
// roof. The four who pulled stand further up on it.

import { useSyncExternalStore } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { onRoof, roofNow } from "./last.ts";
import { PICTURES } from "./painted.ts";
import { INK } from "./skin.tsx";

/** The row of the painted roof that everybody stands on, as a share of its height. */
const STANDS = 0.76;
const useRoof = () => useSyncExternalStore(onRoof, roofNow, roofNow);

/** Everything behind the figures of the last fight; the arguments are the room's (room.tsx `RoomBehind`). */
export function LastRoof(props: { readonly rect: Rect; readonly feet: number; readonly apron: number; readonly u: number }) {
  const { rect, feet, apron, u } = props, { deer } = useRoof(), w = rect.w, painted = PICTURES["lastroof"]!;
  const high = Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - STANDS), feet / STANDS), wide = (high * painted.w) / painted.h;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      <img src={painted.url} alt="" style={{ position: "absolute", left: w - wide, top: feet - high * STANDS, width: wide, height: high, maxWidth: "none" }} />
      {deer.map((id, i) => { const p = PICTURES[`reindeer.${id}`], h = 88 * u; return p === undefined ? null : <img key={id} src={p.url} alt="" style={{ position: "absolute", left: w * (0.337 + i * 0.064) - (h * p.w) / p.h / 2, top: feet - 62 * u - h, height: h, width: (h * p.w) / p.h, maxWidth: "none", filter: "brightness(.62) saturate(.8)" }} />; })}
    </div>
  );
}
