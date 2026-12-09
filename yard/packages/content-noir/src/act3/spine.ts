// Act 3's spine (act3-staged.md sections 3.1, 3.2, 3.9 and 3.10, "The Long Night"): one cold open, the midpoint, and
// Mayor Hale's boss case in two forms chosen by Act 2's survey_read (rule 107), with the ending as data. run-whole.md
// section 9 (Act 2 item 1, 2026-12-06): one cold open for the later acts; Act 3 keeps its two boss forms, the tunnel's
// payoff.

import type { BossDef, CaseDef, CaseStepDef, EndingSlot, EnemySlot, NonEmpty, Person, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { DOT, HALE, IDA } from "../act2/people.ts";
import { LAPEL_LAMP, SURVEY_READ } from "../act2/flags.ts";
import { JOE_NAMED, MARK_COPIED, TUESDAY_TAUGHT } from "../flags.ts";
import { COLUMN_PULLED, DOT_WILLING, JOE_PUT_DOWN, LEAGUE_KNOWS, MIRROR_BROKEN, RENT_ROLL_READ, TENANTS_OUT } from "./flags.ts";
import { LAST_WAVE_TURN, action, allEnemies, apply, call, cycle, damage, defeat, later, player, rewrite, rewritten, setFlag, step, summon, symbols, together, wave } from "../dsl.ts";
import { GUEST_FROM_BELOW, HALES_SHADOW, HALE_BOSS, HARROW_ENDURES, HARROW_ENDURES_ALONE, LAMPLIGHTER, MASKED_GUEST, PALE_CRAWLER, SMASH_THE_BLACK_LAMP, USHER } from "./enemies.ts";

export const THE_CIVIC_IMPROVEMENT_BALL = caseId("the_civic_improvement_ball");
export const THE_READING_ROOM = caseId("the_reading_room");
export const THE_LONG_STAIR = caseId("the_long_stair");
export const THE_SPUR = caseId("the_spur");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemySlot["enemy"], name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const aimed = (enemy: EnemySlot["enemy"], step: string, name?: string): EnemySlot => ({ enemy, cast: name === undefined ? null : { cast: "fixed", name }, ownStep: stepKey(step) });

// ---------------------------------------------------------------------------
// The cold open (day 1): The Civic Improvement Ball

const MIRROR = wayId("mirror");
const SERVICE_DOOR = wayId("service_door");
const ballroom: Place = { plate: "bg/case/the_civic_improvement_ball", mirror: false, ways: [{ id: MIRROR, at: { x: 0.86, lift: 0.3 } }, { id: SERVICE_DOOR, at: { x: 0.96, lift: 0.12 } }] };
/** Act3-staged.md section 9 asks 1 and 2: the same room with its lights out, the mirror's glass gone dark with one lit window. */
const ballroomDark: Place = { ...ballroom, dark: true, ways: [{ id: MIRROR, at: { x: 0.86, lift: 0.3 }, overlay: "fx.mirror_door" }, { id: SERVICE_DOOR, at: { x: 0.96, lift: 0.12 } }] };
const OUT_THE_SIDE_DOOR = "out_the_side_door";

/**
 * Act3-staged.md section 3.1. The act's surprise is a Rewrite: serving the subpoena brings the rupture out of the mirror
 * (the call) and turns the way out into "What is that". Beat 2 opens on one wordless panel, then the same room with its
 * lights out; Hale steps back to the mirror and says the beat's line. Every line meets the rupture: the case cannot
 * close before beat 1 fills or the room is cleared, and either brings the wave. The first wave's Usher hushes the way
 * out of the ballroom. No ghost before this case (story section 6), and lapel_lamp, Act 2's pin, starts the subpoena
 * with 2: the doorman's welcome.
 */
export const theCivicImprovementBall: CaseDef = {
  id: THE_CIVIC_IMPROVEMENT_BALL, name: "The Civic Improvement Ball", act: 3, tier: "normal", street: false,
  place: ballroom,
  opening: { who: { by: "augie" }, says: "His Honor gets served tonight, charity ball or not." },
  people: [{ who: HALE, at: { x: 0.5, lift: 0.08 } }],
  enemies: [aimed(USHER, "out_of_the_ballroom", "the house usher"), cast(LAMPLIGHTER, "a footman")],
  waves: [
    wave([slot(GUEST_FROM_BELOW), cast(MASKED_GUEST, "a guest who doesn't run")], null, undefined, { via: MIRROR }),
    wave([slot(LAMPLIGHTER), slot(LAMPLIGHTER), slot(MASKED_GUEST)], LAST_WAVE_TURN.normal, undefined, { via: SERVICE_DOOR }),
  ],
  scene: { name: "The Band", pattern: null },
  beats: [
    together(step("serve_the_subpoena", "Serve the subpoena", [symbols(4, "boot", "lips")], {
      at: 0.34, pose: "lips", subject: { person: HALE }, startProgress: [{ flag: LAPEL_LAMP, amount: 2 }],
      onFill: [call, rewrite(OUT_THE_SIDE_DOOR, rewritten("What is that", [symbols(4, "book")]))],
    })),
    {
      steps: [step(OUT_THE_SIDE_DOOR, "Out the side door", [symbols(4, "boot", "key")], { at: 0.3, pose: "book", subject: { thing: "the mirror", at: { x: 0.86, lift: 0.3 } } })],
      place: ballroomDark,
      people: [{ who: HALE, at: { x: 0.84, lift: 0.1 } }],
      line: { who: { by: "person", person: HALE }, says: "Do enjoy the music, Mr. Sloane." },
      panel: "panel.ball",
    },
    { steps: [step("out_of_the_ballroom", "Out of the ballroom", [symbols(4, "boot", "key")], { at: 0.12, pose: "force", faces: "left", subject: { thing: "the French doors", at: 0.03 } })], people: [] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4): The Reading Room

const readingRoom: Place = { plate: "bg/case/the_reading_room", mirror: false, ways: [] };

/**
 * Act3-staged.md section 3.2, with run-whole.md R1 and R5 (2026-12-06). A race against the reading lamps lit one at a
 * time in the picture (the rival, which only Lamplighters fill, lint 18). Dot will not let go of the book until she
 * trusts him; then reading the chalk and matching it to the missing are one job over one book, in either order. Passed
 * by fighting, it still sets rent_roll_read (rule 181's "same rewards"; R5). Its close line in the log is how Dot comes
 * to stand on the dais (R1).
 */
export const theReadingRoom: CaseDef = {
  id: THE_READING_ROOM, name: "The Reading Room", act: 3, tier: "normal", street: false,
  place: readingRoom,
  opening: { who: { by: "person", person: DOT }, says: "Can't read it. Can't burn it. You read it, mister." },
  people: [{ who: DOT, at: 0.08 }],
  // Rule 185: from day 5 another Lamplighter in the first wave and an Usher in the last; from day 9 a Tenant on turn 2.
  enemies: [aimed(USHER, "names_for_the_missing", "the night porter"), slot(LAMPLIGHTER), later(LEAGUE_KNOWS, LAMPLIGHTER)],
  waves: [
    wave([slot(LAMPLIGHTER), later(TENANTS_OUT, GUEST_FROM_BELOW)], 2),
    // First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): two Ushers close the library, without section
    // 3.2's Masked Guest, and the two reading steps ask 4 each (were 5): the midpoint killed 8 of 15 expert runs that met it.
    wave([slot(USHER), slot(USHER), later(LEAGUE_KNOWS, USHER)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "The Library", pattern: null },
  beats: [
    together(step("a_reason_to_trust", "A reason to trust", [symbols(3, "lips")], { at: 0.18, pose: "lips", faces: "left", subject: { person: DOT } })),
    {
      steps: [
        step("tuesdays_marks", "Tuesday's marks", [symbols(4, "book")], { at: 0.28, pose: "book", subject: { thing: "the reading table", at: 0.36 }, startProgress: [{ flag: TUESDAY_TAUGHT, amount: 1 }, { flag: MARK_COPIED, amount: 1 }] }),
        step("names_for_the_missing", "Names for the missing", [symbols(4, "lens", "book")], { at: 0.34, pose: "look" }),
      ],
      people: [{ who: DOT, at: { x: 0.22, lift: 0.02 } }],
      line: { who: { by: "person", person: DOT }, says: "Page eleven's me, mister. Nobody looks for girls like me." },
    },
  ],
  optional: { key: stepKey("page_nine"), name: "Page nine", goal: symbols(1, "lens"), reward: [setFlag(JOE_NAMED)] },
  rival: { name: "The reading lamps", meter: 4, advancedBy: [LAMPLIGHTER], result: [summon(GUEST_FROM_BELOW, 1, 1)] },
  onClose: [setFlag(RENT_ROLL_READ)], followUps: [],
  told: "Dot kept page eleven. A gentleman walked her up the Hill.",
};

// ---------------------------------------------------------------------------
// The boss (day 12): Under Crown Hill, in two forms

const STAIR = wayId("stair");
const CHAMBER_MIRROR = wayId("mirror");
const chamber: Place = {
  plate: "bg/case/under_crown_hill", mirror: false,
  ways: [{ id: STAIR, at: { x: 0.2, lift: 0.4 } }, { id: CHAMBER_MIRROR, at: { x: 0.84, lift: 0.3 }, overlay: "fx.mirror_door" }],
};
/** Dot on the dais in a League coat too big for her, never bound (act3-staged.md section 8, `person.dot_league`). */
const dotOnTheDais: Person = { who: DOT, at: { x: 0.5, lift: 0.1 }, figure: "person.dot_league" };

/**
 * The Long Night (rule 61): Hale's Shadow stands up off the floor, and the lamp is rewritten to his Defeat or 7 of boot.
 * One Shadow is the design, so his summon is capped at 1 (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand"; every arrival has a cap).
 */
const longNight = {
  name: "The Long Night", meter: 5, advancedBy: [HALE_BOSS] as NonEmpty<typeof HALE_BOSS>,
  result: [summon(HALES_SHADOW, 1, 1), rewrite(SMASH_THE_BLACK_LAMP, rewritten("Smash the black lamp", [defeat(HALES_SHADOW), symbols(7, "boot")]))],
};

// 7, not section 2.4's 6: the Spur's opening under the boss band's floor of 20 once the Crawlers were eased (lint 8).
const leansCloser = action("leans_closer", "Leans Closer", [damage(7, { target: player })], "reach");
const aTenantStepsOut = action("a_tenant_steps_out", "A Tenant Steps Out", [summon(GUEST_FROM_BELOW, 1, 1)]);
const theLampBurnsBlack = action("the_lamp_burns_black", "The Lamp Burns Black", [apply("grit", 1, allEnemies)]);
/**
 * The Landlord is the room (act3-staged.md section 2.4), acting at the mirror. Once the lamp is smashed it reaches instead
 * of feeding Grit; with column_pulled the rent is eleven short and it waits instead of sending a Tenant out.
 */
const landlord = {
  name: "The Landlord",
  pattern: cycle([], [leansCloser, aTenantStepsOut, theLampBurnsBlack], [
    { when: { swap: "stepFilled", step: SMASH_THE_BLACK_LAMP }, from: theLampBurnsBlack, to: leansCloser },
    { when: { swap: "flag", flag: COLUMN_PULLED }, from: aTenantStepsOut, to: action("it_waits", "It Waits", []) },
  ]),
  at: { x: 0.84, lift: 0.3 },
};

/** The Guests from Below out of the mirror: the last wave, when the room is cleared and again each time (rules 180, 182). */
const theTenants = wave([slot(GUEST_FROM_BELOW), slot(GUEST_FROM_BELOW)], LAST_WAVE_TURN.boss, undefined, { via: CHAMBER_MIRROR });

const readTheWorking = (onFill: CaseStepDef["onFill"]): CaseStepDef =>
  step("read_the_working_backwards", "Read the working backwards", [symbols(5, "lens", "book")], { at: 0.3, pose: "book", subject: { thing: "the chalk round the dais", at: { x: 0.46, lift: 0.05 } }, startProgress: [{ flag: RENT_ROLL_READ, amount: 2 }], onFill });

/** Beats 2 to 4, the same in both forms (act3-staged.md section 3.9): the working, then the lamp beside Hale, then the door. */
function laterBeats(working: CaseStepDef, beat3Line: CaseDef["beats"][number]["line"]): CaseDef["beats"][number][] {
  return [
    { steps: [working], line: { who: { by: "person", person: DOT }, says: "They take who nobody looks for. I won't be taken." } },
    {
      steps: [
        step(SMASH_THE_BLACK_LAMP, "Smash the black lamp", [symbols(5, "boot")], { at: 0.36, pose: "force", subject: { thing: "the black lamp", at: { x: 0.47, lift: 0.2 } } }),
        step("defeat_mayor_hale", "Defeat Mayor Hale", [defeat(HALE_BOSS)], { at: 0.38, pose: "boot" }),
      ],
      ...(beat3Line === undefined ? {} : { line: beat3Line }),
    },
    {
      // The reverse shot: the plate mirrored, the mirror on Augie's side; the dais stays at the centre, so Dot stays on it.
      steps: [step("shut_the_door", "Shut the door", [symbols(6, "key", "book")], { at: 0.22, pose: "force", faces: "left", subject: { thing: "the mirror", at: 0.14 }, startProgress: [{ flag: MIRROR_BROKEN, amount: 2 }] })],
      place: { ...chamber, mirror: true },
      line: { who: { by: "augie" }, says: "Rent's paid, Landlord. Nobody else goes in." },
    },
  ];
}

/** Act3-staged.md section 3.9's optional: the run's last talk, and it decides the doorstep (the ending). */
const talkDotDown = {
  key: stepKey("talk_dot_down"), name: "Talk Dot down", goal: symbols(3, "lips"),
  reward: [setFlag(DOT_WILLING), { op: "swapAction" as const, actor: { actor: "enemy" as const, enemy: HALE_BOSS }, from: HARROW_ENDURES.id, to: HARROW_ENDURES_ALONE.id }],
};

/**
 * The Long Stair (default): Hale came down the League's stair from the Athenaeum and is in the fight from turn 1, his
 * meter at work at once. A meter three different things can stop: the lamp, the girl, and the elite fought last week.
 */
export const theLongStair: CaseDef = {
  id: THE_LONG_STAIR, name: "Under Crown Hill", act: 3, tier: "boss", street: false,
  place: chamber,
  opening: { who: { by: "enemy", enemy: HALE_BOSS }, says: "Harrow endures, Mr. Sloane. Somebody always pays the rent." },
  people: [dotOnTheDais],
  enemies: [slot(HALE_BOSS), aimed(USHER, "shut_the_door"), aimed(USHER, "shut_the_door")],
  waves: [theTenants],
  scene: landlord,
  beats: [
    together(step("into_the_chamber", "Into the chamber", [symbols(4, "lips", "key")], { at: 0.16, pose: "key", subject: { thing: "the chancel gate", at: 0.22 } })),
    ...laterBeats(readTheWorking([]), undefined),
  ] as unknown as CaseDef["beats"],
  optional: talkDotDown,
  rival: longNight,
  onClose: [], followUps: [],
};

/**
 * The Spur (survey_read, Act 2's Steward): up the tunnel that bends to no station. Two Pale Crawlers in the dark, and
 * Hale comes down the stair as a wave of his own (turn 4 or 5, the working's call, or a cleared room), so the Long Night
 * starts only when he arrives: the form where the player has the jump (Sorkin's Vault's shape).
 */
export const theSpur: CaseDef = {
  id: THE_SPUR, name: "Under Crown Hill", act: 3, tier: "boss", street: false,
  place: chamber,
  opening: { who: { by: "augie" }, says: "Tunnel to no station. Here's the station." },
  people: [dotOnTheDais],
  enemies: [slot(PALE_CRAWLER), slot(PALE_CRAWLER)],
  waves: [wave([slot(HALE_BOSS)], [4, 5], undefined, { via: STAIR }), theTenants],
  scene: landlord,
  beats: [
    together(step("into_the_chamber", "Into the chamber", [symbols(4, "boot", "key")], { at: 0.16, pose: "force", subject: { thing: "the chancel gate", at: 0.22 } })),
    ...laterBeats(readTheWorking([call]), { who: { by: "enemy", enemy: HALE_BOSS }, says: "You came in the back way, Mr. Sloane." }),
  ] as unknown as CaseDef["beats"],
  optional: talkDotDown,
  rival: longNight,
  onClose: [], followUps: [],
};

/** Rule 107: the Spur with Act 2's survey_read (the tunnel leads to the chamber), the Long Stair otherwise. */
export const act3BossDef: BossDef = {
  variants: [{ when: [{ cond: "flag", flag: SURVEY_READ, set: true }], case: THE_SPUR }],
  fallback: THE_LONG_STAIR,
};

/**
 * Act3-staged.md section 3.10 and run-whole.md R9 (2026-12-06): after Shut the door, no rewards; the Ledger's headline,
 * Ida's doorstep, and the last image two ways by joe_put_down. The headline's words are code (the panel paints blank
 * bands). Room 9's win is the won Over screen's own.
 *
 * The owner, 2026-12-08 (BRIEF 5.17): the hook is Ida's carbon. Story v3 7.4: the doorstep plays on every won run, Ida
 * asking what her carbon says and Dot answering; the dot_willing choice and the shut door go. The court comes just
 * before it, Augie's narration under it, so "Nothing now, Ma." follows the voiding it answers (Her Mark stage 1's look,
 * defect 3: after the Ledger alone the line needed the documents).
 */
export const act3Ending: readonly EndingSlot[] = [
  [{ when: [], panel: "panel.ledger", says: [] }],
  [{ when: [], panel: "panel.end.court", says: [{ who: { by: "augie" }, says: "I swore to what I'd witnessed. Every note in his books, void." }] }],
  [{ when: [], panel: "panel.doorstep_home", says: [{ who: { by: "person", person: IDA }, says: "What's it say?" }, { who: { by: "person", person: DOT }, says: "Nothing now, Ma." }] }],
  [
    { when: [{ cond: "flag", flag: JOE_PUT_DOWN, set: true }], panel: "panel.last_image_alone", says: [] },
    { when: [], panel: "panel.last_image", says: [] },
  ],
];

export const act3ColdOpens: NonEmpty<CaseDef["id"]> = [THE_CIVIC_IMPROVEMENT_BALL];
export const act3SpineCases: readonly CaseDef[] = [theCivicImprovementBall, theReadingRoom, theLongStair, theSpur];
