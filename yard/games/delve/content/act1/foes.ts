// Act one's new foes, the Long Meadow (A4, the acts rough, the act-one author, 2026-12-18): the kinds the story's Act 1
// pieces need beside the six the probe pack built (story 7.1 and 12). Of those six, the kinds that ask no question yet
// stay in content/foes.ts at their numbers; one that does is here, at the size its question needs (2026-12-22, the foes'
// round). LN43 holds Act 1's curve on Hard as the owner approved it, and the round keeps it.
//
// Every number here is a draft, written at the meadow's own size (content/foes.ts sizes the kept kinds to the same
// band: a plain foe 16 to 47 health with hits of 8 to 17, the elite 70, the boss 123). A plain fight of the act holds 40
// to 60 health, the Stone Ring 90. Read with the starter's walls and Guard in mind: a meadow deck lays about 16 of them
// a turn (a Brace's 6 and a Drystone Wall's 10), so a foe whose hits stay under that asks nothing of a deck that walls
// every turn; these batter walls, reach past them or grow, and the sims set each by what the act's plain fights cost
// (the run's results/A4/r1/p0/author-act-one.md). A6 tunes them.
//
// Each foe but the Risen Stone and the Thaw cycles its moves in a fixed order, so the order is the pattern a player reads (rule light.order: the dark
// hides the next move, never the order). Each is its own figure for the art plan:
//
// - Risen Stone (kept; 2026-12-22, course/foes/stone.ts): a slab got up in the night. The first card to strike it each
//   Work sticks in it, and the third splits it. Alone at the first rock, at the back of Marl's tunnel and in the Tor's ring.
// - Woken Bear (kept; 2026-12-22, course/foes/bear.ts): it strikes once, and once more for each noise the Work makes.
//   Alone in its hill, and behind a Digger in front of Marl.
// - Digger (kept from the probe pack; 2026-12-22, course/foes/noonman.ts): a blind digger that takes an ore a turn off
//   Wren's seam and carries it, harder for each, until it falls.
// - The Thaw (kept; 2026-12-22, course/foes/thaw.ts): the ice's own beast. Each block that strikes it freezes for the next
//   turn. The Ice Cave, the act's first harder fight. Its name read as a stand-in ("Ice-Cave Thing"; T5 r4
//   looker-first-timer); the story says only that it thaws.
// - Fieldstone: a small risen stone, a night thing. It rolls down a marked block of the course twice, then settles and
//   grows harder (2026-12-22, course/foes/pebble.ts). The Walking Rocks of the first night, the field's rocks and the rocks that come to a ringing vein.
// - Leaning Stone (2026-12-23: Standing Stone is the card's name): the Stone Ring, the act's second harder fight. Three
//   stand in the ring and move as one: they face in (Guard and Rise) once, as they open, then lean on you and topple onto
//   your walls by turns (2026-12-23, as asked: until then they faced in again on every third turn, all three idle in the
//   middle of the fight). One that is struck goes to the back of the ring (2026-12-22, course/foes/ringstone.ts). A
//   Lampstone set down makes every one of them shy.
// - Den Mother: the wolves' den under the meadow. She snarls and every Starving Wolf in the room bites harder for the
//   rest of the fight, the noise's wolves too, so she is the one to fell first.
// - Great Digger: a digger as big as a cart, blind like the small ones (no light means anything to it). It heaves and
//   goes under the ground, and comes up through a block of the course (2026-12-22, course/foes/delver.ts). Under the
//   orchard, at the burrow's end, and in Marl's tunnel as it caves in.
// - The Adder (2026-12-24, course/foes/adder.ts): a boss of the act, as long as her row of blocks. A card strikes the piece
//   over its own block, and it bites once for each piece left, with its neck past her walls. In the hole in the mountain.
// - The Badger (2026-12-24, course/foes/badger.ts): a boss of the act. At each notch of his health he strikes, digs in,
//   sleeps and heals, and what wakes him makes him hit harder. In his sett.
// - Root Gnawer: a small beast of the dark that chews roots and timber props. It brings down what has stood longest on the
//   course, and with nothing there it bites (2026-12-22, course/foes/gnawer.ts). Once the dark has drawn in it does both.
//   In Marl's old diggings, and where the mule is cornered.

import type { ActionDef, ActionId, EnemyDef, EnemyId, HowDone, Op, PickOption } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { CourseFoeData, HitFlag } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { RISE } from "../statuses.ts";

