// The foes' examples (A1 unit examples-foes): what sits out, where hits land, what each kind of foe does to the train,
// a car hit, the smoke, and how a fight ends. Owed, by id:
// - boarder-sits, drag-two (train.sit-out, promise 6: a car a foe stands on does not fire; at Drag 2 the two rearmost
//   cars sit out the pass);
// - aim-aboard-first, aim-played (train.aim: the cars' hits land on a foe aboard first; a played card hits the foe it is
//   aimed at);
// - ahead-lays-drag, alongside-hits-car, aboard-boards (train.foes; alongside-hits-car also train.car-hit);
// - hit-held, hit-past (train.car-hit, promise 12: a hit on a car that Block meets whole leaves it coupled; of one that
//   gets past, the car takes up to its Hold, is knocked loose to the discard pile, and Daisy takes the rest);
// - hook-takes-rear (train.leaves: the Hangman's hook takes the rearmost car; its card drops into the discard pile when
//   the hook car falls);
// - smoke-lifts (train.smoke, promise 19: a foe in the smoke shows its intent once something hits it this turn);
// - town-falls (train.end, promise 20: felling the Company Town ends the fight, its models leave with it);
// - cars-home (train.end: after the fight the coupled and hooked cards are back in the deck).
//
// Each plays a fight of the pack (content/keys.ts `FIGHTS`, content/fights.ts) on Regular through the real `step`, at the
// pack's numbers (content/foes.ts, mechanics/train/cards.ts): Daisy at 80 health, 3 energy and a hand of 5. A deck is
// dealt in its listed order, top first, and an example that reaches a reshuffle states it. A foe plays its moves in
// order, a first move and then its cycle; a move that grows gives it 1 Strength after it, and each Strength adds 1 to
// each of its hits. A turn's lays are its end of the turn's payload, `{Card}@flatcar` (train/payload.ts); a plain end
// lays nothing. The whistle couples the laid cards and fires each once, then the foes act, then the next turn draws and
// the train makes its pass. What the train shows is its view (`observed`, train/words.ts `TrainView`): `flatcars.<n>` is
// flatcar n + 1, and its `sits` says why its car sits out this turn's pass. A train event is written `ev:n@place/Card`,
// its place flatcar - 1 (train/port.ts `aboutOf`).

import type { CardLabel, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN } from "../mechanics/types.ts";

type Step = ExampleStep<MechCheck, MechAction>;

/** A deck card: its label and its kind, at its base face, or its upgraded one. */
const deal = (label: CardLabel, key: CardKey, upgraded = false): DeckEntry => ({ label, card: card(key), upgraded });

/** The labels Brace<from> to Brace<to>, and those Braces dealt. */
const braces = (from: number, to: number): CardLabel[] => Array.from({ length: to - from + 1 }, (_, i) => `Brace${from + i}`);
const dealBraces = (from: number, to: number): DeckEntry[] => braces(from, to).map((b) => deal(b, "brace"));

/** A fight of the pack on Regular, Daisy at 80 with no scrip, the deck drawn in its listed order; `foes` labels each foe by its arrival. */
function at(key: FightKey, deck: readonly DeckEntry[], foes: Readonly<Record<string, number>>, rest: Partial<ExampleSetup> = {}): ExampleSetup {
  return { case: fight(key), difficulty: "regular", hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: foes, ...rest };
}

const play = (c: CardLabel, target: string | null = null): Step => ({ act: { do: "play", card: c, target } });
/** The end of the turn, laying each card on its flatcar; with none, a plain end. */
const end = (...lays: readonly (readonly [CardLabel, number])[]): Step => ({ act: { do: "endTurn", payload: lays.map(([c, f]) => `{${c}}@${f}`).join(",") } });

