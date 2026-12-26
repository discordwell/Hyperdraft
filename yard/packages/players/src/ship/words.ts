// What can be done now, in the page's words, and the names of whoever and whatever is there. The way back from words to a key is
// HOLD FAST's (../hold/words.ts `read`). A place is told from the middle of her as she lies now, for the grid's own numbers stand nowhere on the page.

import { idOf, IS_ID, read } from "../hold/words.ts";
import type { Offer, Read } from "../hold/words.ts";
import { cardName, inFight, partName } from "./game.ts";
import type { Cell, Fight, Happening, Key, Run, RunSeen, Seen, Ship, Stop } from "./game.ts";
import type { Heading, ShipAct, Spot } from "./page.ts";
import { placeIs, spacesAre } from "./say.ts";
import { UNDO } from "./store.ts";
import type { Kept } from "./store.ts";

/**
 * An offer with what the list may join: `words` is `head` and `tail`, and those of one head that come to the same stand in one line.
 * `id`: what the page's data calls it. It is one command, and never comes to mean another act: what gives a thing back has another one than what takes it.
 */
export type Choice = Offer & Pick<ShipAct, "who" | "where" | "along"> & { readonly id: string; readonly head: string; readonly tail: string };

// ---------------------------------------------------------------------------
// Places and names in a fight.

/** A space of the grid, told from her. */
export function spotOf(v: Seen, [x, y]: Cell): Spot {
  const [u, w] = v.me.facing, [dx, dy] = [x - v.me.at[0], y - v.me.at[1]];
  // No -0: it is another number than 0 to whoever compares two pages.
  return { ahead: dx * u + dy * w + 0, starboard: dy * u - dx * w + 0 };
}
export const place = (v: Seen, cell: Cell): string => placeIs(spotOf(v, cell));
export const spaces = (v: Seen, cells: readonly Cell[]): string => spacesAre(cells.map((c) => spotOf(v, c)));
const HEADINGS = ["her way", "to her starboard", "against her", "to her port"] as const;
export const heading = (v: Seen, face: number): Heading => HEADINGS[(((face - v.me.face) % 4) + 4) % 4]!;

/** What anything in a fight is called, by its id. */
export type Names = (id: string) => string;
/** `events`: what is to come, for whoever is not there yet, as a torpedo that leaves its bay now and strikes next turn. It has no number, for that depends on what else is laid. `later`: the fight as it is then; a ship that goes out is told by its kind alone, and only there is it known for a refitted one. */
export function namesIn(g: Ship, v: Seen, events: readonly Happening[] = [], later: readonly Seen[] = []): Names {
  const by = new Map<string, string>([["me", "she"], ["him", v.him?.name ?? "he"], ["guns", v.him === null ? "their guns" : "his guns"], ["ram", "his bow"], ["arm", "his arm"]]);
  for (const q of [...v.small, ...v.ships]) by.set(q.id, `${g.words.cards[q.card ?? ""]?.name ?? g.called(q.kind, g.words)} ${q.id}`);
  for (const q of v.foes) by.set(q.id, `${g.called(q.kind, g.words)} ${q.id}`);
  for (const q of v.comes) by.set(q.id, g.called(q.kind, g.words));
  for (const q of later.flatMap((x) => x.ships)) if (!by.has(q.id)) by.set(q.id, cardName(g, q.card));
  for (const e of events) if (e.t === "new" && !by.has(e["piece"].id)) by.set(e["piece"].id, g.words.cards[e["piece"].card ?? ""] === undefined ? g.called(e["piece"].kind, g.words) : cardName(g, e["piece"].card));
  return (id) => by.get(id) ?? g.called(id, g.words);
}
export const bayName = (g: Ship, b: number): string => g.fight.ROAD.bays[b] ?? "";
/** A part of a great ship: one of its bays, a side or an end. */
export const partOfHer = (g: Ship, part: number | string): string => (typeof part === "number" ? bayName(g, part) : part);

/** What a key of the hand or of a ship is called, in two halves, and what else is understood. */
type Said = { readonly head: string; readonly tail: string; readonly also?: readonly string[] } & Pick<ShipAct, "where" | "along">;
const SIDES = ["ahead", "to starboard", "astern", "to port"], OUT = ["", "1 space out", "2 spaces out", "3 spaces out"];

