// Act 3's spine (act3-staged.md sections 3.1, 3.2, 3.9 and 3.10, "The Long Night"): one cold open, the Ball; the
// midpoint, Discovery in the Reading Room; and the Ashworth House, the boss case built from the kit (story v2 C8 and
// C10, Her Mark 4c: house.ts), with the ending as data. run-whole.md section 9 (Act 2 item 1, 2026-12-06): one cold open
// for the later acts.

import type { CaseDef, EndingSays, EndingSlot, EnemySlot, FlagId, NonEmpty, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { TUESDAY } from "../act1/people.ts";
import { ASHWORTH_PERSON, DOT, HALE_CREPE, IDA } from "../act2/people.ts";
import { BURIAL_SLIP } from "../act1/fights/box-forty-one.ts";
import { SIDS_TESTIMONY } from "../act1/fights/cuffed.ts";
import { COYLE_PAGES, HILL_SIGNED, DROWNED_MEN, LAPEL_LAMP, PAYROLL_FIGURE, PLATES_READ, SURVEY_READ } from "../act2/flags.ts";
import { JOE_NAMED, LETTER_FOUND, MARK_COPIED, SAL_PAGE, SORKIN_TICKETS, TUESDAY_TAUGHT } from "../act1/flags.ts";
import { BLACK_GLASS_SLAB, FELDS_NAMES, KIND_EXHIBITS, MERCHANTS_LETTERS, TONIC_BOTTLE } from "../exhibits.ts";
import { JOE_PUT_DOWN, JOE_WALKED, LEAGUE_KNOWS, TENANTS_OUT, TUESDAY_TAKEN } from "./flags.ts";
import { LAST_WAVE_TURN, call, later, rewrite, rewritten, says, saysOnHard, setFlag, step, summon, symbols, together, wave } from "../dsl.ts";
import { GUEST_FROM_BELOW, LAMPLIGHTER, MASKED_GUEST, USHER } from "./enemies.ts";

export const THE_CIVIC_IMPROVEMENT_BALL = caseId("the_civic_improvement_ball");
export const THE_READING_ROOM = caseId("the_reading_room");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemySlot["enemy"], name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });

// ---------------------------------------------------------------------------
// The cold open (day 1): The Civic Improvement Ball

const MIRROR = wayId("mirror");
/** The tall glass stands on the floor: they come forward in it, and step over its frame. */
const OUT_OF_THE_GLASS = { x: 0.86, lift: 0.3, comes: { how: "walks", by: { x: 0.86, lift: 0.05 } } } as const;
const SERVICE_DOOR = wayId("service_door");
const ballroom: Place = { plate: "bg/case/the_civic_improvement_ball", mirror: false, ways: [{ id: MIRROR, at: OUT_OF_THE_GLASS }, { id: SERVICE_DOOR, at: { x: 0.96, lift: 0.12 } }] };
/** Act3-staged.md section 9 asks 1 and 2: the same room with its lights out, the mirror's glass gone dark with one lit window. */
const ballroomDark: Place = { ...ballroom, dark: true, ways: [{ id: MIRROR, at: OUT_OF_THE_GLASS, overlay: "fx.mirror_door" }, { id: SERVICE_DOOR, at: { x: 0.96, lift: 0.12 } }] };
const OUT_THE_SIDE_DOOR = "out_the_side_door";

/**
 * Story v2 C8 (the split's ruling 9): the exhibits Augie may have gathered by the Ball, each worth 1 on Serve the papers, at most
 * 3 from the group (rule 141): what Act 1's and Act 2's cases give, and
 * those no case does (exhibits.ts).
 */
export const BALL_EXHIBITS: NonEmpty<FlagId> = [LETTER_FOUND, SORKIN_TICKETS, SAL_PAGE, SURVEY_READ, PLATES_READ, PAYROLL_FIGURE, HILL_SIGNED, COYLE_PAGES, SIDS_TESTIMONY, BURIAL_SLIP, BLACK_GLASS_SLAB, MERCHANTS_LETTERS, TONIC_BOTTLE, ...KIND_EXHIBITS, FELDS_NAMES];

