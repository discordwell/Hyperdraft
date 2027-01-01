// The four dark gods' daemons as foes, and their twelve fights (docs/yard/only-skating/daemons.md). Each kind of trick is a god's
// (LN624: spin the Carver's, grind the Scab's, flip the Kick's, Hands the Catch's), every blessing is a debt to its god, and for a debt
// his daemons come: three ranks for each god. Who of them comes where, how many and how strong, is the debt's (mechanics/debt/daemons.ts,
// tuning.ts); what each does goes by her line and is the line's (mechanics/line/daemons.ts), so a move here only says how his blow is done
// and what it is called. The number on it is its Act's first, and the rule puts the real one there.
//
// At his own stop stands a fight of his own in the place of the one he drove out: his people first, one lot after another, and he
// last. The place has no rule of its own there, and the coin and the card are what the other fight would have paid.

import type { CaseDef, EnemyDef, EnemySlot, NonEmpty, Op, WaveDef } from "../../../packages/core/src/index.ts";
import { parties } from "../bible/story.ts";
import type { DaemonKey, DaemonLot } from "../mechanics/debt/daemons.ts";
import { DAEMONS, DOES, HALF, NAMES, ONE_BAR, SIZES, fightOf, healthAt, lotsOf, numbersOf } from "../mechanics/debt/daemons.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { CaseLine, Kind, Size } from "../mechanics/types.ts";
import { KINDS, LINE } from "../mechanics/types.ts";
import type { HowDone } from "../../../packages/core/src/index.ts";
import { foeDefOf, hit, move } from "./act1.ts";
import { foe } from "./keys.ts";

/** What each of them does in his turn: what it is called and how it is done, one after the other where he has two. */
const MOVES: Readonly<Record<DaemonKey, NonEmpty<readonly [name: string, how: HowDone]>>> = {
  skinner: [["Swing", "knife"]],
  weeper: [["Lean on Her", "fist"]],
  heel: [["Come Down", "knife"]],
  two_for_one: [["Hand It Over", "fist"]],
  two_for_one_half: [["Want It Back", "fist"]],
  hill_bomb: [["Run Her Down", "club"]],
  good_boy: [["Jump Up", "club"]],
  seen_it: [["Whip", "reach"]],
  fine_print: [["Read It Out", "knife"]],
  butchers_bill: [["Axe", "knife"], ["Chain", "reach"]],
  old_bellyful: [["Ring the Bell", "club"]],
  too_much: [["Four Arms", "knife"]],
  told_you_so: [["Staff", "club"]],
};

/** One of them: his health and his blow as he is first met, his sentence as his trait, and whose he is. */
function daemon(key: DaemonKey, god: Kind, size: Size): EnemyDef {
  const n = numbersOf(DEBT_TUNING, key), first = (xs: readonly number[]): number => xs.find((x) => x > 0) ?? 1, hp = key === HALF ? n.half! : n.road.some((x) => x > 0) ? n.road : n.gate;
  const moves = MOVES[key].map(([name, how]) => move(name, how, hit(first(key === HALF ? n.halfHit! : n.hit)))) as unknown as NonEmpty<ReturnType<typeof move>>;
  return foeDefOf(key, { name: NAMES[key][ONE_BAR.has(key) ? "many" : "one"], hp: first(hp), cycle: moves, traits: [{ id: key, name: NAMES[key][ONE_BAR.has(key) ? "many" : "one"], says: DOES[key] }] }, { debt: { god, size } });
}

/** The twelve, and what climbs out of a Two-for-One. */
export const daemonDefs = (): readonly EnemyDef[] => [...KINDS.flatMap((god) => SIZES.map((size) => daemon(DAEMONS[god][size], god, size))), daemon(HALF, "hands", "small")];

/** Those of one lot where they stand: each with his health in the act, on Regular and on Hard; those with one bar are one. */
function slots(x: DaemonLot, act: number): readonly EnemySlot[] {
  const bodies = ONE_BAR.has(x.key) ? x.n : 1, hp = (hard: boolean): number => healthAt(DEBT_TUNING, x.key, act, "road", hard) * bodies;
  return Array.from({ length: x.n / bodies }, () => ({ enemy: foe(x.key), cast: null, ownStep: null, hp: hp(false), hardHp: hp(true) }));
}
/** What a lot hits for as it steps in: nothing where it has no such blow. */
const stepsIn = (x: DaemonLot): readonly Op[] => (x.stepsIn === 0 ? [] : [{ op: "attack", amount: { base: 0, per: x.stepsIn, of: { count: "enemiesNamed", enemy: foe(x.key) } }, times: 1 }]);

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** A god's fight in an act, named for the biggest who comes. Which place it is fought in is the map's to say, and the line takes its ground from there (mechanics/line/state.ts). */
function daemonFight(god: Kind, act: 1 | 2 | 3): CaseDef {
  const easy = lotsOf(DEBT_TUNING, god, act, false), hard = lotsOf(DEBT_TUNING, god, act, true), id = fightOf(god, act), name = NAMES[easy.at(-1)!.key].many;
  const line: CaseLine = { spot: "floor", kinds: ["spin"], bare: true };
  const wave = (x: DaemonLot, i: number): WaveDef => ({ enemies: slots(x, act) as unknown as NonEmpty<EnemySlot>, turn: null, ...(x.stepsIn === 0 ? {} : { onIn: stepsIn(x), hardOnIn: stepsIn(hard[i + 1]!) }) });
  return {
    id,
    name,
    mech: { [LINE]: line },
    act,
    tier: "normal",
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: slots(easy[0]!, act),
    waves: easy.slice(1).map(wave),
    scene: { name, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    marks: [cap(parties.collectors.name)],
  };
}
/** The twelve fights: each god's in each of the first three acts. No map holds one until a debt deals it there. */
export const daemonFights = (): readonly CaseDef[] => KINDS.flatMap((god) => ([1, 2, 3] as const).map((act) => daemonFight(god, act)));
