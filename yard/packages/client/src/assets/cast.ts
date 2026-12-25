// The story's people who get a portrait bust (story §7, §8 and §13), and every
// name content casts over an enemy (rule 146), so a lead card or a Debtor can
// show whose face it is. A test fails when content casts a name this file
// does not know.

import type { Mark } from "@yard/core";
import { looks } from "./acts/index.ts";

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
// Act 3's Alderman Ashworth speaks as a person at the Ball (Her Mark 4c, C8): his face is cut from his lectern figure
// until his bust is painted (heads.ts PERSON_FACE_FIGURE; Her Mark 4d, item 1).
export const SPEAKERS = ["landlady", "drifter", "desk_sergeant", "brakeman", "motorman", "super", "housekeeper", "chairman", "shift_boss", "ostrow", "dunne", "ashworth"] as const;
export type PersonId = (typeof PEOPLE)[number];
export type SpeakerId = (typeof SPEAKERS)[number];

/**
 * Content's people (rule 184) as the art draws them: a full figure, `person.<id>`, for each who stands in the
 * picture, and none for a voice that speaks from out of it (encounter v2 §7: the desk sergeant, the housekeeper, the
 * brakeman, Doc at the edge). A test fails when content names a person in neither list.
 */
// Act 2's (Her Mark 4b, W13): Strand and the company guard at Section Four's gate, Nell at the cage, Dunne on the rally's
// floor, the strikers waist-deep at the sluice gate, and the strikers' can of coffee on the scabs' wagon, a thing (it stands
// still: stage/rig.ts STILL).
// Act 3's (Her Mark 4c, W13): the mayor's portrait in crepe and the black candle (things: they stand still), the laundry
// truck's own driver and the marked man on the Last Car.
// One person, one look (story v2 C12; Her Mark 4d): a person the stage stands only on a pose keeps no figure of their
// own that nothing draws. Alderman Ashworth stands at the Ball's lectern (his face is cut from that figure) and Matt
// Gorski in the rally's chair (his face is his bust), so `person.ashworth` and `person.chairman` left this list; the old
// miner's own figure is the painting he stands on, `person.old_miner` (FIGURE_FILE).
export const FIGURES = ["bridget", "landlady", "lottie", "june", "tuesday", "sorkin", "drifter", "driver", "dot", "rosa", "inspector", "men_in_the_forms", "hale", "foreman", "strand", "nell", "dunne", "strikers", "company_guard", "coffee_wagon", "hale_crepe", "laundry_driver", "marked_man", "black_candle", "old_sandhog"] as const;

/**
 * A person whose own figure is painted under another name (story v2 C12, its table: "the old miner ... his own figure,
 * `person.old_miner`"): content's old miner keeps the id `old_sandhog` from when he was the old sandhog, and stands on
 * the old miner's painting. The old sandhog's painting, which his row showed until Her Mark 4d, is drawn no more.
 */
export const FIGURE_FILE: Readonly<Partial<Record<(typeof FIGURES)[number], string>>> = { old_sandhog: "old_miner" };
// Ida speaks on the ending's doorstep panel (story v3 7.4), a painting, and stands in no fight; the county clerk asks the
// plaintiff's name in Act 3's opening (story v3 7.3), his hand at the barred window, and stands in no fight.
export const VOICES: readonly string[] = ["doc", "desk_sergeant", "housekeeper", "brakeman", "super", "motorman", "shift_boss", "ida", "clerk", ...looks.flatMap((l) => l.voices)];

/**
 * Acts 2 and 3's people who fall back on an enemy's idle at bystander scale where their own figure is not on disk
 * (run-whole R2, R12: Benny at the Bell's front door, the trapped sandhog in Section Four): person id to that enemy. A row
 * shows its own `person.<id>` first (resolve.ts), so since art top-up 4 (the late notes, 2026-12-07 22:55) the trapped
 * sandhog stands as his own painting, and Benny, painted as no person, as Benny Lusk's. The art tools make no job for
 * these. The old miner stands as his own figure since Her Mark 4d (FIGURES, FIGURE_FILE).
 */

/** Who stands on top of a pole (`ActLook.onPole`). */
export const ON_POLE: ReadonlySet<string> = new Set(looks.flatMap((l) => l.onPole ?? []));

