// Cases and flags as the wiki shows them (maintainer's ruling, 2026-12-03: the
// wiki shows what the lead board hides, rule 112, behind spoiler folds by
// act). A case page gives its steps, enemies, what the Scene does and when,
// its rival and reward, and which leads reach it; the flags page
// says what sets each flag and what it changes. All of it is read from the
// content: step, goal and effect text is the engine's, and the Scene's
// sentences carry claims the simulator checks like an enemy's.

import type { ActionDef, ActionId, ActNo, CaseDef, CaseId, CaseTier, Condition, Difficulty, Effect, EncounterView, EnemyDef, EnemyId, EnemySlot, FlagId, Game, Gold, LeadDef, PatternDef, PieceKind, StartFrom, StepKey, Sym, StepDef } from "@yard/core";
import { LAST_WAVE_AGAIN, OPENINGS, actRulesOf, actionText, andList, article, asClause, bossesOf, capitalize, caseHint, caseSlots, caseSteps, casesOfBoss, clauses, comesAs, conditionText, drawnBossesOf, enemiesOfCase, everyBeat, enemyCount, favorDef, fightHeal, hardFight, goesByName, goldRange, goldText, grantText, healthWord, lateCasesOf, mechFoeBody, midSentence, observe, opsIn, orList, passSaid, pluralOf, relicWord, sumSaid, withVoice, wordsOf } from "@yard/core";
import { encounterState } from "@yard/sim";
import type { Behaviour, Part, Sentence } from "./behaviour.ts";
import { aboutPercent, describePattern, hardSaid, healthIn, pickOdds } from "./behaviour.ts";
import { slugOf } from "./glossary.ts";
import { flagsSaid } from "./flag-words.ts";
import { healsBetween } from "./heals.ts";
import type { WikiOwn } from "./own.ts";
import type { Foe, Foes } from "./plan/plan.ts";

export type StepFacts = {
  readonly key: StepKey;
  readonly name: string;
  /** "2 of lens or book", "Defeat the Ragpicker, or 3 of lips or book". */
  readonly text: string;
  /** Rule 138: what happens the moment it fills, as the screen prints it ("When it fills, every Debtor flees."), or null. */
  readonly onFill: string | null;
  /** On Hard, that in place of `onFill`; absent, the same. */
  readonly hardOnFill?: string;
  /** Rule 141: "starts with 1 if the cufflink was pocketed". */
  readonly startsWith: readonly string[];
  /** Rule 183: the other steps of its beat, open together with it, by name; empty for a step that has its beat alone. */
  readonly together: readonly string[];
  /** Any one step of its beat is enough (core BeatDef.any). */
  readonly any: boolean;
  /** What Hard makes of it: a step only Hard has (core CaseDef `hardBeats`), and one that opens as a turn starts (BeatDef `nextTurn`), there or anywhere. */
  readonly opens?: string;
};

export type CaseFacts = {
  readonly def: CaseDef;
  readonly slug: string;
  /** Rule 113's hint, or null for a case whose steps name no symbol (core `caseHint`; ask T5-wiki-hint): no hint is drawn. */
  readonly hint: Sym | null;
  readonly steps: readonly StepFacts[];
  /** The enemies on the board as it starts, with their character names and flags. */
  readonly enemies: readonly { readonly enemy: string; readonly name: string; readonly note: string | null }[];
  /** Rules 176-182: each later wave as a sentence, in the case's order ("Turn 4 or 5, by a coin (rule 178): 1 Ragpicker comes in."). */
  readonly waves: readonly string[];
  readonly scene: { readonly name: string; readonly behaviour: Behaviour | null };
  readonly optional: { readonly name: string; readonly text: string; readonly reward: string } | null;
  readonly rival: { readonly name: string; readonly meter: number; readonly advancedBy: string; readonly result: string } | null;
  readonly onClose: string | null;
  /** What closing it gives, as the reward screen pays it (rules 96, 100 to 102), its rules cited. */
  readonly pays: string;
  readonly followUps: readonly string[];
  /** How the case is reached, one sentence each. */
  readonly reachedBy: readonly string[];
};

/** A flag as the flags page tells it: `name` where the game names it as a thing the run holds (FlagDef.name). */
/** What sets a flag, or what it changes, and the act that is of; null for what no act alone has. */
export type FlagLine = { readonly says: string; readonly act: ActNo | null };
export type FlagFacts = { readonly id: FlagId; readonly slug: string; readonly meaning: string; readonly name?: string; readonly setBy: readonly FlagLine[]; readonly changes: readonly FlagLine[]; readonly acts: readonly ActNo[] };

const you = (game: Game) => withVoice({ game, combat: null }, "you");
const it = (game: Game) => withVoice({ game, combat: null }, "it");
const noDot = (s: string) => s.replace(/[.\s]+$/, "");

/**
 * A sentence of the wiki's as a game names rules: the first game's players read its numbered rules, so its sentences
 * cite them; another game's words name none (core Words.ruleNumbers), and the citations, numbers of the first game's
 * rules, are left out (" (rule 178)", " (rules 96 and 100)", " (rules 21-29)", ", rule 176)").
 */
export const asCited = (game: Game, text: string): string => (wordsOf(game).ruleNumbers ? text : uncited(text));
function uncited(text: string): string {
  const n = String.raw`rules? \d+(?:(?:, | and | to |-|–)\d+)*`;
  return text.replace(new RegExp(String.raw` \(${n}\)`, "g"), "").replace(new RegExp(`, ${n}\\)`, "g"), ")");
}

/** A condition on a flag as a clause: "if Augie pocketed the cufflink", "unless the butler burned the papers". */
function flagClause(game: Game, flag: FlagId, set: boolean): string {
  return noDot(conditionText(you(game), { cond: "flag", flag, set }));
}

/** Rule 141's group and rule 193's piece on a case page: what a `startFrom` entry gives the step. */
function startFromText(game: Game, from: StartFrom): string {
  if ("piece" in from) return `starts with ${from.amount} ${noDot(conditionText(you(game), { cond: "piece", kind: from.piece, held: true }))} (rule 193)`;
  // Things the run holds are listed by name, as things you have; a group of facts, each as a clause (4d item 2: "for each
  // of these that is so: Mr. Ashworth's letter, ..." said "so" of a thing).
  const defs = from.flags.map((f) => game.content.flags[f]);
  // Mid-list, a name that opens on "The" takes a small t (the 4d look: "The special police's pay" in the Ball's list).
  if (defs.every((d) => d?.name !== undefined)) return `starts with ${from.amount} for each of these you have, ${from.cap} at most (rule 141): ${andList(defs.map((d) => midSentence(d!.name!)))}`;
  const facts = from.flags.map((f, i) => (defs[i] === undefined ? f : asClause(defs[i]!.meaning)));
  return `starts with ${from.amount} for each of these that is so, ${from.cap} at most (rule 141): ${andList(facts)}`;
}

/** The day an act's calendar sets `flag` from (rule 185), or null for a flag the calendar does not set. */
function calendarDay(game: Game, flag: FlagId): number | null {
  for (const act of game.content.acts) for (const c of act.calendar ?? []) if (c.flag === flag) return c.from;
  return null;
}

/** When a slot's enemy is there: from a day for the calendar's flags (rule 185), else only under its flag. */
function slotWhen(game: Game, flag: FlagId): string {
  const day = calendarDay(game, flag);
  return day === null ? `only ${flagClause(game, flag, true)}` : `from day ${day} (rule 185)`;
}

function isNothing(a: ActionDef): boolean {
  return a.effect.length === 0;
}

function sceneIntent(game: Game, a: ActionDef): Part {
  return { intent: actionText(it(game), a, "scene"), name: a.name };
}

