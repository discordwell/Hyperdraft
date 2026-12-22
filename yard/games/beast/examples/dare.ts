// The dare's examples (unit examples-dare, A1): a dare's bet, the door that judges it, the burst that loses it, its pay
// and its forfeit, the step, and the dares a cleared room judges. Owed, by id: dare-met, dare-held, dare-burst,
// dare-forfeit, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met,
// dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight, dare-three (played twice and more: each dare
// open raises the next one's forfeit), dare-used-up, forfeit-bars, and since 2026-12-22 dare-tight, dare-loose (a bet on
// bars to spare), dare-ahead and dare-ahead-up (bars won for the next fight). Which rule each plays and which promise each shows is
// bible/rules.json's.
//
// Each plays a fight of the pack (content/fights.ts) through the real `step`, at the pack's numbers (Regular): a hall
// moth's nerve and push are 8 and 4, the Grey Man's 68 and 23 (content/things.ts); a dare's forfeit is 7, 3 more
// for each dare open, and it pays 5 prize money for each thing it bets on, or 15 for bars to spare (mechanics/dare/tuning.ts). The dare cards:
// Last to Leave puts up bars and bets on two; I Bet I Can frightens every loose thing, is Loud 4 and bets on three;
// Double Dare gives Hype, is Loud 2 and bets on 2 bars to spare or fewer (mechanics/cage/pool/dares.ts; A3 r1: their numbers are P-dares').

import type { DeckEntry, ModuleExample } from "../../../packages/core/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { IDLE_WHY } from "../mechanics/types.ts";

/** A deck card: its label, its kind, and its better face where `upgraded`. */
const card = (label: string, key: KindKey, upgraded = false): DeckEntry => ({ label, card: kindId(key), upgraded });

/** Last to Leave's bars at its base face (A3 r1: the dares' numbers are P-dares'). */
const LTL = ((KINDS.last_to_leave as Kind).base.ops.find((o) => "cage" in o && o.cage === "bars") as { readonly n: number }).n;
/** Two moths in the cage after Found You! twice: each at its push of 4 and its panic (3 and 5, then 2 more for the second's Loud). */
const TWO_PUSH = 4 + 5 + 4 + 5;
/** The held door's price on two under Last to Leave's bars. */
const HELD_TWO = (TWO_PUSH - LTL) * CAGE_TUNING.doorPrice;

const base = { difficulty: "regular", hp: 70, gold: 0, relics: [], flags: [], picks: [] } as const;

/** Three Hall Moths (the cold open *Hall Moths*). */
const MOTHS = { ...base, case: fightId("moths"), enemies: { M1: 1, M2: 2, M3: 3 } } as const;
/** Two Hall Moths (*The Mirror*): a door on both clears the room. */
const MIRROR = { ...base, case: pieceCaseId({ key: "mirror" }), enemies: { M1: 1, M2: 2 } } as const;
/** One Hall Moth (*The Tenant*): a door on it clears the room. */
const TENANT = { ...base, case: pieceCaseId({ key: "tenant" }), enemies: { M: 1 } } as const;
/** Act 1's boss: the Grey Man and two Hall Moths. */
const BOSS = { ...base, case: fightId("boss"), enemies: { C: 1, M1: 2, M2: 3 } } as const;

/** The cage's word for a card that did nothing, as its event writes it (`idle:<why>`). */
const idle = (why: (typeof IDLE_WHY)[number]): string => `idle:${IDLE_WHY.indexOf(why)}`;

/**
 * Two of three moths into the cage with little panic left (Found You! twice, Duck), under Last to Leave's bars: the
 * turn's door shuts on two. Found You! frightens its moth 9 and is Loud 2, so each moth ends 5 past its nerve; Duck leaves
 * each 2 of that, and they push 6 each. The third moth is left at 4.
 */
const TWO_OF_THREE = [card("LtL", "last_to_leave"), card("FoundA", "found_you"), card("FoundB", "found_you"), card("Duck", "duck"), card("Bars", "put_up_bars")];

