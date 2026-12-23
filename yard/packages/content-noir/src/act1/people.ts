// Act 1's people: those a picture may show who are never in the fight, and the voices
// that speak a line from out of it (rules 175, 184; encounter v2 2.6 and 6).
// The owner, 2026-12-04: "If someone's mentioned in the background, like the
// maid or the landlady, they should have slight animation ... while still being
// clear that they're not interactable with." Ids follow the client's busts
// (client/src/assets/cast.ts) where one exists. Unit: noir content (U6).

import type { PersonDef } from "@yard/core";
import { personId } from "@yard/core";

export const BRIDGET = personId("bridget");
export const LANDLADY = personId("landlady");
export const LOTTIE = personId("lottie");
export const JUNE = personId("june");
export const TUESDAY = personId("tuesday");
export const SORKIN_PERSON = personId("sorkin");
export const DOC = personId("doc");
export const DESK_SERGEANT = personId("desk_sergeant");
export const HOUSEKEEPER = personId("housekeeper");
export const BRAKEMAN = personId("brakeman");
export const DRIFTER = personId("drifter");
export const DRIVER = personId("driver");
export const SUPER = personId("super");
export const MOTORMAN = personId("motorman");

/** Story section 7 and the leads' text name them; the voices with no figure are named by what they are. */
export const act1People: readonly PersonDef[] = [
  { id: BRIDGET, name: "Bridget" },
  { id: LANDLADY, name: "The landlady" },
  { id: LOTTIE, name: "Lottie Brandt" },
  { id: JUNE, name: "June Lacey" },
  { id: TUESDAY, name: "Old Tuesday" },
  { id: SORKIN_PERSON, name: "Abe Sorkin" },
  { id: DOC, name: "Doc Hennessy" },
  { id: DESK_SERGEANT, name: "The desk sergeant" },
  { id: HOUSEKEEPER, name: "The housekeeper" },
  { id: BRAKEMAN, name: "The brakeman" },
  { id: DRIFTER, name: "The drifter" },
  { id: DRIVER, name: "The driver" },
  { id: SUPER, name: "The super" },
  { id: MOTORMAN, name: "The motorman" },
];
