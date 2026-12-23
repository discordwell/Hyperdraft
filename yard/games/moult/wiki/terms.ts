// The words the game marks wherever a card or a page says them, each with its popout and its page. Three come by
// themselves: each status (content/index.ts `statuses`, by its `note`), each count of the game's own rule, and what makes
// and reads a word, from the cards' own data. Every number is read from the pack.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { modulesOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { RULES, TUNING } from "../mechanics/moult.ts";

export const reading: RoleReading = { block: "holds" };
const roles = rolesOf(game, reading);
const { economy: eco } = game.content;

type More = { readonly forms?: readonly string[]; readonly rules?: readonly string[]; readonly kind?: GameTerm["kind"] };
const word = (id: string, name: string, short: string, page: readonly string[] = [], more: More = {}): GameTerm => ({
  id, name, kind: more.kind ?? "keyword", short, page: [short, ...page], rules: more.rules ?? [], ...(more.forms === undefined ? {} : { forms: more.forms }), makes: roles.makes(id), reads: roles.reads(id),
});

const WORDS: readonly GameTerm[] = [
  word("moult", "Moult", `Shed all your Shell. Gain 1 Might for every ${TUNING.per} Shell shed.`, [
    "Shell still on from last turn counts double.",
    `Once a turn you can moult for ${TUNING.cost} energy. Cards can make you moult as well, and those do not use up the turn's own.`,
    `Your shell holds ${TUNING.grows} more for the rest of the fight. Every limb you have lost grows back.`,
    "Foes smell it. One that was going to do anything but attack goes for you instead.",
    "The shell you shed is your cast.",
  ], { forms: ["Moult", "moult", "moults", "moulted"], rules: ["moult.moult", "moult.smell"] }),
  word("soft", "Soft", "You have no Shell.", ["Some foes wait for it. Some cards are better for it."]),
  word("limb", "limb", "You start with four and never lose the last. Each one lost is a card fewer drawn each turn.", ["A moult grows them all back."], { forms: ["limb", "limbs"], rules: ["moult.limb"] }),
  word("cast", "cast", "The last shell you shed, with the Shell that was in it.", ["It lies there until a card uses it.", "A standing cast takes the hits before you do.", "Moult again and the new cast takes the place of the one lying there.", "With one lying there and one standing, cards use the one lying there first."], { forms: ["cast"], rules: ["moult.cast"] }),
  word("energy", "energy", `Pays for the cards you play. You have ${eco.energy} each turn.`, ["What you do not use is lost when the turn ends."]),
  word("goes", "Gone once played", "Once you play it the card is out until the fight ends.", ["With the Bill of Fare that is every card."]),
];

/** The stops of the map. Their names are plain words, so a page marks "A fight" and not "Fight the man at her door". */
const stop = (id: string, name: string, short: string, page: readonly string[] = []): GameTerm => word(id, name, short, page, { kind: "term", forms: [`${/^[AEIOU]/.test(name) ? "An" : "A"} ${name.toLowerCase()}`] });
const STOPS: readonly GameTerm[] = [
  stop("stop-fight", "Fight", "Pays pearls and a card.", [`${gold(eco.gold.normal)} pearls, and one card of ${eco.offerSize}, or none.`]),
  stop("stop-hard", "Hard fight", "A harder fight. Pays more pearls, a better card and a relic.", [`${gold(eco.gold.elite)} pearls, one card of ${eco.offerSize} or none, and a relic. You do not choose the relic.`]),
  stop("stop-event", "Event", "Two or three things you may do. Each says what it costs and what it gives before you choose.", ["Walking on costs nothing."]),
  stop("stop-shop", "Shop", "Cards, relics and jars for pearls, and a card taken out of your deck.", [`One card is at half price. Taking a card out costs ${eco.removal.base} pearls, and ${eco.removal.step} more each time you do it.`]),
  stop("stop-rest", "Rest", `Heal ${eco.restHeal / 100}% of your health, or upgrade a card.`),
  stop("stop-chest", "Oyster", "Three relics. It shuts on the first you take."),
];

function gold(g: number | { readonly min: number; readonly max: number }): string {
  return typeof g === "number" ? `${g}` : `${g.min} to ${g.max}`;
}

const counts = modulesOf(game).flatMap((m) => (m.counts ?? []).map((c) => word(c.id, c.name, c.says, [], { rules: [RULES[0].id] })));

export const terms: GameTerms = { game: "moult", terms: [...counts, ...WORDS, ...STOPS] };
