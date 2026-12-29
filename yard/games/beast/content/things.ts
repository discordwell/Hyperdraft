// The probe pack's things (T4 unit pack, round 2): the simulation's eight kinds (docs/yard/beast/mechanic/synthesis.md
// 16.1; synthesis/sim.py `FOES`, round 5) at Act 1's size. A thing's nerve is the enemy's `hp`; its push and class are
// its `mech.cage` (types.ts `ThingData`). Its push is the simulation's: its weight times `WMUL` (0.6), rounded, about a
// third of its nerve (2.1). Its moves are the simulation's hits, v0.5's less a fifth, in order, cycling.
//
// 2026-12-22: what each common thing asks of him is a rule of its own, in mechanics/cage/foes. The Grey Man counts
// (12.4): his data's `counts` is 1, and the cage writes the count, at each turn's start, for every move of the turn
// before, a move a prize took included (LN249; types.ts `ThingData`). So no move of his carries a count operation,
// which core's `hesitate` would skip with the move.
//
// None of the eight hides by its own data: a room's hiders are its case's (content/fights.ts). None is the Doorman or
// SCP-3125: those and their words (`open`, `forget`) are A4's. Round 1's pen numbers and the Counting Man's v0.5 ramp
// are under the tag beast-v0.5 (LN186).
//
// The boss (A4 r3, the act-one author): the Grey Man of There Is No Antimemetics Division (credited in bible/story.ts
// `strings`) in the Counting Man's place, at his size as it stood (LN716, LN432: 68 and 23, Keter, 6, 8, 4 twice and 14,
// counting 1), his moves renamed. His field, every second card played discards one from the hand at random (LN701), is
// the cage's one antimemetic rule at its weaker strength (LN741; mechanics/cage/field.ts), with its words as his trait.
//
// Names are the story's (story 7.1, 12; bible/story.ts); keys are keys.ts's, with no word of the title (LN12). Three
// moves are renamed from round 1: the Hall Monitor's heaviest is Detention (round 1's "Shut the Door" named the cage's
// own door, which no move of his touches now, beside the card Slam the Door), and the Researcher's Swivel replaces
// "Ram", an SCP Wiki entry title (`titles.py check` on docs/yard/beast/research; LN12 (2)).

