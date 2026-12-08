// Rule 1 (B 5.14: "whatever track the players went on ends up being the right one"): a pool case leans on a person the
// spine has not introduced. Ninth Street Shakedown names Nell Pacek, whom only Act 2 introduces.

import type { Plant } from "../../checks/types.ts";
import { onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.unintroduced-person",
  rows: ["B5.14-pieces"],
  what: "an Act 1 pool case names Nell Pacek, whom the spine introduces only in Act 2",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.shakedown", (x) => ({ ...x, names: { ...x.names, people: [...(x.names?.people ?? []), "nell"] } }))),
};

export default plant;
