import { UNDEALT } from "../../../../games/beast/content/undealt.ts";
import { wikiHolds } from "./holds.ts";

// The kinds no room deals any more, kept for the fights saved with them.
wikiHolds("beast", UNDEALT.map((id) => `e:${id}` as const));
