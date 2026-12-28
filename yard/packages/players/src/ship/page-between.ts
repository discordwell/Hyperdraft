// The stops and the map as the page holds them (page.ts `AtStop`, `Chart`). The words are the game's own (words.mjs, table.mjs); the sentences
// round them are the page's (play/grid/board/road.js), which is drawn in a browser and cannot be imported.

import { only, some } from "../../../protocol/src/only.ts";
import type { Thing } from "../../../protocol/src/page.ts";
import { cardName, partName } from "./game.ts";
import type { Ask, Run, RunSeen, Ship, Stop as GameStop } from "./game.ts";
import type { AheadCaptain, AtStop, Chart, Offer, ShipCard, Stop } from "./page.ts";
import { count } from "./say.ts";
import { bayName, stopId, stopName } from "./words.ts";
import type { Choice } from "./words.ts";

const share = (n: number): string => (n < 1 ? "half of" : "all");
/** The table says "plain" for what every game here calls common. */
const RARITY = { plain: "common", uncommon: "uncommon", rare: "rare" } as const;

/** A card with its words: how rare, of which family, what it costs and does. */
export function cardOf(g: Ship, id: string): ShipCard {
  const c = g.words.cards[id]!, k = g.fight.ROAD.cards[g.run.plain(id)];
  return only<ShipCard>({ name: cardName(g, id), rarity: k === undefined ? undefined : RARITY[g.table.RARE[k[1]] as keyof typeof RARITY], family: k === undefined ? undefined : g.fight.ROAD.trades[k[0]], cost: c.cost, says: c.text });
}
/** The same with what refitting it makes of it. */
export function cardInDeck(g: Ship, id: string): ShipCard {
  const refitted = g.run.REFITTED[id];
  return { ...cardOf(g, id), ...(refitted === undefined ? {} : { better: cardOf(g, refitted) }) };
}
const isPart = (g: Ship, id: string): boolean => id in g.run.PARTS;
const partIs = (g: Ship, id: string): Thing => ({ name: partName(g, id), says: g.words.parts[id]!.text });
/** A part of his, in the words that are said of him where there are any. */
export const hisPart = (g: Ship, id: string): Thing => { const w = g.words.parts[id]; return { name: partName(g, id), says: w?.his ?? w?.text ?? "" }; };
const nameOf = (g: Ship, id: string): string => (isPart(g, id) ? partName(g, id) : cardName(g, id));
const itIs = (g: Ship, id: string): Pick<Offer, "card" | "thing"> => (isPart(g, id) ? { thing: partIs(g, id) } : { card: cardOf(g, id) });

// ---------------------------------------------------------------------------
// The map.

function captainAhead(g: Ship, s: Run, q: { readonly kind: string; readonly id: string }, far: boolean): AheadCaptain {
  const { table: t } = g, hard = s.hard === "hard", c = g.run.captain(q.id, s.left, s.lost), says = c.does ?? c.about;
  if (far) return { says };
  const last = q.kind === "end" && s.act === t.ACTS.length - 1, part = g.run.partOf(s, q.id), three = "one of three cards of his, uncommon, rare or refitted, or none";
  const pays = last ? { says: "When he is beaten, the run is won." } : q.kind === "end"
    ? { money: t.END.steel, says: `${three}; one of ${t.END.parts} parts${part === null ? "" : `, his ${partName(g, part)} among them`}, or none. When he is beaten, ${share(hard ? t.END.mends : t.REGULAR.mends)} the hull she lacks is mended.` }
    : { money: t.CAPTAIN.steel, says: `${three}; ${part === null ? "" : `his ${partName(g, part)}, or `}his yard crew, which mends ${share(hard ? t.CAPTAIN.crew : t.REGULAR.crew)} what the match with him took${part === null ? "" : ", or neither"}.` };
  return only<AheadCaptain>({ says, health: c.hull, has: c.heir ? "the last ship" : c.carries ? "left behind" : undefined, parts: some(c.parts.map((id) => hisPart(g, id))), deck: c.deck.map((id) => cardName(g, id)), pays });
}

/** So near to him that the page says it beside cover and foundry. */
const lastRow = (g: Ship, s: Run, row: number): string => (s.hard === "hard" && row === g.run.rows(s) && (g.table.ACTS[s.act]!.mends ?? 1) < 1 ? " So near to him no more than half of the hull she lacks can be mended." : "");

