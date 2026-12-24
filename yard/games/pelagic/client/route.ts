// Where the run is, as the page's name says it (packages/shell/src/game.ts `Views.route`): the presented observation's screen.

import type { Observation } from "../../../packages/core/src/index.ts";
import type { Route } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { stepOf } from "./hub.ts";
import type { Model } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { YARD } from "./turns.ts";

/** The services by name (`Route.service`): the cleaners (core's fence), an Unknown's ways, and the Treasure's keepsakes. */
export const SERVICE = { fence: "fence", unknown: "unknown", treasure: "treasure" } as const;

/**
 * What the stop the player stands on does while it is being chosen at (core run/map.ts `choosingAt`, `eventAt`): `either`
 * at a Rest (rest or practise, `offDuty`), `prize` at an Unknown (its ways, the fall's forced offers). Null once a way on
 * is open (`next`), and off the board.
 */
function choosing(o: Observation): "either" | "prize" | null {
  const map = o.run.map;
  if (o.screen.view !== "board" || map === undefined || map.at === null || map.next.length > 0) return null;
  const here = map.stops.find((s) => s.id === map.at);
  const does = here === undefined ? undefined : game.content.map?.kinds[here.kind]?.does.does;
  return does === "either" || does === "prize" ? does : null;
}

/**
 * Where the model says the page is: the presented observation's screen. The board is the run page, but at a Rest being
 * chosen at (the Rest page, and its practice after it) and at an Unknown (its ways). A reward of the Treasure's
 * keepsakes is the Treasure's page.
 */
export function route(m: Pick<Model, "obs" | "shown"> & Partial<Pick<Model, "local">>): Route {
  const o = pageObs(m);
  if (o === null) return { view: "run" };
  const s = o.screen;
  switch (s.view) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return s.choice.choice === "prizeRelic" ? { view: "service", service: SERVICE.treasure } : { view: "reward", ...(s.choice.choice === "card" ? {} : { part: "keepsake" }) };
    case "fence":
      return { view: "service", service: SERVICE.fence, ...(m.local?.removal === true ? { part: YARD } : {}) };
    case "study":
      return { view: "rest", part: YARD };
    case "over":
      return { view: "ending" };
    case "board": {
      const at = choosing(o);
      return at === "either" ? { view: "rest" } : at === "prize" ? { view: "service", service: SERVICE.unknown, ...([null, "take"].includes(stepOf(o)) ? {} : { part: YARD }) } : { view: "run" };
    }
  }
}

/** Whether a page is on its way out: it still presents what it stood for, and the game is on another page already. */
export function leaves(m: Model): boolean {
  if (m.shown === null || m.obs === null || m.shown === m.obs) return false;
  const [now, next] = [route(m), route({ obs: m.obs, shown: null })];
  return now.view !== next.view || (now.view === "service" && next.view === "service" && now.service !== next.service);
}
