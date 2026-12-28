// What a run is planned from (packages/wiki/src/plan/plan.ts `RunPlan`): every card and part, what each stop gives, and the
// chance of having met a thing by any point of a way. Read from the run's one table (play/run/table.mjs), from what the
// fights bring to a run (play/grid/shadow/rules.mjs `ROAD`) and from the maps the run really deals; no number is typed here.
// `deal` deals a run along a way by the run's own rules (play/run/road.mjs), with fights that are won as they begin.
// Every number is Regular's, as the page wants it, and `hard` says what is other.

import type { Deal, Dealt } from "../../../packages/wiki/src/plan/held.ts";
import type { Act, Count, Draw, Foes, Offer, Pool, RunPlan, Stop, StopId, Thing, Who } from "../../../packages/wiki/src/plan/plan.ts";
import { fight, run } from "../content/run.ts";
import manifest from "../game.json" with { type: "json" };
import { FOES } from "../play/grid/shadow/core.mjs";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { chart, passes, ways } from "../play/run/chart.mjs";
import type { Rarity, Run, Stop as Place } from "../play/run/road.mjs";
import { NEAREST, road } from "../play/run/road.mjs";
import { ACTS, CAPTAIN, END, FIGHT, HULL, JAM as HOLD, KINDS, LEANS, LUCK, QUIET, RARE, REFUSED, REGULAR, SIGNALS, START, WRECK, YARD, told, type CardGift } from "../play/run/table.mjs";

const { ROAD } = fight;
/** Every card she can come by: those that are offered, and those that only a captain who has one leaves. */
export const MET: typeof ROAD.cards = { ...ROAD.cards, ...ROAD.theirs };
/** Who can hold the end of an act. The last act has one villain, who comes in several ways and has one name. (A player by hand, 2026-12-27: "The Other One, The Other One and The Other One, one of them".) */
const holdsAct = (act: number): string => ((ids, names) => `${listed(names)}${names.length > 1 ? ", one of them," : ids.length > 1 ? `, in one of ${ids.length} ways,` : ""}`)(holders(act), [...new Set(holders(act).map((id) => run.captain(id).name))]);
const many = (n: number, one: string, more = `${one}s`): string => `${n} ${n === 1 ? one : more}`;
const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const tally = (xs: readonly string[]): Map<string, number> => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());

export const cardId = (id: string): string => `c:${run.plain(id)}`;
export const partId = (id: string): string => `r:${id}`;
/** What a stop is called where he reads it. */
export const STOP_NAMES: Readonly<Record<StopId, string>> = { fight: "Short fight", captain: "Captain", signal: "Signal", wreck: "Wreck", quiet: "Cover", yard: "Foundry", end: "The end of the act" };

// ---- cards and parts ----------------------------------------------------------------------------------------------------

const JAMMED = "jammed";
const face = (id: string) => ({ text: WORDS.cards[id]!.text, figures: { Orders: String(WORDS.cards[id]!.cost), Kind: ROAD.trades[MET[run.plain(id)]?.[0] ?? -1] ?? "None" } });
/** The page opens on the first rare card: a ship that goes out of her and sends torpedoes of its own, and not "Again", which reads like a button. (The lead, 2026-12-23.) */
const OPENS = "destroyer";
const CARDS: readonly Thing[] = Object.entries(MET).sort(([a], [b]) => Number(b === OPENS) - Number(a === OPENS)).map(([id, [, how]]) => ({ id: cardId(id), kind: "card", name: WORDS.cards[id]!.name, rarity: RARE[how], forms: [id, ...(run.REFITTED[id] === undefined ? [] : [run.REFITTED[id]!])].map(face) }));
const JAM: Thing = { id: cardId(JAMMED), kind: "card", name: WORDS.cards[JAMMED]!.name, forms: [face(JAMMED)], from: `The fight that brings you down to ${HULL.regular * HOLD.at} hull or less puts ${HOLD.brings === 1 ? "one" : `${HOLD.brings} of them`} in your deck. So do ${Object.values(SIGNALS).filter((s) => Object.values(s.choices).some(([, costs]) => costs.jammed !== undefined)).length} of the signals.` };
const PARTS: readonly Thing[] = Object.entries(run.COMMON).map(([id, size]) => ({ id: partId(id), kind: "part", name: WORDS.parts[id]!.name, rarity: size, forms: [{ text: WORDS.parts[id]!.text }] }));