/**
 * The turns a move of a repeating cycle comes on, as a sentence lists them: the cycle starts after an opener of `opener`
 * turns, is `length` long, and holds the move at `at` (0 first). "turns 1, 3, 5 and so on".
 */
export function cycleTurns(opener: number, length: number, at: readonly number[]): string {
  const turns: number[] = [];
  for (let round = 0; turns.length < Math.max(3, at.length * 2); round++) for (const i of at) turns.push(opener + 1 + round * length + i);
  return `turns ${turns.join(", ")} and so on`;
}

/**
 * What a Scene does and when, in plain sentences: the turns of its opening
 * that do something, then what it does after. The claims are the pattern's
 * (describePattern), so the simulator checks them like an enemy's: a Scene's
 * pattern starts on turn 1 and moves one action a turn.
 */
function describeScene(game: Game, pattern: PatternDef, kase?: CaseDef): Behaviour {
  const base = describePattern(game, pattern, "scene");
  const act = (id: string) => pattern.actions.find((a) => a.id === id)!;
  const sentences: Sentence[] = [];
  const k = pattern.opener.length;
  let idle = false;
  pattern.opener.forEach((id, i) => {
    const a = act(id);
    if (isNothing(a)) idle = true;
    else sentences.push([`Turn ${i + 1}: `, sceneIntent(game, a), "."]);
  });
  const from = k === 0 ? "Every turn" : `From turn ${k + 1} on`;
  const then = pattern.then;
  if (then.kind === "cycle") {
    const doing = then.order.map(act).filter((a) => !isNothing(a));
    if (doing.length < then.order.length) idle = true;
    if (doing.length > 0) {
      if (then.order.length === 1) sentences.push([`${from}: `, sceneIntent(game, act(then.order[0])), "."]);
      else if (doing.length < then.order.length) {
        // A cycle with turns of nothing in it names the turns each move comes on, exactly (L54; W1 r2, looker-rules F4:
        // "Every turn, in turn and repeating: After You: ..., then nothing." then "On other turns it does nothing.").
        for (const id of new Set(then.order.filter((x) => !isNothing(act(x))))) {
          sentences.push([`On ${cycleTurns(k, then.order.length, then.order.flatMap((x, i) => (x === id ? [i] : [])))}: `, sceneIntent(game, act(id)), "."]);
        }
      } else {
        const seq = then.order.flatMap((id, i) => [...(i === 0 ? [] : [", then "]), isNothing(act(id)) ? "nothing" : sceneIntent(game, act(id))]);
        sentences.push([`${from}, in turn and repeating: `, ...seq, "."]);
      }
    }
  } else {
    // The odds and the turns they cover are describePattern's, so its claims check these sentences (R37).
    const odds = pickOdds(then.options);
    const picks = (shares: readonly number[]): Part[] =>
      then.options.flatMap((o, i) => {
        const a = act(o.action);
        return [...(i === 0 ? [] : [i === then.options.length - 1 ? " or " : ", "]), isNothing(a) ? "nothing" : sceneIntent(game, a), ` (about ${aboutPercent(shares[i]!)}%)`];
      });
    if (odds.first === null) sentences.push([`${from}, at random: `, ...picks(odds.later), "."]);
    else sentences.push([`Turn ${k + 1}, at random: `, ...picks(odds.first), "."], [`From turn ${k + 2} on, at random: `, ...picks(odds.later), "."]);
    const never = then.options.filter((o) => o.notTwice).map((o) => act(o.action).name);
    if (never.length > 0) sentences.push([`It never does ${never.join(" or ")} twice in a row.`]);
  }
  if (idle) sentences.push([sentences.length === 0 ? "It does nothing." : "On other turns it does nothing."]);
  // Rule 139's swaps: a Scene's "Quiet" reads as doing nothing.
  for (const sw of pattern.swaps) {
    const to = act(sw.to);
    const was = act(sw.from);
    const from = sceneIntent(game, was);
    // An action swapped for one of its own name changes only its numbers: "Fire: 6 damage to you instead" (B1, 2026-12-04, Tar Street).
    const instead: Part[] = isNothing(to) ? ["it does nothing in place of ", from] : to.name === was.name ? [sceneIntent(game, to), " instead"] : [sceneIntent(game, to), " in place of ", from];
    if (sw.when.swap === "stepFilled") {
      const name = stepNameOf(game, sw.when.step);
      sentences.push([`Once the step “${name}” has filled, `, ...instead, "."]);
    } else if (sw.when.swap === "flag") {
      sentences.push([`${capitalize(flagClause(game, sw.when.flag, true))} when the case starts, `, ...instead, " for the whole case."]);
    } else {
      sentences.push([`${capitalize(noDot(conditionText(you(game), { cond: "piece", kind: sw.when.kind, held: true })))} when the case starts, `, ...instead, " for the whole case."]);
    }
  }
  // Rule 139 by the case's own effect on its Scene: a beat that swaps the room's actions as it opens (rule 183; the
  // Ashworth House's glass goes quiet as the mirror opens), or a step's on-fill. A look may show the action swapped in.
  const caseSwaps: (readonly [ActionId, ActionId])[] = [];
  if (kase !== undefined) {
    const said = (when: string, effect: Effect): void => {
      for (const op of opsIn(effect)) {
        if (op.op !== "swapAction" || op.actor.actor !== "scene") continue;
        const to = act(op.to);
        const was = act(op.from);
        if (!caseSwaps.some(([t, f]) => t === op.to && f === op.from)) caseSwaps.push([op.to, op.from]);
        sentences.push([when, ...(isNothing(to) ? ["it does nothing in place of ", sceneIntent(game, was)] : [sceneIntent(game, to), " in place of ", sceneIntent(game, was)]), " for the rest of the case."]);
      }
    };
    kase.beats.forEach((b, i) => {
      if (b.onOpen !== undefined) said(`Once beat ${i + 1} opens, `, b.onOpen);
      for (const st of b.steps) said(`Once the step “${st.name}” has filled, `, st.onFill);
    });
  }
  sentences.push(...hardSaid(game, pattern.actions, "scene"));
  return { ...base, sentences, swapsBack: [...base.swapsBack, ...caseSwaps], ...(caseSwaps.length === 0 ? {} : { caseSwaps }) };
}

function stepNameOf(game: Game, key: string): string {
  for (const c of Object.values(game.content.cases)) {
    const step = everyBeat(c).flatMap((b) => b.steps).find((x) => x.key === key);
    if (step !== undefined) return step.name;
  }
  return key;
}

/** The turn a wave with a turn of its own on Hard comes on there (core `WaveDef.hardTurn`): a turn earlier, as every wave's; and that it does nothing on it (`hardLate`). */
const turnOnHard = (game: Game, turn: number, { hardLate, enemies }: CaseDef["waves"][number]): string => `${turn - game.content.economy.hard.waveEarlier}${hardLate === true ? `, and ${enemies.length === 1 ? "does" : "do"} nothing that turn` : ""}`;

/**
 * Rules 176-182 as the case's own sentences: when each later wave comes in on
 * its own, who it brings, and what clearing the room does once it is the last; then those only Hard has. `nextLot`: when the
 * game says a later lot comes, if not once the room is clear (own.ts).
 */
