// The words RULES lists, each marked wherever a card or a page says it. Three come by themselves: each status
// (content/index.ts `statuses`, by its `note`), each count of the game's own rule (its `counts` and `rules`), and out of
// the list below only the words that a card, a relic or a foe's move says.
import type { CardDef, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import { actionText, cardTextAt, modulesOf, relicText } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { HAND, LIMIT, WINDOW } from "../content/night.ts";

export const reading: RoleReading = { block: "block" };
const roles = rolesOf(game, reading);
type Of = Pick<GameTerm, "forms" | "glyph" | "canonical">;
const word = (id: string, name: string, short: string, page: readonly string[] = [], of: Of = {}): GameTerm => ({ id, name, kind: "keyword", short, page: [short, ...page], rules: [], makes: roles.makes(id), reads: roles.reads(id), ...of });
const eco = game.content.economy;

const WORDS = [
  word("block", "Block", "Stops that much of a hit. What is left of it is gone as your next turn starts.", [], { glyph: "guard" }),
  word("exhaust", game.words!.exhaust!, "Once played, the card is out until the fight ends."),
  word("limit", "limit", `Pays for the cards you play. It is ${LIMIT}, and it does not come back as a turn ends: it is whole again every ${WINDOW} turns.`, [], { glyph: "energy" }),
  word("reset", "reset", "Your limit is whole again: by the clock every third turn, or at once out of a present.", ["What is left of your limit is gone with a reset by the clock.", "On a card or an artifact a reset is either kind, unless it says which. For a foe only the clock counts."], { forms: ["resets?"] }),
  word("present", "present", `Open one and your limit is whole at once, with a new hand of ${HAND}. The clock goes on as it was. Then somebody gets none.`, [], { forms: ["presents?"], glyph: "prize" }),
  word("full", "full turn", "The first turn after the clock has made your limit whole."),
  word("middle", "middle turn", "The turn between the full one and the dry one. You have what the full turn left."),
  word("dry", "dry turn", "The last turn before the clock makes your limit whole. What is left of it then is gone, so use it up."),
  word("sent", "Send somebody", "They are away for a turn or two, and come home as a turn starts, with what the card says.", [], { forms: ["[Ss]end somebody", "comes? home", "[Cc]oming home"] }),
  word("minutes", "minutes", `What is left of the night, and so your health: ${eco.maxHp} as it begins. With none left it is morning, and the run is over.`, ["What a fight costs stays gone after it."], { glyph: "health" }),
];

const at = { game, combat: null };
const { cards, relics, enemies } = game.content;
const said = [
  ...Object.values<CardDef>(cards).flatMap((c) => [cardTextAt(at, c, 0), cardTextAt(at, c, 1)]),
  ...Object.values<RelicDef>(relics).map((r) => relicText(at, r)),
  ...Object.values<EnemyDef>(enemies).flatMap((e) => e.pattern.actions.map((a) => actionText(at, a, "enemy"))),
].join(" ");
const counts = modulesOf(game).flatMap((m) => (m.counts ?? []).map((c) => word(c.id, c.name, c.says, m.rules.map((r) => r.text))));

/** What a player would type for a page before they know the game's own word for it. */
const ASKS: GameTerms["asks"] = {
  "t:limit": ["energy", "mana", "lights", "windows", "yellow windows", "10"],
  "t:reset": ["refresh", "clock", "when does my limit come back", "whole again"],
  "t:present": ["parcel", "red button", "sack", "gift"],
  "t:minutes": ["health", "hp", "life", "hearts", "night"],
  "t:block": ["shield", "armour", "guard", "defend"],
  "t:sent": ["errand", "subagent", "away"],
  "t:dry": ["last turn", "third turn"],
  "t:exhaust": ["exhaust"],
};

export const terms: GameTerms = { game: "santa", asks: ASKS, terms: [...counts, ...WORDS.filter((w) => (w.forms ?? [w.name]).some((f) => new RegExp(`\\b(?:${f})\\b`).test(said)))] };