const kindPool = (kind: number): string => `cards-${kind}`;
const ofKind = (kind: number): readonly string[] => Object.keys(ROAD.cards).filter((id) => ROAD.cards[id]![0] === kind);
const pool = (ids: readonly string[], more: Partial<Pool> = {}): Pool => ({ holds: ids.map((id) => ({ id })), ...more });
/** Whether it can come in this act: some things are held back for a later one. */
const comes = (id: string, act: number): boolean => (ROAD.from[id] ?? 1) <= act + 1;
const inTime = (ids: readonly string[], as: (id: string) => string, more: Partial<Pool> = {}): Pool => ({ holds: ids.map((id) => ({ id: as(id), ...(comes(id, 0) ? {} : { acts: ACTS.flatMap((_, a) => (comes(id, a) ? [a + 1] : [])) }) })), ...more });

/** The odds of a draw as the game rolls them: what a kind has none of in this act goes to the nearest rarity it has. */
function odds(kinds: readonly number[], given: Partial<Record<Rarity, number>>, act: number, of: readonly string[] = kinds.flatMap(ofKind)): Record<string, number> {
  const has = new Set(of.filter((id) => comes(id, act)).map((id) => ROAD.cards[id]![1]));
  const out: Record<string, number> = {};
  for (const [r, n] of Object.entries(given) as [Rarity, number][]) {
    const comes = RARE[NEAREST[r].find((q) => has.has(q))!];
    out[comes] = (out[comes] ?? 0) + n;
  }
  return out;
}
const every = Array.from({ length: KINDS }, (_, k) => k);
const oneOfEach = (given: Partial<Record<Rarity, number>>, act: number): readonly Draw[] => every.map((k) => ({ pool: kindPool(k), odds: odds([k], given, act) }));

// ---- the maps ------------------------------------------------------------------------------------------------------------

/** So many maps of each act, dealt as the run deals them: where a kind of stop stands and who is there is counted on them. */
const DEALT = 60;
const maps = ACTS.map((_, act) => Array.from({ length: DEALT }, (_, seed) => chart(seed + 1, act)));
const END_STOP = "end";
const counted = (all: readonly number[]): Count => ({ least: Math.min(...all), most: Math.max(...all), mean: all.reduce((a, b) => a + b, 0) / all.length });
const exactly = (n: number): Count => ({ least: n, most: n, mean: n });

/** Who stands in a fight: those it begins with, then who comes later, and after which turn. */
function foesOf(id: string): readonly Foes[] {
  const by = new Map<number, string[]>();
  for (const [turn, kind] of fight.FOES_OF[id] ?? []) by.set(turn, [...(by.get(turn) ?? []), kind]);
  return [...by].sort(([a], [b]) => a - b).map(([turn, kinds]) => ({ ...(turn === 0 ? {} : { when: `After turn ${turn}` }), foes: foesIn(kinds) }));
}
const foesIn = (kinds: readonly string[]): Foes["foes"] => [...tally(kinds)].map(([kind, n]) => ({ name: WORDS.kinds[kind]!.name, page: `e:${kind}`, ...(n === 1 ? {} : { n }), health: String(FOES[kind]!.size) }));
const share = (weighed: ReadonlyMap<string, number>): readonly (readonly [string, number])[] => {
  const all = [...weighed.values()].reduce((a, b) => a + b, 0);
  return [...weighed].map(([id, n]) => [id, n / all] as const);
};

/**
 * The parts a Foundry, a wreck or a signal lays out in an act: one that a captain ahead of her carries comes there only when nothing
 * else is left (road.mjs `parts`). So each weighs as much as it is likely, over the stops of the maps where parts lie, that no captain
 * ahead has it: her place on the map is not known here.
 */