/** What the page tells of a stop on the map: who or what is there, and what it pays. */
function stopIs(g: Ship, s: Run, q: GameStop, row: number, far: boolean): Pick<Stop, "says" | "fight" | "captain" | "signal" | "wreck"> {
  const { table: t } = g;
  switch (q.kind) {
    case "fight": {
      if (far) return {};
      const by = new Map<number, string[]>();
      for (const [after, kind] of g.fight.FOES_OF[q.id!] ?? []) by.set(after, [...(by.get(after) ?? []), g.called(kind, g.words)]);
      return { fight: { comes: [...by].sort((a, b) => a[0] - b[0]).map(([after, names]) => ({ after, names })), pays: { money: t.FIGHT.steel, ...(s.hard === "hard" ? {} : { mends: t.REGULAR.mended }), family: g.fight.ROAD.trades[q.trade!]! } } };
    }
    case "captain": return far ? {} : { captain: captainAhead(g, s, { kind: q.kind, id: q.id! }, false) };
    case "signal": {
      const x = t.SIGNALS[q.signal!]!;
      return { signal: { name: x.name, ...(far ? {} : { choices: Object.values(x.choices).map((c) => ({ name: c[0], ...t.told(c, g.fight.ROAD.trades, (id) => cardName(g, id)) })) }) } };
    }
    case "wreck": {
      const [hull, ...looks] = t.WRECK.looks, id = q.part !== undefined && !s.parts.includes(q.part) ? q.part : (q.part === undefined ? q.card : q.instead) ?? q.card;
      const lies = id === undefined ? { money: q.steel ?? 0 } : far ? { name: nameOf(g, id) } : only<NonNullable<Stop["wreck"]>>({ name: nameOf(g, id), hull, ...itIs(g, id) });
      return { wreck: { ...lies, ...(far || looks.length === 0 ? {} : { looks }) } };
    }
    case "quiet": return far ? {} : { says: `${count(t.QUIET.watches, "hour")}, each for one thing: mend ${t.QUIET.mend.hull} hull (${t.QUIET.mend.times === 1 ? "once" : `${t.QUIET.mend.times} times`}), refit a card, clear a Jammed card, or break up a ship of her deck, which mends ${t.QUIET.strip.hull}.${lastRow(g, s, row)}` };
    case "yard": return far ? {} : { says: `parts, one refitted card of each family, hull for ${t.YARD.plates.price} steel each, and a card struck off.${lastRow(g, s, row)}` };
    default: return {};
  }
}

/** The lanes she can come to from where she is. In a fight the game itself names the ordered one alone (`see().course`), and she can still be turned off to the others. */
const openTo = (g: Ship, s: Run): readonly number[] => (s.at >= g.run.rows(s) ? [] : s.at < 1 ? s.chart.rows[0]!.map((_, l) => l) : g.on(s.chart, s.at - 1, s.way.at(-1) ?? 0));
/** `all`: every stop in full, however far. */
export function chartOf(g: Ship, s: Run, r: RunSeen, all: boolean): Chart {
  const rows = g.run.rows(s), stops: Stop[] = [], first = openTo(g, s);
  let lanes = new Set(first);
  for (let row = s.at + 1; row <= rows; row++) {
    const then = new Set<number>();
    for (const l of [...lanes].sort()) {
      const q = s.chart.rows[row - 1]![l]!, to = row < rows ? [...g.on(s.chart, row - 1, l)].sort() : [];
      for (const x of to) then.add(x);
      // What is two stops off has to be chosen now, so it is told in full; the rest by its name.
      const far = !all && row > s.at + 2;
      stops.push(only<Stop>({ id: stopId(row, l), kind: q.kind as Stop["kind"], name: stopName(g, s, q), to: some(to.map((x) => stopId(row + 1, x))), far: far ? true : undefined, ...stopIs(g, s, q, row, far) }));
    }
    lanes = then;
  }
  const last = g.table.ACTS.length - 1, id = s.chart.end, far = !all && s.at + 2 <= rows, { next, after } = r.course;
  const near = all ? s.chart.rows.slice(s.at) : s.chart.rows.slice(s.at, s.at + 2), kinds = [...new Set(near.flat().flatMap((q) => (q.kind === "fight" ? (g.fight.FOES_OF[q.id!] ?? []).map((x) => x[1]) : [])))];
  return only<Chart>({
    rows, on: s.at >= 1 && s.at <= rows ? stopId(s.at, s.way.at(-1) ?? 0) : undefined, next: s.at < rows ? [...first].sort().map((l) => stopId(s.at + 1, l)) : [],
    course: next === null && after === null ? undefined : only<NonNullable<Chart["course"]>>({ next: next === null ? undefined : stopId(s.at + 1, next), then: after === null ? undefined : stopId(s.at + 2, after) }),
    ground: g.words.ground[s.act], stops,
    end: { name: g.run.captain(id, s.left, s.lost).name, ...(far ? { far: true as const } : {}), captain: captainAhead(g, s, { kind: "end", id }, far) },
    behind: s.act < last ? { act: g.table.ACTS[s.act + 1]!.name, last: g.run.captain(g.run.holds(s, last), s.left, s.lost).name } : undefined,
    foes: some(kinds.map((k) => ({ name: g.called(k, g.words), says: g.words.kinds[k]?.text ?? "" }))),
  });
}