/**
 * The Ball's portrait of the late mayor in crepe (the split's ruling 5), on the open floor between Augie and the fight:
 * the art run stood it beside the lectern at 0.72, where the second fighter's coat hides half of it.
 */
const hisPortrait = { who: HALE_CREPE, at: { x: 0.52, lift: 0.08 } } as const;

/**
 * The gilt mirror is a turn late, and it plays your own first card at you, until you have backed away from it.
 *
 * Story v2 C8 (Her Mark 4c). The League's memorial ball for Mayor Hale: Ashworth at the lectern before the gilt mirror,
 * Hale's portrait in crepe beside him. Serving him his papers brings the rupture out of the mirror (the call) and turns
 * the way out into "Back away from the mirror"; he thanks Augie as the step fills, at the lectern (rule 175; the split's
 * ruling 7), and beat 2 opens on one wordless panel, then the same room with its lights out and nobody at the lectern.
 * Every line meets the rupture: the case cannot close before beat 1 fills or the room is cleared, and either brings the
 * wave. No ghost before this case (story section 6). The
 * exhibits start the papers (1 each, up to 3), and lapel_lamp, Act 2's pin, adds 1 more: the doorman's welcome.
 */
export const theCivicImprovementBall: CaseDef = {
  id: THE_CIVIC_IMPROVEMENT_BALL, name: "The Civic Improvement Ball", act: 3, tier: "normal", street: false,
  mech: says("The mirror is a turn late. The first card you play each turn, it plays at you as the next one ends.", "The mirror is a turn late", { pic: "mirror" }, { rule: { id: "mirror", away: OUT_THE_SIDE_DOOR } }),
  place: ballroom,
  // BUILD-WORDS W2 (2026-12-09): Ashworth's eulogy at the lectern (act3.read.md screen 3), and his words on being served;
  // neither is Augie's or the late mayor's. Story v2 C8: he says both as the person at the lectern (the split's ruling 7).
  opening: null,
  // At 0.88, right of the footman's spot (0.77 in a row of two): at 0.84 the footman stood in front of the lectern and hid
  // half of Ashworth (the Her Mark 4c look, finding 7). Still before the gilt mirror he goes into. At 0.9 his line's box
  // crossed the mirror's arrivals whenever a spend staged Serve the papers full (pnpm gfx, staged).
  people: [{ who: ASHWORTH_PERSON, at: { x: 0.88, lift: 0.08 }, figure: "person.ashworth_lectern" }, hisPortrait],
  enemies: [slot(USHER), cast(LAMPLIGHTER, "a footman")],
  waves: [
    wave([slot(GUEST_FROM_BELOW), slot(MASKED_GUEST)], null, undefined, { via: MIRROR }),
    wave([slot(LAMPLIGHTER), slot(LAMPLIGHTER), slot(MASKED_GUEST)], LAST_WAVE_TURN.normal, undefined, { via: SERVICE_DOOR }),
  ],
  scene: { name: "The Band", pattern: null },
  beats: [
    together(step("serve_the_papers", "Serve the papers", [symbols(5, "boot", "lips")], {
      at: 0.34, pose: "lips", subject: { person: ASHWORTH_PERSON },
      startProgress: [{ flag: LAPEL_LAMP, amount: 1 }],
      startFrom: [{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }],
      onFill: [call, rewrite(OUT_THE_SIDE_DOOR, rewritten("Back away from the mirror", [symbols(2, "book")]))],
    })),
    {
      steps: [step(OUT_THE_SIDE_DOOR, "Out the side door", [symbols(2, "boot", "key")], { at: 0.3, pose: "book", subject: { thing: "the mirror", at: { x: 0.86, lift: 0.3 } } })],
      place: ballroomDark,
      people: [hisPortrait],
      panel: "panel.ball",
    },
    { steps: [step("out_of_the_ballroom", "Out of the ballroom", [symbols(2, "boot", "key")], { at: 0.12, out: 0.03, pose: "force", faces: "left", subject: { thing: "the French doors", at: 0.03 } })] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4): Discovery, in The Reading Room

const readingRoom: Place = { plate: "bg/case/the_reading_room", mirror: false, ways: [] };
/** Story v2 C8 (the split's ruling 14): Dot at the long table with the Trust's ledgers, on her own figure, where the art run staged her. */
const dotAtTheTable = { who: DOT, at: 0.08, figure: "person.dot_ledgers" } as const;

/** The books on Dot's table, what each that comes out pays, and what the case pays with none of them. */
const BOOKS = 3;
const A_BOOK = 10;
const PAY = 10;
/** What the fire hits you for on Hard, for each card you keep besides the one it burns. */
const HEAT = 8;

/** The fire and its line (mechanics rooms/act3/fire.ts). */
const fire = (line: string, short: string, heat?: number): CaseRules =>
  ({ says: { line, more: "The more books are left, the more the case pays. A burned card is back when the case is closed.", short, sign: { pic: "stove" } }, rule: { id: "fire", who: LAMPLIGHTER, books: BOOKS, ...(heat === undefined ? {} : { heat }) } });

/**
 * They burn a card you kept, or a book: a hand with something worthless left in it feeds the fire, and a hand pitched
 * empty costs a book. On Hard one card is enough for it, and every other you keep costs health.
 *
 * Act3-staged.md section 3.2, with run-whole.md R1 and R5 (2026-12-06), as story v2 C8 rebuilds it (Her Mark 4c): the
 * court's order opens the Trust's books. A race against the reading lamps lit one at a time in the picture (the rival,
 * which only Lamplighters fill, lint 18). Dot will not let go of the books until the porter has seen the order; then
 * reading the chalk and matching it to the missing are one job over one book, in either order. Reading one more page
 * names Joe and pays a second card choice (rule 41, STORY 10.3). Cracked or passed, it gives the book (rule 190).
 */
export const theReadingRoom: CaseDef = {
  id: THE_READING_ROOM, name: "The Reading Room", act: 3, tier: "normal", street: false,
  mech: saysOnHard(
    fire("While a Lamplighter is up, the cheapest card you keep burns every turn. Keep none, and he burns a book.", "The cheapest you keep burns"),
    fire(`While a Lamplighter is up, the cheapest card you keep burns, and each of the others hits you for ${HEAT}. Keep none, and he burns a book.`, `${HEAT} for each other card you keep`, HEAT),
  ),
  place: readingRoom,
  opening: null,
  people: [dotAtTheTable],
  // Rule 185: from day 5 another Lamplighter in the first wave and an Usher in the last; from day 9 a Tenant on turn 2.
  // On Hard those of turn 2 come with turn 3: the fire asks for turn 1, and turn 2 is no wall of blows after it.
  enemies: [cast(USHER, "the night porter"), slot(LAMPLIGHTER), later(LEAGUE_KNOWS, LAMPLIGHTER)],
  waves: [
    wave([slot(LAMPLIGHTER), later(TENANTS_OUT, GUEST_FROM_BELOW)], 2, undefined, { hardTurn: 4 }),
    // First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): two Ushers close the library, without section
    // 3.2's Masked Guest, and the two reading steps ask 4 each (were 5): the midpoint killed 8 of 15 expert runs that met it.
    wave([slot(USHER), slot(USHER), later(LEAGUE_KNOWS, USHER)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "The Library", pattern: null },
  beats: [
    together(step("a_reason_to_trust", "Show the porter the order", [symbols(3, "lips")], { at: 0.3, pose: "lips" })),
    {
      steps: [
        // Story v2 C8: the books are on Dot's table now, so the marks are read there.
        step("tuesdays_marks", "Read the marks", [symbols(3, "book")], { at: 0.28, pose: "book", faces: "left", subject: { thing: "the Trust's books", at: 0.1 }, startProgress: [{ flag: TUESDAY_TAUGHT, amount: 1 }, { flag: MARK_COPIED, amount: 1 }] }),
        step("names_for_the_missing", "Find the missing men", [symbols(4, "lens", "book")], { at: 0.34, pose: "look", subject: { thing: "the shelves", at: { x: 0.45, lift: 0.3 } }, startProgress: [{ flag: DROWNED_MEN, amount: 2 }] }),
      ],
    },
  ],
  optional: { key: stepKey("page_nine"), name: "Read one more page", goal: symbols(1, "lens"), reward: [setFlag(JOE_NAMED), { op: "reward", grant: { grant: "card", tier: "normal" } }] },
  rival: { name: "The reading lamps", meter: 4, advancedBy: [LAMPLIGHTER], result: [summon(GUEST_FROM_BELOW, 1, 1)] },
  onClose: [], followUps: [],
  pays: [{ when: [], says: `$${PAY}, and $${A_BOOK} more for every book left`, gold: { min: PAY, max: PAY + BOOKS * A_BOOK }, counts: { base: PAY, per: A_BOOK, of: { count: "mech", id: "case", of: "books left" } }, card: true, gives: [{ grant: "deck", does: "remove", n: 1 }] }],
  // Story v2 C8 and BUILD-WORDS C8: the book, its find shown as page one's picture, with no words (the split's ruling 17).
  find: { kind: "book", name: "The Trust's books", picture: "piece/page_one" },
};

const HIS_NAME: EndingSays = [{ who: { by: "person", person: TUESDAY }, says: "Whistling Joe Mercer." }];

/**
 * Act3-staged.md section 3.10 and run-whole.md R9 (2026-12-06): after Back through the glass, no rewards; the Ledger's
 * headline, Ida's doorstep, and the last image two ways by joe_put_down. The headline's words are code (the panel paints
 * blank bands). Room 9's win is the won Over screen's own.
 *
 * The owner, 2026-12-08 (BRIEF 5.17): the hook is Ida's carbon. Story v3 7.4: the doorstep plays on every won run, Ida
 * asking what her carbon says and Dot answering; the dot_willing choice and the shut door go. The court comes just
 * before it, Augie's narration under it, so "Nothing now, Ma." follows the voiding it answers (Her Mark stage 1's look,
 * defect 3: after the Ledger alone the line needed the documents). "Then": the courtroom is won with fists too, his own
 * oath still open, and two readers saw him do the one and read the other (2026-12-27).
 *
 * The last image is for a run that has met him, and Tuesday says who he is, by the name Doc put on his tag two acts before
 * (a first player's evening, 2026-12-24: he had put that name on the tag himself and did not know the man at the fire). A
 * run that never met him ends on the doorstep.
 */
export const act3Ending: readonly EndingSlot[] = [
  [{ when: [], panel: "panel.ledger", says: [] }],
  [{ when: [], panel: "panel.end.court", says: [{ who: { by: "augie" }, says: "Then I swore to what I'd witnessed, and the court threw out every debt in the Trust's books." }] }],
  [{ when: [], panel: "panel.doorstep_home", says: [{ who: { by: "person", person: IDA }, says: "What's it say?" }, { who: { by: "person", person: DOT }, says: "Nothing now, Ma." }] }],
  [
    { when: [{ cond: "flag", flag: JOE_PUT_DOWN, set: true }], panel: "panel.last_image_alone", says: [] },
    { when: [{ cond: "flag", flag: TUESDAY_TAKEN, set: true }], panel: "panel.last_image_alone", says: [] },
    { when: [{ cond: "flag", flag: JOE_NAMED, set: true }], panel: "panel.last_image", says: HIS_NAME },
    { when: [{ cond: "flag", flag: JOE_WALKED, set: true }], panel: "panel.last_image", says: HIS_NAME },
  ],
];

export const act3ColdOpens: NonEmpty<CaseDef["id"]> = [THE_CIVIC_IMPROVEMENT_BALL];
export const act3SpineCases: readonly CaseDef[] = [theCivicImprovementBall, theReadingRoom];
