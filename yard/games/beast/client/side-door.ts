// The side door of a room of the Offices and the Yard on Hard (content/hard.ts): one more waits at it on turn one, and
// as his next turn starts opens it and steps in to its place in the row (asked for by the coordinator, 2026-12-23). Here is
// where it stands, for both layouts; its figure is skin/side_door.ts, and its painted one art.tsx's.

import type { Stand } from "./table.tsx";

/**
 * In the heights of whoever waits at it: how far back from its home it waits, and up toward the back wall, and how tall and
 * wide the door is. It waits at least `least` back, its door's post past the window's edge if need be: the page counts a
 * figure as walking to its place by its steps to the side.
 */
const DOOR = { back: 0.32, least: 0.06, up: 0.07, tall: 1.2, wide: 1.02 };
/** How much farther up it waits for each step the room has no width for, so it is seen to step in wherever its home is. */
const DEEPER = 0.3;

/** Where whoever has its home at `home` waits: back from it as far as the door has room before `edge`, and the rest up the floor. */
export function atSideDoor(home: Stand, edge: number): Stand {
  const x = Math.max(DOOR.least * home.height, Math.min(DOOR.back * home.height, edge - home.feet.x - (DOOR.wide / 2) * home.height));
  const y = -DOOR.up * home.height - DEEPER * (DOOR.back * home.height - x);
  return { ...home, feet: { x: home.feet.x + x, y: home.feet.y + y }, intent: { x: home.intent.x + x, y: home.intent.y + y } };
}

/** How far the door reaches either side of whoever waits at it, in its heights. */
export const SIDE_DOOR_HALF = DOOR.wide / 2;

/** The door round whoever waits there. */
export const sideDoor = (waits: Stand): Stand => ({ ...waits, id: `door:${waits.id}`, height: waits.height * DOOR.tall });
