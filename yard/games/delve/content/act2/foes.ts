// Act two's foes, the King's Stair (A4, the acts rough, the act-two author, 2026-12-18): the caves under the meadow
// and the Mason's half-built stair (story 5.2, 7.2 and 12). Every number here is a draft: written at draft-1's size and
// resized for the caves' course as content/foes.ts resizes the kept kinds (RESIZE.salt: health 1.25, hits 1.2, Guard
// and Rise as written), so the act's foes sit on one scale. A6 tunes them.
//
// The six kinds the probe pack built keep their keys, names, moves and numbers (story 12: "nothing tuned is reopened"),
// but the Mason, who opens on a set-up now (below). Three kinds are new, one for each new piece of the act that needs
// its own (story 7.2): the Mason's hod-carrier and foreman, and the things that climb out of the ravine. Each is its own
// figure for the art plan. Two of the King's own people come up the stair into this act, the Horn-blower and the King's
// Miner his horn calls: they are the Old Country's kinds, one figure each for both acts, and act three states them
// (content/act3/foes.ts), as content/foes.ts states the miner today.
//
// The data is content/foes.ts's shape (a move is its name, how its hits are done, and its parts) so the integrator can
// join it to that table; `ACT_TWO_ENEMIES` builds it here the way that file does, so the act stands on its own.

import type { ActionDef, ActionId, Difficulty, EnemyDef, EnemyId, EnemySlot, HowDone, Op, PickOption } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import { SHOCK } from "../../mechanics/course/foes/eel.ts";
import { GEODE, GEODE_MOVES } from "../../mechanics/course/foes/geode.ts";
import { BREAKS_FOR } from "../../mechanics/course/foes/maren.ts";
import type { CourseFoeData, HitFlag } from "../../mechanics/types.ts";
import type { Num } from "../hard.ts";
import { hardBase, onEither } from "../hard.ts";
import { RISE } from "../statuses.ts";
import type { TurnOne } from "../turn-one.ts";
import { slotOn } from "../turn-one.ts";

// ---- the parts of a move -----------------------------------------------------------------------------------------

/** A foe a move calls in, by its key: the Mason's watch. */
export type Called = "watch";

type Part =
  | { readonly k: "hit"; readonly n: Num; readonly times: number; readonly flags: readonly HitFlag[] }
  | { readonly k: "guard"; readonly n: Num }
  /** Guard for every foe of one kind in the room (the hod-carrier shoring up the watch beside him). */
  | { readonly k: "shore"; readonly foe: Called; readonly n: Num }
  | { readonly k: "rise"; readonly n: Num }
  /** One foe called in, right in front of its caller, up to `upTo` of its kind standing (null: no top); never two at once (B5.13-summons). */
  | { readonly k: "call"; readonly foe: Called; readonly upTo: number | null };

const hit = (n: Num, times = 1, ...flags: HitFlag[]): Part => ({ k: "hit", n, times, flags });
const batter = (n: Num, times = 1): Part => hit(n, times, "batter");
const reach = (n: Num, times = 1): Part => hit(n, times, "reach");
const guard = (n: Num): Part => ({ k: "guard", n });
const shore = (foe: Called, n: Num): Part => ({ k: "shore", foe, n });
const rise = (n: Num): Part => ({ k: "rise", n });
const call = (foe: Called, upTo: number | null = null): Part => ({ k: "call", foe, upTo });

type Move = { readonly name: string; readonly parts: readonly Part[]; readonly how?: HowDone };
const move = (name: string, how: HowDone | null, ...parts: Part[]): Move => (how === null ? { name, parts } : { name, parts, how });

