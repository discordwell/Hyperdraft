// Act 3's variant cases (act3-staged.md sections 3.3 to 3.8): three ordinary cases and three elites. Each shows a find
// (story v2 C9, rule 190): a piece of the rite for the kit the boss is built from, and an elite's always goes in (rule
// 191), which is what makes it the risk a strong player chooses in Act 3 (BRIEF 5.2). The calendar's people (rule 185:
// league_knows from day 5, tenants_out from day 9) are given per case.

import type { CaseDef, EnemyId, EnemySlot, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { FIRE_UNANSWERED, JOE_NAMED } from "../act1/flags.ts";
import { TUESDAY } from "../act1/people.ts";
import { eliteTake } from "../act1/cases.ts";
import { BLACK_CANDLE, FOREMAN } from "../act2/people.ts";
import { A_SYMBOL_IN_ACT_3, LAST_WAVE_TURN, action, apply, call, cycle, defeat, defeatOrLay, fleeAll, inOrder, later, player, says, setFlag, step, symbols, together, wave } from "../dsl.ts";
import { JOE_PUT_DOWN, JOE_WALKED, LEAGUE_KNOWS, TENANTS_OUT } from "./flags.ts";
import { CHORISTER, FINDS_YOUR_PAGE, GRAVES, GUEST_FROM_BELOW, HOLDS_THE_LAMP, HOLD_THE_NOTE, HOLLOW_MAN, HYMNAL, LAMPLIGHTER, MASKED_GUEST, PENHALLOW, USHER, VAIL } from "./enemies.ts";

export const MAN_IN_THE_RAIN = caseId("the_man_in_the_rain");
export const LAMPLIGHTERS_ROUND = caseId("the_lamplighters_round");
export const STOP_PRESS = caseId("stop_press");
export const ASHWORTHS_MIRRORS = caseId("ashworths_mirrors");
export const ATHENAEUM_CHOIR = caseId("the_athenaeum_choir");
export const EVERY_DEATH = caseId("every_death_in_harrow");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
/** Rule 185 from day 9: "a Guest from Below on turn 2, shown a turn ahead; it leaves when any step fills". */
const tenantOut = wave([later(TENANTS_OUT, GUEST_FROM_BELOW)], 2);

// ---------------------------------------------------------------------------
// A3-1. The Man in the Rain (hint lips): kill the man or say his name, and the ending remembers.

const MAN_IN_THE_RAIN_NAME = "the man in the rain";
const jungleInTheRain: Place = { plate: "bg/case/the_man_in_the_rain", mirror: false, ways: [] };

/**
 * Act3-staged.md section 3.3. Old Tuesday at his fire at the end of the block, out of the fight. Saying Joe's name sends
 * him off into the rain toward the fire; killing him fills the step too (lint 21) and sets joe_put_down, which the last
 * image reads. The step's on-fill tells which happened: he is still standing when he is named. A case passed by
 * fighting has killed him (he leaves only by his name).
 */
export const manInTheRain: CaseDef = {
  id: MAN_IN_THE_RAIN, name: "The Man in the Rain", act: 3, tier: "normal", street: false,
  place: jungleInTheRain,
  opening: { who: { by: "person", person: TUESDAY }, says: "That's Whistling Joe. I buried him myself in August." },
  people: [{ who: TUESDAY, at: 0.07 }],
  // Everybody is here when you walk in, the hearse man too, and nobody comes later.
  enemies: [cast(HOLLOW_MAN, MAN_IN_THE_RAIN_NAME), cast(USHER, "the hearse man"), later(LEAGUE_KNOWS, LAMPLIGHTER)],
  waves: [tenantOut],
  scene: { name: "Under the Viaduct", pattern: null },
  // In order: the name is read off the palms.
  beats: inOrder(
    step("his_chalked_palms", "Look at his hands", [symbols(5, "lens", "lips")], { at: 0.32, pose: "look", subject: { thing: "the chalked palm on the pier", at: { x: 0.5, lift: 0.33 } } }),
    step("say_his_name", "Say his name", [defeat({ cast: MAN_IN_THE_RAIN_NAME }), symbols(5, "lips")], {
      at: 0.34, pose: "lips", names: { cast: MAN_IN_THE_RAIN_NAME }, startProgress: [{ flag: JOE_NAMED, amount: 3 }],
      onFill: [{ op: "if", cond: { cond: "compare", of: { count: "enemiesNamed", enemy: HOLLOW_MAN }, atLeast: 1 }, then: [fleeAll(HOLLOW_MAN)], else: [setFlag(JOE_PUT_DOWN)] }],
    }),
  ),
  optional: null, rival: null,
  onClose: [{ op: "if", cond: { cond: "passed" }, then: [setFlag(JOE_PUT_DOWN)], else: [{ op: "if", cond: { cond: "flag", flag: JOE_PUT_DOWN, set: false }, then: [setFlag(JOE_WALKED)], else: [] }] }],
  followUps: [],
  find: { kind: "chalk", name: "Yellow chalk" },
};

// ---------------------------------------------------------------------------
// A3-2. The Lamplighters' Round (hint boot): the act's straight fight.

const YARD_OFFICE = wayId("yard_office");
const THE_LAMP_POST = { x: 0.07, lift: 0.45 } as const;
const lamplight = action("lamplight", "Caught in the Light", [apply("exposed", 2, player)]);

/** A room that helps the enemy: the new lamp Exposes you every enemy turn until it is put out (rule 139). */
export const lamplightersRound: CaseDef = {
  id: LAMPLIGHTERS_ROUND, name: "The New Lamp", act: 3, tier: "normal", street: false,
  place: { plate: "bg/case/the_lamplighters_round", mirror: false, ways: [{ id: YARD_OFFICE, at: { x: 0.92, lift: 0.5, comes: { how: "jumps", by: { x: 0.92, lift: 0.48 } } } }] },
  opening: null,
  people: [],
  enemies: [slot(LAMPLIGHTER), cast(MASKED_GUEST, "a masked gentleman")],
  // The gentleman rings for a Lamplighter of his own, so nobody else comes in on turn 2 (the owner, BRIEF 5.13: "It's more
  // like there was one guy who was calling two dudes").
  waves: [tenantOut, wave([slot(USHER), later(LEAGUE_KNOWS, LAMPLIGHTER)], LAST_WAVE_TURN.normal, undefined, { via: YARD_OFFICE })],
  scene: { name: "The Lamp Post", pattern: cycle([], [lamplight], [{ when: { swap: "stepFilled", step: stepKey("put_out_the_lamp") }, from: lamplight, to: action("dark", "The Lamp Is Out", []) }]), at: THE_LAMP_POST },
  // In order: the lamp is why they came.
  beats: inOrder(
    step("put_out_the_lamp", "Put out the lamp", [symbols(5, "boot", "key")], { at: 0.16, pose: "force", faces: "left", subject: { thing: "the lamp post", at: { x: 0.07, lift: 0.35 } } }),
    step("break_up_the_round", "Run off the lamplighters", [symbols(5, "boot", "lips")], { at: 0.32, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
  find: { kind: "candle", name: "A lamplighter's taper", picture: "piece/taper" },
};

// ---------------------------------------------------------------------------
// A3-3. Stop Press (hint lens; run-whole.md R11: Pull the column takes key or lens)

const THE_STONE = 0.44;

const THE_FOREMAN = stepKey("the_foreman");

/**
 * The League's men stand between Augie and the stone, and the paper prints what he does there: hit one of them, and
 * another who read it comes in; hit nobody, and they set another line of the page he came to pull. Once the foreman is
 * asked he stops it.
 */
export const stopPress: CaseDef = {
  id: STOP_PRESS, name: "Stop the Presses", act: 3, tier: "normal", street: false,
  mech: says("The paper prints what you do. Hit anybody, and one more of them comes in. Hit nobody, and a step asks 1 more. The foreman can stop it.", "The paper prints what you do", { pic: "newspaper" }, { rule: { id: "headline", foreman: THE_FOREMAN, loud: "SLOANE RUNS WILD", quiet: "NOTHING TO SEE" } }),
  place: { plate: "bg/case/stop_press", mirror: false, ways: [] },
  opening: null,
  people: [{ who: FOREMAN, at: 0.05 }],
  enemies: [slot(USHER), slot(USHER), later(LEAGUE_KNOWS, LAMPLIGHTER)],
  // Nobody watches the clock here: who comes read it in the paper, one an edition.
  waves: [wave([slot(USHER)], null), wave([slot(MASKED_GUEST)], null), tenantOut],
  scene: { name: "The Composing Room", pattern: null },
  // In order, then together: the type is read first, to know which column; then the foreman and the column are two jobs.
  beats: [
    together(step("the_reversed_type", "Read the type backwards", [symbols(3, "lens", "book")], { at: 0.34, pose: "look", subject: { thing: "the stone", at: THE_STONE }, startProgress: [{ flag: FIRE_UNANSWERED, amount: 1 }] })),
    together(
      step(THE_FOREMAN, "Ask the foreman", [symbols(2, "lips")], { at: 0.18, pose: "lips", faces: "left", subject: { person: FOREMAN } }),
      step("pull_the_column", "Pull the column", [symbols(3, "lens", "key")], { at: 0.34, pose: "key", subject: { thing: "the stone", at: THE_STONE } }),
    ),
  ],
  // Story v3 10.3 (story v2 BUILD R7): every optional step pays something small; the wire room hears where the act's
  // next elite will be, for one day only (the hot tip, ops/tip.ts).
  optional: { key: stepKey("the_night_wire"), name: "Read the telegrams", goal: symbols(1, "book"), reward: [{ op: "tip" }] },
  rival: null, onClose: [], followUps: [],
  find: { kind: "chant", name: "A hymn verse" },
};

// ---------------------------------------------------------------------------
// A3-4. Ashworth's Mirrors (elite, early; hint key)

const STUDY_MIRROR = wayId("mirror");
/** Ashworth's gate at the top of Crown Hill: the act's painting under a case key (act3-staged.md section 9 ask 7). */
const ashworthsGate: Place = { plate: "bg/case/ashworths_gate", mirror: false, ways: [] };
const studyLit: Place = { plate: "bg/case/ashworths_mirrors", mirror: false, ways: [{ id: STUDY_MIRROR, at: { x: 0.5, lift: 0.45, comes: { how: "jumps", by: { x: 0.5, lift: 0.34 } } }, overlay: "fx.mirror_door" }] };

/** Breaking the thing the enemies come out of, as the last beat: until the mirror is broken its Tenants come back each time the room is cleared. */
export const ashworthsMirrors: CaseDef = {
  id: ASHWORTHS_MIRRORS, name: "Ashworth's Mirrors", act: 3, tier: "elite", street: false,
  place: ashworthsGate,
  // Story v2 C9: Graves answers the door, waiting in the hall until his wave comes in (rule 184).
  opening: null,
  people: [],
  // The Masked Guest keeps one Lamplighter now (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was
  // one guy who was calling two dudes"), so the one he rang in on turn 1 stands in the room from the start (his turn-2
  // wave is Graves's own entrance): the first three turns stay in lint 8's band (they fell to 11.3 of 16). The
  // whole-run tune measures it.
  enemies: [slot(LAMPLIGHTER), slot(LAMPLIGHTER), slot(MASKED_GUEST)],
  waves: [wave([slot(GRAVES)], 2, undefined, { waits: { x: 0.5, lift: 0.12 } }), wave([slot(GUEST_FROM_BELOW), slot(GUEST_FROM_BELOW)], LAST_WAVE_TURN.elite)],
  scene: { name: "Crown Hill", pattern: null },
  beats: [
    together(step("the_front_gate", "Open the gate", [symbols(3, "key")], { at: 0.34, pose: "key", subject: { thing: "the gate's lock", at: 0.42 } })),
    { steps: [step("what_the_glass_shows", "Look in the mirror", [symbols(3, "lens", "book")], { at: 0.36, pose: "look", subject: { thing: "the mirror", at: { x: 0.5, lift: 0.45 } } })], place: studyLit },
    // Graves is beaten for good only when nothing else is left to do (rule 6), so his step stands with the last.
    together(
      step("break_it", "Break it", [symbols(4, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the mirror", at: { x: 0.5, lift: 0.45 } }, onFill: [fleeAll(GUEST_FROM_BELOW)] }),
      step("defeat_graves", "Defeat Graves", [defeat(GRAVES)], { at: 0.38, pose: "boot" }),
    ),
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
  find: { kind: "bell", name: "A service bell" },
};

// ---------------------------------------------------------------------------
// A3-5. The Athenaeum Choir (elite, late; hint boot)

/**
 * Run-whole.md R10 (2026-12-06): Break the hymn stops the room growing, at a price: every Chorister's Hold the Note
 * becomes Hymnal (this step's swapAction) and Vail's Downbeat becomes Downbeat, Alone (her own pattern swap on this
 * step, enemies.ts; rule 139). Act 2's Deacon grows his room
 * too, and there only killing answers it.
 */
export const athenaeumChoir: CaseDef = {
  id: ATHENAEUM_CHOIR, name: "The Athenaeum Choir", act: 3, tier: "elite", street: false,
  place: { plate: "bg/case/the_athenaeum_choir", mirror: false, ways: [] },
  opening: null,
  people: [],
  // One Chorister on the risers at the start (section 3.7 said two): with the Forty-First called early, two showed 51 on a
  // turn, over the elite ceiling (lint 8 with fast fills).
  enemies: [slot(VAIL), slot(CHORISTER)],
  waves: [wave([cast(GUEST_FROM_BELOW, "the Forty-First")], null, undefined, { waits: { x: 0.85, lift: 0.2 } }), wave([cast(CHORISTER, "the back row"), slot(CHORISTER)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Rotunda", pattern: null },
  beats: [
    together(step("count_the_voices", "Count the voices", [symbols(5, "lens", "lips")], { at: 0.28, pose: "look", onFill: [call] })),
    together(
      step("break_the_hymn", "Stop the singing", [symbols(5, "boot", "book")], {
        at: 0.36, pose: "force", subject: { thing: "the hymn board", at: { x: 0.46, lift: 0.25 } },
        onFill: [{ op: "swapAction", actor: { actor: "enemy", enemy: CHORISTER }, from: HOLD_THE_NOTE.id, to: HYMNAL.id }],
      }),
      step("defeat_honoria_vail", "Defeat Honoria Vail", [defeat(VAIL)], { at: 0.38, pose: "boot" }),
    ),
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
  find: { kind: "chant", name: "The choir's hymn" },
};

// ---------------------------------------------------------------------------
// A3-6. Every Death in Harrow (elite, Hard; hint book)

/** A fight against the next draw: the Recorder's book puts a Chalked Palm on top of the draw pile every other turn, unless your Block stops the blow. */
export const everyDeath: CaseDef = {
  id: EVERY_DEATH, name: "Every Death in Harrow", act: 3, tier: "elite", street: false,
  mech: says(`Once every other step is full, any symbol goes on the Recorder too: ${A_SYMBOL_IN_ACT_3} health each.`, "In the end any symbol goes on him", { pic: "wild", n: `−${A_SYMBOL_IN_ACT_3}` }),
  place: { plate: "bg/case/every_death_in_harrow", mirror: false, ways: [] },
  // BUILD-WORDS W2 (2026-12-09): the County Recorder says it over his ledgers, never Augie. As the fight opens, not as
  // its second beat does (the Her Mark 4c look, finding 2): he stands from turn 1, so the expert put him down before
  // the October books were found, and rule 175 dropped the case's only line (lint 26).
  opening: { who: { by: "enemy", enemy: PENHALLOW }, says: "Mr. Ashworth has signed the October pages himself for eighty-two years." },
  // Story v2 C9 (the split's ruling 14): the black candle he writes by, on the counter between Augie and the Recorder
  // (the art run staged it at 0.62, where the Recorder stands and hides it whole).
  people: [{ who: BLACK_CANDLE, at: 0.46 }],
  enemies: [{ ...slot(PENHALLOW), hardAtIt: FINDS_YOUR_PAGE.id }, slot(LAMPLIGHTER)],
  // One after the other: both at once with the lamps out and the Recorder up is more than a strong deck can hold. The
  // Lamplighter first, for the first may be let in on turn 1 with the Recorder's page: he only holds up his lamp on his
  // first turn, where the usher swings at once.
  waves: [wave([{ ...slot(LAMPLIGHTER), hardAtIt: HOLDS_THE_LAMP.id }], LAST_WAVE_TURN.elite, undefined, { ifQuiet: true }), wave([cast(USHER, "the night clerk")], 7, undefined, { ifQuiet: true })],
  scene: { name: "The Recorder's Office", pattern: null },
  beats: [
    together(step("the_october_ledgers", "Find the October books", [symbols(5, "book")], { at: 0.2, pose: "book", faces: "left", subject: { thing: "the ledger shelves", at: { x: 0.06, lift: 0.3 } } })),
    {
      steps: [
        step("the_signature", "Compare the signatures", [symbols(5, "lens", "book")], { at: 0.34, pose: "look", subject: { thing: "the counter", at: 0.45 } }),
        step("defeat_the_recorder", "Defeat the Recorder", [defeatOrLay(PENHALLOW, A_SYMBOL_IN_ACT_3)], { at: 0.38, pose: "boot" }),
      ],
    },
  ],
  optional: null,
  rival: { name: "The office lamps", meter: 2, advancedBy: [LAMPLIGHTER], result: [{ op: "summon", enemy: GUEST_FROM_BELOW, count: 1, upTo: 1 }] },
  onClose: [eliteTake], followUps: [],
  find: { kind: "candle", name: "A black candle" },
};

export const act3VariantCases: readonly CaseDef[] = [manInTheRain, lamplightersRound, stopPress, ashworthsMirrors, athenaeumChoir, everyDeath];
