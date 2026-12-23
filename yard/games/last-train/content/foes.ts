// The game's foes, made of their rows (foes/, one file for each act). The rows hold every number as Hard plays it;
// Regular's are made from them here (`regularOf`): 15% less health, and on each hit 1 less in Act 1, 10% less in Act 2,
// 15% less in Act 3, and 30% less from the boss of Act 2 or 3. A foe's definition carries both, so the core plays the
// difficulty's (`hardBaseHp`, `hardEffect`).
//
// Two of a kind start a move apart (`startOf`), so their turns differ, but where a row or a room says otherwise.

import type { ActionDef, EnemyDef, NonEmpty, Op, StatusTable } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import type { FoeData, TrainEnemyEv } from "../mechanics/types.ts";
import { THROUGH, TRAIN } from "../mechanics/types.ts";
import type { Does, FoeRow, Move } from "./foes/rows.ts";
import type { ActNo, FoeKey } from "./keys.ts";
import { FOE_KEYS, FOE_ROWS } from "./keys.ts";

export type Foe = FoeRow & { readonly act: ActNo };

/**
 * The foes' Strength: each stack adds 1 to each of the foe's hits (core's `hitBonus`), and it never ticks down. Under
 * the classic Grit key, so the search's leaf reads it as the hit bonus it is (sim eval.ts `statusValue`), as beast's
 * Counted is. The ramps write it, and so does the Hangman's hook (the train's port `strength`).
 */
export const STRENGTH = "grit" as const;

/**
 * Flagged: hits on it deal half again as much (core's `takesMore`), and it counts down a turn at a time, as the foes'
 * turn ends. Flagged for 2 is this turn and the next. Under the classic Exposed key, for the same reason as Strength's.
 */
export const FLAGGED = "exposed" as const;

/** Rattled: a foe's hits deal a quarter less (core's `dealsLess`), and it counts down as Flagged does. Under the classic Shaken key. */
export const RATTLED = "shaken" as const;

/** The game's statuses. Heat, Drag, Cinders, cows and fire are the train's and the ash's counts, Block the chassis's. */
export const STATUSES: StatusTable = [
  { id: STRENGTH, behaviour: "hitBonus", ticks: "never", name: "Strength", note: "Strength: each of its hits lands harder by this, and it never wears off" },
  { id: FLAGGED, behaviour: "takesMore", ticks: "sideEnd", name: "Flagged", note: "Flagged: it takes half again as much damage from every hit, for this many turns" },
  { id: RATTLED, behaviour: "dealsLess", ticks: "sideEnd", name: "Rattled", note: "Rattled: its hits deal a quarter less, for this many turns" },
];

/**
 * How much Strength brings a foe 1 more with each move that gives it any (`grow`): its hits grow slowly at first and then
 * faster than any train's Block, so waiting behind Block is lost in the end.
 */
export const PRESS = 6;

/** Every foe at Hard's numbers. */
export const HARD: Readonly<Record<FoeKey, Foe>> = FOE_ROWS;

/**
 * Regular's share of a foe's health on Hard, and of each of its hits by act, in ten thousandths, and of a boss's after Act 1.
 * A hit is always at least 1 less than Hard's, and in Act 1 it is that. The two bosses hit hard enough on Hard that at their
 * act's share Regular lost a run in four to them (players, 24 runs, 2026-12-23).
 */
const REGULAR = { hpBps: 8500, hitBps: { 1: 10000, 2: 9000, 3: 8500 }, bossBps: 7000 } as const;

const regularHp = (hp: number): number => Math.round((hp * REGULAR.hpBps) / 10000);
/** Whose a hit is: its act, and whether a boss's. */
type Whose = Pick<Foe, "act" | "role">;
const regularHit = (n: number, { act, role }: Whose): number => Math.max(1, Math.min(n - 1, Math.round((n * (role === "boss" && act > 1 ? REGULAR.bossBps : REGULAR.hitBps[act])) / 10000)));

/** The words to the train whose number is one hit of the foe's. A number for each of something (`bill`, `pack`) stands as it is on both: the least off would halve it. */
const HITS: readonly TrainEnemyEv[] = ["town", "kick", "call"];

/** A move on Regular: each hit less; Block, Drag and Strength as they are. */
const regularMove = (m: Move, whose: Whose): Move => ({ ...m, does: m.does.map((d): Does => ("hit" in d ? { ...d, hit: regularHit(d.hit, whose) } : "train" in d && HITS.includes(d.train) ? { ...d, n: regularHit(d.n ?? 0, whose) } : d)) });

/** Another foe a foe brings or becomes, on Regular. */
const regularOther = <T extends { readonly hp: number }>(other: T): T => ({ ...other, hp: regularHp(other.hp) });

