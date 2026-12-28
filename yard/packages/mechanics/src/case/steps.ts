// Steps filling, on-fill effects and victory (rules 35, 37-40, 43, 138, 140, 183).
// Unit: case track (U3).

import type { EffectCtx, EffectSource, Effect, EncSim, EnemyId, StepKey, SummonOp } from "@yard/core";
import { blowsToCome, called, caseDef, comeBackOnStep, defeatEnemy, drive, endsWith, fireHook, lifeLeaves, lying, lyingLeave, openBeatIndex, openNextBeat, openSteps, progressSteps, refreshSwappedIntents, runEffect, settle as settleFight, stayDown, stepFilledStaging, strangersTo, takeAway } from "@yard/core";
import type { HookEvent } from "@yard/core";
import { givesWay, renew } from "./lays.ts";
import { stepComplete, stepDone } from "./progress.ts";
import { fillWilds, placeHeld, twiceOver } from "./spend.ts";
import { ruleOf, ruleState } from "./rooms/played.ts";

/** Somebody the run has not stood before gets up under what he is called, not his name. */
function asCalled(es: EncSim, enemy: EnemyId): Pick<SummonOp, "cast"> {
  const { content } = es.game, { name } = content.enemies[enemy]!, as = called(strangersTo(content, es.run, es.enc.caseId), name);
  return as === name ? {} : { cast: { cast: "fixed", name: as } };
}

/**
 * Marks a step filled and emits `stepFilled`; then rule 138 its on-fill effect
 * (source: step), then rule 140 `anyStepFilled` triggers, then V26's
 * `playerStepFilled` triggers, then pattern swaps keyed to this step take
 * effect (intents.refreshSwappedIntents), then the victory check. For the
 * optional step, rule 43's reward, and then the player's reactions as after any
 * other step.
 *
 * Rule 39 wins over the tail: when the last step fills, its own on-fill effect
 * still happens (rule 138: the moment it fills), and then the encounter ends,
 * so no "when any step fills" reaction runs after it. Where somebody has a blow
 * to land first (core `blowsToCome`) it has not ended yet, so those reactions
 * run: they are what a deck has ready for that very blow. Only the swap waits,
 * since nobody here has another turn to come to. A step of the open beat
 * that is then complete (a Defeat already true as its beat opens) fills at once
 * (rule 35).
 */
export function fillStep(es: EncSim, key: StepKey, optional: boolean): void {
  if (es.enc.outcome !== null) return;
  if (optional) {
    const o = es.enc.progress.optional;
    if (o === null || o.filled || o.def.key !== key) return;
    o.filled = true;
    es.log.open("caseStep", o.def.name);
    es.log.emit({ e: "stepFilled", step: key, optional: true });
    resolveAtOnce(es, o.def.reward, { src: "optional", step: key });
    if (es.enc.outcome === null) isolated(es, () => ruleOf(es)?.stepFilled?.(es, ruleState(es), key));
    if (es.enc.outcome === null) comeBackOnStep(es);
    fireAtOnce(es, { on: "playerStepFilled", optional: true });
    // Rule 139 at once, as for a step: an optional's reward may swap an action (Act 3's Talk Dot down, Harrow Endures).
    if (es.enc.outcome === null) refreshSwappedIntents(es);
    es.log.close();
    return;
  }
  const s = progressSteps(es.enc.progress).find((x) => x.key === key);
  if (s === undefined || s.filled) return;
  const beat = openBeatIndex(es.enc.progress.beats);
  const lay = lying(es).length > 0;
  const life = s.def.life;
  const lost = life !== undefined && !stepDone(es, s);
  s.filled = true;
  if (lost) s.lost = true;
  // One of them was enough, or the man the case was about is down: the others of its beat ask nothing more, and fill nothing.
  const hisFall = key === endsWith(es.game.content, es.enc.caseId, es.enc.progress.beats, beat);
  const over = hisFall || es.enc.progress.beats[beat]?.any === true ? es.enc.progress.beats[beat]!.steps.filter((x) => !x.filled) : [];
  for (const x of over) x.filled = x.over = true;
  es.log.open("caseStep", s.def.name);
  // Rules 175 and 184: its line is said and those it takes out of the picture leave, the moment it fills.
  es.log.emit({ e: "stepFilled", step: key, optional: false, ...(lost ? { lost } : {}), ...(over.length === 0 ? {} : { over: over.map((x) => x.key) }), ...stepFilledStaging(es, key, beat, lost) });
  if (life !== undefined) lifeLeaves(es, life, !lost);
  // Rule 140: only an enemy that stood as the step filled reacts; one its on-fill brought in did not see it (the Ball's
  // Guest from Below, called by Serve the subpoena, would otherwise walk out of the mirror and straight back in).
  const stood = new Set(es.enc.enemies.map((e) => e.uid));
  // The page you owe on, torn out of the book.
  const page = es.enc.progress.meter;
  if (page !== null && caseDef(es.game.content, es.enc.caseId).rival?.page?.tornBy === key) {
    es.enc.progress.meter = null;
    es.log.emit({ e: "meter", delta: -page.filled, after: null, page: true });
  }
  resolveAtOnce(es, lost ? [{ op: "summon", enemy: life.rises, count: 1, upTo: null, ...asCalled(es, life.rises) }] : s.def.onFill, { src: "step", step: key });
  if (es.enc.outcome === null) isolated(es, () => ruleOf(es)?.stepFilled?.(es, ruleState(es), key));
  const goesOn = openBeatIndex(es.enc.progress.beats) !== -1;
  if (!lost && es.enc.outcome === null && (goesOn || blowsToCome(es))) {
    fireAtOnce(es, { on: "anyStepFilled" }, (source) => source.src !== "enemy" || stood.has(source.enemy));
    lyingLeave(es, "anyStepFilled");
    // V26: the player's reactions come after the enemies' (rule 140).
    comeBackOnStep(es);
    fireAtOnce(es, { on: "playerStepFilled", optional: false });
    if (es.enc.outcome === null && goesOn) refreshSwappedIntents(es);
  }
  if (hisFall && es.enc.outcome === null) othersRun(es);
  es.log.close();
  // Rule 183: the next beat opens once the beat's last step has filled and its on-fill effect and reactions are done (rule 33).
  openNextBeat(es, beat);
  settle(es);
  // Rule 28: the symbols held for later steps are placed as a beat opens.
  if (openBeatIndex(es.enc.progress.beats) !== beat) placeHeld(es);
  // The fill may have taken the last of them off the floor (core engine/down.ts): the room is then as clear as after a fall.
  if (lay && lying(es).length === 0) settleFight(es);
}