export type ActTwoFoe = {
  readonly name: string;
  /**
   * Draft-1's health, before the caves' resize. Two numbers, Regular's and Hard's (2026-12-22, the foes' round): the
   * foe's every number is as the player meets it, and nothing resizes it or grows it (hard.ts `Num`).
   */
  readonly hp: Num;
  /** The acts it is met in, where it is not this one alone. */
  readonly acts?: readonly (2 | 3)[];
  /** A night thing: the caves' dark makes it Ravenous while it stands unlit (story 5.3). */
  readonly night: boolean;
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Odds for a foe that picks at random, one a move; absent: it cycles. */
  readonly weights?: readonly number[];
  /** A move made once, before the cycle starts. */
  readonly opener?: Move;
  /** The cycle's order by the moves' places in `moves`, where it is not their listed order (the moves keep their ids). A move it leaves out is one the foe's own rule makes (mechanics/course/foes). */
  readonly order?: readonly number[];
  /** Of its kind who come in together, each opens one place further on in its order (act three's too). */
  readonly opensApart?: true;
};

// ---- the act's foes ------------------------------------------------------------------------------------------------

/** What the Gas Toad's breath hits for, for each block its gas lies over (mechanics/course/foes/toad.ts). */
export const BREATH = [5, 8] as const;

/** The Foreman's blow at her walls, which two of his ids name (below). */
const DRIVE = move("Drive", "club", batter([14, 22]));

