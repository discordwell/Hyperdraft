// Building and running run-level examples (types.ts RunExample): a stated run,
// then board, reward, Fence, Study and encounter actions through the real
// `step`, with typed checks on the day, the board, gold, the deck, relics,
// flags and offers. The report keeps each action's states and events, so the
// wiki narrates the example from what actually ran.

import type { Game, Sim } from "../rules.ts";
import type { Action } from "../actions.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import { cardUid, enemyUid, seed } from "../ids.ts";
import type { ForcedRoll, GameState, OpenLead } from "../state.ts";
import { SCHEMA } from "../state.ts";
import type { EventBlock } from "../events.ts";
import type { RngKey } from "../rng-keys.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import { contentHash } from "../rng.ts";
import { cardDef, caseDef, deckCards, relicDef } from "../engine/lookup.ts";
import { createLog } from "../engine/log.ts";
import { actionKey, finishEndedEncounters, legalActions, step } from "../engine/step.ts";
import { initialRun } from "../run/new-run.ts";
import { nobodyCalls } from "../run/callers.ts";
import { startDay } from "../run/days.ts";
import { cardsForSale } from "../run/fence.ts";
import { actDef, openingDay, playCase } from "../run/leads.ts";
import { idiv } from "../math.ts";
import { foldEventsUntilLast, projectView } from "../view.ts";
import { statusTableOf } from "../statuses.ts";
import type { Observation } from "../observe.ts";
import { observe } from "../observe.ts";
import type { CardLabel, Check, DeckEntry, EnemyLabel, ExampleAction, RunAction, RunCheck, RunExample, RunExampleSetup, StatedEncounter } from "./types.ts";
import { OBSERVED_CHECKS, examplePayload } from "./types.ts";
import type { Labels } from "./checks.ts";
import { failsCheck } from "./checks.ts";
import type { ExampleFailure } from "./run.ts";
import { alreadyActing } from "./run.ts";

/** One action as it ran: the states either side and its events. */
export type RunTraceStep = { readonly at: number; readonly before: GameState; readonly after: GameState; readonly events: readonly EventBlock[] };

export type RunExampleReport = {
  readonly id: string;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  /** The starting state and the events of starting it (a morning's cold leads and arrival, a case's start), or null if the setup failed. */
  readonly start: { readonly state: GameState; readonly events: readonly EventBlock[] } | null;
  readonly trace: readonly RunTraceStep[];
  /** Every card label the example used and the card it names: the deck's, then each card it took or bought. */
  readonly cards: ReadonlyMap<CardLabel, DeckEntry>;
};

/** Card labels grow as cards are gained; enemy labels belong to the encounter being played. */
type RunLabels = { readonly cards: Map<CardLabel, CardUid>; readonly deck: readonly DeckEntry[] };

const RUN_CHECKS: ReadonlySet<string> = new Set<RunCheck["check"]>([
  "day",
  "screen",
  "playing",
  "board",
  "lead",
  "offDuty",
  "can",
  "flags",
  "relics",
  "deck",
  "card",
  "offer",
  "relicOffer",
  "fence",
  "study",
  "pity",
  "kit",
]);

function isRunCheck(c: Check | RunCheck): c is RunCheck {
  return RUN_CHECKS.has(c.check);
}

/** A card's default label: its name without spaces, numbered when the deck repeats the name ("Jab1", "Jab2"). */
export function starterEntries(game: Game, setup: Pick<RunExampleSetup, "difficulty">): DeckEntry[] {
  const ids = [...game.content.starterDeck, ...(setup.difficulty === "hard" ? [game.content.hardJunk] : [])];
  const names = ids.map((id) => cardDef(game.content, id).name.replaceAll(" ", ""));
  const seen = new Map<string, number>();
  return ids.map((card, i) => {
    const name = names[i]!;
    const repeats = names.filter((n) => n === name).length > 1;
    const n = (seen.get(name) ?? 0) + 1;
    seen.set(name, n);
    return { label: repeats ? `${name}${n}` : name, card, upgraded: false };
  });
}

/** The example's deck, its own or the starter deck. */
export function runExampleDeck(game: Game, setup: RunExampleSetup): readonly DeckEntry[] {
  return setup.deck ?? starterEntries(game, setup);
}