// dare.bet, dare.won (promise 19's first fight): the door at the turn's end shuts on two, and Last to Leave's dare on two
// pays 10 prize money as the turn ends.
const DARE_MET: ModuleExample = {
  id: "dare-met",
  title: "Last to Leave bets on two; the door at the turn's end shuts on two, and the dare pays 10 prize money",
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    {
      expect: [
        { check: "events", id: "dare", are: ["taken:2/LtL"] },
        { check: "observed", id: "dare", at: "open", is: [{ bet: 2, forfeit: 7, pays: 10, now: "open", end: null }] },
      ],
    },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { act: { do: "play", card: "Duck", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.end", is: "won" }, { check: "gold", is: 0 }] },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "events", id: "dare", are: ["won:10/LtL"] },
        { check: "gold", is: 10 },
        { check: "observed", id: "dare", at: "open", is: [] },
      ],
    },
  ],
};

/** One moth in the cage, 5 past its nerve (Double Dare's Loud, then Found You! and its own): it pushes its 4 and 5. */
const ONE_IN = [card("Double", "double_dare"), card("Found", "found_you"), card("Steel", "steel_bars"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")];
const TIGHT = { ...MOTHS, deck: ONE_IN, shuffles: [["Double", "Found", "Steel", "BarsA", "BarsB"], ["Found", "Steel", "BarsA", "BarsB"]] };

// dare.bet, dare.won (the cards round, 2026-12-22): a bet on bars to spare. Steel Bars' 9 hold a push of 9 with none to
// spare, on one thing alone, and Double Dare pays 15.
const DARE_TIGHT: ModuleExample = {
  id: "dare-tight",
  title: "Double Dare bets on 2 bars to spare or fewer; 9 bars hold a push of 9 on one thing, and it pays 15 prize money",
  teaches: [],
  setup: TIGHT,
  script: [
    { act: { do: "play", card: "Double", target: null } },
    {
      expect: [
        { check: "events", id: "dare", are: ["taken:2/Double"] },
        { check: "observed", id: "dare", at: "open", is: [{ bet: 2, forfeit: 7, pays: 15, now: "open", end: null, tight: true }] },
      ],
    },
    { act: { do: "play", card: "Found", target: "M1" } },
    { act: { do: "play", card: "Steel", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.end", is: "won" }] },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["won:15/Double"] }, { check: "gold", is: 15 }] },
  ],
};

// dare.door: a door the bars hold with more to spare than the bet loses it. Put Up Bars twice is 12 against the same 9.
const DARE_LOOSE: ModuleExample = {
  id: "dare-loose",
  title: "The door shuts with 3 bars to spare, one too many for Double Dare, and its forfeit lands",
  teaches: [],
  setup: TIGHT,
  script: [
    { act: { do: "play", card: "Double", target: null } },
    { act: { do: "play", card: "Found", target: "M1" } },
    { act: { do: "play", card: "BarsA", target: null } },
    { act: { do: "play", card: "BarsB", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.end", is: "lost" }] },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["lost:7/Double", "forfeit:7"] }, { check: "gold", is: 0 }] },
  ],
};

// dare.won (the cards round, 2026-12-22): Last to Leave's better face, won as its door clears the room, keeps 14 bars for
// the next fight (dare-ahead-up plays them going up there).
const DARE_AHEAD: ModuleExample = {
  id: "dare-ahead",
  title: "Last to Leave's better face is won on two: 10 prize money, and 14 bars wait for the next fight",
  teaches: [],
  setup: { ...MIRROR, deck: [card("LtL", "last_to_leave", true), ...TWO_OF_THREE.slice(1)], shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { act: { do: "play", card: "Duck", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "events", id: "dare", are: ["won:10/LtL", "ahead:14/LtL"] },
        { check: "carried", id: "dare", at: "ahead", is: 14 },
      ],
    },
  ],
};

// dare.won: the bars wait for one fight. They stand before he plays a card, and nothing is left for the fight after it.
const DARE_AHEAD_UP: ModuleExample = {
  id: "dare-ahead-up",
  title: "The bars a dare won last fight are up as this one starts, and are this fight's alone",
  teaches: [],
  setup: {
    ...TENANT,
    mech: { dare: { owed: [], ahead: 14 } },
    deck: [card("Found", "found_you"), card("Steel", "steel_bars"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars")],
    shuffles: [["Found", "Steel", "BarsA", "BarsB", "BarsC"]],
  },
  script: [
    { expect: [{ check: "observed", id: "cage", at: "bars", is: 14 }] },
    { act: { do: "play", card: "Found", target: "M" } },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "ended", result: "victory" }, { check: "carried", id: "dare", at: "", is: { owed: [] } }] },
  ],
};

// dare.door (promise 19's second fight): a held door is a door. Without Duck the two moths push 18 against 10 bars; he
// holds the door for 16 health, it shuts on two, and the dare is won.
const DARE_HELD: ModuleExample = {
  id: "dare-held",
  title: `A held door judges a dare as a shut one does: held on two for ${HELD_TWO} health, it wins Last to Leave's dare on two`,
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.end", is: "held" }, { check: "observed", id: "cage", at: "door.hold", is: HELD_TWO }] },
    { act: { do: "endTurn", payload: "hold" } },
    { expect: [{ check: "events", id: "dare", are: ["won:10/LtL"] }, { check: "gold", is: 10 }] },
  ],
};

// dare.burst, dare.lost (promise 19's third fight): the same cage short and not held bursts, and the burst loses the dare.
// Its forfeit of 7 is the first thing the next turn does: after the things' turn he is at 66, and the next turn opens on
// 59. A4 r3 (the integrator, 2026-12-21; LN704, LN717, LN719): the two moths that got out, Cornered, spend their hits of
// 6 on Last to Leave's bars first, so only the third moth's 4 reaches him, and 2 bars stay up.
const DARE_BURST: ModuleExample = {
  id: "dare-burst",
  title: "A burst before its door loses a dare: its forfeit of 7 health lands as the next turn starts",
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { act: { do: "endTurn", payload: "press" } },
    { afterEnemyTurn: [{ check: "hp", is: 66 }] },
    {
      expect: [
        { check: "events", id: "dare", are: ["lost:7/LtL", "forfeit:7"] },
        { check: "events", id: "cage", are: ["burst:2", "breaks:6", "breaks:6"] },
        { check: "observed", id: "cage", at: "bars", is: LTL - 12 },
        { check: "hp", is: 59 },
        { check: "observed", id: "dare", at: "due", is: [] },
      ],
    },
  ],
};

// dare.lost: a door that shuts on fewer than the bet loses the dare. One moth in the cage, the door shuts on one; the
// forfeit lands as the next turn starts, after the two loose moths' hits.
const DARE_FORFEIT: ModuleExample = {
  id: "dare-forfeit",
  title: "A door on one loses a dare on two: its forfeit of 7 health lands at the start of the next turn, after the things' turn",
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.end", is: "lost" }] },
    { act: { do: "endTurn", payload: "press" } },
    { afterEnemyTurn: [{ check: "hp", is: 62 }] },
    { expect: [{ check: "events", id: "dare", are: ["lost:7/LtL", "forfeit:7"] }, { check: "hp", is: 55 }] },
  ],
};

// dare.burst: a turn that ends with the cage empty judges nothing. The dare is carried into the next turn, whose door
// on two wins it; the 10 bars Last to Leave put up stand over the empty cage.
const DARE_EMPTY: ModuleExample = {
  id: "dare-empty",
  title: "A turn that ends with the cage empty judges nothing: the dare stays open, and the next turn's door on two wins it",
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "events", id: "dare", are: [] },
        { check: "observed", id: "dare", at: "open.0.now", is: "open" },
        { check: "observed", id: "cage", at: "bars", is: LTL },
      ],
    },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { act: { do: "play", card: "Duck", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["won:10/LtL"] }, { check: "gold", is: 10 }] },
  ],
};

