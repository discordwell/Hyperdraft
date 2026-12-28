// Encounter lifecycle and playing cards. Unit: engine (U1).

import type { FallenFoe, MechanicId, PlayedTo } from "../mechanic.ts";
import { aimedTo, initEncMech, mechAct, mechAimable, mechAtNobody, mechHeir, mechJunkFace, mechKeepsUp, mechPlayedTo, mechFoeStands, mechPlaying, mechRefusal, mechShort, payShort, runCardDone, runCardExhausted, runCardPlayed, runFightClose, runFoeCame, runFoeFell, runFoeGone } from "../mechanic.ts";
import type { ActionId, CardUid, CaseId, EnemyId, EnemyOrigin, EnemyUid, StepKey } from "../ids.ts";
import { enemyUid } from "../ids.ts";
import type { ActNo, CardFace, CastRef, Content, EnemyDef, EnemySlot, Mark, PatternSwap } from "../content.ts";
import { dealRule } from "../content.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import type { DefeatHow } from "../events.ts";
import { lendCaseCards } from "./deals.ts";
import { favorOf, isFavor, setRack, takeAwayTargets, useFavor } from "./favors.ts";
import type { ActiveSwap, DealtJob, EffectCtx, EncounterState, EnemyState, RunState } from "../state.ts";
import { freshTurnState } from "../state.ts";
import type { Effect, OpKind } from "../ops.ts";
import { fact } from "../fact.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import type { RngKey } from "../rng-keys.ts";
import { rollFrom, shuffled } from "../rng.ts";
import { noStatuses, statusTableOf } from "../statuses.ts";
import { caseDef, defOf, enemyByUid, enemyDef, encSim, faceOf, momentOf, touchable } from "./lookup.ts";
import { effectiveCase, enemyMaxHp } from "../run/difficulty.ts";
import { closeCase } from "../run/rewards.ts";
import { formDrawPile, removeFromHand, toDiscard, toDrawTop, toExhausted, toHandFree, toHandOrDiscard, usedUpAsPlayed, turnUp, noteExhausted } from "./zones.ts";
import { runEffect, drive, runPushed } from "./interpreter.ts";
import { fireHook, staticTotal } from "./triggers.ts";
import { markMargin } from "./forks.ts";
import { showEnemyIntent, showIntents } from "./intents.ts";
import { closesAfterBlows } from "./enemy-turn.ts";
import { spentNone, startPlayerTurn } from "./turn.ts";
import { opensFirst } from "./pick.ts";
import { meterView, trackBeats } from "../view.ts";
import { NO_STEP } from "../stage.ts";
import { hitsNobody, missSweeps, playCost, willMiss } from "./drunk.ts";
import { changeEnergy, energySaid, paysGold } from "./energy.ts";
import { checkCleared, initWaves, nobodyToCall, wayOf } from "./waves.ts";
import { progressSteps, slotComes } from "../query.ts";
import { layDown, lying, staysDown, takeAway } from "./down.ts";
import { giveBack, handOn, heldBy } from "./taken.ts";
import { comesDue, pinnable } from "./pins.ts";
import { sentTo, withMore } from "../run/jobs.ts";
import { ruleCited, sumSaid, sumShort, wordsOf } from "../text/words.ts";
import { kitHolds } from "../run/kit.ts";

export type EncounterStart = {
  readonly caseId: CaseId;
  /** Rule 148: the soured version of the case. */
  readonly soured: boolean;
  /** Street cases are keyed by act and day (rng-keys.ts encounterKey). */
  readonly street: { readonly act: ActNo; readonly day: number } | null;
  /** The kind of lead that brings you there (run/jobs.ts). */
  readonly job?: DealtJob | undefined;
  /** It takes no day (content `CallerGift` tonight). */
  readonly tonight?: true;
};

/**
 * Rule 146: a fixed name, or one chosen from the closed cases it lists, with a
 * fallback. A case's enemy rolls on its slot's key; an arrival that names a
 * cast (SummonOp.cast) rolls on its own origin's key. A person is one person:
 * a name an enemy of this encounter shows or showed is not chosen again (screen
 * M3, 2026-12-04: Sorkin's Vault opened on two Debtors both shown as June Lacey).
 */
export function castName(sim: Sim, roll: RngKey, cast: CastRef | null): string | null {
  if (cast === null) return null;
  if (cast.cast === "fixed") return cast.name;
  const screen = sim.state.screen;
  // Defeated or fled ones too: Leon Hatch, beaten twice in Sorkin's Vault, came in a third time (tune-midcheck, 2026-12-06).
  const shown = screen.screen === "encounter" ? [...screen.enc.enemies, ...(screen.enc.down ?? []).map((d) => d.enemy), ...screen.enc.defeated].flatMap((e) => (e.cast === null ? [] : [e.cast])) : [];
  const closed = cast.choices.filter((c) => sim.state.run.closed.includes(c.case) && !shown.includes(c.name));
  if (closed.length === 0) return cast.fallback;
  // Rule 129: closing another case changes the name only when one of its names is the one drawn. A case may give several.
  const chosen = rollFrom(sim.state.run, roll, closed, (c) => `${c.case}/${c.name}`);
  if (chosen === undefined) throw new Error("unreachable: cast roll out of range");
  return chosen.name;
}

/**
 * Rules 139, 193: flag and piece swaps are in force from the start of the encounter when their flag is set then, or
 * the kit holds a piece of their kind then, in each pattern's order.
 */
function flagSwaps(sim: Sim, caseId: CaseId): ActiveSwap[] {
  const { content } = sim.game;
  const run = sim.state.run;
  const holds = (s: PatternSwap): boolean => (s.when.swap === "flag" ? run.flags.includes(s.when.flag) : s.when.swap === "piece" && kitHolds(run.kit, s.when.kind));
  const out: ActiveSwap[] = [];
  const scene = caseDef(content, caseId).scene.pattern;
  for (const s of scene?.swaps ?? []) if (holds(s)) out.push({ actor: { actor: "scene" }, from: s.from, to: s.to });
  for (const def of Object.values(content.enemies)) {
    for (const s of def.pattern.swaps) if (holds(s)) out.push({ actor: { actor: "enemy", enemy: def.id }, from: s.from, to: s.to });
  }
  return out;
}

