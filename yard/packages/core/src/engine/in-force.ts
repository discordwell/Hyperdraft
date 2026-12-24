// What works in the fight now: the relics that do and the Habits in play, with their statics and triggers by kind.
//
// Every number asks for it (a card's cost, a hit, a draw, a card's symbols), some hundreds of times for each card a search
// plays, and it changes only as a relic comes, goes or is tagged, or a Habit is played or made better. So it is worked out
// once and kept while all it was read from is as it was. Unit: engine (U1).

import type { Content } from "../content.ts";
import type { TriggerSource } from "../events.ts";
import type { CardUid, CaseId, RelicId } from "../ids.ts";
import type { Passives, StaticMod, StaticModKind, Trigger } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { CardInstance } from "../state.ts";
import { cardOf, caseDef, defOf, relicDef } from "./lookup.ts";

export type StaticOf<K extends StaticModKind> = Extract<StaticMod, { readonly mod: K }>;
type Static = { readonly mod: StaticMod; readonly source: TriggerSource };
type Firing = { readonly trigger: Trigger; readonly source: TriggerSource };

export type InForce = {
  // What it was read from.
  readonly content: Content;
  readonly caseId: CaseId;
  readonly relics: readonly RelicId[];
  readonly tagged: readonly RelicId[];
  readonly habits: readonly CardInstance[];
  readonly playing: CardInstance | null;
  /** The Habits that count as two (`EncounterState.habitsTwice`). */
  readonly twice: readonly CardUid[];
  /** The relics that work. */
  readonly working: readonly RelicId[];
  readonly statics: ReadonlyMap<StaticModKind, { readonly mods: readonly StaticMod[]; readonly from: readonly Static[] }>;
  readonly triggers: ReadonlyMap<string, readonly Firing[]>;
  /** Every trigger, whatever it listens on. */
  readonly listening: readonly Firing[];
};

const NONE: readonly never[] = [];

/** Whether it still stands. A card's instance is never changed in place, so one that was made better is another. */
const stands = (f: InForce, es: EncSim, playing: CardInstance | null): boolean =>
  f.content === es.game.content && f.caseId === es.enc.caseId && f.playing === playing && sameCards(f, es) && alike(f.relics, es.run.relics) && alike(f.tagged, es.enc.tagged ?? NONE) && f.twice === (es.enc.habitsTwice ?? NONE);

function sameCards(f: InForce, { enc, run }: EncSim): boolean {
  const { habits } = enc.piles;
  if (f.habits.length !== habits.length) return false;
  for (let i = 0; i < habits.length; i++) if (run.deck[habits[i]!] !== f.habits[i]) return false;
  return true;
}

