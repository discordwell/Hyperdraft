import { game } from "../../../../games/beast/content/index.ts";
import { wikiHolds } from "./holds.ts";

// No run is offered these any more, so nobody is sent to one.
wikiHolds("beast", game.content.notOffered!.map((id) => `c:${id}` as const), {
  // 2026-12-25, a ruling of the owner's (BRIEF 5.166): her name is a black box in the search too, and she is found all the same.
  asked: { "e:beast_a2_director": ["O5", "o5", "O-5", "director", "the site director", "how do I beat O5"] },
});