export const FOES_TWO = {
  // 2026-12-22 (the foes' round): every other turn it asks where the row breaks (course/foes/eel.ts). Its moves keep
  // their places, so a saved fight's intent is still one of its moves: the Shock stands where its Lash did.
  eel: { name: "Lake Eel", hp: [50, 57], night: true, role: "regular", moves: [move("Bite", "bite", hit([11, 17])), move("Coil", null, guard(10), rise(2)), move("Shock", "water", hit(SHOCK, 1, "stretch"))], order: [2, 0, 2, 1], opensApart: true },
  // 2026-12-22 (the foes' round): its shell is its question (course/foes/shell.ts), so it closes up no more; a fight saved
  // on that move Snaps, and its order goes on. It Stands Up in Shell and Climber on Hard alone (content/act2/fights.ts).
  shell: { name: "Coiled Shell-Beast", hp: [84, 96], night: true, role: "regular", moves: [move("Snap", "bite", hit([20, 30])), move("Snap", "bite", hit([20, 30])), move("Spines", "bite", hit([7, 10], 3)), move("Uncoil", "bite", hit([9, 14]), rise(2)), move("Stand Up", null)], order: [1, 2] },
  // 2026-12-22 (the foes' round): it hangs over the course (course/foes/crawler.ts), and Drops from over block 1 in place
  // of the move its order has.
  crawler: { name: "Crawler", hp: [33, 38], night: true, role: "regular", moves: [move("Bite", "bite", hit([10, 15])), move("Skitter", "bite", hit([5, 7], 3)), move("Drop", "earth", hit([16, 24]))], order: [0, 1] },
  // 2026-12-22 (the foes' round): his spear is in the Work now (course/foes/watch.ts), so his Thrust is a second Strike in its place.
  watch: { name: "Stair Watch", hp: [65, 75], night: false, role: "regular", moves: [move("Strike", "club", hit([13, 20])), move("Strike", "club", hit([13, 20])), move("Hold the Stair", null, guard(12), rise([0, 2])), move("Lower the Spear", null, guard(12))], order: [0, 1, 2] },
  // 2026-12-22 (the foes' round): its health is six coils, and one card takes it no further than the end of one
  // (course/foes/serpent.ts). Its moves keep their places, so a saved fight's intent is still one of them.
  serpent: { name: "Lake Serpent", hp: [180, 240], night: true, role: "elite", moves: [move("Coil", null, guard(12), rise([3, 4])), move("Strike", "bite", hit([24, 38])), move("Thrash", "water", batter([10, 15], 2)), move("Lunge", "reach", reach([14, 22]))], order: [1, 2, 0, 3] },
  // The Mason (boss): he calls his watch, and a mason knows where a wall gives. Draft, 2026-12-18 (A4, fights.first-turn
  // and LN74): he opens by setting a stone, Guard and a raise that lands on his next blow, where he opened on two spear
  // thrusts past every wall (14 twice, reach), the first turn the T5 r9 reading found every opening hand lost to. Then
  // Break (his walls' answer), Spear (Guard's), the call, and Stand, which raises the Break after it: every turn asks
  // something, and Rise climbs all fight (3, then 4 at each Stand, where Stand gave 3), so the free first turn is paid
  // back by a ramp ("he can give you time to get set up and then he just starts ramping up the damage"). His Stand and
  // his call also jab past the walls: the boss reading (content.boss-threatens on the act joined in a scratch copy)
  // found walls that hold took his Break whole, so a Stand set up a blow that never landed and a watch called in died
  // before it struck (29% of 24 turns did nothing against Ring Wall, 70% of 10 against Crack It Open and
  // Bit of Everything; with Stand's jab alone, 25% of 142 overall). His four moves keep their ids; their order, the opener,
  // Stand's Rise and the two jabs are new. 2026-12-22 (the foes' round): each turn everything standing moves
  // one block right (course/foes/maren.ts), and he strikes as he opens.
  // 2026-12-22 (the players' decks of one kind, Hard): he ended 7 Ore decks of the 16 that met him, 10 Cairns of 15, 11
  // Cracks of 25 and 11 Edges of 33, and only Light passed. As asked: "the Spear strikes twice, so let a standing wall take
  // the first of the two and the second come through", and "The jabs of Call the Watch and Stand and Jab meet walls like
  // any blow". His Break is answered by her ore (course/foes/maren.ts).
  // 2026-12-23, asked for at about 22 health on Hard from 16: he lays steps after his Break, so his Spear comes with two of
  // them to tread, and any card laid on one answers it with no Guard in the hand (course/foes/maren.ts).
  // Twenty meetings of the strongest player on Hard: 21.2 health each, and one of the twenty ended.
  maren: {
    name: "The Mason", hp: [355, 431], night: false, role: "boss",
    // Rise 3 on Hard until 2026-12-24, when a little more was asked of him: 21 health a meeting with it, and 24 with this in the same Works.
    opener: move("First Step", "club", hit([8, 12]), guard(16), rise([2, 6])),
    moves: [
      move("Spear", "reach", hit([11, 15]), reach([11, 15])),
      move("Call the Watch", "club", hit([6, 8]), call("watch", 1)),
      move("Stand and Jab", "club", hit([6, 8]), guard(24), rise([3, 4])),
      move("Break", "club", batter(BREAKS_FOR)),
    ],
    order: [3, 0, 1, 2],
  },
  // The Gas Toad (boss, 2026-12-24): its gas is its rule (mechanics/course/foes/toad.ts). Its blows come only while that
  // lies over one block. With more of it out it Breathes Out in their place, which its order leaves to the rule: the number
  // for each block of gas. Her walls stop both, and not the blast. It has no Guard: what the blast would take from it is what it loses.
  // The seventeen packs players carried to it on Hard (playtests/decks/delve-act2-packs.json), played by the strongest player:
  // nobody ended, 19 health lost, 5.6 turns, five of them lost nothing. While walls stopped the blast nine lost nothing.
  toad: {
    name: "The Gas Toad", hp: [540, 950], night: false, role: "boss",
    opener: move("Lick", "reach", hit([19, 30])),
    moves: [move("Tongue Lash", "reach", hit([30, 48])), move("Slap", "fist", hit([14, 24], 2)), move("Belly Flop", "earth", hit([37, 60])), move("Breathe Out", "reach", hit(BREATH))],
    order: [0, 1, 2],
  },
  // The Geode (boss, 2026-12-24): how often it throws is the ore left in it, and its Snap grows (mechanics/course/foes/geode.ts).
  geode: { name: "The Geode", hp: [430, 820], night: false, role: "boss", moves: [move(GEODE_MOVES.throws, "earth", reach(GEODE.throws), batter(GEODE.snaps)), move(GEODE_MOVES.shuts, "bite", batter(GEODE.snaps))], order: [0] },
  // New, 2026-12-18 (A4, story 7.2, The Scaffold: "The Mason's crew is hauling stone up a scaffold"). The crew's
  // hod-carrier shores up the watch beside him (core's gainBlock gives Guard to itself, the foe to its left or a kind),
  // then tips his load of stone onto Wren's walls.
  // 2026-12-22 (the foes' round): on both his moves he drops a stone on each block she left empty (course/foes/hod.ts).
  // 2026-12-22 (the first turn): he shores up first, then tips the hod on two turns running. Tipped first, beside the
  // Watch's Strike and spear, it cost health in 6 first hands of 40 on Hard, whatever was laid.
  // 2026-12-23: he carries for the King's Great Digger too (content/act3/fights.ts, The Low Gallery), as he is here.
  hod: { name: "Hod-carrier", acts: [2, 3], hp: [50, 57], night: false, role: "regular", moves: [move("Shore Up", null, shore("watch", 10)), move("Tip the Hod", "earth", batter([9, 14]))], order: [0, 1, 1] },
  // New, 2026-12-18 (A4, story 7.2, The Ravine: "Things are climbing out of a crack in the cave floor, deeper than your
  // light"). A night thing of the caves: long arms that grab past a wall, then claw.
  // 2026-12-22 (the foes' round): it Grabs, and in a turn something of hers has hit it, it Scratches
  // (course/foes/climber.ts). In Shell and Climber it opens on Climb On, up onto the Shell-Beast (course/foes/rider.ts), on Regular.
  climber: { name: "Ravine Climber", hp: [42, 48], night: true, role: "regular", moves: [move("Grab", "reach", reach([15, 24])), move("Scratch", "bite", hit([8, 12])), move("Climb Out", "bite", hit([4, 5])), move("Climb On", null)], order: [0] },
  // New, 2026-12-18 (A4, story 7.2, The Mason's Foreman: "with a hammer as big as you are"). The act's second harder
  // fight (story 12: its pool fights are A4's to build). He drives his hammer into a wall, sweeps it over them, and
  // bellows for the watch.
  foreman: {
    // A4 r1 (the integrator): "Foreman", as the act's other harder foe is "Lake Serpent", so his fight's name, The
    // Foreman, is not his own again on its lead (LN27 (2): a lead's text repeated its title).
    name: "Foreman", hp: [188, 249], night: false, role: "elite",
    // 2026-12-22 (the foes' round): the cards she lays say how often each of the three lands (course/foes/foreman.ts). The
    // first place was his Heft, so a fight saved as he hefted goes on with his Drive.
    moves: [DRIVE, DRIVE, move("Sweep", "reach", reach([9, 14])), move("Bellow", "club", hit([9, 14]), rise([2, 3]), call("watch", 1))],
    order: [1, 2, 3],
  },
} as const satisfies Record<string, ActTwoFoe>;

