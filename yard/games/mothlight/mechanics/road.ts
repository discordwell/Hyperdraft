// What the run does between fights: how far the lantern lights the chart, the choices in the dark water and the wrecks,
// what they leave waiting in the fights ahead, and the way kept for the last page. The choices themselves are data
// (content/road.ts); what an answer says and what it does are read from the same line here.

import type { ActNo, CardDef, CardInstance, CardUid, CaseId, Difficulty, EncSim, EnemyId, EnemyUid, Game, HubActs, HubOffer, Json, MapState, MapStop, RelicId, RunState, Seed, Sim } from "../../../packages/core/src/index.ts";
import {
  LAST_STOP, SCHEMA, applyStatus, bossCase, byItemRoll, cardDef, cardId, cardTextAt, caseAt, caseDef, choosingAt, cloneState, createCard, createLog, deckCards, drawFrom, drawWeighted, drive, economyValue, emitMech, encSim, enemyDef, gainGold, gainPlace, giveRelic, healRun, kindSaid, lowerMostHealth, pluralOf,
  raiseMostHealth, raiseTier, relicDef, relicId, relicText, relicWeight, removableAt, restHealOf, rngKeys, roadRelics, rowOf, seed, shuffled, startEncounter, stopAt, topTier,
} from "../../../packages/core/src/index.ts";
import { ashCards } from "../content/cards/ash.ts";
import { brineCards } from "../content/cards/brine.ts";
import { glowCards } from "../content/cards/glow.ts";
import { guardCards } from "../content/cards/guard.ts";
import { tideCards } from "../content/cards/tide.ts";
import { wingCards } from "../content/cards/wing.ts";
import type { Answer, Change, Choice, Friend, Omen, Plan } from "../content/road.ts";
import { MONEY, buttons } from "../content/economy.ts";
import { AMBUSH_FLAME, BED, SALE, choices, wreck } from "../content/road.ts";
import { cardKey } from "../content/cards.ts";
import { AMBUSH } from "./kinds.ts";
import { firstBlows, healthToCome, roomOn } from "./foes.ts";
import type { Lantern } from "./wick.ts";
import { flameOf, heldRule, litByRest, shortHand } from "./wick.ts";
import { WHO_WAITS, lightSaid, restSaid } from "./tells.ts";

const PLANS: Readonly<Record<Plan, readonly CardDef[]>> = { glow: glowCards, guard: guardCards, ash: ashCards, brine: brineCards, tide: tideCards, wing: wingCards };

// ---- what the run keeps ------------------------------------------------------------------------------------------

/** What waits in the fights ahead, and the choice that put it there. */
export type Waiting = Omen & { readonly from: string; readonly act: ActNo };
/** A stop the run went through, as the last page draws it. */
export type Passed = { readonly kind: string; readonly row: number; readonly col: number };
export type Road = {
  /** The farthest row of the act's chart the lantern has shown: what has been seen stays seen. */
  readonly seen: { readonly act: number; readonly row: number };
  /** The answer given at each stop. `ways`: where the stop led before the answer opened the whole next row; the chart stays drawn by them. */
  readonly done: readonly { readonly act: number; readonly stop: string; readonly choice: string; readonly answer: string; readonly ways?: readonly string[] }[];
  readonly omens: readonly Waiting[];
  /** The way through each act whose beacon is lit. */
  readonly way: readonly { readonly act: number; readonly stops: readonly Passed[] }[];
  /** The most lights the lantern has had. */
  readonly best: number;
  /** How many lights the shops have bought: they hang on the trader's rail. Missing before the first. */
  readonly sold?: number;
};

export const newRoad: Road = { seen: { act: 0, row: -1 }, done: [], omens: [], way: [], best: 0 };
export const roadIn = (r: Json | null | undefined): Road => (r as Lantern | null | undefined)?.road ?? newRoad;
export const roadOf = (run: Pick<RunState, "mech">): Road => roadIn(run.mech?.["wick"]);
/** What a warm bed would heal now, and its price: as much as a rest, or as far as the money goes. `rest`: what a rest heals. */
export const bedOf = ({ gold }: Pick<RunState, "gold">, rest: number): { readonly hp: number; readonly gold: number } => {
  const hp = Math.min(rest, Math.floor((gold * BED.for) / BED.asks));
  return { hp, gold: Math.ceil((hp * BED.asks) / BED.for) };
};
const BEDDED = "bed";
/** What a shop gives for one light of the lantern, and what the next fight starts with before and after (`then` 0: the lantern goes out); null for one that is out. */
export type Sale = { readonly gold: number; readonly flame: readonly [now: number, then: number] };
export const saleOf = (run: RunState, r: Json | null): Sale | null => {
  const lights = litIn(r);
  return lights === 0 ? null : { gold: SALE.each, flame: [nextFlame(run, r, lights), lights === 1 ? 0 : nextFlame(run, r, lights - 1)] };
};
/** No answer in the dark water goes by it: the Oil Boat has a "sell" of its own. */
export const SOLD = "sellLight";

const litIn = (r: Json | null): number => (r as Lantern | null)?.lit ?? 0;

// ---- the light on the chart --------------------------------------------------------------------------------------

/** How many rows ahead of Pip the lantern lights: none when it is out, two after one win, one more for each after. */
export const reachOf = (lit: number): number => (lit === 0 ? 0 : 1 + lit);

/** The farthest row the run can see on its act's chart. */
export function lightRow(run: Pick<RunState, "map">, r: Json | null): number {
  const map = run.map;
  if (map === undefined) return -1;
  const { seen } = roadIn(r);
  const here = stopAt(map)?.row ?? -1;
  return Math.max(seen.act === map.act ? seen.row : -1, here + reachOf(litIn(r)));
}

export const sees = (_game: Game, run: RunState, r: Json | null, stop: MapStop): boolean => stop.kind !== LAST_STOP && stop.row <= lightRow(run, r);

// ---- which choice stands where -----------------------------------------------------------------------------------

