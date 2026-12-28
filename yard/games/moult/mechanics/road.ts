// The stops where nobody fights: which one stands where, what a choice takes and gives, and what it leaves waiting in
// the fights ahead. A choice is data (content/events.ts), and what the page says of it is read from the same data
// (`tell`), so what it says is what it does. In a fight, what was left waiting is laid on as the fight opens.
//
// The page finds the event it stands at with `eventAt`, and draws each thing of a choice by its `Told`.

import type { CardId, EncSim, Game, GameState, HubActs, HubOffer, Json, MapState, MapStop, Mechanic, MechFault, RelicId, RunState, Seed, Sim } from "../../../packages/core/src/index.ts";
import {
  addBlock, applyStatus, byItemRoll, cardId, createCard, deckCards, drawFrom, drawWeighted, favorId, favorsOf, gainFavor, gainGold, gainPlace, giveRelic, healRun, loseBlock, lowerMostHealth, mechLikelier, modulesOf, raiseMostHealth, raiseTier, relicId, relicPool, removableAt,
  rngKeys, seed, setFlag, stopAt, topTier,
} from "../../../packages/core/src/index.ts";
import type { PersonId } from "../content/people.ts";
import { brokeFlag } from "../content/story.ts";
import { MOULT, pearls } from "./kinds.ts";
import type { Kind } from "./shells.ts";
import { TUNING, kindOf, partOf } from "./shells.ts";

/** How long it lasts: so many fights, wherever they are, or for good. Never "until the act ends": before the boss that is next to nothing. */
export type Lasts = number | "run";

/** What a choice costs. */
export type Cost =
  | { readonly health: number } | { readonly gold: number }
  /** Health she will not have again. */
  | { readonly most: number }
  /** A card of her deck, by its id; a card nobody wants, which her deck then holds. */
  | { readonly card: string } | { readonly curse: string }
  /** She walks into a fight wearing so much less. */
  | { readonly wears: number; readonly lasts: Lasts }
  /** She walks in so many limbs short. A moult grows them back for that fight. */
  | { readonly limb: number; readonly lasts: Lasts }
  /** Her shell holds so much less. */
  | { readonly holds: number; readonly lasts: Lasts }
  /** Each foe starts with so much Shell, or Might. */
  | { readonly foesWear: number; readonly lasts: Lasts } | { readonly foesMight: number; readonly lasts: Lasts };

/** What a choice gives. */
export type Gain =
  | { readonly health: number } | { readonly gold: number } | { readonly most: number }
  /** A card by its id, or one of a rarity; a relic by its id, or one of those she lacks, an ordinary one or one that bosses leave; a jar by its id. */
  | { readonly card: string } | { readonly draft: "common" | "uncommon" | "rare" } | { readonly relic: string } | { readonly find: "relic" | "boss" } | { readonly jar: string }
  /** A card of her deck goes; so many are upgraded, named on the page. */
  | { readonly without: string } | { readonly better: number } | { readonly betterCard: string }
  | { readonly wears: number; readonly lasts: Lasts } | { readonly holds: number; readonly lasts: Lasts }
  | { readonly might: number; readonly lasts: Lasts }
  /** An empty shell with so much in it stands in front of her as the fight begins, and takes the blows. */
  | { readonly stands: number; readonly lasts: Lasts }
  | { readonly foesCracked: number; readonly lasts: Lasts } | { readonly foesLeaking: number; readonly lasts: Lasts };

export type Choice = {
  readonly label: string; readonly pays: readonly Cost[]; readonly gets: readonly Gain[];
  /** What happened that the page of what the choice did does not show; nearly always nothing. */
  readonly after?: string;
};
export type EventDef = {
  /** Small letters and dashes. */
  readonly id: string;
  readonly act: 1 | 2 | 3;
  readonly name: string;
  /** What is there, and what makes the choices make sense. */
  readonly says: string;
  /** Who is there (content/people.ts), and the picture of the place (art key `event/<id>`). */
  readonly who?: PersonId;
  readonly choices: readonly Choice[];
  /** The words on the way out, which costs nothing. */
  readonly leave: string;
};

/** What waits in the fights ahead. */
type Effect = "wears" | "limb" | "holds" | "might" | "stands" | "foesWear" | "foesMight" | "foesCracked" | "foesLeaking";
export type Owed = { readonly what: Effect; readonly n: number; readonly lasts: Lasts; readonly from: string };
type Met = { readonly act: number; readonly stop: string; readonly event: string; readonly choice: number | "leave" };
/** What the last choice did, thing by thing, as it was done. */
type Did = { readonly act: number; readonly stop: string; readonly event: string; readonly choice: number; readonly pays: readonly Told[]; readonly gets: readonly Told[] };
type Road = { readonly met: readonly Met[]; readonly owed?: readonly Owed[]; readonly did?: Did };
const roadOf = (r: Json | null | undefined): Road => ({ met: [], ...((r ?? {}) as Partial<Road>) });

