// The cards' examples (unit examples-cards, A1): the hand and its piles, the kept cards, the first hand, the put-back,
// Hype, the big noise, the cards that pick their own thing, the hider, the count, and the mechanic's worked example.
// Owed, by id: hand-five, played-stays-out (the draw across a shuffle), kept-alone, first-hand, first-hand-shuffle (the
// first hand's rule across the fight's next shuffle), put-back, put-back-twice (played twice: the second put-back on top
// of the first, L26), hype-holds, megaphone-turn, reveal-spends, unboxing-floor, big-noise, big-noise-twice (played
// twice: a second big card beside the first), hundred-days, hundred-empty, last-one-in, hider-found, count-prize,
// worked-example (synthesis 11's fight as the pack plays it now; ask T7-example-stale). Which rule each plays and which
// promise each shows is bible/rules.json's.
//
// Each plays a room of the pack (content/fights.ts) on Regular through the real `step`, at the pack's numbers
// (content/things.ts: a hall moth's nerve and push are 8 and 4, a night guard's 14 and 5, a drain hands' 10 and 4).
// A deck is dealt in the order it is listed unless the example states its shuffle; a later shuffle is stated where the
// example reaches one. A thing's Fright is its nerve less the nerve it has left (`enemyHp`), so "G1 at 7" is nerve left 7
// of 14. Hype is the cage's to show once a card in the deck reads it, and the big noise while a card in hand reads it
// (mechanics/cage/words.ts `cageView`).

