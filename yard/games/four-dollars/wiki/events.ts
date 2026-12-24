// Who comes to the office of a morning, as Harrow's wiki lists them (packages/wiki/src/entries.ts): everybody who calls
// with a choice (content `Callers`) and everybody who sells something at the door (content `Door`). What an answer costs and
// brings is said in the words its button has (core run/callers.ts `wayWords`), told for nobody's run: what the page keeps
// back until it is taken, who owes you one or which relic it is, is kept back here too.
//
// Somebody who only comes back about an answer you gave him has no entry of his own: that answer says what he brings.

import type { CallerDef, CallerGift, CallerPrice, CallerWay, DoorDef } from "../../../packages/core/src/index.ts";
import { giftWords, mulBps, sumSaid, wayWords, wordsOf } from "../../../packages/core/src/index.ts";
import { nameOf, noir } from "../../../packages/content-noir/src/index.ts";
import type { Address, EventEntry, EventKind, Way } from "../../../packages/wiki/src/entries.ts";
import { eco } from "./numbers.ts";

const { content } = noir;
const { days, list } = content.callers!, door = content.door!;
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const sentence = (s: string): string => (s === "" || /[.!?]$/.test(s) ? cap(s) : `${cap(s)}.`);
const dollars = (n: number): string => sumSaid(wordsOf(noir), n);
const range = (ns: readonly number[]): string => (Math.min(...ns) === Math.max(...ns) ? dollars(ns[0]!) : `${dollars(Math.min(...ns))} to ${dollars(Math.max(...ns))}`);

/** What an answer has to do with that has a page of its own. */
function about(x: CallerGift | CallerPrice): readonly Address[] {
  if ("holds" in x) return [`c:${x.holds}`];
  if ("sends" in x) return [`e:${x.sends}`];
  if ("card" in x && x.card !== "best" && x.card !== "any") return [`c:${x.card}`];
  if ("betters" in x) return x.betters.map((c): Address => `c:${c}`);
  if ("relic" in x && x.relic !== "last") return [`r:${x.relic}`];
  if ("tonight" in x) return [...new Set(content.cases[x.tonight]!.enemies.map((e): Address => `e:${e.enemy}`))];
  return [];
}

/** Who comes back because of an answer. */
const back = (c: CallerDef, w: CallerWay): readonly CallerDef[] => list.filter((x) => x.on?.answered?.caller === c.id && x.on.answered.way === w.id);

function wayOf(c: CallerDef, w: CallerWay): Way {
  const { pays, gets } = wayWords(noir, null, w);
  const leads = [...new Set([w, ...back(c, w).flatMap((x) => x.ways)].flatMap((x) => [...(x.pays ?? []), ...x.gets]).flatMap(about))];
  return { name: w.label, ...(pays === "" ? {} : { asks: cap(pays) }), gives: [sentence(gets), w.later ?? ""].filter((s) => s !== "").join(" ") || "Nothing.", ...(leads.length === 0 ? {} : { leads }) };
}

/** When somebody comes, where it is not on any of the mornings callers have, and who does not come to everybody. */
function when({ on, needs }: CallerDef): string | undefined {
  const only = needs === undefined ? [] : "relic" in needs ? ["Only if you have a relic."] : "hurt" in needs ? ["Only if you have less than half of your health."] : "card" in needs ? [`Only if you have the card ${content.cards[needs.card]!.name}.`] : [`Not once you have closed “${content.cases[needs.open]!.name}”.`];
  const said = [...(on === undefined ? [] : [on.day === 1 ? `On the first morning of Act ${on.act}.` : `On day ${on.day} of Act ${on.act}.`]), ...only];
  return said.length === 0 ? undefined : said.join(" ");
}

const said = (by: string, text: string | undefined): Pick<EventEntry, "says"> => {
  const who = nameOf(content, by);
  return text === undefined ? {} : { says: { ...(who === null ? {} : { by: who }), text } };
};

function callerEntry(c: CallerDef): EventEntry {
  const note = when(c);
  return { id: c.id, name: c.name, kind: "caller", act: c.act, ...(c.act > 1 ? { waits: { act: c.act } } : {}), pic: c.at ?? c.by, ...said(c.by, c.says), ways: c.ways.map((w) => wayOf(c, w)), ...(note === undefined ? {} : { note }) };
}

/** What one at the door asks for what he has: the shop's price for it, more or less. */
function priceOf(d: DoorDef): string {
  if (d.price !== "shop") return dollars(d.price);
  const his = (shop: number): number => mulBps(shop, d.asks ?? door.asks), ofRarity = (p: { readonly common: number; readonly uncommon: number; readonly rare: number }): string => range([p.common, p.uncommon, p.rare].map(his));
  return !("suits" in d.sells) ? `${dollars(his(eco.removal.base))} the first time. It costs more each time a card is taken out of your deck` : ofRarity(d.sells.suits === "card" ? eco.cardPrice : eco.relicPrice);
}

function doorEntry(d: DoorDef): EventEntry {
  const { sells } = d, leads = "suits" in sells ? [] : about(sells);
  const gives = !("suits" in sells) ? sentence(giftWords(noir, null, sells)) : sells.suits === "card" ? "A card you don't have yet, upgraded. It suits the kind of deck you have." : "A relic.";
  const acts = d.acts === undefined ? [] : [`In Act ${d.acts.join(" or Act ")}.`], hurt = "heal" in sells ? ["Only when you are hurt."] : [];
  const note = [...acts, ...hurt].join(" ");
  return { id: `door_${d.id}`, name: d.name, kind: "door", pic: d.by, ...said(d.by, d.says), ways: [{ name: "Buy it", asks: priceOf(d), gives, ...(leads.length === 0 ? {} : { leads }) }], ...(note === "" ? {} : { note }) };
}

export const eventKinds: readonly EventKind[] = [
  { id: "caller", name: "Somebody with a choice for you", line: `They come on day ${days.join(" and day ")} of an act, before you pick a lead. You have to answer, and it costs you no day unless it says so. Some come back in a later act about what you answered.`, pic: "dayoff/doorstep" },
  { id: "door", name: "At the office door", line: "On the other mornings, from day 2 on, somebody stands there with one thing to sell. You can buy it or leave it, and pick your lead after that. Each comes once an act at most.", pic: "bust/stevedore" },
];

export const events: readonly EventEntry[] = [...list.filter((c) => c.on?.answered === undefined).map(callerEntry), ...door.list.map(doorEntry)];