// ---- which event ----------------------------------------------------------------------------------------------------

/** A hash of the act's map, so whoever weighs a choice against other seeds still weighs the one in front of them. */
function mapSeed(map: MapState): Seed {
  let h = 0x811c9dc5;
  for (const ch of map.stops.map((s) => `${s.id}:${s.kind}:${s.case ?? ""};`).join("")) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return seed(h);
}
type Here = { readonly def: EventDef; readonly stop: MapStop };
function standing(events: readonly EventDef[], game: Game, run: RunState, r: Json | null): Here | null {
  const stop = run.map === undefined ? null : stopAt(run.map);
  if (run.map === undefined || stop === null || game.content.map?.kinds[stop.kind]?.does.does !== "event") return null;
  const { met } = roadOf(r);
  if (met.some((m) => m.act === run.act && m.stop === stop.id)) return null;
  const mine = events.filter((e) => e.act === run.act);
  const fresh = mine.filter((e) => !met.some((m) => m.event === e.id));
  const def = drawFrom(mapSeed(run.map), rngKeys.event(run.act, stop.id, "pick"), 0, fresh.length > 0 ? fresh : mine, (e) => e.id);
  return def === undefined ? null : { def: partly(kindOf(game), def), stop };
}

/** An event as this shell has it: where she has a quarter of the health, what heals or hurts is a quarter too; one she walks out in full can be worn with more in it only if it holds more; and where she walks in with none on, a price of Shell is paid out of what it holds. */
function partly(kind: Kind, def: EventDef): EventDef {
  const full = kind.swells !== null, bare = kind.wears === 0;
  if (kind.part === 1 && !full && !bare) return def;
  const part = (pays: boolean) => <T extends Cost | Gain>(x: T): T => ("health" in x ? { ...x, health: partOf(kind, x.health) } : "most" in x ? { ...x, most: partOf(kind, x.most) } : "wears" in x && (full || (bare && pays)) ? ({ holds: x.wears, lasts: x.lasts } as T) : x);
  return { ...def, choices: def.choices.map((c) => ({ ...c, pays: c.pays.map(part(true)), gets: c.gets.map(part(false)) })) };
}

// ---- what a thing names ---------------------------------------------------------------------------------------------

const keyAt = (run: RunState, stop: MapStop, what: string) => rngKeys.event(run.act, stop.id, what);
const isJunk = (game: Game, card: CardId): boolean => game.content.cards[card]?.type === "junk";
/** The run's copy of a card that may go: the least upgraded, the oldest first. */
const copyOf = (run: RunState, card: string) => deckCards(run).filter((c) => c.card === cardId(card) && c.lifetime === "run").sort((a, b) => a.tier - b.tier || a.uid - b.uid)[0];
function mayGo(game: Game, run: RunState, card: string): boolean {
  const deck = deckCards(run);
  const may = removableAt(game, deck);
  const copy = copyOf(run, card);
  return copy !== undefined && may[deck.indexOf(copy)] === true;
}
/** The cards a choice upgrades: each a different one while the deck has them. */
function bettered(game: Game, run: RunState, stop: MapStop, n: number) {
  const able = deckCards(run).filter((c) => c.lifetime === "run" && c.tier < topTier(game) && !isJunk(game, c.card)).sort(byItemRoll(mapSeed(run.map!), keyAt(run, stop, "better"), 0, (c) => String(c.uid)));
  const first = able.filter((c, i) => able.findIndex((o) => o.card === c.card) === i);
  return [...first, ...able.filter((c) => !first.includes(c))].slice(0, n);
}
function drafted(game: Game, run: RunState, stop: MapStop, rarity: "common" | "uncommon" | "rare"): CardId | null {
  const pool = Object.values(game.content.cards).filter((c) => c.rarity === rarity);
  return drawFrom(mapSeed(run.map!), keyAt(run, stop, "card"), 0, pool, (c) => c.id)?.id ?? null;
}
const found = (game: Game, run: RunState, stop: MapStop, kind: "relic" | "boss"): RelicId | null =>
  drawWeighted(mapSeed(run.map!), keyAt(run, stop, "relic"), 0, relicPool(game, run, kind === "boss" ? ["boss"] : ["common", "uncommon", "rare"]), (id) => id, (id) => mechLikelier(game, run, id)) ?? null;

// ---- saying it ------------------------------------------------------------------------------------------------------

/**
 * One thing of a choice as the page draws it: a glyph and a number, and what it means in a few words; or the card, relic
 * or jar it names, to be drawn as itself. `text` is the whole of it in words.
 */