import type { Check, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import { ownStatus } from "../../../packages/core/src/index.ts";
import { ACT_ONE_THINGS } from "../content/act1/things.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { pieceCaseId } from "../content/fights.ts";
import { BAG, COUNTED } from "../content/keys.ts";
import { FREE_CARDS } from "../mechanics/cage/bag-words.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import { CAGE } from "../mechanics/types.ts";

/** A step of a module example. */
type Step = ExampleStep<MechCheck, MechAction>;

/** A deck card: its label and its kind, at its starting face. */
const card = (label: string, key: KindKey): DeckEntry => ({ label, card: kindId(key), upgraded: false });

/**
 * A kind's number for a word at its base face (a cage word's `n`, or its Block), or 0 where it has none, and its Loud:
 * A3 r1, the finds' numbers are their pool parts', so an example reads them from the card and says them in its title.
 */
const n = (k: KindKey, word: string): number => {
  for (const o of (KINDS[k] as Kind).base.ops) {
    if ("cage" in o && o.cage === word) return o.n;
    if ("block" in o && word === "block") return o.block;
  }
  return 0;
};
const loudOf = (k: KindKey): number => (KINDS[k] as Kind).base.loud;
/** Wait For It's Hype, and its Hype for a card left in the hand as the turn ends; Steel Bars' bars, now and next turn. */
const WAIT = n("wait_for_it", "hype");
const WAIT_LEFT = n("wait_for_it", "hypeByLeft");
const STEEL = n("steel_bars", "bars");

/** A room of the pack by its piece key (content/fights.ts `PIECES`), on Regular at 70 health, the deck dealt in its listed order. */
const room = (key: string, deck: readonly DeckEntry[], enemies: Readonly<Record<string, number>>, rest: Partial<ExampleSetup> = {}): ExampleSetup => ({
  case: pieceCaseId({ key }),
  difficulty: "regular",
  hp: 70,
  gold: 0,
  deck,
  relics: [],
  flags: [],
  shuffles: [deck.map((d) => d.label)],
  picks: [],
  enemies,
  ...rest,
});

const play = (label: string, target: string | null = null): Step => ({ act: { do: "play", card: label, target } });
const end = (payload = "press"): Step => ({ act: { do: "endTurn", payload } });
const choose = (label: string): Step => ({ act: { do: "choose", card: label } });
const expect = (...checks: (Check | MechCheck)[]): Step => ({ expect: checks });

/** What the cage shows at a path (its `observe`, `cageView`): `bars`, `push`, `hype`, `noise`, `picks.lockOne`, `things.0.fright`. */
const shown = (at: string, is: Json): MechCheck => ({ check: "observed", id: CAGE, at, is });
/** The cage's events of the last action, each `ev:n`, then `/Label` where it names its card. */
const said = (...are: string[]): MechCheck => ({ check: "events", id: CAGE, are });
/** Whether playing a card (on a thing, or on none) is legal now. */
const canPlay = (label: string, target: string | null, is: boolean): MechCheck => ({ check: "can", do: { do: "play", card: label, target }, is });
/** Nerve left on a thing: its nerve less its Fright (the panic past it is the cage's `things.<n>.panic`). */
const left = (enemy: string, is: number): Check => ({ check: "enemyHp", enemy, is });
const hand = (...is: string[]): Check => ({ check: "hand", is });
const pile = (which: "draw" | "discard" | "exhausted", ...is: string[]): Check => ({ check: "pile", pile: which, is });

// ---- the starter's cards, labelled ----------------------------------------------------------------------------------

const S = (n: number): DeckEntry => card(`Surprise${n}`, "surprise");
const B = (n: number): DeckEntry => card(`Bars${n}`, "put_up_bars");
const D = (n: number): DeckEntry => card(`Duck${n}`, "duck");
const HELLO = card("Hello", "hello");

/** The starter: four Surprise!, three Put Up Bars, two Duck and Hello, Everybody!, in this order. */
const STARTER: readonly DeckEntry[] = [S(1), S(2), S(3), S(4), B(1), B(2), B(3), D(1), D(2), HELLO];

/** Labels in a stated order, for a shuffle. */
const order = (...labels: string[]): string[] => labels;

// ---- cage.hand: five a turn, every card free, none played twice ------------------------------------------------------

const handFive: ModuleExample = {
  id: "hand-five",
  title: "He draws five, plays all five for nothing, and draws five again next turn; a card he has played cannot be played again that turn",
  teaches: [],
  setup: room("guards", STARTER, { G1: 1, G2: 2 }, {
    shuffles: [order("Surprise1", "Bars1", "Duck1", "Surprise2", "Hello", "Surprise3", "Bars2", "Duck2", "Surprise4", "Bars3")],
  }),
  script: [
    expect(hand("Surprise1", "Bars1", "Duck1", "Surprise2", "Hello"), { check: "energy", is: 0 }),
    // Surprise! frightens G1 5 and its Loud 1 lands on both: 6 and 1.
    play("Surprise1", "G1"),
    expect(left("G1", 8), left("G2", 13), canPlay("Surprise1", "G2", false)),
    play("Surprise2", "G2"),
    expect(left("G1", 7), left("G2", 7)),
    play("Bars1"),
    play("Duck1"),
    // Hello, Everybody! frightens every loose thing 2, and its Loud 2 lands on both.
    play("Hello"),
    expect(hand(), left("G1", 3), left("G2", 3), shown("bars", 6), { check: "block", is: 5 }),
    // The cage is empty, so its bars stay; both guards wind up.
    end(),
    expect({ check: "turn", is: 2 }, hand("Surprise3", "Bars2", "Duck2", "Surprise4", "Bars3"), { check: "hp", is: 70 }, shown("bars", 6)),
  ],
};

// The second shuffle is Give It Away's draw on the second turn: the first turn's five cards, in this order.
const playedStaysOut: ModuleExample = {
  id: "played-stays-out",
  title: "His draw pile runs out in the middle of a turn: Give It Away shuffles in only the cards of earlier turns, and the two he played this turn stay out",
  teaches: [],
  setup: room("guards", [S(1), S(2), S(3), B(1), B(2), B(3), D(1), D(2), HELLO, card("Give", "give_away")], { G1: 1, G2: 2 }, {
    shuffles: [
      order("Surprise1", "Bars1", "Duck1", "Surprise2", "Hello", "Surprise3", "Bars2", "Duck2", "Bars3", "Give"),
      order("Hello", "Duck1", "Surprise1", "Surprise2", "Bars1"),
    ],
  }),
  script: [
    play("Surprise1", "G1"),
    play("Surprise2", "G2"),
    play("Bars1"),
    play("Duck1"),
    end(),
    expect(hand("Surprise3", "Bars2", "Duck2", "Bars3", "Give"), pile("draw"), pile("discard", "Surprise1", "Surprise2", "Bars1", "Duck1", "Hello")),
    play("Surprise3", "G1"),
    play("Bars2"),
    // The draw pile is empty: the shuffle takes the first turn's five and leaves Surprise3 and Bars2 where they are.
    play("Give"),
    choose("Duck2"),
    expect(hand("Bars3", "Hello", "Duck1"), pile("discard", "Surprise3", "Bars2"), canPlay("Surprise3", "G2", false)),
    choose("Duck1"),
    expect(hand("Bars3", "Hello"), pile("draw", "Duck1", "Surprise1", "Surprise2", "Bars1"), pile("discard", "Surprise3", "Bars2", "Give")),
  ],
};

// ---- cage.kept: the three kept cards alone ---------------------------------------------------------------------------

const keptAlone: ModuleExample = {
  id: "kept-alone",
  title: "A deck of only the three kept cards, one of each, cages a Hall Moth: Hello, Everybody! frightens it, Put Up Bars holds it, and Duck guards him while it comes",
  teaches: [],
  // The Tenant's one Hall Moth (nerve 8, push 4; content/act1). A4 r1 (the integrator, 2026-12-19): the probe's Padded
  // Cell held one Drain Hands, and the act's Padded Cell now holds the thing in the wall its story names.
  setup: room("tenant", [HELLO, B(1), D(1)], { M: 1 }, {
    shuffles: [order("Hello", "Bars1", "Duck1"), order("Hello", "Bars1", "Duck1")],
  }),
  script: [
    expect(hand("Hello", "Bars1", "Duck1")),
    play("Hello"),
    play("Bars1"),
    play("Duck1"),
    expect(left("M", 4), shown("bars", 6)),
    // Batter hits 4 into 5 Block; the empty cage keeps its bars.
    end(),
    expect({ check: "hp", is: 70 }),
    // Hello takes it to its nerve: it runs in, pushing 4, under 12 bars.
    play("Hello"),
    expect(shown("things.0.inCage", true), shown("push", 4)),
    play("Duck1"),
    play("Bars1"),
    expect(shown("bars", 12)),
    end(),
    expect({ check: "ended", result: "victory" }),
  ],
};

// ---- cage.first-hand: a quiet Block card in the first hand -----------------------------------------------------------

const firstHand: ModuleExample = {
  id: "first-hand",
  title: "The shuffle puts no Duck in the top five: the first Duck below them moves up to be the hand's fifth card, and every card between moves down one",
  teaches: [],
  setup: room("tenant", STARTER, { M: 1 }, {
    shuffles: [order("Surprise1", "Surprise2", "Hello", "Bars1", "Surprise3", "Bars2", "Duck1", "Surprise4", "Bars3", "Duck2")],
  }),
  script: [expect(hand("Surprise1", "Surprise2", "Hello", "Bars1", "Duck1"), pile("draw", "Surprise3", "Bars2", "Surprise4", "Bars3", "Duck2"))],
};

const firstHandShuffle: ModuleExample = {
  id: "first-hand-shuffle",
  title: "Only the fight's first hand is given a Duck: the third turn's hand, from the next shuffle, holds none",
  teaches: [],
  setup: room("tenant", STARTER, { M: 1 }, {
    shuffles: [
      order("Surprise1", "Surprise2", "Hello", "Bars1", "Surprise3", "Bars2", "Duck1", "Surprise4", "Bars3", "Duck2"),
      order("Surprise1", "Surprise2", "Surprise3", "Hello", "Bars1", "Duck1", "Bars2", "Surprise4", "Bars3", "Duck2"),
    ],
  }),
  script: [
    expect(hand("Surprise1", "Surprise2", "Hello", "Bars1", "Duck1")),
    play("Duck1"),
    end(),
    expect(hand("Surprise3", "Bars2", "Surprise4", "Bars3", "Duck2")),
    play("Duck2"),
    end(),
    expect({ check: "turn", is: 3 }, hand("Surprise1", "Surprise2", "Surprise3", "Hello", "Bars1"), pile("draw", "Duck1", "Bars2", "Surprise4", "Bars3", "Duck2")),
  ],
};

// ---- cage.put-back ---------------------------------------------------------------------------------------------------

const putBack: ModuleExample = {
  id: "put-back",
  title: "Give It Away draws two, and he puts Hello, Everybody! back: it is the top of his draw pile, and the first card of his next hand",
  teaches: [],
  setup: room("guards", [card("Give", "give_away"), S(1), B(1), D(1), S(2), HELLO, S(3), B(2), D(2), B(3)], { G1: 1, G2: 2 }, {
    shuffles: [
      order("Give", "Surprise1", "Bars1", "Duck1", "Surprise2", "Hello", "Surprise3", "Bars2", "Duck2", "Bars3"),
      order("Give", "Surprise1", "Surprise3", "Bars1", "Duck1"),
    ],
  }),
  script: [
    expect(hand("Give", "Surprise1", "Bars1", "Duck1", "Surprise2")),
    play("Give"),
    // The card he gives away is used up; then the two it draws are in hand.
    choose("Surprise2"),
    // The put-back waits: no card can be played until it is chosen.
    expect(hand("Surprise1", "Bars1", "Duck1", "Hello", "Surprise3"), canPlay("Surprise1", "G1", false), { check: "can", do: { do: "choose", card: "Hello" }, is: true }),
    choose("Hello"),
    expect(hand("Surprise1", "Bars1", "Duck1", "Surprise3"), pile("draw", "Hello", "Bars2", "Duck2", "Bars3"), canPlay("Surprise1", "G1", true)),
    play("Duck1"),
    end(),
    expect(hand("Hello", "Bars2", "Duck2", "Bars3", "Give")),
  ],
};

// L26: deck manipulation used twice is worth more than once. A card's draw takes from below the cards put back
// (mechanics/cage/port.ts `drawBelowPutBack`), so the second Give It Away draws two new cards, as the first did,
// and its put-back goes on top of the first's.
const putBackTwice: ModuleExample = {
  id: "put-back-twice",
  title: "Two Give It Away in one turn: each draws two new cards, the card the second puts back goes on top of the first one's, and the next hand opens on both",
  teaches: [],
  setup: room("guards", [card("Give1", "give_away"), card("Give2", "give_away"), S(1), B(1), D(1), HELLO, S(2), S(3), B(2), D(2)], { G1: 1, G2: 2 }, {
    shuffles: [
      order("Give1", "Give2", "Surprise1", "Bars1", "Duck1", "Hello", "Surprise2", "Surprise3", "Bars2", "Duck2"),
      order("Surprise2", "Surprise3", "Duck1", "Give1", "Give2"),
    ],
  }),
  script: [
    play("Give1"),
    choose("Surprise1"),
    expect(hand("Give2", "Bars1", "Duck1", "Hello", "Surprise2")),
    choose("Hello"),
    expect(pile("draw", "Hello", "Surprise3", "Bars2", "Duck2")),
    // Drawn from below Hello: two new cards, as the first drew.
    play("Give2"),
    choose("Bars1"),
    expect(hand("Duck1", "Surprise2", "Surprise3", "Bars2"), pile("draw", "Hello", "Duck2")),
    choose("Bars2"),
    expect(pile("draw", "Bars2", "Hello", "Duck2"), pile("discard", "Give1", "Give2")),
    play("Duck1"),
    end(),
    expect({ check: "turn", is: 2 }, hand("Bars2", "Hello", "Duck2", "Surprise2", "Surprise3")),
  ],
};

// ---- cage.hype: Hype is his, read by the cards that name it -------------------------------------------------------

const W = (n: number): DeckEntry => card(`Wait${n}`, "wait_for_it");

const hypeHolds: ModuleExample = {
  id: "hype-holds",
  title: `Two Wait For It make Hype ${2 * WAIT}: Surprise! still frightens 5, and the Hype is still ${2 * WAIT} after two of the guards' turns`,
  teaches: [],
  setup: room("guards", [W(1), W(2), S(1), B(1), D(1), S(2), S(3), B(2), D(2), card("Unboxing", "unboxing")], { G1: 1, G2: 2 }),
  script: [
    expect(shown("hype", 0)),
    play("Wait1"),
    play("Wait2"),
    expect(shown("hype", 2 * WAIT)),
    play("Surprise1", "G1"),
    expect(left("G1", 8), left("G2", 13), shown("hype", 2 * WAIT)),
    play("Duck1"),
    play("Bars1"),
    // Both guards wind up. No card is left in his hand, so Wait For It adds nothing as the turn ends.
    end(),
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, shown("hype", 2 * WAIT)),
    play("Duck2"),
    // Two blows of 15, 30 into 5 Block. Nothing has run in, so nobody cuts a bar.
    end(),
    expect({ check: "turn", is: 3 }, { check: "hp", is: 45 }, shown("bars", 6), shown("hype", 2 * WAIT)),
  ],
};