function cardSaid(g: Ship, name: string, target: readonly string[], v: Seen, names: Names, k: Key): Said {
  const [to = "", more = ""] = target, bay = (b: string): string => bayName(g, Number(b)), turn = (n: string): string => (n.startsWith("-") ? "port" : "starboard");
  if (/^[0-5]$/.test(to)) return { head: `${name} at `, tail: more === "" ? bay(to) : `${bay(to)}, ${OUT[Number(more)]}`, also: [`${name}, ${bay(to)}`, `lay ${name} at ${bay(to)}`, `${name} to ${bay(to)}`, `${name} in ${bay(to)}`, ...(more === "" ? [] : [`${name} at ${bay(to)} ${more}`])] };
  if (to === "bow") return { head: `${name} at `, tail: "her bow", also: [`${name} at bow`, `${name} bow`] };
  if (to === "me") return { head: name, tail: "", also: [`${name} on her`, `play ${name}`] };
  if (/^(w|go|call)-?1$/.test(to)) return { head: `${name} to `, tail: turn(to.replace(/^[a-z]+/, "")), also: [`${name} ${turn(to.replace(/^[a-z]+/, ""))}`] };
  if (/^off\d?$/.test(to)) return { head: `${name} `, tail: to === "off" ? "out of every side" : SIDES[Number(to[3])]! };
  if (/^guns\d$/.test(to)) return { head: `${name} on the guns to `, tail: to === "guns0" ? "port" : "starboard" };
  if (/^gun\d$/.test(to)) return { head: `${name} on the gun at `, tail: bay(to[3]!), also: [`${name} at ${bay(to[3]!)}`] };
  if (to === "him") return { head: `${name} on `, tail: "him", also: [`${name} on ${v.him?.name}`] };
  if (/^[sf]\d+$/.test(to)) return { head: `${name} on `, tail: names(to), also: [`${name} on ${to}`] };
  const cell = k.to?.cell;
  return { head: `${name} at `, tail: cell === undefined ? target.join(" ") : place(v, cell) };
}

function sendSaid(g: Ship, target: readonly string[], v: Seen, names: Names, k: Key): Said {
  const [to = "", more = ""] = target;
  if (to === "him") return { head: "to ", tail: `his ${/^\d$/.test(more) ? bayName(g, Number(more)) : more}`, also: [`at his ${/^\d$/.test(more) ? bayName(g, Number(more)) : more}`] };
  if (/^b\d$/.test(to)) return { head: "aboard at ", tail: bayName(g, Number(to[1])), also: [`home at ${bayName(g, Number(to[1]))}`, `aboard ${bayName(g, Number(to[1]))}`, `home to ${bayName(g, Number(to[1]))}`] };
  if (/^c-?\d/.test(to)) return { head: "to ", tail: place(v, k.to!.cell!), also: [`at ${place(v, k.to!.cell!)}`], where: spotOf(v, k.to!.cell!) };
  if (/^c-?\d/.test(more)) {
    const cell = more.slice(1).split(",").map(Number) as unknown as Cell, what = to[0] === "r" ? `the rubble at ${place(v, k.to?.cell ?? cell)}` : names(to);
    return { head: `takes ${what} to `, tail: place(v, cell), also: to[0] === "r" ? [] : [`takes ${to} to ${place(v, cell)}`], where: spotOf(v, cell), along: what };
  }
  return { head: more === "pull" ? "pulls " : "to ", tail: names(to), also: [`${more === "pull" ? "pulls" : "to"} ${to}`] };
}

/** What has its number by the order in which it came: a ship, a torpedo, and a card that a ship became again. */
const COMES = String.raw`(?:s\d+|\d+\.[hs]\d+)`, NUMBERED = new RegExp(`^${COMES}$`), KNOWN = new RegExp(`^(${COMES})\\.(\\w+)$`);
/** What such a number is now, as the game calls it. */
const kindsIn = (v: Seen): ReadonlyMap<string, string> => new Map([...v.small.map((q) => [q.id, q.card ?? q.kind] as const), ...v.ships.map((q) => [q.id, q.card] as const), ...v.hand.map((c) => [c.uid, c.id] as const)]);
/** After an Undo the same number can be another ship. So in an id its kind stands behind it, "send:s2.fighters:f1", and what was meant for the one is refused for the other. */
const idWith = (kinds: ReadonlyMap<string, string>, key: string): string => idOf(key.split(":").map((x) => (NUMBERED.test(x) && kinds.has(x) ? `${x}.${kinds.get(x)}` : x)).join(":"));
/** The key in such an id. */
const keyIn = (id: string): string => id.split(":").map((x) => KNOWN.exec(x)?.[1] ?? x).join(":");