export type Told = {
  readonly glyph: "health" | "most" | "gold" | "shell" | "limb" | "holds" | "might" | "cast" | "cracked" | "leaking" | "upgrade" | "remove" | "card" | "relic" | "jar";
  readonly n: number | null;
  /** What her health, her most or her purse changes by, or what then waits in the fights ahead: the page draws these as a sign and a number (the owner, 2026-12-23). None in a run saved before that. */
  readonly by?: number;
  readonly waits?: Pick<Owed, "what" | "n" | "lasts">;
  readonly text: string;
  /** The same once it is done. */
  readonly done: string;
  /** Each card it upgrades, as it is and as it will be. */
  readonly cards?: readonly { readonly id: CardId; readonly from: number; readonly to: number }[];
  readonly card?: { readonly id: CardId; readonly tier: number };
  readonly relic?: RelicId;
  readonly jar?: string;
};

const list = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const inFights = (lasts: Lasts): string => (lasts === "run" ? "in every fight from now on" : lasts === 1 ? "in your next fight" : `in your next ${lasts} fights`);
const starts = (lasts: Lasts): string => (lasts === "run" ? "every fight from now on" : lasts === 1 ? "your next fight" : `your next ${lasts} fights`);
const nameOf = (game: Game, id: string): string => game.content.cards[cardId(id)]?.name ?? id;
/** A card of her deck by its name: "a Plate" where she has more than one, so that nobody reads it as all of them. */
function oneOf(game: Game, run: RunState, id: string): string {
  const name = nameOf(game, id);
  if (deckCards(run).filter((c) => c.card === cardId(id) && c.lifetime === "run").length < 2) return name;
  return /^(An?|The|One|Two|All) /.test(name) ? `one ${name}` : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
}
const Upper = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** What a thing of a choice leaves waiting in the fights ahead, as the run keeps it; null for what is settled at once. */
function owedOf(x: Cost | Gain, cost: boolean): Pick<Owed, "what" | "n" | "lasts"> | null {
  if (!("lasts" in x)) return null;
  const sign = cost ? -1 : 1, owes = (what: Effect, n: number): Pick<Owed, "what" | "n" | "lasts"> => ({ what, n, lasts: x.lasts });
  if ("wears" in x) return owes("wears", sign * x.wears);
  if ("limb" in x) return owes("limb", x.limb);
  if ("holds" in x) return owes("holds", sign * x.holds);
  if ("might" in x) return owes("might", x.might);
  if ("stands" in x) return owes("stands", x.stands);
  if ("foesWear" in x) return owes("foesWear", x.foesWear);
  if ("foesMight" in x) return owes("foesMight", x.foesMight);
  if ("foesCracked" in x) return owes("foesCracked", x.foesCracked);
  return owes("foesLeaking", x.foesLeaking);
}