/** The place in an enemy's order of one of its moves, from 0: its opener, then its cycle. */
function placeOf(def: EnemyDef, move: ActionId): number {
  const { opener, then } = def.pattern;
  const at = [...opener, ...(then.kind === "cycle" ? then.order : [])].indexOf(move);
  if (at === -1) throw new Error(`${def.id} has no ${move} in its order to open on`);
  return at;
}

/** The moves a slot names, each one of the enemy's own. */
function movesOf(def: EnemyDef, moves: readonly ActionId[]): readonly ActionId[] {
  for (const m of moves) if (!def.pattern.actions.some((a) => a.id === m)) throw new Error(`${def.id} has no ${m} to open with`);
  return moves;
}

/** A new enemy at full HP with no intent yet. Its uid is its place in `arrived`. */
function newEnemy(es: EncSim, enemy: EnemyId, arrival: Arrival): EnemyState {
  const def = enemyDef(es.game.content, enemy);
  const hp = arrival.hp ?? enemyMaxHp(es.game, es.run, def, caseDef(es.game.content, es.enc.caseId));
  const left = arrival.left ?? hp;
  const from = arrival.opensOn === undefined ? 0 : placeOf(def, arrival.opensOn);
  es.enc.arrived.push(arrival.origin);
  const uid = enemyUid(es.enc.arrived.length);
  const state: EnemyState = {
    uid,
    origin: arrival.origin,
    enemy,
    cast: arrival.cast,
    ownStep: arrival.ownStep,
    hp: left,
    maxHp: hp,
    block: 0,
    statuses: noStatuses(statusTableOf(es.game)),
    cursor: { taken: from + (arrival.skip ?? 0), ...(from === 0 ? {} : { from }), ...(arrival.opensWith === undefined ? {} : { first: movesOf(def, arrival.opensWith) }), lastPick: null, prevPick: null },
    intent: null,
    justIn: false,
    exposedFresh: false,
    ...(arrival.beside === true ? { beside: true as const } : {}),
  };
  es.enc.enemies.splice(arrival.at ?? es.enc.enemies.length, 0, state);
  if (arrival.was !== undefined) es.enc.defeated = es.enc.defeated.filter((d) => d.caged !== arrival.was);
  es.log.emit({ e: "arrived", enemy: uid, def: enemy, name: def.name, hp: left, cast: arrival.cast, from: arrival.from, ...(arrival.at === undefined ? {} : { at: arrival.at }), ...(arrival.was === undefined ? {} : { was: arrival.was }), ...(arrival.told === undefined ? {} : { told: arrival.told }) });
  return state;
}

/**
 * Rule 95, in order: the deck shuffled into the draw pile (shuffle 1); Drunk,
 * Block and statuses cleared; start-of-encounter triggers (relics in the order
 * got); every enemy and the Scene show their first intents; turn 1 starts.
 * The case is adjusted first (run/difficulty.ts effectiveCase) and its
 * progress built by `game.rules.goals.init`; each module's fight state
 * (mechanic.ts) is made before the first intents show. Sets the screen to the encounter.
 */
export function startEncounter(sim: Sim, start: EncounterStart): void {
  const { game, state, log } = sim;
  const run = state.run;
  delete run.onward;
  const def = withMore(game, run, effectiveCase(game, run, start.caseId, start.soured), start.job);
  const key = encounterKey(start.caseId, start.street);
  const enc: EncounterState = {
    key,
    caseId: start.caseId,
    tier: def.tier,
    soured: start.soured,
    ...(start.job === undefined ? {} : { job: start.job }),
    ...(start.tonight === undefined ? {} : { tonight: start.tonight }),
    turn: 0,
    phase: "player",
    outcome: null,
    // Rule 95's "your Drunk, Block and statuses are cleared": a new encounter starts with none.
    player: { energy: paysGold(game) ? Math.max(0, state.run.gold) : 0, block: 0, drunk: dealRule(game, "drunkAtLeast") ?? 0, statuses: noStatuses(statusTableOf(game)), firstDrinkUsed: false },
    piles: { window: [], unseen: [], hand: [], discard: [], exhausted: [], habits: [], resolving: null },
    enemies: [],
    arrived: [],
    defeated: [],
    scene: { cursor: { taken: 0, lastPick: null, prevPick: null }, intent: null },
    waves: initWaves(def),
    progress: game.rules.goals.init(game, def, run),
    // Rule 175: the opening line shows until your first action; Augie stands at the open beat's first step.
    stage: { augie: def.beats[0]?.steps[0].key ?? NO_STEP, line: def.opening === null ? null : "opening" },
    swaps: flagSwaps(sim, start.caseId),
    turnState: freshTurnState(),
    encounterSpendDelta: 0,
    shuffles: 0, scried: 0,
    bonusRewards: [],
    delayed: [],
    pending: null,
  };
  state.screen = { screen: "encounter", enc };
  const es = encSim(sim);

  log.open("encounterStart", def.name);
  // Rule 95: the opening line, if any, is said first.
  log.emit({ e: "encounterStarted", case: start.caseId, beats: trackBeats(enc.progress), meter: meterView(enc.progress), augie: enc.stage.augie, opening: def.opening, ...(enc.player.energy === 0 ? {} : { energy: enc.player.energy }), ...(enc.player.drunk === 0 ? {} : { drunk: enc.player.drunk }) });
  const dealt = def.enemies.flatMap((slot, i) => (slot.dealt === true ? [i] : []));
  const places = shuffled(run.seed, rngKeys.places(key), dealt);
  def.enemies.forEach((at, seat) => {
    const i = at.dealt === true ? places[dealt.indexOf(seat)]! : seat;
    const slot = def.enemies[i]!;
    if (!slotComes(run, slot)) return;
    // Rule 129: a case's enemy is named by its slot, which a slot its flag leaves empty does not renumber.
    newEnemy(es, slot.enemy, { origin: `s${i}` as EnemyOrigin, cast: castName(sim, rngKeys.cast(key, i), slot.cast), ownStep: slot.ownStep, from: null, ...slotHealth(run, slot), ...(slot.opensOn === undefined ? {} : { opensOn: slot.opensOn }), ...(slot.skip === undefined ? {} : { skip: slot.skip }), ...opensWithOf(run, slot) });
  });
  const joins = game.content.acts.find((a) => a.act === run.act)?.joins;
  if (def.tier === "normal" && def.enemies.length > 0 && joins !== undefined && run.flags.includes(joins.flag)) newEnemy(es, joins.enemy, { origin: "joined" as EnemyOrigin, cast: null, ownStep: null, from: null });
  const sent = sentTo(run, def);
  if (sent !== null) newEnemy(es, sent, { origin: "sent" as EnemyOrigin, cast: null, ownStep: null, from: null });
  lendCaseCards(es);
  formDrawPile(es);
  turnUp(es);
  setRack(es);
  initEncMech(es);
  fireHook(es, { on: "encounterStart" });
  drive(es);
  // Rules 35 and 141: a step of the open beat that is already complete at the
  // start (starting progress that fills it) fills now.
  settle(es);
  // A foe that comes late (content `EnemySlot.late`) is just in: it shows the move it makes a turn later.
  const late = new Set(def.enemies.flatMap((slot, i) => (slot.late === true ? [`s${i}`] : [])));
  const atIt = new Set(def.enemies.flatMap((slot, i) => (run.difficulty === "hard" && slot.hardAtIt !== undefined ? [`s${i}`] : [])));
  if (enc.outcome === null) showIntents(es, 1, atIt);
  for (const e of enc.enemies) if (late.has(e.origin)) e.justIn = true;
  log.close();

  if (enc.outcome === null) startPlayerTurn(es);
}