// ---- the parts of a move -----------------------------------------------------------------------------------------

const hit = (n: number, times = 1, ...flags: HitFlag[]): Op => (flags.length === 0 ? { op: "attack", amount: n, times } : { op: "attack", amount: n, times, flags });
const guard = (n: number): Op => ({ op: "gainBlock", amount: n, target: { sel: "self" } });
const rise = (n: number): Op => ({ op: "applyStatus", status: RISE, stacks: n, target: { sel: "self" } });
/** Rise on every foe of a kind in the room. */
const riseOn = (n: number, enemy: EnemyId): Op => ({ op: "applyStatus", status: RISE, stacks: n, target: { sel: "named", enemy } });

type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Op[] };
const move = (name: string, how: HowDone | null, ...does: Op[]): Move => (how === null ? { name, does } : { name, how, does });

/** A foe of the act: its moves once in order (`first`, core's opener), then its cycle. */
type Foe = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly hp: number;
  readonly night: boolean;
  /** It snaps back at Wren for this much when a card strikes it while no wall stands (CourseFoeData `snaps`). */
  readonly snaps?: number;
  readonly first?: readonly Move[];
  readonly cycle: readonly [Move, ...Move[]];
  /** The odds of a foe that picks its move at random, one for each move of `cycle`; absent: it makes them in order. */
  readonly odds?: readonly number[];
  /** Moves its own rule makes in place of one of its order (course/foes). */
  readonly asides?: readonly Move[];
};

/** The Starving Wolf's id, as content/foes.ts keys it (`delve_wolf`): that file joins this one's kinds, so it is not imported. */
const WOLF: EnemyId = enemyId("delve_wolf");

// ---- the act's new kinds ----------------------------------------------------------------------------------------

const ROLL = move("Roll", "earth", hit(9, 1, "reach"));
const SETTLE = move("Settle", null, guard(4), rise(1));
/** The Root Gnawer's own rule does it (course/foes/gnawer.ts). */
const FELLS: Op = { op: "mech", id: COURSE, ev: "fells", n: 1 };

/** What each bite of The Adder is without its Rise; it bites once for each piece it has left (course/foes/adder.ts), four on the meadow's blocks, its neck first. */
export const BITE = 5;
/**
 * The Badger's rule in numbers (course/foes/badger.ts): the parts his health bar is cut in, a notch between each two; what
 * he heals each turn asleep, and for how many turns; what his Claw gains whenever her Work wakes him; and what he comes up
 * for, woken in the turn after he first digs in: `deeper` more each time he digs in again, `fades` less for each turn slept.
 */
export const BADGER = { parts: 4, heals: 10, sleeps: 3, angrier: 4, up: 13, deeper: 4, fades: 5 } as const;
/** His blow while he is up, which walls are for. */
const CLAW = (): Move => move("Claw", "bite", hit(18));