const megaphoneTurn: ModuleExample = {
  id: "megaphone-turn",
  title: `Megaphone at Hype ${2 * WAIT}: Surprise! on a guard frightens it ${2 * WAIT} more and Put Up Bars nothing more; next turn Surprise! is 5 again, and Megaphone is in the discard pile, not used up`,
  teaches: [],
  // A3 r1: Megaphone draws a card (its floor, the fixer's F2), Bars1; the discard's shuffle into the next hand stated.
  setup: room("guards", [W(1), W(2), card("Megaphone", "megaphone"), S(1), D(1), B(1), S(2), D(2), B(2), S(3)], { G1: 1, G2: 2 }, {
    shuffles: [order("Wait1", "Wait2", "Megaphone", "Surprise1", "Duck1", "Bars1", "Surprise2", "Duck2", "Bars2", "Surprise3"), order("Bars1", "Wait1", "Wait2", "Megaphone", "Surprise1")],
  }),
  script: [
    play("Wait1"),
    play("Wait2"),
    // Its Loud lands on both guards.
    play("Megaphone"),
    expect(shown("turn", ["each card you aim at a thing frightens it by your Hype too", `as your turn ends, gain ${2 * WAIT_LEFT} Hype for each card left in your hand, and next turn they come back, besides your five`]), left("G1", 14 - loudOf("megaphone")), left("G2", 14 - loudOf("megaphone"))),
    // Its Hype, then Surprise!'s 5, then its Loud 1.
    play("Surprise1", "G1"),
    expect(left("G1", 14 - loudOf("megaphone") - 2 * WAIT - 6), left("G2", 13 - loudOf("megaphone")), said(`megaphoneHit:${2 * WAIT}/Surprise1`)),
    play("Bars1"),
    expect(left("G1", 14 - loudOf("megaphone") - 2 * WAIT - 6), left("G2", 13 - loudOf("megaphone")), shown("bars", 6)),
    // Duck is left in his hand: each Wait For It pays for it as the turn ends, and it comes back beside the next five.
    end(),
    expect({ check: "turn", is: 2 }, shown("turn", []), shown("hype", 2 * WAIT + 2 * WAIT_LEFT), pile("exhausted"), hand("Duck1", "Surprise2", "Duck2", "Bars2", "Surprise3", "Bars1")),
    // No Megaphone this turn: Surprise! is 5 and its Loud 1.
    play("Surprise3", "G2"),
    expect(left("G2", 13 - loudOf("megaphone") - 6), left("G1", Math.max(0, 14 - loudOf("megaphone") - 2 * WAIT - 6 - 1))),
  ],
};

