// Every hunt of the game turn after turn, with three of hers on the floor who wait and she healed after each, for the checks of
// where a hunter lies (clear.test.tsx, clear.browser.ts): who is in the water by turn 5, and what it has grown to, is in it too.

import { Water } from "../../test/helpers/water.ts";
import type { PgState } from "../shape.tsx";

/** As many turns as show a hunt's own kin, its frenzy and what it grows by. */
const TURNS = 6;
export function turnsOf(hunt: string): readonly PgState[] {
  const w = new Water({ hunt, floor: ["rockfish", "krill", "goatfish"], hand: ["nip", "krill"], food: 4, first: "set", health: 160, hard: true });
  const all: PgState[] = [];
  while (all.length < TURNS && w.state.screen.screen === "encounter") {
    (w.state.run as { hp: number }).hp = w.state.run.maxHp;
    all.push({ inner: structuredClone(w.state), draft: { orders: [], spend: [] }, spending: false });
    w.end();
  }
  return all;
}