/** The fight this one leads on to now that it is won, or null (content CaseDef `leadsOn`), where a module said it goes on (`leadOn`). */
const onwardTo = ({ game, enc }: EncSim): CaseId | null => (enc.onward !== undefined && enc.outcome === "victory" ? (caseDef(game.content, enc.caseId).leadsOn ?? null) : null);

/** A module's word that this fight, once it is won, goes on to the one its case leads on to: at once, or he is asked first, at the run's last fight (`RunState.onward`). */
export function leadOn(es: EncSim, how: NonNullable<EncounterState["onward"]>): void {
  if (caseDef(es.game.content, es.enc.caseId).leadsOn === undefined) throw new Error(`${es.enc.caseId} leads on to no fight`);
  es.enc.onward = how;
}

/**
 * Called by `step` once `enc.outcome` is set. Rule 97: Exhausted cards and
 * Habits return, Drunk, Block and statuses clear, `encounter`-lifetime cards
 * leave the deck. Records `run.lastEncounter`. Each module's run state closes
 * on the fight either way. Victory -> run/rewards.ts closeCase, or the fight it leads on to at once (`leadOn`), which
 * starts as any does; loss -> rule 99, the `over` screen.
 */
export function finishEncounter(es: EncSim): void {
  const { enc, run, log } = es;
  const result = enc.outcome;
  if (result === null) throw new Error("finishEncounter before the encounter ended");
  const way = wayOf(enc);
  log.open("encounterEnd", result);
  const next = onwardTo(es);
  log.emit({ e: "encounterEnded", result, way, turn: enc.turn, ...(next === null ? {} : { onward: next, ...(enc.onward === "asked" ? { asks: true as const } : {}) }) });
  run.lastEncounter = { case: enc.caseId, result, way, turns: enc.turn };
  // Rule 97: every card goes back to the deck, since the encounter's zones go
  // with its screen; temporary cards and Bruise-like Junk leave it (rule 144).
  for (const card of Object.values(run.deck)) {
    if (card.lifetime !== "encounter" && card.lifetime !== "favor") continue;
    delete run.deck[card.uid];
    // The blow that ended it may have been one of these, still in the middle of its play.
    if (enc.piles.resolving === card.uid) enc.piles.resolving = null;
    if (card.lifetime !== "favor") log.emit({ e: "cardRemoved", card: card.uid, ...(card.foes === true ? { foes: true } : {}) });
  }
  // They are out of every pile too: what closes the fight still reads the passives in force and the cards in hand.
  const { piles } = enc;
  const stays = (uid: CardUid): boolean => run.deck[uid] !== undefined;
  piles.hand = piles.hand.filter((h) => stays(h.uid));
  for (const pile of ["window", "unseen", "discard", "exhausted", "habits"] as const) piles[pile] = piles[pile].filter(stays);
  enc.pending = null;
  // The modules close on the fight closed: a card one loses for the run now leaves the deck at once (zones.ts loseForRun).
  const closed: EncSim = { ...es, closed: true };
  if (result === "victory") {
    // Ask T3-contract 4: a module's run state, and what it adds to the rewards, before the case closes and pays.
    runFightClose(closed);
    if (next !== null && enc.onward === "now") {
      if (!run.closed.includes(enc.caseId)) run.closed.push(enc.caseId);
      log.close();
      return startEncounter(es, { caseId: next, soured: false, street: null });
    }
    closeCase(es);
    // Counted once it has paid: the men it put on the floor are the next case's trouble (`Grudges`).
    // It is the last of them that closed it: one who walked out (a cup for him in the Jungle) was not put there.
    const last = enc.defeated.at(-1);
    if (way === "passed" && enc.tier === "normal" && progressSteps(enc.progress).length > 0 && last !== undefined && last.left !== true) run.byFists = (run.byFists ?? 0) + 1;
  } else {
    // A lost fight's module state reaches the run too (ask beast T7-lost-cells: the lost ending read the cells of the
    // fights won and left out the fight it was lost in), so the over screen reads the run as it stood. Rule 99.
    runFightClose(closed);
    es.state.screen = { screen: "over", result: "lost" };
    log.emit({ e: "runEnded", result: "lost" });
  }
  log.close();
}

/** The face a hand card is played with now: its own, or what the defining module gives a card with none (mechanic.ts `junkFace`); null where it can't be played. */
export const faceNow = (es: EncSim, uid: CardUid): CardFace | null => faceOf(es.game, es.run, uid) ?? mechJunkFace(es, uid);

