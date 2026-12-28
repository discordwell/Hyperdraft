// The stops of the map and what stands under a skylight, as the wiki lists them (packages/wiki/src/entries.ts). Every price, prize and count
// is read from the game.

import { goldRange } from "../../../packages/core/src/index.ts";
import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import type { EventChoice, EventCost, EventGain } from "../../../packages/mechanics/src/index.ts";
import { PICTURES } from "../client/painted.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { SACK } from "../content/night.ts";
import { OFFICE } from "../content/stops.ts";

const { economy: eco, cards, relics, map, acts } = game.content;
const pays = (tier: "normal" | "elite"): string => { const { lo, hi } = goldRange(eco, tier); return `${lo} to ${hi} cookies`; };
const heals = (bps: number): number => Math.floor((eco.maxHp * bps) / 10000);

const of = (x: EventCost | EventGain): string =>
  "says" in x ? x.says : "health" in x ? `${x.health} [[t:health|health]]` : "gold" in x ? `${x.gold} cookies` : "relic" in x ? `[r:${x.relic}]` : `[c:${"card" in x ? x.card : x.curse}]`;
const list = (xs: readonly (EventCost | EventGain)[]): string => { const all = xs.map(of); return [...new Set(all)].map((x) => { const n = all.filter((y) => y === x).length; return n === 1 ? x : `${n} ${x}`; }).join(" and "); };
const known = (x: EventCost | EventGain): boolean => ("card" in x ? cards[x.card as never] !== undefined : "relic" in x ? relics[x.relic as never] !== undefined : true);
/** A card one is handed with it is no price that is paid: it lies in the deck afterwards. */
function way(c: EventChoice): Way {
  const pays = c.pays.filter((p) => !("curse" in p)), comes = c.pays.filter((p) => "curse" in p);
  return { name: c.label, ...(pays.length === 0 ? {} : { asks: list(pays) }), gives: `${[list(c.gets.filter(known)), ...(comes.length === 0 ? [] : [`and ${list(comes)} for your deck`])].join(", ")}.` };
}

export const eventKinds: readonly EventKind[] = [{ id: "event", name: "Under a skylight", line: "You see which one it is when you get there. Each comes once a run.", stop: "event", pic: "glyph:event" }];
export const events: readonly EventEntry[] = EVENTS.map((e) => ({ id: e.id, name: e.name, kind: "event", ...(PICTURES[`event.${e.id}`] === undefined ? {} : { pic: `event/${e.id}` }), ...(e.acts?.length === 1 ? { act: e.acts[0]! } : {}), ...(e.says === undefined ? {} : { says: { text: e.says } }), ways: e.choices.map(way), note: `"${e.leave}" costs nothing.` }));

const word = (kind: string): string => map!.kinds[kind]!.word;
const boss = heals(eco.bossHealMissing.regular) > 0 ? `you get back ${eco.bossHealMissing.regular / 100} of every 100 health you have lost (${eco.bossHealMissing.hard / 100} on Hard)` : "";
export const stops: readonly StopEntry[] = [
  { id: "fight", name: word("fight"), pic: "glyph:house", line: "Something stands in the way, and behind it somebody is asleep at a desk.", text: [`When you win, you get ${pays("normal")} and one of three cards. Then you can give a [[t:present|present]] to whoever sleeps there.`, "Point at the house on the map: it says who that is and what you would get."], asks: ["fight", "house", "chimney"] },
  { id: "hard", name: word("hard"), pic: "glyph:tall", line: "A house with two floors and a hard fight. When you win it, you get an artifact.", text: [`You also get ${pays("elite")} and one of three cards, which are rarer here. Somebody sleeps here too.`], asks: ["elite", "hard fight"] },
  { id: "rest", name: word("rest"), pic: "glyph:office", line: "Nobody fights you here. You rest and get health back, or you improve a card.", text: [`${OFFICE.rest}: you get ${heals(eco.restHeal)} [[t:health|health]] back.`, `Or ${OFFICE.study[0]!.toLowerCase()}${OFFICE.study.slice(1)}: improve ${eco.studyUpgrades === 1 ? "a card" : `${eco.studyUpgrades} cards`}.`], asks: ["rest", "heal", "campfire", "upgrade a card", "improve"] },
  { id: "shop", name: word("shop"), pic: "glyph:machine", line: "It sells cards and artifacts for cookies, and it takes a card out of your deck.", text: [`${eco.fence.cards} cards: ${eco.cardPrice.common}, ${eco.cardPrice.uncommon} or ${eco.cardPrice.rare} cookies by how rare they are, one of them at half price.`, `${eco.fence.relics} artifacts: ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}, and one of them for ${eco.fence.cheapRelic}.`, `The flap at the bottom takes a card out of your deck for ${eco.removal.base} cookies, and ${eco.removal.step} more each time after that. It takes one card a visit.`], asks: ["shop", "store", "buy", "sell", "remove a card", "take a card out"] },
  { id: "event", name: word("event"), pic: "glyph:skylight", line: "It stands open. Nobody to fight, and something to choose.", asks: ["event", "unknown", "question mark"] },
  { id: "boss", name: "The last house", pic: "glyph:last", line: "The act's hardest fight. The map shows from the first step who waits there.", text: [`Afterwards ${boss}, your sack holds ${SACK} presents again, and one more reindeer goes in front.`, `The run has ${acts.length - 1} acts, and after them one more house. Everybody you gave a present comes to it.`], asks: ["boss", "last fight", "end of the act"] },
];