function cardOfLabel(labels: RunLabels, label: CardLabel): CardUid {
  const uid = labels.cards.get(label);
  if (uid === undefined) throw new Error(`unknown card label ${label}`);
  return uid;
}

/** The stated encounter now being played, matched by case (and day, for a street case). */
function statedEncounter(setup: RunExampleSetup, state: GameState): StatedEncounter | null {
  if (state.screen.screen !== "encounter") return null;
  const enc = state.screen.enc;
  return (setup.encounters ?? []).find((e) => e.case === enc.caseId && (e.day === null || encounterKey(e.case, { act: state.run.act, day: e.day }) === enc.key)) ?? null;
}

/** The labels as failsCheck reads them: every card known so far, and the current encounter's enemies. */
function checkLabels(setup: RunExampleSetup, labels: RunLabels, state: GameState): Labels {
  const enemies = new Map<EnemyLabel, EnemyUid>();
  for (const [label, n] of Object.entries(statedEncounter(setup, state)?.enemies ?? {})) enemies.set(label, enemyUid(n));
  const flip = <K, V>(m: ReadonlyMap<K, V>) => new Map([...m].map(([k, v]) => [v, k] as const));
  return { cards: labels.cards, enemies, cardOf: flip(labels.cards), enemyOf: flip(enemies) };
}

/** Forced rolls for every stated encounter whose cards all have labels by now. A gained card's label is known once it is gained. */
function forcedRolls(game: Game, setup: RunExampleSetup, labels: RunLabels): Partial<Record<RngKey, ForcedRoll>> {
  const forced: Partial<Record<RngKey, ForcedRoll>> = {};
  for (const e of setup.encounters ?? []) {
    const street = caseDef(game.content, e.case).street;
    if (street !== (e.day !== null)) throw new Error(`stated encounter ${e.case}: a street case needs its day, and only a street case has one`);
    const key = encounterKey(e.case, e.day === null ? null : { act: 1, day: e.day });
    e.shuffles.forEach((order, i) => {
      if (order.some((l) => !labels.cards.has(l))) return;
      forced[rngKeys.shuffle(key, i + 1)] = { forced: "order", uids: order.map((l) => cardOfLabel(labels, l)) };
    });
    for (const pick of e.picks) {
      const n = pick.actor === "scene" ? null : e.enemies[pick.actor];
      if (pick.actor !== "scene" && n === undefined) throw new Error(`stated pick for unknown enemy label ${pick.actor}`);
      const who = n === null || n === undefined ? ({ actor: "scene" } as const) : ({ actor: "enemy", uid: enemyUid(n) } as const);
      forced[rngKeys.statedIntent(key, who, pick.turn)] = { forced: "pick", action: pick.action };
    }
    for (const coin of e.coins ?? []) forced[rngKeys.coin(key, coin.wave)] = { forced: "index", index: coin.later ? 1 : 0 };
  }
  return forced;
}

function withForced(state: GameState, forced: Partial<Record<RngKey, ForcedRoll>>): GameState {
  return { ...state, run: { ...state.run, forced } };
}

/**
 * The example's starting state: initialRun with the setup's deck, HP, gold,
 * relics and flags; then the day, the board, the leads already offered
 * (rule 149), the cases closed, the off-duty actions and removals left; then
 * the start: the board as stated, the morning as the game runs it, or a case
 * as if its lead had just been followed.
 */
