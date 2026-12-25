// What a room strikes with, where its own act hurts somebody (content `scene`): the house behind the glass reaches out for
// him, the roof comes down, the river comes over the side. Which of these a place has, and where in its painting it comes
// from. The director times it onto the blow (`sceneAct`); room-blow-layer.ts draws it, out of the painting's own pieces.

import type { ActionId } from "@yard/core";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";

export type RoomWith =
  /** The arm of the house of windows (`scene/landlord`), out of the glass. */
  | "arm"
  | "flame"
  | "smoke"
  | "wave"
  | "stones"
  | "earth"
  /** The truck at the end of the street comes on, and through. */
  | "truck"
  /** Every line on the board rings. */
  | "rings";

/** Points of the painting, as shares of it. */
type Share = readonly [x: number, y: number];

type Room = {
  readonly with: RoomWith;
  readonly from: Share;
  /** What one of its moves does it with, where that is something else. */
  readonly but?: Readonly<Record<string, RoomWith>>;
  /** Whose house it is: at his word it strikes, and he is seen to give it. The figure he is drawn as. */
  readonly master?: string;
};

/** By the painting it is told on; a case told again on the same painting has its row (`parent`). */
const ROOMS: Readonly<Record<string, Room>> = {
  "bg/case/under_crown_hill": { with: "arm", from: [0.862, 0.47], master: "ashworth" },
  "bg/case/smoke_over_tar_street": { with: "flame", from: [0.12, 0.2], but: { fire: "smoke" } },
  "bg/case/section_four": { with: "stones", from: [0.66, 0.02] },
  "bg/case/ten_cards": { with: "earth", from: [0.488, 0.33] },
  "bg/case/sluice_gate_nine": { with: "wave", from: [0.16, 0.86] },
  "bg/case/a_truck_off_pier_nine_act1": { with: "wave", from: [0.62, 0.82] },
  "bg/case/too_heavy": { with: "wave", from: [0.63, 0.74] },
  "bg/case/both_sides_of_the_street": { with: "truck", from: [0.457, 0.66] },
  "bg/case/the_night_exchange": { with: "rings", from: [0.433, 0.235] },
};

export type RoomStrikes = { readonly with: RoomWith; readonly from: Point; /** The painting, by its row above. */ readonly place: string; readonly master?: string };

/** What the room of this painting strikes with by its move `does`, and where on the screen from; null for one that has no blow of its own. */
export function roomStrikes(plateKey: string, does: ActionId | null, picture: Rect, mirror: boolean): RoomStrikes | null {
  const place = ROOMS[plateKey] === undefined ? catalogRow(plateKey)?.parent : plateKey;
  const r = place == null ? undefined : ROOMS[place];
  if (place == null || r === undefined) return null;
  const [x, y] = r.from;
  return { place, with: (does === null ? undefined : r.but?.[does]) ?? r.with, from: { x: picture.x + (mirror ? 1 - x : x) * picture.w, y: picture.y + y * picture.h }, ...(r.master === undefined ? {} : { master: r.master }) };
}
