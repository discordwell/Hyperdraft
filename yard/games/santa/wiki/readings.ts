// When a foe's own rule puts a move in, by the sentence that says so (content/ways.ts `PUTS`): the wiki's check plays every fight
// and holds the one against the other.

import type { Readings } from "../../../packages/wiki/src/own.ts";
import { OUT, STRINGS } from "../content/green.ts";
import type { Fight } from "../content/night.ts";
import { PUTS } from "../content/ways.ts";

const fight = (enc: { readonly mech?: unknown }): Fight => (enc.mech as Record<string, unknown>)["limit"] as Fight;

export const readings: Readings = {
  [PUTS["legacy"]!.says]: ({ enc, uid }) => fight(enc).front !== uid,
  [PUTS["deadlock"]!.says]: ({ enc }) => fight(enc).apart !== true,
  [PUTS["globe"]!.says]: ({ enc }) => fight(enc).glass === 0,
  // The strings behind the first share one sentence.
  [PUTS[STRINGS[1]]!.says]: ({ enc, uid }) => {
    const at = STRINGS.findIndex((id) => enc.enemies.some((e) => e.uid === uid && e.enemy === id));
    return STRINGS.slice(0, at + 1).some((id) => (fight(enc).dimmed?.[id] ?? 0) >= OUT[id]!);
  },
};