// dare.door (promise 19's sixth fight): Slam the Door shuts on two in the middle of the turn and wins the dare. Its Loud
// 3 then runs the third moth in; the cage is short of it at the turn's end and bursts, which loses nothing, for the dare
// was judged by the first door after it. It pays as the turn ends. (A door on the third would clear the room, so the
// mark after the slam is a burst, which loses any dare it judges.)
const DARE_SLAM: ModuleExample = {
  id: "dare-slam",
  title: "Slam the Door on two in the middle of a turn wins a dare on two; the burst after it at the turn's end does not lose it",
  teaches: [],
  setup: {
    ...MOTHS,
    deck: [card("LtL", "last_to_leave"), card("Jump", "jump_scare"), card("Found", "found_you"), card("Still", "hold_still"), card("Slam", "slam")],
    shuffles: [["LtL", "Jump", "Found", "Still", "Slam"], ["Jump", "Found", "Still", "Slam"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "Jump", target: "M1" } },
    { act: { do: "play", card: "Found", target: "M2" } },
    { act: { do: "play", card: "Still", target: null } },
    { act: { do: "play", card: "Slam", target: null } },
    {
      expect: [
        { check: "observed", id: "dare", at: "open.0.now", is: "won" },
        { check: "observed", id: "cage", at: "door.press", is: "burst" },
        { check: "gold", is: 0 },
      ],
    },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["won:10/LtL"] }, { check: "gold", is: 10 }] },
  ],
};

