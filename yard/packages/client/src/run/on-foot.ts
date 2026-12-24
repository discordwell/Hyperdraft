// Which cases he walks into, in at the picture's edge with the table laid under his walk (GoThere.tsx): every one but a
// run's first, which is told on from its opening, a boss's, who has an entrance of his own, and those that begin with him
// on his back or in a dress he has put on before.

import type { Content, Observation } from "@yard/core";
import { DRESSED_IN, ON_HIS_BACK_IN } from "../assets/cast.ts";
import { paced } from "../shared/app/pace.ts";

/** Whether he walks into the case `obs` stands in. Nothing walks where nothing moves. */
export function onFoot(obs: Observation, content: Content): boolean {
  if (obs.screen.view !== "encounter" || paced(1) === 0) return false;
  const { id } = obs.screen.case;
  return content.cases[id]?.tier !== "boss" && !(obs.run.act === 1 && obs.run.day === 1) && !ON_HIS_BACK_IN.has(id) && DRESSED_IN[id] === undefined;
}
