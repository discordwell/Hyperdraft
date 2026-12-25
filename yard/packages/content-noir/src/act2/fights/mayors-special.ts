// The Mayor's Special (docs/yard/four-dollars/fights.md, 29): Act 2's other boss. Hale campaigns off the back of a train on
// election eve, and is worth as much as the people clapping for him: each of them mends him and lengthens his speech. They
// do nothing to you. The paymaster's book, read into his own microphone, turns every one of them on him.

import type { EnemyDef, EnemyId, EnemySlot, Op } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import { LAST_WAVE_TURN, action, attack, cycle, defeat, exposes, heHesitates, later, onHard, onceFilled, onTheCase, saysOnHard, step, summon, symbols, takesOff, together, wave } from "../../dsl.ts";
import type { CaseRules } from "@yard/mechanics";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";
import { PAYROLL_FIGURE, PLATES_READ, RANG_BOSS, SURVEY_READ } from "../flags.ts";

export const MAYORS_SPECIAL = caseId("the_mayors_special");
/** Hale on the stump, with his own health and moves; he is drawn as himself. */
const HALE = enemyId("mayor_hale_special");
const BANDSMAN = enemyId("bandsman");
const LADY = enemyId("committee_lady");
const WISHER = enemyId("well_wisher");
const BOOK = stepKey("into_his_own_microphone");
const TRAIN = stepKey("stop_the_train");

/** What one person clapping is worth to him. */
const MENDS = 8;
/** What each who claps puts on his speech, and what each does to him once the book is read. */
type Crowd = { readonly longer: number; readonly each: number };
const CROWD: Crowd = { longer: 7, each: 40 };
const CROWD_ON_HARD: Crowd = { longer: 9, each: 50 };
/** How much he takes off at once: of the book, and with that read, of stopping his train. */
const STRUCK = 3;
/** How many well-wishers the halts bring aboard at once. */
const WISHERS = 2;

const SPEECH = "speech_to_the_folks";
const rule = ({ longer, each }: Crowd): CaseRules => ({
  says: {
    line: `Read them the paymaster's book, and everyone clapping turns on him: ${each} each.`,
    more: `Until then each of them mends him ${MENDS} and puts ${longer} on his speech. Once it's read, no more of them get on.`,
    short: "Everyone clapping turns on him",
    sign: { pic: "loves_a_crowd" },
  },
  rule: { id: "clapped", who: [BANDSMAN, LADY, WISHER], he: HALE, speech: SPEECH, longer },
});
const turnsOnHim = ({ each }: Crowd): Op => ({ op: "mech", id: "case", ev: "turns", n: each });

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const claps = action("claps", "Claps for Him", [{ op: "mend", amount: MENDS, target: { sel: "named", enemy: HALE } }]);
/** The stenographer is his as well: what you have read into the record comes out of it again. */
const struck = onTheCase("book", action("strikes_it_from_the_record", "Strikes It from the Record", [attack(20), takesOff(STRUCK, BOOK)], "club"));
/** With the book read he has nothing left but to be gone: the engineer gets his wave, and off you go again. */
const waved = onTheCase("key", action("waves_him_on", "Waves the Engineer On", [attack(20), takesOff(STRUCK, TRAIN)], "club"));
const clapper = (id: EnemyId, name: string): EnemyDef => ({ id, name, acts: [2], role: "support", hp: 30, triggers: [], pattern: cycle([], [claps]) });

const people: readonly EnemyDef[] = [
  {
    id: HALE, name: "Mayor Hale", acts: [2], role: "boss", hp: 273, triggers: [],
    pattern: cycle([], [
      // And so much more for each who claps (the rule).
      onHard([attack(11)], action(SPEECH, "Speech", [attack(5)], "club")),
      struck,
      action("cuts_the_ribbon", "Cuts the Ribbon", [attack(18, 2)], "knife"),
    ], [onceFilled(BOOK, struck, waved), onceFilled(TRAIN, waved, action("off_the_record", "Off the Record", [attack(24)], "club"))]),
  },
  clapper(BANDSMAN, "Bandsman"),
  clapper(LADY, "Committee Lady"),
  clapper(WISHER, "Well-Wisher"),
];

const halt = action("a_halt", "A Halt", [summon(WISHER, 1, WISHERS)]);

export const mayorsSpecial: Fight = {
  kase: {
    id: MAYORS_SPECIAL, name: "The Mayor's Special", act: 2, tier: "boss", street: false,
    mech: saysOnHard(rule(CROWD), rule(CROWD_ON_HARD)),
    place: { plate: "bg/case/the_mayors_special", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(HALE), slot(BANDSMAN), slot(LADY), slot(TORPEDO), later(RANG_BOSS, TORPEDO)],
    waves: [wave([slot(TORPEDO), slot(TORPEDO)], LAST_WAVE_TURN.boss)],
    // Somebody gets on every turn, until the book is read.
    scene: { name: "The Special", pattern: cycle([], [halt], [{ when: { swap: "stepFilled", step: BOOK }, from: halt, to: action("straight_through", "Straight Through", []) }]), at: { x: 0.2, lift: 0.42 } },
    beats: [
      together(step("through_the_gun_car", "Through the gun car", [symbols(3, "boot", "key")], { at: 0.3, pose: "boot", startProgress: [{ flag: SURVEY_READ, amount: 1 }] })),
      together(
        step(BOOK, "The paymaster's book, into his own microphone", [symbols(4, "lens", "book")], {
          at: 0.34, pose: "book", subject: { thing: "the microphone", at: { x: 0.53, lift: 0.38 } }, startProgress: [{ flag: PAYROLL_FIGURE, amount: 2 }], onFill: [turnsOnHim(CROWD)], hardOnFill: [turnsOnHim(CROWD_ON_HARD)],
          line: { who: { by: "enemy", enemy: HALE }, says: "Mr. Ashworth has been very generous to this city." },
        }),
        step(TRAIN, "Stop the train", [symbols(4, "boot", "key")], { at: 0.3, pose: "boot", faces: "left", subject: { thing: "the brake on the rail", at: 0.222 }, startProgress: [{ flag: PLATES_READ, amount: 1 }], onFill: [heHesitates(HALE), exposes(HALE, 3)] }),
        step("defeat_hale_on_the_special", "Defeat Mayor Hale", [defeat(HALE)], { at: 0.36, pose: "boot" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [],
  spot: { district: "flats", spot: [0.2, 0.3] },
  story: {
    speaker: "bust/bandsman", knows: [],
    cracked: ["He got off at Number Nine, and the lake came in on top of him."],
    hands: {},
  },
};
