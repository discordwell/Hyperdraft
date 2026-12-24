// The random-policy bot (bible part 3 section 4, Tier 0 and the bottom rung of
// Tier 1). It plays through the public functions only (legalActions, step),
// checks the Tier 0 invariants on every step it takes, and counts how often
// each mechanic happens, so a counter stuck at zero points at dead code or
// dead content.

import type { CardId, CardUid, CaseId, Difficulty, EventBlock, FindDef, FlagId, Game, GameEvent, GameState, RunState, LegalAction, LogEntry, RelicId } from "@yard/core";
import { capped, caseDef, contentHash, createLog, encSim, endTurnPlan, faceOf, finishEncounter, foldEvents, initialRun, legalActions, mechSitsOut, newRun, nobodyComes, observe, payloadsOf, projectView, SCHEMA, seed, startEncounter, statusTableOf, step } from "@yard/core";
import type { Coverage } from "./coverage.ts";
import { recordStart, recordStep } from "./coverage.ts";
import { listsMoves } from "./moves.ts";
import type { EventLog } from "@yard/core";

// ---------------------------------------------------------------------------
// A seeded generator for the bot's own choices (the engine's rolls are keyed
// by the run seed and never see this).

export type Rand = { next(): number; below(n: number): number; chance(p: number): boolean };

export function rand(seedValue: number): Rand {
  let a = seedValue >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, below: (n) => Math.floor(next() * n), chance: (p) => next() < p };
}

// ---------------------------------------------------------------------------
// The policy

/**
 * Uniform over the kinds of action on offer (play a card, end the turn, place
 * a scried card, or the screen's choices), then uniform within the kind. A
 * plain uniform pick over every legal action would almost always end the turn,
 * because a hand offers many spend sets and few plays.
 */
export function randomPolicy(r: Rand, legal: readonly LegalAction[]): LegalAction {
  const kinds = [...new Set(legal.map((l) => l.action.t))];
  const kind = kinds[r.below(kinds.length)]!;
  const of = legal.filter((l) => l.action.t === kind);
  return of[r.below(of.length)]!;
}

/**
 * A little better than random, so whole runs reach the act's end: play cards
 * while any can be played and more than 2 are in hand (an Attack on the
 * weakest enemy first), spend as many cards as allowed, follow leads, rest when hurt, take the first card
 * offered. It reads the state, which a Tier 1 bot may not; it exists to drive
 * the run layer to its end, not to measure balance.
 */
export type Policy = (r: Rand, legal: readonly LegalAction[], state: GameState, game: Game) => LegalAction;

/** Plays and acts in one turn past which the greedy policy ends the turn. */
export const GREEDY_PLAY_CAP = 12;

