// The foes' examples: what sits out, where hits land, what each kind of foe does to the train, a carriage hit, the smoke,
// and how a fight ends. Owed, by id:
// - boarder-sits, drag-two (train.sit-out, promise 6: a carriage a foe stands on does not activate; at Drag 2 the back
//   two sit out the pass);
// - sight-moved, aim-played (train.aim: the carriages' hits land on the foe with the least health until the sight is
//   moved, and on the one it is moved to after; a played card hits the foe it is aimed at);
// - ahead-lays-drag, alongside-hits-car, aboard-boards (train.foes; alongside-hits-car also train.car-hit);
// - hit-held, hit-past (train.car-hit, promise 12: a hit on a carriage that Block meets whole leaves it coupled; of one
//   that gets past, the carriage takes up to its Hold and is destroyed, and Daisy takes the rest);
// - hook-takes-rear (train.leaves: the Hangman's hook takes the back carriage; its card drops into the discard pile when
//   the Hook Car falls);
// - smoke-lifts (train.smoke, promise 19: a foe in the smoke shows its intent once something hits it this turn);
// - town-falls (train.end, promise 20: the Company Town's models leave with it as it falls, and the house it throws has to be
//   beaten or run into);
// - cars-home (train.end: after the fight the coupled and hooked cards are back in the deck).
//
// Each plays a fight of the pack (content/keys.ts `FIGHTS`, content/fights.ts) on Regular through the real `step`, at the
// pack's numbers (content/foes.ts, mechanics/train/cards.ts): Daisy at 80 health, 3 energy and a hand of 5. A deck is
// dealt in its listed order, top first, and an example whose reshuffle matters states it. A foe plays its moves in order,
// a first move and then its cycle, the second of two a move further on; a move that grows gives it Strength after it,
// and each Strength adds 1 to each of its hits. A turn's lays are its end of the turn's payload, `{Card}@carriage`
// (train/payload.ts); a plain end lays nothing. What the train shows is its view (`observed`, train/words.ts
// `TrainView`): `flatcars.<n>` is carriage n + 1, and its `sits` says why it sits out this turn's pass. A train event is
// written `ev:n@place/Card`, its place the carriage less 1 (train/port.ts `aboutOf`).

import type { CardLabel, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { FOES } from "../content/foes.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN } from "../mechanics/types.ts";

type Step = ExampleStep<MechCheck, MechAction>;

/** A deck card: its label and its kind, at its base face, or its upgraded one. */
const deal = (label: CardLabel, key: CardKey, upgraded = false): DeckEntry => ({ label, card: card(key), upgraded });

/** The labels Brace<from> to Brace<to>, and those Braces dealt. */
const braces = (from: number, to: number): CardLabel[] => Array.from({ length: to - from + 1 }, (_, i) => `Brace${from + i}`);
const dealBraces = (from: number, to: number): DeckEntry[] => braces(from, to).map((b) => deal(b, "brace"));

/** A fight of the pack on Regular, Daisy at 80 with no money, the deck drawn in its listed order; `foes` labels each foe by its arrival. */
function at(key: FightKey, deck: readonly DeckEntry[], foes: Readonly<Record<string, number>>, rest: Partial<ExampleSetup> = {}): ExampleSetup {
  return { case: fight(key), difficulty: "regular", hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: foes, ...rest };
}

const play = (c: CardLabel, target: string | null = null): Step => ({ act: { do: "play", card: c, target } });
/** The end of the turn, laying each card on its carriage; with none, a plain end. */
const end = (...lays: readonly (readonly [CardLabel, number])[]): Step => ({ act: { do: "endTurn", payload: lays.map(([c, f]) => `{${c}}@${f}`).join(",") } });

/** What the train shows at a dotted path of its view. */
const seen = (path: string, is: Json): MechCheck => ({ check: "observed", id: TRAIN, at: path, is });
/** Carriage n sits out this turn's pass for this, or activates in it (null). */
const sits = (flatcar: number, why: "boarder" | "drag" | null): MechCheck => seen(`flatcars.${flatcar - 1}.sits`, why);
/** Whether a foe stands on carriage n. */
const boarded = (flatcar: number, is: boolean): MechCheck => seen(`flatcars.${flatcar - 1}.boarded`, is);
/** The card kind on carriage n, or null for an empty one. */
const onFlatcar = (flatcar: number, key: CardKey | null): MechCheck => seen(`flatcars.${flatcar - 1}.card${key === null ? "" : ".key"}`, key);

/** The train's events of the last action, in order. */
const events = (...are: string[]): MechCheck => ({ check: "events", id: TRAIN, are });
/** The laid cards coupling on, each on its carriage. */
const couple = (...lays: readonly (readonly [CardLabel, number])[]): string[] => lays.map(([c, f]) => `couple:0@${f - 1}/${c}`);
/** A carriage activating, and the health it took. */
const fires = (c: CardLabel, flatcar: number, dealt: number): string[] => [`firing:0@${flatcar - 1}/${c}`, `fire:${dealt}@${flatcar - 1}/${c}`];
/** A foe climbing onto carriage n. */
const boards = (flatcar: number): string => `board:0@${flatcar - 1}`;

/** A Headbutt carriage hits for 2 and a Brace one gives 2 Block (their Coupled faces at tier 0). */
const BUTT_CAR = 2;
/** A played Headbutt's hit. */
const BUTT = 6;
const RUSTLER = FOES.rustler.hp;
const DROVERS = FOES.drover.hp;
/** The hits of the Drovers' first two moves. */
const [STAMPEDE, TURNED] = [0, 1].map((i) => FOES.drover.cycle[i]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]!) as unknown as readonly [number, number];
const TOWN = FOES.company_town.hp;
/** The Town's first model as it builds it. */
const MODEL = FOES.company_town.data.town!.hp;
/** The house it throws at half its health. */
const HOUSE = FOES.company_town.data.throws!.hp;
/** The Town once it has paid for that model out of its own health. */
const TOWN_BUILT = TOWN - MODEL;