// dare.door (promise 19's seventh fight): a door shut before a dare is taken never judges it. Slam the Door shuts on one;
// Last to Leave is played after it, and the door at the turn's end on one loses it. A3 r1: Last to Leave's bars hold the
// second moth, so that door shuts as pressed (held where the bars are short, as dare-held shows a hold judges alike).
// A3 r2 (judge-sameness 1.1): Slam the Door now frightens what is still loose after its door, so it is played at the boss:
// its Fright and Loud run the second moth in, and the Grey Man stays loose, so the turn's door is on one. A4 r3 (the
// integrator, 2026-12-21; LN701): the Grey Man's field takes a card at the turn's second card, stated as the second
// Found You!, which the line no longer plays.
const DARE_AFTER_SLAM: ModuleExample = {
  id: "dare-after-slam",
  title: "A dare taken after Slam the Door shut on one is not judged by it: the door on one at the turn's end loses it",
  teaches: [],
  setup: {
    ...BOSS,
    deck: [card("FoundA", "found_you"), card("Still", "hold_still"), card("Slam", "slam"), card("LtL", "last_to_leave"), card("FoundB", "found_you")],
    shuffles: [["FoundA", "Still", "Slam", "LtL", "FoundB"], ["FoundA", "Still", "Slam", "FoundB"]],
    // The field's pick (cage/field.ts), a place in the hand by uid: FoundB of Slam, LtL, FoundB.
    rolls: [{ key: "handPick/{enc}/1/2", index: 2 }],
  },
  script: [
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "Still", target: null } },
    { expect: [{ check: "hand", is: ["Slam", "LtL"] }] },
    { act: { do: "play", card: "Slam", target: null } },
    { act: { do: "play", card: "LtL", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.now", is: "open" }, { check: "observed", id: "cage", at: "door.heads", is: 1 }] },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["lost:7/LtL", "forfeit:7"] }] },
  ],
};

