// The words RULES lists, each marked wherever a card or a page says it. Three come by themselves: each status
// (content/index.ts `statuses`, by its `note`), each count of the game's own rule (its `counts` and `rules`), and out of
// the list below only the words that a card, a relic or a foe's move says.
import type { CardDef, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import { actionText, cardTextAt, modulesOf, relicText } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { HAND, LIMIT, TURN_WORDS, WINDOW } from "../content/night.ts";

export const reading: RoleReading = { block: "block" };
const roles = rolesOf(game, reading);
const word = (id: string, name: string, short: string, ...page: string[]): GameTerm => ({ id, name, kind: "keyword", short, page: [short, ...page], rules: [], makes: roles.makes(id), reads: roles.reads(id) });

const WORDS = [
  word("block", "Block", "Taken off a hit before health. It is gone as your next turn starts."),
  word("exhaust", "Exhaust", "Once played, the card is out until the fight ends."),
  word("hesitate", "Hesitate", "It does nothing on its next turn."),
  word("limit", "limit", `Pays for the cards you play. It is ${LIMIT}, and it does not come back as a turn ends: it is whole again every ${WINDOW} turns.`, `Those are ${TURN_WORDS.full}, ${TURN_WORDS.middle} and ${TURN_WORDS.dry}.`),
  word("reset", "reset", "Your limit is whole again: by the clock every third turn, or at once out of a present."),
  word("present", "present", `Open one and your limit is whole at once, with a new hand of ${HAND}. The clock goes on as it was. Then somebody gets none.`),
];

const at = { game, combat: null };
const { cards, relics, enemies } = game.content;
const said = [
  ...Object.values<CardDef>(cards).flatMap((c) => [cardTextAt(at, c, 0), cardTextAt(at, c, 1)]),
  ...Object.values<RelicDef>(relics).map((r) => relicText(at, r)),
  ...Object.values<EnemyDef>(enemies).flatMap((e) => e.pattern.actions.map((a) => actionText(at, a, "enemy"))),
].join(" ");
const counts = modulesOf(game).flatMap((m) => (m.counts ?? []).map((c) => word(c.id, c.name, c.says, ...m.rules.map((r) => r.text))));

export const terms: GameTerms = { game: "santa", terms: [...counts, ...WORDS.filter((w) => new RegExp(`\\b${w.name}\\b`).test(said))] };
