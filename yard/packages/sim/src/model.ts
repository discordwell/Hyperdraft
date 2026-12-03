// The forward model a search bot plays in (bible part 3 section 4: "Bots see
// only what a player sees"). A bot never gets the true GameState. It gets a
// PublicModel, which hands out determinized samples: a copy with the run seed
// replaced, forced rolls cleared and the unseen draw pile re-shuffled from its
// sorted uids, every roll keyed by a fingerprint of public information. A
// sample is therefore a function of what the player can see, and
// test/hidden.test.ts checks that changing the seed or the unseen order never
// changes a decision.
//
// Inside an encounter the bots step samples with core's exported engine
// functions instead of `step`, which re-derives every legal action to check
// the one given (the search only applies actions it enumerated itself).

import type { Action, CardUid, EncSim, Game, GameState, Seed } from "@yard/core";
import {
  canPlayCard,
  chooseCard,
  cloneState,
  createLog,
  decayStatuses,
  discardHandAtEndOfTurn,
  doneChoosing,
  effectiveAction,
  encSim,
  enemyDef,
  energyCarryCap,
  faceOf,
  hasStatic,
  needsTarget,
  nextAction,
  placeScried,
  playCard,
  runEnemyTurn,
  seed,
  shuffled,
} from "@yard/core";
import type { RngKey } from "@yard/core";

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
    for (const st of enc.progress.steps) parts.push(st.placed, st.filled ? 1 : 0, st.survived);
    if (enc.pending !== null) parts.push(-4, enc.pending.choice.remaining, enc.pending.choice.choice === "scryPlace" ? enc.pending.choice.card : 0);
  } else {
    parts.push(mixString(s.screen));
  }
  return mix(...parts);
}

// ---------------------------------------------------------------------------
// Determinization

/**
 * A sample of the hidden parts, built from the public parts only: the seed
 * becomes `key`, forced rolls go, and the unseen pile is a keyed shuffle of
 * its uids in ascending order (so the true order cannot leak through). Under
 * hideIntents (V34f) each enemy's shown intent is hidden too, so it is rolled
 * again from its pattern under the sample's seed; "never twice in a row" then
 * forgets the pick before it, which the state no longer holds.
 */