const laid = (act: number): string => `parts-${act}`;
function laidPool(act: number): Pool {
  const captains = run.act(act).captains.map((id) => run.captain(id).parts);
  const ahead = maps[act]!.flatMap((m) => m.rows.flatMap((row, r) => row.filter((q) => q.kind === "yard" || q.kind === "wreck").map(() => m.rows.slice(r).flat().filter((q) => q.kind === "captain").length)));
  const free = (part: string): number => { const has = captains.filter((of) => of.includes(part)).length / captains.length; return ahead.reduce((sum, k) => sum + (1 - has) ** k, 0) / ahead.length; };
  return { holds: Object.keys(run.COMMON).filter((id) => comes(id, act)).map((id) => ({ id: partId(id), weight: Math.max(1e-6, free(id)) })), leaves: "owned" };
}
const cardOffer = (kind: number, act: number): Offer => ({ how: "choose", draws: [{ pool: kindPool(kind), odds: odds([kind], FIGHT.offer.first, act), luck: "rare" }, { pool: kindPool(kind), odds: odds([kind], FIGHT.offer.odds, act), luck: "rare", times: FIGHT.offer.cards - 1 }], improved: FIGHT.offer.refitted, acts: [act + 1] });

/**
 * The short fights of an act by what they carry, which is all the map calls them: how often each kind stands there, its cards
 * once, and every fight it may be, who begins it and who comes after them.
 */
