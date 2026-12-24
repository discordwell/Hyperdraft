// The forward model a search bot plays in (bible part 3 section 4: "Bots see
// only what a player sees"). A bot never gets the true GameState. It gets a
// PublicModel, which hands out honest samples (core's publicSample, which owns
// the list of hidden fields, with the map's unnamed cases dealt again:
// honest-sample.ts), every one keyed by a fingerprint of public information. A
// sample is therefore a function of what the player can see, and
// test/hidden.soak.test.ts checks that changing the seed or the unseen order
// never changes a decision, test/honest-sample.test.ts that an unnamed stop's
// case never does.
//
// Inside an encounter the bots step samples with core's exported engine
// functions instead of `step`, which re-derives every legal action to check
// the one given (the search only applies actions it enumerated itself).

import type { Action, CardUid, EncSim, Game, GameState, Seed, StatusStacks, Statuses } from "@yard/core";
import { actInTurn, chooseCard, cloneState, createLog, doneChoosing, encSim, giveAnswer, placeScried, playCard, progressSteps, publicSample, seed, statusTableOf } from "@yard/core";
import { deckKey } from "./deck-change.ts";
import { honestSample } from "./honest-sample.ts";
import { listsMoves } from "./moves.ts";
import { restKey } from "./rest-key.ts";

// ---------------------------------------------------------------------------
// Keys

/** FNV-1a over 32-bit integers, finished with a mix. The bots' only source of randomness. */
export function mix(...parts: readonly number[]): number {
  let h = 0x811c9dc5;
  for (const p of parts) {
    h ^= p >>> 0;
    h = Math.imul(h, 0x01000193);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function mixString(s: string, h = 0x811c9dc5): number {
  let x = h >>> 0;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 0x01000193);
  }
  return mix(x);
}

/** A uniform number in [0, 1) from a key. */
export function unit(key: number): number {
  return mix(key, 0x9e3779b9) / 4294967296;
}

/**
 * A fingerprint of what the player can see of a state: the screen, the run's
 * public numbers and, in an encounter, every visible zone and unit. It never
 * reads the seed, forced rolls or the order of the unseen pile.
 */
export function publicKey(state: GameState): number {
  const run = state.run;
  const parts: number[] = [run.act, run.day, run.hp, run.gold, run.nextCardUid, run.relics.length, run.flags.length, run.closed.length];
  const s = state.screen;
  if (s.screen === "encounter") {
    const enc = s.enc;
    parts.push(mixString(enc.caseId), enc.turn, enc.player.energy, enc.player.block, enc.player.drunk, enc.piles.unseen.length, enc.shuffles, enc.turnState.played);
    for (const h of enc.piles.hand) parts.push(h.uid, h.paired ? 1 : 0);
    parts.push(-1, ...enc.piles.window, -2, ...enc.piles.discard, -3, ...enc.piles.exhausted);
    for (const e of enc.enemies) parts.push(e.uid, e.hp, e.block);
    for (const d of enc.down ?? []) parts.push(-6, d.enemy.uid, d.up);
    for (const f of enc.rack ?? []) parts.push(-7, f.card);
    for (const st of progressSteps(enc.progress)) parts.push(st.placed, st.filled ? 1 : 0);
    const choice = enc.pending?.choice;
    if (choice !== undefined) parts.push(-4, ...(choice.choice === "scryPlace" ? [...choice.revealed, -5, choice.shuffledAt ?? -1] : [choice.remaining]));
  } else {
    parts.push(mixString(s.screen));
  }
  return mix(...parts);
}

// ---------------------------------------------------------------------------
// Determinization

const sampleSeed = (key: number): Seed => seed(mix(key, 0x5eed));

/**
 * A sample of what a fight hides keyed by `key`: core's publicSample, which owns the list of what is hidden, with the
 * map's cases as they stand. Only for what reads nothing past the fight (a turn's search, planKey); every sample a bot
 * is handed comes from publicModel.
 */
export function determinize(game: Game, state: GameState, key: number): GameState {
  return publicSample(game, state, sampleSeed(key));
}

/**
 * What a bot may use besides the observation: samples of the current state
 * with every hidden part re-drawn from public information. `sample(k)` is the
 * k-th sample; the same public state always gives the same samples.
 */
export type PublicModel = {
  readonly game: Game;
  sample(k: number): GameState;
  /** The public fingerprint the samples are keyed by. */
  readonly key: number;
};

export function publicModel(game: Game, truth: GameState): PublicModel {
  const key = publicKey(truth);
  return { game, key, sample: (k) => honestSample(game, truth, sampleSeed(mix(key, k))) };
}

// ---------------------------------------------------------------------------
// Stepping samples

const quiet = createLog(false);