const revealSpends: ModuleExample = {
  id: "reveal-spends",
  title: `The Big Reveal at Hype ${WAIT} spends all ${WAIT} and frightens each guard ${n("big_reveal", "scareLoose") + WAIT * n("big_reveal", "reveal")}; the Hype is 0, and stays 0`,
  teaches: [],
  // A3 r1: one Wait For It, so its floor and its read leave the guards short of their nerve.
  setup: room("guards", [W(1), card("Reveal", "big_reveal"), B(1), D(1), S(1), W(2), S(2), B(2), D(2), S(3)], { G1: 1, G2: 2 }),
  script: [
    play("Wait1"),
    expect(shown("hype", WAIT)),
    play("Reveal"),
    expect(
      shown("hype", 0),
      left("G1", 14 - n("big_reveal", "scareLoose") - WAIT * n("big_reveal", "reveal") - loudOf("big_reveal")),
      left("G2", 14 - n("big_reveal", "scareLoose") - WAIT * n("big_reveal", "reveal") - loudOf("big_reveal")),
      said(`hypeSpent:${WAIT}/Reveal`),
    ),
    // The rest of the hand played, so Wait For It finds no card left in it.
    play("Duck1"),
    play("Bars1"),
    play("Surprise1", "G1"),
    end(),
    expect({ check: "turn", is: 2 }, shown("hype", 0)),
  ],
};

/**
 * The nerve of SCP-1048 and of the bear it has built: Bear Hugs, a Hard room the map deals. Until 2026-12-22 the two
 * examples with one big thing played A Thousand Eyes, which no map has dealt since the Hard rooms became the famous ones
 * (LN703).
 */
const BUILDER = ACT_ONE_THINGS.scp_1048.nerve, LITTLE = ACT_ONE_THINGS.bear.nerve;

const unboxingFloor: ModuleExample = {
  id: "unboxing-floor",
  title: `The Unboxing at Hype 0 still frightens SCP-1048 ${n("unboxing", "scare")}; at Hype ${WAIT} it frightens it ${n("unboxing", "scare") + WAIT * n("unboxing", "scareByHype")}, and the Hype stays ${WAIT}`,
  teaches: [],
  setup: room("room_1048", [card("Unboxing1", "unboxing"), W(1), card("Unboxing2", "unboxing"), B(1), S(1), W(2), S(2), D(1), D(2), B(2)], { Builder: 1, Bear: 2 }),
  script: [
    // Its floor, then its Loud on both; it says it read no Hype.
    play("Unboxing1", "Builder"),
    expect(left("Builder", BUILDER - n("unboxing", "scare") - loudOf("unboxing")), left("Bear", LITTLE - loudOf("unboxing")), said("idle:4/Unboxing1")),
    play("Wait1"),
    // Its floor, and its read for each Hype, then its Loud.
    play("Unboxing2", "Builder"),
    expect(left("Builder", BUILDER - 2 * n("unboxing", "scare") - WAIT * n("unboxing", "scareByHype") - 2 * loudOf("unboxing")), left("Bear", LITTLE - 2 * loudOf("unboxing")), shown("hype", WAIT)),
  ],
};

// ---- cage.big-noise: the Loud of the turn's big cards ------------------------------------------------------------

/** Jump Scare on a thing (its Fright, splash and Loud), beside it (its splash and Loud); Wall of Sound after it. */
const JUMP_BESIDE = n("jump_scare", "scareLoose") + loudOf("jump_scare");
const JUMP = n("jump_scare", "scare") + JUMP_BESIDE;
const WALL = n("wall_of_sound", "bars") + n("wall_of_sound", "barsByNoise") * loudOf("jump_scare");

const bigNoise: ModuleExample = {
  id: "big-noise",
  title: `Surprise! (Loud 1) makes no big noise; Jump Scare (Loud ${loudOf("jump_scare")}) makes ${loudOf("jump_scare")}, and Wall of Sound puts up ${n("wall_of_sound", "bars")} bars and ${n("wall_of_sound", "barsByNoise")} for each point, ${WALL}; next turn the big noise is 0`,
  teaches: [],
  setup: room("room_1048", [S(1), card("Jump", "jump_scare"), card("Wall1", "wall_of_sound"), B(1), D(1), card("Wall2", "wall_of_sound"), S(2), D(2), B(2), S(3)], { Builder: 1, Bear: 2 }),
  script: [
    expect(shown("noise", 0)),
    play("Surprise1", "Builder"),
    expect(shown("noise", 0), left("Builder", BUILDER - 6), left("Bear", LITTLE - 1)),
    play("Jump", "Builder"),
    expect(shown("noise", loudOf("jump_scare")), left("Builder", BUILDER - 6 - JUMP), left("Bear", LITTLE - 1 - JUMP_BESIDE)),
    play("Wall1"),
    expect(shown("bars", WALL)),
    play("Duck1"),
    // SCP-1048 builds another bear, and the first one's Squeeze 3 stops at 5 Block; the empty cage keeps its bars.
    end(),
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, shown("noise", 0), shown("bars", WALL)),
  ],
};