function fightsOf(act: number): readonly Who[] {
  const F = run.act(act);
  const stand = maps[act]!.flatMap((m) => m.rows.flatMap((row) => row.flatMap((q) => (q.kind === "fight" ? [String(q.trade)] : []))));
  return share(tally(stand)).map(([kind, chance]) => {
    const trade = Number(kind);
    const opens = act === 0 ? F.first?.[trade] : undefined;
    const said = (id: string, when?: string): readonly Foes[] => {
      const all = fight.FOES_OF[id] ?? [];
      const [now, then] = [all.filter(([turn]) => turn === 0), all.filter(([turn]) => turn > 0)].map((l) => foesIn(l.map(([, k]) => k))) as [Foes["foes"], Foes["foes"]];
      return [{ ...(when === undefined ? {} : { when }), foes: now }, ...(then.length === 0 ? [] : [{ when: "Then", foes: then }])];
    };
    const rest = F.kinds[trade]!.flatMap((id, i) => [...said(id, i > 0 ? "Or" : opens === undefined ? undefined : "Further on"), ...(ROAD.harder[id] === undefined ? [] : said(ROAD.harder[id], "On Hard"))]);
    return { name: ROAD.trades[trade]!, chance, foes: [...(opens === undefined ? [] : said(opens, "At the first stop")), ...rest], offers: [cardOffer(trade, act)] };
  });
}
/** The cards of a captain's deck, each once and as it is unrefitted, by how rare they are: the rarest first. */
function ranks(id: string): readonly (readonly string[])[] {
  const own = [...new Set(run.captain(id).deck.map((c) => run.plain(c)))];
  return Object.keys(NEAREST).reverse().map((r) => own.filter((c) => MET[c]?.[1] === r)).filter((of) => of.length > 0);
}
const kindsOf = (id: string): readonly number[] => [...new Set(run.captain(id).deck.flatMap((c) => MET[run.plain(c)]?.[0] ?? []))];
const deckPools = (id: string): readonly (readonly [string, Pool])[] => [
  [`deck-${id}`, { holds: ranks(id).flat().map((c) => ({ id: cardId(c), weight: CAPTAIN.odds[MET[c]![1]] })) }],
  ...ranks(id).map((of, i) => [`deck-${id}-${i}`, pool(of.map(cardId))] as const),
  [`kinds-${id}`, inTime(kindsOf(id).flatMap(ofKind), cardId)],
];
/** What his yard crew mends, in words: a share of what the match took. */
const ofIt = (share: number): string => (share < 1 ? "half of what" : "all that");
type Lies = typeof CAPTAIN | typeof END;
/** What he leaves: a card, those of his own deck first, then others of its kinds; and besides that his part. At an end the rarest of his deck come first, and beside his part lie others she has not. His yard crew is no thing one keeps. */
function leaves(id: string, act: number, { cards, odds: by, parts }: Lies, end: boolean): readonly Offer[] {
  const draws: Draw[] = [];
  let left = cards;
  (end ? ranks(id).map((of, i) => [`deck-${id}-${i}`, of.length] as const) : [[`deck-${id}`, ranks(id).flat().length] as const]).forEach(([from, n]) => { const times = Math.min(left, n); if (times > 0) draws.push({ pool: from, times }); left -= times; });
  if (left > 0) draws.push({ pool: `kinds-${id}`, odds: odds(kindsOf(id), by, act), times: left });
  return [{ how: "choose", draws, acts: [act + 1], note: `A ${RARE.plain} one is refitted.` }, ...(run.captain(id).parts.length > 0 ? [{ how: "choose" as const, draws: [{ pool: `ship-${id}` }, ...(parts > 1 ? [{ pool: `ends-${act}`, times: parts - 1 }] : [])], acts: [act + 1] }] : [])];
}
/** His ship and his deck, a line each. */
export const shipOf = (id: string): readonly [string, string] => {
  const c = run.captain(id);
  return [`${c.hull} hull. ${c.parts.length === 0 ? "No parts" : listed(c.parts.map((p) => WORDS.parts[p]!.name))}.${c.later === undefined ? "" : ` From turn ${c.later.from} on ${listed(c.later.parts.map((p) => WORDS.parts[p]!.name))} as well.`}`, `His deck: ${listed([...tally(c.deck.map((k) => WORDS.cards[k]!.name /* a refitted one has its + there: the owner, 2026-12-24 */))].map(([name, n]) => `${n} ${name}`))}.`];
};
export const captainId = (id: string): string => `w:${id}`;
/** What his page is called: one villain ends the last act in several ways, and each way is a page. */
export const calledOf = (id: string): string => { const c = run.captain(id); return c.way === undefined ? c.name : `${c.name}: ${c.way}`; };
const matches = (ids: readonly string[], act: number, offer: Lies | null, end = false): readonly Who[] => ids.map((id) => ({ name: calledOf(id), page: captainId(id), chance: 1 / ids.length, foes: foesOf(id), says: shipOf(id), ...(offer === null ? {} : { offers: leaves(id, act, offer, end) }) }));
const captainsOf = (act: number): readonly Who[] => matches(run.act(act).captains, act, CAPTAIN);
/** Who can hold the end of an act in a run that no lost ship came before. */
const holders = (act: number): readonly string[] => run.act(act).end.filter((id) => !ROAD.heirs.includes(id));
const endsOf = (act: number): readonly Who[] => matches(holders(act), act, act === ACTS.length - 1 ? null : END, true);

type Signal = (typeof SIGNALS)[string];
/** What a signal says, a line for each thing one can do there, and what it lays there for a price. */
const nameOf = (id: string): string => WORDS.cards[id]!.name;
export const signalLines = (s: Signal): readonly string[] => Object.values(s.choices).map((c) => { const t = told(c, ROAD.trades, nameOf); return `${c[0]}. ${Object.keys(c[1]).length === 0 ? "" : `${t.costs}. `}${t.gives}.`; });
/** Which cards it can be that a signal gives. */
const gifts = ([kind, , { is, ship } = {}]: CardGift): readonly string[] => ofKind(kind).filter((id) => (is === undefined || id === is) && (ship === undefined || run.isShip(id)));
const giftOf = (s: Signal): CardGift | undefined => Object.values(s.choices).map(([, , gives]) => gives.card).find((c) => c !== undefined);
function signalOffers(s: Signal, act: number): readonly Offer[] {
  return Object.values(s.choices).flatMap((c): Offer[] => {
    const [, , { card, part }] = c;
    const costs = told(c, ROAD.trades).costs.replace(/^Costs /, ""); // a price stands alone there
    if (card !== undefined) { const o = odds([card[0]], { [card[1]]: 1 }, act, gifts(card)); return [{ how: "buy", draws: [{ pool: `gift-${s.name}`, odds: o }], ...(card[2]?.refitted === undefined ? {} : { improved: ACTS.map(() => 1) }), price: Object.fromEntries(Object.keys(o).map((r) => [r, costs])) }]; }
    return part === undefined ? [] : [{ how: "buy", draws: [{ pool: laid(act) }], price: Object.fromEntries(Object.keys(YARD.price).map((r) => [r, costs])) }];
  });
}
const signalsOf = (act: number): readonly Who[] => {
  const here = Object.values(SIGNALS).filter((s) => s.acts.includes(act));
  return here.map((s) => ({ name: s.name, chance: 1 / here.length, says: signalLines(s), offers: signalOffers(s, act).map((o) => ({ ...o, acts: [act + 1] })) }));
};

