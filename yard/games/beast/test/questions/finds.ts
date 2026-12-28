// The proofs of what is asked of the five trophies of 28 December 2026, by a question's id (test/helpers/proof.ts says how one is
// written). Rooms: one D-Class (`ONE`: nerve 8, push 4), The Thing with a Thousand Eyes before one (`EYES`: nerve 29), SCP-096
// before two of Site Security (`SOBBING`: 34 and 14), and three of SCP-3168 (`HUTS`: nerve 8, push 3), which run in one by one and
// eat a bar with each card from the cage.

import type { DeckEntry, ExampleSetup } from "../../../../packages/core/src/index.ts";
import { game } from "../helpers/as-it-was.ts";
import { fightId, trophyId } from "../../content/keys.ts";
import { THINGS } from "../../content/things.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import type { Proofs, Step } from "../helpers/proof.ts";
import { HP, board, card, cells, choose, end, hand, hp, many, now, play, push, roomId, thing } from "../helpers/proof.ts";

const inRoom = (room: ExampleSetup["case"], enemies: Readonly<Record<string, number>>) => (k: TrophyKey | null, deck: readonly DeckEntry[]): ExampleSetup =>
  ({ case: room, difficulty: "regular", hp: HP, gold: 0, deck, relics: k === null ? [] : [trophyId(k)], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies });
const ONE = inRoom(roomId("tenant"), { Moth: 1 });
const HUTS = inRoom(roomId("huts"), { H1: 1, H2: 2, H3: 3 });
const EYES = inRoom(fightId("eyes"), { Eyes: 1, Moth: 2 });
const SOBBING = inRoom(roomId("room_096"), { Sob: 1, G1: 2, G2: 3 });

const DEAL = game.content.tuning.draw, MOST = game.content.economy.handCap;
const DUCKS = many(MOST + DEAL, "Duck", "duck"), BARS = many(8, "Bars", "put_up_bars"), S = many(3, "S", "surprise");
const ducks = (from: number, to: number): readonly string[] => DUCKS.slice(from - 1, to).map((d) => d.label);
const plays = (...cs: readonly string[]): Step[] => cs.map((c) => { const [k, on] = c.split(">"); return play(k!, on ?? null); });
const turns = (n: number): Step[] => Array.from({ length: n }, () => end());
/** Two cards that run the first of three in with 2 extra push, a push of 5, and leave the others at 5 of 8. */
const RAN = [card("Hello", "hello"), card("S1", "surprise")], RUNS = plays("Hello", "S1>H1");

