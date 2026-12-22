// The game's foes. One table, `HARD`, holds every number as Hard plays it; Regular's are made from it by code
// (`regularOf`): 15% less health and 1 less on each hit. A foe's definition carries both, so the core plays the
// difficulty's (`hardBaseHp`, `hardEffect`).
//
// A move is what it does, in order: a hit on Daisy, a hit on a carriage (core's attack flagged with a `CarFlag`, which
// the train's `beforeBlock` meets), Block, or a word to the train (`{ op: "mech", id: "train", ev, n }`: Drag, a
// boarding, the hook, the Devil's pull, a carriage set alight, the Town's move). `grow` is Strength the foe gives itself
// after the move, and 1 more for each `PRESS` it has by then, so its hits grow with the moves it has made and never with a
// turn count, slowly at first and then faster than any train's Block: waiting behind Block is lost in the end. Its plate
// says the number each move will give.
//
// - The Town has no Strength of its own, as its one word says the number it shells for; its models grow while they stand.
// - Two of a kind start a move apart (`startOf`), so their turns differ. The Coyotes move together.
// - The Company Town's move is one word to the train, whose words say both ways: with fewer than two of its models
//   standing it builds the next out of its own health, else it shells Daisy and the back carriage. A model's health goes
//   by how many were built before it, never by the turn. The train brings a model in at its health and gives it no Strength.
// - A model is `inWay`: a carriage's single hits land on it before the Town. A card, and a hit on every foe, reach past.
// - The Hangman Express hits harder for each card its hook holds, through the train (`hangmanStep` Strength a card).
//
// Every attack says how it is done (`how`), and no other move does (core content lint). Names are the story's where it
// names the foe (bible/story.ts) and cow puns where it does not. Keys carry no word of the title (keys.ts).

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

/**
 * Flagged: hits on it deal half again as much (core's `takesMore`), and it counts down a turn at a time, as the foes'
 * turn ends. Flagged for 2 is this turn and the next. Under the classic Exposed key, for the same reason as Strength's.
 */
export const FLAGGED = "exposed" as const;

/** The game's statuses. Heat, Drag, Cinders, cows and fire are the train's and the ash's counts, Block the chassis's. */
export const STATUSES: StatusTable = [
  { id: STRENGTH, behaviour: "hitBonus", ticks: "never", name: "Strength", note: "Strength: each of its hits lands harder by this, and it never wears off" },
  { id: FLAGGED, behaviour: "takesMore", ticks: "sideEnd", name: "Flagged", note: "Flagged: it takes half again as much damage from every hit, for this many turns" },
];

/** How much Strength brings a foe 1 more with each move that gives it any. */
export const PRESS = 6;

/** One thing a move does, in its order: a hit on Daisy or on a car, a word to the train, or Block. */
type Does =
  | { readonly hit: number; readonly times?: number; readonly car?: CarFlag }
  | { readonly train: TrainEnemyEv; readonly n?: number }
  | { readonly block: number };

/** A move: its name, how its hits are done (only a move that hits), what it does in order, and the Strength it gives its foe after. */
type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[]; readonly grow?: number };

/**
 * A foe: its name, its act and core role, its health, its train data, a first move that is not repeated, and its cycle.
 * `waits`: what one of two does while the other makes that first move, before its own. `apart`: how many moves further
 * into its order each next one of its kind starts; 1 where it does not say.
 */
export type Foe = {
  readonly name: string;
  readonly act: 1 | 2 | 3;
  readonly role: "regular" | "elite" | "boss";
  readonly hp: number;
  readonly data: FoeData;
  readonly waits?: Move;
  readonly first?: Move;
  readonly cycle: NonEmpty<Move>;
  readonly apart?: number;
};