export type ActTwoKey = keyof typeof FOES_TWO;
export const ACT_TWO_KEYS = Object.keys(FOES_TWO) as ActTwoKey[];

/** The King's people who come up the stair into this act: the Old Country's kinds, stated by act three. */
export type KingsFolk = "household" | "hornblower";

/** A foe an act-two fight holds: one of the act's, or one of the King's people. */
export type InActTwo = ActTwoKey | KingsFolk;

/** The King's people's names, as the Old Country states them: test/act2.test.ts holds them equal to the pack's. */
export const FOLK_NAMES: Readonly<Record<KingsFolk, string>> = { household: "King's Miner", hornblower: "Horn-blower" };

/** A foe's name, as the board and a lead name it. */
export const nameTwo = (key: InActTwo): string => (key === "household" || key === "hornblower" ? FOLK_NAMES[key] : FOES_TWO[key].name);

/** The kinds this act adds to the probe pack's, for the art plan. */
export const NEW_IN_ACT_TWO: readonly ActTwoKey[] = ["hod", "climber", "foreman"];

/** A foe's content id: `delve_<key>`, as content/foes.ts names its own. */
export const foeIdTwo = (key: InActTwo | Called): EnemyId => enemyId(`delve_${key}`);

// ---- built as content/foes.ts builds its foes ----------------------------------------------------------------------

/**
 * The caves' resize, content/foes.ts `RESIZE.salt` (the caves' course is five blocks, longer than draft-1's four),
 * written here and not imported so that content/foes.ts can import this file; test/act2.test.ts holds the two equal.
 */