/** Nobody stays to fight for a man who is down: whoever stands runs, and whoever lies there is taken along. */
function othersRun(es: EncSim): void {
  for (const d of [...lying(es)]) takeAway(es, d.enemy.uid, "fled");
  for (const uid of es.enc.enemies.map((e) => e.uid)) defeatEnemy(es, uid, "fled");
}

/** Rules 35, 37, 40, 183: fill the open beat's complete steps (a Defeat or two-way step already true), left to right, then check victory. */
export function settle(es: EncSim): void {
  if (es.enc.outcome !== null) return;
  // Whoever lies beaten and is only wanted beaten now stays down (core engine/down.ts), and a Defeat step reads him.
  stayDown(es);
  // What is laid on the man himself counts against his health as it stands (lays.ts), and may just have reached it.
  renew(es);
  if (givesWay(es)) return;
  // fillStep settles again afterwards, so every complete step fills in order, beat after beat as each opens.
  const ready = openSteps(es.enc.progress).find((s) => stepComplete(es, s));
  if (ready !== undefined) return fillStep(es, ready.key, false);
  checkVictory(es);
  payPins(es);
}

/** Whoever you pinned it on is gone, and the steps his going fills are filled: his wilds go to the case as it is now (Pin It on Him). */
function payPins(es: EncSim): void {
  while (es.enc.outcome === null && es.enc.pinsDue !== undefined) {
    const [due, ...rest] = es.enc.pinsDue;
    if (rest.length === 0) delete es.enc.pinsDue;
    else es.enc.pinsDue = rest;
    if (due === undefined) return;
    es.log.emit({ e: "pinPaid", enemy: due.enemy, n: twiceOver(es, due.n) });
    fillWilds(es, due.n);
  }
}

/** Rule 39: every step filled sets enc.outcome to "victory" (unless the player already lost, rule 69), once nobody has a blow to land first (core `blowsToCome`). A case with no step (X4b) is never cracked: it is won by clearing the room. */
export function checkVictory(es: EncSim): void {
  if (es.enc.outcome !== null || es.enc.progress.beats.length === 0) return;
  for (const b of es.enc.progress.beats) for (const s of b.steps) if (!s.filled) return;
  if (blowsToCome(es) || ruleOf(es)?.holds?.(es, ruleState(es)) === true) return;
  es.enc.outcome = "victory";
}

/** The rest of the case is not needed: what is open is over, and it closes as it does with every step filled. */
export function closeNow(es: EncSim): void {
  if (es.enc.outcome !== null) return;
  for (const s of progressSteps(es.enc.progress)) if (!s.filled) s.filled = s.over = true;
  es.enc.outcome = "victory";
}

// ---------------------------------------------------------------------------
// Effects the case runs to completion the moment they happen (rules 43, 61, 138, 140).
// A step can fill in the middle of another effect (Deduce's Fill, a hit that
// completes a Defeat step), so these run on a stack of their own and the
// interrupted effect resumes after them.

function caseCtx(source: EffectSource): EffectCtx {
  return { source, target: null, subject: null, paired: false };
}

/** Runs a case effect to completion now, on an isolated stack. */
export function resolveAtOnce(es: EncSim, effect: Effect, source: EffectSource): void {
  runAtOnce(es, effect, caseCtx(source));
}

/** Runs an effect with this context to completion now, on an isolated stack. */
export function runAtOnce(es: EncSim, effect: Effect, ctx: EffectCtx): void {
  if (effect.length === 0 || es.enc.outcome !== null) return;
  isolated(es, () => runEffect(es, effect, ctx, null));
}

/** Fires a hook and runs every trigger it pushes to completion now, on an isolated stack. */
export function fireAtOnce(es: EncSim, event: HookEvent, only?: Parameters<typeof fireHook>[2]): void {
  if (es.enc.outcome !== null) return;
  isolated(es, () => {
    fireHook(es, event, only);
    drive(es);
  });
}

function isolated(es: EncSim, run: () => void): void {
  // Most of the time nothing is waiting under it: no stack to set aside (every end of a searched turn comes here).
  if (es.stack.length === 0) {
    run();
    es.stack.length = 0;
    return;
  }
  const saved = es.stack.splice(0, es.stack.length);
  run();
  es.stack.length = 0;
  es.stack.push(...saved);
}