const hit = (n: number, times?: number): Does => (times === undefined ? { hit: n } : { hit: n, times });
const onCar = (n: number, car: CarFlag): Does => ({ hit: n, car });
const drag = (n: number): Does => ({ train: "drag", n });
const word = (ev: TrainEnemyEv, n = 0): Does => ({ train: ev, n });
const move = (name: string, how: HowDone | null, does: readonly Does[], grow = 0): Move => ({ name, ...(how === null ? {} : { how }), does, ...(grow === 0 ? {} : { grow }) });

/** The Town's model, by its key (the Town's `town.model`). */
export const MODEL: FoeKey = "town_model";

/**
 * Every foe at Hard's numbers. A line that ends in `grown:` holds the numbers the foe has against the whole pool of cards
 * the game is designed for (its health; its hits, in the order of its moves): this build deals 41 kinds, and against
 * those numbers a fight of Act 3 cost a good deck a third of its health. They come back as the cards do.
 */
export const HARD: Readonly<Record<FoeKey, Foe>> = {
  // ---- Act 1, the Low Country
  // The Drag comes on his second move, once there is a train to slow.
  yard_bull: {
    name: "Yard Bull", act: 1, role: "regular", hp: 58, data: { at: "ahead" },
    cycle: [move("Swing the Lantern", "club", [hit(6)], 1), move("Shut the Gate", "club", [drag(1), hit(5)], 1), move("Bull Rush", "club", [hit(10)], 1)],
  },
  // The first fight a run meets, so it gives a train time to stand. Each dog bites nothing on the move it catches up, one on
  // turn 1 and the other on turn 2, and the back carriage is first bitten as turn 2 ends: a card laid on turn 1 has worked
  // three times by then, and there is a turn to put another behind it. After that one of them goes for Daisy and one for
  // the back every turn. Regression: a dog bit the back carriage on turn 1, so whatever was laid was gone at once, and the
  // best way to play the fight was to throw it a card a turn and have no train (players/opening.ts measures it).
  heeler: {
    name: "Heeler", act: 1, role: "regular", hp: 34, data: { at: "alongside" },
    waits: move("Snap", "bite", [hit(7)], 1),
    first: move("Catch Up", null, [], 1),
    cycle: [move("Nip the Heels", "bite", [onCar(8, "car:rear")], 1), move("Snap", "bite", [hit(7)], 1)],
  },
  rustler: {
    name: "Rustler", act: 1, role: "regular", hp: 30, data: { at: "aboard" },
    waits: move("Ride In Close", "fist", [hit(6)]),
    first: move("Climb On at the Back", null, [word("board:rear")], 1),
    cycle: [move("Pry the Coupling", "knife", [onCar(8, "car:mine")], 1), move("Rough Up", "fist", [hit(8)], 1)],
  },
  brand_inspector: {
    name: "The Brand Inspector", act: 1, role: "elite", hp: 100, data: { at: "aboard" },
    first: move("Spot Check", null, [word("board:front")], 1),
    cycle: [move("Hot Iron", "flame", [hit(13)], 1), move("Brand the Carriage", "flame", [onCar(15, "car:mine")], 1)],
  },
  hangman: {
    name: "The Hangman Express", act: 1, role: "boss", hp: 110, data: { at: "alongside", role: "hangman" }, // grown: 140
    cycle: [move("Full Steam", "club", [hit(9)], 1), move("Stoke Up", "club", [{ block: 9 }, hit(8)], 1), move("Side Rod", "club", [hit(13)], 1)],
  },
  hook_car: {
    name: "Hook Car", act: 1, role: "boss", hp: 44, data: { at: "alongside", role: "hook" },
    cycle: [move("Hook the Back Carriage", null, [word("hook")]), move("Swing at the Cab", "hook", [hit(6)])],
  },

  // ---- Act 2, the Steerworks
  rail_gang: {
    name: "The Rail Gang", act: 2, role: "regular", hp: 116, data: { at: "ahead" }, // grown: 116; 9, 13
    cycle: [move("Spike the Line", "club", [drag(1), hit(6)]), move("Sledgehammer", "club", [hit(9)], 1)],
  },
  committee_man: {
    name: "Committee Man", act: 2, role: "regular", hp: 39, data: { at: "alongside" }, // grown: 50; 10, 9
    cycle: [move("Move to Strike", "club", [onCar(8, "car:front")], 1), move("Point of Udder", "club", [hit(7)], 1)],
  },
  repo_man: {
    name: "Repossessor", act: 2, role: "regular", hp: 59, data: { at: "aboard" }, // grown: 76; 12, 12
    first: move("Serve Papers", null, [word("board:third")], 1),
    cycle: [move("Tag the Carriage", "hook", [onCar(9, "car:mine")], 1), move("Collect", "fist", [hit(9)], 1)],
  },
  // It sets a carriage alight, the one that hit hardest or the front one, and hits. Two of them make both on turn 1.
  slag_ladle: {
    name: "Slag Ladle", act: 2, role: "regular", hp: 60, data: { at: "ahead" }, apart: 2,
    cycle: [move("Pour on the Best", "flame", [word("light:hardest"), hit(7)]), move("Splash", "flame", [hit(14)], 1), move("Pour on the Front", "flame", [word("light:front"), hit(9)])],
  },
  // It pays for each model out of its own health (mechanics/train/foes.ts `townBuilds`), so its health is the length of its
  // fight. grown: 220, and models of 23 and 6 more each, that cost it nothing and hit for 6, 6.
  company_town: {
    name: "The Company Town", act: 2, role: "boss", hp: 300, data: { at: "alongside", role: "town", town: { model: MODEL, hp: 23, step: 10, shell: 8 } },
    cycle: [move("Production Line", null, [word("town", 8)])],
  },
  // Its health is the Town's to set as it builds it. The Town's factory carriage, a Model T, with a cow pun; the story's
  // Town still calls each a model.
  town_model: {
    name: "Model T-Bone", act: 2, role: "regular", hp: 23, data: { at: "ahead", role: "model", inWay: true },
    cycle: [move("Stamp", "club", [hit(8)], 2), move("Crush the Back Carriage", "club", [onCar(8, "car:rear")], 2)],
  },

  // ---- Act 3, Over the Moon
  tie_burner: {
    name: "Tie Burner", act: 3, role: "regular", hp: 140, data: { at: "ahead" }, // grown: 200; 11, 19
    cycle: [move("Torch the Ties", "flame", [drag(1), hit(7)], 1), move("Fire Brand", "flame", [hit(10)], 1)],
  },
  outrider: {
    name: "Outrider", act: 3, role: "regular", hp: 54, data: { at: "alongside" }, // grown: 65; 11, 11
    cycle: [move("Ride Down", "gun", [hit(7)], 1), move("Shoot the Coupling", "gun", [onCar(7, "car:rear")], 1)],
  },
  coyote: {
    name: "Coyote", act: 3, role: "regular", hp: 80, data: { at: "aboard" }, apart: 0, // grown: 105; 13, 13
    first: move("Leap Aboard", null, [word("board:rear")], 1),
    cycle: [move("Gnaw the Coupling", "bite", [onCar(8, "car:mine")], 1), move("Bite", "bite", [hit(8)], 1)],
  },
  // In the smoke: what they mean to do is hidden until something hits them.
  drover: {
    name: "The Drovers", act: 3, role: "elite", hp: 250, data: { at: "alongside", smoke: true }, // grown: 300; 21, 14, 25
    cycle: [move("Stampede", "club", [hit(16)], 1), move("Turn the Herd", "club", [drag(1), hit(11)], 1), move("Crack the Whip", "reach", [onCar(19, "car:front")], 1)],
  },
  devil: {
    name: "The Devil Himself", act: 3, role: "boss", hp: 300, data: { at: "alongside", role: "devil" }, // grown: 380; 18, 12, 14, twice 12
    cycle: [
      move("Ride", "reach", [hit(15)], 1),
      move("Hand on the Brake", "reach", [drag(1), hit(10)], 1),
      move("Reach", "reach", [word("pull"), hit(12)], 1),
      move("Sixty Miles an Hour", "reach", [hit(10, 2)], 1),
    ],
  },
};