/** What the train shows at a dotted path of its view. */
const seen = (path: string, is: Json): MechCheck => ({ check: "observed", id: TRAIN, at: path, is });
/** Flatcar n's car sits out this turn's pass for this, or fires in it (null). */
const sits = (flatcar: number, why: "boarder" | "drag" | null): MechCheck => seen(`flatcars.${flatcar - 1}.sits`, why);
/** Whether a foe stands on flatcar n. */
const boarded = (flatcar: number, is: boolean): MechCheck => seen(`flatcars.${flatcar - 1}.boarded`, is);
/** The card kind on flatcar n, or null for a free flatcar. */
const onFlatcar = (flatcar: number, key: CardKey | null): MechCheck => seen(`flatcars.${flatcar - 1}.card${key === null ? "" : ".key"}`, key);

/** The train's events of the last action, in order. */
const events = (...are: string[]): MechCheck => ({ check: "events", id: TRAIN, are });
/** The laid cards coupling on, each on its flatcar. */
const couple = (...lays: readonly (readonly [CardLabel, number])[]): string[] => lays.map(([c, f]) => `couple:0@${f - 1}/${c}`);
/** A car firing, and the health its fire took. */
const fires = (c: CardLabel, flatcar: number, dealt: number): string[] => [`firing:0@${flatcar - 1}/${c}`, `fire:${dealt}@${flatcar - 1}/${c}`];
/** A foe climbing onto flatcar n. */
const boards = (flatcar: number): string => `board:0@${flatcar - 1}`;

/** A Headbutt's car hits for 2 and a Brace's gives 2 Block (their Coupled faces at tier 0). */
const BUTT_CAR = 2;

// ---- the fights the examples share ------------------------------------------------------------------------------------

/**
 * The Rustlers: the Rustler (28), whose first move climbs onto your rear car, and a Heeler (18), who snaps for 6. Turn
 * 1's hand is a Headbutt and four Braces; turn 2 draws the three Braces left from the reshuffle.
 */
function rustlers(): ExampleSetup {
  return at("a1_rustlers", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { Rustler: 1, Heeler: 2 }, { shuffles: [["Butt", ...braces(1, 4)], braces(2, 4)] });
}
/** Turn 1 in the Rustlers: a Brace played for 5, then the Headbutt laid on flatcar 1 and a Brace on flatcar 2. */
const rustlersTurn1: readonly Step[] = [play("Brace2"), end(["Butt", 1], ["Brace1", 2])];

/**
 * The Brand Inspector (72), with a deck that reaches no reshuffle by turn 4: turn 1's hand is a Headbutt and four
 * Braces, turn 2's five Braces, turn 3's a Cowcatcher+ and four Braces. He stands on your front car with his first move,
 * burns you for 13 with his second (12 and his Strength), and brands the car he stands on for 16 with his third.
 */
function inspector(): ExampleSetup {
  return at("a1_inspector", [deal("Butt", "headbutt"), ...dealBraces(1, 9), deal("CowPlus", "cowcatcher", true), ...dealBraces(10, 18)], { Inspector: 1 });
}
/** The Inspector's fight up to turn 3, the brand on its way: the Headbutt laid on flatcar 1, which he boards; then his iron taken bare (67). */
const toTheBrand: readonly Step[] = [
  end(["Butt", 1]),
  { expect: [boarded(1, true), sits(1, "boarder")] },
  end(),
  { expect: [{ check: "hp", is: 67 }, seen("named", [1])] },
];

/**
 * The Hangman Express (75), Full Steam for 7 and then Stoke Up, and its Hook Car (25), whose first move hooks your rear
 * car and whose second swings at you for 5.
 */
const HANGMAN = { Engine: 1, Hook: 2 } as const;