/** The orders that a card of the hand or a ship that is out is given: it is the second part of their keys. */
const ACTORS: ReadonlySet<string> = new Set(["card", "send", "twice", "load"]);
/** All orders of this turn. Every space that a ship can be sent to is understood, and only those are listed that the page marks when the ship is picked. */
function fightOffers(g: Ship, f: Fight, v: Seen): Choice[] {
  const names = namesIn(g, v), kinds = kindsIn(v), marked = new Set(g.fight.worth(f).map((w) => w.key)), first = new Map<string, string>();
  for (const c of v.hand) if (!first.has(c.id)) first.set(c.id, c.uid);
  const nth = (uid: string, id: string): number => v.hand.filter((c) => c.id === id).findIndex((c) => c.uid === uid) + 1;
  const make = (key: string, said: Said, listed = true): Choice => ({ key, id: idWith(kinds, key), words: `${said.head}${said.tail}`, also: [], ...said, listed, ...(ACTORS.has(key.split(":")[0]!) && !/^load:\d$/.test(key) ? { who: key.split(":")[1]! } : {}) });
  const all = g.fight.legal(f).map((k): Choice => {
    const [verb = "", who = "", ...target] = k.key.split(":");
    if (verb === "end") return make(k.key, { head: "End turn", tail: "", also: ["end the turn", "end"] });
    if (verb === "fire") return make(k.key, { head: "Fire", tail: "" });
    if (verb === "load") return make(k.key, /^\d$/.test(who) ? { head: "Load the gun at ", tail: bayName(g, Number(who)), also: [`load ${bayName(g, Number(who))}`, `load gun ${bayName(g, Number(who))}`] } : { head: "Load ", tail: names(who), also: [`load ${who}`] });
    if (verb === "twice") return make(k.key, { head: `${names(who)} works twice`, tail: "", also: [`${who} works twice`, `${names(who)} twice`, `${who} twice`] });
    if (verb === "tugs") return make(k.key, { head: `${partName(g, k.part ?? "")}: `, tail: k.text ?? "" });
    if (verb === "card") {
      const id = v.hand.find((c) => c.uid === who)?.id ?? "", n = nth(who, id), name = n > 1 ? `${cardName(g, id)} (${n})` : cardName(g, id);
      return make(k.key, cardSaid(g, name, target, v, names, k), first.get(id) === who);
    }
    if (verb === "send") {
      const said = sendSaid(g, target, v, names, k), name = names(who), kind = name.slice(0, name.lastIndexOf(" ")), one = v.ships.filter((q) => q.mine && names(q.id).startsWith(`${kind} s`)).length === 1;
      const says = [`${said.head}${said.tail}`, ...(said.also ?? [])], also = says.flatMap((x) => [`${name} ${x}`, `${who} ${x}`, `send ${name} ${x}`, `send ${who} ${x}`, ...(one ? [`${kind} ${x}`, `send ${kind} ${x}`] : [])]);
      return make(k.key, { ...said, head: `${name} ${said.head}`, also }, !/^c-?\d/.test(target[0] ?? "") && target.length < 2 || target[0] === "him" || target[1] === "pull" || marked.has(k.key));
    }
    return make(k.key, { head: k.text ?? k.key, tail: "", also: k.undo === undefined ? [] : [k.undo] });
  });
  // The dark mass and a hard swing have the same words for two keys: the second says which it is.
  const had = new Map<string, number>();
  return all.map((o) => { const n = (had.get(o.words) ?? 0) + 1; had.set(o.words, n); return n === 1 ? o : { ...o, words: `${o.words} (${n})`, tail: `${o.tail} (${n})` }; });
}

// ---------------------------------------------------------------------------
// Between fights.

const LANES = ["a", "b", "c", "d", "e"];
/** A stop of the map: its row, counted from 1, and its lane. */
export const stopId = (row: number, lane: number): string => `${row}${LANES[lane]}`;
export function stopName(g: Ship, s: Run, q: Stop): string {
  return q.kind === "captain" || q.kind === "end" ? g.run.captain(q.id!, s.left, s.lost).name : q.kind === "fight" ? `Fight, ${g.fight.ROAD.trades[q.trade!]}` : (g.table.STOPS[q.kind] ?? q.kind);
}

