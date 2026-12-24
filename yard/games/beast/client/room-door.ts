// The door of SCP-3125's room (mechanics/cage/gate.ts), a part of the yard from the fight's first moment on (asked for so,
// 2026-12-23): shut at the back beside the gatehouse till the Doorman is shut in for good, when it opens where it stands and
// is the thing `beast_a3_door`. Here is where that is, for both layouts; its figure is skin/scp_3125.ts.

import type { FigureId } from "../../../packages/shell/src/game.ts";
import type { Stand } from "./table.tsx";

/** The figure it is while it is shut: scenery, and no thing of the fight. */
export const ROOM_DOOR: FigureId = "room-door";

/** How long it takes to open, in ms at Normal: skin/scp_3125.ts swings it, client/beats.tsx holds for it. */
export const ROOM_OPENS = 1100;

/**
 * Going in (2026-12-23, asked for so), in ms at Normal, about three seconds: he goes to the door while its light grows over
 * the picture, it is full while the room is set up behind it, and it falls on a room with nobody in it but him.
 */
export const INTO_THE_LIGHT = 1000;
export const LIGHT_FULL = 160;
export const LIGHT_FALLS = 450;
/** The room stands empty this long, then SCP-3125 unfolds there, and only when it is out do its plate, its sign and the new hand come (asked for so, 2026-12-23). */
export const STANDS_EMPTY = 400;
export const UNFOLDS = 900;

/**
 * Walking away from it (2026-12-23, asked for so), in ms at Normal, about two seconds: he looks at the door once more, turns,
 * and is out of the picture at his own pace; its light lies on the empty floor, and it is quiet. The door does not shut.
 */
export const WALKS_OFF = { turns: 700, out: 1800, over: 2400, /** Longer than the page stands, so he never comes home from it. */ ms: 3000 } as const;
/** How far he is gone by `out`, in his own heights, and how far each step takes him: one in 330 ms, as they are heard (audio/patches.ts `room.left`). */
export const WALKS_FAR = 0.95, STEPS_FAR = 0.285;

/** In the Beast's heights: how tall it is drawn, far off by the fence; and how far up the floor of the room (`top` to `ground`) it stands. */
const AT = { tall: 0.62, up: 0.24, clear: 0.03 };

/** Where it stands: at the right edge of the room, up the floor by the fence. `reach`: half its width, in its own heights. */
export function roomDoorAt(o: { readonly right: number; readonly top: number; readonly ground: number; readonly heroH: number; readonly reach: number }): Stand {
  const y = o.ground - AT.up * (o.ground - o.top);
  const height = Math.min(AT.tall * o.heroH, y - o.top - 4);
  const x = o.right - (o.reach + AT.clear) * height;
  return { id: ROOM_DOOR, feet: { x, y }, height, intent: { x, y: y - height } };
}

/** How tall he is in the open door, in its heights. */
export const IN_THE_DOOR = 0.8;