/** A seed read from the chart alone, so whoever weighs a choice against other seeds still weighs the choice in front of them. */
function chartSeed(map: MapState): Seed {
  let h = 0x811c9dc5;
  for (const s of map.stops) for (const c of `${s.id}:${s.kind}:${s.case ?? ""};`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return seed(h);
}

/** What the act's chart is drawn from: a number of its own and the ways it was made with, so no answer moves a stop or an island. */
export function chartDrawn(run: Pick<RunState, "map" | "mech">): { readonly seed: number; readonly ways: readonly (readonly [string, string])[] } {
  const map = run.map;
  if (map === undefined) return { seed: 0, ways: [] };
  const opened = roadOf(run).done.filter(d => d.act === map.act);
  return { seed: chartSeed(map), ways: map.stops.flatMap(s => (opened.find(d => d.stop === s.id)?.ways ?? s.to).map(to => [s.id, to] as const)) };
}

/** Whom at most a run meets again in one act. */
const RETURNS = 2;
type Done = Road["done"][number];
/** The answers of this run a choice waited for, the last first. */
const earning = (c: Choice, done: readonly Done[]): readonly Done[] => done.filter(d => c.after?.[d.choice]?.includes(d.answer) === true).reverse();
/** Whether the page said in words that it would come (`later`). */
const promised = (c: Choice, done: readonly Done[]): boolean =>
  earning(c, done).some(d => choices.find(of => of.id === d.choice)!.answers.find(a => a.id === d.answer)!.does.some(change => change.do === "later"));

/**
 * The choice at a stop of the chart; null at a stop that asks nothing. What this run has earned by an answer in an act before (`Choice.after`) comes first: it
 * waits at every stop of the first rows, so whoever sails into dark water there meets it, and once it is met the others hold what they were dealt.
 * That is dealt row by row, so that a way meets none twice, and no row is without one the player never met (`Deal`) while there are any; those they
 * have come after, longest ago first. An answered stop keeps what it asked.
 */
export function choiceAt(run: Pick<RunState, "map" | "deal">, r: Json | null, stop: Pick<MapStop, "id" | "kind" | "row">): Omit<Choice, "act"> | null {
  const map = run.map;
  if (map === undefined) return null;
  if (stop.kind === "wreck") return wreck;
  if (stop.kind !== "dark") return null;
  const { done } = roadIn(r), here = done.filter(d => d.act === map.act);
  const all = shuffled(chartSeed(map), rngKeys.event(map.act, "chart", "order"), choices.filter(c => c.act === map.act))
    .map(c => { const by = earning(c, done).find(d => c.told?.[d.choice] !== undefined); return by === undefined ? c : { ...c, line: c.told![by.choice]! }; });
  const asked = here.find(d => d.stop === stop.id), was = asked === undefined ? undefined : all.find(c => c.id === asked.choice);
  if (was !== undefined) return was;
  const met = run.deal?.places[map.act]?.asks ?? [];
  const dark = map.stops.filter(s => s.kind === "dark").sort((a, b) => a.row - b.row || a.col - b.col), rows = [...new Set(dark.map(s => s.row))], row = rows.indexOf(stop.row);
  // Who was promised in words comes before the others. Regression (a player's look, 2026-12-28): "Her answer waits in Act 3", and with two others to come back it was on no way at all of 145 charts in 400.
  const back = all.filter(c => earning(c, done).length > 0)
    .sort((a, b) => Number(promised(b, done)) - Number(promised(a, done)) || met.indexOf(a.id) - met.indexOf(b.id)).slice(0, RETURNS);
  const waits = back.find(c => !here.some(d => d.choice === c.id));
  if (waits !== undefined && row <= back.length) return waits;
  const dealt = all.filter(c => c.after === undefined), fresh = dealt.filter(c => !met.includes(c.id)), old = met.flatMap(id => dealt.filter(c => c.id === id));
  for (const [i, at] of rows.entries()) {
    const stops = dark.filter(s => s.row === at), n = Math.min(stops.length, Math.max(1, Math.floor(fresh.length / (rows.length - i))));
    const holds = fresh.splice(0, n);
    holds.push(...old.splice(0, stops.length - holds.length));
    holds.push(...fresh.splice(0, stops.length - holds.length));
    if (at === stop.row) return holds[stops.findIndex(s => s.id === stop.id) % holds.length] ?? null;
  }
  return null;
}

/** How many a cove has room for. */
const COMPANY = 3;
/** Who is at a cove with Pip: whoever he helped so far, in this act or before (`Choice.friend`), the last met first. */
export function companyOf(r: Json | null): readonly Friend[] {
  const met = roadIn(r).done.flatMap(({ choice, answer }) => { const friend = choices.find(c => c.id === choice)?.friend; return friend?.by.includes(answer) === true ? [friend.who] : []; });
  return [...new Set(met.reverse())].slice(0, COMPANY);
}

/** The choice in front of the run, unanswered: null anywhere else. */
export function choiceHere(run: Pick<RunState, "map" | "act" | "deal">, r: Json | null): { readonly stop: MapStop; readonly choice: Omit<Choice, "act"> } | null {
  const stop = run.map === undefined ? null : stopAt(run.map);
  if (stop === null || roadIn(r).done.some(d => d.act === run.act && d.stop === stop.id)) return null;
  const choice = choiceAt(run, r, stop);
  return choice === null ? null : { stop, choice };
}

// ---- what an answer names ----------------------------------------------------------------------------------------

const GOOD = ["uncommon", "rare"];
const isJunk = (game: Game, card: CardInstance): boolean => game.content.cards[card.card]!.type === "junk";
const canBetter = (game: Game, card: CardInstance): boolean => card.lifetime === "run" && card.tier < topTier(game) && !isJunk(game, card);
/** The cards that may go for good: what a shop may take out, and the last card that hurts a foe stays. */
const burnable = (game: Game, run: RunState, good: boolean): CardInstance[] => {
  const deck = deckCards(run);
  const may = removableAt(game, deck);
  return deck.filter((card, i) => may[i] && card.lifetime === "run" && (!good || GOOD.includes(game.content.cards[card.card]!.rarity)));
};

/**
 * The draw an answer names at a stop: its key holds the stop and the change's place in the answer. Each card and relic
 * keeps a place of its own in the order, so what a lit lantern showed ahead still stands on arrival. Regression (a first
 * player, 2026-12-22): one card taken on the way dealt the whole order anew, and a stop gave other things than it had said.
 */
const keyAt = (run: RunState, stop: MapStop, what: string) => rngKeys.event(run.act, stop.id, what);

/** The cards an answer makes better: named on the page, a different card each while the deck has them. */
function bettered(game: Game, run: RunState, stop: MapStop, change: Extract<Change, { do: "better" | "everyBetter" }>): CardInstance[] {
  const able = deckCards(run).filter(card => canBetter(game, card));
  if (change.do === "everyBetter") return able.filter(card => card.card === cardKey(change.card));
  const order = [...able].sort(byItemRoll(chartSeed(run.map!), keyAt(run, stop, "better"), 0, card => String(card.uid)));
  const fresh = order.filter((card, i) => order.findIndex(other => other.card === card.card) === i);
  return [...fresh, ...order.filter(card => !fresh.includes(card))].slice(0, change.n);
}

/** The card an answer gives: one of its plan's, of its rarity. */
function cardGiven(game: Game, run: RunState, stop: MapStop, change: Extract<Change, { do: "card" }>): CardDef {
  const pool = PLANS[change.plan].filter(card => card.rarity === change.rarity && game.content.cards[card.id] !== undefined);
  const card = drawFrom(chartSeed(run.map!), keyAt(run, stop, "card"), 0, pool, c => c.id);
  if (card === undefined) throw new Error(`no ${change.rarity} card of ${change.plan} to give`);
  return card;
}

/**
 * The relic an answer gives, or null when none is left; `pick` tells a wreck's two apart. Regression (a guest, 2026-12-23,
 * who had steered for it): a Firefly Jar shown on day 1 was a Wind Chime on day 4, for the run had been shown others since.
 * So nothing met on the way counts here.
 */
function relicGiven(game: Game, run: RunState, stop: MapStop, change: Extract<Change, { do: "relic" }>): RelicId | null {
  const { shown: _, ...unshown } = run;
  // The act's find comes from the chart too: from the run's own seed, Undo on Hard took a relic the page had named for a roll.
  const pool = roadRelics(game, { ...unshown, seed: chartSeed(run.map!) }), key = keyAt(run, stop, "relic");
  for (let left = change.pick ?? 0; ; left--) {
    const relic = drawWeighted(chartSeed(run.map!), key, 0, pool, id => id, id => relicWeight(game, run, id));
    if (relic === undefined || left === 0) return relic ?? null;
    pool.splice(pool.indexOf(relic), 1);
  }
}

/** What the run pays to keep its lantern where an answer would put it out (Lamplighter's Fee), or null where it goes out. */
const paidToKeep = (game: Game, run: RunState): number | null => {
  const fee = heldRule(game, run, "fee");
  return fee !== null && run.gold >= fee ? fee : null;
};
/** Whether a card an answer gives comes upgraded: by its own word, or by a lantern lit as the answer is given (Reading Lamp). */
const comesBetter = (game: Game, run: RunState, lit: number, change: Extract<Change, { do: "card" }>): boolean => change.better === true || (lit > 0 && heldRule(game, run, "reading") !== null);

// ---- saying it ---------------------------------------------------------------------------------------------------

/** A thing by its sign, and its number beside it: what stands on a page for a sentence (asked for by the owner, 2026-12-23: an icon and its number, the words under the pointer). */
export type Sum = readonly [sign: "gold" | "health" | "most" | "lantern" | "dark" | "card" | "relic" | "soot" | "burn" | "better" | "sail" | "bleeding" | "flame" | "wings" | "energy" | "draw" | "foe" | "fights" | "beacon" | "win" | "turn" | "hand" | "twice" | "later" | "guard" | "hit" | "ahead", n?: string];
const signed = (n: number): string => (n < 0 ? `−${-n}` : `+${n}`);

/** One line of an answer. `sums`: the same in signs. `cost`: it takes something. `n`: how much is given or got, below 0 what is given. `card`, `relic`: what it names, for the page to show. */
export type Told = { readonly cost: boolean; readonly icon: "gold" | "health" | "most" | "lantern" | "dark" | "card" | "relic" | "soot" | "burn" | "better" | "sail" | "bleeding" | "flame" | "wings" | "later"; readonly text: string; readonly sums: readonly Sum[]; readonly n?: number; readonly card?: { readonly id: string; readonly tier: number }; readonly relic?: string };

export const list = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)!}`);
const cards = (n: number): string => (n === 1 ? "card" : "cards");
const lights = (n: number): string => (n === 1 ? "one light" : `${n} lights`);

/** Which fights ahead something waits for: the next, the next few, or the beacon's. */
const aheadSum = ({ fights }: { readonly fights: number | "beacon" }): Sum => (fights === "beacon" ? ["beacon"] : fights === 1 ? ["fights"] : ["fights", `×${fights}`]);

/**
 * Those signs and whom they are for, no sign more than it takes: foes alone bleed, so theirs has no foe beside it, and the
 * foe alone says the next fight. Three signs for one thing were a riddle (a judge of the films, 2026-12-24).
 */
const whose = (omen: Omen, what: readonly Sum[]): readonly Sum[] => {
  const signs = what.some(([sign]) => sign === "bleeding") && !what.some(([sign]) => sign === "flame") ? what.filter(([sign]) => sign !== "foe") : what;
  return omen.fights === 1 && omen.you === undefined && signs[0]?.[0] === "foe" ? signs : [aheadSum(omen), ...signs];
};

/** Who comes in later has none of it: the Old Shark's Bleeding was waited for on the Ribs and the Eclipse (a reader's run, 2026-12-25). */
const FIRST = "each foe there from the start has";

function omenTold(game: Game, run: RunState, omen: Omen): Told[] {
  const { foes = {}, you = {} } = omen;
  const boss = omen.fights === "beacon" ? list(caseDef(game.content, bossCase(game, run)).enemies.map(slot => enemyDef(game.content, slot.enemy).name)) : null;
  const when = boss !== null ? `Against ${boss}` : `In your next ${omen.fights === 1 ? "fight" : `${omen.fights} fights`}${sparesBosses(omen) ? ", bosses aside" : ""}`;
  const told: Told[] = [];
  const say = (cost: boolean, icon: Told["icon"], text: string, ...what: readonly Sum[]) => told.push({ cost, icon, text, sums: whose(omen, what) });
  if (foes.bleeding !== undefined) say(false, "bleeding", boss !== null ? `${boss} starts with ${foes.bleeding} Bleeding` : `${when}, ${FIRST} ${foes.bleeding} Bleeding`, ["foe"], ["bleeding", `${foes.bleeding}`]);
  if (foes.flame !== undefined) say(true, "flame", boss !== null ? `${boss} starts with ${foes.flame} more Flame` : `${when}, ${FIRST} ${foes.flame} more Flame`, ["foe"], ["flame", signed(foes.flame)]);
  if (you.flame !== undefined) say(false, "flame", `${when}, you start with ${you.flame} more Flame`, ["flame", signed(you.flame)]);
  if (you.energy !== undefined) say(false, "wings", `${when}, you start with ${you.energy} more energy`, ["energy", signed(you.energy)]);
  if (you.draw !== undefined) say(you.draw < 0, "wings", `${when}, you draw ${Math.abs(you.draw)} ${you.draw < 0 ? "fewer" : "more"} ${cards(Math.abs(you.draw))} on turn 1`, ["draw", signed(you.draw)]);
  return told;
}

/** What a change does to this run now, in the words of the page. */
export function told(game: Game, run: RunState, r: Json | null, stop: MapStop, change: Change): Told[] {
  const lit = litIn(r);
  switch (change.do) {
    case "gold": return [{ cost: change.n < 0, icon: "gold", n: change.n, sums: [["gold", signed(change.n)]], text: change.n < 0 ? `Pay ${buttons(-change.n)}` : `Gain ${buttons(change.n)}` }];
    case "allGold": return [{ cost: true, icon: "gold", n: -run.gold, sums: [["gold", signed(-run.gold)]], text: `Give all your ${MONEY} (${run.gold})` }];
    case "health": return [change.n === "all" ? { cost: false, icon: "health", sums: [["health", signed(run.maxHp - run.hp)]], text: "Heal to full" } : { cost: change.n < 0, icon: "health", sums: [["health", signed(change.n < 0 || run.hp >= run.maxHp ? change.n : Math.min(change.n, run.maxHp - run.hp))]], text: change.n < 0 ? `Lose ${-change.n} health` : `Heal ${run.hp >= run.maxHp ? change.n : Math.min(change.n, run.maxHp - run.hp)}` }];
    case "mostHealth": return [{ cost: change.n < 0, icon: "most", sums: [["most", signed(change.n)]], text: change.n < 0 ? `Lose ${-change.n} max health` : `Gain ${change.n} max health, and heal as much` }];
    // "For the next fight" is on the button since 2026-12-24: a stranger paid 5 health for "4 → 6" and took it to be for good.
    case "lantern": {
      const [now, then] = [lit, lit + change.n].map((n) => nextFlame(run, r, n, stop));
      return [{ cost: false, icon: "lantern", n: change.n, sums: [["lantern"], ["flame", `${lit === 0 ? signed(flameOf(change.n, game)) : `${now} → ${then}`} for the next fight`]], text: lit === 0 ? `Your lantern lights: start your next fight with ${then} Flame` : `Start your next fight with ${then} Flame, not ${now}` }];
    }
    case "lanternOut": return [
      lit < (change.least ?? 1) ? { cost: true, icon: "dark", sums: [["dark", signed(-(change.least ?? 1))]], text: `Put out a lantern with ${lights(change.least ?? 1)}` }
        : paidToKeep(game, run) !== null ? { cost: true, icon: "gold", n: -paidToKeep(game, run)!, sums: [["gold", signed(-paidToKeep(game, run)!)], ["lantern"]], text: `Pay ${buttons(paidToKeep(game, run)!)}, and your lantern stays lit` }
        : { cost: true, icon: "dark", n: -lit, sums: [["dark"], ["flame", signed(-flameOf(lit, game))]], text: `Your lantern goes out, and its ${flameOf(lit, game)} Flame with it` },
      ...(change.goldEach === undefined ? [] : [{ cost: false, icon: "gold" as const, n: change.goldEach * lit, sums: [["gold", signed(change.goldEach * lit)] as const], text: `Gain ${buttons(change.goldEach * lit)}: ${change.goldEach} for each light` }]),
    ];
    case "card": {
      const card = cardGiven(game, run, stop, change);
      const better = comesBetter(game, run, lit, change);
      return [{ cost: false, icon: "card", sums: [["card", `${card.name}${better ? "+" : ""}`]], text: `Get ${card.name}${better ? "+" : ""}`, card: { id: card.id, tier: better ? 1 : 0 } }];
    }
    case "relic": {
      const relic = relicGiven(game, run, stop, change);
      return relic === null ? [{ cost: false, icon: "relic", sums: [["relic", "0"]], text: "Nothing is left to find" }] : [{ cost: false, icon: "relic", sums: [["relic", game.content.relics[relic]!.name]], text: `Get ${game.content.relics[relic]!.name}`, relic }];
    }
    case "soot": return [{ cost: true, icon: "soot", sums: [["soot", `+${change.n} Soot`]], text: change.n === 1 ? "A Soot joins your deck" : `${change.n} Soot join your deck` }];
    case "burn": return [{ cost: change.good === true, icon: "burn", sums: [["burn", change.good === true ? "1 uncommon or rare" : "1"]], text: change.good === true ? "Remove an uncommon or rare card from your deck" : "Remove a card of your choice from your deck" }];
    case "better":
    case "everyBetter": {
      const names = bettered(game, run, stop, change).map(card => game.content.cards[card.card]!.name);
      return [{ cost: false, icon: "better", sums: [["better", change.do === "everyBetter" ? `${names.length} ${game.content.cards[cardKey(change.card)]!.name}` : names.join(", ")]], text: change.do === "everyBetter" ? `Upgrade every ${game.content.cards[cardKey(change.card)]!.name} (${names.length})` : `Upgrade ${list(names)}` }];
    }
    case "sail": return [{ cost: false, icon: "sail", sums: [["sail", "any"]], text: "Go on to any stop of the next row" }];
    case "omen": return omenTold(game, run, change.omen);
    case "later": return [{ cost: false, icon: "later", sums: [["later", change.says]], text: change.says }];
  }
}

/** Why the run cannot do this now, in the page's words; null when it can. `idle`: nothing stands in its way, and nothing would come of it. */
function barred(game: Game, run: RunState, r: Json | null, stop: MapStop, change: Change): { readonly why: string; readonly idle?: true } | null {
  const lit = litIn(r);
  switch (change.do) {
    case "gold": return change.n < 0 && run.gold < -change.n ? { why: `You have ${buttons(run.gold)}` } : null;
    case "allGold": return run.gold < change.least ? { why: `They want at least ${buttons(change.least)}` } : null;
    case "health":
      if (change.n !== "all" && change.n < 0) return run.hp <= -change.n ? { why: "You would not live through it" } : null;
      return run.hp >= run.maxHp ? { why: "You are not hurt", idle: true } : null;
    case "mostHealth": return run.maxHp + change.n < 20 ? { why: "There is too little of you left" } : null;
    case "lanternOut": return lit === 0 ? { why: "Your lantern is already out" } : lit < (change.least ?? 1) ? { why: (heldRule(game, run, "star") ?? Infinity) < change.least! ? "The North Star keeps yours at one light" : `Yours has ${lights(lit)}` } : null;
    case "relic": return relicGiven(game, run, stop, change) === null ? { why: "Nothing is left to find", idle: true } : null;
    case "burn": return burnable(game, run, change.good === true).length === 0 ? { why: "You have no card for it" } : null;
    case "better":
    case "everyBetter": return bettered(game, run, stop, change).length === 0 ? { why: "Those are all upgraded", idle: true } : null;
    case "sail": return rowOf(run.map!, stop.row + 1).length <= stop.to.length ? { why: "You can reach every stop already", idle: true } : null;
    default: return null;
  }
}

/** What an answer comes to for this run now: why it cannot be given, and the changes it makes; what would do nothing is left out unless all it gives would. */
function comesTo(game: Game, run: RunState, r: Json | null, stop: MapStop, answer: Answer): { readonly not: string | null; readonly does: readonly Change[] } {
  const parts = answer.does.map(change => ({ change, bar: barred(game, run, r, stop, change), gives: told(game, run, r, stop, change).some(line => !line.cost) }));
  const gifts = parts.filter(part => part.gives);
  const vain = gifts.length > 0 && gifts.every(part => part.bar?.idle === true);
  const bar = parts.find(part => part.bar !== null && part.bar.idle !== true)?.bar ?? (vain ? gifts[0]!.bar : null);
  return { not: bar?.why ?? null, does: parts.filter(part => bar !== null || part.bar === null).map(part => part.change) };
}

/** An answer as the page shows it: its lines, why it cannot be given now, and whether it asks for a card (and which will do). */
export type AnswerView = { readonly id: string; readonly says: string; readonly lines: readonly Told[]; readonly not: string | null; readonly burns: readonly CardUid[] | null };

export function answersAt(game: Game, run: RunState, r: Json | null, stop: MapStop, choice: Omit<Choice, "act">): AnswerView[] {
  return choice.answers.map(answer => {
    const burn = answer.does.find(change => change.do === "burn");
    const { not, does } = comesTo(game, run, r, stop, answer);
    return {
      id: answer.id, says: answer.says, not,
      lines: does.flatMap(change => told(game, run, r, stop, change)),
      burns: burn === undefined ? null : burnable(game, run, burn.good === true).map(card => card.uid),
    };
  });
}

/** Who a fight begins with, each name once. */
export const foesOf = (game: Game, id: CaseId): string[] => [...new Set(caseDef(game.content, id).enemies.map((slot) => enemyDef(game.content, slot.enemy).name))];

/** Who waits at a fight the run knows of, and who comes after them: "Barnacle, then Wax Acolyte". The beacon's always, by the name of the fight where they are several, and the others by the lantern's light; null at any other stop. */
export function waitingAt(game: Game, run: RunState, r: Json | null, stop: MapStop): string | null {
  const id = stop.kind === LAST_STOP ? bossCase(game, run) : run.map!.taken.includes(stop.id) || sees(game, run, r, stop) ? caseAt(run.map!, stop) : null;
  return id === null ? null : roomSaid(game, id, run.difficulty, stop.kind === LAST_STOP);
}

/** A fight by who stands in it, and who comes after them; the beacon's by its own name where they are several. */
function roomSaid(game: Game, id: CaseId, difficulty: Difficulty, beacon: boolean): string {
  if (beacon && caseDef(game.content, id).enemies.length > 1) return caseDef(game.content, id).name;
  const named = (foes: readonly EnemyId[]): string => list([...new Set(foes)].map((foe) => {
    const n = foes.filter((x) => x === foe).length, { name } = enemyDef(game.content, foe);
    return n === 1 ? name : `${n} ${pluralOf(name)}`;
  }));
  const then = (roomOn(caseDef(game.content, id), difficulty)?.then ?? []).flatMap((rise) => ("held" in rise ? rise.held : rise));
  return [named(caseDef(game.content, id).enemies.map((slot) => slot.enemy)), ...(then.length === 0 ? [] : [`then ${named(then)}`])].join(", ");
}

/**
 * The Flame an ambush gives its foes, on top of what an answer left waiting for them: the greater of the two, not both.
 * Four from Slack Water and four from an ambush struck for 65 on turn 1, against 70 most health (a guest, 2026-12-22).
 */
const ambushFlame = (act: ActNo, waiting: readonly Waiting[]): number => Math.max(0, AMBUSH_FLAME[act] - waiting.reduce((n, omen) => n + (omen.foes?.flame ?? 0), 0));
/** An answer's Flame waits for the next fights, so only a stop you can go to now is sure to meet it. */
function ambushWords(run: RunState, r: Json | null, stop: MapStop): string {
  const n = ambushFlame(run.act, nextTo(run, stop) ? roadIn(r).omens.filter((omen) => omen.fights !== "beacon") : []);
  return n === 0 ? "no Flame on top of what waits already" : `${FIRST} at least ${AMBUSH_FLAME[run.act]} Flame`;
}

/** Whether the run could go there now. */
const nextTo = (run: RunState, stop: MapStop): boolean => (stopAt(run.map!)?.to ?? rowOf(run.map!, 0).map((s) => s.id)).includes(stop.id);
/**
 * What the fight at a stop strikes with on its first turn, read from the fight itself, begun on a copy of the run: a guest
 * at 6 health chose a window that opens with 26, and could not have known (2026-12-22). And the health that waits there,
 * with those who come after: the hard fights of Act 2 ended 51 of the 62 beginners who sailed to one (2026-12-24).
 */
function opensWith(game: Game, run: RunState, stop: MapStop): string {
  const id = stop.kind === LAST_STOP ? bossCase(game, run) : caseAt(run.map!, stop)!;
  // A day is its row's, and foes grow with the days. Regression (a reader of the text, 2026-12-25): from a cove, before the rest that ends its day, 99 health was told and 110 stood there.
  // The beacon's is told from the act's first day on, for a rest or an upgrade is chosen by it (a new player, 2026-12-27); what waits for the fights before it is spent by then.
  const { wick, ...others } = run.mech ?? {}, road = roadIn(wick), waits = nextTo(run, stop) ? road.omens : road.omens.filter((omen) => omen.fights === "beacon");
  const state = cloneState({ schema: SCHEMA, contentHash: "", run: { ...run, day: Math.max(run.day, stop.row + 1), map: { ...run.map!, at: stop.id }, ...(wick == null ? {} : { mech: { ...others, wick: { ...(wick as object), road: { ...road, omens: waits } } as unknown as Json } }) }, screen: { screen: "board" } });
  const at = { game, state, log: createLog(false) };
  startEncounter(at, { caseId: id, soured: false, street: null });
  const es = encSim(at), { least, most } = firstBlows(es);
  // Told apart, as "220 health" was 160, and 60 for one who gets up again (a new player, 2026-12-27).
  const then = healthToCome(es);
  return `${es.enc.enemies.reduce((n, e) => n + e.hp, 0)} health${then === 0 ? "" : `, then ${then}`}; ` + (most === 0 ? "no damage on turn 1" : `${least === most ? most : `${least} to ${most}`} damage on turn 1`);
}

/** What the card or the relic of a line does: on the chart it has no face to point at. */
function ruleOf(game: Game, run: RunState, { relic, card }: Told): string[] {
  if (relic !== undefined) {
    const def = relicDef(game.content, relicId(relic));
    return [`${def.name}: ${relicText({ game, combat: null }, def)}`];
  }
  if (card === undefined) return [];
  const def = cardDef(game.content, cardId(card.id));
  return [`${def.name}${card.tier > 0 ? "+" : ""}: ${cardTextAt({ game, combat: null, relics: run.relics }, def, card.tier)}`];
}

/** What a stop asks, for the chart's page: its name, its answers one to a line, with what stands in the way of one, and what the things they give do; at a fight, who waits there. */
export const stands: NonNullable<HubActs<Lantern>["stands"]> = (game, run, r, stop) => {
  const choice = choiceAt(run, r, stop);
  if (choice === null) {
    const foes = waitingAt(game, run, r, stop);
    if (foes === null && stop.kind !== "ambush") return null;
    return { ...(foes === null ? {} : { name: foes }), says: [stop.kind === "ambush" ? ambushWords(run, r, stop) : "", foes === null || (stop.kind !== LAST_STOP && !nextTo(run, stop)) ? "" : opensWith(game, run, stop)].filter((x) => x !== "").join("; ") };
  }
  const answers = answersAt(game, run, r, stop, choice);
  const lines = answers.map(answer => `${answer.says}: ${answer.lines.map(line => line.text).join(". ")}.${answer.not === null ? "" : ` Not now: ${answer.not}.`}`);
  const says = [...lines, ...new Set(answers.flatMap(answer => answer.lines.flatMap(line => ruleOf(game, run, line))))].join("\n");
  return { name: choice.name, says };
};

// ---- giving it ---------------------------------------------------------------------------------------------------

/**
 * About what a change is worth to this run, in health: the order the acts are listed in, for the test players, which take
 * the first. Draft weights.
 */
function worth(game: Game, run: RunState, r: Json | null, stop: MapStop, change: Change, burned: CardInstance | null): number {
  const lit = litIn(r);
  const kept = (n: number): number => (n === 0 ? 0 : 6 + 2 * Math.min(8, n));
  const thin = run.hp * 2 <= run.maxHp ? 1.6 : 1;
  switch (change.do) {
    case "gold": return change.n * 2;
    case "allGold": return -run.gold * 2;
    case "health": return change.n === "all" ? (run.maxHp - run.hp) * thin : change.n < 0 ? change.n * thin : Math.min(change.n, run.maxHp - run.hp) * thin;
    case "mostHealth": return change.n * 1.1;
    case "lantern": return lit === 0 ? kept(1) + 3 * (change.n - 1) : 3 * change.n;
    case "lanternOut": return -(paidToKeep(game, run) === null ? kept(lit) : paidToKeep(game, run)! * 2) + (change.goldEach ?? 0) * lit * 2;
    case "card": return change.rarity === "rare" ? 13 : comesBetter(game, run, lit, change) ? 11 : 7;
    case "relic": return 18;
    case "soot": return change.n * -5;
    case "burn": return burned === null ? 0 : isJunk(game, burned) ? 9 : game.content.cards[burned.card]!.rarity === "starter" ? 7 - 4 * burned.tier : GOOD.includes(game.content.cards[burned.card]!.rarity) ? -7 : 0;
    case "better":
    case "everyBetter": return bettered(game, run, stop, change).length * 5;
    case "sail": return 3;
    case "later": return 8;
    case "omen": {
      const { fights, foes = {}, you = {} } = change.omen;
      const n = fights === "beacon" ? 1 : fights;
      return n * ((foes.bleeding ?? 0) * 0.7 - (foes.flame ?? 0) * 2 + (you.flame ?? 0) * 1.5 + (you.energy ?? 0) * 6 + (you.draw ?? 0) * 3);
    }
  }
}

const ON = "on";
const payloadOf = (answer: string, card?: CardUid): string => (card === undefined ? answer : `${answer}:${card}`);

/**
 * The acts at the stop the run stands on, best first: each answer that can be given, once for each card it may burn, and
 * sailing on, which gives nothing. A wreck has nothing to sail past. Regression (three first players, 2026-12-22): at the
 * Hermit, the Little Ones and the Ferry's Wake every answer had a price, and there was no way to say no.
 */
export function menu(game: Game, run: RunState, r: Json | null): HubOffer[] {
  const here = choiceHere(run, r);
  if (here === null) {
    const { gold, hp } = bedOf(run, restHealOf(game, run)), stop = run.map === undefined ? null : stopAt(run.map);
    const slept = roadIn(r).done.some(d => d.act === run.act && d.stop === stop?.id && d.choice === BEDDED);
    // The bots pay for a whole night, and only for one.
    return choosingAt(game, run) !== null && hp > 0 && !slept && economyValue(game, run, "noRest") === 0
      ? [{ payload: BEDDED, name: "A warm bed", price: buttons(gold), gives: `heals ${hp}, and the cove's choice is still yours`, leave: { worth: hp >= Math.floor(run.maxHp * 0.25) ? 1 : 0 } }]
      : [];
  }
  const { stop, choice } = here;
  const offers = answersAt(game, run, r, stop, choice).flatMap((view, i) => {
    if (view.not !== null) return [];
    const { does } = comesTo(game, run, r, stop, choice.answers[i]!);
    // A wreck's two relics are taken in the same words, so each is named.
    const alike = choice.answers.filter(answer => answer.says === view.says).length > 1;
    const relic = alike ? view.lines.find(line => line.relic !== undefined)?.relic : undefined;
    const called = `${choice.name}: ${view.says}${relic === undefined ? "" : `, ${relicDef(game.content, relicId(relic)).name}`}`;
    const say = (cost: boolean): string => view.lines.filter(line => line.cost === cost).map(line => line.text).join(", ") || "nothing";
    const offer = (card: CardInstance | null) => ({
      worth: does.reduce((sum, change) => sum + worth(game, run, r, stop, change, card), 0),
      offer: { payload: payloadOf(view.id, card?.uid), name: `${called}${card === null ? "" : ` (burn ${game.content.cards[card.card]!.name}${card.tier > 0 ? "+" : ""})`}`, price: say(true), gives: say(false), forced: true as const },
    });
    return view.burns === null ? [offer(null)] : view.burns.map(uid => offer(run.deck[uid]!));
  });
  if (offers.length === 0 || choice.id !== wreck.id) offers.push({ worth: 0, offer: { payload: ON, name: `${choice.name}: Sail on`, price: "nothing", gives: "nothing", forced: true } });
  return offers.sort((a, b) => b.worth - a.worth).map(o => o.offer);
}