export const SIZE_TWO = { hp: 1.25, hit: 1.2 } as const;

/** A foe's size against draft-1's: its health and its hits times these. */
type Scale = { readonly hp: number; readonly hit: number };
const AS_MET: Scale = { hp: 1, hit: 1 };

function ops(parts: readonly Part[], size: Scale, on: Difficulty): Op[] {
  return parts.flatMap((p): Op[] => {
    switch (p.k) {
      case "hit": {
        const amount = Math.round(onEither(p.n, on) * size.hit);
        return [p.flags.length === 0 ? { op: "attack", amount, times: p.times } : { op: "attack", amount, times: p.times, flags: p.flags }];
      }
      case "guard":
        return [{ op: "gainBlock", amount: onEither(p.n, on), target: { sel: "self" } }];
      case "shore":
        return [{ op: "gainBlock", amount: onEither(p.n, on), target: { sel: "named", enemy: foeIdTwo(p.foe) } }];
      case "rise":
        // A Rise of nothing is no part: a hold that raises on Hard alone.
        return onEither(p.n, on) === 0 ? [] : [{ op: "applyStatus", status: RISE, stacks: onEither(p.n, on), target: { sel: "self" } }];
      case "call":
        return [{ op: "summon", enemy: foeIdTwo(p.foe), count: 1, upTo: p.upTo, before: true }];
    }
  });
}

function actionOf(key: ActTwoKey, m: Move, i: number, size: Scale): ActionDef {
  const [effect, hardEffect] = (["regular", "hard"] as const).map((on) => ops(m.parts, size, on)) as [Op[], Op[]];
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect, ...(JSON.stringify(hardEffect) === JSON.stringify(effect) ? {} : { hardEffect }) };
  return m.how === undefined ? base : { ...base, how: m.how };
}

/**
 * A foe of the act sized by `size`: the caves' resize as decided (`SIZE_TWO`), or draft-1's where a fork's arm shortens
 * the caves' course (content/foes.ts `sizedFor`).
 */
export function sizedTwo(key: ActTwoKey, courseSize: Scale = SIZE_TWO): EnemyDef {
  const f: ActTwoFoe = FOES_TWO[key];
  const size = typeof f.hp === "number" ? courseSize : AS_MET;
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1, size));
  const opener = f.opener === undefined ? [] : [actionOf(key, f.opener, 0, size)];
  const ids = (f.order ?? actions.map((_, i) => i)).map((i) => actions[i]!.id) as [ActionId, ...ActionId[]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order: ids }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  const course: CourseFoeData = { night: f.night };
  return {
    id: foeIdTwo(key),
    name: f.name,
    acts: f.acts ?? [2],
    role: f.role,
    hp: Math.round(onEither(f.hp, "regular") * size.hp),
    ...(typeof f.hp === "number" ? {} : { hardBaseHp: hardBase(f.role, f.hp[1]) }),
    pattern: { actions: [...opener, ...actions] as [ActionDef, ...ActionDef[]], opener: opener.map((a) => a.id), then, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/** The foes of one wave, front first, each on the move it opens on: the second of two Eels on Bite, so that one of them shocks each turn (2026-12-22, the foes' critic: both at once took 66 of her health on the first). */
export function slotsTwo(keys: readonly InActTwo[], turnOne: TurnOne = {}): readonly EnemySlot[] {
  return keys.map((key, i) => {
    const f: ActTwoFoe | null = key === "household" || key === "hornblower" ? null : FOES_TWO[key];
    const order = f?.order ?? [];
    const nth = keys.slice(0, i).filter((k) => k === key).length % Math.max(1, order.length);
    const own = { enemy: foeIdTwo(key), cast: null, ownStep: null, ...(f?.opensApart !== true || nth === 0 ? {} : { opensOn: actionId(`${key}_${order[nth]! + 1}`) }) };
    return { ...own, ...slotOn(turnOne[i]) };
  });
}

/** Act two's foes, as the content's enemies. */
export const ACT_TWO_ENEMIES: readonly EnemyDef[] = ACT_TWO_KEYS.map((k) => sizedTwo(k));