// dare.door (promise 19's eighth fight): A Hundred Days' cell of one is a door, and the first after the dare: it loses the
// dare, though the turn's own door then shuts on the other two. That door clears the room, so the lost dare's forfeit is
// owed at the next fight, as the screen says before the turn ends. (Act 1's rooms hold three things at most, so the door
// after a cell of one that shuts on two takes the room's last.)
const DARE_HUNDRED: ModuleExample = {
  id: "dare-hundred",
  title: "A Hundred Days' cell of one loses a dare on two, though the turn's door then shuts on two and clears the room: the forfeit is owed",
  teaches: [],
  setup: {
    ...MOTHS,
    deck: [card("LtL", "last_to_leave"), card("Lights", "lights_out"), card("Hello", "hello"), card("Duck", "duck"), card("Hundred", "hundred_days")],
    shuffles: [["LtL", "Lights", "Hello", "Duck", "Hundred"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "Lights", target: null } },
    { act: { do: "play", card: "Hello", target: null } },
    { act: { do: "play", card: "Duck", target: null } },
    { act: { do: "play", card: "Hundred", target: null } },
    {
      expect: [
        { check: "observed", id: "dare", at: "open.0.now", is: "lost" },
        { check: "observed", id: "cage", at: "door.heads", is: 2 },
        { check: "observed", id: "dare", at: "lands", is: "fight" },
      ],
    },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "events", id: "dare", are: ["owed:7/LtL"] },
        { check: "carried", id: "dare", at: "owed", is: [7] },
      ],
    },
  ],
};

// LN249: Slam the Door on an empty cage shuts nothing, so it is no door and judges nothing; the dare taken before it is
// judged by the turn's door, on two or more. A3 r2 (judge-sameness 1.1): Slam's Fright and Loud, then Found You!'s Loud,
// run the other two moths in with the first, and Hold Still calms them, so the turn's door shuts on three and clears the
// room.
const DARE_SLAM_EMPTY: ModuleExample = {
  id: "dare-slam-empty",
  title: "Slam the Door on an empty cage shuts nothing and judges no dare; the turn's door on two then wins it",
  teaches: [],
  setup: {
    ...MOTHS,
    deck: [card("LtL", "last_to_leave"), card("Slam", "slam"), card("FoundA", "found_you"), card("FoundB", "found_you"), card("Still", "hold_still")],
    shuffles: [["LtL", "Slam", "FoundA", "FoundB", "Still"], ["Slam", "FoundA", "FoundB", "Still"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "Slam", target: null } },
    {
      expect: [
        { check: "events", id: "cage", are: [`${idle("shutEmpty")}/Slam`] },
        { check: "events", id: "dare", are: [] },
        { check: "observed", id: "dare", at: "open.0.now", is: "open" },
      ],
    },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "Still", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["won:10/LtL"] }] },
  ],
};

// dare.cleared (promise 19's fourth fight): the door that clears the room judges the dare; met, it is paid, and nothing
// is owed. The cell of two pays 4 more, the square of its heads.
const DARE_CLEARS_MET: ModuleExample = {
  id: "dare-clears-met",
  title: "The door that clears the room on two wins a dare on two: paid 10, and nothing owed",
  teaches: [],
  setup: { ...MIRROR, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M1" } },
    { act: { do: "play", card: "FoundB", target: "M2" } },
    { act: { do: "play", card: "Duck", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "events", id: "dare", are: ["won:10/LtL"] },
        { check: "carried", id: "dare", at: "owed", is: [] },
        { check: "gold", is: 14 },
      ],
    },
  ],
};

// dare.cleared (promise 19's fifth fight): the door that clears the room shuts on one and loses the dare on two. No turn
// of this fight comes, so its forfeit is owed at the next fight (dare-owed-lands plays it landing there).
const DARE_CLEARS_OWED: ModuleExample = {
  id: "dare-clears-owed",
  title: "The door that clears the room on one loses a dare on two: its forfeit of 7 is owed at the next fight",
  teaches: [],
  setup: { ...TENANT, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "FoundA", target: "M" } },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "events", id: "dare", are: ["owed:7/LtL"] },
        { check: "carried", id: "dare", at: "owed", is: [7] },
      ],
    },
  ],
};