export function describeWaves(game: Game, c: CaseDef, nextLot: WikiOwn["nextLot"] = () => null): string[] {
  const [soon, soonOnHard] = [nextLot(c.id, "regular"), nextLot(c.id, "hard")];
  const tc = { game, combat: null } as const;
  // Rule 176: a step whose on-fill calls the next wave brings whichever wave is next when it fills (Big Sal's Talk terms).
  const callersOn = (hard: boolean): string => andList(caseSteps(c).filter((s) => opsIn((hard ? s.hardOnFill : undefined) ?? s.onFill).some((op) => op.op === "call")).map((s) => `“${s.name}”`));
  const [callers, onHard] = [callersOn(false), callersOn(true)];
  const called = callers === "" && onHard === "" ? "" : ` or a step calls the next wave (${[callers, ...(onHard === callers ? [] : [`on Hard ${onHard}`])].filter((x) => x !== "").join("; ")}, rule 176)`;
  const all = [...c.waves, ...(c.hardWaves ?? [])];
  return all.map((w, i) => {
    const hard = i >= c.waves.length;
    // Content `WaveDef.afterTurnEnd`.
    const after = w.afterTurnEnd === true ? ", after the turn that cleared it is played out, so nothing in it strikes them" : "";
    const own = w.turn === null ? null : typeof w.turn === "number" ? (hard ? `As turn ${w.turn} starts` : `Turn ${w.turn}`) : `Turn ${w.turn[0]} or ${w.turn[1]}, by a coin tossed as turn ${w.turn[0] - 1}'s intents show (rule 178)`;
    // Content `WaveDef.ifQuiet`.
    const quiet = w.ifQuiet === true ? "; on Hard with your next turn, once nobody is left standing who would ever hit you" : "";
    // Content `WaveDef.hardFromTheStart`.
    const there = w.hardFromTheStart === true ? "; on Hard they are in the room from the start" : w.hardTurn === undefined ? "" : `; on Hard on turn ${turnOnHard(game, w.hardTurn, w)}`;
    const next = hard ? soonOnHard : soon, other = hard || soonOnHard === soon ? "" : `; on Hard ${soonOnHard ?? "when the room is cleared (rule 180)"}`;
    const when = own === null ? `${next === null ? "When the room is cleared (rule 180)" : capitalize(next)}${after}${called}${other}` : `${own}, or sooner ${next ?? "if the room is cleared (rule 180)"}${after}${called}${other}${quiet}${there}`;
    const counts = new Map<string, number>();
    for (const s of w.enemies) counts.set(s.enemy, (counts.get(s.enemy) ?? 0) + 1);
    const who = andList([...counts].map(([enemy, n]) => enemyCount(tc, enemy as never, n)));
    const flags = w.enemies.flatMap((s) => (s.ifFlag === undefined ? [] : [`the ${enemyName(game, s.enemy)} ${slotWhen(game, s.ifFlag)}`]));
    const fists = w.enemies.flatMap((s) => (s.ifFists === undefined ? [] : [s.ifFists]));
    if (fists.length > 0) flags.push(`${fists.length === 1 ? "" : "each "}only if you have closed ${andList(fists.map(String)).replace(" and ", " or ")} ordinary cases by beating everybody`);
    const cap = w.upTo === undefined ? "" : `, none once ${w.upTo} of its kind ${w.upTo === 1 ? "stands" : "stand"} (rule 55)`;
    // Rule 182's growth, where the game has one (Tuning.lastWaveGrows; Her Mark 5): what repeats with no step filled grows.
    const grows = game.content.tuning.lastWaveGrows;
    const stronger = grows === undefined || (grows.grit <= 0 && grows.healthBps <= 10000) ? "" : ", stronger each time no step has filled in between";
    // A game whose fights have no steps wins one only by clearing the room, in its own word for it (W1 r1, looker-rules
    // F13: "the fight is passed" on the third game's pages, which say "won").
    const passed = hasSteps(game) ? "passed" : wordsOf(game).passed;
    // It comes by its turn while a wave before it still waits for the cleared room (Delve!'s one more foe on Hard).
    const waits = w.turn !== null && all.slice(0, i).some((x) => x.turn === null);
    // Only a game with a second way to finish a fight brings an elite's or boss's last wave again (engine/waves.ts checkCleared).
    const last = i !== all.length - 1 && i !== c.waves.length - 1 ? "" : i !== all.length - 1 ? " It is the last wave on Regular." : c.tier === "normal" || !game.rules.mechanics.defining.secondWay ? (waits ? ` The ${wordsOf(game).fight} is ${passed} once the room is clear and nobody is left to come (rule 181).` : ` It is the last wave: clear the room after it and the ${wordsOf(game).fight} is ${passed} (rule 181).`) : ` It is the last wave, and it comes in again each time the room is cleared, up to ${LAST_WAVE_AGAIN} times${stronger} (rule 182).`;
    const n = [...counts.values()].reduce((a, b) => a + b, 0);
    // One of Hard's own who is there from the start is no wave: nothing brings it in (run/difficulty.ts `onDifficulty`).
    if (hard && w.hardFromTheStart === true) return `On Hard, ${who} ${n === 1 ? "is" : "are"} in the room from the start too${flags.length === 0 ? "" : ` (${flags.join("; ")})`}.`;
    // Rule 176 (ruling 27, 2026-12-04): what the wave does the first time it comes in.
    const onIn = w.onIn === undefined || w.onIn.length === 0 ? "" : ` The first time it comes in, ${clauses(tc, w.onIn)}.`;
    // What one of them does as he comes, on Hard (core `EnemySlot.hardOnIn`): the first who is there to do it.
    const each = [...new Map(w.enemies.flatMap((s) => (s.hardOnIn === undefined ? [] : [[s.enemy, s.hardOnIn] as const])))];
    const does = each.length === 0 ? "" : ` On Hard, as it first comes in${each.length > 1 ? ", the first of these who is there does this" : ""}: ${each.map(([enemy, x]) => `${enemyName(game, enemy)}, ${clauses(withVoice(tc, "it"), x)}`).join("; ")}.`;
    return `${hard ? `On Hard, ${when[0]!.toLowerCase()}${when.slice(1)}` : when}: ${who} ${n === 1 ? "comes" : "come"} in${cap}${flags.length === 0 ? "" : ` (${flags.join("; ")})`}.${onIn}${does}${last}`;
  });
}

/** What must be so for whoever a slot names to be there, as a clause that cites no rule: "only if you have the King's horn", "from day 5"; null for one who always is. */
export function slotOnly(game: Game, slot: EnemySlot): string | null {
  const of = [
    ...(slot.ifFlag === undefined ? [] : [slotWhen(game, slot.ifFlag)]),
    ...(slot.ifFists === undefined ? [] : [`only if you have closed ${slot.ifFists} ordinary ${wordsOf(game).fight}s by beating everybody`]),
  ];
  return of.length === 0 ? null : uncited(of.join(" and "));
}

/**
 * Who is in a fight and how much each can take there, for a page that sets fights side by side: those it opens with, each
 * kind once, then every later wave, then those a move or a step of it calls in. Regression (2026-12-22, hyperdraft): a
 * reader who planned a run of Delve! had to open seventeen pages for the foes of its first act. `sized`: own.ts `health`.
 */