/** At a shop, a light out of the lantern for money. The test players leave it: what a light is worth to a run is not in their sums. */
function sale(run: RunState, r: Json | null): HubOffer[] {
  const got = saleOf(run, r);
  return got === null ? [] : [{ payload: SOLD, name: "Sell a light", price: got.flame[1] === 0 ? "your lantern goes out" : `your next fight starts with ${got.flame[1]} Flame, not ${got.flame[0]}`, gives: buttons(got.gold), leave: { worth: 0 } }];
}

/** The lantern set to a number of fights in a row. */
const lanternTo = (r: Lantern, lit: number): Lantern => ({ ...r, lit, last: lit > r.lit ? "lit" : "out" });

/** `lit`: the lights in the lantern as the answer was given, whatever the changes before this one did to it. */
function give(sim: Sim, r: Lantern, lit: number, stop: MapStop, name: string, change: Change, burned: CardUid | null): Lantern {
  const { game } = sim;
  const run = sim.state.run;
  switch (change.do) {
    case "gold": gainGold(sim, change.n); return r;
    case "allGold": gainGold(sim, -run.gold); return r;
    case "health":
      if (change.n === "all" || change.n > 0) { healRun(sim, change.n === "all" ? run.maxHp : change.n); return r; }
      run.hp += change.n;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: change.n, after: run.hp, cause: "damage" });
      return r;
    case "mostHealth":
      if (change.n < 0) lowerMostHealth(sim, -change.n);
      else raiseMostHealth(sim, change.n);
      return r;
    case "lantern": {
      // Its first fight in a row is the light itself; what is over burns in the next fight alone, or one answer would pay in every fight of a long streak.
      const next = r.lit === 0 ? lanternTo(r, 1) : r;
      const flame = flameOf(r.lit + change.n, game) - flameOf(next.lit, game);
      return flame === 0 ? next : { ...next, road: { ...roadIn(next), omens: [...roadIn(next).omens, { fights: 1, you: { flame }, from: name, act: run.act }] } };
    }
    case "lanternOut": {
      const fee = paidToKeep(game, run);
      if (change.goldEach !== undefined) gainGold(sim, change.goldEach * r.lit);
      if (fee === null) return lanternTo(r, 0);
      gainGold(sim, -fee);
      return r;
    }
    case "card": addCard(sim, cardGiven(game, run, stop, change).id, comesBetter(game, run, lit, change) ? 1 : 0); return r;
    case "relic": giveRelic(sim, relicGiven(game, run, stop, change)!); return r;
    case "soot": for (let i = 0; i < change.n; i++) addCard(sim, cardKey("soot"), 0); return r;
    case "burn": delete run.deck[burned!]; sim.log.emit({ e: "cardRemoved", card: burned! }); return r;
    case "better":
    case "everyBetter": for (const card of bettered(game, run, stop, change)) raiseTier(sim, card.uid); return r;
    case "sail": {
      const map = run.map!;
      const all = rowOf(map, stop.row + 1).map(s => s.id);
      run.map = { ...map, stops: map.stops.map(s => (s.id === stop.id ? { ...s, to: all } : s)) };
      return r;
    }
    case "later": return r;
    case "omen": return { ...r, road: { ...roadIn(r), omens: [...roadIn(r).omens, { ...change.omen, from: name, act: run.act }] } };
  }
}