export const greedyPolicy: Policy = (r, legal, state, game) => {
  const of = (t: LegalAction["action"]["t"]) => legal.filter((l) => l.action.t === t);
  const any = (xs: readonly LegalAction[]) => xs[r.below(xs.length)]!;
  const screen = state.screen;
  if (screen.screen === "encounter") {
    if (screen.enc.pending !== null) return any(legal);
    // It keeps 2 cards to spend, as lint 1's bot does: a deck that plays every card never places a
    // symbol, and a swarm case with only symbol steps then never ends. Free draw cards can also cycle
    // through an empty draw pile forever (Pick the Lock and Night Owl), so it stops after a long run of plays.
    // A drink from Drunk 2 or more is billed next turn (rules 165-172), so the simple bots drink only up to the free line or just past it.
    const sober = (l: LegalAction) =>
      l.action.t !== "play" || screen.enc.player.drunk < 2 || !faceOf(game, state.run, l.action.card)?.effect.some((op) => op.op === "drink");
    const done = screen.enc.turnState.played + (screen.enc.turnState.acts ?? 0);
    const plays = done < GREEDY_PLAY_CAP && screen.enc.piles.hand.length > 2 ? of("play").filter(sober) : [];
    if (plays.length > 0) {
      // The weakest a play can aim at: a game that keeps a foe at 0 (core atZero) lets nothing aim at it.
      const aimable = new Set(plays.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target] : [])));
      const weakest = [...screen.enc.enemies].filter((e) => aimable.has(e.uid)).sort((a, b) => a.hp - b.hp)[0];
      const aimed = plays.filter((l) => l.action.t === "play" && weakest !== undefined && l.action.target === weakest.uid);
      return any(aimed.length > 0 ? aimed : plays);
    }
    // A module's acts once the cards are played, each as good as another to a player that weighs nothing.
    const acts = done < GREEDY_PLAY_CAP && listsMoves(game) ? of("mech") : [];
    if (acts.length > 0) return any(acts);
    const ends = of("endTurn");
    // A turn that cannot end until a question of the game's is answered (only-skating's crowd, before its last fight).
    if (ends.length === 0) return any(legal);
    // The end of the turn that commits the most cards (the first game's spend: the most spent).
    const size = (l: LegalAction) => (l.action.t === "endTurn" ? payloadsOf(game).cards(l.action.payload).length : 0);
    const most = Math.max(...ends.map(size));
    return any(ends.filter((l) => size(l) === most));
  }
  if (screen.screen === "board") {
    const rest = legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
    if (rest !== undefined && state.run.hp < state.run.maxHp / 2) return rest;
    const follow = of("follow");
    return any(follow.length > 0 ? follow : legal);
  }
  if (screen.screen === "reward") return of("takeCard")[0] ?? of("takeRelic")[0] ?? legal[0]!;
  if (screen.screen === "study") return of("upgrade")[0] ?? legal[0]!;
  if (screen.screen === "fence") return of("leaveFence")[0] ?? legal[0]!;
  return any(legal);
};

// ---------------------------------------------------------------------------
// Counters

export type Counters = {
  actions: number;
  turns: number;
  stepsFilled: number;
  optionalFilled: number;
  hunch: number;
  pairs: number;
  /** Times Drunk reached 3 or more. */
  drunk3: number;
  /** Cards revealed by scry, and the longest window seen (rule 85). */
  scried: number;
  maxWindow: number;
  floor: number;
  rewrite: number;
  meterFull: number;
  pocketKept: number;
  bothSpent: number;
  symbolsLost: number;
  enemiesKilled: number;
  enemiesFled: number;
  arrivals: number;
  junkAdded: number;
  flagsSet: number;
  /** Rules 47 and 154: ends of turn whose shown Incoming was checked against the hits that landed. */
  forecastChecked: number;
};

export function newCounters(): Counters {
  return {
    actions: 0, turns: 0, stepsFilled: 0, optionalFilled: 0, hunch: 0, pairs: 0, drunk3: 0, scried: 0, maxWindow: 0,
    floor: 0, rewrite: 0, meterFull: 0, pocketKept: 0, bothSpent: 0, symbolsLost: 0, enemiesKilled: 0, enemiesFled: 0,
    arrivals: 0, junkAdded: 0, flagsSet: 0, forecastChecked: 0,
  };
}

export function addCounters(into: Counters, from: Counters): void {
  for (const k of Object.keys(into) as (keyof Counters)[]) into[k] = k === "maxWindow" ? Math.max(into[k], from[k]) : into[k] + from[k];
}

