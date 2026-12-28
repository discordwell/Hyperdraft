// How SCP-3125's second fight opens (2026-12-25, as asked, BRIEF 5.168: “it should be like an in-game cutscene (so not slides)
// where it zooms in and the little number by the icon changes from 1 to 2). Then it pans to over your head where [you] get a
// buff icon”): the camera goes in on its field's sign, the number turns, and it goes over to him, over whose head a sign
// lights up. Read by the replay (beats.tsx), by the scene (table.tsx `fightCut`) and by the signs (last-signs.tsx). No React here.

import type { Point, Rect, Shot } from "../../../packages/shell/src/game.ts";
import { ease } from "../../../packages/shell/src/stage/motion.ts";
import { HEAD } from "./corners.ts";
import { BAR_H } from "./phone/rect.tsx";
import { HERO } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";

/** Where the camera is: on the field's sign, over his head, or on its way back to all of the room. */
export type Opens = "field" | "beast" | "back";
/** In ms at Normal: how long the camera is on its way, when the number has turned, when his sign lights up, and how long each part stands. A press goes on from each. */
export const OPENS = {
  field: { goes: 780, turns: 1180, ms: 1780 },
  beast: { goes: 680, lights: 560, ms: 1420 },
  back: { goes: 520, ms: 520 },
} as const;
/** With nothing moving, a sign is there and stands long enough to be found. */
export const OPENS_STILL = 700;

/** How much larger than another sign the field's stands, all fight: its number rules the fight (2026-12-25, as asked). */
export const FIELD_LARGER = 1.45;

/** How much nearer it comes to each. */
const NEARER = { field: 2.6, beast: 2.3 } as const;

/**
 * Where the two signs stand, `u` the size of a chip (1 on a desk): the field's over the gap, or where it was, for the whole fight, and
 * under what stands in the picture's corners; Beast Mode's over his head. The machine's window keeps off the first, which has a number.
 * Regression (a player on a phone, 2026-12-28): the first lay across the bar, half over UNDO, where no finger reached it; and the second on his Hype.
 */
export function lastSignsAt(l: Pick<FightLayout, "gapAt" | "stands" | "window" | "stage" | "counts">, u: number): { readonly field: Rect; readonly beast: Rect } | null {
  const desk = u === 1, head = l.stands.get(HERO)?.intent;
  if (l.gapAt === undefined || head === undefined) return null;
  const top = desk ? l.window.y + HEAD : BAR_H + 2;
  const him = desk ? head : { x: head.x, y: Math.min(head.y, l.counts.y - 2) };
  const over = (at: Point, w: number, h: number): Rect => ({ x: at.x - (w * u) / 2, y: Math.max(top, at.y - h * u), w: w * u, h: h * u });
  return { field: over(l.gapAt, 96 * FIELD_LARGER, 30 * FIELD_LARGER), beast: over(him, 44, 30) };
}

/** The part of the stage the camera goes to, in the stage's own px. */
export function opensOn(which: Opens, l: Parameters<typeof lastSignsAt>[0], u: number): Rect {
  const { stage } = l, at = lastSignsAt(l, u);
  if (which === "back" || at === null) return { x: 0, y: 0, w: stage.w, h: stage.h };
  const sign = at[which], w = stage.w / NEARER[which], h = stage.h / NEARER[which];
  // The number a little over the picture's middle; and under his sign his face, which looks up at it.
  const y = sign.y + sign.h / 2 - stage.y - h * (which === "field" ? 0.46 : 0.24);
  return { x: Math.max(0, sign.x + sign.w / 2 - stage.x - w / 2), y: Math.max(0, y), w, h };
}
/** The camera's own way there: all of them stay in the picture. */
export const opensShot = (which: Opens, l: Parameters<typeof lastSignsAt>[0], u: number, who: Shot["who"]): Shot => ({ part: opensOn(which, l, u), who, stands: true, over: OPENS[which].goes });

const BEFORE: Readonly<Record<Opens, Opens>> = { field: "back", beast: "field", back: "beast" };
/** The part it shows `ms` after it set out, as the stage's own camera has it (packages/shell/src/cinema/stage.tsx). */
export function opensAt(which: Opens, ms: number, l: Parameters<typeof lastSignsAt>[0], u: number): Rect {
  const from = opensOn(BEFORE[which], l, u), to = opensOn(which, l, u), k = ease.inOut(Math.min(1, Math.max(0, ms / OPENS[which].goes)));
  const way = (a: number, b: number): number => a + (b - a) * k;
  return { x: way(from.x, to.x), y: way(from.y, to.y), w: way(from.w, to.w), h: way(from.h, to.h) };
}
