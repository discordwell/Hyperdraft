// When a foe's own rule puts a move in, read from the sentence that says so (content/ways.ts `PUTS`): the wiki's check plays every fight
// and holds the one against the other.

import type { Readings } from "../../../packages/wiki/src/own.ts";
import type { Fight } from "../content/night.ts";

export const readings: Readings = {
  "Every drawer stays shut but the first that stood as the turn began.": ({ enc, uid }) => (enc.mech!["limit"] as unknown as Fight).front !== uid,
};