export function countEvents(c: Counters, entries: readonly LogEntry[]): void {
  for (const entry of entries) {
    if ("block" in entry) {
      countEvents(c, entry.children);
      continue;
    }
    switch (entry.e) {
      case "stepFilled":
        if (entry.optional) c.optionalFilled++;
        else c.stepsFilled++;
        break;
      case "hunch":
        c.hunch++;
        break;
      case "paired":
        c.pairs++;
        break;
      case "drunk":
        if (entry.after >= 3 && entry.after - entry.delta < 3) c.drunk3++;
        break;
      case "cardMoved":
        if (entry.to === "revealed") c.scried++;
        break;
      case "floor":
        c.floor++;
        break;
      case "rewritten":
        c.rewrite++;
        break;
      case "meterFull":
        c.meterFull++;
        break;
      case "symbolsLost":
        c.symbolsLost += entry.n;
        break;
      case "defeated":
        if (entry.how === "killed") c.enemiesKilled++;
        else c.enemiesFled++;
        break;
      case "arrived":
        c.arrivals++;
        break;
      case "turnStarted":
        c.turns++;
        break;
      case "flag":
        c.flagsSet++;
        break;
      default:
        break;
    }
  }
}

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  const out: GameEvent[] = [];
  for (const entry of entries) {
    if ("block" in entry) out.push(...flat(entry.children));
    else out.push(entry);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Invariants (Tier 0), checked on every step the bot takes

export class InvariantError extends Error {}

/** Every card of the deck in one zone of the fight and no card in two, but for those that sit it out (mechanic.ts `sitsOut`). Whoever owes you one is a card on the rack for the fight, and none of the deck, also while he is asked what he shows you (core engine/favors.ts). */
function census(game: Game, state: GameState): string | null {
  if (state.screen.screen !== "encounter") return null;
  const { piles, pending } = state.screen.enc;
  const placed: CardUid[] = [
    ...piles.window,
    ...piles.unseen,
    ...piles.hand.map((h) => h.uid),
    ...piles.discard,
    ...piles.exhausted,
    ...piles.habits,
    ...(piles.resolving === null ? [] : [piles.resolving]),
    ...(state.screen.enc.undealt ?? []),
    ...(state.screen.enc.taken ?? []).map((t) => t.card),
    ...(pending?.choice.choice === "scryPlace" ? pending.choice.revealed : pending?.choice.choice === "fromList" ? pending.choice.laid : []),
  ];
  const home = mechSitsOut(game, state.run);
  const deck = Object.values(state.run.deck).filter((c) => c.lifetime !== "favor").map((c) => c.uid).filter((uid) => !home.has(uid) || placed.includes(uid));
  const a = deck.sort((x, y) => x - y).join(",");
  const b = placed.filter((uid) => state.run.deck[uid]?.lifetime !== "favor").sort((x, y) => x - y).join(",");
  return a === b ? null : `card census: deck [${a}] zones [${b}]`;
}

/** Events in the first block of this kind, flattened; null if there is none. */
function blockEvents(entries: readonly LogEntry[], kind: string): GameEvent[] | null {
  for (const entry of entries) {
    if (!("block" in entry)) continue;
    if (entry.block === kind) return flat(entry.children);
    const inner = blockEvents(entry.children, kind);
    if (inner !== null) return inner;
  }
  return null;
}

/** Events that change what the coming enemy turn does, so a shown forecast no longer applies (rule 47: "if you end your turn now"). */
const CHANGES_THE_ENEMY_TURN: ReadonlySet<GameEvent["e"]> = new Set(["stepFilled", "meterFull", "arrived", "defeated", "intent", "rewritten"]);

/**
 * Whether ending the turn changed a status the hits read beyond rule 21's own
 * drop: an enemy's statuses, or a status gained by the player (a turnEnd
 * trigger or a Spent: text, V18 and V20, which the shown number does not foresee).
 */
function statusChangedAtEnd(end: readonly GameEvent[]): boolean {
  return end.some((e) => e.e === "status" && (e.unit.unit === "enemy" || e.delta > 0));
}

/**
 * Rules 47 and 154: what the screen showed as Incoming is what the enemy turn
 * did to you, hits before Block, whenever ending the turn changed
 * nothing about the enemies and the encounter went on. Hidden intents (V34f)
 * show no Incoming to check. With `held`, cards in your hand hit you as your turn
 * ended (core engine/held.ts), and Incoming counted them too.
 */
function forecastHeld(shown: number, events: readonly LogEntry[], next: GameState, held: boolean): boolean | null {
  const end = blockEvents(events, "endTurn");
  const enemy = blockEvents(events, "enemyTurn");
  if (end === null || enemy === null || next.screen.screen !== "encounter") return null;
  if (end.some((e) => CHANGES_THE_ENEMY_TURN.has(e.e)) || statusChangedAtEnd(end)) return null;
  if (enemy.some((e) => e.e === "stepFilled" || e.e === "meterFull")) return null;
  let landed = 0;
  for (const e of held ? [...end, ...enemy] : enemy) {
    if (e.e === "hit" && e.target.unit === "player") landed += e.amount;
  }
  return landed === shown;
}

/**
 * Rule 180 (encounter v2, 2026-12-04): in a case with enemies an enemy turn
 * never starts on an empty board, since a cleared room brings the next wave,
 * passes the case, or brings an elite's or boss's last wave back; where beating everybody closes nothing (CaseDef
 * `shut`), or where they come on their turn and not before (WaveDef `onItsTurn`), or something he carries keeps the rest
 * away (core run/worn.ts), the fight goes on in the empty room. Counts the
 * board from `before` through the step's events up to the enemy turn's block, those lying beaten who will get up (core
 * engine/down.ts) with it.
 */
function emptyEnemyTurn(game: Game, before: GameState, events: readonly LogEntry[]): string | null {
  if (before.screen.screen !== "encounter") return null;
  const enc = before.screen.enc;
  const def = game.content.cases[enc.caseId];
  if (def === undefined || def.shut === true || def.waves.some((w) => w.onItsTurn === true) || nobodyComes(game, before.run) || (def.enemies.length === 0 && def.waves.length === 0)) return null;
  let board = enc.enemies.length + (enc.down?.length ?? 0);
  const walk = (entries: readonly LogEntry[]): boolean => {
    for (const entry of entries) {
      if ("block" in entry) {
        if (entry.block === "enemyTurn") return true;
        if (walk(entry.children)) return true;
      } else if (entry.e === "arrived") board += 1;
      else if (entry.e === "defeated" && entry.up === undefined) board -= 1;
    }
    return false;
  };
  return walk(events) && board === 0 ? `an enemy turn of ${def.id} started with no enemy on the board` : null;
}

/**
 * Rules 31 and 183 (encounter v2's A3, 2026-12-04): every symbol placed and
 * every step filled is on a step of the beat open at that moment, so beats
 * fill one after another. Follows the case from `before` through the step's
 * events, an encounter that starts in them included.
 */
function outOfBeat(before: GameState, events: readonly LogEntry[]): string | null {
  let beats: { key: string; filled: boolean }[][] =
    before.screen.screen === "encounter" ? before.screen.enc.progress.beats.map((b) => b.steps.map((s) => ({ key: s.key as string, filled: s.filled }))) : [];
  const open = (): { key: string; filled: boolean }[] => beats.find((b) => b.some((s) => !s.filled)) ?? [];
  for (const e of flat(events)) {
    if (e.e === "encounterStarted") beats = e.beats.map((b) => b.steps.map((s) => ({ key: s.key as string, filled: s.filled })));
    // What nobody answered in time is over as the next beat opens.
    if (e.e === "beatOpened") for (const x of beats.flat()) if (e.over?.some((k) => k === x.key) === true) x.filled = true;
    if ((e.e !== "placed" && e.e !== "stepFilled") || e.optional) continue;
    const s = open().find((x) => x.key === e.step && !x.filled);
    if (s === undefined) return `${e.e} on ${e.step}, which is not a step of the open beat`;
    if (e.e === "stepFilled") for (const x of beats.flat()) if (x === s || e.over?.some((k) => k === x.key) === true) x.filled = true;
  }
  return null;
}

/** Rule 116: the board never holds more than the cap of leads that are not follow-ups. */
function overCap(game: Game, state: GameState): string | null {
  const n = capped(game, state.run).length;
  return n > game.content.economy.leadCap ? `${n} leads that are not follow-ups on the board` : null;
}

/**
 * One step with every Tier 0 check: legal, accepted, events fold to the new
 * view, no card lost, HP in bounds, JSON round trip, the lead cap, no enemy
 * turn on an empty board (rule 180), symbols only on the open beat (rules 31,
 * 183), and Incoming against what landed.
 * Throws InvariantError on any failure.
 */
export function tier0Step(game: Game, state: GameState, chosen: LegalAction, deep: boolean): { readonly state: GameState; readonly events: readonly EventBlock[]; readonly forecastChecked: boolean } {
  const shown = chosen.action.t === "endTurn" && state.screen.screen === "encounter" ? observe(game, state).screen : null;
  const result = step(game, state, chosen.action);
  if (!result.ok) throw new InvariantError(`legal action ${chosen.key} was rejected`);
  const next = result.state;
  if (next.run.hp < 0 || next.run.hp > next.run.maxHp) throw new InvariantError(`hp ${next.run.hp} out of bounds`);
  const over = overCap(game, next);
  if (over !== null) throw new InvariantError(over);
  const empty = emptyEnemyTurn(game, state, result.events);
  if (empty !== null) throw new InvariantError(empty);
  const beat = outOfBeat(state, result.events);
  if (beat !== null) throw new InvariantError(beat);
  let forecastChecked = false;
  if (shown !== null && shown.view === "encounter" && !shown.intentsHidden && !shown.enemies.some((e) => e.intentHidden === true)) {
    // The screen's Incoming is the turn ended on the module's `none`; a spend that changes what fills (the optional first,
    // a Floor) can change who stands (Act 3's Guests from Below leave when any step fills), and a payload that commits no
    // card can still change the foes' turn (only-skating's landing, whose `none` is a ride: ask T4-incoming-payload), so
    // every other payload is held to its own plan.
    const a = chosen.action;
    const payloads = payloadsOf(game);
    const own = a.t === "endTurn" && (payloads.cards(a.payload).length > 0 || a.payload !== payloads.none(encSim({ game, state, log: createLog(false) })));
    const plan = own ? endTurnPlan(game, state, a.payload) : null;
    const expected = plan === null ? shown.incoming.total : plan.unknown.length > 0 ? null : plan.total;
    const held = expected === null ? null : forecastHeld(expected, result.events, next, (plan ?? shown.incoming).fromHand !== undefined);
    if (held === false) throw new InvariantError(`Incoming showed ${shown.incoming.total}, but the enemy turn did otherwise after ${chosen.key}`);
    forecastChecked = held === true;
  }
  const lost = census(game, next);
  if (lost !== null) throw new InvariantError(lost);
  if (deep) {
    const folded = JSON.stringify(foldEvents(projectView(state), result.events, statusTableOf(game)));
    const projected = JSON.stringify(projectView(next));
    if (folded !== projected) throw new InvariantError(`events do not add up after ${chosen.key}`);
    if (JSON.stringify(JSON.parse(JSON.stringify(next))) !== JSON.stringify(next)) throw new InvariantError("state does not survive a JSON round trip");
  }
  if (legalActions(game, next).length === 0 && next.screen.screen !== "over") throw new InvariantError(`no legal action on the ${next.screen.screen} screen`);
  return { state: next, events: result.events, forecastChecked };
}

/** tier0Step, counting mechanics into `c` and what fired into `cov`; returns the next state and the step's events. */
function checkedStep(game: Game, state: GameState, chosen: LegalAction, c: Counters, deep: boolean, cov: Coverage | null): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const result = tier0Step(game, state, chosen, deep);
  const next = result.state;
  if (cov !== null) recordStep(cov, game, state, chosen.action, next, result.events);
  if (result.forecastChecked) c.forecastChecked++;
  c.actions++;
  countEvents(c, result.events);
  if (next.screen.screen === "encounter") c.maxWindow = Math.max(c.maxWindow, next.screen.enc.piles.window.length);
  if (chosen.action.t === "endTurn" && state.screen.screen === "encounter") {
    c.bothSpent += state.screen.enc.turnState.bothPlayed.length;
    // Rule 8: the cards still in the hand when the end of the turn is done are Pocket cards kept.
    const end = result.events.find((b) => b.block === "endTurn");
    if (end !== undefined && next.screen.screen === "encounter") {
      const left = flat(end.children).filter((e) => e.e === "cardMoved" && e.from === "hand").length;
      c.pocketKept += state.screen.enc.piles.hand.length - left;
    }
  }
  for (const e of flat(result.events)) if (e.e === "cardGained" && game.content.cards[e.def]?.type === "junk") c.junkAdded++;
  return { state: next, events: result.events };
}

