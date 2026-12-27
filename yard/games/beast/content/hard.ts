// What Hard adds in the Offices and the Yard, over the nerve, the healing and the card that core keeps for it
// (content/index.ts `economy.hard`). 2026-12-23: the strongest test player won 48 of 60 runs on Hard, where the owner asks
// for about one in four. Its decks played the same rooms again with a guard at the door and the push: 43 rooms of Act 2 cost
// 9 health each where they cost 2, and 37 in 100 were free where 65 were; 32 of Act 3 cost 12 where they cost 5, and 28 in
// 100 were free where 34 were. One more of a room's smallest kind in Act 3 left more of them free, not fewer. He stands in
// the rooms those 60 runs mostly had for nothing (`Piece.hardDoor`), and the others are left to breathe.
//
// 2026-12-23, later: with every trophy of some good in any deck, the strongest won 18 of 23 where it had won 10, and Act 3's
// ordinary rooms cost it 6.6 where they had cost 12.3. So every ordinary room of the Yard has somebody at its door, the Hall
// Moth and SCP-1048 among them, who slip a door there and nowhere else (mechanics/cage/foes): they act more, and hit
// harder, and most have more nerve.

import type { CaseDef, EnemyDef, EnemyId, EnemySlot, NonEmpty, WaveDef, Way } from "../../../packages/core/src/index.ts";
import { wayId } from "../../../packages/core/src/index.ts";
import type { CaseData, DoormanGate, GateWay } from "../mechanics/types.ts";

/** How much harder each thing pushes the bars, by act (mechanics/cage/port.ts `pushOn`). */
export const HARD_PUSH = [0, 1, 1] as const;

/**
 * How much harder each move that hits him hits, by act and kind of room, half of it on turn two and all of it from turn three on (mechanics/cage/port.ts
 * `hardBlowIn`): turn one stays what a first hand can stop. 2026-12-23: with the trophies as strong as they are the
 * strongest test player won 25 runs of 30 on Hard, and an ordinary room cost it 8.4 health in Act 2 and 6.5 in Act 3. At
 * the front gate it is the Doorman's alone. Act 2's Hard rooms cost enough. Later that day: with
 * the whole of it the strongest won 9 runs of 30, about the one in four asked for, so only the three ordinary rooms that cost
 * more than their act's Hard rooms gave about a quarter back.
 */
const HARD_BLOW = { 2: { room: 8, hard: 0, boss: 5 }, 3: { room: 10, hard: 3, boss: 5 } } as const;
/**
 * The rooms with a blow of their own. None: the rooms Act 2 starts with, which bring a middling player to Act 3, and the
 * ordinary rooms that cost the strongest 14 to 20 as they were. Less: those that cost it 25 to 31 with the whole of it.
 */