export const PROOFS: Proofs = {
  "fingers-draw": {
    says: "yes",
    shows: "Two of five are played: the other three are there in the next turn, and five more. Without the trophy it is the five.",
    plays: [
      { setup: ONE("sticky_fingers", DUCKS), script: [...plays("Duck1", "Duck2"), end(), now(hand(...ducks(3, 5 + DEAL)))] },
      { setup: ONE(null, DUCKS), script: [...plays("Duck1", "Duck2"), end(), now(hand(...ducks(6, 5 + DEAL)))] },
    ],
  },
  "fingers-most": {
    says: "fact",
    shows: "Turn after turn with nothing played the hand grows by five, to forty, and the turn after that brings none.",
    plays: [{ setup: ONE("sticky_fingers", DUCKS), script: [...turns(MOST / DEAL - 1), now(hand(...ducks(1, MOST))), end(), now(hand(...ducks(1, MOST)))] }],
  },
  "hat-turn-end": {
    says: "no",
    shows: "A turn ended with five in the hand is followed by a hand of five. A hand played to its last card draws two at once.",
    plays: [
      { setup: ONE("top_hat", DUCKS), script: [end(), now(hand(...ducks(6, 10)))] },
      { setup: ONE("top_hat", DUCKS), script: [...plays(...ducks(1, 5)), now(hand(...ducks(6, 7)))] },
    ],
  },
  "hat-card-done": {
    says: "fact",
    shows: "Just a Rehearsal, the last of the hand, takes two back, and they are all there is. Once those are played too, two come.",
    plays: [{ setup: ONE("top_hat", [card("Again", "just_a_rehearsal"), ...DUCKS]), script: [...plays(...ducks(1, 4), "Again"), choose("Duck1"), choose("Duck2"), now(hand("Duck1", "Duck2")), ...plays("Duck1", "Duck2"), now(hand(...ducks(5, 6)))] }],
  },
  "cradle-whom": {
    says: "fact",
    shows: "A guard 2 short takes a Surprise!: the 3 to spare and the 1 of its noise go to SCP-096, and the other guard hears the noise alone. Without the trophy each hears the noise alone. On a D-Class alone the rest is gone: it runs in with no extra push.",
    plays: [
      { setup: SOBBING("newton", [...S, ...DUCKS]), script: [...plays("S1>G1", "S2>G1", "S3>G1"), now(...thing(0, { fright: 3 + 4 }), ...thing(2, { fright: 3 }))] },
      { setup: SOBBING(null, [...S, ...DUCKS]), script: [...plays("S1>G1", "S2>G1", "S3>G1"), now(...thing(0, { fright: 3 }), ...thing(2, { fright: 3 }))] },
      { setup: ONE("newton", [...S, ...DUCKS]), script: [...plays("S1>Moth", "S2>Moth"), now(...thing(0, { panic: 0, inCage: true }))] },
    ],
  },
  "cradle-again": {
    says: "yes",
    shows: "One Jump Scare on the first of three runs all three in, none with extra push. Without the trophy the others stand at 5 of 8.",
    plays: [
      { setup: HUTS("newton", [card("Jump", "jump_scare"), ...DUCKS]), script: [...plays("Jump>H1"), now(...[0, 1, 2].flatMap((n) => thing(n, { panic: 0, inCage: true })))] },
      { setup: HUTS(null, [card("Jump", "jump_scare"), ...DUCKS]), script: [...plays("Jump>H1"), now(...[1, 2].flatMap((n) => thing(n, { fright: 5, inCage: false })))] },
    ],
  },
  "cradle-push": {
    says: "yes",
    shows: "A D-Class runs in with none, and the Loud 2 of a Hello, Everybody! gives it 2 in the cage.",
    plays: [{ setup: EYES("newton", [...S, card("Hello", "hello"), ...DUCKS]), script: [...plays("S1>Moth", "S2>Moth"), now(...thing(1, { panic: 0, inCage: true })), ...plays("Hello"), now(...thing(1, { panic: 2, inCage: true }))] }],
  },
  "monitor-breaks": {
    says: "yes",
    shows: "Packed House shuts a push of 7 in, and with the 3 of the door and its own noise the other two run in; without the trophy they stand at 5. A push of 12 held in as the turn ends leaves the third, who needed 2, at 7 of 8 and loose.",
    plays: [
      ...(["baby_monitor", null] as const).map((k) => ({
        setup: HUTS(k, [...S.slice(0, 2), card("Packed", "packed_house"), ...DUCKS]),
        script: [...plays("S1>H1", "S2>H1"), now(push(7)), ...plays("Packed"), now(cells(1), board("H2", "H3"), ...[0, 1].flatMap((n) => thing(n, k === null ? { fright: 5, inCage: false } : { inCage: true })))],
      })),
      { setup: HUTS("baby_monitor", [...RAN, card("S2", "surprise"), ...DUCKS]), script: [...RUNS, ...plays("S2>H2"), now(push(12), ...thing(2, { fright: 6 })), end("hold"), now(cells(1), board("H3"), ...thing(0, { fright: 7, inCage: false }))] },
    ],
  },
  "monitor-held": {
    says: "yes",
    shows: "A push of 5 and no bars: with the door held the two outside go from 5 to 7, and with the cage burst they stay at 5.",
    plays: [
      { setup: HUTS("baby_monitor", [...RAN, ...DUCKS]), script: [...RUNS, end("hold"), now(cells(1), ...[0, 1].flatMap((n) => thing(n, { fright: 7 })))] },
      { setup: HUTS("baby_monitor", [...RAN, ...DUCKS]), script: [...RUNS, end("press"), now(cells(0), ...[1, 2].flatMap((n) => thing(n, { fright: 5 })))] },
    ],
  },
  "monitor-push": {
    says: "yes",
    shows: "One in the cage pushes 3 and 4 extra: the others go from 2 to 5, by half of 7, and not by half of 3.",
    plays: [{ setup: HUTS("baby_monitor", [...BARS.slice(0, 2), ...S.slice(0, 2), ...DUCKS]), script: [...plays("Bars1", "Bars2", "S1>H1", "S2>H1"), now(push(7)), end(), now(cells(1), ...[0, 1].flatMap((n) => thing(n, { fright: 5 })))] }],
  },
  "mitts-when": {
    says: "yes",
    shows: "With a hand of five left the D-Class's hit costs nothing. Without the trophy it costs all it hits for.",
    plays: [
      { setup: ONE("oven_mitts", BARS), script: [end(), now(hp(HP))] },
      { setup: ONE(null, BARS), script: [end(), now(hp(HP - THINGS.moth.moves[0]!.hit * THINGS.moth.moves[0]!.times))] },
    ],
  },
};