/**
 * What the data calls a key at a stop. The game's own keys count: "card:0" is the first card that lies here, and at the next stop another one.
 * And one key of a foundry both buys and gives back. So here a thing is called by its name, a stop by its own, and what takes a choice back begins with "back:".
 */
function idAt(s: Run, r: RunSeen, key: string): string {
  const [verb = "", arg = ""] = key.split(":"), n = Number(arg), h = s.here!, w = s.want, back = (is: boolean | undefined, id: string): string => (is === true ? `back:${id}` : id);
  switch (verb) {
    case "card": return arg === "none" ? key : `card:${h.offer![n]!}`;
    case "part": return `part:${h.one!.parts[n]!}`;
    case "keep": case "leave": { const x = h.finds![n]!; return `${verb}:${x.part ?? x.card ?? "steel"}`; }
    case "strike": return back(w.strike === arg && h.stock !== undefined, key);
    case "further": return back(w.further, "further:");
    case "buy": return back(w.buys?.includes(arg), key);
    case "build": return back(w.builds?.includes(n), `build:${s.wrecked[n]!}`);
    case "not": return `back:${w.does?.[n] ?? arg}`;
    case "place": return `${key}:${r.seats?.open ?? r.seats?.come.at(-1) ?? "it"}`;
    case "next": return `next:${stopId(s.at + 1, n)}`;
    case "after": return `after:${stopId(s.at + 2, n)}`;
    default: return idOf(key);
  }
}

function stopOffers(g: Ship, s: Run, r: RunSeen): Choice[] {
  const h = s.here!, w = s.want, name = (id: string): string => (id in g.run.PARTS ? partName(g, id) : cardName(g, id));
  const find = (i: number): string => { const x = h.finds![i]!; return x.steel !== undefined ? `${x.steel} steel` : name((x.part ?? x.card)!); };
  const at = (row: number, lane: number): readonly string[] => { const q = s.chart.rows[row - 1]?.[lane]; return q === undefined ? [] : [stopId(row, lane), stopName(g, s, q)]; };
  return g.run.legal(s).map(({ key }): Choice => {
    const [verb = "", arg = ""] = key.split(":"), n = Number(arg);
    const say = (head: string, tail = "", ...also: string[]): Choice => ({ key, id: idAt(s, r, key), words: `${head}${tail}`, head, tail, also, listed: true });
    switch (verb) {
      case "card": return arg === "none" ? say("Take no card", "", "no card") : say("Take ", name(h.offer![n]!), name(h.offer![n]!));
      case "part": return say("Take ", name(h.one!.parts[n]!), name(h.one!.parts[n]!));
      case "crew": return say("Take his crew", "", "his crew", "crew");
      case "none": return say(h.one!.crew > 0 && h.one!.parts.length > 0 ? "Take neither part nor crew" : h.one!.crew > 0 ? "Take no crew" : "Take no part", "", "no part", "neither");
      case "pick": { const c = r.choices!.find((x) => x.id === arg)!; return say(c.text); }
      case "refit": return say("Refit ", name(arg));
      case "strip": return say("Break up ", name(arg));
      case "strike": return w.strike === arg && h.stock !== undefined ? say("Keep ", name(arg)) : say("Strike off ", name(arg));
      case "clear": return say("Clear a Jammed card", "", "clear");
      case "mend": return say("Mend");
      case "not": { const [what = "", id = ""] = (w.does?.[n] ?? "").split(":"); return say(`Give back hour ${n + 1}: `, { mend: "Mend", clear: "Clear a Jammed card", refit: `Refit ${name(id)}`, strip: `Break up ${name(id)}` }[what] ?? what, `give back hour ${n + 1}`); }
      case "keep": return say("Take ", find(n));
      case "leave": return say("Leave ", find(n));
      case "further": return w.further ? say("Do not look further in") : say("Look further in");
      case "look": return say("Look now", "", "look");
      case "buy": return w.buys?.includes(arg) ? say("Give back ", name(arg)) : say("Buy ", name(arg));
      case "build": return w.builds?.includes(n) ? say("Do not build ", name(s.wrecked[n]!)) : say("Build again ", name(s.wrecked[n]!));
      case "plates": return arg === "more" ? { ...say("Mend 1 hull more"), listed: false } : arg === "less" ? { ...say("Mend 1 hull less"), listed: false } : n === 0 ? say("Mend no hull") : say("Mend ", `${n} hull`);
      case "place": { const open = r.seats?.open ?? r.seats?.come.at(-1); return say(`Hang ${open === undefined ? "it" : name(open)} at `, bayName(g, n), bayName(g, n), `hang it at ${bayName(g, n)}`); }
      case "next": return say("Next stop: ", stopId(s.at + 1, n), ...at(s.at + 1, n).flatMap((x) => [`next ${x}`, `next stop ${x}`]));
      case "after": return say("Then: ", stopId(s.at + 2, n), ...at(s.at + 2, n).flatMap((x) => [`then ${x}`, `after ${x}`]));
      case "sail": return say("Go", "", "go on", "sail");
      default: return say(key);
    }
  });
}
/** Two cards of one kind in a list of the same words are one and the same choice. */
const alone = (all: readonly Choice[]): Choice[] => all.filter((o, i) => all.findIndex((x) => x.words === o.words) === i);
/** Two hours that went for the same thing can both be given back, and then their ids are two. */
const apart = (all: readonly Choice[]): Choice[] => all.map((o, i) => { const n = all.slice(0, i).filter((x) => x.id === o.id).length; return n === 0 ? o : { ...o, id: `${o.id}:${n + 1}` }; });

