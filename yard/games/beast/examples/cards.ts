// The cards' examples (unit examples-cards, A1): the hand and its piles, the kept cards, the first hand, the put-back,
// Hype, the turn's Loud, the cards that pick their own thing, the hider, the count, and the mechanic's worked example.
// Owed, by id: hand-five, played-stays-out (the draw across a shuffle), kept-alone, first-hand, first-hand-shuffle (the
// first hand's rule across the fight's next shuffle), put-back, put-back-twice (played twice: the second put-back on top
// of the first, L26), hype-holds, megaphone-turn, reveal-spends, unboxing-floor, loud-adds, loud-adds-twice (played
// twice: a second big card beside the first), hundred-days, hundred-empty, last-one-in, hider-found, count-prize,
// off-air, worked-example (synthesis 11's fight as the pack plays it now; ask T7-example-stale). Which rule each plays and which
// promise each shows is bible/rules.json's.
//
// Each plays a room of the pack (content/fights.ts) on Regular through the real `step`, at the pack's numbers
// (content/things.ts: a D-Class's nerve and push are 8 and 4, a Site Security's 14 and 5, a Fox Shield' 10 and 4).
// A deck is dealt in the order it is listed unless the example states its shuffle; a later shuffle is stated where the
// example reaches one. A thing's Fright is its nerve less the nerve it has left (`enemyHp`), so "G1 at 7" is nerve left 7
// of 14. Hype is the cage's to show once a card in the deck reads it, and the turn's Loud while a card in hand reads it
// (mechanics/cage/words.ts `cageView`).

