// The client's own fixtures, for the few moments no wiki example or seeded run
// reaches, so the e2e cue census sees them and the e2e specs can measure them.
// Each is an executable example in the core's format: an encounter example
// states every shuffle (a deck of 5 is drawn whole); a run example inside a
// case (the wiki's `inCase`) states its first and rolls the rest from its seed.

import type { Check, Example, RunCheck, RunExample } from "@yard/core";
import { actionId, cardId, caseId, flagId, relicId } from "@yard/core";
// The wiki's shorthand for a run example inside a case, read by path as fixtures.ts reads its examples (request K9).
import { endTurn, expect, inCase, play } from "../../../../wiki/src/examples/dsl.ts";

const card = (label: string, id: string) => ({ label, card: cardId(id), upgraded: false });

/** Switcheroo at 1 energy closes a spend slot for the turn (SPEC §8.5 `spendLimit`, a padlock and `ui.lock`); no seeded greedy run plays it. */
const spendCut: Example = {
  id: "client-spend-cut",
  title: "A spend slot closed for the turn",
  teaches: [],
  setup: {
    difficulty: "regular",
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("ninth_street_shakedown"),
    deck: [card("Switch", "switcheroo"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("CaseFile", "case_file")],
    shuffles: [["Switch", "Jab", "Duck", "Snoop", "CaseFile"]],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [{ act: { do: "play", card: "Jab", target: "Mugger" } }, { act: { do: "play", card: "Duck", target: null } }, { act: { do: "play", card: "Switch", target: null } }],
};

/**
 * Pier Nine at night, a case whose picture rains in the style B stand-ins (SPEC §5.9; owner 2026-12-03: "if you can
 * do the rain effects for scenes where it's raining I kinda dig it"), so the stage's rain can be shot and checked
 * without a seeded run that happens to reach it.
 */
const pierNine: Example = {
  id: "client-pier-nine",
  title: "A truck off Pier Nine, in the rain",
  teaches: [],
  setup: {
    difficulty: "regular",
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("a_truck_off_pier_nine_act1"),
    deck: [card("JabA", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("JabB", "jab"), card("CaseFile", "case_file")],
    shuffles: [["JabA", "Duck", "Snoop", "JabB", "CaseFile"]],
    picks: [],
    // The pier has no enemies: the cold water is the fight (content-noir act1/street.ts).
    enemies: {},
  },
  script: [{ act: { do: "play", card: "Duck", target: null } }],
};

/**
 * Big Sal's back office with the Goon marked three ways (Exposed, Shaken, Bleeding), so a plate carries its fullest
 * chip row and the intents count statuses "by then" (VERIFY-client-b defects 1 and 2: at 1024 and 1280 the plate cut
 * its chips in half, and a three-line intent covered the Goon's head).
 */
const markedGoon: RunExample = {
  kind: "run",
  id: "client-marked-goon",
  title: "The Goon marked three ways in Big Sal's back office",
  teaches: [],
  // Big Sal waits behind his desk until Talk terms calls him, so two Ducks' keys fill it at the end of the turn and he
  // comes in beside his one boy (tune-fights, 2026-12-06: one Goon at the door, was two; uids: the Goon 1, Sal 2).
  setup: inCase("big_sals_back_office", {
    // Mark, not Cheap Shot (the one tuning, 2026-12-08): Cheap Shot's 9 on the Exposed Goon left him 4 HP and 4
    // Bleeding, so he bled out before his Grab and Sal's Shakedown had nothing to count by then.
    deck: [card("Skin", "get_under_his_skin"), card("Mark", "mark"), card("Friend", "mutual_friend"), card("Duck", "duck"), card("Duck2", "duck")],
    shuffles: [["Skin", "Mark", "Friend", "Duck", "Duck2"]],
    // The Goon grabs on turn 2 (a stated pick), so its Exposed rides on its chip and Sal's Shakedown after it counts it
    // "by then".
    picks: [{ actor: "Goon", turn: 2, action: actionId("grab") }],
    enemies: { Goon: 1, Sal: 2 },
  }),
  // After the plays the Goon carries all three; after the end of turn Sal stands beside him, in for turn 2 (rule 54).
  script: [play("Skin", "Goon"), play("Mark", "Goon"), play("Friend", "Goon"), endTurn("Duck", "Duck2")],
};

/**
 * Sorkin's back room on turn 1: the Scene's runner brings a Pickpocket and advances the rival, so the plaque reads
 * "The runner: 1 Pickpocket arrives and Advance 1" (VERIFY-client-b defect 3: the plaque cut the advance off).
 */
const sorkinRunner: RunExample = {
  kind: "run",
  id: "client-sorkin-runner",
  title: "The runner in Sorkin's back room",
  teaches: [],
  setup: inCase("sorkin_writes_everything_down", {
    deck: [card("Snoop", "snoop"), card("CaseFile", "case_file"), card("Duck", "duck"), card("Jab", "jab"), card("RoughUp", "rough_up")],
    shuffles: [["Snoop", "CaseFile", "Duck", "Jab", "RoughUp"]],
    enemies: { Ragpicker: 1 },
  }),
  script: [],
};

/**
 * The Jungle under the viaduct with "Not a bull" filled on turn 1: a long on-fill line ("When it fills, every Jungle
 * Buzzard flees and every Pickpocket flees.") under a DONE stamp (VERIFY-client-b: the old line ran 6 px past its
 * card's foot at 1440). Encounter v2 batch B2 (2026-12-04): the road kid stands with the Buzzard, both flee, and the
 * first yard bull comes in at once.
 */
const viaductFilled: RunExample = {
  kind: "run",
  id: "client-viaduct-filled",
  title: "Not a bull, filled",
  teaches: [],
  setup: inCase("the_jungle_under_the_viaduct", {
    deck: [card("TalkA", "sweet_talk"), card("TalkB", "sweet_talk"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [["TalkA", "TalkB", "Jab", "Duck", "Snoop"]],
    enemies: { Buzzard: 1, Kid: 2, Bull: 3 },
  }),
  script: [endTurn("TalkA", "TalkB")],
};

/**
 * The Ragman's Cart on turn 3, "Which cart" filled: "The good coat" is open, the two-way step (rule 37, narrowed;
 * ui-v2-additions section 2): defeat the Ragpicker, or 2 of lips or book, whichever comes first. No seeded run
 * reaches this street case (audit 5.2 B4), so the band's two-way tile is shot from here. Batch B4 (2026-12-04) made
 * Which cart 5 of lens or book and put a Debtor beside the picker: two Case Files on turn 1 and a Snoop on turn 2.
 */
const twoWay: RunExample = {
  kind: "run",
  id: "client-two-way",
  title: "The good coat, either way",
  teaches: [],
  setup: inCase("the_ragmans_cart_act1", {
    deck: [card("FileA", "case_file"), card("FileB", "case_file"), card("Talk", "sweet_talk"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("JabB", "jab"), card("DuckB", "duck"), card("TalkB", "sweet_talk"), card("Rye", "shot_of_rye")],
    shuffles: [["FileA", "FileB", "Talk", "Jab", "Duck", "Snoop", "JabB", "DuckB", "TalkB", "Rye"]],
    enemies: { Ragpicker: 1, Debtor: 2, Bull: 3 },
  }),
  script: [endTurn("FileA", "FileB"), endTurn("Snoop")],
};

/**
 * Twelve Dollars and a Watch after enemy turn 1: the Peacoat has come down beside the two Pickpockets, so the stage
 * stands him at his story size (1.5 of the detective's height; the maintainer asked for at least 1.3 at 1440 by 900
 * and 1280 by 720), his head in the intent lane and his bubble beside it.
 */
const peacoat: RunExample = {
  kind: "run",
  id: "client-peacoat",
  title: "The Peacoat comes down laughing",
  teaches: [],
  setup: inCase("twelve_dollars_and_a_watch", {
    deck: [card("Skin", "get_under_his_skin"), card("Cheap", "cheap_shot"), card("Friend", "mutual_friend"), card("Duck", "duck"), card("Jab", "jab")],
    shuffles: [["Skin", "Cheap", "Friend", "Duck", "Jab"]],
    enemies: { PickA: 1, PickB: 2, Peacoat: 3 },
  }),
  // Turn 1 marks the first Pickpocket, so a bubble counts "by then"; the end of turn brings the Peacoat down.
  script: [play("Skin", "PickA"), play("Cheap", "PickA"), endTurn()],
};

/**
 * Drinking (SPEC §6.5; rules 165-172; the owner's third design, 2026-12-04) under each relic that changes what a
 * marked card may do: the wiki's "drunk-the-night-after" night (two Bathtub Gins and a Shot of Rye to Drunk 5, then a
 * turn whose draw marks Needle Beer to miss and Case File's symbols dead, on the example's seed), with Iron Liver (an
 * Attack card marked to miss costs 1 more and hits, V34d) or Rosa's Tab (a card with dead symbols spends as 1 wild,
 * V34c). The wiki's own example is the plain night.
 */
function drunkNight(id: string, title: string, relic: string, three: readonly (Check | RunCheck)[], marks: readonly (Check | RunCheck)[]): RunExample {
  return {
    kind: "run",
    id,
    title,
    teaches: [],
    setup: inCase("ninth_street_shakedown", {
      relics: [relicId(relic)],
      deck: [
        card("GinA", "bathtub_gin"),
        card("GinB", "bathtub_gin"),
        card("Shot", "shot_of_rye"),
        card("DuckA", "duck"),
        card("SweetTalk", "sweet_talk"),
        card("NeedleBeer", "needle_beer"),
        card("Jab", "jab"),
        card("Snoop", "snoop"),
        card("Haymaker", "haymaker"),
        card("CaseFile", "case_file"),
        card("DuckB", "duck"),
        card("DuckC", "duck"),
      ],
      shuffles: [["GinA", "GinB", "Shot", "DuckA", "SweetTalk", "NeedleBeer", "Jab", "Snoop", "Haymaker", "CaseFile", "DuckB", "DuckC"]],
      enemies: { Mugger: 1, Pickpocket: 2 },
      seed: 189,
    }),
    script: [
      play("GinA"),
      play("GinB"),
      play("Shot"),
      expect(...three),
      endTurn("SweetTalk", "DuckA"),
      expect(...marks),
    ],
  };
}

const ironLiverNight = drunkNight("client-drunk-iron-liver", "Drunk 5 under Iron Liver", "iron_liver", [
  { check: "drunk", is: 5 },
  { check: "debuff", is: "Drunk 5: 40% miss, 20% dead symbols" },
], [
  { check: "misses", are: [] },
  { check: "dead", are: ["CaseFile"] },
  { check: "canSpend", card: "CaseFile", is: false },
]);
const rosasTabNight = drunkNight("client-drunk-rosas-tab", "Drunk 9 under Open Tab, which starts the night at 4", "rosas_tab", [{ check: "drunk", is: 9 }], [
  { check: "misses", are: ["NeedleBeer", "Jab"] },
  { check: "dead", are: ["NeedleBeer", "Jab", "Snoop", "CaseFile"] },
  { check: "canSpend", card: "CaseFile", is: true },
]);

/**
 * The two hand choices (SPEC §6.6) as a played card leaves them, so the word count reads every pending choice's screen
 * (screen look 2, defect 3: the scry screen held 54 words, and no counted encounter opened a choice). Stack the Deck puts
 * two cards on top of the draw pile; Process of Elimination Exhausts up to two.
 */
const choice = (id: string, title: string, label: string, cardIdOf: string): Example => ({
  id,
  title,
  teaches: [],
  setup: {
    difficulty: "regular",
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("ninth_street_shakedown"),
    deck: [card(label, cardIdOf), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("CaseFile", "case_file")],
    shuffles: [[label, "Jab", "Duck", "Snoop", "CaseFile"]],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [{ act: { do: "play", card: label, target: null } }],
});
const topdeckChoice = choice("client-topdeck", "Stack the Deck played: put two cards on top of the draw pile", "StackTheDeck", "stack_the_deck");
const exhaustChoice = choice("client-exhaust", "Process of Elimination played: Exhaust up to two cards", "Process", "process_of_elimination");

/**
 * The scry panel's two hardest rows (2026-12-06, BRIEF 5.12: a scry shows every card at once, and stacks): a second
 * Canvass after a first kept all four, so the panel holds the four placed and four new, eight at once; and a Canvass
 * that runs out of unseen cards after two, shuffles the discard pile in (rule 90) and turns up two more from it.
 */
const ninth = (deck: readonly (readonly [string, string])[], shuffles: readonly (readonly string[])[]): Example["setup"] => ({
  difficulty: "regular",
  hp: 70,
  gold: 99,
  relics: [],
  flags: [],
  case: caseId("ninth_street_shakedown"),
  deck: deck.map(([label, id]) => card(label, id)),
  shuffles: shuffles.map((s) => [...s]),
  picks: [],
  enemies: { Mugger: 1, Pickpocket: 2 },
});
const EIGHT: readonly (readonly [string, string])[] = [
  ["CanvassA", "canvass"], ["CanvassB", "canvass"], ["Jab", "jab"], ["Duck", "duck"], ["Gumshoe", "gumshoe"],
  ["Snoop", "snoop"], ["SweetTalk", "sweet_talk"], ["CaseFile", "case_file"], ["RoughUp", "rough_up"],
  ["Shot", "shot_of_rye"], ["JabB", "jab"], ["DuckB", "duck"], ["Peephole", "peephole"], ["SnoopB", "snoop"],
];
const scryEight: Example = {
  id: "client-scry-eight",
  title: "A second Canvass: four cards placed and four new, eight at once",
  teaches: [],
  setup: ninth(EIGHT, [EIGHT.map(([l]) => l)]),
  script: [
    { act: { do: "play", card: "CanvassA", target: null } },
    { act: { do: "scry", keep: ["Snoop", "SweetTalk", "CaseFile", "RoughUp"] } },
    { act: { do: "play", card: "CanvassB", target: null } },
  ],
};
const SHUFFLE: readonly (readonly [string, string])[] = [["Canvass", "canvass"], ["Jab", "jab"], ["Duck", "duck"], ["Gumshoe", "gumshoe"], ["CaseFile", "case_file"], ["Snoop", "snoop"], ["SweetTalk", "sweet_talk"]];
const scryShuffle: Example = {
  id: "client-scry-shuffle",
  title: "Canvass runs out of draw pile after two cards, and the discard pile is shuffled in",
  teaches: [],
  setup: ninth(SHUFFLE, [SHUFFLE.map(([l]) => l), ["Duck", "Jab"]]),
  script: [
    { act: { do: "play", card: "Jab", target: "Mugger" } },
    { act: { do: "play", card: "Duck", target: null } },
    { act: { do: "play", card: "Canvass", target: null } },
  ],
};

/**
 * The owner's own case (2026-12-06, BRIEF 5.12): "if I, say, scry 3, take 2 of them, rearrange them, and put 1 into
 * the discard, and then I scry 3 again, then I should actually see 5 cards". Eyes Open scries 3 and draws nothing:
 * the first keeps Case File then Snoop and discards Sweet Talk; the second shows those two and three new.
 */
const OWNER: readonly (readonly [string, string])[] = [
  ["EyesA", "eyes_open"], ["EyesB", "eyes_open"], ["Jab", "jab"], ["Duck", "duck"], ["Gumshoe", "gumshoe"],
  ["Snoop", "snoop"], ["SweetTalk", "sweet_talk"], ["CaseFile", "case_file"], ["RoughUp", "rough_up"], ["Shot", "shot_of_rye"], ["JabB", "jab"], ["DuckB", "duck"],
];
const scryOwner: Example = {
  id: "client-scry-owner",
  title: "Scry 3, keep 2 rearranged and discard 1, then scry 3 again: five cards",
  teaches: [],
  setup: ninth(OWNER, [OWNER.map(([l]) => l)]),
  script: [
    { act: { do: "play", card: "EyesA", target: null } },
    { act: { do: "scry", keep: ["CaseFile", "Snoop"] } },
    { act: { do: "play", card: "EyesB", target: null } },
  ],
};

/**
 * Twelve at once: two Canvasses and a Peephole kept all they turned up, so a second Peephole shows ten placed and two
 * new. Past the 10th card a number takes two digits (scry look, defect 4, 2026-12-06: an 11th card had no key).
 */
const TWELVE: readonly (readonly [string, string])[] = [
  ["CanvassA", "canvass"], ["CanvassB", "canvass"], ["PeepA", "peephole"], ["PeepB", "peephole"], ["Jab", "jab"],
  ["Duck", "duck"], ["Gumshoe", "gumshoe"], ["Snoop", "snoop"], ["SweetTalk", "sweet_talk"], ["CaseFile", "case_file"],
  ["RoughUp", "rough_up"], ["Shot", "shot_of_rye"], ["JabB", "jab"], ["DuckB", "duck"], ["SnoopB", "snoop"],
  ["GumshoeB", "gumshoe"], ["CaseFileB", "case_file"], ["RoughUpB", "rough_up"],
];
const twelveKept = ["Duck", "Gumshoe", "Snoop", "SweetTalk", "CaseFile", "RoughUp", "Shot", "JabB", "DuckB", "SnoopB"];
const scryTwelve: Example = {
  id: "client-scry-twelve",
  title: "A second Peephole over a window of ten: twelve at once",
  teaches: [],
  setup: ninth(TWELVE, [TWELVE.map(([l]) => l)]),
  script: [
    { act: { do: "play", card: "CanvassA", target: null } },
    { act: { do: "scry", keep: twelveKept.slice(0, 4) } },
    { act: { do: "play", card: "CanvassB", target: null } },
    { act: { do: "scry", keep: twelveKept.slice(0, 8) } },
    { act: { do: "play", card: "PeepA", target: null } },
    { act: { do: "scry", keep: twelveKept } },
    { act: { do: "play", card: "PeepB", target: null } },
  ],
};

/**
 * A scry with nothing left to turn up: Crime Scene, played here, asks for the hand to put on top of an empty draw pile;
 * the four put there, it scries 5 with no unseen card and an empty discard pile, so the panel shows the window alone
 * (rule 86; scry look, defect 5, 2026-12-06: such a scry did nothing at all). The test makes the four choices.
 */
const WINDOW_ONLY: readonly (readonly [string, string])[] = [["Crime", "crime_scene"], ["Jab", "jab"], ["Duck", "duck"], ["Gumshoe", "gumshoe"], ["Snoop", "snoop"]];
const scryWindowOnly: Example = {
  id: "client-scry-window-only",
  title: "Crime Scene over an empty draw pile: the scry shows the window alone",
  teaches: [],
  setup: ninth(WINDOW_ONLY, [WINDOW_ONLY.map(([l]) => l)]),
  script: [
    { act: { do: "play", card: "Crime", target: null } },
  ],
};

export const clientExamples: readonly (Example | RunExample)[] = [spendCut, pierNine, markedGoon, sorkinRunner, viaductFilled, twoWay, peacoat, ironLiverNight, rosasTabNight, topdeckChoice, exhaustChoice, scryEight, scryShuffle, scryOwner, scryTwelve, scryWindowOnly];