/** Regular's share of a foe's health on Hard, in ten thousandths, and what it takes off each hit. */
const REGULAR = { hpBps: 8500, hit: 1 } as const;

const regularHp = (hp: number): number => Math.round((hp * REGULAR.hpBps) / 10000);
const regularHit = (n: number): number => Math.max(1, n - REGULAR.hit);

/** A move on Regular: each hit 1 less, the Town's shelling among them; Block, Drag and Strength as they are. */
const regularMove = (m: Move): Move => ({ ...m, does: m.does.map((d): Does => ("hit" in d ? { ...d, hit: regularHit(d.hit) } : "train" in d && d.train === "town" ? { ...d, n: regularHit(d.n ?? 0) } : d)) });

/** A foe on Regular, from its numbers on Hard. */
export function regularOf(f: Foe): Foe {
  const { town } = f.data;
  const [head, ...rest] = f.cycle;
  return {
    ...f,
    hp: regularHp(f.hp),
    data: town === undefined ? f.data : { ...f.data, town: { ...town, hp: regularHp(town.hp), step: regularHp(town.step), shell: regularHit(town.shell) } },
    ...(f.waits === undefined ? {} : { waits: regularMove(f.waits) }),
    ...(f.first === undefined ? {} : { first: regularMove(f.first) }),
    cycle: [regularMove(head), ...rest.map(regularMove)],
  };
}