/** Puts a card in the deck for good, and says so: the page and the player learn of it from the event alone. */
export function addCard(sim: Sim, card: CardDef["id"], tier: number): void {
  const uid = createCard(sim.state.run, card, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
}

/** Gives one answer the menu listed: what it does, in the order the page says it. */
export function apply(sim: Sim, r: Json | null, payload: string): Lantern {
  const run = sim.state.run;
  if (payload === SOLD) {
    const got = saleOf(run, r);
    if (got === null || sim.state.screen.screen !== "fence") throw new Error("no light to sell here");
    gainGold(sim, got.gold);
    // Nothing keeps it lit: with the Lamplighter's Fee a shop would buy the same light for ever.
    return { ...(r as Lantern), lit: litIn(r) - 1, last: litIn(r) > 1 ? "kept" : "out", road: { ...roadIn(r), seen: shown(run, r), sold: (roadIn(r).sold ?? 0) + 1 } };
  }
  const here = choiceHere(run, r);
  if (here === null && payload === BEDDED && menu(sim.game, run, r).length > 0) {
    const { gold, hp } = bedOf(run, restHealOf(sim.game, run));
    gainGold(sim, -gold);
    healRun(sim, hp);
    const next = litByRest(sim.game, run, r as Lantern), road = roadIn(next);
    return { ...next, road: { ...road, done: [...road.done, { act: run.act, stop: stopAt(run.map!)!.id, choice: BEDDED, answer: BEDDED }] } };
  }
  if (here === null || !menu(sim.game, run, r).some(offer => offer.payload === payload)) throw new Error(`nothing here takes ${payload}`);
  const { stop, choice } = here;
  const [id, uid] = payload.split(":");
  const answer: Answer | undefined = choice.answers.find(a => a.id === id);
  const burned = uid === undefined ? null : Object.values(run.deck).find(card => String(card.uid) === uid)!.uid;
  const seen = shown(run, r);
  const does = answer === undefined ? [] : comesTo(sim.game, run, r, stop, answer).does;
  let next: Lantern = { ...(r as Lantern) };
  for (const change of does) next = give(sim, next, litIn(r), stop, choice.name, change, burned);
  const road = roadIn(next);
  if (stop.kind === "dark") run.asked = [...(run.asked ?? []), choice.id];
  return { ...next, road: { ...road, seen, best: Math.max(road.best, next.lit), done: [...road.done, { act: run.act, stop: stop.id, choice: choice.id, answer: id!, ...(does.some(change => change.do === "sail") ? { ways: stop.to } : {}) }] } };
}

/** What the lantern has shown by now, kept before its light changes. */
const shown = (run: RunState, r: Json | null): Road["seen"] => ({ act: run.act, row: lightRow(run, r) });

/** What the lantern does for the way ahead: how many rows it shows now; whether a relic keeps it from ever staying lit; and whether, dark, it takes a card of the next first hand. */
export function lightOf(game: Game, run: RunState, r: Json | null): { readonly reach: number; readonly never: boolean; /** The lantern holds one light and no more. */ readonly one: boolean; readonly short: boolean } {
  const boss = run.map !== undefined && stopAt(run.map)?.kind === LAST_STOP;
  return { reach: reachOf(litIn(r)), never: heldRule(game, run, "neverLit") !== null, one: heldRule(game, run, "star") !== null, short: shortHand(game, run, roadIn(r).omens.filter((o) => o.fights !== "beacon" || boss)) };
}

/** The stops that can still be come to. */
function stopsAhead(map: MapState): readonly MapStop[] {
  const on = new Set(stopAt(map)?.to ?? rowOf(map, 0).map((s) => s.id));
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) if (on.has(s.id)) for (const to of s.to) on.add(to);
  return map.stops.filter((s) => on.has(s.id));
}
/** What the chart's page has beside the stops, for whoever reads the map as text: what a rest heals in this cove, what the lantern shows and what its dark costs, and what would show who waits. */
function owes(game: Game, run: RunState, r: Json | null): string[] {
  const { map } = run;
  if (map === undefined) return [];
  const ahead = stopsAhead(map), here = choosingAt(game, run), light = lightSaid({ lit: litIn(r), act: run.act, road: lightOf(game, run, r), dark: ahead.some((s) => s.kind === "dark" || s.kind === "ambush"), all: lightRow(run, r) >= map.stops.at(-1)!.row - 1 });
  return [
    ...(here === null ? [] : [`Rest: ${restSaid({ rest: here.includes("rest") ? "rest" : null, heals: restHealOf(game, run), hp: run.hp, most: run.maxHp })}.`]),
    ...(light === null ? [] : [`${light.title}: ${light.line}`]),
    ...(ahead.some((s) => (s.kind === "fight" || s.kind === "hard") && waitingAt(game, run, r, s) === null) ? [`Fight: ${WHO_WAITS}`] : []),
  ];
}

