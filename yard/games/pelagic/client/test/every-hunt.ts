// Every hunt of the game turn after turn, with three of hers on the floor who wait and she healed after each, for the checks of
// where a hunter lies (clear.test.tsx, clear.browser.ts): who is in the water by turn 5, and what it has grown to, is in it too.

import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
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

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no room at ${w} by ${h}`);
  return b.box;
};
/** The two pages a hunt is looked at on: the owner's own window, and a phone. */
export const BOXES = { desk: boxOf(1728, 934, "desk"), phone: boxOf(844, 390, "phone") } as const;