// ---------------------------------------------------------------------------
// Encounters

export type EncounterSetup = {
  readonly caseId: CaseId;
  readonly difficulty: Difficulty;
  readonly soured: boolean;
  /** `tier` (X4b), where given, is the card's starting tier in place of `upgraded`'s 0 or 1. */
  readonly deck: readonly { readonly card: CardId; readonly upgraded: boolean; readonly tier?: number }[];
  readonly relics: readonly RelicId[];
  readonly flags: readonly FlagId[];
  readonly hp: number;
  /** Rules 189-193: the kit the run holds as the encounter starts, in the order its pieces went in. Absent: none. */
  readonly kit?: readonly FindDef[];
  /** Who owes the player one as it starts. */
  readonly favors?: RunState["favors"];
  /** How many ordinary cases the run has closed with its fists. */
  readonly byFists?: number;
  /** The act it is played in, whose Hard applies (from Act 2 a case's largest step asks one more). Absent: Act 1. */
  readonly act?: RunState["act"];
  /** The day of the act it is played on, which adds to the health of who is there where the case says so (`CaseDef.grows`). Absent: the run's first. */
  readonly day?: number;
};

/** A random encounter over everything the content holds: any case, a random deck of any cards, relics and flags. */
export function randomEncounterSetup(game: Game, r: Rand): EncounterSetup {
  const { content } = game;
  const cases = Object.values(content.cases);
  // A card an enemy gives (rule 144: rarity "special", such as Sneaky Pete) never stays in a deck past its encounter.
  const playable = Object.values(content.cards).filter((c) => c.type !== "junk" && c.rarity !== "special");
  const junk = Object.values(content.cards).filter((c) => c.type === "junk");
  const relics = Object.values(content.relics);
  const size = 8 + r.below(8);
  const deck = Array.from({ length: size }, () => ({ card: playable[r.below(playable.length)]!.id, upgraded: r.chance(0.3) }));
  // A game with no junk or no relics (the probe pack, a new game at its start) draws none; the rolls are as before.
  if (r.chance(0.3) && junk.length > 0) deck.push({ card: junk[r.below(junk.length)]!.id, upgraded: false });
  // A deck a run can hold: the Fence never removes the last Attack card (rule 126), so every deck holds one. Added
  // without a roll, so every other part of a seed's setup is as it was.
  if (!deck.some((d) => content.cards[d.card]?.type === "attack")) deck.push({ card: content.starterDeck.find((c) => content.cards[c]?.type === "attack")!, upgraded: false });
  const pickedRelics = new Set<RelicId>();
  const n = r.below(4);
  for (let i = 0; i < n && relics.length > 0; i++) pickedRelics.add(relics[r.below(relics.length)]!.id);
  return {
    caseId: cases[r.below(cases.length)]!.id,
    difficulty: r.chance(0.3) ? "hard" : "regular",
    soured: r.chance(0.15),
    deck,
    relics: [...pickedRelics],
    flags: Object.values(content.flags).filter(() => r.chance(0.3)).map((f) => f.id),
    // From 30 to the game's max HP (70 in the first game, which drew 30 + below(41) before games had their own).
    hp: Math.min(30, content.economy.maxHp) + r.below(content.economy.maxHp - Math.min(30, content.economy.maxHp) + 1),
  };
}