export function tell(game: Game, run: RunState, stop: MapStop, x: Cost | Gain, cost: boolean): Told {
  if ("health" in x) {
    const n = cost ? x.health : Math.min(x.health, Math.max(0, run.maxHp - run.hp));
    return { glyph: "health", n: x.health, by: cost ? -n : n, text: `${cost ? "Lose" : "Heal"} ${n}${cost ? " health" : ""}`, done: cost ? `${n} health lost` : `${n} health back` };
  }
  if ("gold" in x) return { glyph: "gold", n: x.gold, by: cost ? -x.gold : x.gold, text: cost ? `Pay ${pearls(x.gold)}` : `Get ${pearls(x.gold)}`, done: cost ? `${pearls(x.gold)} paid` : pearls(x.gold) };
  if ("most" in x) return { glyph: "most", n: x.most, by: cost ? -x.most : x.most, text: `${cost ? "Lose" : "Gain"} ${x.most} max health`, done: `${x.most} ${cost ? "less" : "more"} max health` };
  const joins = (id: CardId, tier: number, text: string): Told => ({ glyph: "card", n: null, text, done: `${nameOf(game, id)} is in your deck`, card: { id, tier } });
  const goes = (glyph: "card" | "remove", id: string, text: string): Told => ({ glyph, n: null, text, done: `${Upper(oneOf(game, run, id))} is gone from your deck`, card: { id: cardId(id), tier: copyOf(run, id)?.tier ?? 0 } });
  if ("curse" in x) return joins(cardId(x.curse), 0, `${nameOf(game, x.curse)} joins your deck`);
  if ("card" in x) return cost ? goes("card", x.card, `Give up ${oneOf(game, run, x.card)}`) : joins(cardId(x.card), 0, `Get ${nameOf(game, x.card)}`);
  if ("without" in x) return goes("remove", x.without, `${Upper(oneOf(game, run, x.without))} leaves your deck`);
  const nothing = (glyph: Told["glyph"], text = "Nothing"): Told => ({ glyph, n: null, text, done: text });
  if ("draft" in x) {
    const id = drafted(game, run, stop, x.draft);
    return id === null ? nothing("card") : joins(id, 0, `Get ${nameOf(game, id)}`);
  }
  if ("better" in x || "betterCard" in x) {
    const one = "better" in x ? undefined : copyOf(run, x.betterCard);
    const cards = "better" in x ? bettered(game, run, stop, x.better) : one === undefined ? [] : [one];
    if (cards.length === 0) return nothing("upgrade", "Nothing left to upgrade");
    // Two of one card are said as two.
    const names = [...new Set(cards.map((c) => c.card))].map((id) => { const n = cards.filter((c) => c.card === id).length; return n === 1 ? oneOf(game, run, id) : `${n} of your ${nameOf(game, id)} cards`; });
    const [c] = cards as [(typeof cards)[number]];
    return { glyph: "upgrade", n: cards.length, text: `Upgrade ${list(names)}`, done: `${Upper(list(names))} ${cards.length === 1 ? "is" : "are"} upgraded`, cards: cards.map((k) => ({ id: k.card, from: k.tier, to: k.tier + 1 })), ...(cards.length === 1 ? { card: { id: c.card, tier: c.tier + 1 } } : {}) };
  }
  if ("relic" in x || "find" in x) {
    const id = "relic" in x ? relicId(x.relic) : found(game, run, stop, x.find);
    if (id === null) return nothing("relic");
    const name = game.content.relics[id]?.name ?? id;
    return { glyph: "relic", n: null, text: `Get ${name}`, done: `You have ${name}`, relic: id };
  }
  if ("jar" in x) { const name = game.content.favors?.[favorId(x.jar)]?.name ?? x.jar; return { glyph: "jar", n: null, text: `Get ${name}`, done: `You have ${name}`, jar: x.jar }; }
  // What waits in the fights ahead is said the same way after as before.
  const owes = owedOf(x, cost), waits = (glyph: Told["glyph"], n: number, text: string): Told => ({ glyph, n, ...(owes === null ? {} : { waits: owes }), text, done: text.replace(/^Walk into/, "You walk into") });
  const begins = typeof x.lasts === "number" && x.lasts > 1 ? "begin" : "begins";
  if ("wears" in x) return waits("shell", x.wears, `Walk into ${starts(x.lasts)} wearing ${x.wears} ${cost ? "less" : "more"} Shell`);
  if ("limb" in x) return waits("limb", x.limb, `Walk into ${starts(x.lasts)} ${x.limb === 1 ? "a limb" : `${x.limb} limbs`} short`);
  if ("holds" in x) return waits("holds", x.holds, `Your shell holds ${x.holds} ${cost ? "less" : "more"} ${inFights(x.lasts)}`);
  if ("might" in x) return waits("might", x.might, `Walk into ${starts(x.lasts)} with ${x.might} Might`);
  if ("stands" in x) return waits("cast", x.stands, `An old shell in front of you takes the first ${x.stands} damage ${typeof x.lasts === "number" && x.lasts > 1 ? `in each of your next ${x.lasts} fights` : inFights(x.lasts)}`);
  if ("foesWear" in x) return waits("shell", x.foesWear, `Every foe wears ${x.foesWear} Shell as ${starts(x.lasts)} ${begins}`);
  if ("foesMight" in x) return waits("might", x.foesMight, `Every foe has ${x.foesMight} Might ${inFights(x.lasts)}`);
  if ("foesCracked" in x) return waits("cracked", x.foesCracked, `Every foe starts ${starts(x.lasts)} Cracked ${x.foesCracked}`);
  return waits("leaking", x.foesLeaking, `Every foe starts ${starts(x.lasts)} Leaking ${x.foesLeaking}`);
}

/** Why the run cannot pay this, or cannot have it; null when it can. */
function barred(game: Game, run: RunState, stop: MapStop, x: Cost | Gain, cost: boolean): string | null {
  if (cost) {
    if ("health" in x) return run.hp <= x.health ? "You would not live through it." : null;
    if ("gold" in x) return run.gold < x.gold ? `You have ${pearls(run.gold)}.` : null;
    if ("most" in x) return run.maxHp - x.most < kindOf(game).leastMost ? `You have only ${run.maxHp} max health.` : null;
    if ("card" in x) return mayGo(game, run, x.card) ? null : `You have no ${nameOf(game, x.card)}.`;
    return null;
  }
  if ("health" in x) return run.hp >= run.maxHp ? "You are not hurt." : null;
  if ("without" in x) return mayGo(game, run, x.without) ? null : `You have no ${nameOf(game, x.without)}.`;
  if ("better" in x) return bettered(game, run, stop, x.better).length === 0 ? "Those are all upgraded." : null;
  if ("betterCard" in x) { const c = copyOf(run, x.betterCard); return c === undefined ? `You have no ${nameOf(game, x.betterCard)}.` : c.tier >= topTier(game) ? "It is upgraded." : null; }
  if ("relic" in x) return run.relics.includes(relicId(x.relic)) ? "You have one." : null;
  if ("find" in x) return found(game, run, stop, x.find) === null ? "There is nothing you lack." : null;
  if ("jar" in x) return favorsOf(run).length >= 3 ? "You have no room for a jar." : null;
  return null;
}
/** Her health once a choice is paid for: what it then gives is said, and weighed, from there. */
const paid = (run: RunState, c: Choice): RunState => c.pays.reduce<RunState>((r, x) => ("health" in x ? { ...r, hp: r.hp - x.health } : "most" in x ? { ...r, maxHp: r.maxHp - x.most, hp: Math.min(r.hp, r.maxHp - x.most) } : r), run);
const whyNot = (game: Game, run: RunState, stop: MapStop, c: Choice): string | null => c.pays.map((p) => barred(game, run, stop, p, true)).find((w) => w !== null) ?? c.gets.map((g) => barred(game, paid(run, c), stop, g, false)).find((w) => w !== null) ?? null;

