// When a foe's own rule puts a move in, read from the sentence that says so (content/ways.ts `PUTS`): the wiki's check plays every fight
// and holds the one against the other.

import type { Readings } from "../../../packages/wiki/src/own.ts";
import { OUT, STRINGS } from "../content/green.ts";
import type { Fight } from "../content/night.ts";

const fight = (enc: { readonly mech?: unknown }): Fight => (enc.mech as Record<string, unknown>)["limit"] as Fight;

export const readings: Readings = {
  "Every drawer stays shut but the first that stood as the turn began.": ({ enc, uid }) => fight(enc).front !== uid,
  "Until you hit one of them, each waits for the other.": ({ enc }) => fight(enc).apart !== true,
  "With the glass broken, hardly anything it does works.": ({ enc }) => fight(enc).glass === 0,
  "Put out, it does nothing until the reset.": ({ enc, uid }) => {
    const at = STRINGS.findIndex((id) => enc.enemies.some((e) => e.uid === uid && e.enemy === id));
    return STRINGS.slice(0, at + 1).some((id) => (fight(enc).dimmed?.[id] ?? 0) >= OUT[id]!);
  },
};
