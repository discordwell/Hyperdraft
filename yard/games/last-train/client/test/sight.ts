// Whether the sight on a foe's plate, drawn where the page draws it, stands over what a foe means to do: read by the desk's
// test and the phone's.
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { SIGHT, badgeWide, sightX } from "../ahead.tsx";
import { badgeOf } from "../table.tsx";

/** How far over its plate's edge the sight's middle stands (ahead.tsx `EDGE_UP`). */
const UP = 9;

/** `art`: the foe's, whose badge has the plate's left end on a desk; none on a phone, where it stands over the intent. */
export function sightOver(plate: Rect, meant: readonly Rect[], art: string | null): boolean {
  const [x, y, r] = [sightX(plate, meant, art === null ? 0 : badgeWide(badgeOf(art.replace(/^enemy\//, ""))?.signs.length ?? 0)), plate.y - UP, SIGHT / 2 - 0.5];
  return meant.some((m) => x + r > m.x && x - r < m.x + m.w && y + r > m.y && y - r < m.y + m.h);
}