/** Whether the card in hand can be played now: rules 9, 15, 71, 160, 167, each module's refusal (rule 81 is the first game's), and no pending choice. */
export function canPlayCard(es: EncSim, uid: CardUid): boolean {
  return cannotPlay(es, uid) === null;
}

/**
 * Why the card in hand cannot be played now, as the screen gives it beside
 * the card ("it costs 2 energy and you have 1 (rule 15)"), or null when it can.
 */
export function cannotPlay(es: EncSim, uid: CardUid): string | null {
  const { enc } = es;
  if (enc.outcome !== null || enc.phase !== "player") return "it is not your turn";
  if (enc.pending !== null) return enc.pending.choice.choice !== "scryPlace" ? "finish the choice on the screen first" : enc.pending.choice.take === undefined ? "finish the scry first" : "take one of the cards you look at first";
  // Rule 160: turnState.played counts plays whose text has finished, and no play can start while another is unfinished.
  const limit = es.game.content.economy.playsPerTurn.limit;
  const cite = (rule: number) => ruleCited(wordsOf(es.game), `rule ${rule}`);
  const favor = isFavor(es.run, uid);
  if (!favor && enc.turnState.played >= limit) return `you have played ${limit} cards this turn${cite(160)}`;
  if (favorOf(es, uid) === null && !enc.piles.hand.some((h) => h.uid === uid)) return "it is not in your hand";
  const face = faceNow(es, uid);
  if (!favor && enc.turnState.out?.includes(uid) === true && (dealRule(es.game, "playsFree") === true || face?.keywords.includes("onceATurn") === true)) return "it has been played this turn";
  if (face === null) return wordsOf(es.game).junkRefused ?? `Junk cannot be played${cite(9)}`;
  // Rule 167 with Iron Liver's price (V34d): an Attack card marked to miss costs more, and then hits.
  if (face.keywords.includes("unplayable")) return "it cannot be played";
  const cost = playCost(es, uid, face);
  const paid = cost !== face.cost;
  if (cost > enc.player.energy && mechShort(es, cost - enc.player.energy) === null) return paysGold(es.game) ? `it costs ${sumSaid(wordsOf(es.game), cost)} and you have ${sumShort(wordsOf(es.game), enc.player.energy)}` : `it costs ${energySaid(es.game, cost)}${paid ? " to hit" : ""} and you have ${enc.player.energy}${cite(15)}`;
  // A module that says how a card is played (mechanic.ts Plays) says what it aims at too, and that it aims at nothing now.
  if ((favor || es.game.rules.mechanics.defining.plays === undefined) && needsTarget(face) && targetsOf(es, uid, face).length === 0 && (favor || !playsAlone(es, uid, face))) {
    if (enc.enemies.length === 0) return `it targets an enemy and none is on the board${cite(71)}`;
    if (favor) return "there is nobody here he can take";
    // The game's own reason first: "No foe has any Block." says more than that nobody can be aimed at (mothlight's Moth-Eaten, 2026-12-24).
    if (face.effect.some((op) => op.op === "pin") && aimable(es, uid).length > 0) return "nobody here has enough health to pin it on";
    return mechRefusal(es, uid, face) ?? "it needs a target, and none can be aimed at now";
  }
  if (nobodyToCall(es, face.effect)) return "nobody is left to come in";
  if (face.effect.some((op) => op.op === "sleepOn") && !spentNone(es)) return (enc.turnState.answered ?? 0) > 0 ? "you have used some of your spend limit this turn" : "you can spend nothing this turn anyway";
  if (favor && enc.tier === "boss" && face.effect.some((op) => op.op === "getOut")) return "nobody can get you out of this one";
  return mechRefusal(es, uid, face);
}

/**
 * Whether any value inside this data names the `chosen` selector. An operation aimed at every enemy reads `chosen` in
 * its numbers as each enemy in turn (rule 68: "double each enemy's Bleeding"), so those name no target of the card's.
 */
export function namesChosen(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(namesChosen);
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (record["sel"] === "chosen") return true;
  const target = record["target"] as { readonly sel?: unknown } | undefined;
  if (typeof record["op"] === "string" && target?.sel === "allEnemies") return false;
  return Object.values(record).some(namesChosen);
}

const aimed = fact((effect: Effect): boolean => namesChosen(effect));

/** Rule 71: whether a face's effect uses the `chosen` selector anywhere, `if` branches included. */
export const needsTarget = (face: CardFace): boolean => aimed(face.effect);

/** What a card gives you whoever is there. A drink, a price or what goes to all of them is no reason to play it to an empty room. */
const GIVES: ReadonlySet<OpKind> = new Set(["block", "draw", "gainEnergy", "gainGrit", "scry", "fill", "heal"]);

/**
 * Whether an aimed card is played at nobody: with nobody on the board, for what it gives you, where the rest of it does
 * nothing; or where the module says so (mechanic.ts `atNobody`).
 * Regression (2026-12-24, a first player in a room with nobody in it): a card that says 6 damage and 4 Block could not
 * be played for the Block.
 */
export const playsAlone = (es: EncSim, uid: CardUid, face: CardFace): boolean => (es.enc.enemies.length === 0 && face.effect.some((op) => GIVES.has(op.op) && !namesChosen(op))) || mechAtNobody(es, uid);

/** Whether an Attack card does all it says twice where it does not miss (content `DealRules` landsTwice). */
export const landsTwice = (es: EncSim, uid: CardUid): boolean => dealRule(es.game, "landsTwice") === true && !isFavor(es.run, uid) && defOf(es.game, es.run, uid).type === "attack";

/**
 * Rules 15-16, 7, 167: the card leaves the hand at once (into `piles.resolving`),
 * energy is paid (V34d's extra for an Attack card marked to miss), an Attack
 * card marked to miss misses unless that extra was paid (its ctx carries
 * `misses`), a Both card (or the card V16's marker gives Both, which uses the
 * marker up) is recorded in `turnState.bothPlayed` with whether it was Paired
 * (V19) and whether its symbols were dead (rule 168), and its effect runs with
 * ctx { source: card, target, paired as it left the hand }. The frame's `done`
 * moves it on via finishCardPlay.
 */
