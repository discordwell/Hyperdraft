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
export type PersonId = (typeof PEOPLE)[number];

/**
 * Content's people (rule 184) as the art draws them: a full figure, `person.<id>`, for each who stands in the
 * picture, and none for a voice that speaks from out of it (encounter v2 §7: the desk sergeant, the housekeeper, the
 * brakeman, Doc at the edge). A test fails when content names a person in neither list.
 */
export const FIGURES = ["bridget", "landlady", "lottie", "june", "tuesday", "sorkin"] as const;
export const VOICES = ["doc", "desk_sergeant", "housekeeper", "brakeman"] as const;

/** Each cast name in content, to the person whose bust it shows, or null for a nameless face ("a yard man"). */
export const CAST: Readonly<Record<string, PersonId | null>> = {
  "June Lacey": "june",
  "Leon Hatch": "leon",
  "Fritz Haller": "haller",
  "Stanley Kowalczyk": "stanley",
  "a yard man": null,
  // Somebody's Been in Her Room's last wave (encounter v2 6.2): a Mugger under the name, no portrait of his own.
  "the Ragman's yard man": null,
};
