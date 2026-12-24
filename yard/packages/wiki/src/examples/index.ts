// The wiki's own executable examples (bible part 3 section 1 puts "the
// executable examples" in this package beside content-noir's). Each states
// every random result, runs through the real core in every build, and is
// shown on the pages of the rules it teaches. Small decks keep each turn's
// hand fixed: a deck of 5 is drawn whole every turn.

import type { Example, RunExample } from "@yard/core";
import { actionId, cardId } from "@yard/core";
import { caseExamples } from "./case.ts";
import { runExamples } from "./run.ts";
import { turnExamples } from "./turn.ts";
import { drunkExamples } from "./drunk.ts";
import { formExamples } from "./forms.ts";
import { ASHWORTH_STUDY, BIG_SAL_OFFICE, CASE_FILE, DUCK, GUMSHOE, JAB, NINTH_STREET, ROUGH_UP, SHOT_OF_RYE, SNOOP, SWEET_TALK, TAR_STREET } from "@yard/content-noir";

const CROSS_REFERENCE = cardId("cross_reference");
const MARK = cardId("mark");
const KNUCKLE_UP = cardId("knuckle_up");
const PAYDAY = cardId("payday");
const BOURBON = cardId("bourbon");
const BATHTUB_GIN = cardId("bathtub_gin");
const SMOKING_GUN = cardId("smoking_gun");
const ACE_IN_THE_HOLE = cardId("ace_in_the_hole");

const regular = { difficulty: "regular", hp: 70, gold: 99, relics: [], flags: [], acting: true } as const;
const card = (label: string, id: typeof JAB) => ({ label, card: id, upgraded: false });
const endTurn = (...spend: string[]) => ({ act: { do: "endTurn", spend, optionalFirst: false } }) as const;
const play = (c: string, target: string | null = null) => ({ act: { do: "play", card: c, target } }) as const;