// ---- the trade ------------------------------------------------------------------------------------------------------

function addCard(sim: Sim, id: CardId): void {
  const tier = sim.game.content.tuning.starterTier ?? 0;
  const uid = createCard(sim.state.run, id, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: uid, def: id, tier, lifetime: "run" });
}
function dropCard(sim: Sim, id: string): void {
  const { uid } = copyOf(sim.state.run, id)!;
  delete sim.state.run.deck[uid];
  sim.log.emit({ e: "cardRemoved", card: uid });
}

/** Pays or gives one thing now, or says what is to wait for the fights ahead. */
function settle(sim: Sim, stop: MapStop, x: Cost | Gain, cost: boolean, from: string): Owed | null {
  const { game } = sim;
  const run = sim.state.run;
  const sign = cost ? -1 : 1;
  if ("health" in x) {
    if (!cost) healRun(sim, x.health);
    else {
      run.hp -= x.health;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -x.health, after: run.hp, cause: "damage" });
    }
  } else if ("gold" in x) gainGold(sim, sign * x.gold);
  else if ("most" in x) cost ? lowerMostHealth(sim, x.most) : raiseMostHealth(sim, x.most);
  else if ("curse" in x) addCard(sim, cardId(x.curse));
  else if ("card" in x) cost ? dropCard(sim, x.card) : addCard(sim, cardId(x.card));
  else if ("without" in x) dropCard(sim, x.without);
  else if ("draft" in x) { const id = drafted(game, run, stop, x.draft); if (id !== null) addCard(sim, id); }
  else if ("better" in x) for (const c of bettered(game, run, stop, x.better)) raiseTier(sim, c.uid);
  else if ("betterCard" in x) raiseTier(sim, copyOf(run, x.betterCard)!.uid);
  else if ("relic" in x) giveRelic(sim, relicId(x.relic));
  else if ("find" in x) { const id = found(game, run, stop, x.find); if (id !== null) giveRelic(sim, id); }
  else if ("jar" in x) gainFavor(sim, favorId(x.jar));
  else { const owes = owedOf(x, cost); return owes === null ? null : { ...owes, from }; }
  return null;
}

/**
 * What a thing is worth in health a fight, `n` of it, as measured (tools/events.ts `read`, 2026-12-23: 1000 fights each, to about 0.3).
 * Room in her shell is worth next to nothing to somebody who climbs out of it. Nobody a page is drawn for reads this.
 */
const EACH: Readonly<Record<Effect, (n: number) => number>> = {
  wears: (n) => (n < 0 ? 0.41 * n : Math.min(0.33 * n, 1 + 0.17 * n)), holds: (n) => (n < 0 ? 0.21 : 0.04) * n, limb: (n) => 1.45 * n, might: (n) => 1.9 * n,
  stands: (n) => 1.3 * Math.sqrt(n), foesWear: (n) => 0.21 * n, foesMight: (n) => 2.2 * n, foesCracked: (n) => 1.1 * n, foesLeaking: (n) => 0.27 * n,
};
/** And of what stays in the deck or on her: an upgrade is worth 1.9 while the deck is small, in the first act, and 0.4 after. A pearl: a relic is about 1.8 a fight for 34, a card 1.2 for 12. */
const STAYS = { better: [1, 0.45, 0.3], common: 0.3, uncommon: 0.6, rare: 0.9, without: 0.4, relic: 1.7, pearl: 0.07 } as const;
/** A bad card a fight, and at most, for a shop takes it out. */
const BAD: Readonly<Record<string, readonly [number, number]>> = { grit_in: [1.6, 13], grub_in: [8, 24] };
/** The fights a run still comes to, about: six an act. */
function ahead(run: RunState, row = run.map === undefined ? 0 : (stopAt(run.map)?.row ?? 0)): number {
  return (3 - run.act) * 6 + Math.max(0, 14 - row) * 0.42;
}
/** The row of the next shop there is a road to, in this act. */
function nextShop(run: RunState): number | null {
  const map = run.map, here = map === undefined ? null : stopAt(map);
  if (map === undefined || here === null) return null;
  let at = [here];
  while (at.length > 0) {
    at = [...new Set(at.flatMap((x) => x.to))].flatMap((id) => map.stops.filter((x) => x.id === id));
    if (at.some((x) => x.kind === "shop")) return at[0]!.row;
  }
  return null;
}

