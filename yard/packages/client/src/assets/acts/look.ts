// What one act tells the screen about its own fights and people. Each act keeps its own file here (act1.ts, act2.ts,
// act3.ts), index.ts lists the three, and the tables that draw read that list: settings.ts, cast.ts and the catalog. The
// bodies its people fight in are beside the stage's (stage/noir-cast-act1.ts to -act3.ts).

import type { Mark } from "@yard/core";
import type { PersonId } from "../cast.ts";
import type { DistrictId, Dress, Place, Setting } from "../settings.ts";

export type ActLook = {
  /** By case id, the room it is played in. */
  readonly settings: Readonly<Record<string, Setting>>;
  /** By the name a case gives an enemy, the person whose portrait it shows, or null for a name with none. */
  readonly names: Readonly<Record<string, string | null>>;
  /** By enemy id, the enemy whose paintings it wears: one with none of its own borrows a man's here. */
  readonly paintedAs: Readonly<Record<string, string>>;
  /**
   * By enemy or person id, the name his own paintings go by in the ask lists, where it is not his id. Several names for a
   * kind painted as more than one person (two hired mourners): each next one in the row is the next of them.
   */
  readonly painted?: Readonly<Record<string, string | readonly string[]>>;
  /**
   * By a picture (`char.<name>`), the names of the others painted for that trade: the next to come in in that picture in a
   * fight is the next of them. One is met once he has a body; until then the picture's coats do (stage/coats.ts).
   */
  readonly mates?: Readonly<Record<string, readonly string[]>>;
  /** The one pose of those paintings somebody is ever seen in, where he is no standing man: `towel`, in a barber's chair. Until that pose has a body he borrows the same pose of `paintedAs`. */
  readonly keeps?: Readonly<Record<string, string>>;
  /** By case id, the name its own room is painted under, where that is not the id (`bg.case.<name>`). */
  readonly rooms?: Readonly<Record<string, string>>;
  /** By enemy id, how tall one stands beside the detective (1: as tall), where whose paintings he wears does not say, or he is only seen sitting. */
  readonly tall?: Readonly<Record<string, number>>;
  /** By person id, the enemy whose painting a bystander stands in where he has none of his own. */
  readonly standsAs: Readonly<Record<string, string>>;
  /** The people who stand on top of a pole, which leans as the fight's own rule says (stage/scene.ts `leanOf`), by person id. */
  readonly onPole?: readonly string[];
  /** The fights whose bystanders sleep on their feet, by case id: by person id, the painting of him asleep (`person.<name>`). Woken, he stands there in his own. */
  readonly asleep?: Readonly<Record<string, Readonly<Record<string, string>>>>;
  /** The bystanders who leave the picture by a door it paints, by case id: by person id, where the door is. Anyone else walks off the nearer edge. */
  readonly goesOutBy?: Readonly<Record<string, Readonly<Record<string, Mark>>>>;
  /** The fights whose room has a place for whoever is called to speak (a witness stand), by case id: where. One who stands in no picture is seen there while his line is up. */
  readonly speaksFrom?: Readonly<Record<string, Mark>>;
  /** The fights the detective is dressed otherwise for, by case id: the figure he is drawn as (`char.<name>`), his standing, his blow and his flinch. */
  readonly dressed?: Readonly<Record<string, string>>;
  /** The fights an enemy sits in over the fight's floor, by case id: by enemy id, where his seat is in that room's picture. */
  readonly seats?: Readonly<Record<string, Readonly<Record<string, Mark>>>>;
  /** The fights the detective is in on his back, by case id. */
  readonly onHisBack?: readonly string[];
  /** By person id, whose standing painting (`person.<name>`) a bystander wears until his own is made. */
  readonly wears: Readonly<Record<string, string>>;
  /** By person id, the painted portrait shown beside his words, where he has none of his own (`bust.<name>`). */
  readonly facesAs: Readonly<Record<string, string>>;
  /** The people who only speak and stand in no picture, by person id. */
  readonly voices: readonly string[];
};

/** A room: its district, the kind of place, the one thing in it that says which room it is, and where it is in words. */
export const s = (district: DistrictId, place: Place, dress: Dress | null, where: string): Setting => ({ district, place, dress, where });
