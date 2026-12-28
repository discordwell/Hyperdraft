// The forward model a search bot plays in (bible part 3 section 4: "Bots see
// only what a player sees"). A bot never gets the true GameState. It gets a
// PublicModel, which hands out honest samples (core's publicSample, which owns
// the list of hidden fields, with the map's unnamed cases dealt again:
// honest-sample.ts), every one keyed by a fingerprint of public information. A
// sample is therefore a function of what the player can see, and
// test/hidden.test.ts checks that changing the seed or the unseen order
// never changes a decision, test/honest-sample.test.ts that an unnamed stop's
// case never does.
//
// Inside an encounter the bots step samples with core's exported engine
// functions instead of `step`, which re-derives every legal action to check
// the one given (the search only applies actions it enumerated itself).

import type { Action, CardUid, CaseProgress, EncSim, EnemyState, Game, GameState, HandCard, Json, Seed, StatusStacks, Statuses } from "@yard/core";
import { actInTurn, chooseCard, chooseStep, cloneState, createLog, doneChoosing, encSim, giveAnswer, placeScried, playCard, progressSteps, publicSample, seed, statusTableOf } from "@yard/core";
import { deckKey } from "./deck-change.ts";
import { Fingerprint } from "./fingerprint.ts";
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
    if (choice !== undefined) parts.push(-4, ...(choice.choice === "scryPlace" ? [...choice.revealed, -5, choice.shuffledAt ?? -1] : choice.choice === "fromList" ? [-8, choice.taken, choice.play?.card ?? -1, choice.play?.target ?? -1, ...choice.laid] : [choice.remaining, ...(choice.choice === "exhaustFromHand" ? [...(choice.cards ?? []), ...(choice.marked === undefined ? [] : [-9, ...choice.marked]), ...(choice.steps === undefined ? [] : [-6, choice.steps.length])] : [])]));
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
  return encSim({ game, state: cloneState(state, game), log: quiet });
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
      chooseCard(es, a.card, a.on, a.to);
      return;
    case "chooseStep":
      chooseStep(es, a.step);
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

/** What waits on the fight for later: a blow not felt yet, an odd symbol that fitted nothing. */
function putWaiting(f: Fingerprint, enc: EncSim["enc"]): void {
  if (enc.late !== undefined) f.whole(enc.late.due).whole(enc.late.waits);
  if (enc.misfits !== undefined) f.whole(-1 - enc.misfits);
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
  const { enc, run } = es;
  const { player: p, piles, progress, turnState: ts } = enc;
  const f = new Fingerprint();
  f.whole(run.hp).whole(p.energy).whole(p.block).whole(p.drunk).whole(p.firstDrinkUsed ? 1 : 0);
  putWaiting(f, enc);
  putStatuses(f, es.game, p.statuses);
  f.whole(piles.hand.length);
  for (const h of piles.hand) f.whole(h.uid).whole((h.paired ? 1 : 0) + (h.miss === true ? 2 : 0) + (h.dead === true ? 4 : 0) + (h.free === true ? 8 : 0));
  f.wholes(piles.window).wholes(piles.discard).wholes(piles.exhausted).wholes(piles.habits).wholes(piles.unseen);
  f.whole(enc.enemies.length);
  for (const e of enc.enemies) {
    f.whole(e.uid).whole(e.hp).whole(e.block);
    putStatuses(f, es.game, e.statuses);
    putIntent(f, e);
    f.whole(enc.bribed?.[e.uid] ?? 0);
  }
  for (const st of progressSteps(progress)) f.whole(st.placed).whole(st.filled ? 1 : 0).text(st.def.name);
  putExtras(f, progress);
  f.whole(enc.rack?.length ?? -1);
  if (enc.rack !== undefined) for (const r of enc.rack) f.whole(r.card);
  f.whole(enc.taken?.length ?? -1);
  if (enc.taken !== undefined) for (const t of enc.taken) f.whole(t.card).whole(t.by);
  f.wholes(ts.bothPlayed).whole(ts.bothPaired.length).whole(ts.bothDead.length);
  // The drinks played change what the rest of the turn does (Breath Mints); the marks are on the hand cards above.
  putTurn(f, es).whole(ts.drinksPlayed);
  const k = f.toString();
  return k + restKey(es);
}

/** What a foe is about to do, and what he owes the case when he goes. */
function putIntent(f: Fingerprint, { intent, justIn, nextStopped, pinned }: EnemyState): void {
  f.whole(pinned ?? 0);
  f.whole((justIn ? 1 : 0) + (intent === null ? 2 : intent.hesitate ? 4 : 0) + (nextStopped === true ? 8 : 0));
  if (intent !== null) f.text(intent.action);
}

