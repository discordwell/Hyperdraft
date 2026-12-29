// Who comes to the office of a morning, as Harrow's wiki lists them (packages/wiki/src/entries.ts): everybody who calls
// with a choice (content `Callers`) and everybody who sells something at the door (content `Door`). What an answer costs and
// brings is said in the words its button has (core run/callers.ts `wayWords`), told for nobody's run: what the page keeps
// back until it is taken, who owes you one or which relic it is, is kept back here too.
//
// Somebody who only comes back about an answer you gave him has no entry of his own: that answer says what he brings.

import type { CallerDef, CallerGift, CallerPrice, CallerWay, DoorDef, Informant, PieceKind } from "../../../packages/core/src/index.ts";
import { REFUSED_FIND_GOLD, giftWords, mulBps, rackOf, sumSaid, wayWords, wordsOf } from "../../../packages/core/src/index.ts";
import { nameOf, noir } from "../../../packages/content-noir/src/index.ts";
import type { Address, EventEntry, EventKind, Way } from "../../../packages/wiki/src/entries.ts";
import { fought, rooms } from "./entries.ts";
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

/** What comes back because of an answer and has a page of its own, as far as the answer says its name: the rest is his surprise. */
function backBy(c: CallerDef, w: CallerWay): readonly Address[] {
  const all = { ...content.cards, ...content.relics, ...content.enemies } as Readonly<Record<string, { readonly name: string }>>;
  return list.filter((x) => x.on?.answered?.caller === c.id && x.on.answered.way === w.id)
    .flatMap((x) => x.ways).flatMap((x) => [...(x.pays ?? []), ...x.gets]).flatMap(about)
    .filter((to) => (w.later ?? "").includes(all[to.slice(2)]?.name ?? to));
}

/** The relic a caller takes: core's words for it do not say that what a caller gave is safe from the next one (run/callers.ts `wanted`). */
const LAST_RELIC = ["the relic you got last", "the last relic you got that no caller gave you"] as const;

function wayOf(c: CallerDef, w: CallerWay): Way {
  const { pays, gets } = wayWords(noir, null, c.id, w);
  const leads = [...new Set([...[...(w.pays ?? []), ...w.gets].flatMap(about), ...backBy(c, w)])];
  return { name: w.label, ...(pays === "" ? {} : { asks: cap(pays.replace(...LAST_RELIC)) }), gives: [sentence(gets), w.later ?? ""].filter((s) => s !== "").join(" ") || "Nothing.", ...(leads.length === 0 ? {} : { leads }) };
}

/** A piece of the kit by its kind, as one says that there is one. */
const PIECE: Readonly<Partial<Record<PieceKind, string>>> = { chalk: "chalk", bell: "a bell", candle: "a candle", chant: "a chant" };
/** What he gives in place of a piece your kit has one like. */
const instead = (c: CallerDef): readonly string[] => c.ways.flatMap((w) => w.gets).flatMap((g) => {
  if (!("piece" in g) || g.piece[1] === undefined) return [];
  const [first, second] = g.piece;
  return [`If your kit has ${PIECE[first.kind] ?? first.name} already, you get ${second.name.replace(/^(A|The|What) /, (x) => x.toLowerCase())} instead. If it has ${PIECE[second.kind] ?? second.name} too, you get ${dollars(REFUSED_FIND_GOLD)}.`];
});

/** When somebody comes, where it is not on any of the mornings callers have, and who does not come to everybody. */
function when(c: CallerDef): string | undefined {
  const { on, needs } = c;
  const only = needs === undefined ? [] : "relic" in needs ? ["Only if you have a relic that no caller gave you."] : "hurt" in needs ? ["Only if you have less than half of your health."] : "card" in needs ? [`Only if you have the card ${content.cards[needs.card]!.name}.`] : [`Not once you have closed “${content.cases[needs.open]!.name}”.`];
  const said = [...(on === undefined ? [] : [on.day === 1 ? `On the first morning of Act ${on.act}.` : `On day ${on.day} of Act ${on.act}.`]), ...only, ...instead(c)];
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
  return !("suits" in d.sells) ? `${dollars(his(eco.removal.base))} the first time. It costs more each time the shop has taken a card out of your deck` : ofRarity(d.sells.suits === "card" ? eco.cardPrice : eco.relicPrice);
}

