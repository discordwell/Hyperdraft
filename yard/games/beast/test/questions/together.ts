// The proofs of two things at once (wiki/questions.ts), how one card, trophy or rule meets another, by a question's id
// (test/helpers/proof.ts says how one is written). The numbers an answer says are read from the pack as it reads them
// (`says`, `faceOf`), and the rest are the fight's own.
//
// Rooms: The Thing with a Thousand Eyes and a D-Class (`EYES`: nerve 29 and 8, push 11 and 4), one D-Class (`MOTH`),
// three that run in together (`MOTHS`), two SCP-3008-2 (`PAIR`, with nerve enough for anything here), SCP-650 (`WALL`:
// nerve 36), two Researchers (`CHAIRS`: nerve 8, push 3), SCP-096 and two Site Security (`SOBBING`: 34 and 14).

import { expect } from "vitest";
import type { Action, CardUid, Check, DeckEntry, ExampleSetup, GameState, MechCheck } from "../../../../packages/core/src/index.ts";
import { buildExampleState, createLog, defOf, encSim, listed, observe, observeMech, ownStatus, step } from "../../../../packages/core/src/index.ts";
import { ACT_ONE_THINGS } from "../../content/act1/things.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../helpers/as-it-was.ts";
import { CORNERED, STARSTRUCK, fightId, trophyId } from "../../content/keys.ts";
import { THINGS } from "../../content/things.ts";
import { CAGE_POOL } from "../../mechanics/cage/tuning.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import { cardSays as says, dare, face as faceOf, loud, more } from "../../wiki/pack.ts";
import { EXTRA, HYPE } from "../../wiki/questions.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { HP, WON, bars, block, board, card, choose, end, events, gold, hand, hp, intent, now, pile, play, push, seen, thing, turn } from "../helpers/proof.ts";

// ---- the setups --------------------------------------------------------------------------------------------------------

/** Quiet cards that do no more than give a little Block: the rest of a deck. */
const rest = (n: number, label = "Rest"): readonly DeckEntry[] => Array.from({ length: n }, (_, i) => card(`${label}${i + 1}`, "duck"));
/** The first hand holds a quiet Block card where the deck has one (rule cage.first-hand), so a first hand of five that has none is a deck of nothing else. */
const fight = (room: ExampleSetup["case"], enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[], more: Partial<ExampleSetup> = {}): ExampleSetup => ({ case: room, difficulty: "regular", hp: HP, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies, ...more });
const inRoom = (key: string, enemies: Readonly<Record<string, number>>) => (deck: readonly DeckEntry[], more: Partial<ExampleSetup> = {}): ExampleSetup => fight(pieceCaseId({ key }), enemies, deck, more);
const EYES = (deck: readonly DeckEntry[], more: Partial<ExampleSetup> = {}): ExampleSetup => fight(fightId("eyes"), { Eyes: 1, Moth: 2 }, deck, more);
const MOTHS = (deck: readonly DeckEntry[], more: Partial<ExampleSetup> = {}): ExampleSetup => fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, deck, more);
const MOTH = inRoom("tenant", { Moth: 1 });
const WALL = inRoom("padded", { Wall: 1 });
const PAIR = inRoom("a3_fence", { A: 1, B: 2 });
const CHAIRS = inRoom("wheels", { A: 1, B: 2 });
const SOBBING = inRoom("room_096", { Sob: 1, G1: 2, G2: 3 });
const held = (...ks: TrophyKey[]): Partial<ExampleSetup> => ({ relics: ks.map(trophyId) });

const hitOf = (m: { readonly hit: number; readonly times: number }): number => m.hit * m.times;
/** The moves of The Thing with a Thousand Eyes and of the D-Class, as they hit. */
const STARE = hitOf(THINGS.eyes.moves[0]!);
const [BATTER, DIVE] = THINGS.moth.moves.map(hitOf) as [number, number];
/** The two moves of The Thing in Gold: one hit, and two in one move. */
const [GRIP, TOUCH] = ACT_ONE_THINGS.gold.moves.map(hitOf) as [number, number];

// ---- the steps ---------------------------------------------------------------------------------------------------------

const plays = (...cs: string[]): Step[] => cs.map((c) => { const [k, on] = c.split(">"); return play(k!, on ?? null); });
const fright = (...ns: number[]): MechCheck[] => ns.flatMap((n, i) => thing(i, { fright: n }));
const dares = (...are: string[]): MechCheck => ({ check: "events", id: DARE, are });
const dareNow = (is: string): MechCheck => ({ check: "observed", id: DARE, at: "open.0.now", is });
const status = (unit: string, s: typeof CORNERED, is: number): Check => ({ check: "status", unit, status: ownStatus(s), is });
const can = (c: string, is: boolean, target: string | null = null): MechCheck => ({ check: "can", do: { do: "play", card: c, target }, is });

/** A look at the next three cards that keeps them all, in a deck of one Sneak Peek and of two. */
const keeps = (...keep: string[]): Step => ({ act: { do: "scry", keep } });
const looked = keeps("Rest5", "Rest6", "Rest7"), lookedAgain = keeps("Rest4", "Rest5", "Rest6");