/** A Floodlight Moth's nerve (content/act3/things.ts): the three at the Yard's floodlights. */
const BIG_MOTH = ACT_THREE_THINGS.big_moth.nerve;

const bigNoiseTwice: ModuleExample = {
  id: "big-noise-twice",
  title: `A second big card beside the first: Jump Scare makes the big noise ${loudOf("jump_scare")}, and Wall of Sound reads it for ${n("wall_of_sound", "barsByNoise") * loudOf("jump_scare")} more bars; Hype Man makes it ${loudOf("jump_scare") + loudOf("hype_man")}, and the next Wall of Sound reads it for ${n("wall_of_sound", "barsByNoise") * (loudOf("jump_scare") + loudOf("hype_man"))}`,
  teaches: [],
  // A3 r1: on two big things, whom two big cards and Jump Scare's splash do not run in. A4 r1 (the integrator,
  // 2026-12-19): the probe's pair of Rat Swarms (nerve 19) is the Same Thing twice in the act's Side by Side, which they
  // would run in. 2026-12-22: two of the Yard's three Floodlight Moths, since an Office Security's net takes the fifth card.
  setup: room("a3_floodlights", [card("Jump", "jump_scare"), card("HypeMan", "hype_man"), card("Wall1", "wall_of_sound"), card("Wall2", "wall_of_sound"), D(1), S(1), S(2), B(1), B(2), D(2)], { Moth1: 1, Moth2: 2, Moth3: 3 }, { act: 3 }),
  script: [
    play("Jump", "Moth1"),
    expect(shown("noise", loudOf("jump_scare")), left("Moth1", BIG_MOTH - n("jump_scare", "scare") - JUMP_BESIDE), left("Moth2", BIG_MOTH - JUMP_BESIDE)),
    play("Wall1"),
    expect(shown("bars", WALL)),
    play("HypeMan"),
    expect(shown("noise", loudOf("jump_scare") + loudOf("hype_man")), left("Moth1", BIG_MOTH - n("jump_scare", "scare") - JUMP_BESIDE - loudOf("hype_man")), left("Moth2", BIG_MOTH - JUMP_BESIDE - loudOf("hype_man"))),
    play("Wall2"),
    expect(shown("bars", WALL + n("wall_of_sound", "bars") + n("wall_of_sound", "barsByNoise") * (loudOf("jump_scare") + loudOf("hype_man")))),
  ],
};

// ---- cage.picks: the cards that take a thing you do not aim them at ------------------------------------------------

const LO = (n: number): DeckEntry => card(`LightsOut${n}`, "lights_out");

const hundredDays: ModuleExample = {
  id: "hundred-days",
  title: "Two chairs and a night guard in a cage 5 bars short: A Hundred Days shuts the guard, the hardest pusher, in a cell of its own for a hundred days, and the 6 bars stay up",
  teaches: [],
  setup: room("chairs", [LO(1), LO(2), card("Hundred", "hundred_days"), B(1), S(1), S(2), S(3), B(2), B(3)], { C1: 1, C2: 2, G: 3 }),
  script: [
    // Loud 5 twice: each chair takes 8 of its 10, and the 4 they roll on bring the guard to 14 of 14 (foes/chair.ts).
    play("LightsOut1"),
    play("LightsOut2"),
    // Up after they are in, so the guard has cut none.
    play("Bars1"),
    expect(shown("things.0.inCage", true), shown("things.1.inCage", true), shown("things.2.inCage", true)),
    expect(shown("push", 11), shown("bars", 6), shown("picks.lockOne", 3)),
    play("Hundred"),
    expect(
      said("locked:100/Hundred"),
      { check: "enemies", are: ["C1", "C2"] },
      shown("cells", 1),
      shown("bars", 6),
      shown("push", 6),
      pile("exhausted", "Hundred"),
    ),
  ],
};

const hundredEmpty: ModuleExample = {
  id: "hundred-empty",
  title: "With the cage empty, A Hundred Days cannot be played; once Jump Scare runs a guard in, it can, and it shuts that guard in alone",
  teaches: [],
  setup: room("guards", [card("Hundred", "hundred_days"), card("Jump", "jump_scare"), S(1), B(1), D(1), S(2), S(3), B(2), D(2), B(3)], { G1: 1, G2: 2 }),
  script: [
    expect(canPlay("Hundred", null, false), { check: "canPlay", card: "Hundred", is: false }),
    // 12 and its Loud 3: G1 15 of 14, so it runs in.
    play("Jump", "G1"),
    expect(shown("things.0.inCage", true), canPlay("Hundred", null, true)),
    play("Hundred"),
    expect({ check: "enemies", are: ["G2"] }, shown("cells", 1), pile("exhausted", "Hundred")),
  ],
};

const lastOneIn: ModuleExample = {
  id: "last-one-in",
  title: "Surprise! can go on any loose thing; Last One In cannot be played until a thing is at half its nerve, and then it takes the one of those with the most nerve: the guard, not the chairs",
  teaches: [],
  setup: room("chairs", [card("Last", "last_one"), LO(1), S(1), B(1), D(1), S(2), S(3), B(2), D(2), B(3)], { C1: 1, C2: 2, G: 3 }),
  script: [
    expect(canPlay("Surprise1", "C1", true), canPlay("Surprise1", "C2", true), canPlay("Surprise1", "G", true), canPlay("Last", null, false), shown("picks.runNow", null)),
    // Loud 5: each chair 5 of 8, past half; the guard 5 of 14, short of half.
    play("LightsOut1"),
    expect(canPlay("Last", null, true), shown("picks.runNow", 1)),
    // 5 and its Loud 1: the guard 11 of 14, and it has the most nerve of the three.
    play("Surprise1", "G"),
    expect(shown("picks.runNow", 3)),
    // Quiet: it runs in at exactly its nerve, and the chairs hear nothing.
    play("Last"),
    expect(shown("things.2.inCage", true), shown("things.2.panic", 0), shown("things.0.inCage", false), shown("things.1.inCage", false), left("C1", 2), left("C2", 2)),
  ],
};