const OWN_BLOW: Readonly<Record<string, number>> = {
  // Act 2's own (2026-12-24, with more of the wiki in its rooms): none in its first three rows, where a middling player's run ends or goes on.
  // From its middle on more than its rooms' 8: with 8 to 10 there and 5 to 8 at its end it let two runs of three through, where it had let through one of two.
  // With 12 in the White Room and 9 from SCP-1471 that room ended nobody and he twelve of the 32 who met him.
  a2_nets: 0, a2_rats: 0, a2_typing: 0, a2_filing: 0, a2_meeting: 0, a2_overtime: 0, a2_lab: 0, a2_department: 0, a2_lunch: 2, a2_casual: 4,
  a2_mid: 13, a2_white_room: 15, a2_quiet_room: 12, a2_late: 8, a2_desk: 9, a2_burned: 3, a2_lab_last: 12, a2_boss: 11, a2_boss_1471: 7,
  // Act 3's own, the same day: three of a kind in a room would each have the whole of it, and the goat's needs none. Played on from the 55 runs of
  // 90 that came to it, the act let 26 through; with the rooms that cost least hitting 1 to 4 harder 22, and with a fifth more nerve besides (below) 17.
  a3_dogs: 4, a3_dock: 4, a3_fence: 11, a3_parts: 6, a3_radio: 11, a3_floodlights: 5, a3_assembly: 0, a3_kennels: 8, a3_storm_drains: 9, a3_machine_room: 5,
  a3_first_out: 8, a3_pole: 12, a3_watchtower: 6, a3_mask: 6, a3_reptile: 9, a3_queue: 16, a3_gatehouse: 18, a3_extra_dog: 13,
  // The rooms of 2026-12-25, by the same measure: what a quick player lost there beside what the act's other rooms cost her.
  a2_cash: 0, a2_birthday: 0, a2_front_desk: 0, a2_waiting: 4, a2_sign_in: 4, a2_hot_desk: 2, a2_out_914: 3, a2_out_106: 2,
  a3_marquee: 13, a3_cash: 13, a3_raining: 14, a3_out_096: 18, a3_out_1048: 18, a3_out_914: 16, a3_out_049: 17, a3_out_106: 17, a3_out_079: 14, a3_out_035: 6, a3_out_682: 13,
  // Eight of them peck in one turn, each that much harder.
  a2_boss_3199: 3,
};
/** The rooms where a thing's push grows on Hard by its own number and not its act's: SCP-3199's halves three times, and what Hard adds with it. */
const OWN_PUSH: Readonly<Record<string, number>> = { a2_boss_3199: 8 };

/** What Hard adds to a push in a room with a number of its own, for its case's data. */
export const hardPushOf = (p: { readonly key: string }): Pick<CaseData, "push"> => (OWN_PUSH[p.key] === undefined ? {} : { push: OWN_PUSH[p.key]! });

/** A room's harder blow on Hard, for its case's data; none in a room one hand long. */
export function hardBlowOf(act: 2 | 3, p: { readonly key: string; readonly kind: string; readonly oneHand?: unknown }): Pick<CaseData, "blow"> {
  const { room, hard, boss } = HARD_BLOW[act];
  const blow = p.oneHand !== undefined ? 0 : (OWN_BLOW[p.key] ?? (p.kind === "hard" ? hard : p.kind === "boss" ? boss : room));
  return blow === 0 ? {} : { blow };
}

/**
 * What each hit of the Doorman's second form grows by on Hard, in the ways he comes that have a number of their own; his
 * first form has the room's in all three (`HARD_BLOW`). 2026-12-26: it was 6 in both ways while he had 140 nerve and brought
 * nobody who could be shut in. With half again as much nerve and somebody of his own (BRIEF 5.69) the strongest test player
 * lost 9 more health at the chains and twice as many fights. So these came down, the lock with them (15 on Hard till then,
 * mechanics/cage/foes/scp_2317.ts) and what the fire hits for before it has burned a card (10 till then, `FIRE`). The same
 * decks at the same gate then lost 3 more health at the chains and 3 less at the fire for the strongest, 4 more at both for
 * one who plays it for the first time: 12 fights of 76, as before. At 2 and 0 a first player lost no less.
 */
const RISEN_BLOW: Partial<Readonly<Record<GateWay, number>>> = { chains: 4, fire: 3 };
/** The same for the front gate's own data. */
export const risenBlowOf = (way: GateWay): Pick<DoormanGate, "blow"> => (RISEN_BLOW[way] === undefined ? {} : { blow: RISEN_BLOW[way]! });

/**
 * How much more nerve a thing has on Hard, in hundredths, before core's tenth more for the big ones. 2026-12-23: the
 * strongest test player took all the nerve of an ordinary room of the Yard on the turn it stood there, so no blow of its
 * was ever met. Of the things in the rooms Act 2 starts with only the brass cats have more, for a middling player's run ends
 * or goes on there. SCP-076-2 is counted in cards (mechanics/cage/foes/pole.ts), and stays as it is. The One from the Vents
 * has a quarter more: it took 52 health from the strongest with half again and a guard at its door. SCP-3199 halves three
 * times, and has 240 with core's tenth. 2026-12-24: the SCPs of Act 3 and the Mobile Task Forces beside them have four
 * fifths more, and its two smallest, the squid and SCP-1661, a fifth.
 */