export const hub: HubActs<Lantern> = { owes, menu: (game, run, r, at) => (at?.screen === "fence" ? sale(run, r) : at !== undefined && at.screen !== "board" ? [] : menu(game, run, r)), apply, stands, atFence: true };

// ---- in the fights ahead -----------------------------------------------------------------------------------------

export const atBeacon = (es: EncSim): boolean => caseDef(es.game.content, es.enc.caseId).tier === "boss";

/**
 * Flame an answer leaves for foes passes over a boss and waits for the fight after. Regression (a reading, 2026-12-23): the
 * Harbour Cat's 3 went to the Harbour Master, who strikes eight times a turn, and 3 of the 5 runs that met him so died of it,
 * from over 60 health and within three turns. What names its boss (`fights: "beacon"`) says on the page whom it is for.
 */
const sparesBosses = ({ fights, foes }: Pick<Omen, "fights" | "foes">): boolean => fights !== "beacon" && foes?.flame !== undefined;

/** What of the road waits in this fight: what earlier answers left, and an ambush's own start. */
export function waitingIn(es: EncSim, r: Json | null): readonly Waiting[] {
  const { map, act } = es.run;
  const left = roadIn(r).omens.filter(omen => (atBeacon(es) ? (omen.fights === "beacon" ? omen.act === act : !sparesBosses(omen)) : omen.fights !== "beacon"));
  const flame = map === undefined || stopAt(map)?.kind !== "ambush" ? 0 : ambushFlame(act, left);
  return flame === 0 ? left : [...left, { fights: 1, foes: { flame }, from: AMBUSH, act }];
}

