import { game } from "../../../../games/beast/content/index.ts";
import { wikiHolds } from "./holds.ts";

// No run is offered these any more, so nobody is sent to one.
wikiHolds("beast", game.content.notOffered!.map((id) => `c:${id}` as const));
