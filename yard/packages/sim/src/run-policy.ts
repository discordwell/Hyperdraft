// The run policy: every decision outside an encounter (auto-balance rec 2, P4's
// cheap first form). Each legal action is scored as a weighted sum of its
// features (policy.ts), read from the Observation and the content's data
// (public: the wiki prints every card), never the state. The weights and the
// play rates are a table that `pnpm sim:fit` fits to lookahead labels and
// writes to policy/run-policy.json, which the bots load on the game it was
// fitted on (own-table.ts says what they load on another); `--policy PATH`
// loads another, `--run name=N` overrides one weight.
//
// Variants (auto-balance rec 2): `archetype` prefers one symbol's cards;
// `line` prefers one line's cards, or keeps the deck's lines even (the doubled
// pool's measure (c)); `omit` never takes a named card or relic; `prefer`
// always takes it when offered (and affordable at the Fence).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Game, HubHeal, Observation, Sym } from "@yard/core";
import { facesTaken, relicsOffered } from "@yard/core";
import TABLE from "../policy/run-policy.json" with { type: "json" };
import type { Features, PlayRates, PolicyTable, RunPolicy, RunWeights } from "./policy.ts";
import { STOP_ACT, cardFeatures, deckOf, deckShares, dot, healActFeatures, optionFeatures, ratesIn, workFeatures } from "./policy.ts";
import { mixString } from "./model.ts";
import { deckPolicy, usesDeckEngine } from "./deck-policy.ts";
import { runPolicyFor } from "./own-table.ts";


/** The table the bots play by default on the game it was fitted on, as the last `pnpm sim:fit` wrote it. */
export const RUN_TABLE: PolicyTable = TABLE as PolicyTable;
export const RUN_WEIGHTS: RunWeights = RUN_TABLE.weights;
export const RUN_POLICY: RunPolicy = { weights: RUN_TABLE.weights, rates: RUN_TABLE.rates, deckOverrides: {}, ...(RUN_TABLE.readsDeck === true ? { readsDeck: true } : {}) };

/**
 * The weights the fit pulls toward where its labels say little (so a feature
 * no label touched keeps a sensible value), set to reproduce the scorer this
 * table replaced (RUN_WEIGHTS of 2026-12-03, whose card worth was eval.ts
 * faceWorth times 0.875). Units are HP: a label is HP lost over the act.
 */
export const PRIOR_WEIGHTS: RunWeights = {
  // What a card does (faceWorth's per-unit values times 0.875).
  dmg: 0.875, selfDmg: -0.875, block: 0.7875, draw: 2.625, scry: 0.875, energy: 3.5, debuff: 2.625, selfDebuff: -2.625,
  grit: 3.5, enemyGrit: -3.5, intent: 5.25, fill: 3.5, fillOptional: 3.5, spend: 3.5, heal: 0.875, gold: 0.02, drink: -1.3125,
  misc: 0.875, cost: -2.1875, exhaust: 0, habit: 2, sym: 0.6328, wild: 1.2656, symFit: 3.1641, junk: -20,
  // Taking, buying and removing.
  take: -2, takeDeck: -0.4, takeDay: 0, buyCard: -6.75, buyRelic: 0, removeCard: 3, price: -0.06, unknown: -100,
  // The board.
  follow: 5, followHint: 2.1875, followExpiring: 1, followSoured: -3, elite: 3, eliteDay: 0, caseHp: 0,
  // What an elite's fight risks (policy.ts eliteRisk; game2-players, 2026-12-04), in the labels' units: a death costs the
  // labels 100 and the HP going in (fit.ts), so about 130 at the HP a run takes an elite with; each 10 HP it costs, 10.
  eliteDeath: -130, eliteCost: -10,
  restBase: 0.0938, rest: 63.2813, restLow: 0, study: 6, studyDay: 0, studyNone: -60, fence: 0, urgency: 0, walk: 0,
  // Archetype-forced decks (not fitted): per home symbol on a card, and for a card with none. A line arm (`--line`)
  // reads its own (LINE_WEIGHTS).
  home: 5, off: -6,
};