export function foesOf(game: Game, c: CaseDef, sized?: WikiOwn["health"]): readonly Foes[] {
  const { enemies } = game.content;
  const said = (id: EnemyId, difficulty: "regular" | "hard"): string => [...new Set(healthIn(game, enemies[id]!, difficulty, c))].sort((a, b) => a - b).join(" to ");
  // `onHard`: foes no other setting has, whose one health is Hard's.
  const group = (slots: readonly EnemySlot[], onHard = false): readonly Foe[] => {
    const by = new Map<string, Foe>();
    for (const slot of slots) {
      const only = slotOnly(game, slot);
      const key = `${slot.enemy} ${only}`;
      const had = by.get(key);
      // A creature with a body of its own is said by it (core mechanic.ts `foeBody`), and no setting changes it here.
      const body = mechFoeBody(game, slot.enemy) ?? sized?.(slot.enemy, c.id) ?? null;
      const [health, hard] = body === null ? [said(slot.enemy, onHard ? "hard" : "regular"), said(slot.enemy, "hard")] : [body, body];
      by.set(key, had === undefined ? { name: enemies[slot.enemy]!.name, page: `e:${slot.enemy}`, health, ...(hard === health ? {} : { hard }), ...(only === null ? {} : { only }) } : { ...had, n: (had.n ?? 1) + 1 });
    }
    return [...by.values()];
  };
  const when = (w: CaseDef["waves"][number], onHard = false): string => {
    const { turn, hardFromTheStart, hardTurn } = w;
    const at = `${turn === null ? "once the room is clear" : `on turn ${typeof turn === "number" ? turn : turn.join(" or ")}, or once the room is clear`}${hardFromTheStart === true ? "; on Hard from the start" : hardTurn === undefined ? "" : `; on Hard on turn ${turnOnHard(game, hardTurn, w)}`}`;
    return onHard ? `On Hard, ${hardFromTheStart === true ? "from the start" : at}` : capitalize(at);
  };
  const slots = caseSlots(c);
  const called = [...enemiesOfCase(game.content, c)].filter((id) => enemies[id] !== undefined && !slots.some((s) => s.enemy === id));
  return [
    ...(c.enemies.length === 0 ? [] : [{ foes: group(c.enemies) }]),
    ...c.waves.map((w) => ({ when: when(w), foes: group(w.enemies) })),
    ...(c.hardWaves ?? []).map((w) => ({ when: when(w, true), foes: group(w.enemies, true) })),
    ...(called.length === 0 ? [] : [{ when: "May be called in", foes: group(called.map((enemy) => ({ enemy, cast: null, ownStep: null }))) }]),
  ];
}

/** "the Mugger", but "The Butler" as named. */
/**
 * An enemy as a sentence says it: a man with a name of his own (an elite's or a boss's: Graves, Mayor Hale, Gus the
 * Bricklayer) by it, a name that has its article (The Ragman) as it is, any other by his kind ("the Lamplighter"). The 4d
 * look: the flags page said "the Graves does “Hesitate”".
 */
function enemySaid(game: Game, id: string): string {
  const e = game.content.enemies[id as keyof typeof game.content.enemies];
  if (e === undefined) return id;
  return /^The /.test(e.name) || goesByName(e) ? e.name : `the ${e.name}`;
}

function enemyName(game: Game, id: string): string {
  return game.content.enemies[id as keyof typeof game.content.enemies]?.name ?? id;
}

function leadKindText(game: Game, lead: LeadDef): string {
  switch (lead.kind) {
    case "pool":
      return "a lead";
    case "midpoint":
      return "the act's midpoint lead, day 4's new lead";
    case "elite":
      return ((hard) => (hard === undefined ? "an elite lead" : `the lead to a ${hard}`))(hardFight(wordsOf(game)));
    case "followUp":
      return "a follow-up lead";
    case "street":
      return "a street lead";
  }
}

function coldText(game: Game, lead: LeadDef): string {
  if (lead.kind === "midpoint") return "it never goes cold";
  switch (lead.cold.cold) {
    case "vanish":
      return "if it goes cold, it vanishes";
    case "sour":
      return "if it goes cold, it sours";
    case "consequence":
      return `if it goes cold: ${noDot(lead.cold.says)}`;
  }
}

/** Rule 193: the kinds besides the book a boss form chosen by the kit holds, in rule 1's order; null for any other case. */
export function kitKinds(game: Game, id: CaseId): PieceKind[] | null {
  for (const act of game.content.acts) {
    const v = bossesOf(act).flatMap((b) => b.variants).find((x) => x.case === id);
    if (v === undefined || v.when.length === 0 || !v.when.every((c) => c.cond === "piece")) continue;
    return v.when.flatMap((c) => (c.cond === "piece" && c.held && c.kind !== "book" ? [c.kind] : []));
  }
  return null;
}

/**
 * Whether a game's run is on a map of rows (core `Content.map`, run/map.ts): it reads none of the lead board's leads, cold
 * opens or days, so a page that told them would tell another game's run (W1 r1, looker-rules F2: the third game's fight
 * pages gave the first game's "street lead: open 6 days on Regular").
 */
export const onMap = (game: Game): boolean => game.content.map !== undefined;

/**
 * Whether a game's fights have steps (core `caseSteps`): a game with none wins a fight only by clearing the room, so its
 * pages show no steps and say a fight is won in its own word (W1 r1, looker-screen 6: "Fight · 0 steps" on every tile).
 */
export const hasSteps = (game: Game): boolean => Object.values(game.content.cases).some((c) => caseSteps(c).length > 0);

/** A map's row as its stops name it: from 1 ("2b" is a stop of row 2), where the core counts from 0. */
const rowSaid = (row: number): number => row + 1;

/**
 * Every way to reach a case on a game's map (core MapRules): the kind of stop that deals it, where that kind stands, the
 * lowest row it may be dealt on, the case it follows, what going past it does, and the act's boss at the last stop. A
 * fight no stop deals says so: a pack may keep one for its tests and its worked examples (the Beast's two Hard fights of
 * its probe, since A4 r3), and its page told a player nothing of how to reach it (2026-12-21).
 */
function mapReach(game: Game, c: CaseDef): string[] {
  const rules = actRulesOf(game, c.act)!;
  const out: string[] = [];
  const act = game.content.acts.find((a) => a.act === c.act);
  const bosses = act === undefined ? [] : drawnBossesOf(act);
  if (bosses.some((b) => casesOfBoss(b).includes(c.id))) {
    // An act with several deals a run one of them (core run/deal.ts `pile`).
    const dealt = bosses.length === 1 ? "" : ` The act has ${bosses.length}, and a run meets one of them: one you have not met yet, or the one you met longest ago.`;
    out.push(`Act ${c.act}'s ${rules.last.word.toLowerCase()}, at the last stop of its map, after row ${rowSaid(rules.rows - 1)}: every path ends there.${dealt}`);
  }
  const gotOut = rules.meetsOnce?.out?.rooms ?? {};
  const pooled = new Set([...Object.values(rules.kinds).flatMap((k) => (k.does.does === "fight" ? (k.does.cases ?? []) : [])), ...Object.keys(gotOut)]);
  const through = rules.spacing?.through ?? {};
  const from = rules.spacing?.from ?? {};
  for (const [kind, k] of Object.entries(rules.kinds)) {
    const d = k.does;
    if (d.does !== "fight") continue;
    const deals = d.cases === undefined ? d.tier === c.tier && !pooled.has(c.id) : d.cases.includes(c.id);
    if (!deals) continue;
    const spine = Object.entries(through).find(([, x]) => x === kind);
    const where =
      spine !== undefined
        ? `the ${k.word} stop on row ${rowSaid(Number(spine[0]))} of Act ${c.act}'s map, which every path goes through`
        : `${article(k.word)} stop on Act ${c.act}'s map${from[kind] === undefined ? "" : `, from row ${rowSaid(from[kind]!)} on`}`;
    const hidden = k.hidden === true ? `; the map shows it as ${rules.unknown ?? "Unknown"} until you ${k.dealt === "beside" ? "stand at a stop that leads to it" : "reach it"}` : "";
    // The fights of this act the kind deals from: one of several is said so, and when it is chosen.
    const pool = Object.values(game.content.cases).filter((x) => x.act === c.act && (d.cases === undefined ? x.tier === d.tier && !pooled.has(x.id) : d.cases.includes(x.id)));
    const dealt = pool.length > 1 ? ` ${spine === undefined ? "Each such stop" : "It"} holds one of ${pool.length} ${pluralOf(wordsOf(game).fight)}, chosen when ${k.dealt === "entered" ? "you enter" : k.dealt === "beside" ? "you come to the stop before it" : "the map is made"}.` : "";
    // A case's own row is said only where it is later than the first row its kind stands on.
    const own = rules.caseRows?.[c.id];
    const low = own === undefined || spine !== undefined || own <= (from[kind] ?? 0) ? null : `on row ${rowSaid(own)} or later`;
    const first = rules.follows?.[c.id];
    const after = first === undefined ? null : `only once you have ${wordsOf(game).passed} ${game.content.cases[first]?.name ?? first} this run`;
    const when = [low, after].filter((x) => x !== null);
    const comes = when.length === 0 ? "" : ` This one comes ${when.join(", and ")}.`;
    // A first fight that no run on Hard starts on (core ActDef `coldOpensHard`).
    const never = act?.coldOpensHard !== undefined && act.coldOpens.includes(c.id) && !act.coldOpensHard.includes(c.id) ? " On Hard it is never this one." : "";
    out.push(`${capitalize(where)}${hidden}.${dealt}${comes}${never}`);
  }
  // The room of somebody who got out (core `MapRules.meetsOnce` out), by the fight he was in.
  const left = Object.entries(rules.passed ?? {}).find(([, x]) => x === gotOut[c.id])?.[0];
  const plain = Object.values(rules.kinds).find((k) => k.does.does === "fight" && k.does.tier === "normal" && k.does.cases === undefined);
  if (left !== undefined && plain !== undefined) out.push(`${capitalize(article(plain.word))} stop on Act ${c.act}'s map, once you have gone past ${game.content.cases[left as CaseId]!.name}, and for as long as you have not met who was in it.`);
  const flag = rules.passed?.[c.id];
  const f = flag === undefined ? undefined : game.content.flags[flag];
  if (f !== undefined) out.push(`If you go past its stop and take another on the same row: ${noDot(f.meaning)}.`);
  if (act?.firstRun === c.id) out.push(`The first ${wordsOf(game).fight} of a player's very first run, and of no later one.`);
  // One that another leads on to (core `CaseDef.leadsOn`): once he says that he goes on, at the run's last dealt fight, else at once.
  const [asked, atOnce] = [true, false].map((x) => [...new Set(Object.values(game.content.cases).filter((b) => b.leadsOn === c.id && isDealtBoss(game, b) === x).map((b) => b.name))]) as [string[], string[]];
  const won = `once you have ${wordsOf(game).passed}`;
  if (asked.length > 0) out.push(`No stop holds it: it begins ${won} ${orList(asked)}, if you go on.`);
  if (atOnce.length > 0) out.push(`No stop holds it: it begins at once, ${won} ${orList(atOnce)}.`);
  if (out.length === 0) out.push("No stop on any act's map deals it, so a run never meets it.");
  return out;
}