/** Grit adds to each hit, Shaken takes a third off after it, and the shown intent says so before the enemy acts. */
const gritAndShaken: Example = {
  id: "grit-and-shaken",
  title: "Grit, Shaken and the number an intent shows",
  teaches: [13, 47, 52, 65, 72, 73, 75, 76, 91, 154, 155],
  setup: {
    ...regular,
    case: NINTH_STREET,
    deck: [card("DuckA", DUCK), card("DuckB", DUCK), card("SweetTalk", SWEET_TALK), card("Jab", JAB), card("Snoop", SNOOP)],
    shuffles: [
      ["DuckA", "DuckB", "SweetTalk", "Jab", "Snoop"],
      ["SweetTalk", "Jab", "DuckA", "DuckB", "Snoop"],
    ],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [
    {
      expect: [
        // tune-attrition (2026-12-05): the Mugger swings from his first turn and gains 2 Grit each time (ruling 17).
        { check: "intent", actor: "Mugger", is: "Swing: 4 damage and gains 2 Grit" },
        { check: "intent", actor: "Pickpocket", is: "Jostle 6" },
        { check: "incoming", is: 10 },
      ],
    },
    play("DuckA"),
    { expect: [{ check: "block", is: 5 }] },
    // The Swing's 3 and 2 of the Jostle's 5 go into the Block; the Mugger's Grit is 2 after his swing.
    endTurn(),
    { afterEnemyTurn: [{ check: "hp", is: 65 }, { check: "block", is: 0 }, { check: "status", unit: "Mugger", status: "grit", is: 2 }] },
    {
      expect: [
        { check: "turn", is: 2 },
        { check: "block", is: 0 },
        { check: "hand", is: ["SweetTalk", "Jab", "DuckA", "DuckB", "Snoop"] },
        { check: "paired", are: ["DuckA", "DuckB"] },
        // 3 plus his 2 Grit (rules 47, 73).
        { check: "intent", actor: "Mugger", is: "Swing: 6 damage and gains 2 Grit" },
        { check: "intent", actor: "Pickpocket", is: "Duck Away: gains 6 Block" },
        { check: "incoming", is: 6 },
      ],
    },
    // Shaken takes a third off after the Grit: 5 x 2/3 = 3.33, rounded down (rule 75).
    play("SweetTalk", "Mugger"),
    { expect: [{ check: "status", unit: "Mugger", status: "shaken", is: 2 }, { check: "intent", actor: "Mugger", is: "Swing: 4 damage and gains 2 Grit" }, { check: "incoming", is: 4 }] },
    endTurn(),
    { afterEnemyTurn: [{ check: "hp", is: 61 }, { check: "status", unit: "Mugger", status: "shaken", is: 1 }] },
    // His Grit is 4 now: 7 x 2/3 = 4.67, rounded down.
    { expect: [{ check: "turn", is: 3 }, { check: "intent", actor: "Mugger", is: "Swing: 5 damage and gains 2 Grit" }] },
  ],
};

/**
 * Exposed on you multiplies an attack by 1.5 and rounds down, counting from the intent before it in the same enemy turn;
 * it drops at the end of your turn, so the Goon applies 2. A step's on-fill effect calls the next wave: Big Sal stands
 * when the talk is done (encounter v2 6.4), and acts in that enemy turn after his boy's grab. Since tune-fights
 * (2026-12-06) one boy keeps his door and Sal would get up on turn 2 anyway.
 */
const exposedRounding: Example = {
  id: "exposed-rounds-down",
  title: "Exposed, rounding down, and a wave a step calls",
  teaches: [46, 47, 48, 51, 54, 55, 65, 74, 76, 138, 154, 176],
  setup: {
    ...regular,
    case: BIG_SAL_OFFICE,
    deck: [card("JabA", JAB), card("JabB", JAB), card("DuckA", DUCK), card("DuckB", DUCK), card("Snoop", SNOOP)],
    shuffles: [
      ["JabA", "JabB", "DuckA", "DuckB", "Snoop"],
      ["JabA", "JabB", "DuckA", "DuckB", "Snoop"],
      ["JabA", "JabB", "DuckA", "DuckB", "Snoop"],
    ],
    picks: [
      { actor: "Goon", turn: 1, action: actionId("grab") },
      { actor: "Goon", turn: 2, action: actionId("punch") },
      { actor: "Goon", turn: 3, action: actionId("punch") },
    ],
    enemies: { Goon: 1, Sal: 2 },
  },
  script: [
    {
      expect: [
        { check: "enemies", are: ["Goon"] },
        { check: "intent", actor: "Goon", is: "Grab: 4 damage and 2 Exposed on you" },
        { check: "intent", actor: "scene", is: "none" },
        { check: "incoming", is: 4 },
      ],
    },
    // Two keys fill Talk terms, whose on-fill calls the next wave: Big Sal stands at once, showing his Shakedown, but he
    // came in during your turn, so he is just in and sits this enemy turn out (rules 54, 138, 176; the owner, 2026-12-06,
    // BRIEF 5.8: "they should not attack right away"). Only his boy's grab lands: 3, and 2 Exposed on you.
    endTurn("DuckA", "DuckB"),
    { afterEnemyTurn: [{ check: "hp", is: 66 }, { check: "status", unit: "player", status: "exposed", is: 2 }, { check: "enemies", are: ["Goon", "Sal"] }] },
    {
      expect: [
        { check: "turn", is: 2 },
        { check: "status", unit: "player", status: "exposed", is: 2 },
        // Your Exposed drops to 1 at the end of your turn, before they act, and still counts: 13 x 1.5 = 19.5, and 9 x 1.5 =
        // 13.5, rounded down (rules 47, 65, 74, 76).
        { check: "intent", actor: "Sal", is: "Shakedown 19" },
        { check: "intent", actor: "Goon", is: "Punch 13" },
        { check: "incoming", is: 32 },
      ],
    },
    endTurn(),
    { afterEnemyTurn: [{ check: "hp", is: 34 }, { check: "status", unit: "player", status: "exposed", is: 1 }, { check: "enemies", are: ["Goon", "Sal"] }] },
    // Your last stack of Exposed drops at the end of turn 3, before the enemies act, so the intent shows 7 again (rule 47).
    // His boy already stands, so Call the Boys brings none (rule 55): it does nothing, and shows so with 0 (rule 155).
    {
      expect: [
        { check: "turn", is: 3 },
        { check: "intent", actor: "Goon", is: "Punch 9" },
        { check: "intent", actor: "Sal", is: "Call the Boys: 1 Goon arrives, up to 1 Goon (does nothing now)" },
        { check: "incoming", is: 9 },
      ],
    },
  ],
};

/**
 * Four different symbols spent make a Hunch; two spent cards that place nothing make the Floor's wild; the last step ends
 * the case at once. Tar Street's fire burns 5 a turn and 8 once the door is open (encounter v2 6.3; the owner,
 * 2026-12-04: "I don't want a timer."), so its number changes when the door fills, not by the turn (rule 139).
 */
const hunchAndFloor: Example = {
  id: "hunch-and-floor",
  title: "A Hunch, a bad hand, and closing a case",
  teaches: [2, 21, 22, 23, 25, 26, 27, 28, 29, 31, 33, 39, 40, 49, 66, 96, 98, 100, 139],
  setup: {
    ...regular,
    case: TAR_STREET,
    deck: [card("CrossRef", CROSS_REFERENCE), card("SweetTalk", SWEET_TALK), card("Snoop", SNOOP), card("CaseFile", CASE_FILE), card("Jab", JAB)],
    shuffles: [
      ["CrossRef", "SweetTalk", "Snoop", "CaseFile", "Jab"],
      ["Snoop", "CaseFile", "CrossRef", "SweetTalk"],
      ["Jab", "Snoop", "CaseFile", "CrossRef", "SweetTalk"],
    ],
    picks: [],
    enemies: {},
  },
  script: [
    // The smoke has a card off the first draw: the Jab stays on the deck.
    { expect: [{ check: "hand", is: ["CrossRef", "SweetTalk", "Snoop", "CaseFile"] }, { check: "intent", actor: "scene", is: "Smoke: 4 damage to you" }, { check: "incoming", is: 4 }] },
    // Lens, key, book and lips: a Hunch's wild. Lens and lips find her; the key and the wild open the door, and the fire
    // through it burns 8 at once; the book is lost.
    endTurn("CrossRef", "SweetTalk"),
    { afterEnemyTurn: [{ check: "case", steps: ["done", "done", [0, 3]] }, { check: "hp", is: 62 }] },
    // With the door open the smoke is out of it, and the draw is five again.
    { expect: [{ check: "turn", is: 2 }, { check: "hand", is: ["Jab", "Snoop", "CaseFile", "CrossRef", "SweetTalk"] }, { check: "intent", actor: "scene", is: "Flames: 8 damage to you" }, { check: "incoming", is: 8 }] },
    // Lens, lens and book fit no open step: the Floor's wild is the window's first.
    endTurn("Snoop", "CaseFile"),
    { afterEnemyTurn: [{ check: "case", steps: ["done", "done", [1, 3]] }, { check: "hp", is: 54 }] },
    // Boot, lens, key and book: another Hunch, and the boot, the key and its wild are more than the window still asks.
    endTurn("Jab", "CrossRef"),
    { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 3 }, { check: "hp", is: 59 }, { check: "gold", is: 116 }] },
  ],
};