export function buildRunExampleState(game: Game, setup: RunExampleSetup): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const deck = runExampleDeck(game, setup);
  const labels: RunLabels = { cards: new Map(deck.map((d, i) => [d.label, cardUid(i + 1)] as const)), deck };
  if (labels.cards.size !== deck.length) throw new Error("the example deck repeats a label");
  const run = initialRun(game, {
    seed: seed(setup.seed),
    difficulty: setup.difficulty,
    ...(setup.coldOpen === undefined ? {} : { coldOpen: setup.coldOpen }),
    ...(setup.profile === undefined ? {} : { profile: setup.profile }),
    forced: forcedRolls(game, setup, labels),
    deck: deck.map((d) => ({ card: d.card, upgraded: d.upgraded })),
    ...(setup.hp === undefined ? {} : { hp: setup.hp }),
    ...(setup.gold === undefined ? {} : { gold: setup.gold }),
    relics: setup.relics ?? [],
    flags: setup.flags ?? [],
  });
  const built = deckCards(run);
  if (built.length !== deck.length || built.some((c, i) => c.uid !== i + 1 || c.card !== deck[i]!.card)) {
    throw new Error("initialRun did not give the example's deck uids 1..n in order");
  }
  const start = setup.start;
  const days = game.content.economy.daysPerAct;
  if (start.day < 1 || start.day > days) throw new Error(`day ${start.day} is outside 1 to ${days}`);
  run.day = start.day;
  if (setup.act !== undefined) run.act = setup.act;
  const opening = openingDay(game, run);
  if (start.at === "board" && (start.day < opening || start.day > days - 1)) throw new Error(`the board is shown on days ${opening} to ${days - 1}, not day ${start.day}`);
  if (setup.kit !== undefined) run.kit = setup.kit.map((f) => ({ ...f, from: "carried" as const, elite: false }));
  const board: OpenLead[] = (setup.board ?? []).map((l) => ({ lead: l.lead, lastDay: l.lastDay, soured: l.soured }));
  run.leads = board;
  const onBoard = board.map((l) => l.lead);
  const pool = actDef(game, run).pool;
  const unoffered = setup.unoffered ?? pool.filter((l) => !onBoard.includes(l));
  for (const l of unoffered) if (!pool.includes(l)) throw new Error(`unoffered lead ${l} is not in the act's pool`);
  run.offered = [...onBoard, ...pool.filter((l) => !unoffered.includes(l) && !onBoard.includes(l))];
  run.closed = [...(setup.closed ?? [])];
  if (setup.offDutyLeft !== undefined) run.offDutyLeft = setup.offDutyLeft;
  run.actLog = { ...(setup.actLog ?? { followed: start.day >= 3 ? 1 : 0, lastOffDuty: 0 }) };
  run.removals = setup.removals ?? 0;
  if (game.content.callers !== undefined) nobodyCalls(game, run);

  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim: Sim = { game, state, log: createLog(true) };
  if (start.at === "morning") startDay(sim);
  if (start.at === "case") {
    sim.log.open("day", "follow");
    playCase(start.acting === true ? { ...sim, game: alreadyActing(game) } : sim, start.case, start.soured);
    sim.log.close();
  }
  finishEndedEncounters(sim);
  return { state, events: sim.log.take() };
}

/** The offered card, boss relic or Fence item at a place, or null when the screen shows none there. */
function toAction(setup: RunExampleSetup, labels: RunLabels, state: GameState, a: ExampleAction | RunAction): Action | null {
  const enemy = (label: EnemyLabel): EnemyUid => {
    const n = statedEncounter(setup, state)?.enemies[label];
    if (n === undefined) throw new Error(`unknown enemy label ${label} in this encounter`);
    return enemyUid(n);
  };
  const screen = state.screen;
  const head = screen.screen === "reward" ? screen.queue[0] : undefined;
  switch (a.do) {
    case "play":
      return { t: "play", card: cardOfLabel(labels, a.card), target: a.target === null ? null : enemy(a.target) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, (l) => cardOfLabel(labels, l)) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map((l) => cardOfLabel(labels, l)) };
    case "follow":
      return { t: "follow", lead: a.lead, route: a.route ?? null };
    case "rest":
    case "study":
    case "fence":
      return { t: "offDuty", what: a.do };
    case "walkBeat":
      return { t: "walkBeat" };
    case "takeCard": {
      const offer = head?.choice === "card" ? head.options[a.at] : undefined;
      return offer === undefined ? null : { t: "takeCard", card: offer.card };
    }
    case "skipCard":
      return { t: "skipCard" };
    case "takeRelic": {
      const relic = head?.choice === "bossRelic" ? head.options[a.at] : undefined;
      return relic === undefined ? null : { t: "takeRelic", relic };
    }
    case "buyCard": {
      // `at` counts both shelves in one row, the second's after the first's (core `cardsForSale`, LN538).
      const slot = screen.screen === "fence" ? cardsForSale(screen.stock)[a.at]?.slot : undefined;
      return slot === undefined ? null : { t: "buyCard", card: slot.offer.card };
    }
    case "buyRelic": {
      const slot = screen.screen === "fence" ? screen.stock.relics[a.at] : undefined;
      return slot === undefined ? null : { t: "buyRelic", relic: slot.relic };
    }
    case "removeCard":
      return { t: "removeCard", card: cardOfLabel(labels, a.card) };
    case "leaveFence":
      return { t: "leaveFence" };
    case "upgrade":
      return { t: "upgrade", card: cardOfLabel(labels, a.card) };
    case "finishStudy":
      return { t: "finishStudy" };
    case "choose":
      return { t: "chooseCard", card: cardOfLabel(labels, a.card) };
    case "takeOff":
      return { t: "chooseStep", step: a.step };
    case "doneChoosing":
      return { t: "doneChoosing" };
  }
}

