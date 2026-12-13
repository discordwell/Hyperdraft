// The probe pack's foes (T4 unit pack, round 1; docs/yard/last-train/mechanic/synthesis.md 3.7, 3.9, 10; content/keys.ts
// `FOE_KEYS`). Each foe is the T3 simulation's where it has one (the synthesis seat's sim.mjs, its `F` table): health,
// moves in order and ramp. A move is the simulation's ops in its order: an attack on Daisy, an attack on a car (core's
// attack flagged with a `CarFlag`, which the train's `beforeBlock` meets), or a word to the train (`{ op: "mech", id:
// "train", ev, n }`: Drag, a boarding, the hook, the Devil's Reach, the Town's move). The simulation's `loop: 1` is a
// first move that is not repeated (core's `opener`), and its `ramp` is Strength the foe gives itself after each move,
// as the simulation adds it after each action: a ramp is a hit that grows, never a turn count (L75, promise 15).
//
// Where the pack is not the simulation, and why:
// - The Rail Gang is section 9's (the T4 architect): 75 health, *Lay 1 Drag and hit 6* then *Hit 9*, its hits growing
//   by 1 each cycle through a Strength it gives itself after the *Hit*, so section 9 plays card for card
//   (test/example.test.ts). The simulation's Rail Gang (50 health, Drag 2, a ramp each move) is not this one.
// - The Tie Burner is the simulation's Night Herd riders (Act 3's foe Ahead) and the Outrider its Hound (Act 3's foe
//   Alongside), the nearest foes it has to them (the architect).
// - The Hangman Express's engine hits harder for each card its hook holds through the train (`hangmanStep` Strength a
//   card, foes.ts), where the simulation read the hook in its attack (`perHeld`).
// - The Company Town's move is one word to the train whose words say both ways (synthesis 10.2, the architect's
//   decision): fewer than two of its models standing, it builds the next; else it shells Daisy and the rearmost car,
//   for 8 each, the simulation's 9 and 6 as one number. A model is 16 health and 6 more for each built before it (the
//   simulation's 10 + 6 a model, from the first), by the number built, never by a turn (L75). Its hits stay at 7, the
//   simulation's first model's 6 and second's 8 between: the module brings a model in at a health (port `addFoe`) and
//   no Strength.
// - A model stands Ahead: the train's hits land on a boarder, then a foe Ahead, then the first foe Alongside (aim.ts),
//   and the Town stands first Alongside, so a model Ahead is where the train's hits land, as 10.2 has it ("Models ride
//   where the train's hits land, so the hand, or a Semaphore, must reach the Town"). It lays no Drag.
// - The Devil's *Reach* pulls off the car that hurt him most last run (10.3; the train's `pull`), where the simulation
//   pulled the front car.
//
// Every attack says how it is done (`how`), and no other move does (core content lint). Names are the story's where it
// names the foe (bible/story.ts) and cow puns where it does not (LN211). Keys carry no word of the title (keys.ts).

import type { ActionDef, EnemyDef, HowDone, NonEmpty, Op, StatusTable } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { CarFlag, FoeData, TrainEnemyEv } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { FoeKey } from "./keys.ts";
import { FOE_KEYS, foe } from "./keys.ts";

/**
 * The foes' Strength: each stack adds 1 to each of the foe's hits (core's `hitBonus`), and it never ticks down. Under
 * the classic Grit key, so the search's leaf reads it as the hit bonus it is (sim eval.ts `statusValue`), as beast's
 * Counted is. The ramps write it, and so does the Hangman's hook (the train's port `strength`).
 */
export const STRENGTH = "grit" as const;

/** The game's statuses: Strength alone (synthesis 8.4: Heat, Drag, Boarded and Cinders are the train's and the ash's counts, Block the chassis's, and Scalded waits for A3's pool). */
export const STATUSES: StatusTable = [{ id: STRENGTH, behaviour: "hitBonus", ticks: "never", name: "Strength", note: "Strength: each of its hits lands harder by this, and it never wears off" }];

/** One thing a move does, in its order: a hit on Daisy or on a car, a word to the train, or Block. */
type Does =
  | { readonly hit: number; readonly times?: number; readonly car?: CarFlag }
  | { readonly train: TrainEnemyEv; readonly n?: number }
  | { readonly block: number };

/** A move: its name, how its hits are done (only a move that hits), what it does in order, and the Strength it gives its foe after. */
type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[]; readonly grow?: number };