/** Whether a case is one an act ends on, as the plan deals it. */
const isDealtBoss = (game: Game, c: CaseDef): boolean => game.content.acts.some((a) => drawnBossesOf(a).some((b) => casesOfBoss(b).includes(c.id)));

/** Every way to reach a case: its leads (and which closed case brings a follow-up), a cold open, a late case, a boss slot. */
function reachedBy(game: Game, c: CaseDef): string[] {
  if (onMap(game)) return mapReach(game, c);
  const out: string[] = [];
  const content = game.content;
  for (const lead of Object.values(content.leads)) {
    const routes = lead.target.kind === "case" ? (lead.target.case === c.id ? [null] : []) : lead.target.routes.flatMap((r, i) => (r.case === c.id ? [i] : []));
    for (const route of routes) {
      const via = route === null || lead.target.kind !== "split" ? "" : `, by its route “${lead.target.routes[route]!.name}” (the other route closes, rule 147)`;
      const from = Object.values(content.cases).filter((x) => x.followUps.includes(lead.id));
      const joins = lead.kind === "followUp" && from.length > 0 ? `, which joins the board when you close ${from.map((x) => x.name).join(" or ")}` : "";
      out.push(`“${lead.title}”, ${leadKindText(game, lead)}${joins}${via}: open ${lead.lifespan} days on Regular, and ${coldText(game, lead)}.`);
    }
  }
  for (const act of content.acts) {
    if (act.opensOn === undefined && act.coldOpens.includes(c.id)) out.push(act.coldOpens.length === 1 ? `Act ${act.act}'s cold open, on day 1.` : `Act ${act.act}'s cold open on day 1, one of ${act.coldOpens.length}: your profile picks one you have not seen first (rule 150).`);
    const opensOn = act.opensOn ?? [];
    if (opensOn.some((id) => { const t = content.leads[id]!.target; return t.kind === "case" && t.case === c.id; })) {
      const titles = opensOn.map((id) => `“${content.leads[id]!.title}”`);
      out.push(opensOn.length === 1 ? `Act ${act.act}'s first board always has its lead.` : `Act ${act.act} opens on ${titles.length === OPENINGS ? andList(titles) : `two of ${andList(titles)}`}: follow one, and the other goes cold.`);
    }
    const boss = bossesOf(act).find((b) => casesOfBoss(b).includes(c.id));
    // An act with two bosses deals a run one of them, the one you met longest ago first (core run/deal.ts).
    const drawn = drawnBossesOf(act).length;
    const dealt = drawn === 1 ? "" : `, one of ${drawn}: the one you have not met first`;
    const v = boss?.variants.find((x) => x.case === c.id);
    const kinds = kitKinds(game, c.id);
    if (v !== undefined && kinds !== null) {
      // Rules 192, 193: the kit's forms partition every kit the top-up can leave, so no form waits on another.
      out.push(`Act ${act.act}'s boss on day 12, when the kit holds ${kinds.length === 0 ? "nothing" : andList(kinds.map((k) => `the ${k}`))} besides the book, and no other piece (rules 192 and 193).`);
    } else if (v !== undefined) {
      const conds = v.when.map((cond) => noDot(conditionText(you(game), cond))).join(" and ");
      const earlier = boss!.variants.slice(0, boss!.variants.indexOf(v));
      out.push(`Act ${act.act}'s boss on day 12, ${conds}${earlier.length > 0 ? `, and the boss is not ${earlier.map((x) => content.cases[x.case]?.name ?? x.case).join(" or ")}` : ""}.`);
    }
    if (boss?.fallback === c.id && kinds === null) out.push(`Act ${act.act}'s boss on day 12${dealt}${boss.variants.length === 0 ? "" : ", when no other boss variant applies"}.`);
    if (lateCasesOf(act).includes(c.id)) out.push(`Act ${act.act}'s late case, on day 11 (rule 107)${lateCasesOf(act).length === 1 ? "" : `, one of ${lateCasesOf(act).length}: the one you have not met first`}.`);
  }
  const kinds = comesAs(game, c.id);
  if (kinds.length > 0) out.push(`Its lead can come as ${orList(kinds.map((k) => k.name))}, which says what it pays, risks and changes (the manual, “Kinds of lead”).`);
  if (c.street) out.push("Walking the beat, when no lead is open and no off-duty action is left (rule 111), plays a random street case.");
  if (c.once === true) out.push("It tells one event: once played, it is not offered or walked again while a street case of its act that has not been played is left (rule 122).");
  return out;
}

/**
 * The screen as the case opens: `observe` on its first turn, with every flag
 * set so every enemy it can start with is on the board, except a flag that
 * would have chosen another of the act's boss cases (rule 107: first match
 * wins, so the Ledger Cage is never met warned). Case pages take each step's
 * on-fill sentence from it (R33), so the page and the screen word it with one
 * function, rule 139's swaps included.
 */
export function openingView(game: Game, c: CaseDef, difficulty: Difficulty = "regular"): EncounterView {
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const state = encounterState(game, { caseId: c.id, difficulty, soured: false, deck, relics: [], flags: openingFlags(game, c), hp: game.content.economy.maxHp }, 1);
  const view = observe(game, state).screen;
  if (view.view !== "encounter") throw new Error(`${c.id} does not open on an encounter`);
  return view;
}

