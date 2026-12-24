// Questions about content and the case track that more than one package asks:
// every operation inside an effect, every enemy type a case can bring, and a
// case's steps beat by beat (rule 183).

import type { BeatDef, CardDef, CaseDef, CaseStepDef, Content, EnemySlot, PatternDef, StepDef } from "./content.ts";
import type { CardUid, CaseId, EnemyId, EnemyUid, StepKey } from "./ids.ts";
import type { CardSymbol } from "./symbols.ts";
import { idivCeil } from "./math.ts";
import { inSymbolOrder } from "./symbols.ts";
import type { Effect, Op, StepRef, Trigger } from "./ops.ts";
import type { CaseProgress, EncounterState, GameState, RunState, StepState } from "./state.ts";

/** Every operation in an effect, depth first, with those inside `if`, `delay` and a rewritten step's on-fill effect. */
export function opsIn(effect: Effect): Op[] {
  const out: Op[] = [];
  const walk = (e: Effect): void => {
    for (const op of e) {
      out.push(op);
      if (op.op === "if") {
        walk(op.then);
        walk(op.else);
      } else if (op.op === "delay" || op.op === "repeat") walk(op.effect);
      else if (op.op === "rewriteStep" && "goals" in op.to) walk(op.to.onFill);
    }
  };
  walk(effect);
  return out;
}

/** What a card shows at its foot at a tier, in rule 1's order: the face's own symbols where it has them, else the card's; none on Junk (rule 9). */
export function faceSymbols(def: CardDef, tier: number): CardSymbol[] {
  return def.type === "junk" ? [] : inSymbolOrder((tier > 0 ? def.upgraded : def.base).symbols ?? def.symbols);
}

const patternEffects = (p: PatternDef | null): Effect[] => (p === null ? [] : p.actions.map((a) => a.effect));
const triggerEffects = (ts: readonly Trigger[]): Effect[] => ts.map((t) => t.effect);
const stepEffects = (s: StepDef): Effect[] => [s.onFill];

/** Every effect a case holds: its Scene, steps, what its beats do as they open (rule 183), optional step, rival and on-close effect. */
export function caseEffects(def: CaseDef): Effect[] {
  return [
    ...patternEffects(def.scene.pattern),
    ...everyBeat(def).flatMap((b) => b.steps.flatMap(stepEffects)),
    ...everyBeat(def).flatMap((b) => (b.onOpen === undefined ? [] : [b.onOpen])),
    ...(def.optional === null ? [] : [def.optional.reward]),
    ...(def.rival === null ? [] : [def.rival.result]),
    def.onClose,
  ];
}

/** Every enemy slot of a case: its first wave, then its later waves in order (rule 176), then those only Hard has. */
export function caseSlots(def: CaseDef): EnemySlot[] {
  return [...def.enemies, ...[...def.waves, ...(def.hardWaves ?? [])].flatMap((w) => w.enemies)];
}

/** Every enemy type a case can bring: its waves' slots, and every summon in its effects and in the patterns and triggers of the enemies it brings. */
export function enemiesOfCase(content: Content, def: CaseDef): ReadonlySet<EnemyId> {
  const found = new Set<EnemyId>();
  const scan = (effects: readonly Effect[]): void => {
    for (const e of effects) for (const op of opsIn(e)) if (op.op === "summon") add(op.enemy);
  };
  const add = (id: EnemyId): void => {
    if (found.has(id)) return;
    found.add(id);
    const enemy = content.enemies[id];
    if (enemy !== undefined) scan([...patternEffects(enemy.pattern), ...triggerEffects(enemy.triggers)]);
  };
  for (const slot of caseSlots(def)) add(slot.enemy);
  scan(caseEffects(def));
  return found;
}

/** Whether whoever a slot names is there in this run: its flag, and the run's count of cases closed with its fists. */
export const slotComes = (run: Pick<RunState, "flags" | "byFists">, slot: Pick<EnemySlot, "ifFlag" | "ifFists">): boolean =>
  (slot.ifFlag === undefined || run.flags.includes(slot.ifFlag)) && (slot.ifFists === undefined || (run.byFists ?? 0) >= slot.ifFists);

/** Every beat a case can have on any setting, those only Hard has (content `hardBeats`) after its own. */
export const everyBeat = (def: CaseDef): readonly BeatDef[] => [...def.beats, ...(def.hardBeats ?? [])];

/** Every step of a case, beat after beat, each beat's steps left to right (rule 183). */
export function caseSteps(def: CaseDef): CaseStepDef[] {
  return def.beats.flatMap((b) => b.steps);
}

/**
 * Every step of the case as it now stands, in the same order as caseSteps. A case of one beat gives that beat's own
 * list (no copy: the engine and the bots ask this many times a search), so the list is read-only.
 */
export function progressSteps(progress: CaseProgress): readonly StepState[] {
  const beats = progress.beats;
  if (beats.length === 1) return beats[0]!.steps;
  const out: StepState[] = [];
  for (const b of beats) for (const s of b.steps) out.push(s);
  return out;
}

/** How many steps of the case have been filled, the optional one with them ("plus 3 for each filled step"); one passed over is not. */
export const stepsFilled = (progress: CaseProgress): number =>
  progressSteps(progress).filter((s) => s.filled && s.over !== true).length + (progress.optional?.filled === true ? 1 : 0);

