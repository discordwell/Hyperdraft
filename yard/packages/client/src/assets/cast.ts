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
export const FIGURES = ["bridget", "landlady", "lottie", "june", "tuesday", "sorkin", "drifter", "driver"] as const;
export const VOICES = ["doc", "desk_sergeant", "housekeeper", "brakeman", "super", "motorman"] as const;

/**
 * A person with no figure painted yet, drawn as an Act 1 figure that is painted, at bystander scale and placed by that
 * figure's own manifest entry, until `person.<id>` is on disk: the drifter as the Jungle Buzzard's idle (encounter v2
 * §7, the Paddy Wagon), and the truck's driver as the Goon's, a working man in a cap and braces (Pier Nine has no Goon
 * to be taken for him).
 */
export const FIGURE_STANDS_AS: Readonly<Partial<Record<(typeof FIGURES)[number], string>>> = { drifter: "jungle_buzzard", driver: "goon" };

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