/** Turn 1, before the draw: what was left waiting lands on each foe, and on Pip. */
export function openFight(es: EncSim, waiting: readonly Waiting[]): void {
  for (const { foes = {}, you = {}, from } of waiting) {
    const lay = (status: "bleeding" | "grit", n: number | undefined, on: EnemyUid | null) => {
      if (n !== undefined) applyStatus(es, on === null ? { unit: "player" } : { unit: "enemy", uid: on }, status, n, { source: { src: "case" }, target: on, subject: null, paired: false });
    };
    const each = [foes.bleeding === undefined ? null : `${foes.bleeding} Bleeding`, foes.flame === undefined ? null : `${foes.flame} more Flame`].filter(x => x !== null);
    if (each.length > 0) emitMech(es, "wick", "omen", 0, () => `${from}: each foe starts with ${each.join(" and ")}.`);
    if (you.flame !== undefined) emitMech(es, "wick", "omen", you.flame, () => `${from}: you start with ${you.flame} Flame.`);
    for (const foe of es.enc.enemies) { lay("bleeding", foes.bleeding, foe.uid); lay("grit", foes.flame, foe.uid); }
    lay("grit", you.flame, null);
    drive(es);
  }
}

/** Turn 1's draw and energy, by what was left waiting. */
export const drawBy = (waiting: readonly Waiting[]): number => waiting.reduce((sum, omen) => sum + (omen.you?.draw ?? 0), 0);
export const energyBy = (waiting: readonly Waiting[]): number => waiting.reduce((sum, omen) => sum + (omen.you?.energy ?? 0), 0);