// ---- cage.hider -----------------------------------------------------------------------------------------------------

const hiderFound: ModuleExample = {
  id: "hider-found",
  title: "The coat rack hides among the coats: the Loud of Surprise! on it does not find it, Selfie aimed at it shows its intent, and it stays shown",
  teaches: [],
  // The rack's chair stands behind the coats' two moths (content/act1), so it comes onto the board third.
  setup: room("coat_rack", [S(1), card("Selfie", "selfie"), B(1), D(1), S(2), S(3), B(2), D(2), S(4), B(3)], { M1: 1, M2: 2, C: 3 }),
  script: [
    expect({ check: "intent", actor: "C", is: "none" }, { check: "intent", actor: "M1", is: "Batter 4" }),
    play("Surprise1", "M1"),
    expect(left("C", 7), { check: "intent", actor: "C", is: "none" }),
    play("Selfie", "C"),
    expect(said("found:0/Selfie"), left("C", 3), { check: "intent", actor: "C", is: "Roll Back: winds up, and hits for 5 next turn" }),
    play("Duck1"),
    end(),
    // A3 r1 (B6): Selfie's Starstruck lasts until the rack is caged, so its next move is a quarter softer.
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "C", is: "Roll Into 3" }),
  ],
};

const windsUp: ModuleExample = {
  id: "winds-up",
  title: "Of three moths one hits on turn one and two wind up for 10 each: that turn they hit nobody, and the next they hit for the 10 they said",
  teaches: [],
  setup: room("moths", [D(1), B(1), D(2), B(2), D(3), S(1), S(2), S(3), S(4), B(3)], { M1: 1, M2: 2, M3: 3 }),
  script: [
    expect({ check: "intent", actor: "M1", is: "Batter 4" }, { check: "intent", actor: "M2", is: "Circle the Light: winds up, and hits for 10 next turn" }, { check: "incoming", is: 4 }),
    end(),
    expect({ check: "hp", is: 66 }, { check: "intent", actor: "M1", is: "Dive at the Light 6" }, { check: "intent", actor: "M2", is: "Drop from the Ceiling 10" }, { check: "incoming", is: 26 }),
    end(),
    // From here each keeps its own order.
    expect({ check: "hp", is: 40 }, { check: "intent", actor: "M1", is: "Batter 4" }, { check: "intent", actor: "M2", is: "Batter 4" }),
  ],
};

// ---- cage.count -----------------------------------------------------------------------------------------------------

const countPrize: ModuleExample = {
  id: "count-prize",
  title: "A prize takes the Grey Man's first move, and he still counts it: next turn he hits 1 harder, and the turn after 2 harder",
  teaches: [],
  setup: room("boss", [card("Prize", "prize"), D(1), B(1), S(1), S(2), D(2), B(2), S(3), S(4), B(3)], { K: 1 }),
  script: [
    expect({ check: "intent", actor: "K", is: "Don't Mind Me 6" }, { check: "status", unit: "K", status: COUNTED, is: 0 }),
    play("Prize", "K"),
    expect(said("prized:0/Prize"), pile("exhausted", "Prize")),
    play("Duck1"),
    // He loses his move.
    end(),
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, { check: "status", unit: "K", status: COUNTED, is: 1 }, { check: "intent", actor: "K", is: "Slip Past 9" }),
    play("Duck2"),
    end(),
    expect({ check: "turn", is: 3 }, { check: "status", unit: "K", status: COUNTED, is: 2 }, { check: "intent", actor: "K", is: "Grey Hands 6x2" }),
  ],
};

// ---- cage.still and cage.shy (A4 r3, the act-one author; LN703: each famous SCP keeps what it is known for) ----------

const stillWatched: ModuleExample = {
  id: "still-watched",
  title: "SCP-173 cannot move while you look at it: Surprise! aimed at it holds back its Snap, Duck played after gives it back, and Surprise! played last holds it for the turn",
  teaches: [],
  setup: room("room_173", [D(1), D(2), D(3), B(1), B(2), S(1), D(4), S(2), B(3), HELLO], { S: 1, M1: 2, M2: 3, M3: 4 }),
  script: [
    // Turn one is the moths': two Batters of 4 into 15 Block, and the third winds up.
    expect({ check: "intent", actor: "S", is: "Stand in the Light: winds up, and hits for 14 next turn" }),
    play("Duck1"),
    play("Duck2"),
    play("Duck3"),
    end(),
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, { check: "intent", actor: "S", is: "Snap 14" }),
    play("Surprise1", "S"),
    expect(said("watched:0/Surprise1"), { check: "intent", actor: "S", is: "Hesitate" }),
    play("Duck4"),
    expect({ check: "intent", actor: "S", is: "Snap 14" }),
    play("Surprise2", "S"),
    end(),
    // Its move is gone. Two moths hit for 6 and the third for the 10 it wound up, and 5 Block met them.
    expect({ check: "turn", is: 3 }, { check: "hp", is: 53 }, { check: "intent", actor: "S", is: "Scrape Closer 6" }),
  ],
};

const shyFaced: ModuleExample = {
  id: "shy-faced",
  title: "SCP-096 saw you look: Surprise! aimed at it makes every hit it makes 2 harder, and Surprise! aimed at the guard beside it does not",
  teaches: [],
  setup: room("room_096", [S(1), S(2), D(1), B(1), B(2), S(3), D(2), B(3), S(4), HELLO], { Y: 1, G: 2 }),
  script: [
    expect({ check: "intent", actor: "Y", is: "Sob 4" }, { check: "status", unit: "Y", status: COUNTED, is: 0 }),
    play("Surprise1", "Y"),
    expect(said("faced:2/Surprise1"), { check: "status", unit: "Y", status: COUNTED, is: 2 }, { check: "intent", actor: "Y", is: "Sob 6" }),
    play("Surprise2", "G"),
    expect({ check: "status", unit: "Y", status: COUNTED, is: 2 }),
  ],
};