function list(xs: readonly unknown[]): string {
  return `[${xs.join(", ")}]`;
}

/** Returns null when the check holds, or what was found instead. */
function failsRunCheck(game: Game, setup: RunExampleSetup, labels: RunLabels, state: GameState, obs: Observation, check: RunCheck): string | null {
  const run = state.run;
  const screen = obs.screen;
  const differs = (found: string, want: string) => (found === want ? null : found);
  switch (check.check) {
    case "day":
      return differs(`day ${run.day}`, `day ${check.is}`);
    case "screen": {
      const s = state.screen;
      return differs(`screen ${s.screen === "over" ? s.result : s.screen}`, `screen ${check.is}`);
    }
    case "playing": {
      if (state.screen.screen !== "encounter") return `no encounter (screen ${state.screen.screen})`;
      const id = state.screen.enc.caseId;
      if (check.case === "street") return caseDef(game.content, id).street ? null : `playing ${id}, not a street case`;
      return differs(`playing ${id}`, `playing ${check.case}`);
    }
    case "board":
      if (screen.view !== "board") return `no board (screen ${screen.view})`;
      return differs(`board ${list(screen.leads.map((l) => l.lead))}`, `board ${list(check.leads)}`);
    case "lead": {
      if (screen.view !== "board") return `no board (screen ${screen.view})`;
      const l = screen.leads.find((x) => x.lead === check.lead);
      if (l === undefined) return `${check.lead} is not on the board`;
      const bad: string[] = [];
      if (check.lastDay !== undefined && l.lastDay !== check.lastDay) bad.push(`last day ${l.lastDay}`);
      if (check.soured !== undefined && l.soured !== check.soured) bad.push(l.soured ? "soured" : "not soured");
      if (check.cold !== undefined && l.cold !== check.cold) bad.push(`cold “${l.cold}”`);
      if (check.reward !== undefined && l.reward !== check.reward) bad.push(`reward “${l.reward}”`);
      if (check.hints !== undefined && list(l.hints) !== list(check.hints)) bad.push(`hints ${list(l.hints)}`);
      if (check.redPencil !== undefined && l.redPencil !== check.redPencil) bad.push(l.redPencil ? "red pencil" : "no red pencil");
      if (check.shows !== undefined && !l.text.includes(check.shows)) bad.push(`text “${l.text}”`);
      return bad.length === 0 ? null : `${check.lead}: ${bad.join(", ")}`;
    }
    case "offDuty":
      return differs(`offDuty ${run.offDutyLeft}`, `offDuty ${check.is}`);
    case "can": {
      const action = toAction(setup, labels, state, check.do);
      const can = action !== null && obs.legal.some((l) => l.key === actionKey(action));
      return differs(`can ${check.do.do} ${can}`, `can ${check.do.do} ${check.is}`);
    }
    case "flags":
      return differs(`flags ${list(run.flags)}`, `flags ${list(check.are)}`);
    case "relics":
      return differs(`relics ${run.relics.length}`, `relics ${check.count}`);
    case "deck":
      return differs(`deck ${Object.keys(run.deck).length}`, `deck ${check.size}`);
    case "card": {
      const uid = cardOfLabel(labels, check.card);
      const card = run.deck[uid];
      if (card === undefined) return check.inDeck ? `${check.card} is not in the deck` : null;
      if (!check.inDeck) return `${check.card} is in the deck`;
      return check.upgraded === undefined ? null : differs(`${check.card} upgraded ${card.tier > 0}`, `${check.card} upgraded ${check.upgraded}`);
    }
    case "offer": {
      if (screen.view !== "reward" || screen.choice.choice !== "card") return `no card choice (screen ${screen.view})`;
      const options = screen.choice.options;
      const ids = options.map((o) => o.card);
      const bad: string[] = [];
      if (options.length !== check.cards) bad.push(`${options.length} cards`);
      if (new Set(ids).size !== ids.length) bad.push(`a repeat in ${list(ids)}`);
      if (check.rarity !== undefined) {
        const off = ids.filter((id) => cardDef(game.content, id).rarity !== check.rarity);
        if (off.length > 0) bad.push(`not ${check.rarity}: ${list(off)}`);
      }
      if (check.rarities !== undefined) {
        const found = ids.map((id) => cardDef(game.content, id).rarity);
        if (list(found) !== list(check.rarities)) bad.push(`rarities ${list(found)}`);
      }
      const up = options.filter((o) => o.tier > 0).length;
      if (check.upgraded !== undefined && up !== check.upgraded) bad.push(`${up} upgraded`);
      return bad.length === 0 ? null : `offer: ${bad.join(", ")}`;
    }
    case "relicOffer": {
      if (screen.view !== "reward" || screen.choice.choice !== "bossRelic") return `no relic choice (screen ${screen.view})`;
      const ids = screen.choice.options.map((o) => o.relic);
      const bad: string[] = [];
      if (ids.length !== check.relics) bad.push(`${ids.length} relics`);
      if (new Set(ids).size !== ids.length) bad.push(`a repeat in ${list(ids)}`);
      const off = ids.filter((id) => relicDef(game.content, id).rarity !== check.rarity);
      if (off.length > 0) bad.push(`not ${check.rarity}: ${list(off)}`);
      return bad.length === 0 ? null : `relic offer: ${bad.join(", ")}`;
    }
    case "fence": {
      if (screen.view !== "fence") return `not at the Fence (screen ${screen.view})`;
      const eco = game.content.economy;
      const bad: string[] = [];
      let half = 0;
      for (const c of screen.cards) {
        const rarity = cardDef(game.content, c.card.card).rarity;
        const full = rarity === "common" || rarity === "uncommon" || rarity === "rare" ? eco.cardPrice[rarity] : null;
        if (full !== null && c.price === idiv(full, 2)) half += 1;
        else if (c.price !== full) bad.push(`${c.card.card} costs ${c.price}`);
      }
      for (const r of screen.relics) {
        const rarity = relicDef(game.content, r.relic).rarity;
        const full = rarity === "fence" ? eco.relicPrice.common : rarity === "boss" ? (eco.fence.counter ?? eco.finds?.price ?? null) : eco.relicPrice[rarity];
        if (r.price !== full && !(rarity === "common" && r.price === eco.fence.cheapRelic)) bad.push(`${r.relic} costs ${r.price}`);
      }
      if (screen.cards.length !== check.cards) bad.push(`${screen.cards.length} cards`);
      if (half !== check.halfPrice) bad.push(`${half} at half price`);
      if (screen.relics.length !== check.relics) bad.push(`${screen.relics.length} relics`);
      if (screen.removalPrice !== check.removal) bad.push(`removal ${screen.removalPrice}`);
      return bad.length === 0 ? null : `Fence: ${bad.join(", ")}`;
    }
    case "study":
      if (screen.view !== "study") return `no Study (screen ${screen.view})`;
      return differs(`study ${screen.left}`, `study ${check.left}`);
    case "pity":
      return differs(`pity ${idiv(run.rarePity, 100)}`, `pity ${check.is}`);
    case "kit":
      return differs(`kit [${(run.kit ?? []).map((p) => p.name).join(", ")}]`, `kit [${check.pieces.join(", ")}]`);
  }
}