/** All that can be done now, the listed ones in the order in which the screen numbers them. */
export function offersOn(g: Ship, kept: Kept): readonly Choice[] {
  const s = kept.run, f = inFight(s);
  const all = s.place === "end" ? [] : f !== null ? fightOffers(g, f, g.fight.see(f)) : apart(alone(stopOffers(g, s, g.run.see(s))));
  return kept.keys.length === 0 ? all : [...all, { key: UNDO, id: idOf(UNDO), words: "Undo", head: "Undo", tail: "", also: ["take back", "take it back"], listed: true }];
}

/** Whether what was typed as the target of an order is this place, which the game says something of. */
function isAt(v: Seen, said: string, to: NonNullable<Key["to"]>): boolean {
  const id = /\b[sf]\d+\b/.exec(said)?.[0], bay = /\b(port|starboard) (bow|middle|stern)\b/.exec(said), end = /\bhis (bow|stern)\b/.exec(said)?.[1];
  const i = bay === null ? -1 : (bay[1] === "port" ? 0 : 3) + ["bow", "middle", "stern"].indexOf(bay[2]!), same = (a: Cell, b: Cell): boolean => String(a) === String(b);
  if (to.own !== undefined) return !/\bhis\b/.test(said) && (i >= 0 ? v.me.bays[i]!.cells.some((c) => Math.abs(c[0] - to.own![0]) + Math.abs(c[1] - to.own![1]) === 1) : /\bbow\b/.test(said) && (v.me.tube?.cells ?? []).some((c) => same(c, to.own!)));
  if (to.cell === undefined) return false;
  if (id !== undefined) return [...v.foes.filter((q) => q.id === id).flatMap((q) => q.cells), ...v.small.filter((q) => q.id === id).map((q) => q.at), ...v.ships.filter((q) => q.id === id).map((q) => q.cell)].some((c) => same(c, to.cell!));
  const him = v.him;
  if (him !== null && /\bhis\b/.test(said)) return i >= 0 ? him.bays[i]!.cells.some((c) => same(c, to.cell!)) : end !== undefined && same([him.at[0] + (end === "bow" ? 3 : -3) * him.facing[0], him.at[1] + (end === "bow" ? 3 : -3) * him.facing[1]], to.cell);
  return said === place(v, to.cell);
}
/** What begins an id in a fight and nowhere else. */
const ORDERS: ReadonlySet<string> = new Set([...ACTORS, "end", "fire", "ring", "tugs", "wheel"]);
/** Why the act of this id can't be done now. An id of a fight has the reason that its words would get. */
function whyNot(g: Ship, kept: Kept, offers: readonly Choice[], id: string): string {
  const s = kept.run, f = inFight(s), [verb = "", who = "", ...target] = keyIn(id).split(":"), not = "that can't be done now", can = (x: string): boolean => offers.some((o) => o.id === x);
  if (ORDERS.has(verb) && f === null) return "that is an order of a fight, and there is none now";
  if (f === null) {
    if (can(`back:${id}`)) return `that is chosen already: "back:${id}" takes it back`;
    if (verb === "back" && can(id.slice(5))) return "that is not chosen, so there is nothing to take back";
    return verb === "buy" && [...(s.here?.stock ?? []), ...(s.here?.goods ?? [])].some((x) => x.id === who) ? "she has not the steel for it" : not;
  }
  const v = g.fight.see(f), names = namesIn(g, v), at = /^c(-?\d+),(-?\d+)$/.exec(target[0] ?? ""), k: Key = { key: id, kind: verb, ...(at === null ? {} : { to: { cell: [Number(at[1]), Number(at[2])] } }) };
  const words = (): string => {
    switch (verb) {
      case "card": { const said = cardSaid(g, cardName(g, v.hand.find((c) => c.uid === who)!.id), target, v, names, k); return `${said.head}${said.tail}`; }
      case "send": { const said = sendSaid(g, target, v, names, k); return `${names(who)} ${said.head}${said.tail}`; }
      case "load": return `load ${who}`;
      case "wheel": return "swing";
      default: return verb;
    }
  };
  if (verb === "card" && !v.hand.some((c) => c.uid === who)) return `there is no card ${who} in her hand now`;
  if ((verb === "send" || verb === "twice") && !v.ships.some((q) => q.mine && q.id === who)) return `there is no ship ${who} of hers out now`;
  if (!ORDERS.has(verb)) return "that is no order of a fight, and she is in one now";
  const kinds = kindsIn(v), other = id.split(":").map((x) => ({ is: x, no: KNOWN.exec(x)?.[1] ?? x })).find(({ is, no }) => NUMBERED.test(no) && kinds.has(no) && is !== `${no}.${kinds.get(no)}`);
  if (other !== undefined) { const kind = kinds.get(other.no)!; return `${other.no} is ${g.words.cards[kind]?.name ?? g.called(kind, g.words)} now, and an id has it as "${other.no}.${kind}"`; }
  const r = readOn(g, kept, offers, words(), false);
  return r.ok ? not : r.why;
}
/** `read`, and for an order that can't be given the game's own reason, which the page shows over the place while a card or a ship is held there. An id of the page's data is that act and never another. */
export function readOn(g: Ship, kept: Kept, offers: readonly Choice[], typed: string, byNumber: boolean): Read {
  const id = typed.trim();
  if (IS_ID.test(id)) { const offer = offers.find((o) => o.id === id); return offer === undefined ? { ok: false, why: whyNot(g, kept, offers, id) } : { ok: true, offer }; }
  const r = read(offers, typed, byNumber), f = inFight(kept.run);
  if (r.ok || f === null) return r;
  const v = g.fight.see(f), names = namesIn(g, v), said = typed.trim().toLowerCase();
  // By its number, or by its name alone where she has only one of that name out.
  const named = v.ships.filter((q) => q.mine && said.startsWith(`${cardName(g, q.card).toLowerCase()} to `)), it = v.ships.find((q) => q.mine && new RegExp(`^[^,]*?\\b${q.id}\\b`).test(said.split(/ (?:to|at) /)[0]!)) ?? (named.length === 1 ? named[0] : undefined);
  const card = it !== undefined ? undefined : v.hand.filter((c) => `${said} `.startsWith(`${cardName(g, c.id).toLowerCase()} `)).sort((a, b) => cardName(g, b.id).length - cardName(g, a.id).length)[0];
  if (it === undefined && card === undefined) {
    const no = !/^(fire|swing|load)\b/.test(said) ? null : said === "fire" ? v.me.silent ?? null : v.crew[0] === 0 ? "no orders left" : null;
    return no === null ? r : { ok: false, why: `that can't be ordered: ${no.charAt(0).toLowerCase()}${no.slice(1)}` };
  }
  const name = it !== undefined ? names(it.id) : cardName(g, card!.id), target = said.slice(it === undefined ? name.length : named.length === 1 ? cardName(g, it.card).length : said.indexOf(it.id) + it.id.length).replace(/^ *(aboard at|home at|to|at|on)? */, "");
  const nos = g.fight.refuses(f, it?.id ?? card!.uid), no = target === "" ? (offers.some((o) => card !== undefined && o.key.startsWith(`card:${card.uid}`)) ? undefined : nos[0]) : nos.find(({ to }) => to !== undefined && isAt(v, target, to));
  if (no !== undefined) return { ok: false, why: `${name} can't${target === "" ? "" : " go there"}: ${no.why.charAt(0).toLowerCase()}${no.why.slice(1)}` };
  return it !== undefined && /^\d+ (ahead|astern|port|starboard)/.test(target) ? { ok: false, why: `${name} can't be sent there; it goes ${it.move} from where it was as the turn began` } : r;
}