import type { ActionDef, ActionId, EnemyDef, HowDone, NonEmpty, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { CageEnemyEv, ThingClass, ThingData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { FIELD_NAME, fieldSays } from "../mechanics/cage/field-words.ts";
import type { ThingKey } from "./keys.ts";
import { PREFIX, THING_KEYS, thingId } from "./keys.ts";

/** One move: its name, how it hits, its hit and how many times, and the cage's word it also says, if any. */
type Move = { readonly name: string; readonly how: HowDone; readonly hit: number; readonly times: number; readonly cage?: { readonly ev: CageEnemyEv; readonly n: number } };

/** A thing as the simulation writes it (`Foe`): nerve, push, class, its hits in order, and the boss's count. */
export type Thing = {
  readonly name: string;
  /** What it does where its room has it wait on turn one (`windUp`): the name of the turn it winds up, and of the blow after it. */
  readonly winds?: readonly [name: string, blow: string];
  /**
   * It can wait turn one out and then keep its own order (`waitIds`), where a room has it: true for one that hides in some
   * room, by the name it winds up with (`winds`), or a name of its own.
   */
  readonly waits?: true | string;
  /** It waits so in every room (SCP-096). */
  readonly late?: true;
  /** A room has it strike a turn after the thing before it, so it winds up for two turns (`windUpIds` `long`). */
  readonly long?: true;
  readonly role: "regular" | "elite" | "boss";
  readonly nerve: number;
  readonly push: number;
  readonly cls: ThingClass;
  readonly moves: readonly Move[];
  readonly counts?: number;
  /** The share of all it can take that puts its name out over the door, where that is not the rule's (mechanics/types.ts `ThingData.offAir`). */
  readonly offAir?: number;
};

/** 2026-12-28, counted over whole runs: at the rule's third, half of the dark names of the two bosses of Act 1 who have the least nerve came on turn one. */
export const AT_THE_FIRST = 4000;

const move = (name: string, how: HowDone, hit: number, times = 1, cage?: Move["cage"]): Move => (cage === undefined ? { name, how, hit, times } : { name, how, hit, times, cage });

/** sim.py `FOES`, round 5: nerve and push at Act 1's size, the hits in order (16.1). */
export const THINGS: Readonly<Record<ThingKey, Thing>> = {
  moth: { name: "D-Class", role: "regular", nerve: 8, push: 4, cls: "safe", moves: [move("Shove", "fist", 4), move("Wild Swing", "fist", 6)], winds: ["Look for the Exit", "Rush You"], long: true },
  // What it asks is in mechanics/cage/foes/chair.ts (2026-12-22).
  chair: { name: "Researcher", role: "regular", nerve: 8, push: 3, cls: "safe", moves: [move("Throw the Files", "club", 5), move("Swing a Binder", "club", 5)], winds: ["Find the Right Page", "The Whole Armful"], waits: true },
  guard: { name: "Site Security", role: "regular", nerve: 14, push: 5, cls: "euclid", moves: [move("Baton", "club", 6), move("Throw the Net", "reach", 9)], winds: ["Shake Out the Net", "Baton and Net"], long: true },
  hands: { name: "Fox Shield", role: "regular", nerve: 10, push: 4, cls: "euclid", moves: [move("Two Shots", "reach", 3, 2), move("Shield Bash", "reach", 7)], winds: ["Brace the Shield", "Bash and Shoot"], long: true },
  // 2026-12-29: SCP-1507, the plastic flamingos, by the numbers and the id SCP-610 had, so that saved runs go on.
  // Its push is low for what his cards add to it (mechanics/cage/foes/rats.ts; 2026-12-22).
  rats: { name: "SCP-1507", role: "regular", nerve: 19, push: 2, cls: "euclid", moves: [move("Too Many Beaks", "bite", 3, 3), move("Go for the Knees", "bite", 5)], waits: "Stand Very Still", winds: ["Come a Little Closer", "All of Them at Once"] },
  eyes: { name: "The Thing with a Thousand Eyes", role: "elite", nerve: 29, push: 11, cls: "keter", moves: [move("Stare", "reach", 8), move("Blink", "reach", 5), move("Glare", "reach", 11)] },
  monitor: { name: "The Hall Monitor", role: "elite", nerve: 34, push: 13, cls: "keter", moves: [move("Patrol", "fist", 11), move("Hall Pass", "fist", 6), move("Detention", "fist", 14)] },
  grey: {
    // 2026-12-21, beast LN701, the owner: "I would like the Act 1 boss to be the Grey Man (also from there is no
    // anti-memetics division)." His size is the Counting Man's (LN716).
    name: "The Grey Man",
    role: "boss",
    nerve: 68,
    push: 23,
    cls: "keter",
    moves: [move("Don't Mind Me", "reach", 6), move("Slip Past", "reach", 8), move("Grey Hands", "reach", 4, 2), move("Wipe It Clean", "reach", 14)],
    counts: 1,
    offAir: AT_THE_FIRST,
  },
};

/** A move's operations: its hit, then the cage's word it says (an enemy's `mech` operation, 13.1 `enemyOp`). */
function effectOf(m: Move): Op[] {
  const hit: Op = { op: "attack", amount: m.hit, times: m.times };
  return m.cage === undefined ? [hit] : [hit, { op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op];
}

// ---- how a thing opens where its room has it wait (2026-12-22) -------------------------------------------------------
//
// A blow on turn one that no play could have stopped feels bad, and a fight should still cost health, so the blows move
// and do not go: a thing winds up, for nothing, with what comes next over its head for a whole turn, and then hits for its
// first two moves at once. After two turns it has hit for what it always did. A room's slot has it open so
// (content/act1/index.ts `slotsOf`), and its own order says nothing of it.

/** What a move hits for in all. */
export const hitOf = (m: Pick<Move, "hit" | "times">): number => m.hit * m.times;

/** The ids of the turn a thing winds up and of the blow after it (`long`: of the turn it winds up before those), and of the turn a hider waits before its own order. */
export const windUpIds = (key: string, long = false): readonly ActionId[] => [...(long ? ["long"] : []), "wind", "blow"].map((x) => actionId(`${PREFIX}${key}_${x}`));
export const waitIds = (key: string, long = false): readonly ActionId[] => [...(long ? ["wait_long"] : []), "wait"].map((x) => actionId(`${PREFIX}${key}_${x}`));

/** The turn a thing waits out before its own order, `next` said over it. */
export const waitOf = (key: string, name: string, next: Pick<Move, "hit" | "times">): ActionDef => ({ id: waitIds(key)[0]!, name, effect: [{ op: "mech", id: CAGE, ev: "winds", n: hitOf(next) } as Op] });

/** The moves a kind that winds up has beside its order: none for one that does not. */
export function windUpOf(key: string, t: Pick<Thing, "winds" | "waits" | "long" | "moves">): readonly ActionDef[] {
  // One that makes the same move every turn winds up for two of it (a pin of SCP-6409's).
  const [first, second = first] = t.moves;
  const winds = (id: ActionId, n: number, ev: CageEnemyEv = "winds", name: string = t.winds![0]): ActionDef => ({ id, name, effect: [{ op: "mech", id: CAGE, ev, n } as Op] });
  // A name of its own for a wait beside what it winds up with: SCP-1507, which waits in Act 2 and winds up in Act 1.
  const wait = typeof t.waits === "string" && first !== undefined ? [winds(waitIds(key)[0]!, hitOf(first), "winds", t.waits)] : [];
  if (t.winds === undefined || first === undefined || second === undefined) return wait;
  const [wind, blow] = windUpIds(key);
  const both = hitOf(first) + hitOf(second);
  return [...wait, winds(wind!, both), { id: blow!, name: t.winds[1], effect: [{ op: "attack", amount: both, times: 1 }], how: first.how }, ...(t.waits === true ? [waitOf(key, t.winds[0], first)] : []), ...(t.long === true ? [winds(windUpIds(key, true)[0]!, both, "windsLong")] : [])];
}

/** A list the table above never leaves empty, as the pattern's type wants it. */
function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  if (xs.length === 0) throw new Error(`${what} is empty`);
  return xs as NonEmpty<T>;
}

/**
 * The antimemetic field's strength by kind, as content/act3/things.ts `ACT_THREE_FIELDS` writes SCP-3125's (LN698,
 * LN701; the one rule with two strengths, LN741: mechanics/cage/field.ts): the cards played in a turn to each card the
 * field discards from the hand at random. The Grey Man's is the weaker: every second card (2).
 */
export const FIELDS: Readonly<Partial<Record<ThingKey, number>>> = { grey: 2 };

/** The enemy definition a thing makes: `beast_<key>`, Act 1's, its moves cycling in the simulation's order. */
export function thingDefOf(key: ThingKey): EnemyDef {
  const t = THINGS[key];
  const order = nonEmpty(
    t.moves.map((m, i): ActionDef => ({ id: actionId(`${PREFIX}${key}_${i + 1}`), name: m.name, effect: effectOf(m), how: m.how })),
    `${key}'s moves`,
  );
  // A4 r3 (the integrator; LN701, LN741): the field's strength on its data, and its words as a trait on the thing.
  const field = FIELDS[key];
  const data: ThingData = { push: t.push, cls: t.cls, ...(t.counts === undefined ? {} : { counts: t.counts }), ...(field === undefined ? {} : { field }), ...(t.offAir === undefined ? {} : { offAir: t.offAir }) };
  const traits: TraitDef[] = field === undefined ? [] : [{ id: `${PREFIX}${key}_field`, name: FIELD_NAME, says: fieldSays(field, "he") }];
  return {
    id: thingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    hp: t.nerve,
    pattern: { actions: [...order, ...windUpOf(key, t)] as unknown as NonEmpty<ActionDef>, opener: [], then: { kind: "cycle", order: nonEmpty(order.map((a) => a.id), `${key}'s order`) }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
    ...(traits.length === 0 ? {} : { traits }),
  };
}

/** The eight, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = THING_KEYS.map(thingDefOf);