/**
 * The road as a fight closes, the lantern's new count known: what waited in it is spent, what was seen is kept, and a beacon's act is drawn into the way.
 * `flame`: under Stolen Light, the Flame a win leaves for the next one.
 */
export function closeFight(es: EncSim, r: Json | null, litNow: number, flame = 0): Road {
  const run = es.run;
  const road = roadIn(r);
  const spent = new Set(waitingIn(es, r));
  const omens = road.omens.flatMap(omen => (!spent.has(omen) ? [omen] : typeof omen.fights === "number" && omen.fights > 1 ? [{ ...omen, fights: omen.fights - 1 }] : []));
  if (flame > 0) omens.push({ fights: 1, you: { flame }, from: "Stolen Light", act: run.act });
  const map = run.map;
  const way = map !== undefined && atBeacon(es) && es.enc.outcome === "victory" ? [...road.way.filter(w => w.act !== map.act), { act: map.act, stops: wayOf(map) }] : road.way;
  return { ...road, seen: shown(run, r), omens, way, best: Math.max(road.best, litNow) };
}

/** The stops a run went through on an act's chart, in order. */
export const wayOf = (map: Pick<MapState, "stops" | "taken">): Passed[] =>
  map.taken.flatMap(id => { const s = map.stops.find(x => x.id === id); return s === undefined ? [] : [{ kind: s.kind, row: s.row, col: s.col }]; });