// 2026-12-22 (the cards round): a card that acts on its thing more than once is that many cards aimed at it.
const hitsAimed: ModuleExample = {
  id: "hits-aimed",
  title: "Peekaboo acts on SCP-096 three times, and each counts as a card aimed at it: its hits are 6 harder, Jittery answers the second and the third, and Got You Again counts all three",
  teaches: [],
  setup: room("room_096", [card("Peek", "peekaboo"), card("Again", "got_you"), D(1), B(1), B(2), S(1), D(2), B(3), S(2), HELLO], { Y: 1, G: 2 }),
  script: [
    // 1; then its 1 Jittery and 1; then its 2 Jittery and 1.
    play("Peek", "Y"),
    expect(shown("things.0.fright", 6), { check: "status", unit: "Y", status: COUNTED, is: 6 }, { check: "intent", actor: "Y", is: "Sob 10" }),
    // Its 3 Jittery, 4, 4 for each of the three, and its Loud 1.
    play("Again", "Y"),
    expect(shown("things.0.fright", 6 + 3 + 4 + 12 + 1), { check: "status", unit: "Y", status: COUNTED, is: 8 }),
  ],
};

// ---- cage.field: the antimemetic field (A4 r3, the integrator, 2026-12-21; LN701, LN741) ---------------------------

const fieldGrey: ModuleExample = {
  id: "field-grey",
  title: "The Grey Man's field: the first card of a turn takes nothing from the hand, the second takes a random card once it is done, the third nothing, and the next turn counts from one again",
  teaches: [],
  setup: room("boss", [B(1), B(2), D(1), S(1), S(2), B(3), S(3), D(2), S(4), HELLO], { K: 1 }),
  script: [
    expect(hand("Bars1", "Bars2", "Duck1", "Surprise1", "Surprise2")),
    play("Bars1"),
    expect(said("barsUp:6/Bars1"), hand("Bars2", "Duck1", "Surprise1", "Surprise2"), pile("discard", "Bars1")),
    // The second card: once its bars are up, the field takes Surprise! (the example's seed rolls it).
    play("Bars2"),
    expect(said("barsUp:6/Bars2", "field:1/Surprise2"), hand("Duck1", "Surprise1"), pile("discard", "Bars1", "Surprise2", "Bars2")),
    play("Duck1"),
    expect(hand("Surprise1")),
    end(),
    // Turn 2 counts from one: its first card takes nothing.
    expect({ check: "turn", is: 2 }, hand("Bars3", "Surprise3", "Duck2", "Surprise4", "Hello")),
    play("Bars3"),
    expect(said("barsUp:6/Bars3"), hand("Surprise3", "Duck2", "Surprise4", "Hello")),
  ],
};

// ---- cage.bag: the last boss counts the deck -----------------------------------------------------------------------------

/** Three cards more than he lets in free. */
const FULL_BAG: readonly DeckEntry[] = Array.from({ length: FREE_CARDS + 3 }, (_, i) => D(i + 1));
const AFTER_YOU = ACT_THREE_THINGS.gate_one.moves[0].hit;

const bagChecked: ModuleExample = {
  id: "bag-checked",
  title: `The last boss counts a deck of ${FREE_CARDS + 3} as it comes in: three over, so its first hit of ${AFTER_YOU} lands for ${AFTER_YOU + 3}`,
  teaches: [],
  setup: room("a3_gate", FULL_BAG, { B: 1 }, { act: 3 }),
  script: [
    expect({ check: "status", unit: "B", status: ownStatus(BAG), is: 3 }),
    end(),
    expect({ check: "hp", is: 70 - AFTER_YOU - 3 }, { check: "status", unit: "B", status: ownStatus(BAG), is: 3 }),
  ],
};

// ---- cage.out: a thing that gets out without a burst ---------------------------------------------------------------------

const slipsOut: ModuleExample = {
  id: "slips-out",
  title: "A Shutter Crawler slips out of a door with 9 bars to spare: it is loose at half its nerve with no panic and not Cornered, and makes its move with the others",
  teaches: [],
  setup: room("a3_dock", [card("Jump", "jump_scare"), S(1), B(1), B(2), B(3), S(2), S(3), S(4), HELLO, S(5)], { C1: 1, C2: 2, C3: 3 }, { act: 3 }),
  script: [
    play("Jump", "C1"),
    play("Surprise1", "C1"),
    play("Bars1"),
    play("Bars2"),
    play("Bars3"),
    // Its nerve is 16 and its push 4: 5 panic makes that 9, and 18 bars hold it with 9 to spare.
    expect(shown("things.0.panic", 5), shown("push", 9), shown("bars", 18), shown("door.press", "shut")),
    end(),
    expect(shown("cells", 0), shown("bars", 0), shown("things.0.inCage", false), shown("things.0.panic", 0), shown("things.0.out", 0), left("C1", 8), { check: "hp", is: 65 }),
  ],
};

// ---- the worked example (synthesis 11; cage.door, cage.field) -------------------------------------------------------

// The room and the deck of synthesis 11: the boss (nerve 68, push 23, Keter, counts 1, the field of every second card),
// alone since 2026-12-22 (two hall moths stood with him); the starter and four finds, fourteen cards, 70 health, on
// Regular. The line is the careful player's (sim `--bot p4`) on the example's seed, every turn of it. The first two
// shuffles are the ones dev seed 1,000,024 rolled (A1 r1); the third is the one the example's seed rolls for the cards
// this line leaves, stated. Synthesis 11 prints this fight.
const FINDS: readonly DeckEntry[] = [card("FoundYou", "found_you"), card("Steel", "steel_bars"), card("TurnItUp", "turn_it_up"), card("Unboxing", "unboxing")];

