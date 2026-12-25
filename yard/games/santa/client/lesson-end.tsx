// The Tutorial done: the page goes dark, his ten lights are on, and one sentence says that it was all of it. Then the title, or his run.

import type { CoachedEnd } from "../../../packages/shell/src/game.ts";
import { LIMIT } from "../content/limit.ts";
import { LimitStrip } from "./light.tsx";

const View: CoachedEnd["View"] = ({ w, h }) => (
  <div style={{ width: w, height: h, display: "grid", placeItems: "center", background: "color-mix(in srgb, var(--ink) 78%, transparent)" }}><LimitStrip left={LIMIT} h={Math.min(h * 0.16, w * 0.06)} /></div>
);
export const lessonEnd: CoachedEnd = { says: "That is all of it. Now a whole night.", ms: 3200, picture: "room/living", View };
