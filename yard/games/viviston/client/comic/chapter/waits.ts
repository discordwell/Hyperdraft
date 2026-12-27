// What waits at the end of an act's pages: the picture of it, by the boss of the next act, and what the game sets into that.

import type { Lay } from "../page.ts";
type Slots = Readonly<Record<string, string | number>>;
export const WAITING: Readonly<Record<string, (s: Slots) => { readonly of: string; readonly lays?: readonly Lay[] }>> = {
  properDistance: () => ({ of: "wait-heron" }),
  orchard: () => ({ of: "wait-haul" }),
  glasshouse: () => ({ of: "wait-shieldwall" }),
  everythingInItsPlace: () => ({ of: "wait-absolute" }),
  appeal: (s) => ({ of: "wait-appeal", lays: s["foe"] === undefined ? [] : [{ put: `name:${s["foe"]}`, at: [0.8, 0.735], w: 0.27 }] }),
  talok: (s) => ({ of: "wait-talok", lays: s["a"] === undefined ? [] : [{ put: `any:${s["a"]}`, at: [0.373, 0.481], w: 0.15, tall: 0.2, turn: 4 }] }),
};