export const FOE_EXAMPLES: readonly ModuleExample[] = [
  // ---- train.sit-out, train.aim (promise 6) --------------------------------------------------------------------------
  {
    id: "boarder-sits",
    title: "The Rustler climbs onto your rear car, and that car sits out the next pass while the car ahead of it fires",
    teaches: [],
    setup: rustlers(),
    script: [
      ...rustlersTurn1,
      // The whistle: the Headbutt car hits for 2, the Brace car gives 2 Block. The Rustler boards flatcar 2. This turn's
      // pass: flatcar 1 fires and flatcar 2 sits out, so one car fires and no Block comes.
      {
        expect: [
          events(...couple(["Butt", 1], ["Brace1", 2]), ...fires("Butt", 1, BUTT_CAR), ...fires("Brace1", 2, 0), boards(2), ...fires("Butt", 1, BUTT_CAR), "run:1"),
          boarded(2, true),
          sits(2, "boarder"),
          sits(1, null),
          { check: "block", is: 0 },
        ],
      },
    ],
  },
  {
    id: "drag-two",
    title: "The Yard Bull lays 2 Drag: of three cars, the two rearmost sit out the pass and only flatcar 1 fires",
    teaches: [],
    // The Yard Bull (44): Shut the Gate lays 2 Drag and hits 5.
    setup: at("a1_gate", [deal("ButtA", "headbutt"), deal("Brace1", "brace"), deal("ButtB", "headbutt"), ...dealBraces(2, 3)], { Bull: 1 }, {
      shuffles: [["ButtA", "Brace1", "ButtB", "Brace2", "Brace3"], braces(2, 3)],
    }),
    script: [
      end(["ButtA", 1], ["Brace1", 2], ["ButtB", 3]),
      // The whistle: 2, 2 Block, 2 (Bull 40). 2 Drag. This pass: flatcar 1 hits for 2 (38); flatcars 2 and 3 sit out.
      {
        expect: [
          events(...couple(["ButtA", 1], ["Brace1", 2], ["ButtB", 3]), ...fires("ButtA", 1, BUTT_CAR), ...fires("Brace1", 2, 0), ...fires("ButtB", 3, BUTT_CAR), "drag:2", ...fires("ButtA", 1, BUTT_CAR), "run:1"),
          seen("drag", 2),
          sits(1, null),
          sits(2, "drag"),
          sits(3, "drag"),
          { check: "enemyHp", enemy: "Bull", is: 38 },
          { check: "block", is: 0 },
        ],
      },
    ],
  },
  {
    id: "aim-aboard-first",
    title: "Your cars hit the Heeler alongside while no foe stands on a car; once the Rustler climbs onto one, they hit him first",
    teaches: [],
    setup: rustlers(),
    script: [
      ...rustlersTurn1,
      // At the whistle no foe stood aboard and none ahead, so the Headbutt car hit the Heeler (16). The Rustler now
      // stands on flatcar 2, and this pass the Headbutt car hits him (26).
      { expect: [{ check: "enemyHp", enemy: "Heeler", is: 16 }, { check: "enemyHp", enemy: "Rustler", is: 26 }] },
    ],
  },
  {
    id: "aim-played",
    title: "Your car hits the Company Town's model ahead, while a Headbutt you aim at the Town hits the Town",
    teaches: [],
    // The Company Town (75). Its first move builds a model (16), which stands ahead.
    setup: at("a2_town", [deal("ButtA", "headbutt"), deal("ButtB", "headbutt"), ...dealBraces(1, 3)], { Town: 1, Model: 2 }, {
      shuffles: [["ButtA", "ButtB", ...braces(1, 3)], ["ButtB", ...braces(1, 3)]],
    }),
    script: [
      end(["ButtA", 1]),
      // The whistle's 2 hit the Town (73), the only foe. The model stands ahead, so this pass's 2 hit it (14).
      { expect: [{ check: "enemyHp", enemy: "Town", is: 73 }, { check: "enemyHp", enemy: "Model", is: 14 }] },
      play("ButtB", "Town"),
      { expect: [{ check: "enemyHp", enemy: "Town", is: 67 }, { check: "enemyHp", enemy: "Model", is: 14 }] },
    ],
  },

  // ---- train.foes ----------------------------------------------------------------------------------------------------
  {
    id: "ahead-lays-drag",
    title: "The Rail Gang ahead lays 1 Drag with each Spike the Line, and the Drag adds up",
    teaches: [],
    // The Rail Gang (75): Spike the Line lays 1 Drag and hits 6, then Sledgehammer hits 9. Nothing is played after turn
    // 1, so the order of each reshuffle changes nothing.
    setup: at("a2_gang", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { Gang: 1 }),
    script: [
      { expect: [seen("drag", 0)] },
      end(["Butt", 1]),
      // 1 Drag: the one car is the rearmost, so it sits out this pass.
      { expect: [events(...couple(["Butt", 1]), ...fires("Butt", 1, BUTT_CAR), "drag:1", "run:0"), seen("drag", 1), sits(1, "drag")] },
      end(),
      // Sledgehammer lays none.
      { expect: [events("run:0"), seen("drag", 1)] },
      end(),
      { expect: [events("drag:1", "run:0"), seen("drag", 2)] },
    ],
  },
  {
    id: "alongside-hits-car",
    title: "Each Heeler alongside bites the rear car its intent names: the first knocks it loose, and the second, finding it gone, bites you",
    teaches: [],
    // Two Heelers (18 each): Snap hits 6, then Nip the Heels hits 8 on your rear car.
    setup: at("a1_heelers", [deal("Brace1", "brace"), deal("Butt", "headbutt"), ...dealBraces(2, 4)], { HeelerA: 1, HeelerB: 2 }, {
      shuffles: [["Brace1", "Butt", ...braces(2, 4)], braces(2, 4), [...braces(2, 4), "Butt"]],
    }),
    script: [
      play("Brace2"),
      end(["Brace1", 1], ["Butt", 2]),
      // Two Snaps of 6 met 7 Block (75). This pass gives 2 Block. Both Heelers name your rear car, flatcar 2.
      { expect: [seen("named", [2]), { check: "hp", is: 75 }, { check: "block", is: 2 }] },
      end(),
      // The first Nip, 9 with its Strength, meets 2 Block; the 7 that get past fall on the car, which is knocked loose to
      // the discard pile. The second Nip finds no rear car: its 9 land on you (66).
      { afterEnemyTurn: [{ check: "hp", is: 66 }, { check: "pile", pile: "discard", is: [...braces(2, 4), "Butt"] }] },
      { expect: [events("loose:0@1/Butt", ...fires("Brace1", 1, 0), "run:1"), onFlatcar(2, null), onFlatcar(1, "brace")] },
    ],
  },
  {
    id: "aboard-boards",
    title: "Two Coyotes leap aboard at the back: the first stands on your rear car, the second on the car nearest it",
    teaches: [],
    // Two Coyotes (30 each): Leap Aboard boards your rear car, or the car nearest it with no foe on it.
    setup: at("a3_coyotes", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { CoyoteA: 1, CoyoteB: 2 }, { shuffles: [["Butt", ...braces(1, 4)], braces(2, 4)] }),
    script: [
      end(["Butt", 1], ["Brace1", 2]),
      // Each stands on a car, so neither car fires this pass.
      {
        expect: [
          events(...couple(["Butt", 1], ["Brace1", 2]), ...fires("Butt", 1, BUTT_CAR), ...fires("Brace1", 2, 0), boards(2), boards(1), "run:0"),
          boarded(2, true),
          boarded(1, true),
          boarded(3, false),
          sits(1, "boarder"),
          sits(2, "boarder"),
        ],
      },
    ],
  },

  // ---- train.car-hit (promise 12) ------------------------------------------------------------------------------------
  {
    id: "hit-held",
    title: "The Brand Inspector brands the car he stands on for 16, and 16 Block meets all of it: the car stays coupled and you lose nothing",
    teaches: [],
    setup: inspector(),
    script: [
      ...toTheBrand,
      // Cowcatcher+ and Brace: 16 Block.
      play("CowPlus"),
      play("Brace10"),
      { expect: [{ check: "block", is: 16 }] },
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 67 }, { check: "block", is: 0 }] },
      // He still stands on it, so it sits out this pass too.
      { expect: [events("run:0"), onFlatcar(1, "headbutt"), boarded(1, true)] },
    ],
  },
  {
    id: "hit-past",
    title: "The Brand Inspector brands the car he stands on for 16 against 5 Block: the car takes 10 of the 11 that get past and is knocked loose to your discard pile, and you take 1",
    teaches: [],
    setup: inspector(),
    script: [
      ...toTheBrand,
      play("Brace10"),
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 66 }, { check: "pile", pile: "discard", is: [...braces(1, 10), "CowPlus", ...braces(11, 13), "Butt"] }] },
      // Its flatcar is free, and he stands on no car.
      { expect: [events("loose:0@0/Butt", "run:0"), onFlatcar(1, null), boarded(1, false)] },
    ],
  },

  // ---- train.leaves ----------------------------------------------------------------------------------------------------
  {
    id: "hook-takes-rear",
    title: "The Hangman's hook takes your rear car and his engine gains 1 Strength for it; when the hook car falls, the card drops into your discard pile and the Strength goes",
    teaches: [],
    // Turn 1's hand: a Headbutt and four Braces; turn 2's: three Headbutt+ and two Braces.
    setup: at("a1_hangman", [deal("Butt", "headbutt"), ...dealBraces(1, 4), deal("ButtPlus1", "headbutt", true), deal("ButtPlus2", "headbutt", true), deal("ButtPlus3", "headbutt", true), ...dealBraces(5, 6)], HANGMAN),
    script: [
      play("Brace2"),
      end(["Butt", 1], ["Brace1", 2]),
      // The hook took the Brace from flatcar 2. The engine's Strength: 1 from Full Steam, 1 for the card on the hook, so
      // Stoke Up shows 7 (5 and 2) beside the Hook Car's 5.
      {
        expect: [
          events(...couple(["Butt", 1], ["Brace1", 2]), ...fires("Butt", 1, BUTT_CAR), ...fires("Brace1", 2, 0), "hook:0@1/Brace1", ...fires("Butt", 1, BUTT_CAR), "run:1"),
          seen("hook", [KINDS.brace.name]),
          onFlatcar(2, null),
          onFlatcar(1, "headbutt"),
          { check: "status", unit: "Engine", status: "grit", is: 2 },
          { check: "incoming", is: 12 },
        ],
      },
      play("ButtPlus1", "Hook"),
      play("ButtPlus2", "Hook"),
      play("ButtPlus3", "Hook"),
      // 27 fells the Hook Car (25). The Brace drops into the discard pile as it falls, before the Headbutt+ that felled it.
      {
        expect: [
          events("drop:1"),
          { check: "enemies", are: ["Engine"] },
          seen("hook", []),
          { check: "status", unit: "Engine", status: "grit", is: 1 },
          { check: "incoming", is: 6 },
          { check: "pile", pile: "discard", is: ["Brace2", "Brace3", "Brace4", "ButtPlus1", "ButtPlus2", "Brace1", "ButtPlus3"] },
        ],
      },
    ],
  },

  // ---- train.smoke (promise 19) ----------------------------------------------------------------------------------------
  {
    id: "smoke-lifts",
    title: "The Drovers ride in the smoke: their intent shows once a Headbutt hits them, next turn once your car does, and on a turn nothing hits them it stays hidden",
    teaches: [],
    // The Drovers (100): Stampede hits 14, then Turn the Herd lays 1 Drag and hits 8. Turn 1's hand is two Headbutts and
    // three Braces.
    setup: at("a3_drovers", [deal("ButtA", "headbutt"), deal("ButtB", "headbutt"), ...dealBraces(1, 13)], { Drovers: 1 }),
    script: [
      { expect: [{ check: "intent", actor: "Drovers", is: "none" }, { check: "incoming", is: 0 }] },
      play("ButtA", "Drovers"),
      { expect: [{ check: "incoming", is: 14 }] },
      end(["ButtB", 1]),
      // This pass the Headbutt car hits them first thing: Turn the Herd shows, 9 with their Strength.
      { expect: [{ check: "enemyHp", enemy: "Drovers", is: 90 }, { check: "incoming", is: 9 }] },
      end(),
      // 1 Drag: the one car sits out, nothing hits them this turn, and the smoke hides them again.
      { expect: [sits(1, "drag"), { check: "enemyHp", enemy: "Drovers", is: 90 }, { check: "intent", actor: "Drovers", is: "none" }, { check: "incoming", is: 0 }] },
    ],
  },

  // ---- train.end (promise 20) ------------------------------------------------------------------------------------------
  {
    id: "town-falls",
    title: "Firebox Blast+ fells the Company Town while its model still stands: the model leaves with it, and the fight is won",
    teaches: [],
    // The Company Town (75) builds a model (16) with its first move. Turn 1's hand: Coal Shovel+, Bellows+, Runaway
    // Boiler+ and two Braces; turn 2's: Firebox Blast+ and four Braces.
    setup: at("a2_town", [deal("ShovelPlus", "coal_shovel", true), deal("BellowsPlus", "bellows", true), deal("BoilerPlus", "runaway_boiler", true), ...dealBraces(1, 2), deal("BlastPlus", "firebox_blast", true), ...dealBraces(3, 6)], { Town: 1, Model: 2 }),
    script: [
      // 4 Heat, 6 more, then doubled: 20. Runaway Boiler+ costs 4 health as the turn ends, 1 for every 5 Heat.
      play("ShovelPlus"),
      play("BellowsPlus"),
      play("BoilerPlus"),
      { expect: [seen("heat", 20)] },
      end(),
      { expect: [{ check: "enemies", are: ["Town", "Model"] }, { check: "enemyHp", enemy: "Model", is: 16 }, { check: "hp", is: 76 }, seen("built", 1), seen("heat", 20)] },
      // 20 Heat at 4 a Heat: 80 on the Town.
      play("BlastPlus", "Town"),
      { expect: [events("sendOff:1"), { check: "ended", result: "victory" }] },
    ],
  },
  {
    id: "cars-home",
    title: "The Hangman Express beaten: the Headbutt coupled all fight and the Brace his hook took are both in your deck after it",
    teaches: [],
    // Turn 1's hand: the two cars to lay, Coal Shovel+ and two Braces; turn 2's: Bellows+, Runaway Boiler+, Firebox Blast+
    // and two Braces; turn 3's: three Headbutt+ and two Braces.
    setup: at(
      "a1_hangman",
      [
        deal("Butt", "headbutt"), deal("Brace1", "brace"), deal("ShovelPlus", "coal_shovel", true), ...dealBraces(2, 3),
        deal("BellowsPlus", "bellows", true), deal("BoilerPlus", "runaway_boiler", true), deal("BlastPlus", "firebox_blast", true), ...dealBraces(4, 5),
        deal("ButtPlus1", "headbutt", true), deal("ButtPlus2", "headbutt", true), deal("ButtPlus3", "headbutt", true), ...dealBraces(6, 7),
      ],
      HANGMAN,
    ),
    script: [
      play("ShovelPlus"),
      end(["Butt", 1], ["Brace1", 2]),
      { expect: [seen("hook", [KINDS.brace.name]), onFlatcar(1, "headbutt")] },
      // 4 Heat, 6 more, doubled: 20, and 80 on the engine (71). The Hook Car still holds the Brace.
      play("BellowsPlus"),
      play("BoilerPlus"),
      play("BlastPlus", "Engine"),
      { expect: [{ check: "enemies", are: ["Hook"] }, seen("hook", [KINDS.brace.name])] },
      end(),
      // This pass the Headbutt car hits the Hook Car (23); 27 more fells it, the last foe, and its Brace drops.
      { expect: [{ check: "enemyHp", enemy: "Hook", is: 23 }] },
      play("ButtPlus1", "Hook"),
      play("ButtPlus2", "Hook"),
      play("ButtPlus3", "Hook"),
      { expect: [events("drop:1"), { check: "ended", result: "victory" }, { check: "inDeck", card: "Butt", is: true }, { check: "inDeck", card: "Brace1", is: true }] },
    ],
  },
];
