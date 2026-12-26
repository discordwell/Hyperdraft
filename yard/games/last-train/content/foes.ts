// The game's foes, made of their rows (foes/, one file for each act). The rows hold every number as Hard plays it;
// Regular's are made from them here (`regularOf`): 15% less health in Acts 1 and 2, and on each hit 1 less, or 10% less in Act
// 2, whose boss has a share of its own. What a foe has of its own on Hard alone (`HARDS`) Regular's is without. A foe's definition carries both, so the core plays the difficulty's (`hardBaseHp`,
// `hardEffect`; the train's data.ts `foeDataOf`).
//
// Two of a kind start a move apart (`startOf`), so their turns differ, but where a row or a room says otherwise.

import type { ActionDef, EnemyDef, NonEmpty, Op, StatusTable } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import type { FoeData, FoeDataOfBoth, TrainEnemyEv } from "../mechanics/types.ts";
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
 * Regular's share of a foe's health on Hard, and of each of its hits, in ten thousandths: by act, and for the bosses of
 * Act 2. A hit is always at least 1 less than Hard's, and in Acts 1 and 3 it is that. At their act's share the bosses of Act
 * 2 took too many of the runs Regular had won, and at a smaller one the Company Town cost less than the hard fights before
 * it, and a boss is never lighter than those (24 runs, 2026-12-23). Act 3 had a share too, and the Devil a smaller one: a
 * first run that came to the act won it more often than not, and nothing before it had stopped one (2026-12-25).
 */
const REGULAR = { 1: { hpBps: 8500, hitBps: 10000 }, 2: { hpBps: 8500, hitBps: 9000 }, 3: { hpBps: 10000, hitBps: 10000 }, boss2: { hpBps: 8750, hitBps: 8500 } } as const;

/** What Regular takes of a foe's numbers: its act's shares, or a boss's for the bosses of Act 2 and what the Town builds and throws. */
type Share = { readonly hpBps: number; readonly hitBps: number };
const shareOf = ({ act, role, data }: Foe): Share => REGULAR[act === 2 && (role === "boss" || data.role === "model" || data.role === "house") ? "boss2" : act];
const regularHp = (hp: number, { hpBps }: Share): number => Math.round((hp * hpBps) / 10000);
const regularHit = (n: number, { hitBps }: Share): number => Math.max(1, Math.min(n - 1, Math.round((n * hitBps) / 10000)));

/** The words to the train whose number is one hit of the foe's. A number for each of something (`bill`, `pack`) stands as it is on both: the least off would halve it. */
const HITS: readonly TrainEnemyEv[] = ["town", "kick", "call", "copies", "serve", "bet"];

/** A move on Regular: each hit less; Block, Drag and Strength as they are. */
const regularMove = (m: Move, share: Share): Move => ({ ...m, does: m.does.map((d): Does => ("hit" in d ? { ...d, hit: regularHit(d.hit, share) } : "train" in d && HITS.includes(d.train) ? { ...d, n: regularHit(d.n ?? 0, share) } : d)) });

/** Another foe a foe brings or becomes, on Regular. */
const regularOther = <T extends { readonly hp: number }>(other: T, share: Share): T => ({ ...other, hp: regularHp(other.hp, share) });

/**
 * What a foe has of its own on Hard alone: it answers a train that is done with it before it has moved, which on Regular is the
 * reward for such a train. The Devil's Strength gets past Block on both (`regularData`): it is what ends a fight sat out.
 */
const HARDS = ["quick", "parting", "sings", "behind", "past"] as const satisfies readonly (keyof FoeData)[];

/** A foe's train data on Regular. */
function regularData(d: FoeData, share: Share, boss: boolean): FoeData {
  const { town, calls, then, throws, bets, moon } = d;
  return {
    ...(Object.fromEntries(Object.entries(d).filter(([k]) => !HARDS.includes(k as never) || (boss && k === "past"))) as FoeData),
    ...(town === undefined ? {} : { town: { ...town, hp: regularHp(town.hp, share), step: regularHp(town.step, share), shell: regularHit(town.shell, share) } }),
    ...(calls === undefined ? {} : { calls: regularOther(calls, share) }),
    ...(then === undefined ? {} : { then: regularOther(then, share) }),
    ...(bets === undefined ? {} : { bets: { ...bets, first: regularHit(bets.first, share) } }),
    ...(throws === undefined ? {} : { throws: regularOther(throws, share) }),
    ...(moon === undefined ? {} : { moon: { ...moon, kept: regularHit(moon.kept, share) } }),
  };
}

/** A foe on Regular, from its numbers on Hard. */
export function regularOf(f: Foe): Foe {
  const [head, ...rest] = f.cycle;
  const { hitBps, ...own } = f.regular ?? {};
  const share = { ...shareOf(f), ...(hitBps === undefined ? {} : { hitBps }) };
  return {
    ...f,
    hp: regularHp(f.hp, share),
    data: regularData(f.data, share, f.role === "boss"),
    ...(f.waits === undefined ? {} : { waits: regularMove(f.waits, share) }),
    ...(f.first === undefined ? {} : { first: regularMove(f.first, share) }),
    cycle: [regularMove(head, share), ...rest.map((m) => regularMove(m, share))],
    ...own,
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

/** A foe's train data at both difficulties: Regular's, with Hard's numbers and what only Hard has beside them (mechanics/train/data.ts `foeDataOf` picks). */
function bothData(f: FoeData, hard: FoeData): FoeDataOfBoth {
  const { town, calls, then, throws, bets, moon } = f;
  const alone = Object.entries(hard).filter(([k]) => !Object.hasOwn(f, k));
  return {
    ...f,
    ...(alone.length === 0 ? {} : { hard: Object.fromEntries(alone) }),
    ...(town === undefined ? {} : { town: { ...town, hard: { hp: hard.town!.hp, step: hard.town!.step, shell: hard.town!.shell } } }),
    ...(calls === undefined ? {} : { calls: { ...calls, hard: hard.calls!.hp } }),
    ...(then === undefined ? {} : { then: { ...then, hard: hard.then!.hp } }),
    ...(bets === undefined ? {} : { bets: { ...bets, hard: hard.bets!.first } }),
    ...(throws === undefined ? {} : { throws: { ...throws, hard: hard.throws!.hp } }),
    ...(moon === undefined ? {} : { moon: { ...moon, hard: hard.moon!.kept } }),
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