/**
 * Labels the cards the game itself put in the deck (a Bruise from an intent,
 * a temporary card): the card's name without spaces, numbered from the second
 * on ("Bruise", "Bruise2"), so checks can name them.
 */
function nameCreated(game: Game, labels: RunLabels, cards: Map<CardLabel, DeckEntry>, state: GameState): void {
  const known = new Set(labels.cards.values());
  for (const c of Object.values(state.run.deck)) {
    if (known.has(c.uid)) continue;
    const base = cardDef(game.content, c.card).name.replaceAll(" ", "");
    let label = base;
    for (let n = 2; labels.cards.has(label); n++) label = `${base}${n}`;
    labels.cards.set(label, c.uid);
    cards.set(label, { label, card: c.card, upgraded: c.tier > 0 });
  }
}

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Runs every step through the real `step`, checking each `expect`. A rejected action is a failure; the run stops there. */
export function runRunExample(game: Game, example: RunExample): RunExampleReport {
  const failures: ExampleFailure[] = [];
  const trace: RunTraceStep[] = [];
  let start: RunExampleReport["start"] = null;
  const cards = new Map<CardLabel, DeckEntry>();
  const report = (): RunExampleReport => ({ id: example.id, ok: failures.length === 0, failures, start, trace, cards });
  const setup = example.setup;

  let state: GameState;
  let labels: RunLabels;
  try {
    const deck = runExampleDeck(game, setup);
    labels = { cards: new Map(deck.map((d, i) => [d.label, cardUid(i + 1)] as const)), deck };
    for (const d of deck) cards.set(d.label, d);
    start = buildRunExampleState(game, setup);
    state = start.state;
  } catch (err) {
    failures.push({ at: -1, check: null, actual: `setup failed: ${message(err)}` });
    return report();
  }
  let prior: GameState | null = null;
  let lastEvents: readonly EventBlock[] = [];

  for (let at = 0; at < example.script.length; at++) {
    const s = example.script[at]!;
    try {
      if ("act" in s) {
        state = withForced(state, forcedRolls(game, setup, labels));
        const action = toAction(setup, labels, state, s.act);
        if (action === null) {
          failures.push({ at, check: null, actual: `nothing to ${s.act.do} at that place on this screen (${state.screen.screen})` });
          return report();
        }
        const result = step(game, state, action);
        if (!result.ok) {
          const why = result.rejected.reason === "illegal" ? `rejected ${result.rejected.key}` : "rejected: the run is over";
          failures.push({ at, check: null, actual: why });
          return report();
        }
        if (s.act.do === "takeCard" || s.act.do === "buyCard") {
          const gained = Object.keys(result.state.run.deck).map(Number).filter((uid) => !(uid in state.run.deck));
          // The card taken is the first made; a card taken with a partner (state.ts `RewardOffer`) makes one more.
          const want = action.t === "takeCard" && state.screen.screen === "reward" && state.screen.queue[0]?.choice === "card" && state.screen.queue[0].options.some((o) => o.card === action.card && o.partner !== undefined) ? 2 : 1;
          if (gained.length !== want) throw new Error(`${s.act.do} gained ${gained.length} cards`);
          if (labels.cards.has(s.act.label)) throw new Error(`the label ${s.act.label} is already used`);
          const uid = cardUid(Math.min(...gained));
          labels.cards.set(s.act.label, uid);
          const got = result.state.run.deck[uid]!;
          cards.set(s.act.label, { label: s.act.label, card: got.card, upgraded: got.tier > 0 });
        }
        nameCreated(game, labels, cards, result.state);
        trace.push({ at, before: state, after: result.state, events: result.events });
        prior = state;
        state = result.state;
        lastEvents = result.events;
      } else if ("expect" in s) {
        const obs = observe(game, state);
        const view = projectView(state);
        const enc = checkLabels(setup, labels, state);
        for (const check of s.expect) {
          const actual = isRunCheck(check) ? failsRunCheck(game, setup, labels, state, obs, check) : failsCheck(check, view, state, enc, OBSERVED_CHECKS.has(check.check) ? obs : null);
          if (actual !== null) failures.push({ at, check, actual });
        }
      } else {
        if (prior === null) {
          failures.push({ at, check: null, actual: "afterEnemyTurn needs an action before it" });
          continue;
        }
        const view = foldEventsUntilLast(projectView(prior), lastEvents, "turnStart", statusTableOf(game));
        const enc = checkLabels(setup, labels, prior);
        for (const check of s.afterEnemyTurn) {
          const actual = failsCheck(check, view, state, enc, null);
          if (actual !== null) failures.push({ at, check, actual });
        }
      }
    } catch (err) {
      failures.push({ at, check: null, actual: `error: ${message(err)}` });
      return report();
    }
  }
  return report();
}