function alike(a: readonly RelicId[], b: readonly RelicId[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * Rule 5 where the game puts a Habit in play first (Tuning.habitInPlayFirst, form F5): the Habit whose text is running,
 * already in play; null otherwise, and always where the game does not.
 */
function habitPlaying(es: EncSim): CardInstance | null {
  const uid = es.enc.piles.resolving;
  if (uid === null || es.game.content.tuning.habitInPlayFirst !== true) return null;
  return defOf(es.game, es.run, uid).type === "habit" ? cardOf(es.run, uid) : null;
}

/** The relics that work in this fight: the run's, but for those somebody has tagged (ops.ts TagOp) and those for another sort of fight (content `RelicDef.against`). */
function working(es: EncSim): readonly RelicId[] {
  const { content } = es.game;
  return es.run.relics.filter((r) => {
    const { against } = relicDef(content, r);
    return (against === undefined || against === caseDef(content, es.enc.caseId).tier) && es.enc.tagged?.includes(r) !== true;
  });
}

/** The passives of a Habit in play, at its upgrade level. */
function habitPassives(es: EncSim, card: CardInstance): Passives {
  const def = defOf(es.game, es.run, card.uid);
  if (def.type !== "habit") throw new Error(`card ${card.uid} in play is not a Habit`);
  return card.tier > 0 ? def.upgraded.passives : def.base.passives;
}

/** Rule 13's order: relics in the order got, then Habits in the order played, the one being played last where the game puts it in play first (F5). */
function workOut(es: EncSim, playing: CardInstance | null): InForce {
  const { content } = es.game;
  const on = working(es);
  const habits = es.enc.piles.habits.map((uid: CardUid) => cardOf(es.run, uid));
  const statics = new Map<StaticModKind, { mods: StaticMod[]; from: Static[] }>();
  const triggers = new Map<string, Firing[]>();
  const listening: Firing[] = [];
  const take = (passives: Passives, source: TriggerSource): void => {
    for (const mod of passives.statics) {
      const of = statics.get(mod.mod) ?? { mods: [], from: [] };
      statics.set(mod.mod, of);
      of.mods.push(mod);
      of.from.push({ mod, source });
    }
    for (const trigger of passives.triggers) {
      const of = triggers.get(trigger.on) ?? [];
      triggers.set(trigger.on, of);
      const firing = { trigger, source };
      of.push(firing);
      listening.push(firing);
    }
  };
  for (const relic of on) take(relicDef(content, relic).passives, { src: "relic", relic });
  const twice = es.enc.habitsTwice ?? NONE;
  for (const card of playing === null ? habits : [...habits, playing]) for (let n = twice.includes(card.uid) ? 2 : 1; n > 0; n--) take(habitPassives(es, card), { src: "habit", card: card.uid });
  return { content, caseId: es.enc.caseId, relics: es.run.relics.slice(), tagged: es.enc.tagged?.slice() ?? NONE, habits, playing, twice, working: on, statics, triggers, listening };
}

/** The last few worked out: a search goes to and fro between lines that have played a Habit and lines that have not. */
const KEPT = 4;
const kept: InForce[] = [];
function inForce(es: EncSim): InForce {
  if (es.still === undefined) return standing(es);
  return (es.still.inForce ??= standing(es));
}

function standing(es: EncSim): InForce {
  const playing = habitPlaying(es);
  for (let i = 0; i < kept.length; i++) {
    const f = kept[i]!;
    if (!stands(f, es, playing)) continue;
    if (i > 0) {
      kept[i] = kept[0]!;
      kept[0] = f;
    }
    return f;
  }
  const f = workOut(es, playing);
  if (kept.length === KEPT) kept.pop();
  kept.unshift(f);
  return f;
}

/** The relics that work in this fight. */
export const relicsOn = (es: EncSim): readonly RelicId[] => inForce(es).working;

/** Static modifiers of one kind now in force with their sources, relics in the order got and then Habits in the order played (V31's order). */
export function staticsWithSource<K extends StaticModKind>(es: EncSim, kind: K): readonly { readonly mod: StaticOf<K>; readonly source: TriggerSource }[] {
  return (inForce(es).statics.get(kind)?.from ?? NONE) as readonly { readonly mod: StaticOf<K>; readonly source: TriggerSource }[];
}

/** All static modifiers of one kind now in force (relics, then Habits in play): the same list while nothing in force has changed. */
export function staticsOf<K extends StaticModKind>(es: EncSim, kind: K): readonly StaticOf<K>[] {
  return (inForce(es).statics.get(kind)?.mods ?? NONE) as readonly StaticOf<K>[];
}

/** Whether a static modifier of this kind is in force. */
export const hasStatic = (es: EncSim, kind: StaticModKind): boolean => inForce(es).statics.has(kind);

/** The triggers of relics and Habits in play that listen on a hook, in rule 13's order. */
export const triggersOn = (es: EncSim, on: Trigger["on"]): readonly Firing[] => inForce(es).triggers.get(on) ?? NONE;

/** The triggers of relics and Habits in play, in rule 13's order. */
export const triggersInPlay = (es: EncSim): readonly Firing[] => inForce(es).listening;
