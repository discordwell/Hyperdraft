// Act 2's spine (act2-staged.md sections 4 to 6, "Black Water", as story v2 BUILD C3, C4 and C5 rebuild it in the words
// table's words): Section Four, the cold open; Down Number Nine, the midpoint; the Last Rally, the late case on day 11
// (rule 107); and Mayor Hale at Sluice Gate Nine, the boss. Ids are the story names in snake case.

import type { BossDef, CaseDef, EnemyDef, EnemySlot, NonEmpty, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { CHAIRMAN, COMPANY_GUARD, DOT, DUNNE, NELL, SHIFT_BOSS, STRAND, STRIKERS, TRAPPED_SANDHOG } from "./people.ts";
import { LAPEL_LAMP, PAYROLL_FIGURE, PLATES_READ, RANG_BOSS, RANG_MIDPOINT, SPECIAL_POLICE, STRIKE_BROKEN, SURVEY_READ, WALT_HOME } from "./flags.ts";
import { LAST_WAVE_TURN, action, advance, allEnemies, apply, attack, cycle, damage, defeat, fleeAll, heHesitates, later, onHard, player, rewrite, rewritten, says, self, setFlag, step, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { CALL_THE_LINE, DEEP_SHIFT, DIVER, MAYOR_HALE, PALE_CRAWLER_ACT2, PICKET_CAPTAIN, PRECINCT_DICK, RELOAD, SANDHOG, SIGN, TORPEDO } from "./enemies.ts";

export const SECTION_FOUR = caseId("section_four");
export const DOWN_NUMBER_NINE = caseId("down_number_nine");
export const UNION_HALL_THE_LAST_RALLY = caseId("union_hall_the_last_rally");
export const SLUICE_GATE_NINE = caseId("sluice_gate_nine");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

// ---------------------------------------------------------------------------
// The cold open (day 1): Section Four

// First pass: 9 then 5 (section 8's 7 then 4 sat under Act 2's floor of 9, lint 8).
const fall = onHard([damage(18, { target: player })], action("the_fall", "Rockfall", [damage(9, { target: player })], "earth"));
/** The same once the set is shored up. */
const settling = onHard([damage(10, { target: player })], action("settling", "Loose Stones", [damage(5, { target: player })], "earth"));

/**
 * Story v2 C3: Act 2's cold open, its rules and numbers as built when it was a pool lead (A2-9). The owner, 2026-12-04
 * (BRIEF 5.4): "I don't want a timer." The inverse of Tar Street: the heading hurts less once the set is shored (rule
 * 139). No enemies, no waves, no way through by fighting (lints 14 and 19). Strand and the company guard stand at the
 * gate at the left (act2.pictures.md, Section Four); the trapped miner stays at the rubble's edge (the split's ruling
 * 17); the shift boss, listening, hears a fifth tapping as Dig them out opens.
 */
export const sectionFour: CaseDef = {
  id: SECTION_FOUR, name: "Section Four", act: 2, tier: "normal", street: false,
  place: { plate: "bg/case/section_four", mirror: false, ways: [] },
  // BUILD-WORDS W2 (2026-12-09): Strand's warning, moved here by the words table, in his voice at the gate; after an Act 2
  // death the profile swaps it (rule 150, client LineBubble.tsx PROFILE_LINES).
  opening: null,
  people: [{ who: COMPANY_GUARD, at: 0.04 }, { who: STRAND, at: 0.11 }, { who: TRAPPED_SANDHOG, at: 0.72 }],
  enemies: [],
  waves: [],
  scene: { name: "The Roof", pattern: cycle([], [fall], [{ when: { swap: "stepFilled", step: stepKey("shore_the_set") }, from: fall, to: settling }]), at: { x: 0.6, lift: 0.3 } },
  // Together, then in order: shoring and listening are two jobs in one heading; the digging needs both.
  beats: [
    together(
      step("shore_the_set", "Shore up the tunnel", [symbols(3, "key")], { at: 0.34, pose: "force", subject: { thing: "the cracked set", at: 0.42 } }),
      step("the_tapping", "The tapping", [symbols(3, "lens", "lips")], { at: 0.52, pose: "lens", subject: { person: TRAPPED_SANDHOG } }),
    ),
    {
      steps: [step("dig_them_out", "Dig them out", [symbols(4, "boot", "key")], { at: 0.5, pose: "force", subject: { thing: "the fall", at: 0.72 } })],
      line: { who: { by: "person", person: SHIFT_BOSS }, says: "That's five of them tapping. There's only four men down there." },
    },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4): Down Number Nine

const OLD_WORKINGS = wayId("old_workings");
const deepHeading: Place = { plate: "bg/case/down_number_nine", mirror: false, ways: [{ id: OLD_WORKINGS, at: { x: 0.02, lift: 0.12 } }] };
const THE_CAGE_GOES_UP = stepKey("up_before_the_shift_change");
const THE_CAGE = { thing: "the cage", at: 0.08 } as const;

/** The most health each man who comes up is worth. */
const A_MAN = 2;

/**
 * They are the men who never came up, and each step you fill brings one more out of the dark: each of them on his feet
 * when the cage goes up is home, and asks 1 of it, so whoever you put down is one you leave there.
 *
 * Story v2 C4, as Her Mark 5's tuning left it: below the third level, one of the deep shift and an honest Miner, who can
 * be talked up the ladder; a Pale Crawler out of the old workings at the left on turn 3; another of them last, and a
 * company man. Nell waits at the cage at the left. The close has no words: its picture carries it, with Walt beside Nell when
 * he came up.
 */
export const downNumberNine: CaseDef = {
  id: DOWN_NUMBER_NINE, name: "Down Number Nine", act: 2, tier: "normal", street: false,
  mech: says(["Every step you fill brings a man out of the dark, and the cage asks 1 for each man on his feet.", `Each one who rides up is ${A_MAN} more max health. Fill none in a turn, and one comes anyway.`], "Bring them up", { pic: "lift" }, { rule: { id: "cage", men: [DEEP_SHIFT, SANDHOG], dark: DEEP_SHIFT, n: 3, room: 5, from: { x: 0.02, lift: 0.12 }, cage: THE_CAGE_GOES_UP, each: A_MAN } }),
  place: deepHeading,
  opening: null,
  people: [{ who: NELL, at: 0.06 }],
  // Her Mark 5 (Act 2 on Hard): one Deep Shift moved from the first wave to the last. The first pass's first wave (two
  // Deep Shifts and the Miner, 94 of the case's 160 HP, 21.3 shown a turn) carried the case and its last wave (one, 32
  // HP) was the weaker, against lint 25 and the owner's "around turn 5, more or harder enemies show up" (BRIEF 5.4); the
  // midpoint cost the reference 16 HP (median 15) where Act 2's ordinary band is 7 to 10.5. Moved, on 191 paired boards:
  // -7.2 HP [-8.5, -5.8]; on paired Hard runs to Act 3, dev 200: -7.3 [-8.7, -6.0] (mean 8.7), confirm 150: -8.3 [-9.9,
  // -6.7] (mean 10.5); Act 2 survival +9.4 points [+4.2, +14.7] and +2.1 [-4.2, +8.4] (notes/her-mark-5.act2.notes.md).
  enemies: [slot(DEEP_SHIFT), slot(SANDHOG)],
  waves: [
    wave([slot(PALE_CRAWLER_ACT2), later(RANG_MIDPOINT, TORPEDO)], 3, undefined, { via: OLD_WORKINGS }),
    // The last wave: every wave comes in when the room is cleared (rule 176), and an ordinary case's last wave is due on
    // turn 4 or 5 (lint 14). Neither of them is one of Nell's, so the cage asks nothing for them and nobody waits for them
    // to ride up (the owner, 2026-12-24, ADDENDUM-487: nothing gets better by staying). About the two men of the deep
    // shift they stand for, in health and blows.
    wave([slot(PALE_CRAWLER_ACT2), slot(TORPEDO)], LAST_WAVE_TURN.normal, undefined, { via: OLD_WORKINGS }),
  ],
  scene: { name: "The Shaft", pattern: null },
  beats: [
    // Facing the cage at the left: the key pose is painted facing right only, so he hauls the cage's gate (force), from
    // outside it, clear of Nell.
    together(step("down_the_cage", "Down the cage", [symbols(3, "key")], { at: 0.2, pose: "force", faces: "left", subject: THE_CAGE })),
    together(
      step("what_the_deep_shift_digs", "What the deep shift digs", [symbols(3, "lens", "book")], { at: 0.3, pose: "lens", subject: { thing: "the heading's face", at: 0.36 } }),
      step("talk_the_miner_out", "Talk the miner out", [defeat(SANDHOG), symbols(3, "lips")], { at: 0.24, pose: "lips", names: SANDHOG, onFill: [fleeAll(SANDHOG)] }),
    ),
    together(step(THE_CAGE_GOES_UP, "Up before the shift change", [symbols(2, "boot", "key")], { at: 0.16, out: 0.07, pose: "boot", faces: "left", subject: THE_CAGE })),
  ],
  optional: { key: stepKey("say_nells_name"), name: "Say Nell's name", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 5 }, setFlag(WALT_HOME)] },
  rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The late case (day 11, rule 107): the Last Rally

const BACK_DOORS = wayId("back_doors");
const unionHall: Place = { plate: "bg/case/union_hall_thursday_night", mirror: false, ways: [{ id: BACK_DOORS, at: { x: 0.97, lift: 0.2 } }] };

/** On Hard: how many cards of a turn the hall hears out, and the chair for each after them (mechanics rooms/act2/the-floor.ts). */
const HEARD_OUT = 3;
const A_CHAIR = 7;
const THE_FLOOR = { hard: { says: { line: `The hall hears out three cards a turn. Each one after that gets a chair thrown at you for ${A_CHAIR}.`, more: "Cards you spend don't count.", short: `Each card past ${HEARD_OUT} hits you for ${A_CHAIR}`, ahead: `Every card after your third in a turn hits you for ${A_CHAIR}`, sign: { pic: "at_the_microphone" } }, rule: { id: "the_floor", after: HEARD_OUT, hits: A_CHAIR } } } as const;

/**
 * Story v2 C4: Act 2's late case, the union's last rally before the vote, its enemies and waves as built when it was the
 * midpoint. Dunne, on his own figure on the floor, tells the hall Augie is company; talking does the fighting: the men's
 * debts read to the hall send every Miner home and turn the Union Men's Call a Miner Over to Picket Sign, and Dunne shouts
 * after the men he has lost. The second beat is the reverse shot. The brass lamp pin under the seats pays 10 gold (story
 * v3 10.3) and sets lapel_lamp, which the Act 3 cold open reads.
 */
export const unionHallTheLastRally: CaseDef = {
  id: UNION_HALL_THE_LAST_RALLY, name: "The Last Rally", act: 2, tier: "normal", street: false,
  mech: { case: THE_FLOOR },
  place: unionHall,
  opening: { who: { by: "person", person: DUNNE }, says: "That's a company man, boys. Throw him out." },
  // Staged from the art run's record (games/four-dollars/art/acts.ts ACT_CASES), where it could be seen. Dunne on the
  // floor between Augie and the fight, seen whole once the Torpedo makes four (the row reaches 0.4). Gorski only in the
  // reverse shot, in his chair, painted facing right, with Dot beside him at the clerk's table, both at the hall's left,
  // and Augie reading the box from Dot's other side: on the dais at the right (0.9, then 0.845) the third to sixth fighter
  // stood on him. Dunne is off the reverse shot, as the art run staged it: his shout comes from the floor with his face
  // beside it (the told last wave stood on him there, and three names under figures were a word too many).
  people: [{ who: DUNNE, at: 0.34 }],
  // Rule 185: from day 5 a second Union Man stands in the first wave and a Goon comes last; from day 9 a Torpedo comes on
  // turn 2 with the Precinct Dick.
  // The second Union Man is two moves ahead of the first, so there is one Picket Sign on turn 3 and one on turn 4, not two at once.
  enemies: [slot(PICKET_CAPTAIN), slot(SANDHOG), { ...later(SPECIAL_POLICE, PICKET_CAPTAIN), skip: 2 }],
  waves: [
    // The squad comes one at a time from turn 2 on, so a deck that is done by turn 3 has met some of it and nobody meets it
    // all at once. On Hard the Torpedo puts the drum in first, so turn 3 is his.
    wave([{ ...later(STRIKE_BROKEN, TORPEDO), hardAtIt: RELOAD.id }, slot(PRECINCT_DICK)], 2),
    // One drum in the hall at a time: whoever has put the first Torpedo down gets the second, gun up, and whoever leaves him
    // standing gets no second burst on top of his.
    wave([slot(TORPEDO)], 4, 1, { via: BACK_DOORS }),
    // After the bursts: a Goon's Grab under a Spray is too much for one turn.
    wave([later(SPECIAL_POLICE, GOON)], 5, undefined, { via: BACK_DOORS }),
  ],
  scene: { name: "The Union Hall", pattern: null },
  beats: [
    together(step("get_the_floor", "Get the floor", [symbols(3, "lips")], { at: 0.2, pose: "lips", subject: { thing: "the floor microphone", at: 0.24 } })),
    {
      steps: [
        step("the_mens_debts", "The men's debts", [symbols(3, "lens", "book")], {
          at: 0.2, pose: "book", faces: "left", subject: { thing: "the steward's file box", at: 0.06 },
          onFill: [fleeAll(SANDHOG), { op: "swapAction", actor: { actor: "enemy", enemy: PICKET_CAPTAIN }, from: CALL_THE_LINE.id, to: SIGN.id }],
          line: { who: { by: "person", person: DUNNE }, says: "Sit down in Number Nine, then. I'll let the lake in." },
        }),
        step("hold_the_floor", "Hold the floor", [symbols(4, "boot", "lips")], { at: 0.3, pose: "lips", subject: { thing: "the floor microphone", at: 0.36 } }),
      ],
      // The hall's second painting has the microphone where he holds the floor: from this side the first one's stood behind
      // the last of the men who face him, its head over his hat.
      place: { ...unionHall, plate: "bg/case/union_hall_the_last_rally", mirror: true },
      people: [{ who: CHAIRMAN, at: { x: 0.08, lift: 0.18 }, figure: "person.chairman_seated" }, { who: DOT, at: 0.1, figure: "person.dot_clerk" }],
    },
  ],
  optional: { key: stepKey("the_lamp_on_the_floor"), name: "The pin under the seats", goal: symbols(1, "key"), reward: [{ op: "reward", grant: { grant: "gold", amount: 10 } }, setFlag(LAPEL_LAMP)] },
  rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The boss (day 12): Mayor Hale at Sluice Gate Nine

export const CLOSE_IT = stepKey("close_it");
export const GET_THE_MEN_OUT = stepKey("get_the_men_out");
const openTheGate = action("open_the_gate", "Open the Gate", [advance(1), apply("grit", 1, self)]);

/**
 * Story v2 C5, first pass (the split's ruling 1: Act 2's Hale is `mayor_hale`; Act 3's `hale` stays until C10): Open the
 * Gate opens his pattern and comes every third action, so the water's three boxes fill on turn 7, the rate the build
 * measured for Dunne; between, Gavel 19 and Speech, 1 Grit to every enemy, so he grows on two of three actions (lint 17)
 * and is the only enemy who raises the water (lint 18). When Close the gate fills, rule 139 swaps Open the Gate for Hold
 * Him Under. The water does not hurt him (rule 188, Amphibious).
 * Her Mark 5, the whole run (2026-12-12): Gavel 16 and Hold Him Under 8 x 2 went to 19 and 14 x 2. Once the reference
 * priced an energy it met him at 47 HP and he killed 8% (the boss band 19%). On 26 of its boards, double his hits killed
 * 31%, half again 19%, and Gavel 19 with Hold Him Under 14 x 2 23%: the growth goes on the turns after the gate shuts,
 * since a Gavel over 19 puts his opening more than half over the boss band for a deck that fills fast (lint 8).
 */
export const act2Boss: readonly EnemyDef[] = [
  {
    id: MAYOR_HALE, name: "Mayor Hale", acts: [2], role: "boss", hp: 210,
    pattern: cycle([openTheGate], [
      action("gavel", "Gavel", [attack(19)], "club"),
      action("speech", "Speech", [apply("grit", 1, allEnemies)]),
      openTheGate,
    ], [{ when: { swap: "stepFilled", step: CLOSE_IT }, from: openTheGate, to: action("hold_him_under", "Hold Him Under", [attack(14, 2)], "water") }]),
    triggers: [],
    traits: [{ id: "amphibious", name: "Amphibious", says: "The water doesn't hurt him." }],
  },
];

const CATWALK = wayId("catwalk_ladder");
const vault: Place = { plate: "bg/case/sluice_gate_nine", mirror: false, ways: [{ id: CATWALK, at: { x: 0.88, lift: 0.35, comes: { how: "jumps", by: { x: 0.82, lift: 0.3 } } } }] };

/** The water's level, the rival's filled boxes (run-whole.md section 9, Act 2 item 3: "Build it"). */
const LEVEL = { count: "meterFilled" } as const;
const named = (enemy: EnemySlot["enemy"]) => ({ sel: "named", enemy }) as const;

/**
 * The owner, 2026-12-02 (BRIEF 1.4): "a burning building that deals damage until the symbols are done", and
 * 2026-12-04 (5.4): "I don't want a timer." So the flood is a place that hurts every enemy turn, and the water rises only
 * when Hale opens the gate (the rival, which only he advances). Story v2 C5, first pass (rule 60): Rising hurts you 3
 * plus 2 a filled box, and each Deep Shift and each Torpedo 4 plus 2 a filled box; from Close the gate's fill Draining
 * hurts each of them 2 a filled box and takes a box off the meter, and says no how, since it no longer hits you. Hale and the
 * Divers it spares (their traits say so).
 */
const flood = action("the_flood", "Rising", [
  damage({ base: 3, per: 2, of: LEVEL }, { target: player }),
  damage({ base: 4, per: 2, of: LEVEL }, { target: named(DEEP_SHIFT) }),
  damage({ base: 4, per: 2, of: LEVEL }, { target: named(TORPEDO) }),
], "water");
const draining = action("draining", "Draining", [
  damage({ base: 0, per: 2, of: LEVEL }, { target: named(DEEP_SHIFT) }),
  damage({ base: 0, per: 2, of: LEVEL }, { target: named(TORPEDO) }),
  { op: "meter", n: 1 },
]);

/**
 * Act2-staged.md section 6, rebuilt by story v2 C5: one form, whose steps start by three flags the act's leads set
 * (survey_read, payroll_figure, plates_read). Beat 1 together (the wheel or the book first; Hale speaks as the book
 * fills), beat 2 the gate, beat 3 together (the owner's "defeat the elite and also resolve the symbols"). The strikers
 * stand in the water by the gate, upstage at the left on the floor a step back, until Get the men out fills; the client
 * draws them waist-deep (at the right, the art run's spot, they stood behind the Divers; at lift 0.2, on the wheel).
 * Coyle's guns come down the catwalk when the room is cleared
 * and again each time after (rules 180, 182), so there is no way through by fighting.
 */
export const sluiceGateNine: CaseDef = {
  id: SLUICE_GATE_NINE, name: "Sluice Gate Nine", act: 2, tier: "boss", street: false,
  place: vault,
  opening: null,
  people: [{ who: STRIKERS, at: { x: 0.2, lift: 0.12 }, until: GET_THE_MEN_OUT }],
  // The Divers stand right of Hale, each keeping Block on him (Stand Between).
  enemies: [slot(MAYOR_HALE), slot(DIVER), slot(DIVER)],
  waves: [
    wave([slot(DEEP_SHIFT), later(RANG_BOSS, TORPEDO)], 3),
    wave([slot(TORPEDO), slot(TORPEDO)], LAST_WAVE_TURN.boss, undefined, { via: CATWALK }),
  ],
  scene: { name: "Black Water", pattern: cycle([], [flood], [{ when: { swap: "stepFilled", step: CLOSE_IT }, from: flood, to: draining }]), at: { x: 0.5, lift: 0.02 } },
  beats: [
    together(
      step("to_the_valve_wheel", "To the valve wheel", [symbols(3, "boot", "key")], {
        at: 0.14, pose: "force", faces: "left", subject: { thing: "the valve wheel", at: 0.05 }, startProgress: [{ flag: SURVEY_READ, amount: 1 }],
      }),
      step("the_payroll_book", "The paymaster's book", [symbols(4, "lens", "book")], {
        at: 0.32, pose: "book", faces: "left", subject: { thing: "the paymaster's desk", at: 0.27 }, startProgress: [{ flag: PAYROLL_FIGURE, amount: 2 }],
        line: { who: { by: "enemy", enemy: MAYOR_HALE }, says: "Mr. Ashworth has been very generous to this city." },
      }),
    ),
    // First pass (acts-build, 2026-12-06): 4 (section 6 said 5).
    together(step(CLOSE_IT, "Close the gate", [symbols(4, "key")], { at: 0.12, pose: "force", faces: "left", subject: { thing: "the valve wheel", at: 0.05 }, startProgress: [{ flag: PLATES_READ, amount: 1 }] })),
    together(
      // Story v2 C5's first pass: 3 of lips (built as 3 of lips or book; the split's ruling 18).
      step(GET_THE_MEN_OUT, "Get the men out", [symbols(3, "lips")], { at: 0.3, pose: "lips", faces: "left", subject: { person: STRIKERS }, onFill: [heHesitates(MAYOR_HALE), fleeAll(DIVER)] }),
      step("defeat_mayor_hale", "Defeat Mayor Hale", [defeat(MAYOR_HALE)], { at: 0.36, pose: "boot" }),
    ),
  ],
  optional: null,
  // The rewrite keeps the step's own name: one thing, one name (VOICE rule 5); it was "The payroll book".
  rival: { name: "The water rises", meter: 3, advancedBy: [MAYOR_HALE], result: [rewrite("the_payroll_book", rewritten("The paymaster's book", [symbols(6, "lens", "book")]))] },
  onClose: [], followUps: []
};

export const act2BossDef: BossDef = { variants: [], fallback: SLUICE_GATE_NINE };
export const act2ColdOpens: NonEmpty<CaseDef["id"]> = [SECTION_FOUR];
export const act2SpineCases: readonly CaseDef[] = [sectionFour, downNumberNine, unionHallTheLastRally, sluiceGateNine];
