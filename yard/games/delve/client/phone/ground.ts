// Where a phone's fight says what it opens with, off every foe (2026-12-22, seen at 844 by 390: the title lay across every
// figure for its three seconds, and the line over the Crawler for its six). Two places are free: the stage between Wren
// and the front foe, which nobody walks over as the foes come in from the right, and the row of the course past its last
// block. The title takes the first that holds it, and the line the second. A phone held upright asks to be turned and
// shows no fight.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { Opening } from "../shape.tsx";
import { textW, wrap } from "./rect.tsx";

/** What a place keeps from whatever stands beside it, over a plate for the tag on its corner (Wren's health after the turn), and past the last block for what stands out there (a shield's rim). */
const GAP = 8;
const TAG_H = 24;
const PAST = 10;

/**
 * The two places. `room` is where an opening stands on a desk and `top` the bar's foot; `foes` are their figures and the
 * marks over their heads; `row` is the course's row as far as Work, and `last` its last block.
 */
export function freePlaces(on: { readonly room: Rect; readonly top: number; readonly wren: Rect; readonly foes: readonly Pick<Rect, "x">[]; readonly row: Rect; readonly last: Rect }): { readonly between: Rect; readonly past: Rect } {
  const { room, top, wren, foes, row, last } = on;
  const x = wren.x + wren.w + GAP;
  const from = last.x + last.w + PAST;
  return {
    between: { x, y: top + GAP, w: Math.min(room.x + room.w, ...foes.map((f) => f.x)) - GAP - x, h: room.y + room.h - TAG_H - top - GAP },
    past: { x: from, y: row.y, w: row.x + row.w - PAST - from, h: row.h },
  };
}

/** An opening there: its padding, its sizes and its leading. */
export const ON_GROUND = { pad: { x: 10, y: 6 }, over: 12, gap: 4, most: 30, least: 14, lead: 1.1 } as const;

/** Where an opening stands on such a ground, its title over as many lines as it takes at the largest size that fits; null where none does. */
export function openingOn(ground: Rect, o: Pick<Opening, "over" | "title">): (Rect & { readonly px: number }) | null {
  const { pad, over, gap, most, least, lead } = ON_GROUND;
  const w = ground.w - 2 * pad.x;
  const overs = o.over === null ? { lines: 0, fits: true } : wrap(o.over.toUpperCase(), over, w, "caps");
  if (!overs.fits) return null;
  for (let px = most; px >= least; px--) {
    const title = wrap(o.title.toUpperCase(), px, w, "caps");
    const h = Math.ceil((title.lines * px + overs.lines * over) * lead + (overs.lines > 0 ? gap : 0) + 2 * pad.y);
    if (!title.fits || h > ground.h) continue;
    const whole = title.lines === 1 && overs.lines < 2;
    const wide = whole ? Math.min(ground.w, Math.ceil(Math.max(textW(o.title.length, px, "caps"), textW(o.over?.length ?? 0, over, "caps"))) + 2 * pad.x) : ground.w;
    return { x: Math.round(ground.x + (ground.w - wide) / 2), y: Math.round(ground.y + (ground.h - h) / 2), w: wide, h, px };
  }
  return null;
}

/** A caption's type on a phone, its leading, its padding, and the tab that names its speaker. */
const CAPTION = { px: 13, line: 17, pad: { x: 24, y: 6 }, by: 21 } as const;

/** Whether a stage's line stands whole on the ground. */
export function lineOn(ground: Rect, line: { readonly by: string | null; readonly text: string }): boolean {
  const { lines, fits } = wrap(line.text, CAPTION.px, ground.w - CAPTION.pad.x);
  return fits && lines * CAPTION.line + CAPTION.pad.y + (line.by === null ? 0 : CAPTION.by) <= ground.h;
}