/**
 * Rule 183: the open beat is the first whose steps have not all filled, since
 * the next opens only when they have; -1 once every step has. Reads the state,
 * the View and the observation alike.
 */
export function openBeatIndex(beats: readonly { readonly steps: readonly { readonly filled: boolean }[] }[]): number {
  return beats.findIndex((b) => b.steps.some((s) => !s.filled));
}

/**
 * Rules 31, 183: the steps that can take progress now, the open beat's unfilled ones, left to right; none once every step
 * has filled, or while the beat whose turn it is waits for the next turn (BeatDef `nextTurn`).
 */
export function openSteps(progress: CaseProgress): StepState[] {
  const beat = progress.beats[openBeatIndex(progress.beats)];
  return beat === undefined || beat.nextTurn === true ? [] : beat.steps.filter((s) => !s.filled);
}

/** The steps that can be marked to go first: every one that takes symbols and is not full yet, open now or waiting, and the optional one. */
export function markable(progress: CaseProgress): readonly StepKey[] {
  const { optional } = progress;
  const steps = progressSteps(progress).filter((s) => !s.filled && s.def.goals.some((g) => g.goal === "symbols" && g.worth === undefined));
  return [...steps.map((s) => s.key), ...(optional === null || optional.filled ? [] : [optional.def.key])];
}

/** The step marked to go first, for as long as it takes anything; null with none marked. */
export const firstStep = (progress: CaseProgress): StepKey | null => (progress.first !== undefined && markable(progress).includes(progress.first) ? progress.first : null);

/** The run with this step marked to go first, or none. The mark does nothing by itself: it says where what comes next goes. */
export function withFirst(state: GameState, key: StepKey | null): GameState {
  if (state.screen.screen !== "encounter") return state;
  const { first: _, ...progress } = state.screen.enc.progress;
  return { ...state, screen: { ...state.screen, enc: { ...state.screen.enc, progress: key === null ? progress : { ...progress, first: key } } } };
}

/** What a man's own step takes while any symbol goes on him: how many his health is, and what each is worth (content `DefeatGoal.symbolWorth`); null for every other step, and for his while it takes none. */
export function onHimself(def: { readonly goals: StepDef["goals"] }): { readonly count: number; readonly worth: number } | null {
  for (const g of def.goals) if (g.goal === "symbols" && g.worth !== undefined) return { count: g.count, worth: g.worth };
  return null;
}

/** How many symbols this much health is, each worth `worth` of it: what is laid on him and what is hit off him add up. */
export const symbolsOfHealth = (hp: number, worth: number): number => idivCeil(hp, worth);

/** The step a reference names for this enemy now (ops.ts StepRef); null where there is none. */
export function stepAt(enc: { readonly progress: CaseProgress; readonly enemies: readonly { readonly uid: EnemyUid; readonly ownStep: StepKey | null }[] }, ref: StepRef, actor: EnemyUid | null): StepKey | null {
  if (ref.step === "key") return ref.key;
  // What lies on a man himself is his health, and no enemy makes that ask more.
  if (ref.step === "open") return openSteps(enc.progress).find((s) => s.def.goals.some((g) => g.goal === "symbols" && g.worth === undefined))?.key ?? null;
  return enc.enemies.find((e) => e.uid === actor)?.ownStep ?? null;
}

/**
 * The step whose filling ends the case (`Content.fallEndsCase`): the one of the last beat that asks for nothing but the
 * fall of an elite or a boss, whether or not any symbol goes on him by now. Null for a beat before the last, a case that goes on without him, and a game without the rule.
 */
export function endsWith(content: Content, id: CaseId, beats: readonly { readonly steps: readonly { readonly key: StepKey; readonly def: StepDef }[] }[], beat: number): StepKey | null {
  if (content.fallEndsCase !== true || content.dealRules?.everybodyGetsUp !== undefined || beat !== beats.length - 1 || content.cases[id]?.goesOn !== undefined) return null;
  const his = beats[beat]?.steps.find(({ def: { goals } }) => {
    const [goal] = goals;
    if ((goals.length > 1 && onHimself({ goals }) === null) || goal.goal !== "defeat" || typeof goal.enemy !== "string") return false;
    const role = content.enemies[goal.enemy]?.role;
    return role === "elite" || role === "boss";
  });
  return his?.key ?? null;
}

/** Each of a case's windows (CaseDef.windows), in its order: true while it is lit, until its step fills. */
export function windowsLit(def: CaseDef, progress: { readonly beats: readonly { readonly steps: readonly { readonly key: string; readonly filled: boolean }[] }[] }): readonly boolean[] {
  if (def.windows === undefined) return [];
  const filled = new Set(progress.beats.flatMap((b) => b.steps.filter((s) => s.filled).map((s) => s.key)));
  return def.windows.map((key) => !filled.has(key));
}

/** The card that comes along to the next case if this one closes now (content `lastComesAlong`): the last of the deck you played, while it is in the deck. */
export function comesAlong(run: Pick<RunState, "deck">, enc: Pick<EncounterState, "lastPlayed">): CardUid | null {
  return enc.lastPlayed !== undefined && run.deck[enc.lastPlayed] !== undefined ? enc.lastPlayed : null;
}