// dare.cleared: a forfeit owed lands as the next fight's first turn starts, before he plays a card: he comes in at 70
// owing 7, and his first hand is at 63. Won, that fight owes nothing; won with the moth never out, the Tenant's bonus
// heals 7 (A4 r1: the cage's `step`), back to 70.
const DARE_OWED_LANDS: ModuleExample = {
  id: "dare-owed-lands",
  title: "A forfeit owed from the last fight lands as this fight's first turn starts: 70 health is 63 before the first card",
  teaches: [],
  setup: {
    ...TENANT,
    mech: { dare: { owed: [7] } },
    deck: [card("Found", "found_you"), card("Steel", "steel_bars"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars")],
    shuffles: [["Found", "Steel", "BarsA", "BarsB", "BarsC"]],
  },
  script: [
    { expect: [{ check: "hp", is: 63 }, { check: "observed", id: "dare", at: "due", is: [] }] },
    { act: { do: "play", card: "Found", target: "M" } },
    { act: { do: "play", card: "Steel", target: null } },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "ended", result: "victory" }, { check: "carried", id: "dare", at: "owed", is: [] }, { check: "hp", is: 70 }] },
  ],
};

// dare.cleared (promise 19's ninth fight, LN248): a door in the middle of a turn that clears the room judges every dare
// still open as the fight closes, with no turn's end after it. Slam the Door shuts on both moths: it wins Last to Leave's
// dare on two and loses I Bet I Can's on three, whose forfeit, 3 more for the dare open when it was taken, is owed.
const DARE_SLAM_CLEARS: ModuleExample = {
  id: "dare-slam-clears",
  title: "Slam the Door clears the room on two in the middle of a turn: it wins a dare on two and loses one on three, owed at 10",
  teaches: [],
  setup: {
    ...MIRROR,
    deck: [card("LtL", "last_to_leave"), card("Bet", "bet_i_can"), card("Hello", "hello"), card("Slam", "slam"), card("Bars", "put_up_bars")],
    shuffles: [["LtL", "Bet", "Hello", "Slam", "Bars"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "Bet", target: null } },
    { act: { do: "play", card: "Hello", target: null } },
    { act: { do: "play", card: "Slam", target: null } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "turn", is: 1 },
        { check: "events", id: "dare", are: ["won:10/LtL", "owed:10/Bet"] },
        { check: "carried", id: "dare", at: "owed", is: [10] },
        { check: "gold", is: 14 },
      ],
    },
  ],
};