// ---- the acts --------------------------------------------------------------------------------------------------------------

function actOf(act: number): Act {
  const A = ACTS[act]!;
  const all = maps[act]!;
  const rows = Array.from({ length: A.rows }, (_, r) => Object.fromEntries(share(tally(all.flatMap((m) => m.rows[r]!.map((q) => q.kind))))));
  const kinds = [...new Set(all[0]!.rows.flat().map((q) => q.kind))];
  const held = tally([...(A.first === null ? [] : Array<string>(A.abreast).fill(A.first)), ...A.last, ...Object.entries(A.holds).flatMap(([k, n]) => Array<string>(n).fill(k))]);
  const met = all.map((m) => passes(m));
  const pass = (k: string): Count => counted(met.flatMap((m) => [m[k]?.least ?? 0, m[k]?.most ?? 0]));
  const wayOf = (map: (typeof all)[number], lanes: readonly number[]): readonly StopId[] => [...lanes.map((l, r) => map.rows[r]![l]!.kind), END_STOP];
  // Ways that are really there, on the first map: the one nearest to what a way passes in the middle, and the one with the most captains.
  const middle = Object.fromEntries(kinds.map((k) => [k, met.reduce((n, m) => n + (m[k]?.mean ?? 0), 0) / met.length]));
  const found = [...ways(all[0]!)].map((w) => wayOf(all[0]!, w));
  const count = (w: readonly StopId[], k: string): number => w.filter((q) => q === k).length;
  const off = (w: readonly StopId[]): number => kinds.reduce((n, k) => n + Math.abs(count(w, k) - middle[k]!), 0);
  const usual = [...found].sort((a, b) => off(a) - off(b))[0]!;
  const hardest = [...found].sort((a, b) => count(b, "captain") - count(a, "captain"))[0]!;
  const last = act === ACTS.length - 1;
  const steel = (n: number) => [{ what: "steel", least: n, most: n }];
  return {
    name: A.name,
    rows: [...rows, { [END_STOP]: 1 }],
    holds: { ...Object.fromEntries([...held].map(([k, n]) => [k, exactly(n)])), [END_STOP]: exactly(1) },
    passes: { ...Object.fromEntries(kinds.map((k) => [k, pass(k)])), [END_STOP]: exactly(1) },
    length: exactly(A.rows + 1),
    where: [
      ...(A.first === "fight" ? ["Every first stop is a fight."] : []),
      ...(A.captains.from > 1 ? [`No captain before stop ${A.captains.from}.`] : []),
      `Every way meets ${A.captains.least} or ${A.captains.most} captains, and at most ${many(A.fights, "short fight")}.`,
      `Then ${holdsAct(act)} at the end.`,
    ],
    ways: [{ name: "The usual way", stops: usual }, ...(count(hardest, "captain") > count(usual, "captain") ? [{ name: "Most captains", stops: hardest }] : [])],
    pays: { fight: steel(FIGHT.steel), captain: steel(CAPTAIN.steel), ...(last ? {} : { [END_STOP]: steel(END.steel) }) },
    who: { fight: fightsOf(act), captain: captainsOf(act), signal: signalsOf(act), [END_STOP]: endsOf(act) },
  };
}