/**
 * A line arm's weights (lineBonus), laid over its table's by botOptions, and set with `--run` (`--run off=-1000 --run
 * neutral=-1000` is mono): `home` for a card of its line and `off` for another line's, `neutral` for a card of no line,
 * `even` per card a card's line is under the deck's mean line. Kept out of the tables, whose names a frozen expert pins
 * (content-anchor's anchor.test.ts).
 *
 * Sized to the drafter's own scores at card rewards, not to runs won (greedy, dev[9300..9320), 2026-12-20): skipping
 * scores 0, and an offered card scores between -40 and 131 at eight offers in ten. Where a card of a line is offered,
 * the best other option leads it by more than 145 at one reward in ten, and the best neutral card or the skip by more
 * than 95 at one in twenty; so home 100 and off -100 take the line's card first: the Bruiser arm at 87 of 91 such
 * rewards, the Grifter's 113 of 120, the Legwork's 72 of 87 (the line the drafter prices lowest). At the archetype
 * arm's 5 and -6 the Bruiser arm took 57 of 108 and 12 of 20 runs drafted as the base did: measure (c) would have
 * read the base drafter against itself. Where no card of the line is offered, another line's best card leads the skip
 * and the best neutral card by 100 or more at about one reward in four: that card is the splash. `even` at home's
 * 100: a line one card above the others is passed as surely as the focus arm passes another line.
 */
export const LINE_WEIGHTS: RunWeights = { home: 100, off: -100, neutral: 0, even: 100 };

/** The play rates before any census (guesses from the rules' numbers); the fit measures them. */
export const PRIOR_RATES: PlayRates = {
  turns: 5,
  plays: 12,
  hooks: {
    turnStart: 5, turnEnd: 5, encounterStart: 1, cardDrawn: 25, cardDrawnPaired: 4, cardSpent: 9, "statusApplied.enemy": 3, "statusApplied.player": 2,
    hunch: 1, floor: 0.5, drinkPlayed: 0.3, cardMissed: 0.05, scried: 0.5, enemyDefeated: 2, playerStepFilled: 1.5, "playerStepFilled.optional": 0.2,
    caseClosed: 1, meterFull: 0.05,
  },
  counts: {
    windowSize: 1, drunk: 0.5, turn: 3, "differentSymbols.otherCards": 2.5, "differentSymbols.hand": 2.5, "differentSymbols.window": 1,
    differentStatusesOn: 1, statusStacks: 1, filledSteps: 1, enemies: 1.6, enemiesNamed: 1, energy: 1.5, playedThisTurn: 1, "playedThisTurn.drink": 0.1,
    pairedInHand: 1, exhausted: 0.5,
    // F3 (the doubled pool's plan): your Block where a card is played, a guess until the census counts it.
    block: 6,
  },
  cond: { paired: 0.35, targetDefeated: 0.3, meter: 0.2 },
  reach: [1, 1, 0.95, 0.8, 0.6, 0.45, 0.35, 0.25, 0.2, 0.15, 0.1, 0.08, 0.05],
};

/** Reads a table `pnpm sim:fit` wrote: a path, or the name of a table in policy/ ("prior" is policy/prior.json). */
export function loadTable(pathOrName: string): PolicyTable {
  const path = /^[\w-]+$/.test(pathOrName) ? fileURLToPath(new URL(`../policy/${pathOrName}.json`, import.meta.url)) : pathOrName;
  const t = JSON.parse(readFileSync(path, "utf8")) as PolicyTable;
  if (t.version !== 1 || typeof t.weights !== "object" || typeof t.rates !== "object") throw new Error(`${path} is not a run policy table`);
  return t;
}

export type RunVariant = {
  /** Archetype-forced: the symbol whose cards it prefers. */
  readonly archetype: Sym | null;
  /** Never takes these card or relic ids, and never follows these leads (tune-fights, 2026-12-06: one elite of two). */
  readonly omit: ReadonlySet<string>;
  /** Always takes these when offered, and follows these leads when they are open. */
  readonly prefer: ReadonlySet<string>;
  /** Study upgrades these first: card ids, or a card type ("attack"); absent or empty, the weights alone choose. */
  readonly upgradeFirst?: ReadonlySet<string>;
  /** A line arm (lineBonus): a line of the game (linesOf) whose cards it prefers, or EVEN_LINE. Absent: none. */
  readonly line?: string;
};

