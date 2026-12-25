import { game } from "../../../../games/beast/content/index.ts";
import { UNDEALT } from "../../../../games/beast/content/undealt.ts";
import { wikiHolds } from "./holds.ts";

// The kinds no room deals any more, kept for the fights saved with them, and the cards no run is offered any more: nobody is sent to one.
wikiHolds("beast", [...UNDEALT.map((id) => `e:${id}` as const), ...game.content.notOffered!.map((id) => `c:${id}` as const)], {
  // 2026-12-25, a ruling of the owner's (BRIEF 5.166): her name is a black box in the search too, and she is found all the same.
  asked: { "e:beast_a2_director": ["O5", "o5", "O-5", "director", "the site director", "how do I beat O5"] },
});
