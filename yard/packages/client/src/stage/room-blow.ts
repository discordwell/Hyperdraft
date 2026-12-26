// What a room strikes with, where its own act hurts somebody (content `scene`): the house behind the glass reaches out for
// him, the roof comes down, the river comes over the side. Which of these a place has, and where in its painting it comes
// from. The director times it onto the blow (`sceneAct`); room-blow-layer.ts draws it, out of the painting's own pieces.

import type { ActionId, HowDone } from "@yard/core";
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
  | "rings"
  /** Something of the place's thrown at him: a chair out of the hall, a glass off the table, a leaf out of the account book. */
  | "chair"
  | "glass"
  | "bill";

/** Points of the painting, as shares of it. */
type Share = readonly [x: number, y: number];

type Room = {
  readonly with: RoomWith;
  readonly from: Share;
  /** What one of its moves does it with, where that is something else. */
  readonly but?: Readonly<Record<string, RoomWith>>;
  /** Whose house it is: at his word it strikes, and he is seen to give it. The figure he is drawn as. */
  readonly master?: string;
  /** What it is heard as, where no move of the room's says how it is done: a rule of the place strikes, in his own turn. */
  readonly heard?: HowDone | "book";
};

/** By the painting it is told on. */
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
  "bg/case/union_hall_thursday_night": { with: "chair", from: [0.47, 0.7], heard: "club" },
  "bg/case/union_hall_the_last_rally": { with: "chair", from: [0.45, 0.72], heard: "club" },
  "bg/case/bennys_envelope": { with: "glass", from: [0.49, 0.67], master: "benny_lusk", heard: "bottle" },
  "bg/case/the_undertaker": { with: "bill", from: [0.93, 0.42], master: "amos_crale", heard: "book" },
};

export type RoomStrikes = { readonly with: RoomWith; readonly from: Point; readonly master?: string };

/** What the room of this painting strikes with by its move `does`, and where on the screen from; null for one that has no blow of its own. */
export function roomStrikes(plateKey: string, does: ActionId | null, picture: Rect, mirror: boolean): RoomStrikes | null {
  const r = ROOMS[plateKey];
  if (r === undefined) return null;
  const [x, y] = r.from;
  return { with: (does === null ? undefined : r.but?.[does]) ?? r.with, from: { x: picture.x + (mirror ? 1 - x : x) * picture.w, y: picture.y + y * picture.h }, ...(r.master === undefined ? {} : { master: r.master }) };
}

/** What a blow of this place's own is heard as, or null where its moves say. */
export const roomHeard = (plateKey: string): HowDone | "book" | null => ROOMS[plateKey]?.heard ?? null;