/** The hand that fells the Company Town or the Hangman Express: 5 energy with Second Wind's 2, 8 Heat, tripled twice, at 7 damage each. */
const KILLER: readonly DeckEntry[] = [deal("Wind", "blowdown"), deal("ShovelPlus", "coal_shovel", true), deal("BoilerPlus1", "runaway_boiler", true), deal("BoilerPlus2", "runaway_boiler", true), deal("BlastPlus", "firebox_blast", true)];
const kill = (target: string): Step[] => [play("Wind"), play("ShovelPlus"), play("BoilerPlus1"), play("BoilerPlus2"), play("BlastPlus", target)];

// ---- the fights the examples share ------------------------------------------------------------------------------------

/**
 * The Rustlers: the first climbs onto your back carriage with his first move, and the second hits you and climbs aboard a
 * turn later. Turn 1's hand is a Headbutt and four Braces; turn 2 draws the three Braces left from the reshuffle.
 */
function rustlers(): ExampleSetup {
  return at("a1_rustlers", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { Rustler: 1, Second: 2 }, { shuffles: [["Butt", ...braces(1, 4)], braces(2, 4)] });
}
/** Turn 1 in the Rustlers: a Brace played for 5, then the Headbutt laid on carriage 1 and a Brace on carriage 2. */
const rustlersTurn1: readonly Step[] = [play("Brace2"), end(["Butt", 1], ["Brace1", 2])];

/** The hit of one of a foe's moves. */
const hitOf = (m: { readonly does: readonly object[] } | undefined): number => m!.does.flatMap((d) => ("hit" in d ? [d.hit as number] : []))[0]!;
/** The Heelers' first bites: the second's at you, and the first's at the back carriage a turn later, 1 Strength on it. */
const [SNAP, NIP] = [hitOf(FOES.heeler.waits), hitOf(FOES.heeler.cycle[0]) + 1];
/** The second hits of the Hangman Express and of its Hook Car. */
const [STOKE, SWING] = [hitOf(FOES.hangman.cycle[1]), hitOf(FOES.hook_car.cycle[1])];
/** What the Inspector's second move takes with no Block, his first having made him 1 stronger. */
const IRON = FOES.brand_inspector.cycle[0]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]! + 1;
/**
 * The Brand Inspector, with a deck that reaches no reshuffle by turn 4: turn 1's hand is a Headbutt and four Braces,
 * turn 2's five Braces, turn 3's a Cowcatcher+ and four Braces. He stands on your front carriage with his first move,
 * burns you with his second (`IRON`), and brands the carriage he stands on for 16 with his third.
 */
function inspector(): ExampleSetup {
  return at("a1_inspector", [deal("Butt", "headbutt"), ...dealBraces(1, 9), deal("CowPlus", "cowcatcher", true), ...dealBraces(10, 18)], { Inspector: 1 });
}
/** The Inspector's fight up to turn 3, the brand on its way: the Headbutt laid on carriage 1, which he boards; then his iron taken bare. */
const toTheBrand: readonly Step[] = [
  end(["Butt", 1]),
  { expect: [boarded(1, true), sits(1, "boarder")] },
  end(),
  { expect: [{ check: "hp", is: 80 - IRON }, seen("named", [1])] },
];