const FOES = {
  stone: { name: "Risen Stone", role: "regular", hp: 40, night: true, cycle: [move("Crush", "earth", hit(16)), move("Grind", "earth", hit(11)), move("Settle", null, guard(6), rise(2))], odds: [9, 6, 5] },
  // Two Swipes, each a move of its own, so a fight saved while the first was a Maul goes on.
  bear: { name: "Woken Bear", role: "regular", hp: 47, night: true, cycle: [move("Swipe", "bite", hit(17)), move("Swipe", "bite", hit(17)), move("Roar", null, rise(3))] },
  noonman: { name: "Digger", role: "regular", hp: 23, night: false, cycle: [move("Strike", "fist", hit(9)), move("Two Blows", "fist", hit(4, 2)), move("Stand Firm", null, guard(6))] },
  // The ids of its moves go by their order here: a fight saved before 2026-12-22 holds them. Its frost takes about half
  // of her strikes, so it holds 42 health where it held 70, and strikes as hard as it did.
  thaw: { name: "The Thaw", role: "elite", hp: 42, night: true, cycle: [move("Breath", "water", hit(12)), move("Crush", "earth", hit(23)), move("Shards", "water", hit(8, 3))], odds: [3, 4, 3] },
  pebble: { name: "Fieldstone", role: "regular", hp: 20, night: true, cycle: [ROLL, ROLL, SETTLE] },
  // The ring opens on Face In, so its first turn sets up and its second lands (LN74; boss.due-within). Topple batters:
  // a wall that held the lean is struck twice as hard (an old wall never holds it for good).
  ringstone: { name: "Leaning Stone", role: "elite", hp: 26, night: true, first: [move("Face In", null, guard(6), rise(1))], cycle: [move("Lean", "earth", hit(8)), move("Topple", "earth", hit(10, 1, "batter"))] },
  dam: { name: "Den Mother", role: "regular", hp: 28, night: true, snaps: 4, cycle: [move("Snarl", null, riseOn(2, WOLF)), move("Bite", "bite", hit(7)), move("Tear", "bite", hit(3, 2))] },
  // A fight saved while it dug in, its third move until 2026-12-22, goes on with a Heave.
  delver: { name: "Great Digger", role: "regular", hp: 28, night: false, cycle: [move("Heave", "fist", hit(15)), move("Break Ground", "earth", hit(8, 1, "reach"))], asides: [move("Heave", "fist", hit(15))] },
  // Its first turn sets up and its second lands. Each bite is 3 harder than the turn before, so it is no foe to wait with. Over
  // the packs of 21 Hard runs (2026-12-24) more health by itself changed nothing, since about 2 of its pieces are left once it
  // bites. All 21 felled it, in 3.8 turns for 5.2 health, and since its neck bites past her walls in 3.6 turns for 8.5.
  adder: { name: "The Adder", role: "boss", hp: 108, night: true, first: [move("Rear Up", null, rise(3))], cycle: [move("Bite", "bite", hit(BITE, 1, "reach"), hit(BITE, 3), rise(3))] },
  // The blow he comes up with when he is woken goes past her walls (2026-12-24, as asked). A fight saved while he dug in in
  // place of a blow, his second move until that day, goes on with a Claw, which is a move of its own so that Sleep keeps its id.
  badger: { name: "The Badger", role: "boss", hp: 124, night: true, cycle: [CLAW()], asides: [CLAW(), move("Sleep", null, { op: "mend", amount: BADGER.heals, target: { sel: "self" } }), move("Burst Up", "bite", hit(BADGER.up, 1, "reach"))] },
  gnawer: { name: "Root Gnawer", role: "regular", hp: 16, night: true, cycle: [move("Gnaw", "bite", hit(7))], asides: [move("Bring Down", null, FELLS), move("Bring Down and Bite", "bite", FELLS, hit(7))] },
} as const satisfies Record<string, Foe>;

export type ActOneFoeKey = keyof typeof FOES;
export const ACT_ONE_FOE_KEYS = Object.keys(FOES) as ActOneFoeKey[];

/** A new foe's content id: `delve_<key>`, as content/foes.ts keys the kept ones. */
export const actOneFoeId = (key: ActOneFoeKey): EnemyId => enemyId(`delve_${key}`);

/** The enemy definition of a foe: its opener, then its cycle; a move met twice is one action. */
function defOf(key: ActOneFoeKey): EnemyDef {
  const f: Foe = FOES[key];
  const distinct: Move[] = [];
  const idOf = (m: Move): ActionId => {
    let i = distinct.indexOf(m);
    if (i < 0) i = distinct.push(m) - 1;
    return actionId(`${key}_${i + 1}`);
  };
  const opener = (f.first ?? []).map(idOf);
  const order = f.cycle.map(idOf) as [ActionId, ...ActionId[]];
  (f.asides ?? []).forEach(idOf);
  const actions = distinct.map((m, i): ActionDef => ({ id: actionId(`${key}_${i + 1}`), name: m.name, effect: [...m.does], ...(m.how === undefined ? {} : { how: m.how }) })) as [ActionDef, ...ActionDef[]];
  const course: CourseFoeData = f.snaps === undefined ? { night: f.night } : { night: f.night, snaps: f.snaps };
  return {
    id: actOneFoeId(key),
    name: f.name,
    acts: [1],
    role: f.role,
    hp: f.hp,
    pattern: { actions, opener, then: f.odds === undefined ? { kind: "cycle", order } : { kind: "pick", options: order.map((action, i): PickOption => ({ action, weight: f.odds![i]!, notTwice: false })) as [PickOption, ...PickOption[]] }, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/** Act one's new foes, in the order above. */
export const ACT_ONE_ENEMIES: readonly EnemyDef[] = ACT_ONE_FOE_KEYS.map(defOf);