/** The line arm that keeps the deck's lines even: the line furthest under the deck's mean first. */
export const EVEN_LINE = "even";

export const NO_VARIANT: RunVariant = { archetype: null, omit: new Set(), prefer: new Set() };

/** Score added on the study screen to an upgrade `upgradeFirst` names, above every other upgrade (each 1000 plus a difference of a few points). */
const UPGRADE_FIRST = 500;

/** Score of the first act a module lists between fights: above any day's action, a preferred one's 1000 included. */
const HUB_FIRST = 2000;

/**
 * Whether this act of a module's between fights may be left, and its price for the cheap policy: its module says so of
 * all it offers (core `HubActs.leave`), or of this one alone (`HubOffer.leave`). Null for one that is to be taken, and
 * for an action that is no module's.
 */
export function hubLeave(game: Game, obs: Observation, legal: Observation["legal"][number]): { readonly worth: number } | null {
  const a = legal.action;
  if (a.t !== "mech") return null;
  const m = [game.rules.mechanics.defining, game.rules.mechanics.risk].find((x) => x !== undefined && x.id === a.id);
  const all = m?.hub?.leave;
  if (all !== undefined) return { worth: all.worth?.(game, a.payload) ?? 0 };
  const hub = "hub" in obs.screen ? obs.screen.hub : undefined;
  return hub?.find((h) => h.key === legal.key)?.leave ?? null;
}

/**
 * The legal acts of a module's that are among the choices of the stop the run stands on (core `HubOffer.instead`: a night
 * up at delve's bunk), in the module's order, best first: each is taken in place of the stop's rest and never beside it.
 */
export function stopActs(obs: Observation): Observation["legal"] {
  const own = new Set<string>(obs.screen.view === "board" ? (obs.screen.hub ?? []).flatMap((h) => (h.instead === true ? [h.key] : [])) : []);
  return own.size === 0 ? [] : obs.legal.filter((l) => own.has(l.key));
}

/** What an act in a rest's place heals and costs, where its module says it heals (core `HubOffer.heals`). */
export function healsAt(obs: Observation, legal: Observation["legal"][number]): HubHeal | null {
  return (obs.screen.view === "board" ? obs.screen.hub?.find((h) => h.key === legal.key)?.heals : undefined) ?? null;
}

/** What a module's offer says it is worth to this run (core `HubOffer.worth`), or undefined where it says nothing. */
export function offerWorth(obs: Observation, key: string): number | undefined {
  const s = obs.screen;
  return s.view === "encounter" || !("hub" in s) ? undefined : s.hub?.find((h) => h.key === key)?.worth;
}

/** A scored legal action. */
export type Scored = { readonly legal: Observation["legal"][number]; readonly score: number };

/**
 * The ids of the cards or the relic an action takes, buys or removes (a take with a partner brings two cards), or of the
 * lead it follows, or null. `gives`: the card of the deck a trade gives up for it.
 */
function itemOf(obs: Observation, a: Observation["legal"][number]["action"]): { ids: readonly string[]; card: boolean; removing: boolean; gives?: Observation["run"]["deck"][number] } | null {
  if (a.t === "takeCard") {
    const got = facesTaken(obs, a.card);
    return { ids: got.length === 0 ? [a.card] : got.map((c) => c.card), card: true, removing: false };
  }
  if (a.t === "buyCard") return { ids: [a.card], card: true, removing: false };
  if (a.t === "tradeCard") {
    const gives = obs.run.deck.find((d) => d.uid === a.give);
    return gives === undefined ? null : { ids: [a.card], card: true, removing: false, gives };
  }
  if (a.t === "follow") return { ids: [a.lead], card: false, removing: false };
  if (a.t === "takeRelic" || a.t === "buyRelic") return { ids: [a.relic], card: false, removing: false };
  if (a.t === "removeCard") {
    const c = obs.run.deck.find((d) => d.uid === a.card);
    return c === undefined ? null : { ids: [c.card], card: true, removing: true };
  }
  return null;
}

/** The weight of having `held` in the deck when `card` is offered: a card's worth in the deck it joins, past its own. */
export const withKey = (held: string, card: string): string => `with.${held}.${card}`;

