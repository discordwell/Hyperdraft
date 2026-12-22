// The words of the rules that have a meaning. The statuses are terms already (read from the pack's table).
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";

export const reading: RoleReading = { block: "block" };
const roles = rolesOf(game, reading);
const word = (id: string, name: string, short: string, ...page: string[]) => ({ id, name, kind: "keyword" as const, short, page: [short, ...page], rules: [], makes: roles.makes(id), reads: roles.reads(id) });

export const terms: GameTerms = {
  game: "first-door",
  terms: [
    word("block", "Block", "Taken off a hit before health. It is gone as your next turn starts."),
    word("scry", "Scry", "Look at that many cards from the top of your draw pile. Keep them in any order, or discard them."),
    word("exhaust", "Exhaust", "Once played, the card is out until the fight ends."),
    word("hesitate", "Hesitate", "It does nothing on its next turn."),
    word("energy", "energy", "Pays for the cards you play. You have 3 each turn."),
  ],
};