// ---- the stops ---------------------------------------------------------------------------------------------------------------

const cost = (n: number): string => `${n} steel`;
const jam = `If it brings you down to ${HULL.regular * HOLD.at} hull or less, it also puts ${many(HOLD.brings, "Jammed card")} in your deck.`;
const chance = (n: number): number => n / Object.values(WRECK.odds).reduce((a, b) => a + b, 0);
const [first, ...further] = WRECK.looks;

const STOPS: readonly Stop[] = [
  { id: "fight", name: STOP_NAMES["fight"]!, as: "fight", gives: [`Pays ${FIGHT.steel} steel, and mends ${REGULAR.mended} hull.`, `One of ${FIGHT.offer.cards} cards, all of the kind the map shows and one of them ${RARE.seldom} or ${RARE.old}, or none.`, jam] },
  { id: "captain", name: STOP_NAMES["captain"]!, as: "hard", once: true, gives: [`Pays ${CAPTAIN.steel} steel.`, `One of ${CAPTAIN.cards} cards of his deck, or none.`, `And a part off his ship, or his yard crew, which mends ${ofIt(REGULAR.crew)} the fight took, or neither.`, "If he gets away, it pays the steel and nothing else.", jam] },
  { id: "signal", name: STOP_NAMES["signal"]!, as: "event", gives: ["The map shows which one it is. One of the things you can do there costs nothing."], mayPay: true },
  {
    id: "wreck", name: STOP_NAMES["wreck"]!, as: "treasure", mayPay: true,
    gives: [`The map shows what lies in it: a card, uncommon or rare and refitted, or a part. It costs ${first} hull, or you leave it.`, `Look further in for another, unseen: ${listed(further.map((n) => `${n} hull`))}, one after the other.`],
    offers: [
      ...ACTS.map((_, act): Offer => ({ how: "choose", chance: chance(WRECK.odds.card), draws: [{ pool: "cards", odds: odds(every, WRECK.card, act) }], acts: [act + 1] })),
      ...ACTS.map((_, act): Offer => ({ how: "choose", chance: chance(WRECK.odds.part), draws: [{ pool: laid(act) }], acts: [act + 1] })),
    ],
  },
  { id: "quiet", name: STOP_NAMES["quiet"]!, as: "rest", gives: [`${many(QUIET.watches, "hour")}, one for each thing: mend ${QUIET.mend.hull} hull${QUIET.mend.times === 1 ? ", once in one Cover" : ""}, refit a card, clear a Jammed card, or break up a ship of yours, which mends ${QUIET.strip.hull} hull and takes the card out of the deck.`] },
  {
    id: "yard", name: STOP_NAMES["yard"]!, as: "shop",
    gives: [`${YARD.plates.hull} hull for ${cost(YARD.plates.price)}, as often as you like.`, `Strikes a card out of your deck for ${cost(YARD.strike)}, and ${YARD.more} more each time after.`, "No part that a captain still ahead of you on the map carries is sold there or lies in a wreck, as long as there is another."],
    offers: [
      ...ACTS.map((_, act): Offer => ({ how: "buy", take: YARD.parts, draws: [{ pool: laid(act), times: YARD.parts }], acts: [act + 1], price: Object.fromEntries(Object.entries(YARD.price).map(([size, n]) => [size, cost(n)])) })),
      ...ACTS.map((_, act): Offer => ({ how: "buy", take: KINDS, draws: oneOfEach(YARD.cards.odds, act), improved: ACTS.map(() => YARD.cards.refitted), acts: [act + 1], price: Object.fromEntries(Object.entries(YARD.cards.price).map(([r, n]) => [RARE[r as Rarity], cost(n)])), note: "One of each kind, all refitted." })),
    ],
  },
  {
    id: END_STOP, name: STOP_NAMES[END_STOP]!, as: "boss",
    gives: [`Won, it pays ${END.steel} steel, and you are whole again.`, `One of ${END.cards} cards, the rarest of his deck, or none. And one of ${END.parts} parts, or none: his own, and ${END.parts - 1} you do not have.`, `After the last one the run is won.`],
  },
];