import type { Check, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import { ownStatus } from "../../../packages/core/src/index.ts";
import { ACT_ONE_THINGS } from "../content/act1/things.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { pieceCaseId } from "../content/fights.ts";
import { BAG, COUNTED } from "../content/keys.ts";
import { AT_THE_FIRST, THINGS } from "../content/things.ts";
import { FREE_CARDS } from "../mechanics/cage/bag-words.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import { putsOut } from "../mechanics/cage/off-air.ts";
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
/** The Hype of a fight's first Trending, whose Loud lands on what is loose; Cage Match's bars. */
const UP = n("turn_it_up", "trend");
const MATCH = n("cage_match", "bars");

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
  title: "You draw five, play all five for nothing, and draw five again next turn; a card you have played cannot be played again that turn",
  teaches: [],
  setup: room("two_guards", STARTER, { G1: 1, G2: 2 }, {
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
  title: "Your draw pile runs out in the middle of a turn: Give It Away shuffles in only the cards of earlier turns, and the two you played this turn stay out",
  teaches: [],
  setup: room("two_guards", [S(1), S(2), S(3), B(1), B(2), B(3), D(1), D(2), HELLO, card("Give", "give_away")], { G1: 1, G2: 2 }, {
    gold: 10,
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
    expect(hand("Bars3", "Hello", "Duck1"), pile("draw", "Surprise1", "Surprise2", "Bars1"), pile("discard", "Surprise3", "Bars2", "Give"), canPlay("Surprise3", "G2", false)),
  ],
};

// ---- cage.kept: the three kept cards alone ---------------------------------------------------------------------------

const keptAlone: ModuleExample = {
  id: "kept-alone",
  title: "A deck of only the three kept cards, one of each, cages a D-Class: Hello, Everybody! frightens it, Put Up Bars holds it, and Duck guards you while it comes",
  teaches: [],
  // The Tenant's one D-Class (nerve 8, push 4; content/act1). A4 r1 (the integrator, 2026-12-19): the probe's Padded
  // Cell held one Fox Shield, and the act's Padded Cell now holds SCP-650 its story names.
  setup: room("one_prisoner", [HELLO, B(1), D(1)], { M: 1 }, {
    shuffles: [order("Hello", "Bars1", "Duck1"), order("Hello", "Bars1", "Duck1")],
  }),
  script: [
    expect(hand("Hello", "Bars1", "Duck1")),
    play("Hello"),
    play("Bars1"),
    play("Duck1"),
    expect(left("M", 4), shown("bars", 6)),
    // Shove hits 4 into 5 Block; the empty cage keeps its bars.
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
  setup: room("one_prisoner", STARTER, { M: 1 }, {
    shuffles: [order("Surprise1", "Surprise2", "Hello", "Bars1", "Surprise3", "Bars2", "Duck1", "Surprise4", "Bars3", "Duck2")],
  }),
  script: [expect(hand("Surprise1", "Surprise2", "Hello", "Bars1", "Duck1"), pile("draw", "Surprise3", "Bars2", "Surprise4", "Bars3", "Duck2"))],
};

const firstHandShuffle: ModuleExample = {
  id: "first-hand-shuffle",
  title: "Only the fight's first hand is given a Duck: the third turn's hand, from the next shuffle, holds none",
  teaches: [],
  setup: room("one_prisoner", STARTER, { M: 1 }, {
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
  title: "Triple Dog Dare draws three, and you put Hello, Everybody! back: it is the top of your draw pile, and the first card of your next hand",
  teaches: [],
  setup: room("two_guards", [card("Dog", "triple_dog"), S(1), B(1), D(1), S(2), HELLO, S(3), B(2), D(2), B(3)], { G1: 1, G2: 2 }, {
    shuffles: [
      order("Dog", "Surprise1", "Bars1", "Duck1", "Surprise2", "Hello", "Surprise3", "Bars2", "Duck2", "Bars3"),
      order("Surprise1", "Surprise3", "Bars1", "Duck1", "Surprise2", "Bars2"),
    ],
  }),
  script: [
    expect(hand("Dog", "Surprise1", "Bars1", "Duck1", "Surprise2")),
    play("Dog"),
    // The put-back waits: no card can be played until it is chosen.
    expect(hand("Surprise1", "Bars1", "Duck1", "Surprise2", "Hello", "Surprise3", "Bars2"), canPlay("Surprise1", "G1", false), { check: "can", do: { do: "choose", card: "Hello" }, is: true }),
    choose("Hello"),
    expect(hand("Surprise1", "Bars1", "Duck1", "Surprise2", "Surprise3", "Bars2"), pile("draw", "Hello", "Duck2", "Bars3"), canPlay("Surprise1", "G1", true)),
    play("Duck1"),
    end(),
    expect(hand("Hello", "Duck2", "Bars3", "Surprise1", "Surprise3")),
  ],
};

// L26: deck manipulation used twice is worth more than once. A card's draw takes from below the cards put back
// (mechanics/cage/port.ts `drawBelowPutBack`), so the second Triple Dog Dare draws three new cards, as the first did,
// and its put-back goes on top of the first's.
const putBackTwice: ModuleExample = {
  id: "put-back-twice",
  title: "Two Triple Dog Dares in one turn: each draws three new cards, the card the second puts back goes on top of the first one's, and the next hand opens on both",
  teaches: [],
  setup: room("two_guards", [card("Dog1", "triple_dog"), card("Dog2", "triple_dog"), S(1), B(1), D(1), HELLO, S(2), S(3), B(2), D(2), B(3), D(3)], { G1: 1, G2: 2 }, {
    shuffles: [
      order("Dog1", "Dog2", "Surprise1", "Bars1", "Duck1", "Hello", "Surprise2", "Surprise3", "Bars2", "Duck2", "Bars3", "Duck3"),
      order("Surprise2", "Surprise3", "Duck1", "Surprise1", "Bars1", "Duck2", "Bars3"),
    ],
  }),
  script: [
    play("Dog1"),
    expect(hand("Dog2", "Surprise1", "Bars1", "Duck1", "Hello", "Surprise2", "Surprise3")),
    choose("Hello"),
    expect(pile("draw", "Hello", "Bars2", "Duck2", "Bars3", "Duck3")),
    // Drawn from below Hello: three new cards, as the first drew.
    play("Dog2"),
    expect(hand("Surprise1", "Bars1", "Duck1", "Surprise2", "Surprise3", "Bars2", "Duck2", "Bars3"), pile("draw", "Hello", "Duck3")),
    choose("Bars2"),
    expect(pile("draw", "Bars2", "Hello", "Duck3")),
    play("Duck1"),
    end(),
    expect({ check: "turn", is: 2 }, hand("Bars2", "Hello", "Duck3", "Surprise2", "Surprise3")),
  ],
};

// ---- cage.hype: Hype is his, read by the cards that name it -------------------------------------------------------

/** A Trending, and its Loud, which each loose thing takes. */
const R = (n: number): DeckEntry => card(`Up${n}`, "turn_it_up");
const UPS = loudOf("turn_it_up");

const hypeHolds: ModuleExample = {
  id: "hype-holds",
  title: `Two Trendings make Hype ${3 * UP}: Surprise! still frightens 6, and the Hype is still ${3 * UP} after two of the guards' turns`,
  teaches: [],
  setup: room("two_guards", [R(1), R(2), S(1), B(1), D(1), S(2), S(3), B(2), D(2), card("Unboxing", "unboxing")], { G1: 1, G2: 2 }),
  script: [
    expect(shown("hype", 0)),
    play("Up1"),
    play("Up2"),
    expect(shown("hype", 3 * UP)),
    play("Surprise1", "G1"),
    expect(left("G1", 8 - 2 * UPS), left("G2", 13 - 2 * UPS), shown("hype", 3 * UP)),
    play("Duck1"),
    play("Bars1"),
    // Both guards wind up, the second for two turns.
    end(),
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, shown("hype", 3 * UP)),
    play("Duck2"),
    // The first one's blow, 15 into 5 Block. Nothing has run in, so nobody cuts a bar.
    end(),
    expect({ check: "turn", is: 3 }, { check: "hp", is: 60 }, shown("bars", 6), shown("hype", 3 * UP)),
  ],
};

const megaphoneTurn: ModuleExample = {
  id: "megaphone-turn",
  title: `Star Power at Hype ${UP}: Surprise! on a guard frightens it ${UP} more and Put Up Bars nothing more; next turn Surprise! is 6 again, and Star Power is in the discard pile, not used up`,
  teaches: [],
  // A3 r1: Star Power draws a card (its floor, the fixer's F2), Bars1; the discard's shuffle into the next hand stated.
  setup: room("two_guards", [R(1), R(2), card("Star Power", "megaphone"), S(1), D(1), B(1), S(2), D(2), B(2), S(3)], { G1: 1, G2: 2 }, {
    shuffles: [order("Up1", "Up2", "Star Power", "Surprise1", "Duck1", "Bars1", "Surprise2", "Duck2", "Bars2", "Surprise3"), order("Bars1", "Up1", "Up2", "Star Power", "Surprise1", "Duck1")],
  }),
  script: [
    // One of the two: with both, Surprise! runs the guard in and shows no nerve left.
    play("Up1"),
    // Its Loud lands on both guards.
    play("Star Power"),
    expect(shown("turn", ["cards you aim frighten 1 more for each Hype"]), left("G1", 14 - UPS - loudOf("megaphone")), left("G2", 14 - UPS - loudOf("megaphone"))),
    // Its Hype, then Surprise!'s 5, then its Loud 1.
    play("Surprise1", "G1"),
    expect(left("G1", 14 - UPS - loudOf("megaphone") - UP - 6), left("G2", 13 - UPS - loudOf("megaphone")), said(`megaphoneHit:${UP}/Surprise1`)),
    play("Bars1"),
    expect(left("G1", 14 - UPS - loudOf("megaphone") - UP - 6), left("G2", 13 - UPS - loudOf("megaphone")), shown("bars", 6)),
    end(),
    expect({ check: "turn", is: 2 }, shown("turn", []), shown("hype", UP), pile("exhausted"), hand("Surprise2", "Duck2", "Bars2", "Surprise3", "Bars1")),
    // No Star Power this turn: Surprise! is 5 and its Loud 1.
    play("Surprise3", "G2"),
    expect(left("G2", 13 - UPS - loudOf("megaphone") - 6), left("G1", Math.max(0, 14 - UPS - loudOf("megaphone") - UP - 6 - 1))),
  ],
};

/** Hype Man's Hype with one thing loose, and what The Big Reveal leaves of it. */
const MAN = n("hype_man", "hype") + n("hype_man", "hypeByLoose");
const REVEAL_LEFT = MAN - n("big_reveal", "pickDraw");

const revealSpends: ModuleExample = {
  id: "reveal-spends",
  title: `The Big Reveal at Hype ${MAN} opens the draw pile and takes nothing yet; a card taken from it costs ${n("big_reveal", "pickDraw")}, and the ${REVEAL_LEFT} left buys no more and stays`,
  teaches: [],
  setup: room("padded", [card("HypeMan", "hype_man"), card("Reveal", "big_reveal"), B(1), D(1), S(1), R(2), S(2), B(2), D(2), S(3)], { Wall: 1 }),
  script: [
    play("HypeMan"),
    expect(shown("hype", MAN)),
    play("Reveal"),
    expect(
      shown("hype", MAN),
      hand("Reveal", "Bars1", "Duck1", "Surprise1"),
    ),
    choose("Bars2"),
    expect(
      shown("hype", REVEAL_LEFT),
      hand("Bars1", "Duck1", "Surprise1", "Bars2"),
      said(`hypeSpent:${n("big_reveal", "pickDraw")}/Reveal`),
    ),
    play("Duck1"),
    play("Bars1"),
    play("Surprise1", "Wall"),
    end(),
    expect({ check: "turn", is: 2 }, shown("hype", REVEAL_LEFT)),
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
  title: `Worth the Hype at Hype 0 still frightens SCP-1048 ${n("unboxing", "scare") + loudOf("unboxing")}; at Hype ${UP} it frightens it ${n("unboxing", "scare") + loudOf("unboxing") + UP * n("unboxing", "scareByHype")}, and the Hype stays ${UP}`,
  teaches: [],
  setup: room("room_1048", [card("Unboxing1", "unboxing"), R(1), card("Unboxing2", "unboxing"), B(1), S(1), R(2), S(2), D(1), D(2), B(2)], { Builder: 1, Bear: 2 }),
  script: [
    // Its floor, then its Loud on both; it says it read no Hype.
    play("Unboxing1", "Builder"),
    expect(left("Builder", BUILDER - n("unboxing", "scare") - loudOf("unboxing")), left("Bear", LITTLE - loudOf("unboxing")), said("idle:4/Unboxing1")),
    play("Up1"),
    // Its floor, and its read for each Hype, then its Loud.
    play("Unboxing2", "Builder"),
    expect(left("Builder", BUILDER - UPS - 2 * n("unboxing", "scare") - UP * n("unboxing", "scareByHype") - 2 * loudOf("unboxing")), left("Bear", LITTLE - UPS - 2 * loudOf("unboxing")), shown("hype", UP)),
  ],
};

// ---- cage.loud: the numbers on the cards of a turn, added up -------------------------------------------------------

/** Surprise! and Hello, Everybody!, the turn's two loud cards, and what Hello, Everybody! frightens each loose thing in all. */
const SOFT = loudOf("surprise"), HELLO_LOUD = loudOf("hello"), HELLO_ALL = n("hello", "scareLoose") + HELLO_LOUD;
/** Echo's Fright on each loose thing after so much Loud. */
const echo = (loud: number): number => n("air_horn", "scareLoose") + n("air_horn", "scareByNoise") * loud;
const ECHO = (i: number): DeckEntry => card(`Echo${i}`, "air_horn");

// 2026-12-24: read by Echo. Wall of Sound read them, and turns the Loud after it into bars now.
const loudAdds: ModuleExample = {
  id: "loud-adds",
  title: `Surprise! (Loud ${SOFT}) and Hello, Everybody! (Loud ${HELLO_LOUD}) make this turn's Loud ${SOFT + HELLO_LOUD}, and Echo frightens ${n("air_horn", "scareLoose")} and ${n("air_horn", "scareByNoise")} for each, ${echo(SOFT + HELLO_LOUD)}; the next turn starts at 0`,
  teaches: [],
  setup: room("room_1048", [S(1), card("Hello", "hello"), ECHO(1), B(1), D(1), ECHO(2), S(2), D(2), B(2), S(3)], { Builder: 1, Bear: 2 }),
  script: [
    expect(shown("noise", 0)),
    play("Surprise1", "Builder"),
    expect(shown("noise", SOFT), left("Builder", BUILDER - 6), left("Bear", LITTLE - 1)),
    play("Hello"),
    expect(shown("noise", SOFT + HELLO_LOUD), left("Builder", BUILDER - 6 - HELLO_ALL), left("Bear", LITTLE - 1 - HELLO_ALL)),
    play("Echo1"),
    expect(left("Builder", BUILDER - 6 - HELLO_ALL - echo(SOFT + HELLO_LOUD))),
    play("Duck1"),
    end(),
    expect({ check: "turn", is: 2 }, shown("noise", 0)),
    play("Echo2"),
    expect(left("Builder", BUILDER - 6 - HELLO_ALL - echo(SOFT + HELLO_LOUD) - echo(0))),
  ],
};

const loudAddsTwice: ModuleExample = {
  id: "loud-adds-twice",
  title: `Loud cards add up: after Surprise!'s ${SOFT} an Echo frightens ${echo(SOFT)}, and after Hello, Everybody!'s ${HELLO_LOUD} more the next one frightens ${echo(SOFT + HELLO_LOUD)}`,
  teaches: [],
  setup: room("room_1048", [S(1), ECHO(1), card("Hello", "hello"), ECHO(2), D(1), S(2), S(3), B(1), B(2), D(2)], { Builder: 1, Bear: 2 }),
  script: [
    play("Surprise1", "Builder"),
    expect(shown("noise", SOFT), left("Builder", BUILDER - 6)),
    play("Echo1"),
    expect(left("Builder", BUILDER - 6 - echo(SOFT))),
    play("Hello"),
    expect(shown("noise", SOFT + HELLO_LOUD), left("Builder", BUILDER - 6 - echo(SOFT) - HELLO_ALL)),
    play("Echo2"),
    expect(left("Builder", BUILDER - 6 - echo(SOFT) - HELLO_ALL - echo(SOFT + HELLO_LOUD))),
  ],
};

// ---- cage.picks: the cards that take a thing you do not aim them at ------------------------------------------------

const LO = (n: number): DeckEntry => card(`LightsOut${n}`, "lights_out");

const hundredDays: ModuleExample = {
  id: "hundred-days",
  title: "SCP-3092 and two SCP-3198 in a cage 10 bars short: A Hundred Days shuts SCP-3092, the hardest pusher, in a cell of its own for a hundred days, and the 6 bars stay up",
  teaches: [],
  setup: room("barricade", [LO(1), LO(2), card("Hundred", "hundred_days"), B(1), S(1), S(2), S(3), B(2), B(3)], { Gorilla: 1, Squad1: 2, Squad2: 3 }),
  script: [
    // Loud 5 twice: each squad takes 10 and breaks at 8, and the gorilla is at 10 of its 14. Then 5 more and a Loud of 1 for all three.
    play("LightsOut1"),
    play("LightsOut2"),
    play("Surprise1", "Gorilla"),
    play("Bars1"),
    expect(shown("things.0.inCage", true), shown("things.1.inCage", true), shown("things.2.inCage", true)),
    expect(shown("push", 16), shown("bars", 6), shown("picks.lockOne", 1)),
    play("Hundred"),
    expect(
      said("locked:100/Hundred"),
      { check: "enemies", are: ["Squad1", "Squad2"] },
      shown("cells", 1),
      shown("bars", 6),
      shown("push", 10),
      pile("exhausted", "Hundred"),
    ),
  ],
};

const hundredEmpty: ModuleExample = {
  id: "hundred-empty",
  title: "With the cage empty, A Hundred Days cannot be played; once Jump Scare runs the Fox Shield in, it can, and it shuts them in alone",
  teaches: [],
  setup: room("drain", [card("Hundred", "hundred_days"), card("Jump", "jump_scare"), S(1), B(1), D(1), S(2), S(3), B(2), D(2), B(3)], { H1: 1, H2: 2, M: 3 }),
  script: [
    expect(canPlay("Hundred", null, false), { check: "canPlay", card: "Hundred", is: false }),
    // 12 and its Loud 3: H1 15 of 10, so it runs in.
    play("Jump", "H1"),
    expect(shown("things.0.inCage", true), canPlay("Hundred", null, true)),
    play("Hundred"),
    expect({ check: "enemies", are: ["H2", "M"] }, shown("cells", 1), pile("exhausted", "Hundred")),
  ],
};

const lastOneIn: ModuleExample = {
  id: "last-one-in",
  title: "Surprise! can go on any loose thing; Last One In cannot be played until a thing has half the Fright it breaks at, and then it takes the one of those that breaks last: the guard, not the bears",
  teaches: [],
  setup: room("chairs", [card("Last", "last_one"), LO(1), S(1), B(1), D(1), S(2), S(3), B(2), D(2), B(3)], { Bear1: 1, Guard: 2, Bear2: 3 }),
  script: [
    expect(canPlay("Surprise1", "Bear1", true), canPlay("Surprise1", "Bear2", true), canPlay("Surprise1", "Guard", true), canPlay("Last", null, false), shown("picks.runNow", null)),
    // Loud 5: each bear 5 of 8, past half; the guard 5 of 14, short of half.
    play("LightsOut1"),
    expect(canPlay("Last", null, true), shown("picks.runNow", 1)),
    // 5 and its Loud 1: the guard 11 of 14, and it has the most nerve of the three.
    play("Surprise1", "Guard"),
    expect(shown("picks.runNow", 2)),
    // Quiet: it runs in at exactly its nerve, and the bears hear nothing.
    play("Last"),
    expect(shown("things.1.inCage", true), shown("things.1.panic", 0), shown("things.0.inCage", false), shown("things.2.inCage", false), left("Bear1", 2), left("Bear2", 2)),
  ],
};

// ---- cage.hider -----------------------------------------------------------------------------------------------------

const hiderFound: ModuleExample = {
  id: "hider-found",
  title: "SCP-4743 hides in the Quiet Room: the Loud of Surprise! does not find it, Selfie aimed at it shows its intent, and it stays shown",
  teaches: [],
  // Behind SCP-2521 (content/act2), so it comes onto the board second.
  setup: room("a2_quiet_room", [S(1), card("Selfie", "selfie"), B(1), D(1), S(2), S(3), B(2), D(2), S(4), B(3)], { Quiet: 1, Balloons: 2 }, { act: 2 }),
  script: [
    expect({ check: "intent", actor: "Balloons", is: "none" }),
    play("Surprise1", "Quiet"),
    expect(left("Balloons", 9), { check: "intent", actor: "Balloons", is: "none" }),
    play("Selfie", "Balloons"),
    expect(said("found:0/Selfie"), left("Balloons", 5), { check: "intent", actor: "Balloons", is: "Static Shock 2" }),
    play("Duck1"),
    end(),
    // A3 r1 (B6): Selfie's Starstruck lasts until it is caged, so its next move is a quarter softer too.
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "Balloons", is: "Rub Your Hair 1x2" }),
  ],
};

const windsUp: ModuleExample = {
  id: "winds-up",
  title: "Of three D-Class one hits on turn one and two wind up for 10 each: that turn they hit nobody, and the next they hit for the 10 they said",
  teaches: [],
  setup: room("three_prisoners", [D(1), B(1), D(2), B(2), D(3), S(1), S(2), S(3), S(4), B(3)], { M1: 1, M2: 2, M3: 3 }),
  script: [
    expect({ check: "intent", actor: "M1", is: "Shove 4" }, { check: "intent", actor: "M2", is: "Look for the Exit: winds up, and hits for 10 next turn" }, { check: "incoming", is: 4 }),
    end(),
    expect({ check: "hp", is: 66 }, { check: "intent", actor: "M1", is: "Wild Swing 6" }, { check: "intent", actor: "M2", is: "Rush You 10" }, { check: "incoming", is: 26 }),
    end(),
    // From here each keeps its own order.
    expect({ check: "hp", is: 40 }, { check: "intent", actor: "M1", is: "Shove 4" }, { check: "intent", actor: "M2", is: "Shove 4" }),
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
  title: "SCP-173 lets two cards pass that aren't aimed at it: Surprise! aimed at it starts the count again, and Duck and two Put Up Bars after that bring it down on you for 40, less Duck's Block",
  teaches: [],
  setup: room("room_173", [D(1), B(1), S(1), B(2), B(3), D(2), D(3), S(2), D(4), HELLO], { S: 1, M1: 2, M2: 3, M3: 4 }),
  script: [
    expect(shown("things.0.foe.lets", 2)),
    play("Bars1"),
    expect(shown("things.0.foe.lets", 1)),
    play("Surprise1", "S"),
    expect(shown("things.0.foe.lets", 2)),
    play("Duck1"),
    play("Bars2"),
    expect(shown("things.0.foe.lets", 0), { check: "hp", is: 70 }),
    play("Bars3"),
    expect(shown("things.0.foe.lets", 2), { check: "hp", is: 70 - (40 - 5) }),
  ],
};

const shyFaced: ModuleExample = {
  id: "shy-faced",
  title: "SCP-096 only sobs until you look: Surprise! aimed at the guard beside it changes nothing, and Surprise! aimed at SCP-096 has it run at you for 12, that turn and the next",
  teaches: [],
  setup: room("room_096", [S(1), S(2), D(1), B(1), B(2), S(3), D(2), B(3), S(4), HELLO], { Y: 1, G: 2, G2: 3 }),
  script: [
    expect({ check: "intent", actor: "Y", is: "Hide Its Face: winds up, and hits for 4 next turn" }),
    play("Surprise1", "G"),
    expect({ check: "intent", actor: "Y", is: "Hide Its Face: winds up, and hits for 4 next turn" }),
    play("Surprise2", "Y"),
    expect(said("faced:0/Surprise2"), { check: "intent", actor: "Y", is: "Run at You 12" }),
    end(),
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "Y", is: "Run at You 12" }),
  ],
};

// 2026-12-22 (the cards round): a card that acts on its thing more than once is that many cards aimed at it.
const hitsAimed: ModuleExample = {
  id: "hits-aimed",
  title: "Peekaboo acts on SCP-096 three times, and each counts as a card aimed at it: the second and the third bring its more Fright when aimed at, and so does the next card",
  teaches: [],
  setup: room("room_096", [card("Peek", "peekaboo"), S(1), D(1), B(1), B(2), S(2), D(2), B(3), S(3), HELLO], { Y: 1, G: 2, G2: 3 }),
  script: [
    // 1; then its 1 Jittery and 1; then its 2 Jittery and 1.
    play("Peek", "Y"),
    expect(shown("things.0.fright", 6)),
    // Its 3 Jittery, once, and Surprise!'s 6.
    play("Surprise1", "Y"),
    expect(shown("things.0.fright", 6 + 3 + 6)),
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

// ---- cage.off-air: a boss's name put out in one turn (2026-12-28) --------------------------------------------------------

const OUT_IN = putsOut(THINGS.grey.nerve, AT_THE_FIRST), JUMP = 15;

const offAir: ModuleExample = {
  id: "off-air",
  title: `The Grey Man takes ${2 * JUMP} Fright in one turn, and ${OUT_IN} put out his name: he makes no move, and the next turn it is lit again`,
  teaches: [],
  setup: room("boss", [card("Jump1", "jump_scare"), card("Jump2", "jump_scare"), B(1), D(1), S(1), S(2), B(2), B(3), D(2), HELLO], { K: 1 }),
  script: [
    expect(shown("air.given", 0), { check: "intent", actor: "K", is: "Don't Mind Me 6" }),
    play("Jump1", "K"),
    expect(shown("air.given", JUMP)),
    play("Jump2", "K"),
    expect(shown("air.off", true)),
    end(),
    // The move he lost still counts, so his next hits for 1 more.
    expect({ check: "turn", is: 2 }, { check: "hp", is: 70 }, shown("air.given", 0), { check: "intent", actor: "K", is: "Slip Past 9" }),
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
  title: "SCP-7566 leaves in a door with 9 bars to spare: it is loose at half the Fright it breaks at, with no extra push and no harder hits, and makes its move with the others",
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
// alone since 2026-12-22 (two D-Class stood with him); the starter and four finds, fourteen cards, 70 health, on
// Regular. The line is the careful player's (sim `--bot p4`) on the example's seed, every turn of it. The first two
// shuffles are the ones dev seed 1,000,024 rolled (A1 r1); the third is the one the example's seed rolls for the cards
// this line leaves, stated. Synthesis 11 prints this fight.
const FINDS: readonly DeckEntry[] = [card("FoundYou", "found_you"), card("Match", "cage_match"), card("TurnItUp", "turn_it_up"), card("Unboxing", "unboxing")];

const workedExample: ModuleExample = {
  id: "worked-example",
  title: "The Grey Man, with the starter and four finds, under his field: the bars go up while the cage is empty, he runs in on turn 5, and a Duck and Cage Match bring his push under them",
  teaches: [],
  setup: room("boss", [...STARTER, ...FINDS], { K: 1 }, {
    shuffles: [
      order("Bars3", "Surprise4", "Bars2", "Match", "Unboxing", "TurnItUp", "Duck1", "Duck2", "Bars1", "FoundYou", "Surprise2", "Hello", "Surprise3", "Surprise1"),
      order("Bars3", "Bars1", "TurnItUp", "Bars2", "FoundYou", "Duck1", "Match", "Surprise4", "Unboxing", "Duck2"),
      order("Duck1", "Bars2", "Bars1", "Surprise1", "Bars3", "Surprise2", "Hello", "Surprise3", "TurnItUp", "FoundYou"),
    ],
    // The field's pick on turn 5, a place in the hand by uid: Surprise4 of Surprise4, Duck1, Match.
    rolls: [{ key: "handPick/{enc}/5/2", index: 0 }],
  }),
  script: [
    // Turn 1. The shuffle dealt no Duck in the top five, so the first one moves up (cage.first-hand).
    expect(hand("Bars3", "Surprise4", "Bars2", "Match", "Duck1"), { check: "intent", actor: "K", is: "Don't Mind Me 6" }),
    play("Duck1"),
    // The second card of the turn: once Surprise! is done, the field takes the second Put Up Bars.
    play("Surprise4", "K"),
    expect(said("field:1/Bars2"), hand("Bars3", "Match"), left("K", 62)),
    play("Match"),
    // The fourth card leaves no hand for the field to take from.
    play("Bars3"),
    // Bars in an empty cage: they stay up.
    expect(shown("bars", MATCH + 6), shown("door.press", "none")),
    // Don't Mind Me 6 into 5 Block.
    end(),
    // Turn 2. He counted his move: Slip Past hits 9.
    expect(hand("Unboxing", "TurnItUp", "Duck2", "Bars1", "FoundYou"), { check: "hp", is: 69 }, shown("bars", MATCH + 6), { check: "intent", actor: "K", is: "Slip Past 9" }),
    // The fight's first Trending: Hype 2, and its Loud 1.
    play("TurnItUp"),
    // Worth the Hype reads Hype 2: 6, and 3 for each, and its Loud 1. The field takes Found You!.
    play("Unboxing", "K"),
    expect(said("field:1/FoundYou"), hand("Duck2", "Bars1"), left("K", 48)),
    play("Duck2"),
    play("Bars1"),
    expect(shown("bars", MATCH + 12)),
    // Slip Past 9 into 5 Block.
    end(),
    // Turn 3.
    expect({ check: "hp", is: 65 }, hand("Surprise2", "Hello", "Surprise3", "Surprise1", "Bars3"), { check: "intent", actor: "K", is: "Grey Hands 6x2" }),
    play("Surprise2", "K"),
    // Hello, Everybody! is the second card: the field takes a Surprise!.
    play("Hello"),
    expect(said("field:1/Surprise1"), hand("Surprise3", "Bars3"), left("K", 38)),
    play("Surprise3", "K"),
    expect(left("K", 32)),
    // With the 6 of Put Up Bars 24 hold his 23. Grey Hands 6 twice, with no Block.
    play("Bars3"),
    end(),
    // Turn 4. The second Trending gives twice the first: 4, and Hype 6.
    expect({ check: "hp", is: 53 }, hand("Bars1", "TurnItUp", "Bars2", "FoundYou", "Duck1"), { check: "intent", actor: "K", is: "Wipe It Clean 17" }),
    play("TurnItUp"),
    expect(shown("hype", 6), hand("Bars1", "Bars2", "FoundYou", "Duck1")),
    // Three turns before this one: 6 and 12, and its Loud 2. The field takes a Put Up Bars.
    play("FoundYou", "K"),
    expect(said("field:1/Bars2"), hand("Bars1", "Duck1"), left("K", 11)),
    play("Duck1"),
    // Wipe It Clean 17 into 5 Block.
    end(),
    // Turn 5. Worth the Hype reads Hype 6, 24, and its Loud 1: he runs in 14 past his nerve, and pushes 37 against 24 bars.
    expect({ check: "hp", is: 41 }, hand("Match", "Surprise4", "Unboxing", "Duck2", "Duck1"), shown("bars", MATCH + 18), { check: "intent", actor: "K", is: "Don't Mind Me 10" }),
    play("Unboxing", "K"),
    expect(shown("things.0.inCage", true), shown("push", 37)),
    // Duck takes half his panic. The field takes Surprise! for the first.
    play("Duck2"),
    expect(said("calmed:7/Duck2", "field:1/Surprise4"), shown("push", 30), shown("door.press", "burst")),
    play("Match"),
    expect(shown("bars", 2 * MATCH + 18), shown("door.press", "shut")),
    end(),
    // A cell of one: 1 prize money, and 20 for an act's boss: the number of its 19 to 21 this fight draws
    // (content/index.ts economy.gold; LN540).
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 5 }, { check: "hp", is: 41 }, { check: "gold", is: 1 + 20 }),
  ],
};

export const CARD_EXAMPLES: readonly ModuleExample[] = [
  handFive,
  fieldGrey,
  offAir,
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
  loudAdds,
  loudAddsTwice,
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