/** Every foe at Regular's numbers. */
export const FOES = Object.fromEntries(FOE_KEYS.map((k) => [k, regularOf(HARD[k])])) as unknown as Readonly<Record<FoeKey, Foe>>;

/** A move's operations, in its order, then its Strength. */
export function effectOf(m: Move): Op[] {
  const ops: Op[] = m.does.map((d): Op => {
    if ("hit" in d) return { op: "attack", amount: d.hit, times: d.times ?? 1, ...(d.car === undefined ? {} : { flags: [d.car] }) };
    if ("train" in d) return { op: "mech", id: TRAIN, ev: d.train, n: d.n ?? 0 };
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

/** The enemy definition of a foe at both difficulties: its first moves as core's opener, its cycle after, its train data. */
export function foeDefOf(key: FoeKey): EnemyDef {
  const hard = HARD[key];
  const f = FOES[key];
  const action = (id: string, m: Move, onHard: Move): ActionDef => {
    const effect = effectOf(m);
    const hardEffect = effectOf(onHard);
    return { id: actionId(`${key}_${id}`), name: m.name, effect, ...(JSON.stringify(effect) === JSON.stringify(hardEffect) ? {} : { hardEffect }), ...(m.how === undefined ? {} : { how: m.how }) };
  };
  const opener = [...(f.waits === undefined ? [] : [action("wait", f.waits, hard.waits!)]), ...(f.first === undefined ? [] : [action("0", f.first, hard.first!)])];
  const cycle = f.cycle.map((m, i) => action(String(i + 1), m, hard.cycle[i]!));
  const town = f.data.town === undefined ? {} : { town: { ...f.data.town, hard: { hp: hard.data.town!.hp, step: hard.data.town!.step, shell: hard.data.town!.shell } } };
  return {
    id: foe(key),
    name: f.name,
    acts: [f.act],
    role: f.role,
    hp: f.hp,
    hardBaseHp: hard.hp,
    pattern: { actions: [...opener, ...cycle] as unknown as NonEmpty<ActionDef>, opener: opener.map((a) => a.id), then: { kind: "cycle", order: cycle.map((a) => a.id) as unknown as NonEmpty<ActionDef["id"]> }, swaps: [] },
    triggers: [],
    mech: { [TRAIN]: { ...f.data, ...town } },
  };
}

/** Every foe, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = FOE_KEYS.map(foeDefOf);