const deck = [...tally(fight.VOYAGE?.deck ?? Object.values(fight.DECKS)[0]!)].map(([id, n]) => `${n} ${WORDS.cards[id]!.name}`);

export const plan: RunPlan = {
  game: "broadside",
  title: manifest.title,
  health: "size",
  kinds: [{ id: "card", one: "card", many: "cards", steps: ["As found", "Refitted"] }, { id: "part", one: "part", many: "parts" }],
  things: [...CARDS, JAM, ...PARTS],
  pools: {
    ...Object.fromEntries(every.map((k) => [kindPool(k), inTime(ofKind(k), cardId)])),
    ...Object.fromEntries(Object.values(SIGNALS).flatMap((s) => { const c = giftOf(s); return c === undefined ? [] : [[`gift-${s.name}`, inTime(gifts(c), cardId)]]; })),
    cards: inTime(Object.keys(ROAD.cards), cardId),
    parts: inTime(Object.keys(run.COMMON), partId, { leaves: "owned" }),
    ...Object.fromEntries(ACTS.map((_, act) => [laid(act), laidPool(act)])),
    ...Object.fromEntries(ACTS.map((_, act) => [`ends-${act}`, pool(Object.keys(run.COMMON).filter((id) => comes(id, Math.min(act + 1, ACTS.length - 1))).map(partId), { leaves: "owned" })])), // what an end holds out is drawn as the next act begins
    ...Object.fromEntries(ACTS.flatMap((_, a) => [...run.act(a).captains, ...run.act(a).end]).flatMap((id) => [...deckPools(id), [`ship-${id}`, { holds: run.captain(id).parts.map((p, i) => ({ id: partId(p), weight: 1000 ** -i })), leaves: "owned" as const }] /* always the first of his that she has not (road.mjs `partOf`): each weighs next to nothing beside the one before it */])),
  },
  luck: { rare: { raises: RARE.old, from: RARE.plain, start: LUCK.start, adds: { [RARE.plain]: LUCK.adds, [RARE.seldom]: LUCK.adds } } },
  stops: STOPS,
  acts: ACTS.map((_, i) => actOf(i)),
  starts: [`${HULL.regular} hull and ${START.steel} steel.`, `Your deck: ${listed(deck)}.`],
  opens: [{ how: "choose", draws: oneOfEach(START.offer.odds, 0), improved: ACTS.map(() => START.offer.refitted), note: "One of each kind, all refitted, or none." }],
  hard: [`You have ${HULL.hard} hull, not ${HULL.regular}, and it is ${HULL.hard * HOLD.at} hull or less, not ${HULL.regular * HOLD.at}, that puts a Jammed card in your deck.`, `A won fight mends ${FIGHT.mended === 0 ? "nothing" : `${FIGHT.mended} hull`}, not ${REGULAR.mended} hull, and a captain's yard crew ${ofIt(CAPTAIN.crew)} the fight took, not ${ofIt(REGULAR.crew)} it took.`, ...(END.mends < REGULAR.mends ? ["The end of an act mends half of the hull you lack, not all of it."] : []), ...ACTS.flatMap((a) => (a.mends === undefined ? [] : [`At the last stop of ${a.name}, a Foundry or Cover, no more than ${ofIt(a.mends)} you lack in hull can be mended.`]))],
  taken: `Nothing is paid for in hull either. A card you left lying stays away for the next ${REFUSED} offers; the chances do not know that, and are a few points low. Once you have taken ${LEANS.from} things that go together, every other that goes with them is ${LEANS.times} times as likely to come, and the chances do not count that.`,
};

// ---- a run dealt by the game -----------------------------------------------------------------------------------------------

/** The run's own rules, round fights that are won as they begin and cost nothing. */
type Won = { readonly hull: number };
const R = road({ ...fight, start: (_seed: number, _id: string, _hard: string, has: { readonly lights: number }): Won => ({ hull: has.lights }), over: () => "won", see: (s: Won) => ({ me: { hull: s.hull }, lost: [] }) });