/**
 * What waits ahead, in a few words beside the lantern's. The Flame of the next fight is said whole, the lantern's with it: an answer promised
 * "start your next fight with 3 Flame", and the chart then said "1 more Flame" (a stranger, 2026-12-23). A relic's own is not in it, so it does not say what the fight starts with. `fight`: one is on, at the beacon or before it, and what is spent as it ends is of this fight.
 */
export const carriedWords = (r: Json | null, fight: "beacon" | "before" | null = null, game?: Game, run?: RunState): string[] => carried(r, fight, game, run).map((c) => c.text);
/** The cards an Oilskin Bag holds for the next fight, by name, in the order they are drawn: those that are still in the deck. */
export const baggedIn = (game: Game, run: RunState): readonly string[] =>
  (heldRule(game, run, "bag") === null ? [] : (run.mech?.["wick"] as Lantern | undefined)?.bag ?? []).flatMap((uid) => { const c = run.deck[uid]; return c === undefined ? [] : [kindSaid(game, c.card, c.tier)]; });
const startFlames = (r: Json | null): readonly Waiting[] => roadIn(r).omens.filter((omen) => omen.fights === 1 && omen.you?.flame !== undefined);
/** The Flame the next fight starts with, by the lantern and by what was left for it, between two fights. */
export const startsWith = (r: Json | null, game?: Game): number => flameOf(litIn(r), game) + startFlames(r).reduce((sum, omen) => sum + omen.you!.flame!, 0);
/**
 * The same with all that waits for that fight and `lit` lights in the lantern: what is for a few fights, and what is for the
 * beacon where every way on from `at` leads there. Regression (a reader of the text, 2026-12-25): a shop said "2 Flame, not
 * 3" of a light, by the lantern alone, and the fight began with 4.
 */
export function nextFlame(run: RunState, r: Json | null, lit: number, at: MapStop | null = run.map === undefined ? null : stopAt(run.map)): number {
  const ways = at?.to ?? [], beacon = ways.length > 0 && ways.every((id) => run.map!.stops.find((s) => s.id === id)?.kind === LAST_STOP);
  return flameOf(lit) + roadIn(r).omens.reduce((n, { fights, act, you }) => n + (fights !== "beacon" || (beacon && act === run.act) ? you?.flame ?? 0 : 0), 0);
}
/** The same with its signs. */
export function carried(r: Json | null, fight: "beacon" | "before" | null = null, game?: Game, run?: RunState): { readonly text: string; readonly sums: readonly Sum[]; readonly bad: boolean }[] {
  const when = (omen: Waiting): string => {
    const { fights } = omen, aside = sparesBosses(omen) ? ", bosses aside" : "";
    if (fights === "beacon") return fight === "beacon" ? "this fight" : "at the beacon";
    if (fight === null || (fight === "beacon" && aside !== "")) return `${fights === 1 ? "next fight" : `next ${fights} fights`}${aside}`;
    return fights === 1 ? "this fight" : `this fight and the next${fights === 2 ? "" : ` ${fights - 1}`}`;
  };
  const starts = fight === null ? startFlames(r) : [], whole = startsWith(r, game);
  const bagged = fight !== null || game === undefined || run === undefined ? [] : baggedIn(game, run);
  const bag = bagged.length === 0 ? [] : [{ text: `next fight: you draw ${list(bagged)} first`, sums: [["fights"], ["draw", `${bagged.length}`]] as const, bad: false }];
  return [...bag, ...roadIn(r).omens.flatMap((omen) => {
    const { foes = {}, you = {} } = omen, start = starts.indexOf(omen);
    const parts = [
      foes.bleeding === undefined ? null : `foes there from the start have ${foes.bleeding} Bleeding`, foes.flame === undefined ? null : `foes there from the start have ${foes.flame} more Flame`,
      you.flame === undefined || start > 0 ? null : start === 0 ? `${whole} Flame for you${litIn(r) > 0 ? ", the lantern's with it" : ""}` : `you start with ${you.flame} more Flame`, you.energy === undefined ? null : `${you.energy} more energy`,
      you.draw === undefined ? null : `${Math.abs(you.draw)} ${you.draw < 0 ? "fewer" : "more"} ${cards(Math.abs(you.draw))} on turn 1`,
    ].filter(x => x !== null);
    const sums: Sum[] = [
      ...(foes.bleeding === undefined && foes.flame === undefined ? [] : [["foe"] as const]), ...(foes.bleeding === undefined ? [] : [["bleeding", `${foes.bleeding}`] as const]), ...(foes.flame === undefined ? [] : [["flame", signed(foes.flame)] as const]),
      ...(you.flame === undefined || start > 0 ? [] : [["flame", signed(start === 0 ? whole : you.flame)] as const]), ...(you.energy === undefined ? [] : [["energy", signed(you.energy)] as const]), ...(you.draw === undefined ? [] : [["draw", signed(you.draw)] as const]),
    ];
    return parts.length === 0 ? [] : [{ text: `${when(omen)}: ${parts.join(", ")}`, sums: whose(omen, sums), bad: foes.flame !== undefined || (you.draw ?? 0) < 0 }];
  })];
}