/** openingView's flags: every flag but those that choose a boss case listed before this one (rule 107). */
function openingFlags(game: Game, c: CaseDef): FlagId[] {
  const earlier = new Set<FlagId>();
  for (const act of game.content.acts) {
    const boss = bossesOf(act).find((b) => casesOfBoss(b).includes(c.id));
    if (boss === undefined) continue;
    const at = boss.variants.findIndex((v) => v.case === c.id);
    for (const v of at === -1 ? boss.variants : boss.variants.slice(0, at)) for (const w of v.when) if (w.cond === "flag" && w.set) earlier.add(w.flag);
  }
  return (Object.keys(game.content.flags) as FlagId[]).filter((f) => !earlier.has(f));
}

/** What the step of a man any symbol goes on in the end says of it on its case's page (rule 197). */
const onHimToo = ({ goals: [goal] }: StepDef): string => (goal.goal === "defeat" && goal.symbolWorth !== undefined ? `Once every other step is full, any symbol goes here too, each worth ${goal.symbolWorth} health.` : "");

/** Whether the room deals its steps' symbols (its rule's own `symbolsDealt`), so the ones the case is written with are nobody's. */
const symbolsDealt = (c: CaseDef): boolean => (c.mech?.["case"] as { readonly rule?: { readonly symbolsDealt?: unknown } } | undefined)?.rule?.symbolsDealt === true;

/** When a case's beat opens, where that is not as the one before it fills, and whether only Hard has it; "" for any other. */
function opensSaid(c: CaseDef, beat: number): string {
  const { nextTurn } = everyBeat(c)[beat]!, only = beat >= c.beats.length;
  const waits = nextTurn === undefined || beat === 0 ? "" : `opens the turn after “${everyBeat(c)[beat - 1]!.steps.at(-1)!.name}” is done: nothing goes on it before`;
  if (only) return `Only on Hard${waits === "" ? "" : `, and it ${waits}`}.`;
  return waits === "" ? "" : `${nextTurn === "hard" ? "On Hard it" : "It"} ${waits}.`;
}

export function caseFacts(game: Game, own: Pick<WikiOwn, "nextLot"> = {}): CaseFacts[] {
  const content = game.content;
  return Object.values(content.cases).map((c): CaseFacts => {
    const opening = openingView(game, c);
    const shown = opening.beats.flatMap((b) => b.steps);
    const shownOnHard = openingView(game, c, "hard").beats.flatMap((b) => b.steps);
    const steps = everyBeat(c).flatMap((b, bi) =>
      b.steps.map((s) => {
        const does = (views: typeof shown): string | null => views.find((v) => v.key === s.key)!.onFill;
        const onHard = does(shownOnHard), onFill = bi < c.beats.length ? does(shown) : onHard;
        return {
          key: s.key,
          name: s.name,
          text: symbolsDealt(c) ? game.rules.goals.describeStep(game, s).replace(/ of .+$/, " of the symbol it is dealt as the fight opens") : game.rules.goals.describeStep(game, s),
          onFill,
          ...(onHard === onFill ? {} : { hardOnFill: onHard ?? "When it fills, nothing else happens." }),
          startsWith: [...s.startProgress.map((p) => `starts with ${p.amount} ${flagClause(game, p.flag, true)}`), ...(s.startFrom ?? []).map((from) => startFromText(game, from))],
          together: b.steps.filter((o) => o.key !== s.key).map((o) => o.name),
          any: b.any === true,
          ...((says) => (says.length === 0 ? {} : { opens: says.join(" ") }))([opensSaid(c, bi), onHimToo(s)].filter((x) => x !== "")),
        };
      }),
    );
    const enemies = c.enemies.map((slot) => {
      const name = enemyName(game, slot.enemy);
      const cast = slot.cast === null ? null : slot.cast.cast === "fixed" ? `shown as ${slot.cast.name}` : asCited(game, `shown under a name chosen from the ${wordsOf(game).fight}s you have ${wordsOf(game).passed} (rule 146), or as ${slot.cast.fallback}`);
      const flag = slot.ifFlag === undefined ? null : asCited(game, slotWhen(game, slot.ifFlag));
      const note = [cast, flag].filter((x): x is string => x !== null).join("; ");
      return { enemy: slot.enemy, name, note: note === "" ? null : note };
    });
    const rival = c.rival;
    return {
      def: c,
      slug: slugOf(c.id),
      hint: caseHint(c),
      steps,
      enemies,
      waves: describeWaves(game, c, own.nextLot).map((w) => asCited(game, w)),
      scene: { name: c.scene.name, behaviour: c.scene.pattern === null ? null : describeScene(game, c.scene.pattern, c) },
      optional: c.optional === null ? null : { name: c.optional.name, text: game.rules.goals.describeGoal(game, c.optional.goal), reward: capitalize(c.optional.does ?? clauses(you(game), c.optional.reward, { orders: true })) },
      rival:
        rival === null
          ? null
          : {
              name: rival.name,
              meter: rival.meter,
              advancedBy: rival.advancedBy.map((enemy) => enemySaid(game, enemy)).join(" and "),
              result: capitalize(clauses(you(game), rival.result, { orders: true })),
            },
      onClose: c.onClose.length === 0 ? null : capitalize(clauses(you(game), c.onClose, { orders: true })),
      pays: asCited(game, paysText(game, c)),
      followUps: c.followUps.map((id) => content.leads[id]?.title ?? id),
      reachedBy: reachedBy(game, c).map((r) => asCited(game, r)),
    };
  });
}

// ---------------------------------------------------------------------------
// Flags

/** The flags an effect sets, each with the flag conditions it sits under. */
function setsIn(effect: Effect, under: readonly Condition[] = []): { flag: FlagId; under: readonly Condition[] }[] {
  const out: { flag: FlagId; under: readonly Condition[] }[] = [];
  for (const op of effect) {
    if (op.op === "setFlag") out.push({ flag: op.flag, under });
    if (op.op === "if") {
      out.push(...setsIn(op.then, [...under, op.cond]));
      const negated: Condition = op.cond.cond === "flag" ? { ...op.cond, set: !op.cond.set } : op.cond;
      out.push(...setsIn(op.else, [...under, negated]));
    }
  }
  return out;
}

/** The flags an effect's conditions read. */
function readsIn(effect: Effect): FlagId[] {
  const out: FlagId[] = [];
  for (const op of effect) {
    if (op.op !== "if") continue;
    if (op.cond.cond === "flag") out.push(op.cond.flag);
    out.push(...readsIn(op.then), ...readsIn(op.else));
  }
  return out;
}

function underText(game: Game, under: readonly Condition[]): string {
  return under.length === 0 ? "" : `, ${under.map((c) => noDot(conditionText(you(game), c))).join(" and ")}`;
}

/** The game's verb for finishing a fight, as "-ing" ("closing", "winning"): the flags page's "Set by winning Held". */
function finishing(game: Game): string {
  const v = wordsOf(game).pass;
  if (v.endsWith("e")) return `${v.slice(0, -1)}ing`;
  return /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v) ? `${v}${v.at(-1)}ing` : `${v}ing`;
}

/**
 * The thing a flag says you hold, as a sentence names it: "the King's horn" of "You have the King's horn."; null for a
 * flag that records no held thing. A move's words name it ("unless you have the King's horn"), so it links to the
 * flags page with its tooltip (W1 r1 p1, looker-screen 6: the King's moves named his keepers' items as plain text).
 */
export function heldThing(meaning: string): string | null {
  return /^You have (.+?)(?:, and .*)?\.$/.exec(meaning)?.[1] ?? null;
}