/** The map of the act she is in with the way laid along its first lane: each stop of it taken from this very map, where it has one, and nothing standing twice. */
function along(s: Run, way: readonly StopId[], pick: (below: number) => number): Run {
  const rows = s.chart.rows.map((row) => [...row]);
  const met = new Set<string>();
  const lane = way.slice(0, -1).map((stop, at): Place => {
    const [kind, who] = stop.split("@");
    const is = (q: Place): boolean => q.kind === kind && (who === undefined || (q.id === undefined ? SIGNALS[q.signal ?? ""]?.name : q.kind === "captain" ? run.captain(q.id).name : ROAD.trades[q.trade!]) === who);
    const all = rows.flatMap((row, r) => row.flatMap((q, l) => (is(q) && (at === 0 || r > 0 || kind !== "fight") ? [{ r, l, q }] : [])));
    const near = all.filter((q) => q.r === at);
    // A real way meets a captain twice now and then, and one taken row by row by lot does so far more often: so one he has not met goes first in its row.
    const fresh = (of: typeof all): typeof all => of.filter(({ q }) => q.kind !== "captain" || !met.has(q.id!));
    const from = [fresh(near), near, all].find((of) => of.length > 0) ?? [];
    if (from.length === 0) return { kind: kind! };
    const { r, l, q } = from[pick(from.length)]!;
    rows[r]![l] = { kind: "quiet" };
    if (q.kind === "captain") met.add(q.id!);
    return q;
  });
  return { ...s, chart: { ...s.chart, rows: rows.map((row, r) => [lane[r]!, ...row]), cross: s.chart.cross.map((c) => [0, ...c.map(() => 0)]) } };
}

const deal: Deal = (n, route, pick) => {
  const out: Dealt[] = [];
  let s = R.start(n + 1, "regular");
  const cards = (ids: readonly (string | null | undefined)[]): string[] => ids.flatMap((id) => (id == null ? [] : [cardId(id)]));
  const parts = (ids: readonly (string | null | undefined)[]): string[] => ids.flatMap((id) => (id == null ? [] : [partId(id)]));
  /** What lies at the stop she is at. */
  const lies = (): Dealt => {
    const h = s.here!;
    if (h.signal !== undefined) return { free: [], sale: [...cards([h.card]), ...parts([h.part])] };
    if (h.stock !== undefined) return { free: [], sale: [...parts(h.stock.map((q) => q.id)), ...cards((h.goods ?? []).map((q) => q.id))] };
    const [found] = h.finds ?? [];
    return { free: [...cards([...(h.offer ?? []), found?.card]), ...parts([...(h.one?.parts ?? []), found?.part])], sale: [] };
  };
  /** Takes any of what is his to take, does what costs nothing, and goes on along the first lane. */
  const goes = (): void => {
    for (;;) {
      const asks = R.see(s).asks;
      if (asks === null) break;
      const keys = R.legal(s).map((k) => k.key);
      const of = (...starts: readonly string[]): readonly string[] => keys.filter((k) => starts.some((q) => k.startsWith(q)));
      const free = Object.entries(SIGNALS[s.here!.signal ?? ""]?.choices ?? {}).filter(([, c]) => Object.keys(c[1]).length === 0).map(([id]) => `pick:${id}`);
      const may = asks === "card" ? of("card:").filter((k) => k !== "card:none") : asks === "one" ? (of("part:").length > 0 ? of("part:") : of("none")) : asks === "pick" ? of(...free) : asks === "keep" ? of("keep:") : asks === "course" ? of(s.ordered === null && s.want.next === undefined ? "next:0" : "after:0") : of(`${asks}:`);
      s = R.step(s, may[pick(may.length)]!).state;
    }
    s = R.step(s, "sail").state;
  };
  route.forEach((way, act) => {
    s = along(s, way, pick);
    if (act === 0) out.push(lies());
    goes();
    way.forEach((stop, i) => {
      // The end of an act lies open as the next one begins; after the last there is nothing.
      out.push(s.end === null ? lies() : { free: [], sale: [] });
      if (i < way.length - 1) goes();
    });
  });
  return out;
};