/**
 * What the deck adds to the worth of the cards a take brings (2026-12-22; LN467, brief 5.81: a card is worth what it is
 * worth in the deck it joins): for each, the `withKey` weight of every different card held, once each. A card and its
 * partner (core `RewardOffer`) join one after the other, so the second is read with the first held. A table without such
 * weights scores as before. `less`: the card a trade gives up, so it is not held; what it was worth beside the rest is
 * lost with it.
 */
function deckWorth(w: RunWeights, obs: Observation, cards: readonly string[], less?: Observation["run"]["deck"][number]): number {
  const held = new Set<string>(obs.run.deck.filter((c) => c !== less).map((c) => c.card));
  let v = 0;
  if (less !== undefined) for (const h of held) v -= w[withKey(h, less.card)] ?? 0;
  for (const card of cards) {
    for (const h of held) v += w[withKey(h, card)] ?? 0;
    held.add(card);
  }
  return v;
}

/** Every legal action outside an encounter, scored; the policy takes the best. */
export function scoreRunActions(game: Game, obs: Observation, policy: RunPolicy = runPolicyFor(game), v: RunVariant = NO_VARIANT): Scored[] {
  const strategic = policy.deckOverrides !== undefined && (obs.screen.view === "reward" || obs.screen.view === "fence" || obs.screen.view === "study")
    && usesDeckEngine(game);
  const p = strategic ? deckPolicy(game, obs, { weights: PRIOR_WEIGHTS, rates: PRIOR_RATES }) : policy;
  const w = strategic ? { ...p.weights, ...policy.deckOverrides } : p.weights;
  if (obs.screen.view === "study") {
    const { costs } = obs.screen;
    // Every upgrade adds numbers, so the best difference is taken; finishing scores below any upgrade. Each is priced in
    // the deck the run holds (policy.ts deckRates).
    const shares = deckShares(obs);
    const rates = ratesIn(game, p, deckOf(obs), obs.run.relics.map((r) => r.relic));
    return obs.legal.map((legal) => {
      const a = legal.action;
      // Work a prize or a case paid: the card it does most for, and none where it would do harm.
      if (a.t === "removeCard" || a.t === "copyCard") {
        const on = obs.run.deck.find((c) => c.uid === a.card);
        const x = on === undefined ? null : workFeatures(game, obs, a.t === "removeCard" ? "remove" : "copy", on, rates, shares, costs);
        return { legal, score: x === null ? -1 : dot(w, x) };
      }
      // A full kit leaves the piece whose symbol the deck shows least.
      if (a.t === "leavePiece") {
        const symbol = obs.screen.view === "study" ? obs.screen.pieces?.find((q) => q.kind === a.kind)?.symbol : undefined;
        return { legal, score: -obs.run.deck.filter((c) => c.symbols.some((s) => s === symbol)).length };
      }
      if (a.t !== "upgrade") return { legal, score: 0 };
      const card = obs.run.deck.find((c) => c.uid === a.card);
      if (card === undefined || card.type === "junk") return { legal, score: -1 };
      const diff = dot(w, cardFeatures(game, card.card, true, rates, shares)) - dot(w, cardFeatures(game, card.card, false, rates, shares));
      const first = v.upgradeFirst !== undefined && (v.upgradeFirst.has(card.card) || v.upgradeFirst.has(card.type));
      return { legal, score: 1000 + diff + (first ? UPGRADE_FIRST : 0) };
    });
  }
  // A module's act between fights (core mechanic.ts HubActs, X4b) costs no day, and its module lists only what can be
  // taken, best first: the first listed is taken before anything else, until the module lists none. A module whose
  // offers may be left (HubActs.leave; ask T3-hub-refuse) has an offer taken first only where its `worth` is above 0,
  // the best worth first; with no worth, none is taken here (the lookahead weighs them by its rollouts). So has a single
  // offer that may be left (HubOffer.leave), after what its module lists to be taken.
  // An act that is one of the stop's own choices (`stopActs`) is taken in place of its rest, so it is weighed against it:
  // one that heals as that rest, for what it heals and costs; of the others the module's first as a Study at that stop
  // (policy.ts `STOP_ACT`), the rest behind it in order.
  // An offer that carries its own worth to this run (core `HubOffer.worth`) is weighed by that. Where the module's acts are all
  // there is to do, at a stop that waits for its answer, the best of them is taken, whatever it is worth.
  const own = stopActs(obs);
  const must = obs.legal.every((l) => l.action.t === "mech");
  const hubFirst = obs.legal.findIndex((l) => l.action.t === "mech" && !own.includes(l) && hubLeave(game, obs, l) === null && offerWorth(obs, l.key) === undefined);
  return optionFeatures(game, obs, p).map(({ legal, x }) => {
    if (own.includes(legal)) {
      const heals = healsAt(obs, legal);
      return { legal, score: heals === null ? dot(w, STOP_ACT) - own.indexOf(legal) : dot(w, healActFeatures(obs.run, heals)) };
    }
    if (legal.action.t === "mech") {
      const said = offerWorth(obs, legal.key);
      const leave = hubLeave(game, obs, legal);
      if (leave === null && said === undefined) return { legal, score: legal === obs.legal[hubFirst] ? HUB_FIRST : 0 };
      const worth = said ?? leave?.worth ?? 0;
      if (worth <= 0 && !(must && said !== undefined)) return { legal, score: -1000 };
      return { legal, score: hubFirst === -1 ? HUB_FIRST + worth : HUB_FIRST / 2 };
    }
    const item = itemOf(obs, legal.action);
    const named = (of: ReadonlySet<string>): boolean => item !== null && item.ids.some((id) => of.has(id));
    let score = dot(w, strategic && legal.action.t === "takeCard" ? { ...x, take: item?.ids.length ?? 1 } : x);
    if (item !== null && !item.removing) {
      if (item.card) score += deckWorth(w, obs, item.ids, item.gives);
      const { archetype, line } = v;
      if (archetype !== null && item.card) score += item.ids.reduce((n, id) => n + archetypeBonus(game, id, archetype, w), 0);
      if (line !== undefined && item.card) score += item.ids.reduce((n, id) => n + lineBonus(game, id, line, obs.run.deck, w), 0);
      if (named(v.omit)) score = -1000;
      if (named(v.prefer)) score = 1000;
      if (item.gives !== undefined && v.prefer.has(item.gives.card)) score = -1000;
    }
    if (item !== null && item.removing && named(v.prefer)) score = -1000;
    if (v.archetype !== null && item !== null && !item.card && !named(v.omit) && !named(v.prefer) && item.ids.some((id) => relicText(obs, id).toLowerCase().includes(v.archetype!))) score += w["home"] ?? 0;
    return { legal, score };
  });
}

