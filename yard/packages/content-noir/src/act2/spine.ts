// Act 2's spine (act2-staged.md sections 4 to 6, "Dry Work"): one cold open, the midpoint and one boss case, with Harlan
// Dunne. run-whole.md section 9 (Act 2 item 1, 2026-12-06): "one of each" for both later acts. Ids are the story names
// in snake case.

import type { BossDef, CaseDef, EnemyDef, EnemySlot, NonEmpty, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { BENNY, CHAIRMAN, DOT, STRAND } from "./people.ts";
import { CAVE_IN_UNANSWERED, COYLE_ASKING, DUNNE_PAYING, LAPEL_LAMP, PAYROLL_FIGURE, PLATES_READ, SURVEY_READ } from "./flags.ts";
import { LAST_WAVE_TURN, action, advance, apply, attack, cycle, damage, defeat, fleeAll, later, player, rewrite, rewritten, self, setFlag, step, summon, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { BOUNCER, CALL_THE_LINE, DUNNE, FLATFOOT, PICKET_CAPTAIN, PRECINCT_DICK, SANDHOG, SIGN, TORPEDO } from "./enemies.ts";

export const LAST_CALL_AT_THE_GILDED_BELL = caseId("last_call_at_the_gilded_bell");
export const UNION_HALL_THURSDAY_NIGHT = caseId("union_hall_thursday_night");
export const SLUICE_GATE_NINE = caseId("sluice_gate_nine");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

// ---------------------------------------------------------------------------
// The cold open (day 1)

const FRONT_DOOR = wayId("front_door");
const bellFloor: Place = { plate: "bg/case/last_call_at_the_gilded_bell", mirror: false, ways: [{ id: FRONT_DOOR, at: { x: 0.96, lift: 0.1 } }] };

/**
 * Act2-staged.md section 4, with run-whole.md R1 and R2 (2026-12-06). Strand's warning is the opening, a voice with
 * his bust at the front door: the story bible makes him "in the run the cop who warns Augie off". Dot stands behind
 * the coat-check half-door holding the black book she has just lifted back out of a coat (R1), and talking to her is
 * what lets her go: her step's beat ends with her line and she leaves the picture with it. Benny stands at the front
 * door, the envelope's sergeant, a bystander with no line (R2). The Bouncer bars the back way on turn 1; the raid
 * comes in the front, a Flatfoot on turn 2 and the raid's muscle with Coyle's gun on turn 4 or 5. Passing by fighting
 * is all five: Dot slips away whatever happens, because she is not in the fight.
 */
export const lastCallAtTheGildedBell: CaseDef = {
  id: LAST_CALL_AT_THE_GILDED_BELL, name: "Last Call at the Gilded Bell", act: 2, tier: "normal", street: false,
  place: bellFloor,
  // run-whole.md R2 (2026-12-06): "Raid at midnight, Sloane. Be somewhere else." After an Act 2 death the profile
  // shows "Raid at midnight. And stay out of the Cut." (rule 150's one line of words; never what a seed deals).
  opening: { who: { by: "person", person: STRAND }, says: "Raid at midnight, Sloane. Be somewhere else." },
  people: [{ who: DOT, at: 0.12 }, { who: BENNY, at: { x: 0.96, lift: 0.1 } }],
  enemies: [{ enemy: BOUNCER, cast: null, ownStep: stepKey("out_the_back") }, { enemy: PRECINCT_DICK, cast: { cast: "fixed", name: "the dry squad dick" }, ownStep: null }],
  waves: [
    wave([slot(FLATFOOT)], 2, undefined, { via: FRONT_DOOR }),
    wave([slot(FLATFOOT), { enemy: TORPEDO, cast: { cast: "fixed", name: "Coyle's man" }, ownStep: null }], LAST_WAVE_TURN.normal, undefined, { via: FRONT_DOOR }),
  ],
  scene: { name: "The Bell", pattern: null },
  // In order: she has to talk before she can run, and he leaves after her.
  beats: [
    together(step("get_dot_talking", "Get Dot talking", [symbols(4, "lens", "lips")], { at: 0.24, pose: "lips", faces: "left", subject: { person: DOT } })),
    {
      steps: [step("out_the_back", "Out the back", [symbols(4, "boot", "key")], { at: 0.1, pose: "force", faces: "left", subject: { thing: "the kitchen door", at: 0.03 } })],
      people: [{ who: BENNY, at: { x: 0.96, lift: 0.1 } }],
      line: { who: { by: "person", person: DOT }, says: "Nobody looks for girls like me, mister." },
    },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4)

const BACK_DOORS = wayId("back_doors");
const unionHall: Place = { plate: "bg/case/union_hall_thursday_night", mirror: false, ways: [{ id: BACK_DOORS, at: { x: 0.97, lift: 0.2 } }] };

/**
 * Act2-staged.md section 5. Talking does the fighting: the reports read to the hall send every Sandhog home and turn
 * the Captains' Call the Line to Sign, unless the hall lost men under Section Four and nobody came
 * (cave_in_unanswered). The second beat is the reverse shot, the dais at the left, and the chairman's line plants
 * "Hale is one man". The brass lamp pin under the front row sets lapel_lamp, which the Act 3 cold open reads.
 */
export const unionHallThursdayNight: CaseDef = {
  id: UNION_HALL_THURSDAY_NIGHT, name: "Union Hall, Thursday Night", act: 2, tier: "normal", street: false,
  place: unionHall,
  opening: { who: { by: "person", person: CHAIRMAN }, says: "Chair don't recognize you, mister. Sit down." },
  people: [{ who: CHAIRMAN, at: { x: 0.9, lift: 0.18 } }],
  // Rule 185: from day 5 a second Captain stands in the first wave and another Goon comes with the squad; from day 9 a
  // Torpedo comes on turn 2.
  enemies: [slot(PICKET_CAPTAIN), slot(SANDHOG), later(COYLE_ASKING, PICKET_CAPTAIN)],
  waves: [
    wave([later(DUNNE_PAYING, TORPEDO)], 2),
    // Lint 8 (a wave on its own): a Precinct Dick, not section 5's Goon, beside the Torpedo; a Goon's Grab under a Spray shows 34.
    wave([slot(TORPEDO), slot(PRECINCT_DICK), later(COYLE_ASKING, GOON)], LAST_WAVE_TURN.normal, undefined, { via: BACK_DOORS }),
  ],
  scene: { name: "Local 12", pattern: null },
  beats: [
    together(step("get_the_floor", "Get the floor", [symbols(3, "lips")], { at: 0.2, pose: "lips", subject: { thing: "the floor microphone", at: 0.24 } })),
    {
      steps: [
        step("the_buried_safety_reports", "The buried safety reports", [symbols(3, "lens", "book")], {
          at: 0.12, pose: "book", faces: "left", subject: { thing: "the steward's file box", at: 0.06 },
          onFill: [{
            op: "if", cond: { cond: "flag", flag: CAVE_IN_UNANSWERED, set: false },
            then: [fleeAll(SANDHOG), { op: "swapAction", actor: { actor: "enemy", enemy: PICKET_CAPTAIN }, from: CALL_THE_LINE.id, to: SIGN.id }],
            else: [],
          }],
        }),
        step("hold_the_floor", "Hold the floor", [symbols(4, "boot", "lips")], { at: 0.3, pose: "lips" }),
      ],
      place: { ...unionHall, mirror: true },
      people: [{ who: CHAIRMAN, at: { x: 0.08, lift: 0.18 } }],
      line: { who: { by: "person", person: CHAIRMAN }, says: "Three Hales up there. Family resemblance, they say." },
    },
  ],
  optional: { key: stepKey("the_lamp_on_the_floor"), name: "The lamp on the floor", goal: symbols(1, "key"), reward: [setFlag(LAPEL_LAMP)] },
  rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The boss (day 12): Harlan Dunne at Sluice Gate Nine

export const CLOSE_IT = stepKey("close_it");
const openTheSluice = action("open_the_sluice", "Open the Sluice", [advance(1), apply("grit", 1, self)]);

/**
 * Act2-staged.md section 7, first pass (acts-build, 2026-12-06): Sinker 8 twice (section 7 said 10). He grows by 1 Grit every third action, before and after the swap (lint 17), and he is the
 * only enemy who raises the water (lint 18). When Close it fills, rule 139 swaps Open the Sluice for Sinker.
 */
export const act2Boss: readonly EnemyDef[] = [
  {
    // First pass (acts-build, 2026-12-06): 210 (section 7 said 230); his case killed 16 of 54 expert runs at 230.
    id: DUNNE, name: "Harlan Dunne", acts: [2], role: "boss", hp: 210,
    pattern: cycle([openTheSluice], [
      action("valve_key", "Valve Key", [attack(16)], "club"),
      // First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): up to 1 (section 7 said 2).
      action("men_in_the_water", "Men in the Water", [summon(SANDHOG, 1, 1)]),
      openTheSluice,
    ], [{ when: { swap: "stepFilled", step: CLOSE_IT }, from: openTheSluice, to: action("sinker", "Sinker", [attack(8, 2), apply("grit", 1, self)], "club") }]),
    triggers: [],
  },
];

const CATWALK = wayId("catwalk_ladder");
const vault: Place = { plate: "bg/case/sluice_gate_nine", mirror: false, ways: [{ id: CATWALK, at: { x: 0.88, lift: 0.35 } }] };

/**
 * The owner, 2026-12-02 (BRIEF 1.4): "a burning building that deals damage until the symbols are done", and
 * 2026-12-04 (5.4): "I don't want a timer." So the flood is a place that hurts every enemy turn, 4 + 3 for each level
 * of water, and the water rises only when Dunne turns his wheel (the rival, which only he advances). Its level is read
 * with the meter's boxes filled (run-whole.md section 9, Act 2 item 3: "Build it"). Close it drains it to 3.
 */
// First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): 3 + 2 a level (3, 5, 7, 9; section 6 said 4 + 3), Draining 2: the boss killed 28 of 55 expert runs.
const flood = action("the_flood", "The Flood", [damage({ base: 3, per: 2, of: { count: "meterFilled" } }, { target: player })], "water");
const draining = action("draining", "Draining", [damage(2, { target: player })], "water");

/**
 * Act2-staged.md section 6: one form, whose faces change by three flags the act's leads set (survey_read,
 * payroll_figure, plates_read). Beat 1 together (the wheel or the book first), beat 2 the gate, beat 3 together
 * (the owner's "defeat the elite and also resolve the symbols"). Coyle's guns come down the catwalk when the room is
 * cleared and again each time after (rules 180, 182), so there is no way through by fighting. The twist is told in
 * the log as the case closes and on Act 3's act card (acts.ts).
 */
export const sluiceGateNine: CaseDef = {
  id: SLUICE_GATE_NINE, name: "Sluice Gate Nine", act: 2, tier: "boss", street: false,
  place: vault,
  opening: { who: { by: "enemy", enemy: DUNNE }, says: "Union business, Sloane. Members only." },
  people: [],
  enemies: [slot(DUNNE), slot(SANDHOG)],
  waves: [wave([{ enemy: TORPEDO, cast: { cast: "fixed", name: "Coyle's gun" }, ownStep: null }, slot(TORPEDO)], LAST_WAVE_TURN.boss, undefined, { via: CATWALK })],
  scene: { name: "The Flood", pattern: cycle([], [flood], [{ when: { swap: "stepFilled", step: CLOSE_IT }, from: flood, to: draining }]), at: { x: 0.5, lift: 0.02 } },
  beats: [
    together(
      step("to_the_valve_wheel", "To the valve wheel", [symbols(3, "boot", "key")], {
        at: 0.14, pose: "force", faces: "left", subject: { thing: "the valve wheel", at: 0.05 }, startProgress: [{ flag: SURVEY_READ, amount: 1 }],
      }),
      step("the_payroll_book", "The payroll book", [symbols(4, "lens", "book")], {
        at: 0.32, pose: "book", faces: "left", subject: { thing: "the paymaster's desk", at: 0.27 }, startProgress: [{ flag: PAYROLL_FIGURE, amount: 2 }],
      }),
    ),
    // First pass (acts-build, 2026-12-06): 4 (section 6 said 5).
    together(step(CLOSE_IT, "Close it", [symbols(4, "key")], { at: 0.12, pose: "force", faces: "left", subject: { thing: "the valve wheel", at: 0.05 }, startProgress: [{ flag: PLATES_READ, amount: 1 }] })),
    {
      steps: [
        step("who_paid", "Who paid", [symbols(3, "lips", "book")], { at: 0.3, pose: "lips", onFill: [fleeAll(SANDHOG)] }),
        step("defeat_harlan_dunne", "Defeat Harlan Dunne", [defeat(DUNNE)], { at: 0.36, pose: "boot" }),
      ],
      line: { who: { by: "enemy", enemy: DUNNE }, says: "Then you go down with the books." },
    },
  ],
  optional: null,
  rival: { name: "The water rises", meter: 3, advancedBy: [DUNNE], result: [rewrite("the_payroll_book", rewritten("The payroll book", [symbols(6, "lens", "book")]))] },
  onClose: [], followUps: [],
  // Act2-staged.md section 6: the twist, played as the case closes, in the log, never on the combat screen. Its last
  // sentence is Act 3's act card (run-whole.md R8).
  told: "The dig's money came from City Hall. The tunnel bends under Crown Hill, to no station. Dot has walked up the Hill to sell the book back.",
};

export const act2BossDef: BossDef = { variants: [], fallback: SLUICE_GATE_NINE };
export const act2ColdOpens: NonEmpty<CaseDef["id"]> = [LAST_CALL_AT_THE_GILDED_BELL];
export const act2SpineCases: readonly CaseDef[] = [lastCallAtTheGildedBell, unionHallThursdayNight, sluiceGateNine];