/** A foe's train data on Regular. */
function regularData(d: FoeData, whose: Whose): FoeData {
  const { town, calls, then } = d;
  return {
    ...d,
    ...(town === undefined ? {} : { town: { ...town, hp: regularHp(town.hp), step: regularHp(town.step), shell: regularHit(town.shell, whose) } }),
    ...(calls === undefined ? {} : { calls: regularOther(calls) }),
    ...(then === undefined ? {} : { then: regularOther(then) }),
  };
}

/** A foe on Regular, from its numbers on Hard. */
export function regularOf(f: Foe): Foe {
  const [head, ...rest] = f.cycle;
  return {
    ...f,
    hp: regularHp(f.hp),
    data: regularData(f.data, f),
    ...(f.waits === undefined ? {} : { waits: regularMove(f.waits, f) }),
    ...(f.first === undefined ? {} : { first: regularMove(f.first, f) }),
    cycle: [regularMove(head, f), ...rest.map((m) => regularMove(m, f))],
  };
}

/** Every foe at Regular's numbers. */
export const FOES = Object.fromEntries(FOE_KEYS.map((k) => [k, regularOf(HARD[k])])) as unknown as Readonly<Record<FoeKey, Foe>>;

/** A move's operations, in its order, then its Strength. */
export function effectOf(m: Move): Op[] {
  const ops: Op[] = m.does.map((d): Op => {
    if ("hit" in d) return { op: "attack", amount: d.hit, times: d.times ?? 1, ...(d.car === undefined ? {} : { flags: [d.car, ...(d.through === true ? [THROUGH] : [])] }) };
    if ("train" in d) return { op: "mech", id: TRAIN, ev: d.train, n: d.n ?? 0 };
    if ("everyFoe" in d) return { op: "applyStatus", status: STRENGTH, stacks: d.everyFoe, target: { sel: "allEnemies" } };
    return { op: "gainBlock", amount: d.block, target: { sel: "self" } };
  });
  if (m.grow !== undefined) ops.push({ op: "applyStatus", status: STRENGTH, stacks: { base: m.grow, per: 1, of: { count: "statusStacks", status: STRENGTH, target: { sel: "self" }, every: PRESS } }, target: { sel: "self" } });
  return ops;
}

/** How many moves into its order a foe starts, by how many of its kind stand before it in the room: past `waits` for the first. */
export function startOf(key: FoeKey, nth: number): number {
  const f = HARD[key];
  return f.waits !== undefined ? Math.max(0, 1 - nth) : nth * (f.apart ?? 1);
}

/** A foe's train data at both difficulties: Regular's, with Hard's numbers beside them (mechanics/train/data.ts `foeDataOf` picks). */
function bothData(f: FoeData, hard: FoeData): FoeData {
  const { town, calls, then } = f;
  return {
    ...f,
    ...(town === undefined ? {} : { town: { ...town, hard: { hp: hard.town!.hp, step: hard.town!.step, shell: hard.town!.shell } } }),
    ...(calls === undefined ? {} : { calls: { ...calls, hard: hard.calls!.hp } }),
    ...(then === undefined ? {} : { then: { ...then, hard: hard.then!.hp } }),
  };
}

/** An enemy of a foe as each difficulty has it: its first moves as core's opener, its cycle after, its train data. */
export function enemyOf(key: string, f: Foe, hard: Foe): EnemyDef {
  const action = (id: string, m: Move, onHard: Move): ActionDef => {
    const effect = effectOf(m);
    const hardEffect = effectOf(onHard);
    return { id: actionId(`${key}_${id}`), name: m.name, effect, ...(JSON.stringify(effect) === JSON.stringify(hardEffect) ? {} : { hardEffect }), ...(m.how === undefined ? {} : { how: m.how }) };
  };
  const opener = [...(f.waits === undefined ? [] : [action("wait", f.waits, hard.waits!)]), ...(f.first === undefined ? [] : [action("0", f.first, hard.first!)])];
  const cycle = f.cycle.map((m, i) => action(String(i + 1), m, hard.cycle[i]!));
  return {
    id: enemyId(key),
    name: f.name,
    acts: [f.act],
    role: f.role,
    hp: f.hp,
    hardBaseHp: hard.hp,
    pattern: { actions: [...opener, ...cycle] as unknown as NonEmpty<ActionDef>, opener: opener.map((a) => a.id), then: { kind: "cycle", order: cycle.map((a) => a.id) as unknown as NonEmpty<ActionDef["id"]> }, swaps: [] },
    triggers: [],
    mech: { [TRAIN]: bothData(f.data, hard.data) },
  };
}

/** Every foe, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = FOE_KEYS.map((key) => enemyOf(key, FOES[key], HARD[key]));
