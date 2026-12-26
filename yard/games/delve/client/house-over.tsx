// The page's own picture over the course while the King stands in his walking house: the stage's ends above the blocks, and
// his feet come down on them (skin/king-house.ts draws them there, skin/theatre.tsx gives it the picture). The Gas Toad's gas
// burns on it as well (skin/gas-fire.ts).

import type { FightLayout } from "./table.tsx";
import { blockAt } from "./table.tsx";
import { unitOf } from "./skin/rooms.ts";

/** It takes no pointer, and plates and cards are under it. */
export function OverCourse({ l }: { readonly l: FightLayout }) {
  const unit = unitOf(l.stage), foot = blockAt(l.course, 0), w = Math.ceil(l.stage.w / unit), h = Math.ceil((foot.y + foot.h - l.stage.y) / unit);
  return <canvas data-over-course="" aria-hidden="true" width={w} height={h} style={{ position: "absolute", left: l.stage.x, top: l.stage.y, width: w * unit, height: h * unit, imageRendering: "pixelated", pointerEvents: "none", zIndex: 6 }} />;
}
