// What the pages between the acts need beside the narrator's lines (`lines.json`, `plain.ts`; put together in
// `client/comic/saga/voice.ts`): he, she or they for everybody who can come aboard, and what is seen in each picture, for
// whoever has the page read out.

import type { PersonId } from "../people.ts";

/** What stands for one in the middle of a sentence. */
export type Says = { readonly they: string; readonly their: string; readonly them: string };
const SHE: Says = { they: "she", their: "her", them: "her" }, HE: Says = { they: "he", their: "his", them: "him" }, THEY: Says = { they: "they", their: "their", them: "them" };
export const IT: Says = { they: "it", their: "its", them: "it" };
export const PRONOUN: Readonly<Record<PersonId, Says>> = {
  tam: SHE, pim: SHE, ulla: SHE, keepDry: HE, sixtieth: SHE, lunt: SHE, bashir: HE, colin: HE, esperanza: SHE, bernadette: SHE, obuya: HE, usher: HE, wilf: HE, claire: SHE, maud: SHE, doreen: SHE, szabo: HE, petty: HE, luis: HE, agnieszka: SHE, abernathys: THEY, nasrin: SHE, ngaire: SHE, lucian: HE, ifeoma: SHE, fatoumata: SHE, warden: HE, sunny: SHE, junho: HE, wiebke: SHE, norm: HE,
  oksana: SHE, achille: HE, dot: SHE, tariq: HE, gwen: SHE, kostas: HE, buzz: HE, haroldIris: THEY, verity: SHE, ambrose: HE, breshka: SHE, moira: SHE,
};

/** What is seen, for whoever has the page read out. */
export const SEES = {
  opens: "She is on her way, small under a wide sky.", joins: "{who}.", meets: "{Foe} comes at her.", worst: "{Foe} strikes her.", spared: "{Foe} strikes at her and does not reach her.", holds: "Her hands close on {foe}.", beat: "{Foe} cuts into her side. Pieces of her fly.", bleeds: "No ship is left. She lies torn open, her hands on her wounds.", lowest: "She lies torn open under {foe}, her hands on it and on her wounds.", breaks: "{Foe} breaks in two.", earns: "{who} at work on {foe}.",
  tossed: "The captain's cabin after the blow. His armchair has slid to the wall, with his brain in it, whole. Three spare captains have tumbled out of the wardrobe and sleep in a heap.", calm: "The captain's cabin. His brain sits at its ease in a large armchair. In the open wardrobe hang his spare bodies, asleep.",
  cell: "{who} stands in the open door of a cell.", rests: "She lies still, every roof shut, her eye closed.", boss: "{Foe}, close by.", easy: "{Foe} drifts past her in two halves. Her eye follows it.", lost: "The last blow.", before: "{Foe} at her side.",
  event: "What had happened on the way.",
  storm: "Viviston, some of its quarters lit. Out of them a volley goes up, and pieces fly off {foe}.",
  shone: "Viviston from above, many of its quarters lit. Over it her arms go up to {foe}.", allLit: "Viviston, every quarter of it lit. She is over it, all her hands up. {Foe} hangs above her, whole.",
} as const;

/** Rooms of hers in which people meet. */
export const ROOM_SEEN = {
  mess: "The mess: one long table, laid for people with very different bodies.", "arm-root": "The warm chamber where one of her arms is rooted. A hammock hangs between two of the bolts.", "window-seats": "The gallery behind a great round window, with old cinema seats before it.",
  roof: "Her back, outside. Between two masts hangs the washing of everybody aboard.", tanks: "The room where bodies are grown: five tall cylinders of green water, and a pair of slippers before each.",
} as const;
export type RoomId = keyof typeof ROOM_SEEN;
/** What waits: the last picture of an act, by the boss the next one has in this run. Never more than a trace of it. */
export const WAITS: Readonly<Record<string, { readonly sees: string; readonly tells?: string }>> = {
  properDistance: { sees: "A green leaf lies on the back of her hand." },
  orchard: { sees: "A row of hooks goes by overhead. On one of them hangs a container." },
  glasshouse: { sees: "The bows of nine ships, bolted together in three rows, with engines behind them." },
  everythingInItsPlace: { sees: "The stars stop along a straight line. In the dark below it one square is lit." },
  appeal: { sees: "Three empty niches. On a brass plate below the last stands: {foe}." },
  talok: { sees: "Drawings of her hands lie on a table, numbered. {a} has a circle around it." },
};