/** A foe: its name, its act and core role, its health, its train data, a first move that is not repeated, and its cycle. */
export type Foe = {
  readonly name: string;
  readonly act: 1 | 2 | 3;
  readonly role: "regular" | "elite" | "boss";
  readonly hp: number;
  readonly data: FoeData;
  readonly first?: Move;
  readonly cycle: NonEmpty<Move>;
};

const hit = (n: number, times?: number): Does => (times === undefined ? { hit: n } : { hit: n, times });
const onCar = (n: number, car: CarFlag): Does => ({ hit: n, car });
const drag = (n: number): Does => ({ train: "drag", n });
const word = (ev: TrainEnemyEv, n = 0): Does => ({ train: ev, n });
const move = (name: string, how: HowDone | null, does: readonly Does[], grow = 0): Move => ({ name, ...(how === null ? {} : { how }), does, ...(grow === 0 ? {} : { grow }) });

/** The Town's model, by its key (the Town's `town.model`). */
export const MODEL: FoeKey = "town_model";

/** The probe's sixteen, the simulation's numbers but where the header says. */
export const FOES: Readonly<Record<FoeKey, Foe>> = {
  // ---- Act 1, the Low Country
  // sim `gate`: 44 health, ramp 1. The Yard Gate is a race: Drag and a growing hit (LN277).
  yard_bull: {
    name: "Yard Bull", act: 1, role: "regular", hp: 44, data: { at: "ahead" },
    cycle: [move("Shut the Gate", "club", [drag(2), hit(5)], 1), move("Bull Rush", "club", [hit(10)], 1)],
  },
  // sim `heeler`: 18 health, ramp 1.
  heeler: {
    name: "Heeler", act: 1, role: "regular", hp: 18, data: { at: "alongside" },
    cycle: [move("Snap", "bite", [hit(6)], 1), move("Nip the Heels", "bite", [onCar(8, "car:rear")], 1)],
  },
  // sim `rustler`: 28 health, ramp 1, loop 1.
  rustler: {
    name: "Rustler", act: 1, role: "regular", hp: 28, data: { at: "aboard" },
    first: move("Climb On at the Back", null, [word("board:rear")], 1),
    cycle: [move("Pry the Coupling", "knife", [onCar(8, "car:mine")], 1), move("Rough Up", "fist", [hit(8)], 1)],
  },
  // sim `inspector`: 72 health, ramp 1, loop 1.
  brand_inspector: {
    name: "The Brand Inspector", act: 1, role: "elite", hp: 72, data: { at: "aboard" },
    first: move("Spot Check", null, [word("board:front")], 1),
    cycle: [move("Hot Iron", "flame", [hit(12)], 1), move("Brand the Car", "flame", [onCar(14, "car:mine")], 1)],
  },
  // sim `hang_engine`: 75 health, ramp 1; its hook's share is the train's Strength (`hangmanStep` a card held).
  hangman: {
    name: "The Hangman Express", act: 1, role: "boss", hp: 75, data: { at: "alongside", role: "hangman" },
    cycle: [move("Full Steam", "club", [hit(7)], 1), move("Stoke Up", "club", [{ block: 6 }, hit(5)], 1)],
  },
  // sim `hang_hook`: 25 health, no ramp.
  hook_car: {
    name: "Hook Car", act: 1, role: "boss", hp: 25, data: { at: "alongside", role: "hook" },
    cycle: [move("Hook the Back Car", null, [word("hook")]), move("Swing at the Cab", "hook", [hit(5)])],
  },

  // ---- Act 2, the Steerworks
  // Section 9's (the header). A race: Drag and a hit that grows each cycle (LN277).
  rail_gang: {
    name: "The Rail Gang", act: 2, role: "regular", hp: 75, data: { at: "ahead" },
    cycle: [move("Spike the Line", "club", [drag(1), hit(6)]), move("Sledgehammer", "club", [hit(9)], 1)],
  },
  // sim `committee`: 24 health, ramp 1.
  committee_man: {
    name: "Committee Man", act: 2, role: "regular", hp: 24, data: { at: "alongside" },
    cycle: [move("Move to Strike", "club", [onCar(7, "car:front")], 1), move("Point of Udder", "club", [hit(7)], 1)],
  },
  // sim `repo_man`: 44 health, ramp 1, loop 1.
  repo_man: {
    name: "Repossessor", act: 2, role: "regular", hp: 44, data: { at: "aboard" },
    first: move("Serve Papers", null, [word("board:third")], 1),
    cycle: [move("Tag the Car", "hook", [onCar(9, "car:mine")], 1), move("Collect", "fist", [hit(9)], 1)],
  },
  // sim `company_town`: 120 health, no ramp; its move is one word to the train (the header).
  company_town: {
    name: "The Company Town", act: 2, role: "boss", hp: 120, data: { at: "alongside", role: "town", town: { model: MODEL, hp: 16, step: 6, shell: 8 } },
    cycle: [move("Production Line", null, [word("town", 8)])],
  },
  // sim `model`, at a fixed hit (the header). Its health is the Town's to set as it builds it.
  town_model: {
    name: "Model", act: 2, role: "regular", hp: 16, data: { at: "ahead", role: "model" },
    cycle: [move("Stamp", "club", [hit(7)]), move("Crush the Back Car", "club", [onCar(7, "car:rear")])],
  },

  // ---- Act 3, Over the Moon
  // The sim's `night_herd` (the header): 70 health, ramp 1. Burning Ties is a race (LN277).
  tie_burner: {
    name: "Tie Burner", act: 3, role: "regular", hp: 70, data: { at: "ahead" },
    cycle: [move("Torch the Ties", "flame", [drag(3), hit(7)], 1), move("Fire Brand", "flame", [hit(14)], 1)],
  },
  // The sim's `hound` (the header): 22 health, ramp 1.
  outrider: {
    name: "Outrider", act: 3, role: "regular", hp: 22, data: { at: "alongside" },
    cycle: [move("Ride Down", "gun", [hit(8)], 1), move("Shoot the Coupling", "gun", [onCar(8, "car:rear")], 1)],
  },
  // sim `coyote`: 30 health, ramp 1, loop 1.
  coyote: {
    name: "Coyote", act: 3, role: "regular", hp: 30, data: { at: "aboard" },
    first: move("Leap Aboard", null, [word("board:rear")], 1),
    cycle: [move("Gnaw the Coupling", "bite", [onCar(9, "car:mine")], 1), move("Bite", "bite", [hit(10)], 1)],
  },
  // sim `drover`: 100 health, ramp 2. In the smoke (3.9).
  drover: {
    name: "The Drovers", act: 3, role: "elite", hp: 100, data: { at: "alongside", smoke: true },
    cycle: [move("Stampede", "club", [hit(14)], 2), move("Turn the Herd", "club", [drag(2), hit(8)], 2), move("Crack the Whip", "reach", [onCar(16, "car:front")], 2)],
  },
  // sim `devil`: 170 health, ramp 2; Reach is the train's `pull` (the header).
  devil: {
    name: "The Devil Himself", act: 3, role: "boss", hp: 170, data: { at: "alongside", role: "devil" },
    cycle: [
      move("Ride", "reach", [hit(10)], 2),
      move("Hand on the Brake", "reach", [drag(2), hit(6)], 2),
      move("Reach", "reach", [word("pull"), hit(7)], 2),
      move("Sixty Miles an Hour", "reach", [hit(8, 2)], 2),
    ],
  },
};