export function playCard(es: EncSim, uid: CardUid, target: EnemyUid | null, how?: string): void {
  if (!opensFirst(es, uid, target, how)) playNow(es, uid, target, how);
}

/** `playCard` past the page a card opens before it is played (pick.ts). */
export function playNow(es: EncSim, uid: CardUid, target: EnemyUid | null, how?: string): void {
  const twice = es.enc.turnState.nextPlayTwice === true;
  if (twice) {
    const { nextPlayTwice: _twice, ...rest } = es.enc.turnState;
    es.enc.turnState = rest;
    // A Habit goes on happening twice for as long as it is in play. Regression (a player on Hard, 2026-12-24): only what it did as it was played did.
    if (!isFavor(es.run, uid) && defOf(es.game, es.run, uid).type === "habit") es.enc.habitsTwice = [...(es.enc.habitsTwice ?? []), uid];
  }
  const { face, ctx, cost, given } = startCardPlay(es, uid, target, how);
  // What the module did as it was played may have ended the fight, before the card's own words.
  if (es.enc.outcome !== null) return;
  const again = landsTwice(es, uid) && !hitsNobody(ctx);
  const effect = mechPlaying(es, uid, cost, playedEffect(es, face), given);
  runEffect(es, twice || again ? [...effect, ...effect] : effect, ctx, { done: "cardPlayed", card: uid });
  // The case waited for a blow that whoever was held still by this card no longer has.
  if (es.enc.pending === null && closesAfterBlows(es)) settle(es);
}

/**
 * The effect a card is played with: its face's, and for a Drink card (one with a Drink operation, rule 173) while a
 * relic's `drinkScries` is held (form F6), a scry of their total as the play's last step. The Drunk is added by then,
 * the card is still being played while the player answers, and what watches for the card comes after (rule 173). The
 * card's own text does not change: the relic's says it. The hand's copy of a play plays this too (text/hand.ts).
 */
export function playedEffect(es: EncSim, face: CardFace): Effect {
  if (!hasOp(face.effect, "drink")) return face.effect;
  const n = staticTotal(es, "drinkScries");
  return n > 0 ? [...face.effect, { op: "scry", n }] : face.effect;
}

/**
 * playCard up to its effect: the card leaves the hand, energy is paid, a miss
 * is read off the card, Both is recorded, and the modules' own step of a play
 * runs (a room rule that pitches the card beside it). Returns the face and the context
 * its effect runs with, so the screen can show a hand card's numbers, and its
 * miss, from the very state its effect starts in (text/hand.ts). Nothing is
 * rolled here (rule 170): the marks were rolled as the card was drawn.
 */
export function startCardPlay(es: EncSim, uid: CardUid, target: EnemyUid | null, how?: string): { readonly face: CardFace; readonly ctx: EffectCtx; readonly cost: number; /** It lay in the hand for nothing (`HandCard.free`), whatever else would have paid for it. */ readonly given: boolean } {
  const { enc, log } = es;
  const face = faceNow(es, uid);
  if (face === null) throw new Error(`card ${uid} cannot be played`);
  if (isFavor(es.run, uid)) {
    enc.piles.resolving = uid;
    log.emit({ e: "cardMoved", card: uid, from: "rack", to: "resolving", index: 0 });
    // He is asked now, so he owes you nothing from now on: what he does may end the fight, and no play finishes after that.
    useFavor(es, uid);
    runCardPlayed(es, uid, null);
    return { face, cost: 0, given: true, ctx: { source: { src: "card", card: uid, attack: false }, target, subject: null, paired: false } };
  }
  const def = defOf(es.game, es.run, uid);
  const at = enc.piles.hand.findIndex((h) => h.uid === uid);
  const held = enc.piles.hand[at];
  if (held === undefined) throw new Error(`card ${uid} is not in the hand`);
  // Rule 94: Paired is read as the card leaves the hand, and so are its marks (rules 167, 168), which end as it leaves.
  const paired = held.paired;
  const dead = held.dead === true;
  const misses = def.type === "attack" && willMiss(es, uid);
  const cost = playCost(es, uid, face);
  const short = cost - enc.player.energy;
  const health = short > 0 ? mechShort(es, short) : null;
  const spent = Math.min(cost, enc.player.energy);
  const next = enc.piles.hand[at + 1]?.uid ?? null;
  const uids = hasOp(face.effect, "spendBeside") ? enc.piles.hand.map((h) => h.uid) : null;
  removeFromHand(es, uid);
  changeEnergy(es, -spent);
  if (health !== null) payShort(es, health);
  const marked = enc.turnState.nextPlayHasBoth || enc.turnState.allBoth === true;
  enc.turnState.nextPlayHasBoth = false;
  if (enc.turnState.dealt !== undefined || enc.turnState.over !== undefined) {
    // Made anew and not deleted from: V8 turns a record that loses a member into a hash table, slow to read and to copy.
    const { dealt: _dealt, over: _over, ...rest } = enc.turnState;
    enc.turnState = rest;
  }
  if (face.keywords.includes("both") || marked) {
    const place = enc.turnState.bothPlayed.push(uid) - 1;
    if (paired) enc.turnState.bothPaired.push(place);
    if (dead) enc.turnState.bothDead.push(place);
  }
  const source = { src: "card", card: uid, attack: def.type === "attack" } as const;
  const aim = target === null ? null : aimedTo(es, uid, target);
  const ctx: EffectCtx = {
    source, target: aim, ...(how === undefined ? {} : { how }), subject: null, paired, ...(cost === 0 ? { free: true } : {}),
    ...(uids === null ? {} : { beside: { left: uids.slice(0, at).reverse(), right: uids.slice(at + 1) } }),
  };
  runCardPlayed(es, uid, next);
  const sweeps = misses ? missSweeps(es) : 0;
  return { face, cost, given: held.free === true, ctx: misses ? { ...ctx, misses: true, ...(sweeps === 0 ? {} : { sweeps }) } : ctx };
}

/**
 * A module's act in the player's turn (mechanic.ts Acts), as `step` and a player's search both make it: the module does
 * it, the fight settles, and what it pushed runs to its end or to the choice it asks for.
 */