/** The state of a fresh encounter. Pass an enabled `log` to keep the start's events (its start-of-encounter triggers). */
export function encounterState(game: Game, setup: EncounterSetup, runSeed: number, log: EventLog = createLog(false)): GameState {
  const run = initialRun(game, {
    seed: seed(runSeed),
    difficulty: setup.difficulty,
    forced: {},
    deck: setup.deck,
    hp: setup.hp,
    gold: 99,
    relics: setup.relics,
    flags: setup.flags,
  });
  if (setup.act !== undefined) run.act = setup.act;
  if (setup.day !== undefined) run.day = setup.day;
  if (setup.favors !== undefined) run.favors = setup.favors;
  if (setup.byFists !== undefined) run.byFists = setup.byFists;
  if (setup.kit !== undefined) run.kit = setup.kit.map((f) => ({ ...f, from: "carried" as const, elite: false }));
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const street = caseDef(game.content, setup.caseId).street ? { act: run.act, day: setup.day ?? 2 } : null;
  const sim = { game, state, log };
  startEncounter(sim, { caseId: setup.caseId, soured: setup.soured, street });
  // As `step` does: an encounter can end as it starts (Press Card filling a one-step case).
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  return state;
}

export type Outcome = "victory" | "loss" | "capped";

export type PlayResult = { readonly outcome: Outcome; readonly counters: Counters; readonly final: GameState };

