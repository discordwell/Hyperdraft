// Where the machine that still runs stands in SCP-3125's room (2026-12-28): it is painted into the room's photograph
// (rooms/film/containment.webp) from the first fight on, and the game lays its live screen over it (computer.ts) and sits Ruth
// down at it. So its place is the photograph's, on a desk and on a phone alike, and not the row's (shares.ts `lastRoom`). No three here.

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A room's photograph, in px: it is as high as the stage and stands in its middle (film-room.ts). */
const PHOTO = { w: 2075, h: 758 } as const;
/** In the photograph's px: over its middle, how high the floor is under it, and how tall all of it is with what the computer is drawn in round it. */
export const MACHINE = { x: 1796, y: 764, tall: 330 } as const;
/** The four corners of its screen there, from the top left round. */
export const SCREEN: readonly (readonly [x: number, y: number])[] = [[1689.7, 463.7], [1798.3, 455.3], [1801.2, 548.8], [1692, 559.2]];
/** Where the stage has it, on the page: its feet and how tall. */
export const machineAt = (stage: Rect): { readonly x: number; readonly y: number; readonly height: number } => {
  const k = stage.h / PHOTO.h;
  return { x: stage.x + stage.w / 2 + (MACHINE.x - PHOTO.w / 2) * k, y: stage.y + MACHINE.y * k, height: MACHINE.tall * k };
};
