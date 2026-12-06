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
export const SPEAKERS = ["landlady", "drifter", "desk_sergeant", "brakeman", "motorman", "super", "housekeeper"] as const;
export type PersonId = (typeof PEOPLE)[number];
export type SpeakerId = (typeof SPEAKERS)[number];

/**
 * Content's people (rule 184) as the art draws them: a full figure, `person.<id>`, for each who stands in the
 * picture, and none for a voice that speaks from out of it (encounter v2 §7: the desk sergeant, the housekeeper, the
 * brakeman, Doc at the edge). A test fails when content names a person in neither list.
 */
export const FIGURES = ["bridget", "landlady", "lottie", "june", "tuesday", "sorkin", "drifter", "driver"] as const;
export const VOICES = ["doc", "desk_sergeant", "housekeeper", "brakeman", "super", "motorman"] as const;

/**
 * The figures a cast enemy is drawn as (art top-up 3, 2026-12-05): each a character of its own in the finals' manifest,
 * with idle, attack and hit facing left. Which one a standing enemy shows is the manifest's `casts` (stage/casting.ts).
 */
export const CAST_FIGURES = ["debtor_june", "debtor_leon", "debtor_haller", "debtor_stanley", "debtor_yard_man_1", "debtor_yard_man_2", "debtor_yard_man_3"] as const;

/** Each cast name in content, to the person whose bust it shows, or null for a nameless face ("a yard man"). */
export const CAST: Readonly<Record<string, PersonId | null>> = {
  "June Lacey": "june",
  "Leon Hatch": "leon",
  "Fritz Haller": "haller",
  "Stanley Kowalczyk": "stanley",
  "a yard man": null,
  // Somebody's Been in Her Room's last wave (encounter v2 6.2): a Mugger under the name, no portrait of his own.
  "the Ragman's yard man": null,
  // Encounter v2 batch B2 (2026-12-04): the people the ten cases it staged name over an enemy, none with a portrait.
  "the lawyer's man": null,
  "the road kid": null,
  "the footman": null,
  "the Alderman's driver": null,
  "the gate bull": null,
  "the yard boss": null,
  "the Packard's driver": null,
  "their collector": null,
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
};
