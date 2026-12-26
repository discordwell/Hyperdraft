import { game } from "../../../../games/delve/content/index.ts";
import { wikiHolds } from "./holds.ts";

// What a stop of the map says is said there, and a card no run is offered any more has no page.
wikiHolds("delve", ["u:run.rest", "u:run.trader", "u:run.hard-fight", "u:run.fight", "u:run.event", "u:run.boss", ...game.content.notOffered!.map((id) => `c:${id}` as const)]);
