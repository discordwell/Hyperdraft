// Encounter lifecycle and playing cards. Unit: engine (U1).

import type { CaseId, CardUid, EnemyId, EnemyUid, StepKey } from "../ids.ts";
import { enemyUid } from "../ids.ts";
import type { ActNo, CardFace, CastRef } from "../content.ts";
import type { EncSim, Sim } from "../rules.ts";
import type { ActiveSwap, EncounterState, EnemyState } from "../state.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import type { EncounterKey } from "../rng-keys.ts";
import { rollIndex } from "../rng.ts";
import { noStatuses } from "../statuses.ts";
import { caseDef, defOf, enemyDef, encSim, faceOf } from "./lookup.ts";
import { effectiveCase, enemyMaxHp } from "../run/difficulty.ts";
import { closeCase } from "../run/rewards.ts";
import { formDrawPile, removeFromHand } from "./zones.ts";
import { runEffect, drive } from "./interpreter.ts";
import { fireHook } from "./triggers.ts";
import { showEnemyIntent, showIntents } from "./intents.ts";
import { startPlayerTurn } from "./turn.ts";
import { meterView, stepViews } from "../view.ts";

export type EncounterStart = {
  readonly caseId: CaseId;
  /** Rule 148: the soured version of the case. */
  readonly soured: boolean;
  /** Street cases are keyed by act and day (rng-keys.ts encounterKey). */
  readonly street: { readonly act: ActNo; readonly day: number } | null;
};

/** Rule 146: a fixed name, or one chosen from the closed cases it lists, with a fallback. */
function castName(sim: Sim, key: EncounterKey, slot: number, cast: CastRef | null): string | null {
  if (cast === null) return null;
  if (cast.cast === "fixed") return cast.name;
  const closed = cast.choices.filter((c) => sim.state.run.closed.includes(c.case));
  if (closed.length === 0) return cast.fallback;
  const chosen = closed[rollIndex(sim.state.run, rngKeys.cast(key, slot), closed.length)];
  if (chosen === undefined) throw new Error("unreachable: cast roll out of range");
  return chosen.name;
}

/** Rule 139: flag swaps are in force from the start of the encounter when their flag is set then. */
function flagSwaps(sim: Sim, caseId: CaseId): ActiveSwap[] {
  const { content } = sim.game;
  const flags = sim.state.run.flags;
  const out: ActiveSwap[] = [];
  const scene = caseDef(content, caseId).scene.pattern;
  for (const s of scene?.swaps ?? []) {
    if (s.when.swap === "flag" && flags.includes(s.when.flag)) out.push({ actor: { actor: "scene" }, from: s.from, to: s.to });
  }
  for (const def of Object.values(content.enemies)) {
    for (const s of def.pattern.swaps) {
      if (s.when.swap === "flag" && flags.includes(s.when.flag)) out.push({ actor: { actor: "enemy", enemy: def.id }, from: s.from, to: s.to });
    }
  }
  return out;
}

/** A new enemy at full HP with no intent yet. */
function newEnemy(es: EncSim, enemy: EnemyId, arrival: Arrival): EnemyState {
  const hp = enemyMaxHp(es.game, es.run, es.enc.tier, enemyDef(es.game.content, enemy));
  const uid = enemyUid(es.enc.nextEnemyUid);
  es.enc.nextEnemyUid += 1;
  const state: EnemyState = {
    uid,
    enemy,
    cast: arrival.cast,
    ownStep: arrival.ownStep,
    hp,
    maxHp: hp,
    block: 0,
    statuses: noStatuses(),
    cursor: { taken: 0, lastPick: null },
    intent: null,
  };
  es.enc.enemies.push(state);
  es.log.emit({ e: "arrived", enemy: uid, def: enemy, hp, cast: arrival.cast });
  return state;
}

/**
 * Rule 95, in order: the deck shuffled into the draw pile (shuffle 1); Drunk,
 * Block and statuses cleared; start-of-encounter triggers (relics in the order
 * got); every enemy and the Scene show their first intents; turn 1 starts.
 * The case is adjusted first (run/difficulty.ts effectiveCase) and its
 * progress built by `game.rules.caseTrack.init`. Sets the screen to the encounter.
 */