/** An EncSim over a fresh copy of an encounter state. */
export function simOf(game: Game, state: GameState): EncSim {
  return encSim({ game, state: cloneState(state), log: quiet });
}

/** An EncSim over this very state (mutates it). */
export function simIn(game: Game, state: GameState): EncSim {
  return encSim({ game, state, log: quiet });
}

/** Makes a move of the turn (moves.ts), a scry answer or a hand choice in place. */
export function applyInPlace(es: EncSim, a: Action): void {
  switch (a.t) {
    case "play":
      playCard(es, a.card, a.target, a.how);
      return;
    case "mech":
      actInTurn(es, a.id, a.payload);
      return;
    case "answer":
      giveAnswer(es, a.enemy, a.card, a.ahead);
      return;
    case "scryPlace":
      placeScried(es, a.window);
      return;
    case "chooseCard":
      chooseCard(es, a.card);
      return;
    case "doneChoosing":
      doneChoosing(es);
      return;
    default:
      throw new Error(`applyInPlace: ${a.t} is not a move or a choice`);
  }
}

/** Things that tell a search a play met hidden information: a card left the unseen pile, the pile was reshuffled, or an enemy arrived (its intent is a roll). */
export type ChanceMark = { readonly unseen: number; readonly shuffles: number; readonly arrived: number };

export function chanceMark(es: EncSim): ChanceMark {
  return { unseen: es.enc.piles.unseen.length, shuffles: es.enc.shuffles, arrived: es.enc.arrived.length };
}

export function metChance(before: ChanceMark, es: EncSim): boolean {
  return es.enc.piles.unseen.length < before.unseen || es.enc.shuffles !== before.shuffles || es.enc.arrived.length !== before.arrived;
}

/**
 * A transposition key for a player-phase sample: everything that can change
 * what the rest of the turn does. The unseen and discard orders are in it:
 * with chance plays searched like any other (`chanceSamples: 0`), two orders
 * of plays can shuffle the discard (rule 18) in different orders and so draw
 * different cards. It reads hidden parts, so it only compares states of one
 * sample; planKey compares a sample with the real state.
 */
export function nodeKey(es: EncSim): string {
  const enc = es.enc;
  const p = enc.player;
  const ts = enc.turnState;
  let k = `${es.run.hp}|${p.energy}|${p.block}|${p.drunk}|${statusKey(es.game, p.statuses)}|${p.firstDrinkUsed ? 1 : 0}|`;
  for (const h of enc.piles.hand) k += `${h.uid}${h.paired ? "p" : ""}${h.miss === true ? "m" : ""}${h.dead === true ? "d" : ""}${h.free === true ? "f" : ""},`;
  k += `|${enc.piles.window.join(",")}|${enc.piles.discard.join(",")}:${enc.piles.exhausted.join(",")}|${enc.piles.habits.join(",")}|${enc.piles.unseen.join(",")}|`;
  for (const e of enc.enemies) {
    k += `${e.uid}:${e.hp}:${e.block}:${statusKey(es.game, e.statuses)}:${e.intent === null ? "-" : e.intent.action + (e.intent.hesitate ? "h" : "")}${e.justIn ? "j" : ""}${e.nextStopped === true ? "s" : ""};`;
  }
  for (const st of progressSteps(enc.progress)) k += `${st.placed}${st.filled ? "f" : ""}${st.def.name},`;
  const o = enc.progress.optional;
  if (o !== null) k += `o${o.placed}${o.filled ? "f" : ""}`;
  const m = enc.progress.meter;
  if (m !== null) k += `m${m.filled}`;
  if (enc.rack !== undefined) k += `r${enc.rack.map((f) => f.card).join(",")}`;
  if (enc.taken !== undefined) k += `t${enc.taken.map((t) => `${t.card}:${t.by}`).join(",")}`;
  k += `|${ts.spendDelta - (ts.answered ?? 0)},${enc.encounterSpendDelta},${ts.bothPlayed.join(".")},${ts.bothPaired.length},${ts.bothDead.length},${ts.placed ? 1 : 0},${ts.played},${ts.nextPlayHasBoth ? 1 : 0}|${enc.delayed.length}|${enc.swaps.length}|${es.run.flags.length}|${enc.bonusRewards.length}|${enc.outcome ?? ""}`;
  // The drinks played change what the rest of the turn does (Breath Mints); the marks are on the hand cards above.
  k += `|${ts.drinksPlayed}`;
  return k + restKey(es);
}

/** The key of the one sample every planKey is read on. */
const PLAN_SAMPLE = 0x91a7;

/**
 * The plan cache's key: nodeKey of the state with every hidden part drawn
 * again from one fixed key (determinize), so it reads only what the player
 * can see. States that differ only in hidden parts (the seed, the unseen
 * order, a hidden pick) get one key, so a plan's expected state matches the
 * real one until a play reveals something the plan did not expect.
 */
