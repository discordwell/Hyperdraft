// The wiki's pages, made from the data the rules read: a new card, piece or person has its page the day it is written.
// The build writes them beside the page (wiki/ask.json), where RULES finds them, and build.ts makes the wiki's own page.

import type { AskFile, AskKind, AskPage } from "../../../packages/wiki/src/registry.ts";
import { GEAR } from "../content/gear.ts";
import { NAMES, RARITIES, SLOT_NAMES, STOPS, WAY, words } from "../content/words.ts";
import { PARTNER } from "../content/who.ts";
import { CARDS } from "../fight/cards.ts";
import { PEOPLE } from "../fight/people.ts";
import { terms } from "./terms.ts";

const page = (kind: AskKind, id: string, title: string, lines: readonly string[]): AskPage => {
  const text = lines.join("\n");
  const links = kind === "term" ? [] : terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b${f}\\b`).test(text))).map((t) => `t:${t.id}`);
  return { id, kind, title, text, links, ...(kind === "term" ? { short: lines[0] ?? "" } : {}) };
};

const costs = (cost: number | null): string => (cost === null ? "" : `Costs ${cost} energy. `);
const RUNGS = { white: RARITIES["common"]!, executive: RARITIES["uncommon"]!, owner: RARITIES["rare"]! } as const;

const pages: readonly AskPage[] = [
  page("rule", "u:fight", "A fight", ["Each of them shows how much patience they will cost you when you end your turn.", "Hand them work until they have no hour left free, and they work for you. The fight is won when all of them do.", "Your cards go back into the pile at the end of the turn, and you draw five new ones."]),
  page("rule", "u:gear", "What you wear", ["You can wear one thing in each of five places: head, torso, pants, feet and gloves. Each does one small thing while you wear it.", "Drag it onto yourself to put it on. What you wore there goes into the bag.", "Press yourself on the map to change."]),
  page("rule", "u:rarity", "White collar, executive, owner", [`Most cards you are offered are ${RARITIES["common"]!.toLowerCase()}, fewer are ${RARITIES["uncommon"]!.toLowerCase()}, and ${RARITIES["rare"]!.toLowerCase()} is the fewest.`, "In a luxury apartment you are offered more of the last two."]),
  page("rule", "u:bus", "The night bus", [`Once in each city the night bus is parked outside a fight. ${PARTNER} fights that one beside you.`, "Once in that fight she can lean on the horn: nobody costs you any patience that turn."]),
  page("rule", "u:undo", "UNDO", ["Takes back what you did last, as often as you like, until something hidden is shown: a card drawn, a turn ended, a stop come to."]),
  page("rule", "u:map", WAY.name, Object.values(STOPS).map((s) => `${s.name}: ${s.says}`)),
  ...terms.terms.map((t) => page("term", `t:${t.id}`, t.name, t.page)),
  ...Object.keys(CARDS).map((id) => {
    const [now, up] = [words.card(id, 0), words.more(id, 0) ? words.card(id, 1) : null];
    return page("card", `c:${id}`, now.name, [`${RARITIES[now.rarity]}. ${costs(now.cost)}${now.text}`, ...(up === null ? [] : [`Underlined: ${costs(up.cost)}${up.text}`])]);
  }),
  ...Object.entries(GEAR).map(([id, piece]) => page("trophy", `r:${id}`, NAMES[id] ?? id, [`${SLOT_NAMES[piece.slot]}. ${words.artifactWords(id)}`])),
  ...Object.entries(PEOPLE).map(([id, who]) => page("foe", `e:${id}`, who.name, [`${RUNGS[who.rung]}. ${who.hours} hours free in the first act, more in each one after.`, `As you walk in: ${who.at}`, `Works for you: ${who.job}.`])),
];

export const ask: AskFile = { v: 1, game: terms.game, title: "Make Them Work!", relic: ["thing to wear", "things to wear"], build: "1", pages };
