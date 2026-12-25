// The stops of the map and what stands under a skylight, as the wiki lists them (packages/wiki/src/entries.ts). Every price, prize and count
// is read from the game.

import { goldRange } from "../../../packages/core/src/index.ts";
import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import type { EventChoice, EventCost, EventGain } from "../../../packages/mechanics/src/index.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { SACK } from "../content/night.ts";
import { OFFICE } from "../content/stops.ts";

const { economy: eco, cards, relics, map, acts } = game.content;
const pays = (tier: "normal" | "elite"): string => { const { lo, hi } = goldRange(eco, tier); return `${lo} to ${hi} cookies`; };
const heals = (bps: number): number => Math.floor((eco.maxHp * bps) / 10000);

const of = (x: EventCost | EventGain): string =>
  "says" in x ? x.says : "health" in x ? `${x.health} [[t:minutes|minutes]]` : "gold" in x ? `${x.gold} cookies` : "relic" in x ? `[r:${x.relic}]` : `[c:${"card" in x ? x.card : x.curse}]`;
const list = (xs: readonly (EventCost | EventGain)[]): string => { const all = xs.map(of); return [...new Set(all)].map((x) => { const n = all.filter((y) => y === x).length; return n === 1 ? x : `${n} ${x}`; }).join(" and "); };
const known = (x: EventCost | EventGain): boolean => ("card" in x ? cards[x.card as never] !== undefined : "relic" in x ? relics[x.relic as never] !== undefined : true);
/** A card one is handed with it is no price that is paid: it lies in the deck afterwards. */
function way(c: EventChoice): Way {
  const pays = c.pays.filter((p) => !("curse" in p)), comes = c.pays.filter((p) => "curse" in p);
  return { name: c.label, ...(pays.length === 0 ? {} : { asks: list(pays) }), gives: `${[list(c.gets.filter(known)), ...(comes.length === 0 ? [] : [`and with it ${list(comes)} for your deck`])].join(", ")}.` };
}

export const eventKinds: readonly EventKind[] = [{ id: "event", name: "Under a skylight", line: "You see which one it is when you get there. Each comes once a night.", stop: "event", pic: "glyph:event" }];
export const events: readonly EventEntry[] = EVENTS.map((e) => ({ id: e.id, name: e.name, kind: "event", ...(e.acts?.length === 1 ? { act: e.acts[0]! } : {}), ...(e.says === undefined ? {} : { says: { text: e.says } }), ways: e.choices.map(way), note: `"${e.leave}" costs nothing.` }));

const word = (kind: string): string => map!.kinds[kind]!.word;
const boss = heals(eco.bossHealMissing.regular) > 0 ? `${eco.bossHealMissing.regular / 100} of every 100 minutes that are gone come back (${eco.bossHealMissing.hard / 100} on Hard)` : "";
export const stops: readonly StopEntry[] = [
  { id: "fight", name: word("fight"), pic: "glyph:hit", line: "Something stands in the way, and behind it somebody is asleep at a desk.", text: [`It pays ${pays("normal")} and one of three cards. Then you can leave a [[t:present|present]] for whoever sleeps there.`, "Point at the house on the map: it says who that is and what you would get."], asks: ["fight", "house", "chimney"] },
  { id: "hard", name: word("hard"), pic: "glyph:elite", line: "Something worse stands in the way, and there is a drawer to open behind it.", text: [`It pays ${pays("elite")}, one of three cards that are rarer, and an artifact out of the drawer. Somebody sleeps here as well.`], asks: ["elite", "hard fight"] },
  { id: "rest", name: word("rest"), pic: "glyph:rest", line: "The light is on and nobody is in. One of two things, not both.", text: [`${OFFICE.rest}: ${heals(eco.restHeal)} [[t:minutes|minutes]] of the night.`, `Or ${OFFICE.study[0]!.toLowerCase()}${OFFICE.study.slice(1)}: improve ${eco.studyUpgrades === 1 ? "a card" : `${eco.studyUpgrades} cards`}.`], asks: ["rest", "heal", "campfire", "upgrade a card", "improve"] },
  { id: "shop", name: word("shop"), pic: "glyph:gold", line: "It takes cookies and nothing else.", text: [`${eco.fence.cards} cards: ${eco.cardPrice.common}, ${eco.cardPrice.uncommon} or ${eco.cardPrice.rare} cookies by how rare they are, one of them at half price.`, `${eco.fence.relics} artifacts: ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}, and one of them for ${eco.fence.cheapRelic}.`, `The flap at the bottom takes a card out of your deck for ${eco.removal.base} cookies, and ${eco.removal.step} more each time after that.`], asks: ["shop", "store", "buy", "sell", "remove a card", "take a card out"] },
  { id: "event", name: word("event"), pic: "glyph:event", line: "It stands open. Nobody to fight, and something to choose.", asks: ["event", "unknown", "question mark"] },
  { id: "boss", name: "The last house", pic: "glyph:last", line: "The act's hardest fight. The map shows from the first step who waits there.", text: [`Afterwards ${boss}, the sack holds ${SACK} presents again, and one more reindeer goes in front.`, `A night has ${acts.length - 1} acts, and after them one house more. Whoever got a present from you comes to it.`], asks: ["boss", "last fight", "end of the act"] },
];