export function startEncounter(sim: Sim, start: EncounterStart): void {
  const { game, state, log } = sim;
  const run = state.run;
  const def = effectiveCase(game, run, start.caseId, start.soured);
  const key = encounterKey(start.caseId, start.street);
  const enc: EncounterState = {
    key,
    caseId: start.caseId,
    tier: def.tier,
    soured: start.soured,
    heatTurn: def.heatTurn,
    turn: 0,
    phase: "player",
    outcome: null,
    // Rule 95's "your Drunk, Block and statuses are cleared": a new encounter starts with none.
    player: { energy: 0, block: 0, drunk: 0, statuses: noStatuses(), firstDrinkUsed: false },
    piles: { window: [], unseen: [], hand: [], discard: [], exhausted: [], habits: [], resolving: null },
    enemies: [],
    nextEnemyUid: 1,
    scene: { cursor: { taken: 0, lastPick: null }, intent: null },
    progress: game.rules.caseTrack.init(game, def, run),
    swaps: flagSwaps(sim, start.caseId),
    turnState: { spendDelta: 0, bothPlayed: [], placed: false },
    encounterSpendDelta: 0,
    shuffles: 0,
    bonusRewards: [],
    pending: null,
  };
  state.screen = { screen: "encounter", enc };
  const es = encSim(sim);

  log.open("encounterStart", def.name);
  log.emit({ e: "encounterStarted", case: start.caseId, heatTurn: def.heatTurn, steps: stepViews(enc.progress), meter: meterView(enc.progress) });
  def.enemies.forEach((slot, i) => {
    if (slot.ifFlag !== undefined && !run.flags.includes(slot.ifFlag)) return;
    newEnemy(es, slot.enemy, { cast: castName(sim, key, i, slot.cast), ownStep: slot.ownStep });
  });
  formDrawPile(es);
  fireHook(es, { on: "encounterStart" });
  drive(es);
  // Rules 35 and 141: a current step that is already complete at the start (a
  // Defeat with no such enemy, or starting progress that fills it) fills now.
  settle(es);
  if (enc.outcome === null) showIntents(es, 1);
  log.close();

  if (enc.outcome === null) startPlayerTurn(es);
}

/**
 * Called by `step` once `enc.outcome` is set. Rule 97: Exhausted cards and
 * Habits return, Drunk, Block and statuses clear, `encounter`-lifetime cards
 * leave the deck. Records `run.lastEncounter`. Victory -> run/rewards.ts
 * closeCase; loss -> rule 99, the `over` screen.
 */
export function finishEncounter(es: EncSim): void {
  const { enc, run, log } = es;
  const result = enc.outcome;
  if (result === null) throw new Error("finishEncounter before the encounter ended");
  log.open("encounterEnd", result);
  log.emit({ e: "encounterEnded", result, turn: enc.turn });
  run.lastEncounter = { case: enc.caseId, result, turns: enc.turn };
  // Rule 97: every card goes back to the deck, since the encounter's zones go
  // with its screen; temporary cards and Bruise-like Junk leave it (rule 144).
  for (const card of Object.values(run.deck)) {
    if (card.lifetime !== "encounter") continue;
    delete run.deck[card.uid];
    log.emit({ e: "cardRemoved", card: card.uid });
  }
  enc.pending = null;
  if (result === "victory") {
    closeCase(es);
  } else {
    // Rule 99.
    es.state.screen = { screen: "over", result: "lost" };
    log.emit({ e: "runEnded", result: "lost" });
  }
  log.close();
}

/** Whether the card in hand can be played now: rules 9, 15, 71, 81 (via rules.drink.canPlay), and no pending choice. */
export function canPlayCard(es: EncSim, uid: CardUid): boolean {
  const { enc } = es;
  if (enc.outcome !== null || enc.pending !== null || enc.phase !== "player") return false;
  if (!enc.piles.hand.some((h) => h.uid === uid)) return false;
  const face = faceOf(es.game, es.run, uid);
  // Rule 9: Junk cannot be played.
  if (face === null) return false;
  // Rule 15.
  if (face.cost > enc.player.energy) return false;
  // Rule 71.
  if (needsTarget(face) && enc.enemies.length === 0) return false;
  // Rule 81.
  return es.game.rules.drink.canPlay(es, face);
}