/** A relic's text as the screen offering it prints it. */
function relicText(obs: Observation, relic: string): string {
  const s = obs.screen;
  if (s.view === "reward") return relicsOffered(s.choice).find((o) => o.relic === relic)?.text ?? "";
  if (s.view === "fence") return s.relics.find((r) => r.relic === relic)?.text ?? "";
  return "";
}

const linesMemo = new WeakMap<Game, ReadonlyMap<string, Sym>>();

/**
 * A game's lines and each one's home symbol: the archetypes of its reward cards other than bridge, neutral, drink and
 * starter, each with the symbol its own cards show most (Her Mark's five decks: bruiser boot, legwork lens, grifter
 * lips, fixer key, scholar book).
 */
export function linesOf(game: Game): ReadonlyMap<string, Sym> {
  const known = linesMemo.get(game);
  if (known !== undefined) return known;
  const shown = new Map<string, Map<Sym, number>>();
  for (const d of Object.values(game.content.cards)) {
    if (d.type === "junk" || ["bridge", "neutral", "drink", "starter"].includes(d.archetype)) continue;
    if (d.rarity !== "common" && d.rarity !== "uncommon" && d.rarity !== "rare") continue;
    const by = shown.get(d.archetype) ?? new Map<Sym, number>();
    for (const s of d.symbols) if (s !== "wild") by.set(s, (by.get(s) ?? 0) + 1);
    shown.set(d.archetype, by);
  }
  const lines = new Map<string, Sym>();
  for (const [line, by] of [...shown.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const home = [...by.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    if (home !== undefined) lines.set(line, home[0]);
  }
  linesMemo.set(game, lines);
  return lines;
}

/** A card's share of each line: its own line whole; a bridge, each line whose home symbol it shows, in equal shares; any other card none. */
export function lineShares(game: Game, card: string): Readonly<Record<string, number>> {
  const d = game.content.cards[card as keyof typeof game.content.cards];
  if (d === undefined || d.type === "junk") return {};
  const lines = linesOf(game);
  if (lines.has(d.archetype)) return { [d.archetype]: 1 };
  if (d.archetype !== "bridge") return {};
  const shows: readonly string[] = d.symbols;
  const of = [...lines.entries()].filter(([, home]) => shows.includes(home)).map(([line]) => line);
  return Object.fromEntries(of.map((l) => [l, 1 / of.length]));
}

/**
 * What a line arm adds to taking or buying a card (the doubled pool's measure (c): does focus with a splash beat mono and an even mix). For a line:
 * `home` for the card's share of that line and `off` for the rest of it, `neutral` for a card of no line (a neutral
 * card or a drink; -1000 makes the arm mono). For EVEN_LINE: `even` for each card the card's lines are under the
 * deck's mean line (a bridge by its shares), so the line furthest under goes first.
 */
export function lineBonus(game: Game, card: string, line: string, deck: readonly { readonly card: string }[], w: RunWeights): number {
  const shares = lineShares(game, card);
  if (Object.keys(shares).length === 0) return line === EVEN_LINE ? 0 : (w["neutral"] ?? 0);
  if (line !== EVEN_LINE) {
    const s = shares[line] ?? 0;
    return (w["home"] ?? 0) * s + (w["off"] ?? 0) * (1 - s);
  }
  const lines = [...linesOf(game).keys()];
  const held: Record<string, number> = {};
  for (const c of deck) for (const [l, s] of Object.entries(lineShares(game, c.card))) held[l] = (held[l] ?? 0) + s;
  const mean = lines.reduce((t, l) => t + (held[l] ?? 0), 0) / Math.max(1, lines.length);
  return (w["even"] ?? 0) * Object.entries(shares).reduce((t, [l, s]) => t + s * (mean - (held[l] ?? 0)), 0);
}

/** A line arm's name must be one of the game's lines or EVEN_LINE. */
export function checkLine(game: Game, line: string): void {
  if (line !== EVEN_LINE && !linesOf(game).has(line)) throw new Error(`--line ${line}: the game's lines are ${[...linesOf(game).keys()].join(", ")}, or ${EVEN_LINE}`);
}

function archetypeBonus(game: Game, card: string, archetype: Sym, w: RunWeights): number {
  const def = game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return 0;
  const home = def.symbols.filter((s) => s === archetype).length;
  return home > 0 ? (w["home"] ?? 0) * home : (w["off"] ?? 0);
}

/** The features of every legal action, for the fit and the tests. */
export function runFeatures(game: Game, obs: Observation, p: RunPolicy = runPolicyFor(game)): { key: string; x: Features }[] {
  return optionFeatures(game, obs, p).map(({ legal, x }) => ({ key: legal.key, x }));
}

const isRelic = (s: Scored) => s.legal.action.t === "takeRelic" || s.legal.action.t === "buyRelic";

/**
 * The run policy's choice: the best-scored action first, ties to the first
 * listed. Two relics that score alike are ordered by a hash of each among the
 * relics on offer: the pick follows what the offer holds, not the order it was
 * rolled in, and no relic is favoured by its name (review R27).
 */
export function runChoice(game: Game, obs: Observation, p: RunPolicy = runPolicyFor(game), v: RunVariant = NO_VARIANT): Scored[] {
  const scored = scoreRunActions(game, obs, p, v);
  const offer = scored.filter(isRelic).map((s) => s.legal.key).sort().join(" ");
  // Among equal scores: relics before anything else (so the order is total), relics by the hash, the rest as listed.
  const tie = (s: Scored) => (isRelic(s) ? mixString(`${offer}|${s.legal.key}`) : 2 ** 32);
  return [...scored].sort((a, b) => b.score - a.score || (isRelic(a) || isRelic(b) ? tie(a) - tie(b) : 0));
}