/** About what a thing is worth to the run as it stands, in health, for the test players, who take the first act listed. */
function worth(run: RunState, x: Cost | Gain, cost: boolean): number {
  const left = ahead(run), fights = (lasts: Lasts): number => (lasts === "run" ? left : Math.min(lasts, left));
  if ("health" in x) {
    // The last of her health is worth more than the first, and what she has no room for is worth nothing.
    const after = cost ? run.hp - x.health : run.hp;
    return (cost ? x.health : Math.min(x.health, run.maxHp - run.hp)) * (after < 0.35 * run.maxHp ? 1.6 : after > 0.7 * run.maxHp ? 0.8 : 1);
  }
  if ("gold" in x) {
    const shop = nextShop(run);
    return x.gold * STAYS.pearl * (shop === null ? Math.max(0, (3 - run.act) * 6 - 2) : ahead(run, shop));
  }
  // What she gains of it she has at once; what she loses, only when she is next whole.
  if ("most" in x) return x.most * ((cost ? 0.6 : 1) + 0.06 * left);
  if ("better" in x || "betterCard" in x) return STAYS.better[run.act - 1]! * ("better" in x ? x.better : 1) * left;
  if ("curse" in x) { const [each, most] = BAD[x.curse] ?? [1.6, 13]; return Math.min(each * left, most); }
  if ("card" in x || "without" in x) return STAYS.without * left;
  if ("draft" in x) return STAYS[x.draft] * left;
  if ("relic" in x || "find" in x) return STAYS.relic * left;
  if ("jar" in x) return 7;
  const [what, n] = Object.entries(x).find(([k]) => k !== "lasts") as [Effect, number];
  return Math.abs(EACH[what](cost && (what === "wears" || what === "holds") ? -n : n)) * fights(x.lasts);
}
/** What an answer gives over what it takes. */
const worthOf = (run: RunState, c: Choice): number => c.gets.reduce((n, x) => n + worth(paid(run, c), x, false), 0) - c.pays.reduce((n, x) => n + worth(run, x, true), 0);

// ---- the hub --------------------------------------------------------------------------------------------------------

export type RoadHub = HubActs & { readonly events: readonly EventDef[] };
const payloadOf = (e: EventDef, way: number | "leave"): string => `event:${e.id}:${way}`;

export function roadHub(events: readonly EventDef[]): RoadHub {
  return {
    events,
    menu: (game, run, r, at) => {
      const here = at === undefined || at.screen === "board" ? standing(events, game, run, r) : null;
      if (here === null) return [];
      const { def, stop } = here;
      const offers = def.choices.flatMap((c, i): { readonly w: number; readonly offer: HubOffer }[] => {
        if (whyNot(game, run, stop, c) !== null) return [];
        const say = (xs: readonly (Cost | Gain)[], cost: boolean): string => xs.map((x) => tell(game, cost ? run : paid(run, c), stop, x, cost).text).join(". ") || "nothing";
        return [{ w: worthOf(run, c), offer: { payload: payloadOf(def, i), name: `${def.name}: ${c.label}`, price: say(c.pays, true), gives: say(c.gets, false), forced: true } }];
      });
      const leave = { w: 0, offer: { payload: payloadOf(def, "leave"), name: `${def.name}: ${def.leave}`, price: "nothing", forced: true } satisfies HubOffer };
      return [...offers, leave].sort((x, y) => y.w - x.w).map((x) => x.offer);
    },
    apply: (sim, r, payload) => {
      const run = sim.state.run;
      const here = standing(events, sim.game, run, r);
      const way = here === null ? -1 : here.def.choices.findIndex((_, i) => payloadOf(here.def, i) === payload);
      const c = here?.def.choices[way];
      if (here === null || (c === undefined ? payload !== payloadOf(here.def, "leave") : whyNot(sim.game, run, here.stop, c) !== null)) throw new Error(`no event here takes ${payload} now`);
      const road = roadOf(r);
      const owed: Owed[] = [...(road.owed ?? [])];
      const now = (xs: readonly (Cost | Gain)[], cost: boolean): Told[] => xs.map((x) => {
        const told = tell(sim.game, run, here.stop, x, cost), o = settle(sim, here.stop, x, cost, here.def.name);
        if (o !== null) owed.push(o);
        return told;
      });
      const at = { act: run.act, stop: here.stop.id, event: here.def.id };
      const { did: _, ...before } = road, pays = c === undefined ? [] : now(c.pays, true), gets = c === undefined ? [] : now(c.gets, false);
      return { ...before, met: [...road.met, { ...at, choice: c === undefined ? "leave" : way }], owed, ...(c === undefined ? {} : { did: { ...at, choice: way, pays, gets } }) } as unknown as Json;
    },
    trap: (_game, payload) => events.some((e) => e.choices.some((c, i) => payloadOf(e, i) === payload && c.pays.some((p) => !("gold" in p) && !("card" in p)))),
  };
}

