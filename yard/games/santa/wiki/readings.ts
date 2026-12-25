// When a foe's own rule puts a move in, read from the sentence that says so (content/ways.ts `PUTS`): the wiki's check plays every fight
// and holds the one against the other.

import type { Readings } from "../../../packages/wiki/src/own.ts";

export const readings: Readings = {
  "Every drawer but the first that still stands stays shut.": ({ enc, uid }) => enc.enemies.find((e) => e.enemy === "legacy")?.uid !== uid,
};
