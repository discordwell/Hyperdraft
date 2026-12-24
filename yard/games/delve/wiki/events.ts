// The events of the run as the wiki lists them (packages/wiki/src/entries.ts `EventEntry`): the pair one starts with, each
// event of the acts' pools with all its choices, each place one digs at with what lies there and what wakes, and the kinds
// of stop on the map. The owner, 2026-12-24: "Events are a section of every wiki, each with all its choices."
//
// Every price, gift and chance is read from the content, in the words the event's own page has for it
// (mechanics/course/events.ts `priceWords`, `getsWords`; mechanics/course/changes.ts `getWord`).

import type { RunState } from "../../../packages/core/src/index.ts";
import type { Address, EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import type { DigDef, Find } from "../content/digs.ts";
import { DIGS, SWING_NOISE } from "../content/digs.ts";
import type { Change, EventChoice, EventDef } from "../content/events.ts";
import { EVENTS, betOf, givesOf, walksOn } from "../content/events.ts";
import { foeId } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { OPENING, PARTNERS } from "../content/seeds.ts";
import { getWord } from "../mechanics/course/changes.ts";
import { siteOf } from "../mechanics/course/digsite.ts";
import { getsWords, priceWords } from "../mechanics/course/events.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { RUN_PAGES, STOPS, said } from "./run.ts";

const { cards, enemies, firstChoice, economy } = game.content;
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/**
 * A run at an act, for the words of a price or a gift, which read of it the act, for its ore's metal, a deck with no card in it,
 * and health: as much there and as much missing as any choice takes or gives.
 */
const atAct = (act: number): RunState => ({ act, deck: {}, hp: economy.maxHp, maxHp: 2 * economy.maxHp }) as unknown as RunState;

/** What a thing is in each of an event's acts: once where it is the same in all, or "In Act 1: 9 to 13 gold. In Act 2: 17 to 22 gold". */
function inActs(acts: readonly number[], of: (act: number) => string): string {
  const all = acts.map(of);
  return new Set(all).size === 1 ? all[0]! : acts.map((a, i) => `In Act ${a}: ${all[i]}`).join(". ");
}
/** An amount of one thing in each of its acts: "5 health in Act 1 and 10 in Act 2". */
function amount(acts: readonly number[], of: (act: number) => number, what: string): string {
  const all = acts.map(of);
  return new Set(all).size === 1 ? `${all[0]} ${what}` : and(acts.map((a, i) => `${all[i]}${i === 0 ? ` ${what}` : ""} in Act ${a}`));
}
/** Where a run may meet it, and what is held back until the player has reached that act. */
const where = ({ acts }: EventDef): Pick<EventEntry, "act" | "waits"> => ({ act: acts[0]!, ...(acts[0]! > 1 ? { waits: { act: acts[0]! } } : {}) });
const standsIn = ({ acts }: EventDef): string => (acts.length === 1 ? "" : `It can stand in Acts ${and(acts.map(String))}.`);

// ---- events with choices ---------------------------------------------------------------------------------------------

/** The cards a choice makes, and the foes it may wake. */
const leadsTo = (gets: readonly Change[]): readonly Address[] => gets.flatMap((x) => (x.k === "card" ? [`c:${kindId(x.kind)}` as Address] : []));

function way(e: EventDef, c: EventChoice): Way {
  if (walksOn(c)) return { name: c.label, gives: "Nothing" };
  const leads = leadsTo([...givesOf(c), ...(betOf(c) ?? []).flatMap((o) => o.gets)]);
  return {
    name: c.label,
    ...(c.pays.length === 0 ? {} : { asks: cap(inActs(e.acts, (a) => priceWords(game, atAct(a), c))) }),
    gives: cap(inActs(e.acts, (a) => getsWords(game, atAct(a), c))),
    ...(leads.length === 0 ? {} : { leads }),
  };
}

// ---- places one digs at ----------------------------------------------------------------------------------------------

const WALK_ON: Way = { name: "Walk on", gives: "Whenever you like, with what you have dug" };
const gift = (c: Change, act: number): string => (c.k === "card" ? oneOf(cards[kindId(c.kind)]!.name) : getWord(game, atAct(act), c));
/** One of several gifts: "4, 5 or 7 lake-iron ore" where they differ only in how much. */
function either(all: readonly string[]): string {
  const [n, what] = [all.map((x) => /^\d+/.exec(x)?.[0]), new Set(all.map((x) => x.replace(/^\d+/, "")))];
  const of = what.size === 1 && n.every((x) => x !== undefined) ? all.map((x, i) => (i === all.length - 1 ? x : n[i]!)) : all;
  return of.length === 1 ? of[0]! : `${of.slice(0, -1).join(", ")} or ${of.at(-1)}`;
}
/** What a thing in the rock is called, as it is dug: by its picture on the site (content/digs.ts `Find`). */
const FINDS: Readonly<Record<Find["is"], string>> = {
  lamp: "Dig out the Lampstone", chest: "Reach the chest", star: "Strike out a star", bread: "Take the bread", goblet: "Take the goblet", silver: "Take the silver", dish: "Take the covered dish", knife: "Take the knife",
};

function dug(e: EventDef, d: DigDef): Pick<EventEntry, "text" | "ways" | "note"> {
  const site = siteOf(d, d.faces[0]!), { woken } = d;
  const swing = `${SWING_NOISE} noise a swing`;
  const name = woken.k === "waits" ? enemies[foeId(woken.foe)]!.name : "";
  const wakes: readonly Address[] = woken.k === "waits" ? [`e:${foeId(woken.foe)}`] : [];
  const next = "stands in your next fight from its first turn";
  const who = woken.k === "waits" && woken.level > 1 ? `${oneOf(name)} of size ${woken.level}` : oneOf(name);
  const nth = (k: number): string => (k === 1 ? "the first swing" : `swing ${k}`);
  const sizes = (n: number): string => `${n === 1 ? "one size" : `${said(n)} sizes`} bigger`;

  if (d.arrow !== undefined) {
    const { gives, bites, hoard, marks } = d.arrow;
    const looks = site.kinds.filter((k) => k === "mark").length;
    const act = e.acts[0]!;
    return {
      text: `Somebody has chalked an arrow on the rock. It is as likely true as not. ${cap(said(marks))} of the ${said(looks)} blocks round you ${marks === 1 ? "hides" : "hide"} a mark that says which.`,
      ways: [
        { name: "Look for the mark", asks: swing, gives: `${marks} in ${looks} a block: you know whether the arrow is true` },
        { name: "Dig where it points", asks: swing, gives: `1 in 2: ${gift(gives, act)}; 1 in 2: a den. It bites and takes ${bites} health, ${who} ${next}, and ${gift(hoard.gives, act)} lies past it`, leads: wakes },
        WALK_ON,
      ],
    };
  }

  const rows = site.kinds.flatMap((k, at) => (k === "gold" ? [Math.floor(at / site.w)] : []));
  const range = (row: number, act: number): string => { const [from, to] = d.gold!(row, act); return `${from} to ${to}`; };
  const [top, foot] = [Math.min(...rows), Math.max(...rows)];
  const goldAt = (act: number): string => (range(top, act) === range(foot, act) ? `${range(top, act)} gold` : `${range(top, act)} gold for the first block, ${range(foot, act)} for the last`);
  // One of a kind once: three stars are one choice with what each may hold.
  const kinds = [...new Map([...site.finds.values()].map((f) => [f.is, [...site.finds.values()].filter((x) => x.is === f.is)] as const)).entries()];
  const stirs =
    woken.k === "bites" ? `What sleeps in the walls wakes at ${nth(d.wakes)} below it. As you climb out past it, it bites, and takes ${amount(e.acts, (a) => woken.hp[a - 1]!, "health")}.`
    : d.hears === "turns" ? `Each swing wakes one more ${name}. The first ${next}, and each after it makes that one ${sizes(woken.grows)}.`
    : d.hears === "all" ? `${cap(who)} hears every swing. At ${nth(d.wakes)} it wakes, and ${next}.`
    : `Each ${name} asleep in the rock wakes at ${nth(d.wakes)} on a block that touches it, and ${next}. A second one makes the first ${sizes(woken.grows)} instead.`;
  return {
    text: `You dig here, one block a swing. ${stirs}${d.falls === undefined ? "" : ` A loose stone falls once the block under it is gone, and takes ${d.falls} health.`}`,
    ways: [
      // A line for each act it can stand in, where they pay differently (as asked, 2026-12-24: "two short lines, one for each act").
      ...(rows.length === 0 ? [] : new Set(e.acts.map(goldAt)).size === 1 ? [{ name: "Dig a block of gold", asks: swing, gives: cap(goldAt(e.acts[0]!)) }] : e.acts.map((a): Way => ({ name: `Dig a block of gold in Act ${a}`, asks: swing, gives: cap(goldAt(a)) }))),
      ...kinds.map(([is, all]): Way => ({ name: FINDS[is], asks: swing, gives: cap(inActs(e.acts, (a) => either(all.map((f) => gift(f.gives, a))))), ...(leadsTo(all.map((f) => f.gives)).length === 0 ? {} : { leads: leadsTo(all.map((f) => f.gives)) }) })),
      ...(d.climb ? [{ name: "Climb out", asks: `${SWING_NOISE} noise for each block you went down`, gives: "What you dug is yours" }] : [WALK_ON]),
    ],
  };
}

const event = (e: EventDef): EventEntry => {
  const at = { id: e.id, name: e.name, ...where(e), pic: `event/${e.id}` };
  if (e.dig !== undefined) {
    const { note, ...rest } = dug(e, DIGS[e.dig]);
    const notes = [standsIn(e), note ?? ""].filter((x) => x !== "");
    return { ...at, kind: "dig", ...rest, ...(notes.length === 0 ? {} : { note: notes.join(" ") }) };
  }
  return { ...at, kind: "event", ...(e.opening === undefined ? {} : { text: e.opening }), ways: e.choices.map((c) => way(e, c)), ...(standsIn(e) === "" ? {} : { note: standsIn(e) }) };
};

// ---- the first morning -----------------------------------------------------------------------------------------------

/** The pairs a run starts with: each card, and those one of which comes with it. */
const morning: EventEntry = {
  id: "first-morning", name: "The first morning", kind: "start", act: 1, pic: `c:${kindId(OPENING[0]!)}`,
  text: `You choose one of ${said(firstChoice?.draw ?? OPENING.length)} pairs of cards, drawn from these ${said(OPENING.length)}.`,
  ways: [...OPENING.map((k): Way => {
    const with_ = PARTNERS[k] ?? [], name = (x: typeof k): string => cards[kindId(x)]!.name;
    return { name: name(k), gives: `It comes with ${either(with_.map((p) => name(p.card)))}`, leads: [k, ...with_.map((p) => p.card)].map((x): Address => `c:${kindId(x)}`) };
  }), { name: "Take none", gives: "Nothing" }],
};

export const events: readonly EventEntry[] = [morning, ...EVENTS.map(event)];

export const eventKinds: readonly EventKind[] = [
  { id: "start", name: "As a run starts", pic: `c:${kindId(OPENING[0]!)}` },
  { id: "event", name: "At an Event", line: "You see which it is when you get there. None comes twice in a run.", stop: "event", pic: "glyph:event" },
  { id: "dig", name: "Places you dig at", line: "They stand at an Event too. Every swing makes noise, which the rest of the act hears.", stop: "event", pic: "glyph:ore" },
];

// ---- the stops -------------------------------------------------------------------------------------------------------

/** The mark the map draws a stop by (client/grid.tsx `mapGlyphs`). */
const MARKS: Readonly<Record<string, string>> = { fight: "fight", "hard-fight": "elite", event: "event", rest: "house", trader: "stall", boss: "boss" };
/** What the Rules' page of a stop says beyond the stop's own line, and what a player types for it. */
const page = (id: string): Pick<StopEntry, "text" | "asks"> => {
  const p = RUN_PAGES.find((x) => x.id === `run.${id}`), line = STOPS.find((s) => s.id === id)?.line ?? "";
  if (p === undefined) return {};
  // The page opens with the line, or with one that says the same.
  const text = p.text.split(/(?<=\.) /).filter((x) => !line.includes(x) && !x.startsWith("A stop on the map")).join(" ");
  return { ...(text === "" ? {} : { text: [text] }), ...(p.asks === undefined ? {} : { asks: p.asks }) };
};
export const stops: readonly StopEntry[] = [
  ...STOPS.map((s): StopEntry => ({ id: s.id, name: s.name, line: s.line, pic: `glyph:${MARKS[s.id] ?? s.id}`, ...page(s.id) })),
  { id: "boss", name: "Boss", line: "The last fight of the act, where every path meets.", pic: "glyph:boss", ...page("boss") },
];