export function actInTurn(es: EncSim, id: MechanicId, payload: string): void {
  es.enc.turnState.acts = (es.enc.turnState.acts ?? 0) + 1;
  mechAct(es, id, payload);
  settle(es);
  drive(es);
}

/** Sends the card whose play is finishing where the module says (mechanic.ts `playedTo`). */
function landAt(es: EncSim, uid: CardUid, to: PlayedTo): void {
  switch (to) {
    case "hand":
      return toHandOrDiscard(es, uid);
    case "top":
      return toDrawTop(es, uid);
    case "discard":
      return toDiscard(es, uid);
    case "exhausted":
      return toExhausted(es, uid);
  }
}

/**
 * Rule 16 / 5 / 6: after the text finishes, to the discard pile, Habits in
 * play, or Exhausted, or where the defining module sends it. The play has then finished (V2), a card that missed
 * fires `cardMissed` (V35), and then a card with a `drink` operation fires
 * `drinkPlayed` (V23), Hip Flask or not (rule 173). `ctx` is the context its
 * effect ran with.
 */
export function finishCardPlay(es: EncSim, uid: CardUid, ctx: EffectCtx): void {
  const { piles } = es.enc;
  if (piles.resolving !== uid) throw new Error(`card ${uid} is not resolving`);
  if (isFavor(es.run, uid)) {
    piles.resolving = null;
    es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "gone", index: 0 });
    return;
  }
  const def = defOf(es.game, es.run, uid);
  const face = faceNow(es, uid);
  const comes = es.enc.turnState.comesBack;
  if (comes !== undefined || es.enc.turnState.torn !== undefined || es.enc.turnState.goaded !== undefined || es.enc.turnState.cameIn !== undefined) {
    const { comesBack: _comes, torn: _torn, goaded: _goaded, cameIn: _cameIn, ...rest } = es.enc.turnState;
    es.enc.turnState = rest;
  }
  const to = mechPlayedTo(es, uid) ?? (comes === undefined || usedUpAsPlayed(es, uid) ? null : comes === "drawTop" ? "top" : "hand");
  if (to === "hand" && comes === "free") toHandFree(es, uid);
  else if (to !== null) landAt(es, uid, to);
  else {
    piles.resolving = null;
    if (def.type === "habit") {
      piles.habits.push(uid);
      es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "habits", index: piles.habits.length - 1 });
    } else if (face !== null && (face.keywords.includes("exhaust") || face.held !== undefined || usedUpAsPlayed(es, uid))) {
      piles.exhausted.push(uid);
      es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "exhausted", index: piles.exhausted.length - 1 });
      noteExhausted(es);
      runCardExhausted(es, uid);
    } else {
      piles.discard.push(uid);
      es.log.emit({ e: "cardMoved", card: uid, from: "resolving", to: "discard", index: piles.discard.length - 1 });
    }
  }
  es.enc.turnState.played += 1;
  if (counted(es.game.content).has(def.id)) es.enc.timesPlayed = { ...es.enc.timesPlayed, [def.id]: (es.enc.timesPlayed?.[def.id] ?? 0) + 1 };
  // Ask T3-played-out: under it, a shuffle this turn leaves the card in the discard pile (zones.ts shuffleDiscardIntoDraw).
  // One the module sent back to the hand or the draw pile is not out: it can be played again (beast, 2026-12-22).
  const back = piles.hand.some((h) => h.uid === uid) || piles.window.includes(uid);
  // Where every card is free (content `DealRules` playsFree) one that came back is out too, or it would be played without
  // end; and so is a card that says it is played once a turn.
  if ((es.game.content.tuning.playedStaysOut === true && !back) || dealRule(es.game, "playsFree") === true || face?.keywords.includes("onceATurn") === true) (es.enc.turnState.out ??= []).push(uid);
  const drink = face !== null && hasOp(face.effect, "drink");
  if (drink) {
    es.enc.turnState.drinksPlayed += 1;
    es.enc.drinks = (es.enc.drinks ?? 0) + 1;
  }
  if (def.type === "attack") es.enc.turnState.attacksPlayed = (es.enc.turnState.attacksPlayed ?? 0) + 1;
  // Pushed in reverse, so the miss's triggers run first, then the drink's.
  if (ctx.paired) fireHook(es, { on: "pairedPlayed", card: uid });
  if (drink) fireHook(es, { on: "drinkPlayed", card: uid });
  if (ctx.misses === true) fireHook(es, { on: "cardMissed", card: uid, target: ctx.target });
  markMargin(es, uid);
  runCardDone(es, uid, ctx.target, ctx.free === true);
}

/** The cards whose plays some card counts (the `timesPlayed` count). */
const counted = fact((content: Content): ReadonlySet<string> => new Set(JSON.stringify(Object.values(content.cards)).split('"count":"timesPlayed","card":"').slice(1).map((x) => x.slice(0, x.indexOf('"')))));

/** Whether an effect holds an operation of this kind anywhere, `if` branches included. */
function hasOp(effect: Effect, kind: OpKind): boolean {
  return effect.some((op) => op.op === kind || (op.op === "if" && (hasOp(op.then, kind) || hasOp(op.else, kind))));
}

/**
 * Rule 69 after each hit: a player at 0 HP sets outcome "loss" (checked
 * first); enemies at 0 HP are removed (rule 58), unless the defining module
 * keeps them (`atZero: "stays"`, ask T3-zero-say: it removes them itself);
 * then goals.settle fills Defeat steps and checks victory (rule 40); then
 * whether the room is cleared (rules 180-182, engine/waves.ts). Then, on your
 * turn and unless the encounter was won, `enemyDefeated` fires once for each
 * enemy removed here and each in `removed` (V25: fled, or a module's batch); the
 * running loop picks the triggers up.
 */