/** A move's operations, in its order, then its Strength. */
export function effectOf(m: Move): Op[] {
  const ops: Op[] = m.does.map((d): Op => {
    if ("hit" in d) return { op: "attack", amount: d.hit, times: d.times ?? 1, ...(d.car === undefined ? {} : { flags: [d.car] }) };
    if ("train" in d) return { op: "mech", id: TRAIN, ev: d.train, n: d.n ?? 0 };
    return { op: "gainBlock", amount: d.block, target: { sel: "self" } };
  });
  if (m.grow !== undefined) ops.push({ op: "applyStatus", status: STRENGTH, stacks: m.grow, target: { sel: "self" } });
  return ops;
}

/** The enemy definition of a foe: its first move as core's opener, its cycle after, its train data. */
export function foeDefOf(key: FoeKey): EnemyDef {
  const f = FOES[key];
  const action = (m: Move, i: number): ActionDef => ({ id: actionId(`${key}_${i}`), name: m.name, effect: effectOf(m), ...(m.how === undefined ? {} : { how: m.how }) });
  const first = f.first === undefined ? [] : [action(f.first, 0)];
  const cycle = f.cycle.map((m, i) => action(m, i + 1));
  const actions = [...first, ...cycle] as unknown as NonEmpty<ActionDef>;
  return {
    id: foe(key),
    name: f.name,
    acts: [f.act],
    role: f.role,
    hp: f.hp,
    pattern: { actions, opener: first.map((a) => a.id), then: { kind: "cycle", order: cycle.map((a) => a.id) as unknown as NonEmpty<ActionDef["id"]> }, swaps: [] },
    triggers: [],
    mech: { [TRAIN]: f.data },
  };
}

/** The sixteen, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = FOE_KEYS.map(foeDefOf);