// ---------------------------------------------------------------------------
// A stop.

/** What stands beside a line of the list, in the page's box for it. */
function offerOf(g: Ship, s: Run, r: RunSeen, o: Choice): Offer {
  const [verb = "", arg = ""] = o.key.split(":"), n = Number(arg), h = s.here!, act = o.id, says = (x: string): Offer => ({ act, says: x }), QUIET = g.table.QUIET;
  switch (verb) {
    case "card": return arg === "none" ? { act } : { act, ...itIs(g, h.offer![n]!) };
    case "part": return { act, ...itIs(g, h.one!.parts[n]!) };
    case "crew": return { act, crew: h.one!.crew };
    case "pick": {
      const choice = g.table.SIGNALS[h.signal!]!.choices[arg]!, what = choice[2] as { readonly card?: unknown; readonly part?: unknown }, id = what.card !== undefined ? h.card : what.part !== undefined ? h.part : null;
      return { act, ...g.table.told(choice, g.fight.ROAD.trades, (x) => cardName(g, x)), ...(id == null ? {} : itIs(g, id)) };
    }
    // At cover it takes an hour; a signal that refits a card has none.
    case "refit": return only<Offer>({ act, hours: r.watches === undefined ? undefined : 1, makes: cardOf(g, g.run.refitted(arg)) });
    case "strip": return { act, hours: 1, mends: QUIET.strip.hull, says: "the card is out of her deck" };
    case "clear": return { act, hours: 1, says: "one Jammed card is out of her deck" };
    case "mend": return { act, hours: 1, mends: QUIET.mend.hull };
    case "strike": return h.stock !== undefined && s.want.strike === arg ? { act } : only<Offer>({ act, price: h.stock === undefined ? undefined : h.strike, says: "the card is out of her deck for good" });
    case "keep": { const f = h.finds![n]!; return { act, ...(f.hull === undefined ? { paid: true } : { hull: f.hull }), ...itIs(g, (f.part ?? f.card)!) }; }
    case "further": return s.want.further ? { act } : { act, look: { hull: r.further! } };
    case "look": return { act, look: { hull: r.further!, now: true } };
    case "buy": return s.want.buys?.includes(arg) ? { act } : { act, price: [...(h.stock ?? []), ...(h.goods ?? [])].find((x) => x.id === arg)!.price, ...itIs(g, arg) };
    // What is built again is given back by a line that says the same of it.
    case "build": return { act, price: h.rebuild!, makes: cardOf(g, s.wrecked[n]!) };
    case "plates": return n === 0 ? { act } : { act, each: h.plates! };
    case "place": { const was = s.sits[n]; return was == null ? { act, free: true } : { act, off: partName(g, was) }; }
    case "next": return r.course.nexts.includes(n) && s.ordered !== null && n !== s.ordered ? { act, turned: g.table.TURNED.hull } : { act };
    case "sail": return says(r.course.next === null ? `on to the end of the act: ${stopName(g, s, { kind: "end", id: s.chart.end })}` : `on to ${stopId(s.at + 1, r.course.next)}: ${stopName(g, s, s.chart.rows[s.at]![r.course.next]!)}. All that is chosen here is done, and can't be taken back`);
    default: return { act };
  }
}
const ASKS: Readonly<Record<string, string>> = { card: "Take a card, or none", pick: "Choose one", refit: "Which card is made better?", strike: "Which card goes out of her deck?", place: "the bay of the new part" };
/** All that is asked as things stand. The game names the first of it (`see().asks`, play/run/road.mjs), and the order here is its own. */
function asked(g: Ship, s: Run, r: RunSeen): readonly Ask[] {
  const h = s.here!, w = s.want, gives = w.pick === undefined ? {} : (g.table.SIGNALS[h.signal!]!.choices[w.pick]![2] as { readonly refit?: unknown; readonly strike?: unknown });
  const open: readonly (Ask | false)[] = [
    (h.offer?.length ?? 0) > 0 && w.card === undefined && "card", h.one != null && w.one === undefined && "one", r.stop.kind === "signal" && w.pick === undefined && "pick",
    Boolean(gives.refit) && w.refit === undefined && "refit", Boolean(gives.strike) && w.strike === undefined && "strike", r.seats?.open != null && "place", !r.course.set && "course",
  ];
  return [...new Set([...(r.asks === null ? [] : [r.asks]), ...open.filter((x): x is Ask => x !== false)])];
}