/** A setup played on by core's own steps, for what is read off the state itself. */
function played(setup: ExampleSetup, script: readonly Step[]): GameState {
  const uid = (label: string): number => setup.deck.findIndex((d) => d.label === label) + 1;
  let s = buildExampleState(game, setup);
  for (const x of script) {
    if (!("act" in x)) continue;
    const a = x.act;
    const action = a.do === "play" ? { t: "play", card: uid(a.card), target: a.target === null ? null : setup.enemies[a.target]! } : a.do === "endTurn" ? { t: "endTurn", payload: "payload" in a ? a.payload : "" } : a.do === "choose" ? { t: "chooseCard", card: uid(a.card) } : null;
    if (action === null) throw new Error(`no step for ${a.do}`);
    const r = step(game, s, action as Parameters<typeof step>[2]);
    if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused`);
    s = r.state;
  }
  return s;
}
const simOf = (state: GameState) => encSim({ game, state, log: createLog(false) });
const enc = (state: GameState) => simOf(state).enc;
function onward(s: GameState, action: Action): GameState {
  const r = step(game, s, action);
  if (!r.ok) throw new Error(`${action.t} was refused`);
  return r.state;
}
/** The page of cards that is open, left with its second key. */
const left = (s: GameState): GameState => onward(s, { t: "doneChoosing" });
/** The names on that page, in its order. */
const namesOf = (state: GameState): readonly string[] => listed(simOf(state)).map((x) => defOf(game, state.run, x.card).name);
const viewOf = (state: GameState): CageView => observeMech(simOf(state))![CAGE] as unknown as CageView;

// ---- the pack's numbers the answers say ----------------------------------------------------------------------------------

const LOUDER = says("louder", "louder");
const UP = says("eleven", "loudUp");
const BARS = says("put_up_bars", "bars");
const HELLO = faceOf("hello", "scareLoose");
const SURPRISE = faceOf("surprise");
const FOUND = faceOf("found_you");
const SCREAM = loud("lights_out");
/** Louder!'s own Loud on the thing it is aimed at, which is one of those it lifts. */
const LOUDERS_OWN = loud("louder") * (1 + LOUDER);

/** The hand that puts the Hall Moth 2 past what it breaks at, with Last to Leave's bars up and its dare on two: lost as the turn ends. */
const LOST_DARE = [card("Dare", "last_to_leave"), card("Surprise", "surprise"), card("Hello", "hello"), card("Prize", "prize")];

/** A Site Security given Creepy Doll's Chills, made Jumpy, Starstruck and all else a card makes a thing, and run into a cage with no bars by the last of it. Under Indoor Voice, so that it breaks no sooner. */
const MARKED = fight(fightId("monitor"), { Big: 1, G: 2 }, [card("Mask", "creepy_mask"), card("Stars", "selfie"), card("Like", "like_sub"), card("Hide", "musical_chairs"), card("Duck", "duck"), card("Plus", "plus_one"), ...rest(6)], held("creepy_doll", "indoor"));
const MARKING = plays("Like", "Mask>G", "Stars>G", "Hide", "Plus>G");

export const PROOFS: Proofs = {
  // ---- the noise, and what makes it land again ------------------------------------------------------------------------
  "louder-noise": {
    says: "fact",
    shows: "Found You! alone frightens its thing its 8 and the other one its Loud 2. After Louder! on that thing the 6 of it comes once and the Loud three times, and the other one hears nothing.",
    plays: [
      { setup: PAIR([card("Found", "found_you"), ...rest(4)]), script: [...plays("Found>A"), now(...fright(FOUND, loud("found_you")))] },
      {
        setup: PAIR([card("Louder", "louder"), card("Found", "found_you"), ...rest(3)]),
        script: [...plays("Louder>A"), now(...fright(LOUDERS_OWN, 0)), ...plays("Found>A"), now(...fright(LOUDERS_OWN + FOUND + LOUDER * loud("found_you"), 0))],
      },
    ],
  },
  "noise-stack": {
    says: "fact",
    shows: "Scream in the Dark lands its 5 four times with both out, three times with Louder! alone, twice with Make Some Noise! alone, and five times with two Louder!s. Louder!'s own Loud 1 lands three times with Make Some Noise! out, for that lifts a Loud of 3 or more.",
    plays: [
      {
        setup: WALL([card("Noise", "make_noise"), card("Louder", "louder"), card("Scream", "lights_out"), ...rest(3)]),
        script: [...plays("Noise"), now(...fright(2 * loud("make_noise"))), ...plays("Louder>Wall"), now(...fright(2 * loud("make_noise") + LOUDERS_OWN)), ...plays("Scream"), now(...fright(2 * loud("make_noise") + LOUDERS_OWN + (2 + LOUDER) * SCREAM))],
      },
      { setup: WALL([card("Noise", "make_noise"), card("Scream", "lights_out"), ...rest(4)]), script: [...plays("Noise", "Scream"), now(...fright(2 * loud("make_noise") + 2 * SCREAM))] },
      { setup: WALL([card("Louder", "louder"), card("Scream", "lights_out"), ...rest(3)]), script: [...plays("Louder>Wall", "Scream"), now(...fright(LOUDERS_OWN + (1 + LOUDER) * SCREAM))] },
      { setup: WALL([card("Louder1", "louder"), card("Louder2", "louder"), card("Scream", "lights_out"), ...rest(3)]), script: [...plays("Louder1>Wall", "Louder2>Wall"), now(...fright(LOUDERS_OWN + 1 + 2 * LOUDER)), ...plays("Scream"), now(...fright(LOUDERS_OWN + (1 + 2 * LOUDER) * (1 + SCREAM)))] },
    ],
  },
  "echo-once": {
    says: "no",
    shows: "This turn's Loud goes up by Hype Man's 3 whether it lands once, or three times after Louder!, and Echo frightens by that count. Wall of Sound puts up 5 bars for Scream in the Dark, which lands twice under Make Some Noise!.",
    plays: [
      { setup: WALL([card("Man", "hype_man"), card("Echo", "air_horn"), ...rest(3)]), script: [...plays("Man"), now(...fright(3), seen("noise", 3)), ...plays("Echo"), now(...fright(3 + 3 + 3 * 3))] },
      {
        setup: WALL([card("Louder", "louder"), card("Man", "hype_man"), card("Echo", "air_horn"), ...rest(3)]),
        script: [...plays("Louder>Wall"), now(seen("noise", 1)), ...plays("Man"), now(...fright(LOUDERS_OWN + (1 + LOUDER) * 3), seen("noise", 1 + 3)), ...plays("Echo"), now(...fright(LOUDERS_OWN + (1 + LOUDER) * 3 + 3 + 3 * (1 + 3)))],
      },
      { setup: WALL([card("Noise", "make_noise"), card("Sound", "wall_of_sound"), card("Scream", "lights_out"), ...rest(3)]), script: [...plays("Noise", "Sound", "Scream"), now(...fright(2 * loud("make_noise") + 2 * SCREAM), bars(SCREAM))] },
    ],
  },
  "wall-loose": {
    says: "yes",
    shows: "A D-Class in the cage and the Thousand Eyes loose: after Wall of Sound, Hype Man's Loud 3 frightens the Eyes 3, leaves the D-Class's push at 4 and puts up 3 bars. Played before Wall of Sound it makes the D-Class push 7, and puts up none.",
    plays: [
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Sound", "wall_of_sound"), card("Man", "hype_man"), ...rest(2)]), script: [...plays("Hello1", "Hello2", "Sound"), now(bars(0), ...fright(8, 8)), ...plays("Man"), now(bars(3), ...fright(8 + 3), ...thing(1, { panic: 0, push: 4, inCage: true }))] },
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Man", "hype_man"), card("Sound", "wall_of_sound"), ...rest(2)]), script: [...plays("Hello1", "Hello2", "Man", "Sound"), now(bars(0), ...fright(8 + 3), ...thing(1, { panic: 3, push: 7, inCage: true }))] },
    ],
  },
  "speaker-twice": {
    says: "yes",
    shows: "With Speaker Stack out, Jump Scare's Loud 3 puts up 3 bars, and 9 after Louder!. Make Some Noise!'s own 3, landing twice, puts up 6.",
    plays: [
      { setup: EYES([card("Stack", "speaker_stack"), card("Jump", "jump_scare"), ...rest(3)]), script: [...plays("Stack"), now(bars(4)), ...plays("Jump>Eyes"), now(bars(4 + 3))] },
      { setup: EYES([card("Stack", "speaker_stack"), card("Louder", "louder"), card("Jump", "jump_scare"), ...rest(3)]), script: [...plays("Stack", "Louder>Eyes"), now(bars(4)), ...plays("Jump>Eyes"), now(bars(4 + (1 + LOUDER) * 3))] },
      { setup: EYES([card("Stack", "speaker_stack"), card("Noise", "make_noise"), ...rest(4)]), script: [...plays("Stack", "Noise"), now(bars(4 + 6))] },
    ],
  },
  "jumpy-loud": {
    says: "fact",
    shows: "Bump in the Night, which is quiet, frightens a Jumpy thing its 5 as it does the other. Hello, Everybody! frightens it 2 and its Loud 2 twice. In the cage the Loud lands on it twice as well.",
    plays: [
      {
        setup: EYES([card("Mask", "creepy_mask"), card("Bump", "bump"), card("Hello", "hello"), ...rest(3)]),
        script: [...plays("Mask>Eyes"), now(...fright(6, 1)), ...plays("Bump"), now(...fright(6 + 5, 1 + 5)), ...plays("Hello"), now(...fright(11 + HELLO + loud("hello"), 6 + HELLO))],
      },
      { setup: MOTH([card("Mask", "creepy_mask"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(3)]), script: [...plays("Mask>Moth", "Hello1"), now(...thing(0, { panic: 4, inCage: true })), ...plays("Hello2"), now(...thing(0, { panic: 4 + 2 * loud("hello") }))] },
      { setup: MOTH([card("Surprise", "surprise"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(3)]), script: [...plays("Surprise>Moth", "Hello1"), now(...thing(0, { panic: 2, inCage: true })), ...plays("Hello2"), now(...thing(0, { panic: 2 + loud("hello") }))] },
    ],
  },

  // ---- loud cards made quiet, and quiet ones made loud ----------------------------------------------------------------
  "eleven-quiet": {
    says: "yes",
    shows: "Put Up Bars and Duck frighten nobody by themselves. After Turn It Up each lands Loud 3.",
    plays: [
      { setup: EYES([card("Bars", "put_up_bars"), ...rest(4)]), script: [...plays("Bars", "Rest1"), now(...fright(0, 0))] },
      { setup: EYES([card("Up", "eleven"), card("Bars", "put_up_bars"), ...rest(3)]), script: [...plays("Up"), now(...fright(3, 3)), ...plays("Bars"), now(bars(BARS), ...fright(3 + UP, 3 + UP)), ...plays("Rest1"), now(...fright(3 + 2 * UP, 3 + 2 * UP))] },
    ],
  },
  "quiet-after-eleven": {
    says: "fact",
    shows: "After Turn It Up, Quiet on Set! lands Loud 3 itself. Put Up Bars next lands nothing, and Surprise! after it is 3 louder.",
    plays: [
      {
        setup: EYES([card("Up", "eleven"), card("Set", "quiet_set"), card("Bars", "put_up_bars"), card("Surprise", "surprise"), ...rest(3)]),
        script: [...plays("Up", "Set"), now(...fright(3 + UP, 3 + UP)), ...plays("Bars"), now(bars(BARS), ...fright(6, 6)), ...plays("Surprise>Eyes"), now(...thing(0, { fright: 6 + SURPRISE + UP }), ...thing(1, { fright: 6 + loud("surprise") + UP }))],
      },
    ],
  },
  "pizza-pays": {
    says: "no",
    shows: "One D-Class is left and the dare asks for two. Two more come for the pizza, all three run in behind one door, and the dare on two is won. The cell of three pays 1, for the one who was there before.",
    plays: [
      {
        setup: MOTH([card("Dare", "last_to_leave"), card("Pizza", "leave_the_light_on"), card("Hello1", "hello"), card("Hello2", "hello"), card("Bars", "put_up_bars")]),
        script: [...plays("Dare", "Pizza", "Hello1", "Hello2", "Bars"), end(), now(WON, dares(`won:${dare.paysPerHead * 2}/Dare`), gold(1 + dare.paysPerHead * 2))],
      },
    ],
  },
  "hold-two": {
    says: "no",
    shows: "Two Hold It Ins hold back Hello, Loud 2. The first one played lands 2, Encore after it lands its own 3, and the second then lands 2, where it would land 7 if it had saved those.",
    plays: [
      {
        setup: EYES([card("One", "hold_it_in"), card("Two", "hold_it_in"), card("Hello", "hello"), card("Encore", "encore"), ...rest(1)]),
        script: [
          ...plays("Hello"), now(...fright(says("hello", "scareLoose"), says("hello", "scareLoose"))),
          ...plays("One"), now(...fright(says("hello", "scareLoose") + loud("hello"), says("hello", "scareLoose") + loud("hello"))),
          ...plays("Encore", "Two"), now(...fright(says("hello", "scareLoose") + 2 * loud("hello") + loud("encore"), says("hello", "scareLoose") + 2 * loud("hello") + loud("encore"))),
        ],
      },
    ],
  },
  "hushed-fright": {
    says: "yes",
    shows: "Surprise! frightens its thing 6 and the other one 1. Quiet, it frightens its thing 5 and the other none, and Scream in the Dark frightens nobody.",
    plays: [
      { setup: EYES([card("Surprise", "surprise"), ...rest(4)]), script: [...plays("Surprise>Eyes"), now(...fright(SURPRISE, 1))] },
      { setup: EYES([card("Set", "quiet_set"), card("Surprise", "surprise"), ...rest(4)]), script: [...plays("Set", "Surprise>Eyes"), now(...fright(says("surprise", "scare"), 0))] },
      { setup: EYES([card("Set", "quiet_set"), card("Scream", "lights_out"), ...rest(4)]), script: [...plays("Set", "Scream"), now(...fright(0, 0))] },
    ],
  },
  "indoor-quiet": {
    says: "yes",
    shows: "With Indoor Voice, the first Surprise! sets off Library Card's 2 Fright and two of them make Cold Spot give 2 Chills. Without it neither counts: Cold Spot gives 1 and is the first Quiet card itself.",
    plays: ([["indoor", "laugh_track"], ["laugh_track"]] as const).map((ks) => {
      const silent = ks.length === 2;
      return {
        setup: EYES([card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Cold", "cold_spot"), ...rest(3)], held(...ks)),
        script: [...plays("Surprise1>Eyes"), now(...(silent ? fright(says("surprise", "scare") + 2, 2) : fright(SURPRISE, 1))), ...plays("Surprise2>Eyes", "Cold"), now(events(...(silent ? ["dread:creeped:2/Cold", "dread:creeped:2/Cold"] : ["dread:creeped:1/Cold", "dread:creeped:1/Cold", "plain:laugh_track:2/Cold"])))],
      };
    }),
  },

  // ---- a thing's own hit ----------------------------------------------------------------------------------------------
  "boo-counts": {
    says: "fact",
    shows: "Behind 5 Block, SCP-738 is about to hit once for 5 and is frightened 5, and a turn later twice for 3 and is frightened 6. A Site Security who winds up is frightened by nothing.",
    plays: [
      { setup: inRoom("wish", { Hands: 1, Gold: 2 })([card("Boo1", "boo"), ...rest(4), card("Boo2", "boo"), ...rest(4, "More")]), script: [...plays("Rest1", "Boo1>Gold"), now(...fright(0, GRIP)), end(), ...plays("More1", "Boo2>Gold"), now(...fright(0, GRIP + TOUCH))] },
      { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Boo", "boo"), ...rest(4)]), script: [...plays("Boo>G1"), now(...fright(0, 0))] },
    ],
  },
  "box-noise": {
    says: "yes",
    shows: "With nothing played, the Eyes and the D-Class hit. After Cardboard Box they don't, and don't with Chills on them. After Hype Man's noise, before the box or after it, both hit.",
    plays: ([[[], true], [["Box"], false], [["Cold", "Box"], false], [["Box", "Man"], true], [["Man", "Box"], true]] as const).map(([cards, hits]) => ({
      setup: EYES([card("Box", "cardboard_box"), card("Man", "hype_man"), card("Cold", "cold_spot"), ...rest(3)]),
      script: [...plays(...cards), end(), now(hp(HP - (hits ? STARE + BATTER : 0)))],
    })),
  },

  // ---- the door in the middle of a turn -------------------------------------------------------------------------------
  "slam-order": {
    says: "fact",
    shows: "A moth pushes 4 on 6 bars, and Slam the Door's Loud 3 would make it 7. It is shut in all the same, and the card frightens what is loose after that. Packed House shuts a push of 7 behind its 8 bars, where its Loud 3 would have made it 10.",
    plays: [
      {
        setup: EYES([card("Bars", "put_up_bars"), card("Hello1", "hello"), card("Hello2", "hello"), card("Slam", "slam"), ...rest(2)]),
        script: [...plays("Bars", "Hello1", "Hello2"), now(bars(BARS), seen("push", 4), ...fright(8, 8)), ...plays("Slam"), now(board("Eyes"), seen("cells", 1), bars(0), ...fright(8 + faceOf("slam", "scareLoose")))],
      },
      {
        setup: EYES([card("Scream", "lights_out"), card("Surprise", "surprise"), card("Packed", "packed_house"), ...rest(3)]),
        script: [...plays("Scream", "Surprise>Moth"), now(seen("push", 7), bars(0)), ...plays("Packed"), now(board("Eyes"), seen("cells", 1), ...fright(SCREAM + 1 + loud("packed_house")))],
      },
    ],
  },
  "slam-empty": {
    says: "fact",
    shows: "On an empty cage it can be played, shuts nothing, leaves the 6 bars up and frightens each loose thing 7. On 6 bars against a push of 12 nobody is shut in, and its Loud 3 lands on each moth in the cage.",
    plays: [
      { setup: EYES([card("Bars", "put_up_bars"), card("Slam", "slam"), ...rest(3)]), script: [...plays("Bars"), now(can("Slam", true)), ...plays("Slam"), now(seen("cells", 0), bars(BARS), ...fright(faceOf("slam", "scareLoose"), faceOf("slam", "scareLoose")))] },
      {
        setup: MOTHS([card("Bars", "put_up_bars"), card("Hello1", "hello"), card("Hello2", "hello"), card("Slam", "slam"), ...rest(2)]),
        script: [...plays("Bars", "Hello1", "Hello2"), now(seen("push", 12), bars(BARS)), ...plays("Slam"), now(board("M1", "M2", "M3"), seen("cells", 0), bars(BARS), ...[0, 1, 2].flatMap((n) => thing(n, { panic: loud("slam"), inCage: true })))],
      },
    ],
  },
  "door-twice": {
    says: "yes",
    shows: "Slam the Door shuts one chair in with every bar, and its Fright runs the other one in. With new bars the end of the turn shuts that one in too, and the fight is won. With none it bursts out.",
    plays: [
      {
        setup: CHAIRS([card("Bars1", "put_up_bars"), card("Hello", "hello"), card("Surprise", "surprise"), card("Slam", "slam"), card("Bars2", "put_up_bars")]),
        script: [...plays("Bars1", "Hello", "Surprise>A", "Slam"), now(board("B"), seen("cells", 1), bars(0), ...thing(0, { push: 3, inCage: true })), ...plays("Bars2"), end(), now(WON)],
      },
      {
        setup: CHAIRS([card("Bars1", "put_up_bars"), card("Hello", "hello"), card("Surprise", "surprise"), card("Slam", "slam"), card("Hello2", "hello")]),
        script: [...plays("Bars1", "Hello", "Surprise>A", "Slam"), end(), now(board("B"), ...thing(0, { fright: 4, inCage: false }))],
      },
    ],
  },
  "hundred-dare": {
    says: "yes",
    shows: "Three moths behind Last to Leave's 14 bars win its dare as the turn ends. A Hundred Days takes one of them first: the dare is lost there, though two are shut in after it. On a moth that counts as 2 it wins it. Ring Light counts it as a door shut.",
    plays: [
      { setup: MOTH([card("Dare", "last_to_leave"), card("Plus", "plus_one"), card("Hello", "hello"), card("Days", "hundred_days"), ...rest(1)]), script: [...plays("Dare", "Plus>Moth", "Hello", "Days"), now(WON, dares(`won:${dare.paysPerHead * 2}/Dare`))] },
      { setup: MOTHS([card("Dare", "last_to_leave"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(3)]), script: [...plays("Dare", "Hello1", "Hello2"), end(), now(WON, dares(`won:${dare.paysPerHead * 2}/Dare`))] },
      {
        setup: MOTHS([card("Dare", "last_to_leave"), card("Days", "hundred_days"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(2)]),
        script: [...plays("Dare", "Hello1", "Hello2"), now(dareNow("open")), ...plays("Days"), now(board("M2", "M3"), seen("cells", 1), dareNow("lost")), end(), now(WON, dares(`owed:${dare.forfeit}/Dare`))],
      },
      { setup: MOTHS([card("Days", "hundred_days"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(3)], held("ring_light")), script: [...plays("Hello1", "Hello2", "Days"), now(events("locked:100/Days", "ringHype:2/Days"))] },
    ],
  },
  "wasted-which-door": {
    says: "fact",
    shows: "No Bar Wasted's 5 bars against a push of 5 all stay up as the D-Class is shut in, and against a push of 4 none does. Played a turn before the door they stay up too, and against a push of 6, held for 2 health.",
    plays: [
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Soft", "turn_it_up"), card("Five", "measure"), ...rest(2)]), script: [...plays("Hello1", "Hello2", "Soft", "Five"), now(seen("push", 5), bars(5)), end(), now(board("Eyes"), seen("cells", 1), bars(5))] },
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Five", "measure"), ...rest(3)]), script: [...plays("Hello1", "Hello2", "Five"), now(seen("push", 4), bars(5)), end(), now(board("Eyes"), bars(0))] },
      { setup: EYES([card("Five", "measure"), ...rest(4), card("Hello1", "hello"), card("Hello2", "hello"), card("Soft", "turn_it_up"), ...rest(2, "More")]), script: [...plays("Five"), end(), now(bars(5)), ...plays("Hello1", "Hello2", "Soft"), now(seen("push", 5)), end(), now(board("Eyes"), bars(5))] },
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Hello3", "hello"), card("Five", "measure"), ...rest(2)]), script: [...plays("Hello1", "Hello2", "Hello3", "Five"), now(seen("push", 6), bars(5)), end("hold"), now(board("Eyes"), hp(HP - 2 - STARE), bars(5))] },
    ],
  },
  "force-fits": {
    says: "fact",
    shows: "Three D-Class are in the cage, one of them 2 past what it breaks at. It pushes 6 and the others 4 each. On 6 bars Force It Shut shuts that one in, and the other two get out at half of what they break at and lose their move, with hits no harder than before. Pushing 8 it does not fit on 6 bars, and one of the others does. After Brace Yourself 6 bars and 6 Block shut in two, and the Block stays.",
    plays: [
      { setup: MOTHS([card("Surprise", "surprise"), card("Hello1", "hello"), card("Bars", "put_up_bars"), card("Force", "final_round"), ...rest(6)]), script: [...plays("Surprise>M1", "Hello1", "Bars"), now(...thing(0, { push: 6 }), ...thing(1, { push: 4 }), ...thing(2, { push: 4 }), bars(6)), ...plays("Force"), now(board("M2", "M3"), seen("cells", 1), hp(HP), ...thing(0, { fright: 4 + loud("final_round"), inCage: false }), status("M2", CORNERED, 0), status("M3", CORNERED, 0))] },
      { setup: MOTHS([card("Surprise", "surprise"), card("Hello1", "hello"), card("Hello2", "hello"), card("Bars", "put_up_bars"), card("Force", "final_round")]), script: [...plays("Surprise>M1", "Hello1", "Hello2", "Bars"), now(...thing(0, { push: 8 }), ...thing(1, { push: 4 }), bars(6)), ...plays("Force"), now(board("M1", "M3"), seen("cells", 1), hp(HP))] },
      { setup: MOTHS([card("Surprise", "surprise"), card("Hello1", "hello"), card("Bars", "put_up_bars"), card("Brace", "brace"), card("Force", "final_round")]), script: [...plays("Surprise>M1", "Hello1", "Bars", "Brace"), now(...thing(0, { push: 6 }), ...thing(1, { push: 4 }), bars(6), block(6)), ...plays("Force"), now(board("M3"), seen("cells", 1), hp(HP), block(6))] },
    ],
  },

  // ---- dares ----------------------------------------------------------------------------------------------------------
  "double-dare-held": {
    says: "no",
    shows: "A push of 6 on 5 bars, held for 2 health: the moth is shut in and the dare is lost. Bars that hold with 2 to spare win it, and with 7 to spare lose it.",
    plays: [
      {
        setup: EYES([card("Dare", "double_dare"), card("Hello1", "hello"), card("Hello2", "hello"), card("Five", "measure"), ...rest(2)]),
        script: [...plays("Dare", "Hello1", "Hello2", "Five"), now(seen("push", 6), bars(5)), end("hold"), now(board("Eyes"), dares(`lost:${dare.forfeit}/Dare`, `forfeit:${dare.forfeit}`), hp(HP - 2 - STARE - dare.forfeit))],
      },
      { setup: MOTH([card("Dare", "double_dare"), card("Surprise", "surprise"), card("Bars", "put_up_bars"), ...rest(2)]), script: [...plays("Dare", "Surprise>Moth", "Bars"), now(seen("push", 4), bars(4 + says("double_dare", "betTight"))), end(), now(WON, dares(`won:${dare.tightPays}/Dare`))] },
      { setup: MOTH([card("Dare", "double_dare"), card("Surprise", "surprise"), card("Bars", "put_up_bars"), card("Five", "measure"), ...rest(1)]), script: [...plays("Dare", "Surprise>Moth", "Bars", "Five"), end(), now(WON, dares(`owed:${dare.forfeit}/Dare`))] },
    ],
  },
  "nothing-up-counts": {
    says: "yes",
    shows: "The one D-Class is in the cage behind bars that hold. A third Surprise! has nobody left to go to, and the dare is lost with it in the hand; with a card he could play there it is won.",
    plays: [
      {
        setup: MOTH([card("Dare", "nothing_up"), card("Surprise", "surprise"), card("Two", "surprise"), card("Bars", "put_up_bars"), card("Again", "surprise"), ...rest(2)]),
        script: [...plays("Dare", "Surprise>Moth", "Two>Moth", "Bars", "Rest1", "Rest2"), now(can("Again", false, "Moth")), end(), now(WON, dares(`owed:${dare.forfeit}/Dare`))],
      },
      { setup: MOTH([card("Dare", "nothing_up"), card("Surprise", "surprise"), card("Two", "surprise"), card("Bars", "put_up_bars"), ...rest(3)]), script: [...plays("Dare", "Surprise>Moth", "Two>Moth", "Bars", "Rest1", "Rest2", "Rest3"), end(), now(WON, dares(`won:${dare.emptyPays}/Dare`))] },
    ],
  },
  "dare-one-thing": {
    says: "yes",
    shows: "The moth alone behind the door wins Last to Leave's dare on two with Plus One on it, and loses it without.",
    plays: [
      { setup: EYES([card("Dare", "last_to_leave"), card("Plus", "plus_one"), card("Hello", "hello"), ...rest(3)]), script: [...plays("Dare", "Plus>Moth", "Hello"), now(...thing(0, { inCage: false }), ...thing(1, { inCage: true })), end(), now(board("Eyes"), dares(`won:${dare.paysPerHead * 2}/Dare`), gold(dare.paysPerHead * 2))] },
      { setup: EYES([card("Dare", "last_to_leave"), card("Surprise", "surprise"), card("Hello", "hello"), ...rest(3)]), script: [...plays("Dare", "Surprise>Moth", "Hello"), end(), now(board("Eyes"), dares(`lost:${dare.forfeit}/Dare`, `forfeit:${dare.forfeit}`), gold(0))] },
    ],
  },
  "forfeit-block": {
    says: "yes",
    shows: "A dare lost with nobody left to hit him. Duck's 5 Block stands as the turn ends and all 7 health goes. Take Cover's 7 is there as the next turn starts, and takes it.",
    plays: [
      { setup: EYES([...LOST_DARE, card("Duck", "duck"), ...rest(4)]), script: [...plays("Dare", "Surprise>Moth", "Hello", "Prize>Eyes", "Duck"), now(block(5)), end(), now(hp(HP - dare.forfeit), block(0))] },
      { setup: EYES([...LOST_DARE, card("Cover", "take_cover"), ...rest(4)]), script: [...plays("Dare", "Surprise>Moth", "Hello", "Prize>Eyes", "Cover"), now(block(7)), end(), now(hp(HP), block(7 - dare.forfeit))] },
    ],
  },

  // ---- in the cage, and out of it -------------------------------------------------------------------------------------
  "not-you-burst": {
    says: "no",
    shows: "Not You lets the first of three moths out at 4 of its 8, no harder, and the dare on two is won by the others. Out by Not You a moth hits for 4, and out in a burst for 6, with a dare that was open lost.",
    plays: [
      {
        setup: MOTHS([card("Dare", "last_to_leave"), card("Hello1", "hello"), card("Hello2", "hello"), card("Out", "not_you"), ...rest(3)]),
        script: [...plays("Dare", "Hello1", "Hello2", "Out"), now(...thing(0, { fright: 4, inCage: false }), status("M1", CORNERED, 0), dareNow("open")), end(), now(board("M1"), dares(`won:${dare.paysPerHead * 2}/Dare`), hp(HP - BATTER))],
      },
      { setup: MOTH([card("Hello1", "hello"), card("Hello2", "hello"), card("Out", "not_you"), ...rest(4)], { acting: true }), script: [...plays("Hello1", "Hello2", "Out"), end(), now(hp(HP - BATTER), status("Moth", CORNERED, 0))] },
      {
        setup: MOTH([card("Dare", "double_dare"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(4)], { acting: true }),
        script: [...plays("Dare", "Hello1", "Hello2"), end(), now(dares(`lost:${dare.forfeit}/Dare`, `forfeit:${dare.forfeit}`), hp(HP - BATTER * 1.5 - dare.forfeit), status("Moth", CORNERED, DIVE / 2))],
      },
    ],
  },
  "two-push": {
    says: "no",
    shows: "The moth pushes 4 with Plus One on it and without. With it, Lean In Hard counts it as two things, and its cell pays 4 for the 1.",
    plays: ([["plus_one", 2], ["surprise", 1]] as const).map(([k, n]) => ({
      setup: MOTH([card("Aim", k), card("Bump", "bump", true), card("Lean", "lean_in_hard"), ...rest(3)]),
      script: [...plays("Aim>Moth", "Bump"), now(...thing(0, { push: 4, inCage: true })), ...plays("Lean"), now(block(2 * n), seen("push", 4)), end(), now(WON, events("shut:1", `taken:${BARS}`, `paid:${n * n}`, "step:1"))],
    })),
  },
  "two-ducks": {
    says: "no",
    shows: "A moth 4 past what it breaks at pushes 4 more, then 2 after one Duck and 1 after two.",
    plays: [
      {
        setup: MOTH([card("Surprise1", "surprise"), card("Surprise2", "surprise"), ...rest(3)]),
        script: [...plays("Surprise1>Moth", "Surprise2>Moth"), now(...thing(0, { panic: EXTRA, push: 4 + EXTRA })), ...plays("Rest1"), now(...thing(0, { panic: EXTRA / 2 })), ...plays("Rest2"), now(...thing(0, { panic: EXTRA / 4 }))],
      },
    ],
  },
  "mic-drop-last": {
    says: "yes",
    shows: "Mic Drop's Loud 6 lands 2 past what each of three moths breaks at, and they stand in the cage with none of it. Scream in the Dark leaves its 1 past on each.",
    plays: [
      { setup: MOTHS([card("Hello", "hello"), card("Mic", "mic_drop"), ...rest(3)]), script: [...plays("Hello", "Mic"), now(seen("push", 12), ...[0, 1, 2].flatMap((n) => thing(n, { fright: 8, panic: 0, inCage: true })))] },
      { setup: MOTHS([card("Hello", "hello"), card("Scream", "lights_out"), ...rest(3)]), script: [...plays("Hello", "Scream"), now(seen("push", 15), ...[0, 1, 2].flatMap((n) => thing(n, { panic: 1, inCage: true })))] },
    ],
  },
  "pile-in-chain": {
    says: "yes",
    shows: "Last One In runs SCP-096 in. A third of its 34 is 11, which breaks the first guard at 5 and leaves the second at 12 of 14. The first guard's 4 then breaks that one too.",
    plays: [
      {
        setup: SOBBING([card("Echo", "pile_in"), card("Peek", "peekaboo"), card("Selfie1", "selfie"), card("Selfie2", "selfie"), card("Duck", "duck"), card("Selfie3", "selfie"), card("Last", "last_one"), ...rest(3)]),
        script: [...plays("Echo", "Peek>Sob", "Selfie1>Sob", "Selfie2>Sob"), end(), ...plays("Selfie3>G1"), now(...thing(1, { fright: 5, inCage: false }), ...thing(2, { fright: 1, inCage: false })), ...plays("Last"), now(...[0, 1, 2].flatMap((n) => thing(n, { inCage: true })), ...thing(1, { fright: 5 + 11 }), ...thing(2, { fright: 1 + 11 + 4 }))],
      },
      {
        setup: SOBBING([card("Echo", "duck"), card("Peek", "peekaboo"), card("Selfie1", "selfie"), card("Selfie2", "selfie"), card("Duck", "duck"), card("Selfie3", "selfie"), card("Last", "last_one"), ...rest(3)]),
        script: [...plays("Echo", "Peek>Sob", "Selfie1>Sob", "Selfie2>Sob"), end(), ...plays("Selfie3>G1", "Last"), now(...thing(1, { fright: 4, inCage: false }), ...thing(2, { fright: 0, inCage: false }))],
      },
    ],
  },
  "conga-loud": {
    says: "no",
    shows: "With the moth at 6, the first 5 runs it in, so the other thing takes 5 again and then the Loud 3 once: 13 more, and this turn's Loud goes up by 3. With the moth at none its 5 and then its Loud 3 run it in, and that sends the 5 round again: the other thing takes 5, 3 and 5.",
    plays: [
      { setup: EYES([card("Surprise", "surprise"), card("Conga", "conga_line"), card("Echo", "air_horn"), ...rest(3)]), script: [...plays("Surprise>Moth"), now(...fright(1, 6), seen("noise", 1)), ...plays("Conga"), now(...thing(0, { fright: 1 + 2 * says("conga_line", "scareRun") + loud("conga_line") }), ...thing(1, { inCage: true }), seen("noise", 1 + loud("conga_line")))] },
      { setup: EYES([card("Conga", "conga_line"), ...rest(4)]), script: [...plays("Conga"), now(...thing(0, { fright: 2 * says("conga_line", "scareRun") + loud("conga_line") }), ...thing(1, { inCage: true }))] },
    ],
  },
  "deluxe-double": {
    says: "fact",
    shows: "Double Up on 6 bars puts up its 3 and doubles the 9. With Deluxe Cage out it puts up 4 and doubles the 10, and no more.",
    plays: [
      { setup: EYES([card("Bars", "put_up_bars"), card("Double", "double_up"), ...rest(3)]), script: [...plays("Bars"), now(bars(6)), ...plays("Double"), now(bars(2 * (6 + says("double_up", "bars"))))] },
      { setup: EYES([card("Deluxe", "deluxe_cage"), card("Double", "double_up"), ...rest(3)]), script: [...plays("Deluxe"), now(bars(6)), ...plays("Double"), now(bars(2 * (6 + more(says("double_up", "bars"), says("deluxe_cage", "barsUp")))))] },
    ],
  },

  // ---- what a card that draws takes ----------------------------------------------------------------------------------
  "hide-later": {
    says: "yes",
    shows: "Two more come for FREE PIZZA! after two Nowhere to Hide, and all three hit twice as hard next turn as without them. A D-Class in the cage pushes with its 4 before them and after, and once the cage bursts its Wild Swing for 6 says 15: once over for the burst, and twice for them.",
    plays: [
      {
        setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Hide1", "musical_chairs"), card("Hide2", "musical_chairs"), ...rest(8)]),
        script: [...plays("Hello1", "Hello2"), now(...thing(1, { inCage: true }), push(4)), ...plays("Hide1", "Hide2"), now(push(4)), end(), now(...thing(1, { inCage: false }), intent("Moth", "Wild Swing 15"))],
      },
    ],
    run: () => {
      const setup = MOTH([card("Hide1", "musical_chairs"), card("Hide2", "musical_chairs"), card("Pizza", "leave_the_light_on"), ...rest(10)]);
      const hits = (cs: readonly string[]): readonly number[] => {
        const { screen } = observe(game, played(setup, [...plays(...cs), end()]));
        return screen.view === "encounter" ? screen.enemies.map((e) => Number(/\d+/.exec(e.intent?.text ?? "")?.[0])) : [];
      };
      const bare = hits(["Pizza"]);
      expect(bare).toHaveLength(3);
      expect(hits(["Hide1", "Hide2", "Pizza"])).toEqual(bare.map((n) => 2 * n));
    },
  },
  "peek-fewer": {
    says: "fact",
    shows: "After one Sneak Peek the next turn deals three cards, after a better one four, after two it deals one, and the turn after that five.",
    plays: [
      { setup: EYES([card("Peek1", "sneak_peek"), ...rest(19)]), script: [...plays("Peek1"), looked, end(), now(hand("Rest5", "Rest6", "Rest7")), end(), now(hand("Rest10", "Rest11", "Rest12", "Rest13", "Rest14"))] },
      { setup: EYES([{ ...card("Peek1", "sneak_peek"), upgraded: true }, ...rest(19)]), script: [...plays("Peek1"), looked, end(), now(hand("Rest5", "Rest6", "Rest7", "Rest10"))] },
      { setup: EYES([card("Peek1", "sneak_peek"), card("Peek2", "sneak_peek"), ...rest(18)]), script: [...plays("Peek1"), lookedAgain, ...plays("Peek2"), lookedAgain, end(), now(hand("Rest4")), end(), now(hand("Rest5", "Rest6", "Rest14", "Rest15", "Rest16"))] },
    ],
  },
  "rehearsal-one": {
    says: "no",
    shows: "With Just a Rehearsal alone used up, Lost Episodes has nothing to bring back. With Last to Leave used up it is played.",
    plays: [
      { setup: EYES([card("Hello1", "hello"), card("Hello2", "hello"), card("Again", "just_a_rehearsal"), card("Lost", "bury_tape"), ...rest(6)]), script: [...plays("Hello1", "Hello2", "Again"), now(pile("exhausted", "Again"), can("Lost", false))] },
      { setup: EYES([card("Dare", "last_to_leave"), card("Lost", "bury_tape"), ...rest(8)]), script: [now(can("Lost", false)), ...plays("Dare"), now(pile("exhausted", "Dare"), can("Lost", true))] },
    ],
  },

  // ---- aiming ---------------------------------------------------------------------------------------------------------
  "aimed-all": {
    says: "no",
    shows: "With 6 Hype under Star Power and 3 more Fright when aimed at, Hello, Everybody! frightens The Thing with a Thousand Eyes its 4, and Conga Line its 5, 5 and 3. Surprise! after them gets both.",
    plays: [
      {
        setup: EYES([card("Hype", "hype_man"), card("Star", "megaphone"), card("Hide", "musical_chairs"), card("Hello", "hello"), card("Duck", "duck"), card("Surprise", "surprise"), ...rest(3)]),
        script: [...plays("Hype", "Star", "Hide"), now(...fright(4, 4)), ...plays("Hello"), now(...thing(0, { fright: 4 + HELLO })), ...plays("Surprise>Eyes"), now(...thing(0, { fright: 8 + 6 + 3 + SURPRISE }))],
      },
      {
        setup: EYES([card("Hype", "hype_man"), card("Star", "megaphone"), card("Hide", "musical_chairs"), card("Conga", "conga_line"), card("Duck", "duck"), ...rest(3)]),
        script: [...plays("Hype", "Star", "Hide", "Conga"), now(...thing(0, { fright: 4 + 5 + 5 + 3 }))],
      },
    ],
  },
  "double-take-star": {
    says: "yes",
    shows: "2 Fright and 2 Hype: under Star Power, Double Take lands the 2, doubles the 4, and its Loud 1 makes 9. Doubled first it would be 7. Nowhere to Hide's 3 is doubled the same way.",
    plays: [
      { setup: EYES([card("Up", "turn_it_up"), card("Star", "megaphone"), card("Double", "double_take"), ...rest(3)]), script: [...plays("Up", "Star"), now(...thing(0, { fright: 2 }), seen("hype", 2)), ...plays("Double>Eyes"), now(...thing(0, { fright: 2 * (2 + 2) + 1 }))] },
      { setup: EYES([card("Hide", "musical_chairs"), card("Hello", "hello"), card("Double", "double_take"), ...rest(3)]), script: [...plays("Hide", "Hello"), now(...thing(0, { fright: 4 })), ...plays("Double>Eyes"), now(...thing(0, { fright: 2 * (4 + 3) + 1 }))] },
    ],
  },
  "surprise-spare": {
    says: "fact",
    shows: "A guard at 9 of 14 needs 5 of the 8, and the 3 to spare go to SCP-096, which needs 33, and not to the other guard, who needs 13. On the moth alone the one to spare is gone: a push of 5, not 6.",
    plays: [
      {
        setup: SOBBING([card("S1", "surprise", true), card("S2", "surprise", true), ...rest(4)]),
        script: [...plays("S1>G1"), now(...fright(1, 9, 1)), ...plays("S2>G1"), now(...thing(0, { fright: 1 + 3 + 1 }), ...thing(2, { fright: 1 + 1 }))],
      },
      { setup: MOTH([card("Bump", "bump"), card("S", "surprise", true), ...rest(3)]), script: [...plays("Bump", "S>Moth"), now(...thing(0, { fright: 8 + loud("surprise"), push: 4 + loud("surprise"), inCage: true }))] },
      { setup: MOTH([card("Bump", "bump"), card("S", "surprise"), ...rest(3)]), script: [...plays("Bump", "S>Moth"), now(...thing(0, { fright: 5 + SURPRISE, inCage: true }))] },
    ],
  },

  // ---- Chills ---------------------------------------------------------------------------------------------------------
  "chills-first-card": {
    says: "yes",
    shows: "Under the Bed as the first card frightens its thing 2 and its 4 Chills 4 more. A second one the same turn frightens its thing 2, and its Chills land with the first card of the next turn.",
    plays: [
      {
        setup: PAIR([card("Bed1", "under_bed"), card("Bed2", "under_bed"), ...rest(8)]),
        script: [...plays("Bed1>A"), now(...fright(2 + 4, 0)), ...plays("Bed2>B"), now(...fright(6, 2)), end(), now(...fright(6, 2)), ...plays("Rest4"), now(...fright(6 + 4, 2 + 4))],
      },
    ],
  },
  "chills-any-card": {
    says: "yes",
    shows: "Put Up Bars as the first card of turn two puts up its bars and the 4 Chills frighten their thing. The next card sets off none. A turn two ended with no card leaves the thing as it was, and the first card of turn three sets them off.",
    plays: [
      { setup: PAIR([card("Bed", "under_bed"), ...rest(14)]), script: [...plays("Bed>A"), end(), end(), now(turn(3), ...fright(6, 0)), ...plays("Rest10"), now(...fright(6 + 4, 0))] },
      {
        setup: PAIR([card("Bed", "under_bed"), ...rest(4), card("Bars", "put_up_bars"), ...rest(4, "More")]),
        script: [...plays("Bed>A"), end(), now(...fright(6, 0)), ...plays("Bars"), now(events(`barsUp:${BARS}/Bars`, "dread:ticked:4/Bars"), bars(BARS), ...fright(6 + 4, 0)), ...plays("More1"), now(...fright(10, 0))],
      },
    ],
  },
  "flicker-first": {
    says: "no",
    shows: "4 Chills and Lights Flicker first: 12 Fright and its Loud 1. With a Duck first the Chills frighten 4, and then Lights Flicker the 12 and 1.",
    plays: [
      { setup: PAIR([card("Bed", "under_bed"), ...rest(4), card("Flicker", "flicker"), ...rest(4, "More")]), script: [...plays("Bed>A"), end(), ...plays("Flicker"), now(...fright(6 + (4 * says("flicker", "tickNow")) / 100 + 1, 1), events("dread:cashed:12/Flicker"))] },
      { setup: PAIR([card("Bed", "under_bed"), ...rest(4), card("Flicker", "flicker"), ...rest(4, "More")]), script: [...plays("Bed>A"), end(), ...plays("More1"), now(...fright(6 + 4, 0)), ...plays("Flicker"), now(...fright(10 + 12 + 1, 1))] },
    ],
  },
  "chills-hype": {
    says: "yes",
    shows: "A thing that gives Hype pays 1 as Put Up Bars sets off its Chills. Without Chills, Put Up Bars gets nothing from it.",
    plays: [
      {
        setup: EYES([card("Bed", "under_bed"), card("Thumb", "thumbnail"), ...rest(3), card("Bars", "put_up_bars"), card("Reader", "unboxing"), ...rest(3, "More")]),
        script: [...plays("Bed>Eyes", "Thumb>Eyes"), now(seen("hype", 1)), end(), ...plays("Bars"), now(seen("hype", 2)), ...plays("More1"), now(seen("hype", 2))],
      },
      {
        setup: EYES([card("Thumb", "thumbnail"), ...rest(4), card("Bars", "put_up_bars"), card("Reader", "unboxing"), ...rest(3, "More")]),
        script: [...plays("Thumb>Eyes"), now(seen("hype", 1)), end(), ...plays("Bars"), now(seen("hype", 1))],
      },
      {
        setup: PAIR([card("Bed", "under_bed"), card("Like", "like_sub"), ...rest(3), card("Bars", "put_up_bars"), card("Reader", "unboxing"), ...rest(3, "More")]),
        script: [...plays("Bed>A", "Like"), now(seen("hype", 2)), end(), ...plays("Bars"), now(seen("hype", 3))],
      },
    ],
  },
  "marks-after-burst": {
    says: "fact",
    shows: "A guard with every mark a card gives bursts out of the cage: each mark is on it as it was, its 2 Chills are 1, and it has no extra push.",
    plays: [{ setup: MARKED, script: [...MARKING, now(status("G", STARSTRUCK, 1), ...thing(1, { inCage: true })), end(), now(status("G", STARSTRUCK, 1), ...thing(1, { inCage: false, panic: 0 }))] }],
    run: () => {
      const guard = (s: GameState) => { const { marks, family, panic, inCage } = viewOf(s).things[1]!; return { marks: marks.map((m) => m.id), family: Object.fromEntries(family.map((m) => [m.id, m.n])), panic, inCage }; };
      const before = played(MARKED, MARKING);
      const after = played(MARKED, [...MARKING, end()]);
      expect([guard(before).inCage, guard(before).panic > 0, guard(before).marks]).toEqual([true, true, ["spooked"]]);
      expect([guard(after).inCage, guard(after).panic, guard(after).marks]).toEqual([false, 0, ["spooked"]]);
      const { creeped: was, ...marks } = guard(before).family;
      const { creeped: is, ...still } = guard(after).family;
      expect([was, is]).toEqual([2, 1]);
      // What Nowhere to Hide gives is for whatever is loose, so it shows on him again as he is out.
      expect([Object.keys(marks).sort(), still]).toEqual([["guest", "onCamera"], { ...marks, jittery: 3 }]);
    },
  },

  // ---- Hype -----------------------------------------------------------------------------------------------------------
  "viral-gain": {
    says: "yes",
    shows: "Going from 6 Hype to 12 under Bodyguards gives 6 Block. Under Superfan it lands Go Viral's Loud 4 as 10.",
    plays: [
      { setup: EYES([card("Hype", "hype_man"), card("Guards", "front_row"), card("Viral", "go_viral"), ...rest(3)]), script: [...plays("Hype", "Guards"), now(seen("hype", HYPE), block(0)), ...plays("Viral"), now(seen("hype", 2 * HYPE), block(HYPE))] },
      {
        setup: WALL([card("Fan", "superfan"), card("Hype", "hype_man"), card("Viral", "go_viral"), ...rest(3)]),
        script: [...plays("Fan", "Hype"), now(seen("hype", HYPE), ...fright(loud("superfan") + loud("hype_man") + HYPE)), ...plays("Viral"), now(seen("hype", 2 * HYPE), ...fright(loud("superfan") + loud("hype_man") + HYPE + loud("go_viral") + HYPE))],
      },
      { setup: EYES([card("Hype", "hype_man"), card("Viral", "go_viral"), ...rest(3)]), script: [...plays("Hype", "Viral"), now(seen("hype", 2 * HYPE), block(0), ...thing(0, { fright: 3 + loud("go_viral") }))] },
    ],
  },

  // ---- prizes and Starstruck ------------------------------------------------------------------------------------------
  "prize-windup": {
    says: "yes",
    shows: "The second Office Chair winds up on turn one and hits for 10 on turn two. With a prize on turn one it winds up on turn two and hits for 10 on turn three. A prize on turn two takes the 10, and on turn three it makes the move after.",
    plays: (() => {
      const { chair, guard } = THINGS;
      const [roll, swivel] = chair.moves.map(hitOf) as [number, number];
      const big = roll + swivel;
      const wound = guard.moves.map(hitOf).reduce((a, b) => a + b, 0);
      const ROOM = (deck: readonly DeckEntry[]): ExampleSetup => fight(fightId("chairs"), { C1: 1, C2: 2, G: 3 }, deck);
      const one = HP - roll;
      return [
        { setup: ROOM(rest(15)), script: [end(), now(hp(one)), end(), now(hp(one - swivel - big))] },
        { setup: ROOM([card("Prize", "prize"), ...rest(14)]), script: [...plays("Prize>C2"), end(), now(hp(one)), end(), now(hp(one - swivel)), end(), now(hp(one - swivel - roll - wound - big))] },
        { setup: ROOM([...rest(5, "First"), card("Prize", "prize"), ...rest(9)]), script: [end(), ...plays("Prize>C2"), end(), now(hp(one - swivel)), end(), now(hp(one - swivel - roll - roll - wound))] },
      ];
    })(),
  },
  "prize-burst": {
    says: "no",
    shows: "A moth with a prize that bursts out does nothing that turn, and hits the turn after. Without one it hits for 6 as it gets out.",
    plays: [
      {
        setup: MOTH([card("Prize", "prize"), card("Hello1", "hello"), card("Hello2", "hello"), ...rest(9)], { acting: true }),
        script: [...plays("Prize>Moth", "Hello1", "Hello2"), now(...thing(0, { inCage: true })), end(), now(...thing(0, { inCage: false }), hp(HP)), end(), now(hp(HP - DIVE * 1.5))],
      },
      { setup: MOTH([card("Hello1", "hello"), card("Hello2", "hello"), ...rest(9)], { acting: true }), script: [...plays("Hello1", "Hello2"), end(), now(...thing(0, { inCage: false }), hp(HP - BATTER * 1.5))] },
    ],
  },
  "star-push": {
    says: "no",
    shows: "Starstruck, a moth hits for 3 and not 4, and it pushes 4 in the cage as ever.",
    plays: [
      { setup: MOTH([card("Selfie1", "selfie"), ...rest(5)], { acting: true }), script: [...plays("Selfie1>Moth"), now(status("Moth", STARSTRUCK, 1), ...thing(0, { push: 4 })), end(), now(hp(HP - BATTER * 0.75))] },
      { setup: MOTH([card("Selfie1", "selfie"), card("Selfie2", "selfie"), ...rest(5)]), script: [...plays("Selfie1>Moth", "Selfie2>Moth"), now(status("Moth", STARSTRUCK, 2), ...thing(0, { push: 4, inCage: true }), seen("push", 4))] },
      { setup: MOTH([card("Hello1", "hello"), card("Hello2", "hello"), ...rest(5)]), script: [...plays("Hello1", "Hello2"), now(...thing(0, { push: 4, inCage: true }))] },
    ],
  },

  // ---- cards used up, drawn and thrown out ----------------------------------------------------------------------------
  "used-self": {
    says: "no",
    shows: "Bargain Bin with one card given up frightens its thing 4 and 4 more for that card alone, and 8 more with Everything Must Go.",
    plays: [
      ...([[1, {}], [2, held("must_go")]] as const).map(([times, more]) => ({
        setup: EYES([card("Bin", "bargain_bin"), card("Given", "surprise"), ...rest(3)], more),
        script: [...plays("Bin>Eyes"), choose("Given"), now(...thing(0, { fright: says("bargain_bin", "scare") + times * says("bargain_bin", "scareByUsed") + loud("bargain_bin") }))],
      })),
    ],
  },
  "same-twice": {
    says: "yes",
    shows: "One Night Shift deals six cards and two deal seven. Put Up Bars puts up 9 under one Deluxe Cage and 12 under two. One Scaffolding leaves the bars a door does not need, and a second puts up 4 at that door.",
    plays: [
      ...[1, 2].map((n) => ({
        setup: EYES([...Array.from({ length: n }, (_, i) => card(`Shift${i + 1}`, "night_shift")), ...rest(14)]),
        script: [...plays(...Array.from({ length: n }, (_, i) => `Shift${i + 1}`)), end(), now({ check: "hand" as const, is: Array.from({ length: 5 + n * says("night_shift", "drawMore") }, (_, i) => `Rest${6 - n + i}`) })],
      })),
      ...[1, 2].map((n) => ({
        setup: EYES([...Array.from({ length: n }, (_, i) => card(`Deluxe${i + 1}`, "deluxe_cage")), card("Bars", "put_up_bars"), ...rest(4)]),
        script: [...plays(...Array.from({ length: n }, (_, i) => `Deluxe${i + 1}`)), now(bars(n === 1 ? 6 : 14)), ...plays("Bars"), now(bars((n === 1 ? 6 : 14) + more(BARS, n * says("deluxe_cage", "barsUp"))))],
      })),
      ...[1, 2].map((n) => ({
        setup: EYES([...Array.from({ length: n }, (_, i) => card(`Scaffold${i + 1}`, "scaffolding")), card("Hello1", "hello"), card("Hello2", "hello"), card("Slam", "slam")]),
        script: [...plays(...Array.from({ length: n }, (_, i) => `Scaffold${i + 1}`), "Hello1", "Hello2"), now(bars(4 * n), seen("push", 4)), ...plays("Slam"), now(seen("cells", 1), bars(4 * n - 4 + (n - 1) * CAGE_POOL.scaffoldBars))],
      })),
    ],
  },
  "pick-none": {
    says: "yes",
    shows: "With 6 Hype, The Big Reveal opened and left lies in the hand again and the 6 Hype are there. Three draw piles of the same cards in other orders open as one list. Free Samples left and played again shows its three cards again, and other ones once one was taken.",
    run: () => {
      const man = [card("Hype", "hype_man"), card("Reveal", "big_reveal"), ...rest(3)];
      const under = [card("Hello", "hello"), card("Selfie", "selfie"), card("Bars", "put_up_bars")];
      const before = played(EYES([...man, ...under]), plays("Hype"));
      const back = left(played(EYES([...man, ...under]), plays("Hype", "Reveal")));
      expect([viewOf(back).hype, enc(back).piles.hand]).toEqual([says("hype_man", "hype") + 2 * says("hype_man", "hypeByLoose"), enc(before).piles.hand]);
      const lists = [under, [...under].reverse(), [...under.slice(1), under[0]!]].map((pile) => namesOf(played(EYES([...man, ...pile]), plays("Hype", "Reveal"))));
      expect(lists[0]).toHaveLength(under.length);
      expect(lists).toEqual([lists[0], lists[0], lists[0]]);
      const open = played(EYES([card("One", "free_samples"), card("Two", "free_samples"), ...rest(3)]), plays("One"));
      const again = (s: GameState, uid: number): GameState => onward(s, { t: "play", card: uid as CardUid, target: null });
      expect(namesOf(open)).toHaveLength(3);
      expect([1, 2].map((uid) => namesOf(again(left(open), uid)))).toEqual([namesOf(open), namesOf(open)]);
      const took = onward(open, { t: "chooseCard", card: listed(simOf(open))[0]!.card });
      expect(namesOf(again(took, 2))).not.toEqual(namesOf(open));
    },
  },
  "draw-whole-deck": {
    says: "no",
    shows: "With the draw pile empty, New Plan brings back the three cards it discarded and not the Encore already played, and a second Encore finds nothing to draw. The first is back in hand next turn.",
    plays: [
      {
        setup: EYES([card("Encore1", "encore"), card("Plan", "read_rules"), card("Surprise", "surprise"), card("Hello", "hello"), card("Encore2", "encore")], { shuffles: [["Encore1", "Plan", "Surprise", "Hello", "Encore2"], ["Surprise", "Hello", "Encore2"]] }),
        script: [
          ...plays("Encore1", "Plan"), choose("Surprise"), choose("Hello"), choose("Encore2"),
          now({ check: "hand", is: ["Surprise", "Hello", "Encore2"] }, { check: "pile", pile: "discard", is: ["Encore1", "Plan"] }),
          ...plays("Encore2"), now({ check: "hand", is: ["Surprise", "Hello"] }, { check: "pile", pile: "draw", is: [] }, can("Encore1", false)),
          end(), now(can("Encore1", true), can("Encore2", true)),
        ],
      },
    ],
  },
  "peer-counts": {
    says: "fact",
    shows: "With nothing in the cage, Peer Pressure frightens the Eyes by the loose D-Class's push of 4. On the D-Class it is the Eyes' 11, 3 past its nerve, and in the cage it then pushes 7, which is what the next one frightens the Eyes. With the D-Class shut in a cell the Eyes are alone, and the card can't be played.",
    plays: [
      {
        setup: EYES([card("Peer1", "peer_pressure"), card("Peer2", "peer_pressure"), card("Peer3", "peer_pressure"), card("Bars1", "put_up_bars"), card("Bars2", "put_up_bars"), card("Peer4", "peer_pressure"), ...Array.from({ length: 4 }, (_, i) => card(`More${i + 1}`, "surprise"))]),
        script: [
          ...plays("Peer1>Eyes"), now(...fright(THINGS.moth.push, 0)),
          ...plays("Peer2>Moth"), now(...fright(THINGS.moth.push, THINGS.eyes.push), ...thing(1, { inCage: true })),
          ...plays("Peer3>Eyes"), now(...thing(0, { fright: THINGS.moth.push + THINGS.moth.push + THINGS.eyes.push - THINGS.moth.nerve })),
          ...plays("Bars1", "Bars2"), end(), now(turn(2), can("Peer4", false, "Eyes"), can("More1", true, "Eyes")),
        ],
      },
    ],
  },
  "shelves-where": {
    says: "yes",
    shows: "Of three Ducks, one is played, one is in the hand and a better one in the draw pile. Picking the one in the hand uses all three up, for 4 Block each. With the D-Class shut in, all three are in the deck.",
    plays: [
      {
        setup: MOTH([card("Duck1", "duck"), card("Duck2", "duck"), card("Shelves", "clear_shelves"), card("Take1", "double_take"), card("Take2", "double_take"), card("Hello1", "hello"), card("Hello2", "hello"), card("Bars", "put_up_bars"), card("Duck3", "duck", true), card("Take3", "double_take")]),
        script: [
          ...plays("Duck1", "Shelves"), choose("Duck2"),
          now({ check: "pile", pile: "exhausted", is: ["Duck2", "Duck1", "Duck3"] }, { check: "hand", is: ["Take1", "Take2"] }, block(5 + 3 * says("clear_shelves", "clearName"))),
          end(), ...plays("Hello1", "Hello2", "Bars"), end(),
          now(WON, ...["Duck1", "Duck2", "Duck3"].map((c) => ({ check: "inDeck", card: c, is: true }) as const)),
        ],
      },
    ],
  },
  "extra-card": {
    says: "fact",
    shows: "Extra! Extra! frightens its thing 4 where five cards were dealt and no more. It is 3 more for each of The Eye Pods' two on the first turn, and for one Quiet on Set! drew. The hand Wait For It kept adds none, and neither does the card SCP-738 hands back.",
    plays: ((): Play[] => {
      const by = (extra: number, first: readonly DeckEntry[], script: readonly Step[] = [], more: Partial<ExampleSetup> = {}): Play => ({
        setup: EYES([...first, card("Extra", "previously_on"), ...rest(8, "More")], more),
        script: [...script, ...plays("Extra>Eyes"), now(...thing(0, { fright: says("previously_on", "scare") + extra * says("previously_on", "scareByDrawn") }))],
      });
      return [
        by(0, rest(4)),
        by(2, rest(4), [], held("clipboard")),
        by(1, [card("Set", "quiet_set"), ...rest(3)], plays("Set")),
        by(0, [card("Wait", "wait_for_it"), ...rest(4)], [...plays("Wait"), end()]),
        {
          setup: inRoom("wish", { Hands: 1, Gold: 2 })([...rest(4), card("Extra", "previously_on"), ...rest(8, "More")]),
          script: [...plays("Rest1"), now({ check: "hand", is: ["Rest2", "Rest3", "Rest4", "Extra", "Rest1"] }), ...plays("Extra>Hands"), now(...thing(0, { fright: says("previously_on", "scare") }))],
        },
      ];
    })(),
  },
  "night-shift-extra": {
    says: "yes",
    shows: "On the turn after Night Shift, Extra! Extra! frightens its thing 4 and 3 more. Without it, 4.",
    plays: [true, false].map((on) => ({
      setup: EYES([card("First", on ? "night_shift" : "duck"), ...rest(4), card("Extra", "previously_on"), ...rest(8, "More")]),
      script: [...plays("First"), end(), ...plays("Extra>Eyes"), now(...thing(0, { fright: says("previously_on", "scare") + (on ? says("previously_on", "scareByDrawn") : 0) }))],
    })),
  },
};

/** The Hall Moth's own numbers the proofs above take for granted, and SCP-096's. */
export const TAKEN = [
  [THINGS.moth.nerve, THINGS.moth.push, THINGS.eyes.nerve, THINGS.chair.push, THINGS.guard.nerve, ACT_ONE_THINGS.scp_096.nerve],
  [8, 4, 29, 3, 14, 34],
] as const;
