// The Breakwater Light (fights.md 40): one man of the row stands in the lamp's beam. Yours reach only him, and he cannot
// see to swing; the rest swing out of the dark. The beam goes one man to the right each turn, unless the lamp is held.

import type { EncSim, EnemyUid } from "@yard/core";
import { hesitate } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who the beam is on, and where in the row he stands. */
type Lit = { readonly uid: EnemyUid; readonly at: number };

/** Puts the beam on the man at this place in the row, the first one again past its end. He loses the swing he was about to take, if he was to take one: a man just in keeps his for the turn after. */
function shine(es: EncSim, at: number): void {
  const row = es.enc.enemies;
  if (row.length === 0) return;
  const to = at % row.length;
  const lit = row[to]!;
  keep(es, { uid: lit.uid, at: to });
  if (!lit.justIn) hesitate(es, lit.uid);
}

export const beamRule: RoomRule<Lit | null> = {
  id: "beam",
  hooks: {
    // The case's optional step is the hand on the lamp: filled, the beam stays where it is, and it can be filled again.
    turnStart: (es, s) => {
      const held = es.enc.progress.optional;
      const at = s === null ? 0 : es.enc.enemies.findIndex((e) => e.uid === s.uid);
      shine(es, s === null ? 0 : at === -1 ? s.at : held?.filled === true ? at : at + 1);
      if (held !== null) { held.filled = false; held.placed = 0; }
    },
  },
  foes: {
    // The beam does not rest on nobody.
    gone: (es, s, foe) => { if (s !== null && foe === s.uid) shine(es, s.at); },
    reach: (_es, s, foe) => s === null || foe === s.uid,
    traits: (_es, s, foe) => (s === null ? [] : foe === s.uid
      ? [{ id: "in_the_light", name: "In the light", says: "Your hits can reach him, and he can't see to swing." }]
      : [{ id: "in_the_dark", name: "In the dark", says: "You can't hit him until the light is on him." }]),
  },
};