// dare.cleared, in the run's last fight: a dare lost as the boss's room clears lands at once, and never takes his last
// health. The run's last fight is the last act's boss (dare/index.ts `lastFight`); the run stands in Act 3 here, with
// the Grey Man's room for its numbers (A4 r1, the integrator, 2026-12-19: Act 1's boss was the run's last fight
// while the pack had one act). A4 r3 (the integrator, 2026-12-21; LN701): the Grey Man's field takes a card from the
// hand at every second card of a turn, so four cards are played a turn and the field's two picks are stated: Selfie on
// turn 1, Put Up Bars on turn 2. Turn 1 shuts the two moths in and frightens the Grey Man to 43 of his nerve, and his
// hit takes him from 8 to 2. Turn 2 frightens him to 11, Last One In runs him in, the door shuts on one, and it
// loses Last to Leave's dare on two. Its forfeit of 7 finds him at 2 and takes 1.
const DARE_LAST_FIGHT: ModuleExample = {
  id: "dare-last-fight",
  title: "A dare lost as the run's last room clears lands at once, and never takes his last health: a forfeit of 7 at 2 health leaves 1",
  teaches: [],
  setup: {
    ...BOSS,
    act: 3,
    hp: 8,
    deck: [
      card("Lights", "lights_out"),
      card("Hello", "hello"),
      // A3 r1: Steel Bars' better face, so its bars hold the two moths' push and panic (its base face is the pool's 9).
      card("SteelA", "steel_bars", true),
      card("Selfie", "selfie"),
      card("TakeA", "double_take", true),
      card("LtL", "last_to_leave"),
      card("TakeB", "double_take", true),
      card("LastIn", "last_one", true),
      card("SteelB", "steel_bars"),
      card("Bars", "put_up_bars"),
    ],
    shuffles: [["Lights", "Hello", "SteelA", "Selfie", "TakeA", "LtL", "TakeB", "LastIn", "SteelB", "Bars"]],
    // The field's picks (cage/field.ts), each a place in the hand by uid: Selfie of SteelA, Selfie, TakeA; Put Up Bars of
    // LastIn, SteelB, Bars.
    rolls: [
      { key: "handPick/{enc}/1/2", index: 1 },
      { key: "handPick/{enc}/2/2", index: 2 },
    ],
  },
  script: [
    { act: { do: "play", card: "Lights", target: null } },
    { act: { do: "play", card: "Hello", target: null } },
    { expect: [{ check: "events", id: "cage", are: ["panicked:1/Hello", "panicked:1/Hello", "ran:1/Hello", "ran:1/Hello", "field:1/Selfie"] }] },
    { act: { do: "play", card: "SteelA", target: null } },
    { act: { do: "play", card: "TakeA", target: "C" } },
    { act: { do: "endTurn", payload: "press" } },
    { act: { do: "play", card: "LtL", target: null } },
    // A3 r1: Double Take's better face frightens first, then doubles: he is at 11 of his nerve, past half.
    { act: { do: "play", card: "TakeB", target: "C" } },
    { expect: [{ check: "enemyHp", enemy: "C", is: 11 }, { check: "hand", is: ["LastIn", "SteelB"] }] },
    { act: { do: "play", card: "LastIn", target: null } },
    { act: { do: "play", card: "SteelB", target: null } },
    {
      expect: [
        { check: "hp", is: 2 },
        { check: "observed", id: "cage", at: "door.press", is: "shut" },
        { check: "observed", id: "dare", at: "open.0.end", is: "lost" },
        { check: "observed", id: "dare", at: "lands", is: "now" },
      ],
    },
    { act: { do: "endTurn", payload: "press" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "events", id: "dare", are: ["last:7/LtL", "forfeit:7"] },
        { check: "hp", is: 1 },
        { check: "carried", id: "dare", at: "owed", is: [] },
      ],
    },
  ],
};

/** Last to Leave's dare, taken with none open, and I Bet I Can's, taken beside it, as the screen shows them before any door. */
const LTL_OPEN = { bet: 2, forfeit: 7, pays: 10, now: "open", end: null } as const;
const BET_OPEN = { bet: 3, forfeit: 10, pays: 15, now: "open", end: null } as const;