/** Each id an event names that the game's content does not have, for the module's `check`. */
export function roadFaults(game: Game, events: readonly EventDef[]): MechFault[] {
  const { cards, relics, favors } = game.content;
  return events.flatMap((e) => e.choices.flatMap((c) => [...c.pays, ...c.gets].flatMap((x) => {
    const id = "card" in x ? x.card : "curse" in x ? x.curse : "without" in x ? x.without : "betterCard" in x ? x.betterCard : "relic" in x ? x.relic : "jar" in x ? x.jar : null;
    const known = id === null || ("relic" in x ? relics[relicId(id)] : "jar" in x ? favors?.[favorId(id)] : cards[cardId(id)]) !== undefined;
    return known ? [] : [{ code: "event-names-nothing", path: `events.${e.id}`, message: `"${c.label}" names '${id}', which the game's content does not have` }];
  })));
}

// ---- in the fights ahead --------------------------------------------------------------------------------------------

const owedIn = (r: Json | null | undefined): readonly Owed[] => (roadOf(r).owed ?? []).filter((o) => o.lasts === "run" || o.lasts > 0);

/** What is owed in a few words, one line a thing, for the bar and the map. */
export function carriedLines(r: Json | null | undefined): string[] {
  const all = new Map<string, { readonly o: Owed; n: number }>();
  for (const o of owedIn(r)) {
    const key = `${o.what}/${o.lasts}`;
    const had = all.get(key);
    if (had === undefined) all.set(key, { o, n: o.n });
    else had.n += o.n;
  }
  const more = (n: number): string => `${Math.abs(n)} ${n < 0 ? "less" : "more"}`;
  return [...all.values()].flatMap(({ o, n }) => {
    if (n === 0) return [];
    const when = o.lasts === "run" ? "for good" : o.lasts === 1 ? "next fight" : `next ${o.lasts} fights`;
    const what = o.what === "wears" ? `walks in wearing ${more(n)} Shell` : o.what === "limb" ? `walks in ${n === 1 ? "a limb" : `${n} limbs`} short` : o.what === "holds" ? `her shell holds ${more(n)}` : o.what === "might" ? `walks in with ${n} Might` : o.what === "stands" ? `an old shell with ${n} Shell stands in front of her`
      : o.what === "foesWear" ? `foes wear ${n} Shell` : o.what === "foesMight" ? `foes have ${n} Might` : o.what === "foesCracked" ? `foes start Cracked ${n}` : `foes start Leaking ${n}`;
    return [`${when}: ${what}`];
  });
}

type Opening = { holds: number; lost: number; few?: number; stand: { hp: number; of: number; readonly dead?: boolean } | null; road?: readonly Owed[]; /** Of the Shell she wears, what counts double (moult.ts `Fight`). */ old?: number };
const CASE = { source: { src: "case" as const }, target: null, subject: null, paired: false };