/** Whoever sleeps standing in a fight, in which painting (`ActLook.asleep`), and the fights the detective is in on his back (`ActLook.onHisBack`). */
export const ASLEEP_IN: Readonly<Record<string, Readonly<Record<string, string>>>> = Object.assign({}, ...looks.map((l) => l.asleep));
/** The door somebody who only stands by goes out at when a beat has him leave the picture (`ActLook.goesOutBy`). */
export const GOES_OUT_BY: Readonly<Record<string, Readonly<Record<string, Mark>>>> = Object.assign({}, ...looks.map((l) => l.goesOutBy));
/** Where whoever is called to speak in a fight stands while he does (`ActLook.speaksFrom`). */
export const SPEAKS_FROM: Readonly<Record<string, Mark>> = Object.assign({}, ...looks.map((l) => l.speaksFrom));
/** What the detective is drawn as in a fight he is dressed otherwise for (`ActLook.dressed`). */
export const DRESSED_IN: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.dressed));
export const ON_HIS_BACK_IN: ReadonlySet<string> = new Set(looks.flatMap((l) => l.onHisBack ?? []));

export const DRAWN_AS_ENEMY: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.standsAs));

/** A person who stands in another person's painting until their own is made: person id to that person (acts/ `wears`). */
export const WEARS: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.wears));

/** Which way a person drawn as an enemy faces in their own painting (the finals' manifest `people[<id>].facing`). */
export const DRAWN_FACING: Readonly<Record<string, "left" | "right">> = { trapped_sandhog: "left" };

/** People painted into their plate: placed, never drawn. None since art top-up 4 painted the trapped sandhog (lying pinned, height 0.21). */
export const PAINTED_IN: readonly string[] = [];

/**
 * Figures a stage person may wear in place of their own (core `StageView.people[].figure`): Act 2's Gorski in the rally's
 * chair, Dot at its clerk's table and the old miner on the picket line (Her Mark 4b); Act 3's Ashworth at the Ball's
 * lectern and Dot at the Reading Room's long table with the ledgers (Her Mark 4c). Dot in the League's coat on the old
 * boss's dais went with it (C10).
 */
export const ALT_FIGURES = ["landlady_word", "dot_vault", "dot_cage", "dot_loft", "chairman_seated", "dot_clerk", "old_miner", "ashworth_lectern", "dot_ledgers"] as const;

/** Whose pose each alternate figure is (content's person id): one person, one look and the poses of it (story v2 C12). */
export const POSE_OF: { readonly [F in (typeof ALT_FIGURES)[number] | "tuesday_afoot"]: string } = {
  landlady_word: "landlady",
  dot_vault: "dot",
  dot_cage: "dot",
  dot_loft: "dot",
  chairman_seated: "chairman",
  dot_clerk: "dot",
  old_miner: "old_sandhog",
  ashworth_lectern: "ashworth",
  dot_ledgers: "dot",
  // Himself on foot, with his stick and his bundle (the painting he fights in).
  tuesday_afoot: "tuesday",
};

/**
 * A cast enemy painted standing as a person while its wave waits (Her Mark 4c, W13; the split's ruling 14): the
 * Forty-First, a Guest from Below under that name on the Athenaeum Choir's risers, waits on `person.forty_first` (the
 * forty-first robe with a lit window for a face) and comes into the fight as his kind. Cast name to figure and the way
 * its painting faces (the finals' manifest).
 */
export const WAITING_FIGURES: Readonly<Record<string, { readonly figure: string; readonly facing: "left" | "right" }>> = { "the Forty-First": { figure: "forty_first", facing: "left" } };

/** A speaker whose bust is painted under another name (art-acts: the inspector's portrait is `bust.ostrow`). */
export const BUST_OF: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.facesAs));

/**
 * The figures a cast enemy is drawn as (art top-up 3, 2026-12-05): each a character of its own in the finals' manifest,
 * with idle, attack and hit facing left. Which one a standing enemy shows is the manifest's `casts` (stage/casting.ts).
 */
export const CAST_FIGURES = ["debtor_june", "debtor_leon", "debtor_haller", "debtor_stanley", "debtor_yard_man_1", "debtor_yard_man_2", "debtor_yard_man_3"] as const;

/**
 * Two of one kind who are two people, each with his own painting: the name on his plate, to the name his paintings go by.
 * He is drawn as himself once he has a body (stage/casting.ts), and has his own face at once (`CAST`). And one whose kind's
 * picture is not his trade: Coyle's stoker, a Bootlegger with a crate of bottles in his arms at the furnace door, goes by the
 * striker's, a man in work clothes with his hands empty, until he is painted with a shovel.
 */
export const CAST_AS: Readonly<Record<string, string>> = { Dominic: "dominic", Cap: "cap", "the stoker": "striker" };

/**
 * Each cast name in content, to the person whose bust it shows, or null for a name with no portrait. The names are the
 * words table's (BUILD-WORDS W1, 2026-12-09); the names it cut are off their plates (W7): the Debtors' (June Lacey and
 * "a yard man", who wore strangers' faces and are Debtors now) and the Acts 2 and 3 men the plate names by their kind.
 * Each act's names are in its own file (acts/).
 */
export const CAST: Readonly<Record<string, string | null>> = Object.assign({}, ...looks.map((l) => l.names));