export function settle(es: EncSim, removed: readonly EnemyUid[] = []): void {
  const { enc } = es;
  if (enc.outcome !== null) return;
  if (es.run.hp <= 0 && !mechKeepsUp(es)) {
    enc.outcome = "loss";
    return;
  }
  const gone = [...removed];
  // Ask T3-zero-say: a game whose module keeps them at 0 removes them itself (defeatEnemies).
  const dead = staysAtZero(es.game) ? [] : enc.enemies.filter((e) => e.hp <= 0 && !mechFoeStands(es, e.uid));
  for (const e of dead) {
    defeatEnemy(es, e.uid, "killed");
    gone.push(e.uid);
  }
  if (gone.length > 0) gone.push(...fleeWithBoss(es));
  for (const e of dead) runFoeFell(es, e);
  es.game.rules.goals.settle(es);
  checkCleared(es);
  if (enc.outcome !== null || enc.phase !== "player" || enc.turn < 1) return;
  // Pushed in reverse, so the first defeated enemy's triggers run first.
  for (let i = gone.length - 1; i >= 0; i--) fireHook(es, { on: "enemyDefeated", enemy: gone[i]! });
}

/**
 * Content `bossFallEnds`: in a boss's case, once a boss has fallen and none stands, every foe left flees (a boss at 0 a
 * module keeps on the board counts as fallen). Returns the uids that fled.
 */
function fleeWithBoss(es: EncSim): EnemyUid[] {
  if (es.game.content.bossFallEnds !== true || caseDef(es.game.content, es.enc.caseId).tier !== "boss") return [];
  const boss = (id: EnemyId): boolean => enemyDef(es.game.content, id).role === "boss";
  if (!es.enc.defeated.some((d) => boss(d.enemy)) || es.enc.enemies.some((e) => boss(e.enemy) && e.hp > 0)) return [];
  for (const d of [...lying(es)]) takeAway(es, d.enemy.uid, "fled");
  const left = es.enc.enemies.flatMap((e) => (e.beside === true ? [] : [e.uid]));
  for (const uid of left) defeatEnemy(es, uid, "fled");
  return left;
}

/**
 * Rule 58: removes the enemy now; fleeing and a module's cage count as defeated (ask T3-caged). Emits `defeated`. Does
 * not settle. Nothing for an enemy no longer on the board. `yours`: he fell, or something of yours sent him off.
 */
export function defeatEnemy(es: EncSim, uid: EnemyUid, how: DefeatHow, yours = how === "killed"): void {
  const at = es.enc.enemies.findIndex((e) => e.uid === uid);
  if (at === -1) return;
  const [gone] = es.enc.enemies.splice(at, 1);
  if (yours) comesDue(es, gone!);
  const heir = heldBy(es, uid).length === 0 ? null : mechHeir(es, uid);
  if (heir === null) giveBack(es, uid);
  else handOn(es, uid, heir);
  if (how === "killed" && caseDef(es.game.content, es.enc.caseId).spare === gone!.enemy) es.enc.noRelic = true;
  const left = how === "fled" || how === "taken";
  const was: FallenFoe = { was: gone!, behind: es.enc.enemies.slice(at).map((e) => e.uid), left };
  if (how === "killed" && !staysDown(es, gone!)) {
    es.log.emit({ e: "defeated", enemy: uid, how, ...layDown(es, gone!) });
    // Whoever lies has left the row as surely as whoever stays down: what he held, or stood in, is no longer his.
    return runFoeGone(es, was);
  }
  es.enc.defeated.push(how === "caged" ? { enemy: gone!.enemy, cast: gone!.cast, caged: uid } : { enemy: gone!.enemy, cast: gone!.cast, ...(left ? { left: true as const, ...(gone!.falls === undefined ? {} : { fell: true as const }) } : {}) });
  es.log.emit(how === "caged" ? { e: "defeated", enemy: uid, how: "killed", caged: true } : how === "taken" ? { e: "defeated", enemy: uid, how: "fled", taken: true } : { e: "defeated", enemy: uid, how });
  runFoeGone(es, was);
}

/**
 * A fallen enemy stands on the board again (delve's Mender, 2026-12-22), the same one: its uid and its name, with `hp`
 * health (all of its own where none is said), no Block and no status, in front of the first foe standing that was behind
 * it when it fell. It takes no part in the enemy turn it gets up in and shows its intent with the others at that turn's
 * end, or with `acts` it makes the move it was about to, and one only just in still sits that turn out; its moves run on
 * from where they were. It still counts among the defeated, once for each fall.
 */
export function raiseFallen(es: EncSim, fallen: FallenFoe, how: { readonly hp?: number; readonly acts?: true } = {}): void {
  const { was, behind } = fallen;
  if (enemyByUid(es, was.uid) !== null) throw new Error(`enemy ${was.uid} is on the board`);
  const place = es.enc.enemies.findIndex((e) => behind.includes(e.uid));
  const at = place === -1 ? es.enc.enemies.length : place;
  const up: EnemyState = { ...was, hp: how.hp ?? was.maxHp, block: 0, statuses: noStatuses(statusTableOf(es.game)), cursor: { ...was.cursor }, intent: how.acts === true ? was.intent : null, justIn: how.acts === true && was.justIn, exposedFresh: false };
  es.enc.enemies.splice(at, 0, up);
  es.log.emit({ e: "arrived", enemy: up.uid, def: up.enemy, name: enemyDef(es.game.content, up.enemy).name, hp: up.hp, cast: up.cast, from: null, at });
  if (up.intent !== null) es.log.emit({ e: "intent", actor: up.uid, action: up.intent.action, hesitate: up.intent.hesitate });
  runPushed(es, () => fireHook(es, { on: "enemyArrived", enemy: up.uid }));
  if (enemyByUid(es, up.uid) !== null) runFoeCame(es, up.uid);
}

/**
 * A module's batch (ask T3-caged: a shut door catches everything behind it as one): each enemy of `uids` still on the
 * board is removed, in that order, and then the fight settles once with all of them, so a room their going clears brings
 * its wave in after the whole batch (never taken by it), victory is checked once, and `enemyDefeated` fires once for
 * each (on your turn). Returns the uids removed.
 */
export function defeatEnemies(es: EncSim, uids: readonly EnemyUid[], how: DefeatHow): EnemyUid[] {
  const removed: EnemyUid[] = [];
  for (const uid of uids) {
    if (es.enc.outcome !== null || removed.includes(uid) || !es.enc.enemies.some((e) => e.uid === uid)) continue;
    defeatEnemy(es, uid, how);
    removed.push(uid);
  }
  if (removed.length > 0) settle(es, removed);
  return removed;
}