/** The Hangman Express, and its Hook Car, whose first move hooks your back carriage and whose second swings at you. */
const HANGMAN = { Engine: 1, Hook: 2 } as const;

export const FOE_EXAMPLES: readonly ModuleExample[] = [
  // ---- train.sit-out, train.aim (promise 6) --------------------------------------------------------------------------
  {
    id: "boarder-sits",
    title: "The Rustler climbs onto your back carriage, and it sits out the next pass while the carriage ahead of it activates",
    teaches: [],
    setup: rustlers(),
    script: [
      ...rustlersTurn1,
      // As the turn ends the Headbutt hits for 2 and the Brace gives 2 Block. The Rustler boards carriage 2. This turn's
      // pass: carriage 1 activates and carriage 2 sits out, so no Block comes.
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
    title: "2 Drag: of three carriages, the back two sit out the pass and only carriage 1 activates",
    teaches: [],
    // The Rail Gang lays 1 Drag on its first and third moves. Nothing is played after turn 1, so the order of each
    // reshuffle changes nothing.
    setup: at("a2_gang", [deal("ButtA", "headbutt"), deal("Brace1", "brace"), deal("ButtB", "headbutt"), ...dealBraces(2, 3)], { Gang: 1 }),
    script: [
      end(["ButtA", 1], ["Brace1", 2], ["ButtB", 3]),
      { expect: [seen("drag", 1), sits(1, null), sits(2, null), sits(3, "drag"), { check: "block", is: 2 }] },
      end(),
      end(),
      { expect: [events("drag:1", ...fires("ButtA", 1, BUTT_CAR), "run:1"), seen("drag", 2), sits(1, null), sits(2, "drag"), sits(3, "drag"), { check: "block", is: 0 }] },
    ],
  },
  {
    id: "sight-moved",
    title: "Your carriages hit the Rustler with less health; you move your sight to the other, and from then on they hit that one",
    teaches: [],
    setup: at("a1_rustlers", [deal("Butt", "headbutt"), deal("Card", "headbutt"), ...dealBraces(1, 3)], { Rustler: 1, Second: 2 }),
    script: [
      play("Card", "Second"),
      end(["Butt", 1], ["Brace1", 2]),
      // The second has the less health by the Headbutt played: the carriage's hits, as the turn ended and in this pass, are his.
      { expect: [{ check: "enemyHp", enemy: "Rustler", is: RUSTLER }, { check: "enemyHp", enemy: "Second", is: RUSTLER - BUTT - 2 * BUTT_CAR }] },
      { act: { do: "hub", id: TRAIN, payload: "aim:1" } },
      { act: { do: "endTurn", payload: ":hb" } },
      { afterEnemyTurn: [{ check: "enemyHp", enemy: "Rustler", is: RUSTLER - BUTT_CAR }, { check: "enemyHp", enemy: "Second", is: RUSTLER - BUTT - 2 * BUTT_CAR }] },
    ],
  },
  {
    id: "aim-played",
    title: "Your carriage hits the Company Town's model, while a Headbutt you play at the Town hits the Town",
    teaches: [],
    // The Town's first move builds a model, which stands in its way.
    setup: at("a2_town", [deal("ButtA", "headbutt"), deal("ButtB", "headbutt"), ...dealBraces(1, 3)], { Town: 1, Model: 2 }, {
      shuffles: [["ButtA", "ButtB", ...braces(1, 3)], ["ButtB", ...braces(1, 3)]],
    }),
    script: [
      end(["ButtA", 1], ["Brace1", 2]),
      // The Brace at the back meets the Town's shells. As the turn ended the carriage hit the Town, the only foe, which then built a model out of its own health. The model
      // stands in the way now, and this pass hits it.
      { expect: [{ check: "enemyHp", enemy: "Town", is: TOWN_BUILT - BUTT_CAR }, { check: "enemyHp", enemy: "Model", is: MODEL - BUTT_CAR }] },
      play("ButtB", "Town"),
      { expect: [{ check: "enemyHp", enemy: "Town", is: TOWN_BUILT - BUTT_CAR - BUTT }, { check: "enemyHp", enemy: "Model", is: MODEL - BUTT_CAR }] },
    ],
  },

  // ---- train.foes ----------------------------------------------------------------------------------------------------
  {
    id: "ahead-lays-drag",
    title: "The Rail Gang lays 1 Drag with each Spike the Line, and the Drag adds up",
    teaches: [],
    // Spike the Line, then Sledgehammer, then round again. Nothing is played after turn 1, so the order of each reshuffle
    // changes nothing.
    setup: at("a2_gang", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { Gang: 1 }),
    script: [
      { expect: [seen("drag", 0)] },
      end(["Butt", 1]),
      // 1 Drag: the one carriage is the back one, so it sits out this pass.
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
    title: `A Heeler bites your back carriage: 5 of the bite's ${NIP} meet your Block, and the carriage is destroyed`,
    teaches: [],
    // Turn 1: the second Heeler snaps at you and the first catches up. Turn 2: the first, with 1 Strength by then, bites
    // the back carriage.
    setup: at("a1_heelers", [deal("Butt", "headbutt"), ...dealBraces(1, 9)], { HeelerA: 1, HeelerB: 2 }),
    script: [
      end(["Butt", 1]),
      { expect: [{ check: "hp", is: 80 - SNAP }, onFlatcar(1, "headbutt"), seen("named", [1])] },
      play("Brace5"),
      end(),
      // The bite meets the Brace's 5 Block, and what gets past falls on the carriage.
      { afterEnemyTurn: [{ check: "hp", is: 80 - SNAP }] },
      { expect: [events("loose:0@0/Butt", "run:0"), onFlatcar(1, null)] },
    ],
  },
  {
    id: "aboard-boards",
    title: "Two foes leap aboard at the back: the first stands on your back carriage, the second on the one nearest it",
    teaches: [],
    // The Coyotes' Leap Aboard boards your back carriage, or the one nearest it with no foe on it.
    setup: at("a3_coyotes", [deal("Butt", "headbutt"), ...dealBraces(1, 4)], { CoyoteA: 1, CoyoteB: 2 }, { shuffles: [["Butt", ...braces(1, 4)], braces(2, 4)] }),
    script: [
      end(["Butt", 1], ["Brace1", 2]),
      // Each stands on a carriage, so neither activates in this pass.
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
    title: "The Brand Inspector brands the carriage he stands on for 16, and 16 Block meets all of it: the carriage stays on and you lose nothing",
    teaches: [],
    setup: inspector(),
    script: [
      ...toTheBrand,
      // Cowcatcher+ and Brace: 16 Block.
      play("CowPlus"),
      play("Brace10"),
      { expect: [{ check: "block", is: 16 }] },
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 80 - IRON }, { check: "block", is: 0 }] },
      // He still stands on it, so it sits out this pass too.
      { expect: [events("run:0"), onFlatcar(1, "headbutt"), boarded(1, true)] },
    ],
  },
  {
    id: "hit-past",
    title: "The Brand Inspector brands the carriage he stands on for 16 against 5 Block: the carriage takes 10 of the 11 that get past and is destroyed, and you take 1",
    teaches: [],
    setup: inspector(),
    script: [
      ...toTheBrand,
      play("Brace10"),
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 79 - IRON }, { check: "pile", pile: "discard", is: [...braces(1, 10), "CowPlus", ...braces(11, 13), "Butt"] }] },
      // The carriage is empty, and he stands on none.
      { expect: [events("loose:0@0/Butt", "run:0"), onFlatcar(1, null), boarded(1, false)] },
    ],
  },

  // ---- train.leaves ----------------------------------------------------------------------------------------------------
  {
    id: "hook-takes-rear",
    title: "The Hook Car takes your back carriage and the Hangman Express gains 1 Strength for it; when the Hook Car falls, the card drops into your discard pile and the Strength goes",
    teaches: [],
    // Turn 1's hand: a Headbutt and four Braces; turn 2's: Coal Shovel+, Steam Hammer+ and three Braces.
    setup: at("a1_hangman", [deal("Butt", "headbutt"), ...dealBraces(1, 4), deal("ShovelPlus", "coal_shovel", true), deal("HammerPlus", "steam_hammer", true), ...dealBraces(5, 8)], HANGMAN),
    script: [
      play("Brace2"),
      end(["Butt", 1], ["Brace1", 2]),
      // The hook took the Brace from carriage 2. The Express has 1 Strength from its move and 1 for the card on the hook,
      // so its next hit shows 2 more beside the Hook Car's.
      {
        expect: [
          events(...couple(["Butt", 1], ["Brace1", 2]), ...fires("Butt", 1, BUTT_CAR), ...fires("Brace1", 2, 0), "hook:0@1/Brace1", ...fires("Butt", 1, BUTT_CAR), "run:1"),
          seen("hook", [KINDS.brace.name]),
          onFlatcar(2, null),
          onFlatcar(1, "headbutt"),
          { check: "status", unit: "Engine", status: "grit", is: 2 },
          { check: "incoming", is: STOKE + 2 + SWING },
        ],
      },
      play("ShovelPlus"),
      play("HammerPlus", "Hook"),
      // 35 fells the Hook Car, which the Headbutt had hit twice. The Brace drops into the discard pile as it falls, before
      // the Steam Hammer+ that felled it.
      {
        expect: [
          events("drop:1"),
          { check: "enemies", are: ["Engine"] },
          seen("hook", []),
          { check: "status", unit: "Engine", status: "grit", is: 1 },
          { check: "incoming", is: STOKE + 1 },
          { check: "pile", pile: "discard", is: ["Brace2", "Brace3", "Brace4", "ShovelPlus", "Brace1", "HammerPlus"] },
        ],
      },
    ],
  },

  // ---- train.smoke (promise 19) ----------------------------------------------------------------------------------------
  {
    id: "smoke-lifts",
    title: "A foe in the smoke: what it will do shows once a Headbutt hits it, next turn once your carriage does, and on a turn nothing hits it it stays hidden",
    teaches: [],
    // The Drovers: a hit, then 1 Drag and a hit. Turn 1's hand is two Headbutts and three Braces.
    setup: at("a3_drovers", [deal("ButtA", "headbutt"), deal("ButtB", "headbutt"), ...dealBraces(1, 13)], { Drovers: 1 }),
    script: [
      { expect: [{ check: "intent", actor: "Drovers", is: "none" }, { check: "incoming", is: 0 }] },
      play("ButtA", "Drovers"),
      { expect: [{ check: "incoming", is: STAMPEDE }] },
      end(["ButtB", 1]),
      // This pass the Headbutt carriage hits them first thing: their next hit shows, harder by the Strength of their first move.
      { expect: [{ check: "enemyHp", enemy: "Drovers", is: DROVERS - BUTT - 2 * BUTT_CAR }, { check: "incoming", is: TURNED + FOES.drover.cycle[0]!.grow! }] },
      end(),
      // 1 Drag: the one carriage sits out, nothing hits them this turn, and the smoke hides them again.
      { expect: [sits(1, "drag"), { check: "enemyHp", enemy: "Drovers", is: DROVERS - BUTT - 2 * BUTT_CAR }, { check: "intent", actor: "Drovers", is: "none" }, { check: "incoming", is: 0 }] },
    ],
  },

  // ---- train.end (promise 20) ------------------------------------------------------------------------------------------
  {
    id: "town-falls",
    title: "Firebox Blast+ fells the Company Town from over half its health: its model leaves with it, its house comes down all the same, and the fight is won once your train has run into it",
    teaches: [],
    // The Town builds a model with its first move, and turn 2's hand is `KILLER`. The house lands after turn 3's pass.
    setup: at("a2_town", [...dealBraces(1, 5), ...KILLER], { Town: 1, Model: 2, House: 3 }),
    script: [
      end(),
      { expect: [{ check: "enemies", are: ["Town", "Model"] }, { check: "enemyHp", enemy: "Model", is: MODEL }, seen("built", 1)] },
      ...kill("Town"),
      { expect: [events(`throw:${HOUSE}`, "sendOff:1"), { check: "enemies", are: ["House"] }] },
      end(),
      { expect: [{ check: "enemyHp", enemy: "House", is: HOUSE }] },
      end(),
      { expect: [{ check: "ended", result: "victory" }] },
    ],
  },
  {
    id: "cars-home",
    title: "The Hangman Express beaten, and the Hook Car leaves with it: the Headbutt coupled all fight and the Brace the hook took are both in your deck after it",
    teaches: [],
    setup: at("a1_hangman", [deal("Butt", "headbutt"), ...dealBraces(1, 4), ...KILLER], HANGMAN),
    script: [
      end(["Butt", 1], ["Brace1", 2]),
      { expect: [seen("hook", [KINDS.brace.name]), onFlatcar(1, "headbutt")] },
      ...kill("Engine"),
      { expect: [{ check: "ended", result: "victory" }, { check: "inDeck", card: "Butt", is: true }, { check: "inDeck", card: "Brace1", is: true }] },
    ],
  },
];