/** Plays one encounter to its end with the random policy. `cap` bounds the actions, so a state that never ends shows up as "capped". */
export function playEncounter(game: Game, start: GameState, r: Rand, opts: { cap: number; deep: boolean; policy?: Policy; cov?: Coverage }): PlayResult {
  const c = newCounters();
  const cov = opts.cov ?? null;
  const policy = opts.policy ?? ((rr: Rand, legal: readonly LegalAction[]) => randomPolicy(rr, legal));
  let state = start;
  if (state.screen.screen !== "encounter") return { outcome: state.run.lastEncounter?.result ?? "loss", counters: c, final: state };
  for (let i = 0; i < opts.cap; i++) {
    const legal = legalActions(game, state);
    state = checkedStep(game, state, policy(r, legal, state, game), c, opts.deep, cov).state;
    if (state.screen.screen !== "encounter") {
      const ended = state.run.lastEncounter;
      if (ended === null) throw new InvariantError("an encounter ended with no result");
      return { outcome: ended.result, counters: c, final: state };
    }
  }
  return { outcome: "capped", counters: c, final: state };
}

// ---------------------------------------------------------------------------
// Runs

export type RunResult = {
  readonly result: "won" | "lost" | "capped";
  readonly counters: Counters;
  readonly encounters: number;
  readonly act: number;
  readonly day: number;
  readonly cases: readonly CaseId[];
};

/** Plays a whole run from newRun to the `over` screen with the random policy. Encounters are counted by their `encounterStarted` events, so a case and the boss started in one step count as two. */
export function playRun(game: Game, runSeed: number, difficulty: Difficulty, r: Rand, opts: { cap: number; deep: boolean; policy: Policy; cov?: Coverage }): RunResult {
  const c = newCounters();
  const cov = opts.cov ?? null;
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  if (cov !== null) recordStart(cov, state);
  let encounters = 0;
  const cases: CaseId[] = [];
  if (state.screen.screen === "encounter") {
    encounters++;
    cases.push(state.screen.enc.caseId);
  }
  for (let i = 0; i < opts.cap; i++) {
    if (state.screen.screen === "over") {
      return { result: state.screen.result, counters: c, encounters, act: state.run.act, day: state.run.day, cases };
    }
    const legal = legalActions(game, state);
    const next = checkedStep(game, state, opts.policy(r, legal, state, game), c, opts.deep, cov);
    state = next.state;
    for (const e of flat(next.events)) {
      if (e.e !== "encounterStarted") continue;
      encounters++;
      cases.push(e.case);
    }
  }
  return { result: "capped", counters: c, encounters, act: state.run.act, day: state.run.day, cases };
}