/** Ask T3-zero-say: whether the game's defining module keeps an enemy at 0 on the board until it removes it. */
export function staysAtZero(game: Game): boolean {
  return game.rules.mechanics.defining.atZero === "stays";
}

/**
 * The enemies a card in hand can aim at now (rule 71): those the defining module names for it (`aimable`), or with none
 * named every one on the board, but one a game keeps at 0 (`atZero: "stays"`), which nothing aims at until its module
 * removes it.
 */
export function aimable(es: EncSim, card: CardUid): EnemyState[] {
  if (es.game.rules.mechanics.defining.aimable !== undefined) return es.enc.enemies.filter((e) => mechAimable(es, e.uid, card) === true);
  const open = touchable(es);
  return staysAtZero(es.game) ? open.filter((e) => e.hp > 0) : open;
}

/** The people this card can be thrown at now: whoever it may take away (engine/favors.ts) or is worth pinning it on (engine/pins.ts), or anyone a card can aim at. */
export function targetsOf(es: EncSim, card: CardUid, face: CardFace): readonly EnemyUid[] {
  return takeAwayTargets(es, face.effect) ?? pinnable(aimable(es, card), face.effect) ?? aimable(es, card).map((e) => e.uid);
}

/**
 * How an enemy comes in. `hp` (X4b): its full HP when a module sets its weight (delve's noise sends a heavier arrival
 * at a higher level); absent, the difficulty's (run/difficulty.ts enemyMaxHp). `left`: what it has of that as it comes
 * (delve's body that gets up, 2026-12-22); absent, all of it. `was`: the uid a module caged it under this fight, of one
 * the module lets out again (the Beast's burned cell, 2026-12-22): it is among the caged no more. `skip`: the moves into
 * its pattern it starts (content `EnemySlot.skip`). `opensWith`: the moves it makes before its order (`EnemySlot.opensWith`).
 * `acts`: it was in the room all along, so it is not just in, and makes its move in the enemy turn that comes (the Beast's
 * Group Photo, 2026-12-24). `beside`: it keeps no room open (state.ts `EnemyState.beside`).
 */
export type Arrival = { readonly origin: EnemyOrigin; readonly cast: string | null; readonly ownStep: StepKey | null; readonly from: Mark | null; readonly hp?: number; readonly left?: number; readonly opensOn?: ActionId; readonly skip?: number; readonly opensWith?: readonly ActionId[]; readonly at?: number; readonly was?: EnemyUid; readonly told?: true; readonly acts?: true; readonly beside?: true };

/** The health a slot gives whoever stands in it (content `EnemySlot.hp`, `hardHp`); nothing where it is his kind's. */
export function slotHealth(run: Pick<RunState, "difficulty">, slot: Pick<EnemySlot, "hp" | "hardHp">): { readonly hp?: number } {
  const hp = run.difficulty === "hard" ? (slot.hardHp ?? slot.hp) : slot.hp;
  return hp === undefined ? {} : { hp };
}

/** The moves the one a slot stands for makes before his order, on this run's difficulty (content `EnemySlot.opensWith`, `hardOpensWith`, `hardAtIt`). */
export function opensWithOf(run: Pick<RunState, "difficulty">, slot: EnemySlot): Pick<Arrival, "opensWith"> {
  if (run.difficulty === "hard" && slot.hardAtIt !== undefined) return { opensWith: [slot.hardAtIt] };
  const own = run.difficulty === "hard" && slot.hardOpensWith !== undefined ? slot.hardOpensWith : slot.opensWith;
  return own === undefined || own.length === 0 ? {} : { opensWith: own };
}

/**
 * Rule 129: the origin of an enemy of this type arriving now: the moment
 * (lookup.ts momentOf), its type, and how many of that type arrived at that
 * moment before it, the defeated included. So no earlier kill or arrival
 * moves a later arrival's rolls; two of one type at one moment are told
 * apart in the order they arrive.
 */
export function arrivalOrigin(es: EncSim, enemy: EnemyId): EnemyOrigin {
  const stem = `${momentOf(es.enc)}/${enemy}#`;
  return `${stem}${es.enc.arrived.filter((o) => o.startsWith(stem)).length}` as EnemyOrigin;
}

/**
 * Rule 54: joins the right end of the row, or place `at` of it from 0, with full HP (run/difficulty.ts
 * enemyMaxHp). During the player's turn it is just in and shows at once the
 * intent of the enemy turn after the coming one; during the enemy turn it
 * waits for rule 53. What the relics give an arrival (`enemyArrived`) it gets
 * as it comes in, before it shows an intent. Returns its uid.
 */
export function addEnemy(es: EncSim, enemy: EnemyId, arrival: Arrival): EnemyUid {
  const added = newEnemy(es, enemy, arrival);
  es.game.rules.goals.renew(es);
  // 2026-12-19 (LN466, the owner: "Artifact that makes everything cracked doesn't fire on new entrants"): a relic that
  // gives every enemy something as the encounter starts gives it to each later arrival here, now, in the middle of
  // whatever brought it in (a wave, a summon, a module's arrival), so the enemy turn's rule 53 sees it.
  runPushed(es, () => fireHook(es, { on: "enemyArrived", enemy: added.uid }));
  // Rule 54 (2026-12-06, BRIEF 5.8, the owner: "when you defeat the current enemy and new enemies come in, they should
  // not attack right away."): an arrival during your turn is just in. It sits out the enemy turn that follows and shows
  // now the move it makes in the one after, rolled as that turn's intents are (rule 48's key names the turn it acts on).
  if (es.enc.phase === "player" && es.enc.turn > 0) {
    added.justIn = arrival.acts !== true;
    runFoeCame(es, added.uid);
    // An arrival its own gift felled has no intent to show.
    if (es.enc.enemies.includes(added)) showEnemyIntent(es, added.uid, es.enc.turn + (added.justIn ? 1 : 0));
  }
  return added.uid;
}