// dare.step, played three times (promise 20): each dare open when another is taken raises the new one's forfeit by 3, so
// the second is at 10 beside the first's 7, and the third at 13 beside both; nothing refuses the third. One door judges
// all three: on two, with 2 bars to spare, it wins the dare on two and Double Dare's on bars to spare (2026-12-22), and
// loses the one on three, whose stepped forfeit of 10 lands. A3 r1:
// on *The Barricade*'s three Night Guards (nerve 14), whom I Bet I Can's spread and Double Dare's Loud leave loose.
const DARE_THREE: ModuleExample = {
  id: "dare-three",
  title: "Three dares in a turn: forfeits of 7, then 10 beside it, then 13 beside both; the door on two wins two and loses the one on three for 10",
  teaches: [],
  setup: {
    ...base,
    case: pieceCaseId({ key: "barricade" }),
    enemies: { G1: 1, G2: 2, G3: 3 },
    deck: [card("LtL", "last_to_leave"), card("Bet", "bet_i_can"), card("Double", "double_dare"), card("SelfieA", "selfie"), card("SelfieB", "selfie")],
    shuffles: [["LtL", "Bet", "Double", "SelfieA", "SelfieB"], ["SelfieA", "SelfieB"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open", is: [LTL_OPEN] }] },
    { act: { do: "play", card: "Bet", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open", is: [LTL_OPEN, BET_OPEN] }, { check: "can", do: { do: "play", card: "Double", target: null }, is: true }] },
    { act: { do: "play", card: "Double", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open", is: [LTL_OPEN, BET_OPEN, { bet: 2, forfeit: 13, pays: 15, now: "open", end: null, tight: true }] }] },
    { act: { do: "play", card: "SelfieA", target: "G1" } },
    { act: { do: "play", card: "SelfieB", target: "G2" } },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "events", id: "dare", are: ["won:10/LtL", "lost:10/Bet", "won:15/Double", "forfeit:10"] }, { check: "gold", is: 25 }] },
  ],
};

// dare.bet, promise 20: a dare card is used up when played. Last to Leave is out of the fight: the next turn's shuffle
// and hand are the other four cards.
const DARE_USED_UP: ModuleExample = {
  id: "dare-used-up",
  title: "A dare card is used up when played: Last to Leave leaves the fight, and the next turn's hand is the other four",
  teaches: [],
  setup: { ...MOTHS, deck: TWO_OF_THREE, shuffles: [["LtL", "FoundA", "FoundB", "Duck", "Bars"], ["Bars", "Duck", "FoundB", "FoundA"]] },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { expect: [{ check: "pile", pile: "exhausted", is: ["LtL"] }, { check: "hand", is: ["FoundA", "FoundB", "Duck", "Bars"] }] },
    { act: { do: "endTurn", payload: "press" } },
    { expect: [{ check: "hand", is: ["Bars", "Duck", "FoundB", "FoundA"] }, { check: "pile", pile: "exhausted", is: ["LtL"] }, { check: "can", do: { do: "play", card: "LtL", target: null }, is: false }] },
  ],
};

// dare.cage: a forfeit takes health and never a bar. A Hundred Days shuts the one moth in the cage in a cell of its own,
// which loses the dare and leaves Last to Leave's bars standing; the cage is empty at the turn's end, so they stand into
// the next turn, and the forfeit lands with the bars up.
const FORFEIT_BARS: ModuleExample = {
  id: "forfeit-bars",
  title: `A forfeit costs health and never a bar: it lands with ${LTL} bars standing, and they still stand`,
  teaches: [],
  setup: {
    ...MOTHS,
    deck: [card("LtL", "last_to_leave"), card("Found", "found_you"), card("Hundred", "hundred_days"), card("Duck", "duck"), card("Bars", "put_up_bars")],
    shuffles: [["LtL", "Found", "Hundred", "Duck", "Bars"], ["Found", "Duck", "Bars"]],
  },
  script: [
    { act: { do: "play", card: "LtL", target: null } },
    { act: { do: "play", card: "Found", target: "M1" } },
    { act: { do: "play", card: "Hundred", target: null } },
    { expect: [{ check: "observed", id: "dare", at: "open.0.now", is: "lost" }, { check: "observed", id: "cage", at: "bars", is: LTL }] },
    { act: { do: "endTurn", payload: "press" } },
    { afterEnemyTurn: [{ check: "hp", is: 62 }] },
    { expect: [{ check: "events", id: "dare", are: ["lost:7/LtL", "forfeit:7"] }, { check: "hp", is: 55 }, { check: "observed", id: "cage", at: "bars", is: LTL }] },
  ],
};

export const DARE_EXAMPLES: readonly ModuleExample[] = [
  DARE_MET,
  DARE_HELD,
  DARE_BURST,
  DARE_FORFEIT,
  DARE_EMPTY,
  DARE_SLAM,
  DARE_AFTER_SLAM,
  DARE_HUNDRED,
  DARE_SLAM_EMPTY,
  DARE_CLEARS_MET,
  DARE_CLEARS_OWED,
  DARE_SLAM_CLEARS,
  DARE_OWED_LANDS,
  DARE_TIGHT,
  DARE_LOOSE,
  DARE_AHEAD,
  DARE_AHEAD_UP,
  DARE_LAST_FIGHT,
  DARE_THREE,
  DARE_USED_UP,
  FORFEIT_BARS,
];
