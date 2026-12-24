// The measures of the page a run ends on (run/end/EndPage.tsx) that something outside it asks for: the size it is drawn at
// and where its way on stands (run/end/style.ts), so that UNDO stands clear of it.

import type { Frame, Rect, Size } from "./screens.ts";
import { PHONE } from "./phone.ts";

const DRAWN = { w: 1728, h: 934 } as const;

/** How much smaller the page is set than it is drawn. */
export const endScale = (size: Size): number => Math.min(size.w / DRAWN.w, size.h / DRAWN.h);

/** What the page keeps from its edge, how far the way on after a loss reaches from there (on a phone it lies in one row), and what stands beside it from it. */
const EDGE = 26;
const WAY_ON = { desk: 462, phone: 918 } as const;
const BESIDE = 20;
/** How high its lower row is. */
const ROW = 64;

/** UNDO after a loss: left of the way on, in its lower row. */
export function undoAtEnd(frame: Frame): Rect {
  const k = endScale(frame.size);
  const phone = frame.form === "phone";
  const side = phone ? PHONE.tap : ROW * k;
  return { x: frame.size.w - (EDGE + (phone ? WAY_ON.phone : WAY_ON.desk) + BESIDE) * k - side, y: frame.size.h - EDGE * k - side, w: side, h: side };
}