/** Whether any value inside this data names the `chosen` selector. */
function namesChosen(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(namesChosen);
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (record["sel"] === "chosen") return true;
  return Object.values(record).some(namesChosen);
}

/** Rule 71: whether a face's effect uses the `chosen` selector anywhere, `if` branches included. */
export function needsTarget(face: CardFace): boolean {
  return namesChosen(face.effect);
}

/**
 * Rules 15-16, 7: the card leaves the hand at once (into `piles.resolving`),
 * energy is paid, a Both card is recorded in `turnState.bothPlayed`, and its
 * effect runs with ctx { source: card, target, paired as it left the hand }.
 * The frame's `done` moves it on via finishCardPlay.
 */
export function playCard(es: EncSim, uid: CardUid, target: EnemyUid | null): void {
  const { enc, log } = es;
  const face = faceOf(es.game, es.run, uid);
  if (face === null) throw new Error(`card ${uid} cannot be played`);
  const def = defOf(es.game, es.run, uid);
  const at = enc.piles.hand.findIndex((h) => h.uid === uid);
  const held = enc.piles.hand[at];
  if (held === undefined) throw new Error(`card ${uid} is not in the hand`);
  // Rule 94: Paired is read as the card leaves the hand.
  const paired = held.paired;
  removeFromHand(es, uid);
  if (face.cost !== 0) {
    enc.player.energy -= face.cost;
    log.emit({ e: "energy", delta: -face.cost, after: enc.player.energy });
  }
  if (face.keywords.includes("both")) enc.turnState.bothPlayed.push(uid);
  runEffect(
    es,
    face.effect,
    { source: { src: "card", card: uid, attack: def.type === "attack" }, target, subject: null, paired },
    { done: "cardPlayed", card: uid },
  );
}

/** Rule 16 / 5 / 6: after the text finishes, to the discard pile, Habits in play, or Exhausted. */
export function finishCardPlay(es: EncSim, uid: CardUid): void {
  const { piles } = es.enc;
  if (piles.resolving !== uid) throw new Error(`card ${uid} is not resolving`);
  piles.resolving = null;
  const def = defOf(es.game, es.run, uid);
  const face = faceOf(es.game, es.run, uid);
  if (def.type === "habit") {
    piles.habits.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "habits", index: piles.habits.length - 1 });
  } else if (face !== null && face.keywords.includes("exhaust")) {
    piles.exhausted.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "exhausted", index: piles.exhausted.length - 1 });
  } else {
    piles.discard.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "discard", index: piles.discard.length - 1 });
  }
}

/**
 * Rule 69 after each hit: a player at 0 HP sets outcome "loss" (checked
 * first); enemies at 0 HP are removed (rule 58); then caseTrack.settle fills
 * Defeat steps and checks victory (rule 40).
 */
export function settle(es: EncSim): void {
  const { enc } = es;
  if (enc.outcome !== null) return;
  if (es.run.hp <= 0) {
    enc.outcome = "loss";
    return;
  }
  for (const dead of enc.enemies.filter((e) => e.hp <= 0)) defeatEnemy(es, dead.uid, "killed");
  es.game.rules.caseTrack.settle(es);
}

/** Rule 58: removes the enemy now; fleeing counts as defeated. Emits `defeated`. Does not settle. */
export function defeatEnemy(es: EncSim, uid: EnemyUid, how: "killed" | "fled"): void {
  const at = es.enc.enemies.findIndex((e) => e.uid === uid);
  if (at === -1) return;
  es.enc.enemies.splice(at, 1);
  es.log.emit({ e: "defeated", enemy: uid, how });
}

export type Arrival = { readonly cast: string | null; readonly ownStep: StepKey | null };

/**
 * Rule 54: joins the right end of the row with full HP (run/difficulty.ts
 * enemyMaxHp). During the player's turn it shows its intent at once; during
 * the enemy turn it waits for rule 53. Returns its uid.
 */
export function addEnemy(es: EncSim, enemy: EnemyId, arrival: Arrival): EnemyUid {
  const added = newEnemy(es, enemy, arrival);
  // DESIGN 5.4: an arrival during the player's turn shows its intent for this turn, so it acts on this enemy turn.
  if (es.enc.phase === "player" && es.enc.turn > 0) showEnemyIntent(es, added.uid, es.enc.turn);
  return added.uid;
}
