// Rule 1 (B 5.14: "whatever track the players went on ends up being the right one"; ask last-train T2-away-span): a
// person away speaks in a piece a run may deal while they are gone. Ida is away from the call to the act's close, and
// the Act 1 pool case The Smoke has her speak.

import type { Plant } from "../../checks/types.ts";
import { onBible } from "./base.ts";

const plant: Plant = {
  id: "story.away-speaks",
  rows: ["B5.14-pieces"],
  what: "Ida is away from the call to Act 1's close, and an Act 1 pool case has her speak",
  make: (game, ctx) => onBible(game, ctx, (s) => ({ ...s, cast: s.cast.map((p) => (p.id === "ida" ? { ...p, away: [{ from: "a1.call", back: "a1.close" }] } : p)) })),
};

export default plant;