/** Who does not come to everybody: nobody stands there with something that is of no use this morning (core run/door.ts `useful`). */
function onlyWhen({ sells }: DoorDef): readonly string[] {
  if ("heal" in sells) return ["Only when you have 60% of your health or less."];
  if ("betters" in sells) return [`Only while you have a ${sells.betters.map((c) => content.cards[c]!.name).join(" or a ")} that isn't upgraded.`];
  if ("favors" in sells) return [`Not if they owe you one already, or ${rackOf(noir)} people do.`];
  return "waits" in sells ? ["Only when one of your leads can wait a day longer."] : [];
}

function doorEntry(d: DoorDef): EventEntry {
  const { sells } = d, leads = "suits" in sells ? [] : about(sells);
  const gives = !("suits" in sells) ? sentence(giftWords(noir, null, sells, d.id)) : sells.suits === "card" ? "A card you don't have yet, upgraded. It suits the kind of deck you have." : "A relic.";
  const acts = d.acts === undefined ? [] : [`In Act ${d.acts.join(" or Act ")}.`];
  const note = [...acts, ...onlyWhen(d)].join(" ");
  return { id: `door_${d.id}`, name: d.name, kind: "door", pic: d.by, ...said(d.by, d.says), ways: [{ name: "Buy it", asks: priceOf(d), gives, ...(leads.length === 0 ? {} : { leads }) }], ...(note === "" ? {} : { note }) };
}

/** Whom the telephone on his desk reaches (content `Informant`). */
function telephoneEntry(i: Informant): EventEntry {
  const words = i.words.map((w) => w.word);
  return {
    id: "telephone", name: `${i.name}, on the telephone`, kind: "telephone", pic: i.at, ...said(i.by, i.says.comes),
    ways: [{
      name: "Ask for a kind of card", asks: `${dollars(i.price.base)} the first time, and ${dollars(i.price.step)} more each time after that`,
      gives: `You name one word: ${words.slice(0, -1).join(", ")} or ${words.at(-1)}. She finds you ${eco.offerSize} cards that say it, and you take one or none. The ones you left don't come up in your next call.`,
      leads: i.words.map((w): Address => `t:${w.id}`),
    }],
  };
}

/** The acts somebody comes to on their first morning. */
const mornings = [...new Set(list.flatMap((c) => (c.on?.day === 1 && c.on.answered === undefined ? [c.on.act] : [])))];

export const eventKinds: readonly EventKind[] = [
  { id: "room", name: "A case with nobody to beat", line: "Nobody comes. You fill the steps, and only the room can hurt you." },
  { id: "caller", name: "Somebody with a choice for you", line: `They come on day ${days.join(" and day ")} of an act, and on the first morning of Act ${mornings.join(" and Act ")}, before you pick a lead. You have to answer, and it costs you no day unless it says so. Some come back about your answer, on another day.`, pic: "dayoff/doorstep" },
  { id: "door", name: "At the office door", line: "From day 2 on, on a morning when nobody comes with a choice or about an answer, somebody stands there with one thing to sell. You can buy it or leave it, and pick your lead after that. Each comes once an act at most.", pic: "bust/stevedore" },
  { id: "telephone", name: "The telephone on your desk", line: "You can call from the office on any day, as often as you can pay for it. It costs you no day.", pic: "bust/opal_finch" },
  { id: "case", name: "A case, step by step", line: "What each step asks for, what it does, and what comes then.", pic: "glyph:folder", byName: true },
];

export const events: readonly EventEntry[] = [...list.filter((c) => c.on?.answered === undefined).map(callerEntry), ...door.list.map(doorEntry), telephoneEntry(content.informant!), ...rooms, ...fought];
