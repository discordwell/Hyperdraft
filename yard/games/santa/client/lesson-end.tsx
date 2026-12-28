// The Tutorial done: the page is dark, his ten lights are on, and one sentence says that it was all of it. Then the title, or his run. Nothing of the
// map is seen through it: a newcomer wanted to drive on over it, and its bar had a second sound button on the menu (2026-12-27).

import type { CoachedEnd } from "../../../packages/shell/src/game.ts";
import { LIMIT } from "../content/limit.ts";
import { LimitStrip } from "./light.tsx";

const View: CoachedEnd["View"] = ({ w, h }) => (
  <div style={{ width: w, height: h, display: "grid", placeItems: "center", background: "var(--ink)" }}><LimitStrip left={LIMIT} h={Math.min(h * 0.16, w * 0.06)} /></div>
);
export const lessonEnd: CoachedEnd = { says: "That is all of it. Now a whole night.", ms: 3200, picture: "room/living", View };
