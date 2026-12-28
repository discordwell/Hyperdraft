// What a letterer would mend on a page: said beside the page while its balloons are laid (`layout.tsx`), and by the sheet.

import { type Laid, boxOf, lay } from "./draw.ts";
import type { Box, Page, Point } from "./page.ts";

const meet = (a: Box, b: Box): number => { const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? Math.min(w, h) : 0; };
/** Whether the straight way from a balloon to its speaker goes through another. */
const through = (from: Point, to: Point, [x, y, w, h]: Box): boolean => Array.from({ length: 24 }, (_, i) => (i + 1) / 25).some((k) => { const px = from[0] + (to[0] - from[0]) * k, py = from[1] + (to[1] - from[1]) * k; return px > x + 6 && px < x + w - 6 && py > y + 6 && py < y + h - 6; });

export function odd(page: Page): readonly string[] {
  const out: string[] = [];
  for (const { id, box, says = [] } of page.panels) {
    const all = says.filter((b) => b.kind !== "print").map(lay), name = (l: Laid): string => `${id} “${l.balloon.text.slice(0, 18)}”`;
    all.forEach((l, i) => {
      const own = boxOf(l), over = Math.max(box[0] - own[0], box[1] - own[1], own[0] + own[2] - box[0] - box[2], own[1] + own[3] - box[1] - box[3]);
      if (over > 8) out.push(`${name(l)}: ${Math.round(over)} over the panel's edge`);
      else if (over > -7) out.push(`${name(l)}: ${Math.round(-over)} from the panel's edge, which looks like a mistake`);
      all.slice(i + 1).forEach((m) => { const by = meet(own, boxOf(m)); if (by > (m.balloon.joins === true ? 24 : 4)) out.push(`${name(l)}: ${Math.round(by)} into ${name(m)}`); });
      const next = all[i + 1]?.balloon.at;
      if (next !== undefined && next[1] < l.balloon.at[1] - 10 && next[0] < l.balloon.at[0] + 60) out.push(`${name(l)}: the one after it stands before it`);
      for (const to of l.balloon.to ?? []) for (const m of all) if (m !== l && through(l.balloon.at, to, boxOf(m))) out.push(`${name(l)}: its tail goes through ${name(m)}`);
    });
  }
  return out;
}