/** The optional step and the meter. */
function putExtras(f: Fingerprint, { optional, meter }: CaseProgress): void {
  if (optional === null) f.whole(-1);
  else f.whole(optional.placed).whole(optional.filled ? 1 : 0);
  f.whole(meter === null ? -1 : meter.filled);
}

/** The turn's own counts, and how much of the rest there is. */
function putTurn(f: Fingerprint, { enc, run }: EncSim): Fingerprint {
  const ts = enc.turnState;
  f.whole(ts.spendDelta - (ts.answered ?? 0)).whole(enc.encounterSpendDelta).whole(ts.placed ? 1 : 0).whole(ts.played).whole(ts.nextPlayHasBoth ? 1 : 0).whole(ts.early?.length ?? 0);
  f.text(ts.sleepsOn ?? "").text(ts.twice ?? "").text(enc.sleptOn ?? "");
  return f.whole(enc.delayed.length).whole(enc.swaps.length).whole(run.flags.length).whole(enc.bonusRewards.length).whole(enc.wasHit ? 1 : 0).text(enc.outcome ?? "");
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
function statusIdsOf(game: Game): readonly string[] {
  let ids = statusIds.get(game);
  if (ids === undefined) statusIds.set(game, (ids = statusTableOf(game).map((d) => d.id)));
  return ids;
}

/** A unit's stacks as `statusKey` tells them. */
function putStatuses(f: Fingerprint, game: Game, s: Statuses): void {
  const stacks = s as unknown as StatusStacks;
  for (const id of statusIdsOf(game)) f.whole(stacks[id] ?? 0);
}

/**
 * A unit's stacks of each of the game's statuses, in its table's order (core statuses.ts): the four classic ids read as
 * they always did, and a game's own ids and a fifth status count too (wave 4b: keyed by the classic four alone, two
 * states that differed only in a game's own status shared a key, and the search took one for the other).
 */
export function statusKey(game: Game, s: Statuses): string {
  const stacks = s as unknown as StatusStacks;
  return statusIdsOf(game).map((id) => stacks[id] ?? 0).join(",");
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
  const { player: p, piles, progress, turnState: ts } = enc;
  const f = new Fingerprint();
  const put = (one: Fingerprint, uid: CardUid): Fingerprint => {
    const c = es.run.deck[uid];
    return c === undefined ? one.whole(-1) : one.text(c.card).whole(c.tier > 0 ? 1 : 0);
  };
  const inHand = (one: Fingerprint, h: HandCard): void => void put(one, h.uid).whole((h.paired ? 1 : 0) + (h.free === true ? 2 : 0));
  f.whole(es.run.hp).whole(p.energy).whole(p.block).whole(p.drunk).whole(p.firstDrinkUsed ? 1 : 0);
  putWaiting(f, enc);
  putStatuses(f, es.game, p.statuses);
  // Playing one copy of a card or the other leaves the same hand in another order. A game whose modules list its moves
  // reads its hand as a set; the others' keys keep the order they always had.
  f.whole(piles.hand.length);
  if (listsMoves(es.game)) f.anyOrder(piles.hand, inHand);
  else for (const h of piles.hand) inHand(f, h);
  f.whole(piles.window.length);
  for (const uid of piles.window) put(f, uid);
  f.anyOrder(piles.discard, put).anyOrder(piles.exhausted, put).anyOrder(piles.habits, put).anyOrder(piles.unseen, put);
  f.anyOrder(enc.enemies, (one, e) => {
    one.text(e.enemy).whole(e.hp).whole(e.block).text(e.ownStep ?? "").json(e.cursor as unknown as Json);
    putStatuses(one, es.game, e.statuses);
    putIntent(one, e);
  });
  f.whole(enc.rack?.length ?? -1);
  if (enc.rack !== undefined) for (const r of enc.rack) f.text(r.favor);
  f.whole(enc.taken?.length ?? -1);
  if (enc.taken !== undefined) f.anyOrder(enc.taken, (one, t) => void put(one, t.card));
  f.whole(enc.down?.length ?? 0);
  if (enc.down !== undefined) for (const d of enc.down) f.text(d.enemy.enemy).whole(d.enemy.maxHp).whole(d.up);
  for (const st of progressSteps(progress)) f.whole(st.placed).whole(st.filled ? 1 : 0);
  putExtras(f, progress);
  f.anyOrder(ts.bothPlayed, put).whole(ts.bothPaired.length);
  putTurn(f, es);
  const k = f.toString();
  return k + restKey(es, true);
}