export function flagFacts(game: Game, own?: Pick<WikiOwn, "enemyParts">): FlagFacts[] {
  const content = game.content;
  /** The first act a foe is met in. */
  const met = (e: EnemyDef): ActNo | null => [...e.acts].sort()[0] ?? null;
  return Object.values(content.flags).map((f): FlagFacts => {
    const held = heldThing(f.meaning);
    const setBy: FlagLine[] = [];
    const changes: FlagLine[] = [];
    const say = (list: FlagLine[], act: ActNo | null, says: string): void => void list.push({ says: asCited(game, says), act });
    for (const c of Object.values(content.cases)) {
      const mark = (list: FlagLine[], says: string): void => say(list, c.act, says);
      // A map's stop walked past sets its case's flag (core MapRules.passed): the flag is of that case's act (W1 r1,
      // looker-rules F15: every walked-past flag of Acts 2 and 3 stood under "Act 1", for nothing a case does set it).
      if (content.map?.passed?.[c.id] === f.id) mark(setBy, `going past ${c.name}'s stop on the map`);
      for (const s of setsIn(c.onClose)) if (s.flag === f.id) mark(setBy, `${finishing(game)} ${c.name}${underText(game, s.under)}`);
      if (c.optional !== null) for (const s of setsIn(c.optional.reward)) if (s.flag === f.id) mark(setBy, `filling the optional step “${c.optional.name}” in ${c.name}`);
      if (c.rival !== null) for (const s of setsIn(c.rival.result)) if (s.flag === f.id) mark(setBy, `the rival's meter (“${c.rival.name}”) filling in ${c.name}`);
      for (const step of caseSteps(c)) for (const s of setsIn(step.onFill)) if (s.flag === f.id) mark(setBy, `filling the step “${step.name}” in ${c.name}`);
      for (const slot of c.enemies) if (slot.ifFlag === f.id) mark(changes, `${c.name} also starts with a ${enemyName(game, slot.enemy)}`);
      c.waves.forEach((w, i) => {
        for (const slot of w.enemies) if (slot.ifFlag === f.id) mark(changes, `in ${c.name}, ${i === c.waves.length - 1 ? "the last wave" : `wave ${i + 2}`} also brings a ${enemyName(game, slot.enemy)}`);
      });
      for (const step of caseSteps(c)) for (const p of step.startProgress) if (p.flag === f.id) mark(changes, `in ${c.name}, the step “${step.name}” starts with ${p.amount} progress`);
      for (const step of caseSteps(c)) {
        for (const from of step.startFrom ?? []) {
          if ("flags" in from && from.flags.includes(f.id)) mark(changes, `in ${c.name}, the step “${step.name}” starts with ${from.amount} progress, at most ${from.cap} from it and the ${from.flags.length - 1} flags beside it (rule 141)`);
        }
      }
      if (c.scene.pattern !== null) {
        for (const sw of c.scene.pattern.swaps) {
          if (sw.when.swap !== "flag" || sw.when.flag !== f.id) continue;
          const actions = c.scene.pattern.actions;
          const to = actions.find((a) => a.id === sw.to)!;
          const from = actions.find((a) => a.id === sw.from)!;
          mark(changes, `in ${c.name}, the Scene does “${actionText(it(game), to, "scene")}” instead of “${actionText(it(game), from, "scene")}”`);
        }
      }
      if (readsIn(c.onClose).includes(f.id)) mark(changes, `what closing ${c.name} does: “${capitalize(flagsSaid(game, clauses(you(game), c.onClose, { orders: true })))}”`);
      for (const effect of [c.optional?.reward ?? [], c.rival?.result ?? []]) if (readsIn(effect).includes(f.id)) mark(changes, `a reward in ${c.name}`);
    }
    for (const e of Object.values(content.enemies)) {
      // A move whose own words turn on the flag ("unless you have the King's horn") is named, its page saying how (W1 r1
      // p1, looker-rules F14: the horn's and the bucket's entries said nothing of what they change).
      // Each name once: a move may stand under two ids (behaviour.ts `movesOf`).
      const reads = [...new Set(e.pattern.actions.filter((a) => readsIn(a.effect).includes(f.id)).map((a) => `“${a.name}”`))];
      if (reads.length > 0) say(changes, met(e), `what ${enemySaid(game, e.id)} does in ${andList(reads)}, as its page says`);
      // A foe's own rule, which its game's module plays and no move's effect holds, that names the thing you hold
      // (2026-12-22: the King's call for one more miner went from his move into his rule, and the horn changed nothing).
      else if (held !== null && (own?.enemyParts?.(e.id) ?? []).some((p) => p.lines.some((l) => l.includes(held)))) say(changes, met(e), `what ${enemySaid(game, e.id)} does in a fight, as its page says`);
      for (const sw of e.pattern.swaps) {
        if (sw.when.swap !== "flag" || sw.when.flag !== f.id) continue;
        const to = e.pattern.actions.find((a) => a.id === sw.to)!;
        const from = e.pattern.actions.find((a) => a.id === sw.from)!;
        say(changes, met(e), `${enemySaid(game, e.id)} does “${actionText(it(game), to, "enemy")}” instead of “${actionText(it(game), from, "enemy")}” for the whole fight`);
      }
    }
    // An exhibit a kind of lead turns up, in whatever case comes as that kind.
    for (const k of Object.values(content.jobs?.kinds ?? {})) if (k.inKind?.some((g) => g.grant === "exhibit" && g.flag === f.id) === true) say(setBy, null, `closing a case whose lead came as ${k.name}`);
    // Or one of the things a case pays, if you pick it.
    for (const c of Object.values(content.cases)) if (c.pays?.some((w) => w.gives?.some((g) => g.grant === "oneOf" && g.of.some((t) => t.gives === "exhibit" && t.flag === f.id))) === true) say(setBy, c.act, `taking it from what ${c.name} pays`);
    for (const c of content.callers?.list ?? []) if (c.ways.some((w) => w.gets.some((g) => "exhibit" in g && g.exhibit === f.id))) say(setBy, c.act, `an answer to ${c.name}, who calls at the office in Act ${c.act}`);
    for (const lead of Object.values(content.leads)) {
      if (lead.cold.cold === "consequence" && lead.cold.flag === f.id) say(setBy, lead.act, `the lead “${lead.title}” going cold`);
      if (lead.reads.includes(f.id)) say(changes, lead.act, `the lead “${lead.title}” shows the change on the board before you choose it (rule 105)`);
    }
    for (const act of content.acts) {
      // Rule 185: the act's calendar.
      for (const c of act.calendar ?? []) if (c.flag === f.id) say(setBy, act.act, `Act ${act.act}'s calendar, as day ${c.from} starts (rule 185)`);
      for (const b of bossesOf(act)) for (const v of b.variants) {
        if (!v.when.some((c) => c.cond === "flag" && c.flag === f.id)) continue;
        say(changes, act.act, `Act ${act.act}'s boss case is ${content.cases[v.case]?.name ?? v.case}${b.variants.indexOf(v) > 0 ? " unless an earlier variant applies" : ""}`);
      }
    }
    return { id: f.id, slug: slugOf(f.id), meaning: f.meaning, ...(f.name === undefined ? {} : { name: f.name }), setBy, changes, acts: [...new Set([...setBy, ...changes].flatMap((l) => l.act ?? []))].sort() };
  });
}

/**
 * What closing a case gives, by its tier and act, as core's closeCase pays it: the last act's boss wins the run and pays
 * nothing (rule 102); every other case heals and pays its gold and its card choice (rules 96, 100), an elite its choice
 * of relics, and an earlier act's boss its heal of missing HP, boss relics and rares (rule 101).
 */