export function determinize(game: Game, state: GameState, key: number): GameState {
  const s = cloneState(state);
  const sampleSeed: Seed = seed(mix(key, 0x5eed));
  s.run = { ...s.run, seed: sampleSeed, forced: {} };
  if (s.screen.screen === "encounter") {
    const enc = s.screen.enc;
    const sorted = [...enc.piles.unseen].sort((a, b) => a - b);
    enc.piles.unseen = shuffled(sampleSeed, "bot/unseen" as RngKey, sorted);
    const es = simIn(game, s);
    if (hasStatic(es, "hideIntents")) {
      for (const e of enc.enemies) {
        if (e.intent === null || e.intent.hesitate || e.cursor.taken === 0) continue;
        e.cursor.taken -= 1;
        e.cursor.lastPick = null;
        const actor = { actor: "enemy", uid: e.uid } as const;
        e.intent = { action: effectiveAction(es, actor, nextAction(es, actor, enemyDef(game.content, e.enemy).pattern, e.cursor, enc.turn)), hesitate: false };
      }
    }
  }
  return s;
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
  return { game, key, sample: (k) => determinize(game, truth, mix(key, k)) };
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

/** The encounter actions this state allows that are plays (rule 15, 71), in legalActions' order. */
export function playActions(es: EncSim): Action[] {
  const out: Action[] = [];
  for (const { uid } of es.enc.piles.hand) {
    if (!canPlayCard(es, uid)) continue;
    const face = faceOf(es.game, es.run, uid);
    if (face !== null && needsTarget(face)) {
      for (const e of es.enc.enemies) out.push({ t: "play", card: uid, target: e.uid });
    } else {
      out.push({ t: "play", card: uid, target: null });
    }
  }
  return out;
}

/** Applies a play, a scry answer or a hand choice in place. */
export function applyInPlace(es: EncSim, a: Action): void {
  switch (a.t) {
    case "play":
      playCard(es, a.card, a.target);
      return;
    case "scryPlace":
      placeScried(es, a.at);
      return;
    case "chooseCard":
      chooseCard(es, a.card);
      return;
    case "doneChoosing":
      doneChoosing(es);
      return;
    default:
      throw new Error(`applyInPlace: ${a.t} is not a play or a choice`);
  }
}

/**
 * Rule 21 steps 2 to 8 and rule 17, then the enemy turn (rules 51-53), in
 * place: what `endTurn` does short of starting the next turn, so the leaf is
 * valued before the next hand is drawn.
 */
export function endTurnInPlace(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  const enc = es.enc;
  es.game.rules.caseTrack.endTurnSpend(es, spend, optionalFirst);
  if (enc.outcome !== null) return;
  discardHandAtEndOfTurn(es);
  decayStatuses(es, "player");
  enc.player.energy = Math.min(enc.player.energy, energyCarryCap(es));
  runEnemyTurn(es);
}

/** Things that tell a search a play met hidden information: a card left the unseen pile, the pile was reshuffled, or an enemy arrived (its intent is a roll). */
export type ChanceMark = { readonly unseen: number; readonly shuffles: number; readonly nextEnemy: number };

export function chanceMark(es: EncSim): ChanceMark {
  return { unseen: es.enc.piles.unseen.length, shuffles: es.enc.shuffles, nextEnemy: es.enc.nextEnemyUid };
}

export function metChance(before: ChanceMark, es: EncSim): boolean {
  return es.enc.piles.unseen.length < before.unseen || es.enc.shuffles !== before.shuffles || es.enc.nextEnemyUid !== before.nextEnemy;
}

/**
 * A transposition key for a player-phase sample: everything that can change
 * what the rest of the turn does. The unseen and discard orders are in it:
 * with chance plays searched like any other (`chanceSamples: 0`), two orders
 * of plays can shuffle the discard (rule 18) in different orders and so draw
 * different cards.
 */
export function nodeKey(es: EncSim): string {
  const enc = es.enc;
  const p = enc.player;
  const ts = enc.turnState;
  let k = `${es.run.hp}|${p.energy}|${p.block}|${p.drunk}|${p.statuses.grit},${p.statuses.exposed},${p.statuses.shaken},${p.statuses.bleeding}|${p.firstDrinkUsed ? 1 : 0}|`;
  for (const h of enc.piles.hand) k += `${h.uid}${h.paired ? "p" : ""},`;
  k += `|${enc.piles.window.join(",")}|${enc.piles.discard.join(",")}:${enc.piles.exhausted.join(",")}|${enc.piles.habits.join(",")}|${enc.piles.unseen.join(",")}|`;
  for (const e of enc.enemies) {
    const s = e.statuses;
    k += `${e.uid}:${e.hp}:${e.block}:${s.grit},${s.exposed},${s.shaken},${s.bleeding}:${e.intent === null ? "-" : e.intent.action + (e.intent.hesitate ? "h" : "")};`;
  }
  for (const st of enc.progress.steps) k += `${st.placed}${st.filled ? "f" : ""}${st.survived}${st.def.name},`;
  const o = enc.progress.optional;
  if (o !== null) k += `o${o.placed}${o.filled ? "f" : ""}`;
  const m = enc.progress.meter;
  if (m !== null) k += `m${m.filled}`;
  k += `|${ts.spendDelta},${enc.encounterSpendDelta},${ts.bothPlayed.join(".")},${ts.bothPaired.length},${ts.placed ? 1 : 0},${ts.played},${ts.nextPlayHasBoth ? 1 : 0}|${enc.delayed.length}|${enc.swaps.length}|${es.run.flags.length}|${enc.bonusRewards.length}|${enc.outcome ?? ""}`;
  return k;
}
