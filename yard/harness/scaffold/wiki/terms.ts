// The game's terms (the YARD kit's design 2.1; packages/wiki/src/registry.ts): its one registry, which its client's
// keywords and popouts, its wiki's glossary and pages, the ask box and the wiki's checks all read. A game copies this file
// to `yard/games/<game>/wiki/terms.ts` (beside its wiki module) and makes it its own; the fixture game `stub`, drawn from
// this pack, reads it as it is (games/stub/wiki/terms.ts).
//
// - Each status of the game's table is a term already (packages/wiki/src/game-terms.ts `termsOf`); write one here only
//   to say it better, under the status's id, and it takes the row's place.
// - Each other term is a word the cards, trophies, foes or rules say with one meaning in the game: a keyword. `forms` are
//   how it is written (match.ts): a capitalised form matches only as written, a plural only where a form writes it.
// - `short` is the popout, `page` the mechanic's page, a line each; every figure in them is read from the game's data
//   (its tuning, its tables), never typed (`wiki.term-figures`).
// - `makes` and `reads` are read from the game's data by `rolesOf` with the game's own reading of its ops (`reading`):
//   core's ops are read for every game, core's Block op as the term `reading.block` names; say here what the game's own
//   ops do, and for an op that gives a status, whom it gives it to (`on`) and how (`way`: puts it on, passes one foe's
//   on, or only adds). A status's page says how a player comes by it from these (roles.ts `makerLines(name,
//   roles.made(id), say)`), never by hand; `wiki.term-makers` holds the makers, their sides, their ways and those lines
//   to the engine's runs. A maker whose moment its probe never reaches (a wall a foe hits on its own turn) is named in
//   `reading.unseen` with why, and the check says it for a person to read in place of failing.

// - `asks` (by page id, `t:block`, `u:<rule id>`) are the words a player brings for a page before they know the game's own
//   ("shield"): the ask finds the page by them, and nothing shows them.
// - `questions` (by page id) are the questions a player asks that a page's lines leave to be worked out, how one mechanic
//   meets another most of all, each with its answer in one line. They stand on the page. The same question typed into the
//   ask, or one of its `also` wordings, has that line at once and no model; a question in other words has the nearest three
//   offered under its answer. Hold each to the engine by a test of the game's that plays it, found by the question's id, so
//   a question that nobody has played cannot be added (games/last-train/test/wiki-questions.test.ts).

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";

/** The game's id: a game's copy names its own. */
const GAME = "stub";

/** What the pack's ops make and read beyond core's statuses: core's Block op makes the term Block. */
export const reading: RoleReading = { block: "block" };

const roles = rolesOf(game, reading);

export const terms: GameTerms = {
  game: GAME,
  terms: [
    {
      id: "block",
      name: "Block",
      kind: "keyword",
      short: "Taken off a hit before health. It is gone as your next turn starts.",
      page: ["A card that gains Block adds to it.", "A hit takes Block before it takes health.", "What is left of it is gone as your next turn starts."],
      rules: [],
      makes: roles.makes("block"),
      reads: roles.reads("block"),
    },
    {
      // The drink module's count (its rules say "your Drunk"): a word the rules say is a term (`wiki.rule-word`).
      id: "drunk",
      name: "Drunk",
      kind: "term",
      short: "How drunk you are. It is read for your draw as your turn starts, then it drops.",
      page: ["As your turn starts, it is read for the turn's draw, then it drops.", "At its cap you refuse another drink."],
      rules: ["drink.drop", "drink.refuse"],
      makes: roles.makes("drunk"),
      reads: roles.reads("drunk"),
    },
  ],
};
