// What a scene's page measures once it is laid out: how large its picture's own place came out, and on a phone how wide
// that place may be. Apart from ui/Frame.tsx, for the story that stands before the script (app/early-story.ts): it measures
// the same page by the same rules, and brings nothing of React.

import type { Size } from "../page.ts";

/** On a picture's place whose size is measured, and the picture drawn at it (ui/Frame.tsx `usePlace`). */
export const PLACE = "data-place";

/** The share of a scene's window its picture takes on a phone, at the window's left: the widest (`PHONE_SCENE_SHARES`). */
export const PHONE_PICTURE = 0.58;
/** The shares a scene's picture steps down through on a phone, the first that leaves its words whole beside it. */
export const PHONE_SCENE_SHARES = [PHONE_PICTURE, 0.5, 0.42, 0.34] as const;

/** Whether the words (`column`) and the row under them (`foot`) are whole beside a phone's picture. */
export const wholeBeside = (column: HTMLElement, foot: HTMLElement | null): boolean => (foot === null || foot.scrollWidth <= foot.clientWidth + 1) && column.scrollHeight <= column.clientHeight + 1;

let given: Size | null = null;
/** Draws markup as a page does whose places have come out at this size, where nothing is laid out (app/early-draw.tsx). */
export function asIfPlaced<T>(size: Size, draw: () => T): T {
  given = size;
  try {
    return draw();
  } finally {
    given = null;
  }
}
export const placeGiven = (): Size | null => given;