const HARD_NERVE = {
  2: { brass: 50, snake: 50, third_chair: 40, copy: 40, vents: 25, specimen: 50, masked: 50, quiet: 50, white: 50, director: 25, scp_1471: 25, scp_3199: 24 },
  3: { squid: 20, scrap: 20, corgi: 80, goat: 80, gator: 80, truck: 80, crab: 80, hands: 80, third_chair: 80, captain: 80, fence_walker: 80, extra_dog: 80, runner: 80, kennel_dog: 50, big_moth: 50, storm_arm: 50, gate_guard: 50, scp_079: 20, scp_035: 20, scp_682: 20, gate_one: 25, gate_two: 25, gate_chains: 25, gate_fire: 25, celebrant: 50, scp_457: 50 },
} as const;

/** The nerve a thing of an act starts with on Hard, for its core record; nothing where it is Regular's. */
export function hardNerveOf(act: 2 | 3, key: string, nerve: number): Pick<EnemyDef, "hardBaseHp"> {
  const more = (HARD_NERVE[act] as Readonly<Record<string, number>>)[key];
  return more === undefined ? {} : { hardBaseHp: Math.round((nerve * (100 + more)) / 100) };
}

/** The turn it comes in on: the one after the first blows of the room (2026-12-25, turn two brought both). A room shut in sooner lets it in at once. */
export const COMES_ON = 3;
/** Where it stands until then: the far end of the room, a spot no other way in has. */
const DOOR = { x: 0.95, lift: 0.05 };
const AT_THE_DOOR: Way = { id: wayId("at_the_door"), at: DOOR };
/** Whether one that comes in from this spot of the picture waited at the door (core `arrived.from`). */
export const fromTheDoor = (from: Way["at"] | null): boolean => typeof from === "object" && from?.x === DOOR.x && from.lift === DOOR.lift;

type Room<K> = { readonly kind: string; readonly things: readonly [K, ...K[]]; readonly hardDoor?: true | K | NonEmpty<K> };

/**
 * Who stands at the door of a room that has somebody there: a guard of the act, whose rule is about the cards or the bars
 * of a strong hand. Every run meets a middle room, and a second guard in Act 2's ended 11 Hard runs of 64, so there it is
 * one more of the room's own smallest kind. A room that names somebody has that one (2026-12-23: the rooms that share a row
 * with the middle room or the last guard post weigh on Hard what those do), and more than one where it names more. None for
 * a room with nobody at its door.
 */
export function atTheDoor<K extends string>(p: Room<K>, guard: K, nerve: (key: K) => number): readonly K[] {
  const named = p.hardDoor;
  if (named === undefined) return [];
  if (named !== true) return typeof named === "string" ? [named] : named;
  return [p.kind === "middle" ? p.things.reduce((least, k) => (nerve(k) < nerve(least) ? k : least)) : guard];
}

/** A room's waves on Hard alone, one thing a turn from `COMES_ON` in the order named, and the way they come in by; none for a room with nobody at its door. */
export function hardWaveOf(who: readonly EnemyId[], sized: (enemy: EnemyId) => Pick<EnemySlot, "hp" | "hardHp"> = () => ({})): { readonly ways: readonly Way[]; readonly waves: Pick<CaseDef, "hardWaves"> } {
  const [first, ...rest] = who.map((enemy, i): WaveDef => ({ enemies: [{ enemy, cast: null, ownStep: null, ...sized(enemy) }], turn: COMES_ON + i, via: AT_THE_DOOR.id }));
  if (first === undefined) return { ways: [], waves: {} };
  return { ways: [AT_THE_DOOR], waves: { hardWaves: [first, ...rest] } };
}