export function planKey(game: Game, state: GameState): string {
  return nodeKey(simIn(game, determinize(game, state, PLAN_SAMPLE)));
}

const statusIds = new WeakMap<Game, readonly string[]>();

/**
 * A unit's stacks of each of the game's statuses, in its table's order (core statuses.ts): the four classic ids read as
 * they always did, and a game's own ids and a fifth status count too (wave 4b: keyed by the classic four alone, two
 * states that differed only in a game's own status shared a key, and the search took one for the other).
 */
export function statusKey(game: Game, s: Statuses): string {
  let ids = statusIds.get(game);
  if (ids === undefined) {
    ids = statusTableOf(game).map((d) => d.id);
    statusIds.set(game, ids);
  }
  const stacks = s as unknown as StatusStacks;
  let k = "";
  for (let i = 0; i < ids.length; i++) k += `${i === 0 ? "" : ","}${stacks[ids[i]!] ?? 0}`;
  return k;
}

/**
 * Where a plan leaves the encounter, up to symmetry, for telling plans apart
 * (turn classes): a won fight by what it leaves the run (HP, gold, flags,
 * rewards), a lost one as lost, and otherwise nodeKey with every uid replaced
 * by what it is (a card by its id and upgrade, an enemy by everything that
 * makes it act) and enemies and unordered piles sorted. Plans that hit either
 * of two equal enemies, play either of two equal cards, play the same cards in
 * another order, or win the fight in different ways with the same result get
 * one key.
 */
export function outcomeKey(es: EncSim): string {
  const enc = es.enc;
  if (enc.outcome === "victory") return `won|${es.run.hp}|${es.run.gold}|${es.run.flags.join(",")}|${enc.bonusRewards.length}|${JSON.stringify((es.run as { mech?: unknown }).mech) ?? ""}` + deckKey(es, true);
  if (enc.outcome === "loss" || es.run.hp <= 0) return "lost";
  const p = enc.player;
  const ts = enc.turnState;
  const card = (uid: CardUid): string => {
    const c = es.run.deck[uid];
    return c === undefined ? "?" : c.tier > 0 ? `${c.card}+` : c.card;
  };
  const bag = (uids: readonly CardUid[]): string => uids.map(card).sort().join(",");
  let k = `${es.run.hp}|${p.energy}|${p.block}|${p.drunk}|${statusKey(es.game, p.statuses)}|${p.firstDrinkUsed ? 1 : 0}|`;
  const hand = enc.piles.hand.map((h) => card(h.uid) + (h.paired ? "p" : "") + (h.free === true ? "f" : ""));
  // Playing one copy of a card or the other leaves the same hand in another order. A game whose modules list its moves
  // reads its hand as a set; the others' keys keep the order they always had.
  k += (listsMoves(es.game) ? hand.sort() : hand).join(",");
  k += `|${enc.piles.window.map(card).join(",")}|${bag(enc.piles.discard)}:${bag(enc.piles.exhausted)}|${bag(enc.piles.habits)}|${bag(enc.piles.unseen)}|`;
  k += enc.enemies
    .map((e) => `${e.enemy}:${e.hp}:${e.block}:${statusKey(es.game, e.statuses)}:${e.ownStep ?? ""}:${JSON.stringify(e.cursor)}:${e.intent === null ? "-" : e.intent.action + (e.intent.hesitate ? "h" : "")}${e.justIn ? "j" : ""}${e.nextStopped === true ? "s" : ""}`)
    .sort()
    .join(";");
  if (enc.rack !== undefined) k += `;owed ${enc.rack.map((f) => f.favor).join(",")}`;
  if (enc.taken !== undefined) k += `;taken ${bag(enc.taken.map((t) => t.card))}`;
  for (const d of enc.down ?? []) k += `;down ${d.enemy.enemy}:${d.enemy.maxHp}:${d.up}`;
  for (const st of progressSteps(enc.progress)) k += `${st.placed}${st.filled ? "f" : ""},`;
  const o = enc.progress.optional;
  if (o !== null) k += `o${o.placed}${o.filled ? "f" : ""}`;
  const m = enc.progress.meter;
  if (m !== null) k += `m${m.filled}`;
  k += `|${ts.spendDelta - (ts.answered ?? 0)},${enc.encounterSpendDelta},${bag(ts.bothPlayed)},${ts.bothPaired.length},${ts.placed ? 1 : 0},${ts.played},${ts.nextPlayHasBoth ? 1 : 0}|${enc.delayed.length}|${enc.swaps.length}|${es.run.flags.length}|${enc.bonusRewards.length}|${enc.outcome ?? ""}`;
  return k + restKey(es, true);
}