/** Bleeding hurts as its owner acts and then loses a stack; an Exhausted card is gone until the encounter ends. */
const bleedingAndExhaust: Example = {
  id: "bleeding-and-exhaust",
  title: "Bleeding, Grit on you, and Exhaust",
  teaches: [6, 16, 52, 73, 77, 78],
  setup: {
    ...regular,
    case: NINTH_STREET,
    deck: [card("SizeHimUp", MARK), card("KnuckleUp", KNUCKLE_UP), card("Payday", PAYDAY), card("DuckA", DUCK), card("DuckB", DUCK)],
    shuffles: [
      ["SizeHimUp", "KnuckleUp", "Payday", "DuckA", "DuckB"],
      ["SizeHimUp", "KnuckleUp", "DuckA", "DuckB"],
    ],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [
    play("SizeHimUp", "Pickpocket"),
    play("KnuckleUp"),
    play("Payday"),
    { expect: [{ check: "status", unit: "Pickpocket", status: "bleeding", is: 6 }, { check: "status", unit: "player", status: "grit", is: 3 }] },
    endTurn(),
    { afterEnemyTurn: [{ check: "status", unit: "Pickpocket", status: "bleeding", is: 5 }, { check: "hp", is: 60 }] },
    { expect: [{ check: "turn", is: 2 }, { check: "hand", is: ["SizeHimUp", "KnuckleUp", "DuckA", "DuckB"] }, { check: "status", unit: "player", status: "grit", is: 3 }] },
  ],
};

/** Drinks give energy and add Drunk; Drunk drops by 1 as your next turn starts, and unused energy is lost. */
const drinking: Example = {
  id: "drinking",
  title: "Drinking: energy now, Drunk after",
  teaches: [6, 13, 17, 80, 82],
  setup: {
    ...regular,
    case: NINTH_STREET,
    deck: [card("Gin", BATHTUB_GIN), card("BourbonA", BOURBON), card("BourbonB", BOURBON), card("Jab", JAB), card("Duck", DUCK)],
    shuffles: [
      ["Gin", "BourbonA", "BourbonB", "Jab", "Duck"],
      ["BourbonA", "BourbonB", "Jab", "Duck"],
    ],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [
    play("Gin"),
    { expect: [{ check: "drunk", is: 2 }, { check: "energy", is: 6 }] },
    play("BourbonA"),
    play("BourbonB"),
    // Nothing happens on the turn you drink; the screen says what the next turn will read (rule 172).
    { expect: [{ check: "drunk", is: 4 }, { check: "energy", is: 10 }, { check: "nextDrunk", is: "Next turn reads Drunk 4: 20% miss, 20% dead symbols; then Drunk 3: 20% miss, 0% dead symbols" }] },
    endTurn(),
    { expect: [{ check: "turn", is: 2 }, { check: "drunk", is: 3 }, { check: "energy", is: 3 }, { check: "hand", is: ["BourbonA", "BourbonB", "Jab", "Duck"] }] },
  ],
};

/** Scry shows the next unseen cards all at once and is answered once; you draw from the front of your window first. */
const scryWindow: Example = {
  id: "scry-and-the-window",
  title: "Scry and the window",
  teaches: [14, 19, 25, 85, 86, 88, 91],
  setup: {
    ...regular,
    case: NINTH_STREET,
    deck: [
      card("Snoop", SNOOP), card("JabA", JAB), card("DuckA", DUCK), card("DuckB", DUCK), card("Shot", SHOT_OF_RYE),
      card("CaseFile", CASE_FILE), card("Gumshoe", GUMSHOE), card("SweetTalk", SWEET_TALK), card("RoughUp", ROUGH_UP), card("JabB", JAB),
    ],
    shuffles: [
      ["Snoop", "JabA", "DuckA", "DuckB", "Shot", "CaseFile", "Gumshoe", "SweetTalk", "RoughUp", "JabB"],
      ["Shot", "Gumshoe", "Snoop", "JabA", "DuckA", "DuckB", "SweetTalk"],
    ],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [
    { expect: [{ check: "hand", is: ["Snoop", "JabA", "DuckA", "DuckB", "Shot"] }, { check: "paired", are: ["DuckA", "DuckB"] }] },
    play("Snoop"),
    { expect: [{ check: "scry", window: [], revealed: ["CaseFile", "Gumshoe", "SweetTalk"], shuffledAt: null }] },
    // One answer: Sweet Talk in front, then Case File; Gumshoe, left out, goes to the discard pile.
    { act: { do: "scry", keep: ["SweetTalk", "CaseFile"] } },
    { expect: [{ check: "hand", is: ["JabA", "DuckA", "DuckB", "Shot", "SweetTalk"] }, { check: "paired", are: ["DuckA", "DuckB", "Shot", "SweetTalk"] }] },
    endTurn(),
    { expect: [{ check: "turn", is: 2 }, { check: "hand", is: ["CaseFile", "RoughUp", "JabB", "Shot", "Gumshoe"] }] },
  ],
};

/** A Both card's symbols are spent as well as played, outside the spend limit; a Pocket card stays at the left of your next hand. */
const bothAndPocket: Example = {
  id: "both-and-pocket",
  title: "Both and Pocket",
  teaches: [7, 8, 22, 28, 34, 37, 91, 93],
  setup: {
    ...regular,
    case: NINTH_STREET,
    deck: [
      card("Gun", SMOKING_GUN), card("Ace", ACE_IN_THE_HOLE), card("JabA", JAB), card("SweetTalk", SWEET_TALK), card("DuckA", DUCK),
      card("DuckB", DUCK), card("Snoop", SNOOP), card("JabB", JAB), card("CaseFile", CASE_FILE), card("Gumshoe", GUMSHOE),
    ],
    shuffles: [["Gun", "Ace", "JabA", "SweetTalk", "DuckA", "DuckB", "Snoop", "JabB", "CaseFile", "Gumshoe"]],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [
    play("Gun", "Mugger"),
    endTurn("JabA", "SweetTalk"),
    { afterEnemyTurn: [{ check: "case", steps: ["done", [2, 5]] }] },
    {
      expect: [
        { check: "turn", is: 2 },
        { check: "hand", is: ["Ace", "DuckB", "Snoop", "JabB", "CaseFile", "Gumshoe"] },
        { check: "paired", are: ["Ace", "DuckB", "CaseFile", "Gumshoe"] },
        { check: "case", steps: ["done", [2, 5]] },
      ],
    },
  ],
};

/** The Ashworth study: an optional step filled first, the Butler's meter, and the Rewrite it ends in, which keeps the progress on its step. */
const studyRewrite: Example = {
  id: "optional-rival-rewrite",
  title: "An optional step, a rival's meter, and a Rewrite",
  teaches: [23, 28, 30, 32, 41, 42, 43, 44, 60],
  setup: {
    ...regular,
    case: ASHWORTH_STUDY,
    deck: [card("SweetTalk", SWEET_TALK), card("Duck", DUCK), card("Jab", JAB), card("CrossRef", CROSS_REFERENCE), card("Gumshoe", GUMSHOE)],
    shuffles: Array.from({ length: 5 }, () => ["SweetTalk", "Duck", "Jab", "CrossRef", "Gumshoe"]),
    picks: [1, 2, 3, 4].flatMap((turn) => ["Goon", "Rung"].map((actor) => ({ actor, turn, action: actionId("punch") }))),
    enemies: { Butler: 1, Goon: 2, Rung: 3, Driver: 4 },
  },
  script: [
    { expect: [{ check: "case", steps: [[0, 5], [0, 3]] }, { check: "optional", is: [0, 1] }, { check: "meter", is: 0 }, { check: "spendLimit", is: 2 }, { check: "intent", actor: "Butler", is: "Reach for the Bell: 1 Goon arrives" }] },
    play("Jab", "Goon"),
    { expect: [{ check: "enemyHp", enemy: "Goon", is: 12 }] },
    // The optional step goes first: it takes the key it needs, and the lips, which no step takes, are lost.
    { act: { do: "endTurn", spend: ["SweetTalk", "Duck"], optionalFirst: true } },
    { afterEnemyTurn: [{ check: "case", steps: [[0, 5], [0, 3]] }, { check: "meter", is: 0 }, { check: "enemies", are: ["Butler", "Goon", "Rung"] }] },
    { expect: [{ check: "turn", is: 2 }, { check: "optional", is: "done" }, { check: "intent", actor: "Butler", is: "Feed the Fire: Advance 1" }] },
    play("Jab", "Goon"),
    // Cross-Reference shows lens, key and book and Gumshoe lens and key: the search takes four of them, and the book is lost.
    endTurn("CrossRef", "Gumshoe"),
    { afterEnemyTurn: [{ check: "case", steps: [[4, 5], [0, 3]] }, { check: "meter", is: 1 }] },
    // The search filled, its call brings the driver.
    endTurn("Duck"),
    { afterEnemyTurn: [{ check: "case", steps: ["done", [0, 3]] }, { check: "enemies", are: ["Butler", "Goon", "Rung", "Driver"] }] },
    play("Jab", "Goon"),
    endTurn("Duck"),
    // The meter fills: the letter is in the fire, and the cabinet asks for books now, and keeps the 1 already on it.
    { afterEnemyTurn: [{ check: "case", steps: ["done", [1, 4]] }, { check: "meter", is: 2 }] },
  ],
};

export const wikiExamples: readonly (Example | RunExample)[] = [
  gritAndShaken,
  exposedRounding,
  hunchAndFloor,
  bleedingAndExhaust,
  drinking,
  scryWindow,
  bothAndPocket,
  studyRewrite,
  ...turnExamples,
  ...drunkExamples,
  ...formExamples,
  ...caseExamples,
  ...runExamples,
];