export function atStop(g: Ship, s: Run, r: RunSeen, offers: readonly Choice[]): AtStop {
  const h = s.here!, w = s.want, name = (id: string): string => nameOf(g, id), there = s.at >= 1, { then } = r;
  const prev = s.log.at(-1), whose = prev?.id === undefined ? undefined : g.run.lineup(prev.id)?.name, { won } = h, more = (n: number | undefined): number | undefined => ((n ?? 0) > 0 ? n : undefined);
  // What she has not the steel for stands in no line of the list, and the page shows it with its price all the same.
  const dear = [...(h.stock ?? []), ...(h.goods ?? [])].filter((x) => !offers.some((o) => o.key === `buy:${x.id}`)).map((x): Offer => ({ cannot: "she has not the steel for it", name: name(x.id), price: x.price, ...itIs(g, x.id) }));
  const does = (w.does ?? []).map((d) => { const [what = "", id = ""] = d.split(":"); return what === "refit" ? `refit ${name(id)}` : what === "strip" ? `break up ${name(id)}` : what; });
  const chosen = [
    ...(w.card === undefined ? [] : [w.card === null ? "no card" : name(h.offer![w.card]!)]), ...(w.one === undefined || w.one === null ? [] : [w.one === "crew" ? "his crew" : w.one === "none" ? "no part" : name(h.one!.parts[Number(w.one.slice(5))]!)]),
    ...(w.pick === undefined ? [] : [`"${g.table.SIGNALS[h.signal!]!.choices[w.pick]![0]}"`]), ...(w.refit === undefined ? [] : [`refit ${name(w.refit)}`]), ...(w.strike === undefined ? [] : [`strike off ${name(w.strike)}`]),
    ...(w.buys ?? []).map((id) => `buy ${name(id)}`), ...(w.builds ?? []).map((i) => `build ${name(s.wrecked[i]!)}`), ...(w.plates ? [`mend ${w.plates} hull`] : []),
  ];
  const one = h.one, saysOf = (ask: Ask): string => (ask === "one" ? (one!.parts.length > 1 ? "one part, or none" : one!.parts.length === 1 && one!.crew > 0 ? "his part, or his crew, or neither" : one!.parts.length === 1 ? "his part, or none" : "his crew, or none")
    : ask === "course" ? (r.course.next === null ? "the next stop" : `the stop after ${stopId(s.at + 1, r.course.next)}`) : ASKS[ask]!);
  const asks = some(asked(g, s, r).map(saysOf)), stays = offers.some((o) => o.key === "sail") ? undefined : w.further === true ? "she looks further into the wreck first" : asks !== undefined ? "something is still to be chosen" : "she can't pay for that";
  return only<AtStop>({
    place: h.stock !== undefined ? "shop" : h.offer !== undefined || one !== undefined || won !== undefined ? "reward" : "stop",
    id: there ? stopId(s.at, s.way.at(-1) ?? 0) : undefined, name: there ? stopName(g, s, r.stop) : undefined,
    then: then.hull !== s.hull || then.steel !== s.steel ? { health: then.hull, money: then.steel } : undefined,
    won: won === undefined ? undefined : only<NonNullable<AtStop["won"]>>({
      over: won.away ? "away" : prev?.kind === "fight" ? "all" : "captain", who: won.away || prev?.kind !== "fight" ? whose : undefined, money: more(won.steel), mended: more(won.mended), taken: some((won.prizes ?? []).map((id) => g.called(id, g.words))), jammed: more(won.jammed),
    }),
    behind: r.stop.kind === "gap" ? (g.table.ACTS[s.act - 1]?.name ?? "The act") : undefined, signal: h.signal === undefined ? undefined : g.table.SIGNALS[h.signal]!.name,
    finds: h.finds?.slice(0, h.shown).map((f, i) => only<NonNullable<AtStop["finds"]>[number]>({ name: f.steel !== undefined ? undefined : name((f.part ?? f.card)!), money: f.steel, hull: f.hull, taken: (w.keep as unknown as Readonly<Record<number, boolean>> | undefined)?.[i] === true ? true : undefined })),
    hours: r.watches === undefined ? undefined : { now: r.watches.left, most: r.watches.of, ...(does.length === 0 ? {} : { done: does }) },
    roof: (r.watches !== undefined || h.stock !== undefined) && r.roof !== undefined && r.roof < s.of ? r.roof : undefined, strike: h.stock === undefined ? undefined : h.strike, chosen: some(chosen),
    hangs: some((r.seats?.come ?? []).map((id, i) => { const b = r.seats!.places[i]; return b == null ? { name: partName(g, id) } : { name: partName(g, id), bay: bayName(g, b), says: g.words.hung(id, b).text }; })),
    asks, stays, offers: [...offers.filter((o) => o.listed && o.key !== "undo").map((o) => offerOf(g, s, r, o)).filter((o) => Object.keys(o).length > 1), ...dear],
  });
}