/** The rule with the road laid over it: what was left waiting stands as a fight opens, and is spent as it closes. */
export function withRoad(inner: Mechanic): Mechanic {
  const { hooks } = inner;
  const of = (s: Json): Opening => s as unknown as Opening;
  const total = (s: Opening, what: Effect): number => (s.road ?? []).reduce((n, o) => n + (o.what === what ? o.n : 0), 0);
  return {
    ...inner,
    init: (es, run) => {
      const s = of(inner.init!(es, run));
      s.road = owedIn(run);
      s.holds = Math.max(5, s.holds + total(s, "holds"));
      s.lost = Math.min((s.few ?? TUNING.limbs) - 1, s.lost + total(s, "limb"));
      const up = total(s, "stands");
      if (up > 0) s.stand = { hp: up, of: up, dead: true };
      return s as unknown as Json;
    },
    run: {
      ...inner.run!,
      close: (es, s, r) => {
        // Which of those the story has a line for it was (content/story.ts).
        for (const { enemy } of es.game.content.cases[es.enc.caseId]?.enemies ?? []) if (es.game.content.flags[brokeFlag(enemy)] !== undefined) setFlag(es, brokeFlag(enemy));
        const next = (inner.run?.close(es, s, r) ?? r) as unknown as Road;
        const owed = (next.owed ?? []).flatMap((o) => (typeof o.lasts === "number" ? (o.lasts > 1 ? [{ ...o, lasts: o.lasts - 1 }] : []) : [o]));
        return { ...next, owed } as unknown as Json;
      },
      carried: (game, r, fight, run) => {
        const mine = run === undefined || fight !== undefined ? [] : carriedLines(r);
        return [inner.run?.carried?.(game, r, fight, run) ?? null, ...mine].filter((x) => x !== null).join("; ") || null;
      },
    },
    hooks: {
      ...hooks,
      turnStart(es: EncSim, s: Json) {
        hooks.turnStart?.(es, s);
        if (es.enc.turn !== 1) return;
        const at = of(s);
        const wears = total(at, "wears");
        if (wears > 0) addBlock(es, { unit: "player" }, wears, CASE.source);
        if (wears < 0) loseBlock(es, { unit: "player" }, Math.min(-wears, es.enc.player.block));
        // The Oilcloth Cover says "all you walk in with", and this is of it: of 27 Shell only 15 counted double (a player, 2026-12-25).
        if (wears > 0 && es.run.relics.includes(relicId("cover"))) at.old = es.enc.player.block;
        const lay = (what: Effect, on: "her" | "them", put: (uid: EncSim["enc"]["enemies"][number]["uid"] | null, n: number) => void): void => {
          const n = total(at, what);
          if (n > 0) for (const uid of on === "her" ? [null] : es.enc.enemies.map((e) => e.uid)) put(uid, n);
        };
        const unit = (uid: EncSim["enc"]["enemies"][number]["uid"] | null) => (uid === null ? ({ unit: "player" } as const) : ({ unit: "enemy", uid } as const));
        lay("might", "her", (uid, n) => applyStatus(es, unit(uid), "grit", n, CASE));
        lay("foesMight", "them", (uid, n) => applyStatus(es, unit(uid), "grit", n, CASE));
        lay("foesCracked", "them", (uid, n) => applyStatus(es, unit(uid), "exposed", n, CASE));
        lay("foesLeaking", "them", (uid, n) => applyStatus(es, unit(uid), "bleeding", n, CASE));
        lay("foesWear", "them", (uid, n) => addBlock(es, unit(uid), n, CASE.source));
      },
    },
  };
}

// ---- for the page ---------------------------------------------------------------------------------------------------

/** Each answer of an event as this run would weigh it here, null where it is barred; for tools/events.ts. */
export function weighed(game: Game, state: GameState, def: EventDef): readonly (number | null)[] {
  const { run } = state, stop = run.map === undefined ? null : stopAt(run.map);
  return def.choices.map((c) => (stop === null || whyNot(game, run, stop, c) !== null ? null : worthOf(run, c)));
}

export type ChoiceAt = { readonly label: string; readonly pays: readonly Told[]; readonly gets: readonly Told[]; /** The action's key, or null where the run cannot take it. */ readonly key: string | null; /** Why not. */ readonly not: string | null };
/** The event a page stands at, or null: its words, who is there, each choice as it would come out for this run now, and the way on. */
export type EventAt = { readonly id: string; readonly name: string; readonly says: string; readonly who: PersonId | null; readonly choices: readonly ChoiceAt[]; readonly leave: { readonly label: string; readonly key: string } };

export function eventAt(game: Game, state: GameState): EventAt | null {
  const { run } = state;
  const hub = modulesOf(game).find((m) => m.id === MOULT)?.hub as Partial<RoadHub> | undefined;
  const r = run.mech?.[MOULT] ?? null;
  const here = state.screen.screen === "board" ? standing(hub?.events ?? [], game, run, r) : null;
  if (here === null) return null;
  const { def, stop } = here;
  const keyOf = (way: number | "leave"): string => `mech:${MOULT}:${payloadOf(def, way)}`;
  return {
    id: def.id, name: def.name, says: def.says, who: def.who ?? null, leave: { label: def.leave, key: keyOf("leave") },
    choices: def.choices.map((c, i) => {
      const not = whyNot(game, run, stop, c);
      return { label: c.label, pays: c.pays.map((x) => tell(game, run, stop, x, true)), gets: c.gets.map((x) => tell(game, paid(run, c), stop, x, false)), key: not === null ? keyOf(i) : null, not };
    }),
  };
}

/** What the choice she has just made did, while she still stands where she made it: the page of it, before the map. */
export type CameAt = { readonly id: string; readonly name: string; readonly who: PersonId | null; readonly label: string; readonly pays: readonly Told[]; readonly gets: readonly Told[]; /** The last word there, or null. */ readonly after: string | null };

export function cameAt(game: Game, state: GameState): CameAt | null {
  const { run } = state, { did } = roadOf(run.mech?.[MOULT] ?? null);
  if (did === undefined || state.screen.screen !== "board" || run.map === undefined || did.act !== run.act || stopAt(run.map)?.id !== did.stop) return null;
  const def = (modulesOf(game).find((m) => m.id === MOULT)?.hub as Partial<RoadHub> | undefined)?.events?.find((e) => e.id === did.event), choice = def?.choices[did.choice];
  if (def === undefined || choice === undefined) return null;
  return { id: def.id, name: def.name, who: def.who ?? null, label: choice.label, pays: did.pays, gets: did.gets, after: choice.after ?? null };
}
