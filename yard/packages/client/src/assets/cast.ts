// The story's people who get a portrait bust (story §7, §8 and §13), and every
// name content casts over an enemy (rule 146), so a lead card or a Debtor can
// show whose face it is. A test fails when content casts a name this file
// does not know.

/** Augie, the eight recurring characters of story §7, and the seven named lead characters. */
export const PEOPLE = [
  "augie",
  "dot",
  "ida",
  "tuesday",
  "strand",
  "rosa",
  "doc",
  "benny",
  "hale",
  "june",
  "leon",
  "lottie",
  "stanley",
  "sorkin",
  "bridget",
  "haller",
] as const;

/**
 * Everyone else who speaks a line, with a bust of their own (art top-up 2, 2026-12-05: the landlady, the drifter and the
 * five voices), so every line shows its speaker's face; in the order the art paints them (tools/art/people.ts).
 */
export const SPEAKERS = ["landlady", "drifter", "desk_sergeant", "brakeman", "motorman", "super", "housekeeper", "chairman", "shift_boss", "ostrow"] as const;
export type PersonId = (typeof PEOPLE)[number];
export type SpeakerId = (typeof SPEAKERS)[number];

/**
 * Content's people (rule 184) as the art draws them: a full figure, `person.<id>`, for each who stands in the
 * picture, and none for a voice that speaks from out of it (encounter v2 §7: the desk sergeant, the housekeeper, the
 * brakeman, Doc at the edge). A test fails when content names a person in neither list.
 */
export const FIGURES = ["bridget", "landlady", "lottie", "june", "tuesday", "sorkin", "drifter", "driver", "dot", "rosa", "chairman", "inspector", "men_in_the_forms", "hale", "foreman"] as const;
// Ida speaks on the ending's doorstep panel (story v3 7.4), a painting, and stands in no fight; the county clerk asks the
// plaintiff's name in Act 3's opening (story v3 7.3), his hand at the barred window, and stands in no fight.
export const VOICES = ["doc", "desk_sergeant", "housekeeper", "brakeman", "super", "motorman", "strand", "shift_boss", "ida", "clerk"] as const;

/**
 * Acts 2 and 3's people who fall back on an enemy's idle at bystander scale where their own figure is not on disk
 * (run-whole R2, R12: Benny at the Bell's front door, the old sandhog at the picket line, the trapped sandhog in Section
 * Four): person id to that enemy. A row shows its own `person.<id>` first (resolve.ts), so since art top-up 4 (the late
 * notes, 2026-12-07 22:55) the two sandhogs stand as their own paintings, and Benny, painted as no person, as Benny
 * Lusk's. The art tools make no job for these.
 */
export const DRAWN_AS_ENEMY: Readonly<Record<string, string>> = { benny: "benny_lusk", old_sandhog: "sandhog", trapped_sandhog: "sandhog" };

/** Which way a person drawn as an enemy faces in their own painting (the finals' manifest `people[<id>].facing`). */
export const DRAWN_FACING: Readonly<Record<string, "left" | "right">> = { old_sandhog: "right", trapped_sandhog: "left" };

/** People painted into their plate: placed, never drawn. None since art top-up 4 painted the trapped sandhog (lying pinned, height 0.21). */
export const PAINTED_IN: readonly string[] = [];

/** Figures a stage person may wear in place of their own (core `StageView.people[].figure`): Dot in the League's coat. */
export const ALT_FIGURES = ["dot_league"] as const;

/** A speaker whose bust is painted under another name (art-acts: the inspector's portrait is `bust.ostrow`). */
export const BUST_OF: Readonly<Record<string, string>> = { inspector: "ostrow" };

/**
 * The figures a cast enemy is drawn as (art top-up 3, 2026-12-05): each a character of its own in the finals' manifest,
 * with idle, attack and hit facing left. Which one a standing enemy shows is the manifest's `casts` (stage/casting.ts).
 */
export const CAST_FIGURES = ["debtor_june", "debtor_leon", "debtor_haller", "debtor_stanley", "debtor_yard_man_1", "debtor_yard_man_2", "debtor_yard_man_3"] as const;

/**
 * Each cast name in content, to the person whose bust it shows, or null for a nameless face ("a yard man"). The names
 * are the words table's (BUILD-WORDS W1, 2026-12-09); a name it cuts stays until W7 takes it off its plate.
 */
export const CAST: Readonly<Record<string, PersonId | null>> = {
  "June Lacey": "june",
  "Leon Hatch": "leon",
  "Fritz Haller": "haller",
  "Stanley Kowalczyk": "stanley",
  "a yard man": null,
  // Somebody's Been in Her Room's last wave (encounter v2 6.2): a Mugger under the name, no portrait of his own.
  "the Ragman's man": null,
  // Encounter v2 batch B2 (2026-12-04): the people the ten cases it staged name over an enemy, none with a portrait.
  "the lawyer's man": null,
  "the road kid": null,
  "the footman": null,
  "the Ashworths' driver": null,
  "the gate bull": null,
  "the yard boss": null,
  "the Packard's driver": null,
  "the collector": null,
  // Encounter v2 batches B3 and B4 (2026-12-04): the names the elites and the street cases give their enemies, none
  // with a portrait (Stanley Kowalczyk, above, has his).
  "the shell man": null,
  "the muscle": null,
  "the beat cop": null,
  "the big one": null,
  "the little one": null,
  "the crowd's champion": null,
  "the stoolie": null,
  "the wagon cop": null,
  "the wagon driver": null,
  "the yard bull": null,
  "the new man": null,
  "the new man's partner": null,
  "the jostler": null,
  "the lifter": null,
  "the motorman's friend": null,
  // Acts 2 and 3 (yard-acts, 2026-12-06): the names the cases give their enemies, none with a portrait.
  ...Object.fromEntries(
    [
      "the dry squad dick", "Coyle's man", "Coyle's gun", "the dock boss", "the harbor dick", "the walking delegate", "the company cop", "the gang boss", "Dunne's gunman", "the sergeant", "Coyle's bagman",
      "the night man", "the man with the kerosene", "the stoker", "his choir", "Gus's detective", "Benny's driver", "the numbers man", "his muscle", "the lookout",
      "the night boss", "the brother", "Feeney", "the widow's brother", "the bag man", "the special policeman", "the one with the suitcase", "the dry agent",
      "the house usher", "a footman", "a guest who doesn't run", "the night porter", "the man in the rain", "the League's usher", "the hearse man", "a masked gentleman", "the gentleman's man",
      "the Hill's lamplighter", "the League's brother", "the Forty-First", "the back row", "the night clerk", "the corner's lamplighter", "the undertaker's man", "the chalker",
      "the cart driver", "the undertaker", "the hymn-singer", "an usher boarding",
    ].map((n) => [n, null]),
  ),
};