const workedExample: ModuleExample = {
  id: "worked-example",
  title: "The Grey Man, with the starter and four finds, under his field: the bars go up while the cage is empty, he runs in on turn 5, and Steel Bars and two Ducks bring his push under them, at 41 health of 70",
  teaches: [],
  setup: room("boss", [...STARTER, ...FINDS], { K: 1 }, {
    shuffles: [
      order("Bars3", "Surprise4", "Bars2", "Steel", "Unboxing", "TurnItUp", "Duck1", "Duck2", "Bars1", "FoundYou", "Surprise2", "Hello", "Surprise3", "Surprise1"),
      order("Bars3", "Bars1", "TurnItUp", "Bars2", "FoundYou", "Duck1", "Steel", "Surprise4", "Unboxing", "Duck2"),
      order("Steel", "Duck1", "Bars2", "Bars1", "Surprise1", "Bars3", "Surprise2", "Hello", "Surprise3", "TurnItUp", "FoundYou"),
    ],
    // The field's pick on turn 5, a place in the hand by uid: Surprise4 of Surprise4, Duck1, Steel.
    rolls: [{ key: "handPick/{enc}/5/2", index: 0 }],
  }),
  script: [
    // Turn 1. The shuffle dealt no Duck in the top five, so the first one moves up (cage.first-hand).
    expect(hand("Bars3", "Surprise4", "Bars2", "Steel", "Duck1"), { check: "intent", actor: "K", is: "Don't Mind Me 6" }),
    play("Duck1"),
    // The second card of the turn: once Surprise! is done, the field takes the second Put Up Bars.
    play("Surprise4", "K"),
    expect(said("field:1/Bars2"), hand("Bars3", "Steel"), left("K", 62)),
    play("Steel"),
    // The fourth card leaves no hand for the field to take from.
    play("Bars3"),
    // Bars in an empty cage: they stay up, and Steel Bars puts up as many again as the next turn starts.
    expect(shown("bars", STEEL + 6), shown("door.press", "none")),
    // Don't Mind Me 6 into 5 Block.
    end(),
    // Turn 2. He counted his move: Slip Past hits 9.
    expect(hand("Unboxing", "TurnItUp", "Duck2", "Bars1", "FoundYou"), { check: "hp", is: 69 }, shown("bars", 2 * STEEL + 6), { check: "intent", actor: "K", is: "Slip Past 9" }),
    // Hype 3 draws nothing (a card for every 4).
    play("TurnItUp"),
    // The Unboxing reads Hype 3: 6, and 3 for each, and its Loud 1. The field takes Found You!.
    play("Unboxing", "K"),
    expect(said("field:1/FoundYou"), hand("Duck2", "Bars1"), left("K", 45)),
    play("Duck2"),
    play("Bars1"),
    expect(shown("bars", 2 * STEEL + 12)),
    // Slip Past 9 into 5 Block.
    end(),
    // Turn 3.
    expect({ check: "hp", is: 65 }, hand("Surprise2", "Hello", "Surprise3", "Surprise1", "Bars3"), { check: "intent", actor: "K", is: "Grey Hands 6x2" }),
    play("Surprise2", "K"),
    // Hello, Everybody! is the second card: the field takes a Surprise!.
    play("Hello"),
    expect(said("field:1/Surprise1"), hand("Surprise3", "Bars3"), left("K", 35)),
    play("Surprise3", "K"),
    expect(left("K", 29)),
    // 24 bars already hold his 23, so Put Up Bars stays in hand. Grey Hands 6 twice, with no Block.
    end(),
    // Turn 4. Hype 6: Turn It Up draws a card, Steel Bars.
    expect({ check: "hp", is: 53 }, hand("Bars1", "TurnItUp", "Bars2", "FoundYou", "Duck1"), { check: "intent", actor: "K", is: "Wipe It Clean 17" }),
    play("TurnItUp"),
    expect(shown("hype", 6), hand("Bars1", "Bars2", "FoundYou", "Duck1", "Steel")),
    // Three turns before this one: 6 and 12, and its Loud 2. The field takes a Put Up Bars.
    play("FoundYou", "K"),
    expect(said("field:1/Bars2"), hand("Bars1", "Duck1", "Steel"), left("K", 8)),
    play("Duck1"),
    // Wipe It Clean 17 into 5 Block.
    end(),
    // Turn 5. The Unboxing reads Hype 6, 24, and its Loud 1: he runs in 17 past his nerve, and pushes 40 against 24 bars.
    expect({ check: "hp", is: 41 }, hand("Surprise4", "Unboxing", "Duck2", "Steel", "Duck1"), shown("bars", 2 * STEEL + 12), { check: "intent", actor: "K", is: "Don't Mind Me 10" }),
    play("Unboxing", "K"),
    expect(shown("things.0.inCage", true), shown("push", 40)),
    // Each Duck takes half his panic. The field takes Surprise! for the first.
    play("Duck2"),
    expect(said("calmed:9/Duck2", "field:1/Surprise4"), shown("push", 31)),
    play("Steel"),
    expect(shown("bars", 3 * STEEL + 12), shown("door.press", "burst")),
    play("Duck1"),
    expect(shown("push", 27), shown("door.press", "shut")),
    end(),
    // A cell of one: 1 prize money, and 20 for an act's boss: the number of its 19 to 21 this fight draws
    // (content/index.ts economy.gold; LN540).
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 5 }, { check: "hp", is: 41 }, { check: "gold", is: 1 + 20 }),
  ],
};

export const CARD_EXAMPLES: readonly ModuleExample[] = [
  handFive,
  fieldGrey,
  playedStaysOut,
  keptAlone,
  firstHand,
  firstHandShuffle,
  putBack,
  putBackTwice,
  hypeHolds,
  megaphoneTurn,
  revealSpends,
  unboxingFloor,
  bigNoise,
  bigNoiseTwice,
  hundredDays,
  hundredEmpty,
  lastOneIn,
  hiderFound,
  windsUp,
  countPrize,
  stillWatched,
  shyFaced,
  hitsAimed,
  bagChecked, slipsOut,
  workedExample,
];