export function paysText(game: Game, c: CaseDef): string {
  const eco = game.content.economy;
  const lastAct = Math.max(...game.content.acts.map((a) => a.act));
  // The run's last fight, in the game's words for winning one (the first game closes a case); and one that leads on to another.
  const next = c.leadsOn === undefined ? undefined : game.content.cases[c.leadsOn]?.name;
  if (next !== undefined && !isDealtBoss(game, c)) return `Nothing: ${next} begins at once`;
  if (c.tier === "boss" && c.act === lastAct) return `${wordsOf(game).pass === "close" ? "Nothing: closing it wins the run" : `Nothing: it is the run's last ${wordsOf(game).fight}, and winning it wins the run`}${next === undefined ? "" : `, unless you go on to ${next}`} (rule 102)`;
  const pct = (bps: number) => `${bps / 100}%`;
  const w = wordsOf(game);
  // The hero's health and the money by the game's words for them (a foe's health word is not the hero's).
  const hp = w.heroHealth ?? healthWord(w);
  const relics = pluralOf(relicWord(w));
  // A pay of none is not said (W1 r1, looker-rules F10: "0 prize money; heal 0 health (Hard 0)" on a fight whose cells
  // pay it): a game whose fights pay their money another way says so in its own lines.
  const { regular, hard } = fightHeal(game.content, c.act);
  const heal = regular === 0 && hard === 0 ? [] : [`heal ${regular} ${hp} (Hard ${hard})`];
  // A tier's money is a number or a range, whichever way the game or the act states it (core `goldRange`): "15", or "10 to 20".
  const money = (g: Gold) => (goldText(g) === "0" ? [] : [sumSaid(w, g)]);
  const goldOf = (tier: CaseTier): Gold => {
    const { lo, hi } = goldRange(eco, tier, c.goldTimes, game.content.acts.find((a) => a.act === c.act));
    return lo === hi ? lo : { min: lo, max: hi };
  };
  const n = eco.offerSize;
  // A game whose module counts a fight's cards by how it was fought says the least and the most, and its rule (core `Mechanic.offer`).
  const earned = game.rules.mechanics.defining.offer;
  const span = earned?.span(game, c.tier);
  const some = span === undefined || span.least === span.most ? `${span?.least ?? n}` : `${span.least} to ${span.most}`;
  const rule = earned === undefined || span === undefined || span.least === span.most ? "" : ` (${earned.says.replace(/\.$/, "").replace(/^A/, "a")})`;
  const skip = `or skip${eco.passPays === undefined ? "" : ` for up to ${passSaid(eco.passPays, w)}`}`;
  if (c.tier === "boss") {
    const missing = healsBetween(game)[game.content.acts.findIndex((a) => a.act === c.act)]!.share;
    // Rule 186 (Her Mark 4a, R1): the heal of missing HP comes after the rewards, between the acts.
    // A game with no boss relic is offered none (core `nextChoice` passes over an empty choice).
    const bossRelics = Object.values(game.content.relics).filter((r) => r.rarity === "boss").length;
    const relicOffer = bossRelics === 0 ? [] : [`1 of ${Math.min(n, bossRelics)} boss ${relics}`];
    return `${[...money(goldOf("boss")), ...heal, ...relicOffer, `1 of ${n} rare cards`].join("; ")}; then ${pct(missing.regular)} of your missing ${hp} between the acts (Hard ${pct(missing.hard)}) (rules 100, 101 and 186)`;
  }
  // A case that pays by how it ends (CaseDef.pays) says each way in place of its tier's money and card.
  if (c.pays !== undefined) {
    const ways = c.pays.map((way) => {
      const owes = way.owes === undefined ? [] : [`${favorDef(game.content, way.owes).name} owes you one`];
      const gives = (way.gives ?? []).filter((g) => g.grant !== "more").map((g) => grantText(game, g));
      const parts = [...money(way.gold), ...(way.each === undefined ? [] : [`${sumSaid(w, way.each.gold)} for each ordinary case you closed by beating everybody (at least ${way.each.of.atLeast}, at most ${way.each.of.atMost})`]), ...(way.relic === true ? [`1 common ${relicWord(w)}`] : []), ...owes, ...gives, ...(way.card ? [`1 of ${n} cards, ${skip}`] : [])];
      return `${way.says}: ${parts.length === 0 ? "nothing" : andList(parts)}`;
    });
    return `${[...ways, ...heal].join("; ")} (rules 96 and 100)`;
  }
  // One relic offered is one relic, not a choice of one.
  const relicOffer = c.tier !== "elite" ? [] : eco.eliteRelicOffer === 1 ? [`1 ${relicWord(w)}`] : [`a choice of ${eco.eliteRelicOffer} ${relics}`];
  // Rule 100's take (teeth, 2026-12-07): a card reward the case's own close adds, of rares or a power first. On an elite
  // it joins the case's own card reward as one choice (the one tuning, 2026-12-08, BRIEF 5.19): the take's first two
  // cards, then the offer at elite odds (core run/economy.ts offerSlots).
  const takes = c.onClose.flatMap((op) => (op.op === "reward" && op.grant.grant === "card" && (op.grant.tier === "rare" || op.grant.tier === "power") ? [op.grant.tier] : []));
  const first = (t: "rare" | "power") => (t === "power" ? "a power" : "a rare");
  const head = [...money(goldOf(c.tier)), ...heal, ...relicOffer];
  if (c.tier === "elite" && takes.length > 0) {
    const more = takes.slice(1).map((t) => `; its take, 1 of ${n} cards (${first(t)}${t === "power" ? ` and ${n - 1} rares` : ` and ${n - 1} more`})`).join("");
    return `${[...head, `its take, 1 of ${n + 2} cards (${first(takes[0]!)}, a rare and ${n} at ${hardFight(w) === undefined ? "elite" : `a ${hardFight(w)}'s`} odds), ${skip}`].join("; ")}${more} (rules 96 and 100)`;
  }
  const take = takes.map((t) => `; its take, 1 of ${n} cards (${t === "power" ? `a power and ${n - 1} rares` : `${n} rares`})`).join("");
  return `${[...head, `1 of ${some} cards${rule}, ${skip}`].join("; ")}${take} (rules 96 and 100)`;
}

/**
 * The tier as a page says it: on a map, a harder fight by the word its stop has there ("Hard fight"; W1 r1,
 * looker-rules F13: "Elite fight" on the third game's pages, whose map and front page say "Hard fight"); else tierText.
 */
export function tierSaid(game: Game, tier: CaseTier, street: boolean): string {
  const harder = tier === "elite" ? Object.values(game.content.map?.kinds ?? {}).find((k) => k.does.does === "fight" && k.does.tier === "elite") : undefined;
  const hard = tier === "elite" ? hardFight(wordsOf(game)) : undefined;
  return harder?.word ?? (hard === undefined ? tierText(tier, street, wordsOf(game).fight) : capitalize(hard));
}

/**
 * An enemy's role as the game says it: on a map, an elite is its Hard fight's word whole ("Hard fight"; W1 r1,
 * looker-rules F13: "Elite" where the game says "Hard fight"; W1 r2, looker-rules F7: "Hard" alone is the game's
 * setting, and "Hard · 29" read as the figure on Hard). Elsewhere the role itself.
 */
export function roleSaid(game: Game, role: string): string {
  if (role !== "elite" || (!onMap(game) && hardFight(wordsOf(game)) === undefined)) return capitalize(role);
  return tierSaid(game, "elite", false);
}

/**
 * A foe's health as a page states it, before any is lost: the game's word for what a foe loses ("nerve", where its row
 * on the screen says "nerve left"), else its health word (W1 r2, looker-first-timer 3: "29 nerve left" for a full nerve).
 */
export function healthSaid(game: Game): string {
  const w = wordsOf(game);
  return w.healthLost ?? healthWord(w);
}

/** The tier as a word for the case list, a fight by the game's word for it (the first game's "case"). */
export function tierText(tier: CaseTier, street: boolean, fight = "case"): string {
  return street ? `Street ${fight}` : tier === "normal" ? capitalize(fight) : tier === "elite" ? `Elite ${fight}` : `Boss ${fight}`;
}

export type { CaseId };
