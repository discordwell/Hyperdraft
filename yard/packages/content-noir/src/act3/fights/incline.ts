// The Midnight Incline (docs/yard/four-dollars/fights.md, 54), one of the act's last cases: Ashworth at the top of the
// cable line with five people asleep on their feet along the wall.
// They are people this run has met, and he lives on them: what you deal him comes out of them first, one after another,
// unless you have said their name. Hitting the big man with the big number is how you kill your friends.

import type { EnemyDef, EnemyId, EnemySlot, FlagDef, FlagId, PersonId } from "@yard/core";
import { caseId, enemyId, flagId, stepKey } from "@yard/core";
import type { Fight } from "../../act2/fight.ts";
import { action, allEnemies, always, apply, attack, cycle, defeat, gainBlock, later, says, setFlag, step, stoppedBy, summon, symbols, together } from "../../dsl.ts";
import { LUND_MASKED, SAL_MASKED, USHER } from "../enemies.ts";
import { LUND_WENT, SAL_TAKEN } from "../flags.ts";
import { five } from "./five.ts";

const CASE = caseId("the_midnight_incline");
const ASHWORTH = enemyId("ashworth_at_the_top");
const CONDUCTOR = enemyId("the_conductor");
/** Along the wall, from the one he spends first. */
const SLEEPERS = five("nell", "doc", "rosa", "tuesday", "ida");
type Sleeper = (typeof SLEEPERS)[number]["id"];
const risen = (id: Sleeper): EnemyId => enemyId(`${id}_asleep`);
/** Said in time, and walking down the hill. */
const home = (id: Sleeper): FlagId => flagId(`${id}_walked_down`);

/** What one sleeper is worth to him. */
const A_LIFE = 70;
/** The most Ushers a car leaves up here at once. */
const USHERS = 1;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const up = { after: 2, healthBps: 5000 };

const people: readonly EnemyDef[] = [
  {
    // His own, and each sleeper's on top.
    id: ASHWORTH, name: "Corwin Ashworth", named: true, acts: [3], role: "boss", hp: 90, triggers: [],
    pattern: cycle([], [action("raises_his_stick", "Raises His Stick", [attack(28)], "club"), action("twice_across", "Twice Across", [attack(15, 2)], "club"), action("lets_them_stand_in_front", "Lets Them Stand in Front", [gainBlock(20)])]),
  },
  {
    id: CONDUCTOR, name: "The Conductor", named: true, acts: [3], role: "minion", hp: 80, getsUp: up, triggers: [],
    pattern: cycle([], [stoppedBy({ symbol: "key" }, action("tickets_please", "Tickets, Please", [attack(20)], "hook")), action("punches_your_ticket", "Punches Your Ticket", [attack(14)], "hook"), action("holds_the_gate", "Holds the Gate", [attack(14)], "hook")]),
  },
  ...SLEEPERS.map((w): EnemyDef => ({ id: risen(w.id), name: w.name, named: true, acts: [3], role: "minion", hp: 60, getsUp: up, triggers: [], pattern: always("still_asleep", "Still Asleep", [attack(14)], "reach") })),
];

/** What each says, waking. */
const wakes: Readonly<Record<Sleeper, string>> = {
  nell: "Walt? No. Augie. What day is it?",
  doc: "I was listening to a chest. There was nobody in it.",
  rosa: "If you print that I was asleep, I'll kill you.",
  tuesday: "I had a mark on that wall to keep this off. Somebody washed it.",
  ida: "He said I looked tired. I said I was. That's all it took.",
};
/** Where each stands along the wall: the next he spends nearest him, and the last ones clear of a row that grows. */
const along: Readonly<Record<Sleeper, number>> = { nell: 0.53, doc: 0.465, rosa: 0.4, tuesday: 0.335, ida: 0.13 };

const sayName = (id: Sleeper) => stepKey(`name_${id}`);
const [first, ...rest] = SLEEPERS.map((w) =>
  step(sayName(w.id), w.name, [symbols(3, w.symbol)], {
    at: 0.24, pose: "lips", ...(w.id === "ida" ? { faces: "left" as const } : {}), subject: { person: w.who },
    startFrom: [{ piece: w.piece, amount: 1 }],
    onFill: [setFlag(home(w.id))],
    line: { who: { by: "person", person: w.who }, says: wakes[w.id] },
    life: { enemy: ASHWORTH, each: A_LIFE, rises: risen(w.id) },
  }),
);

/** Who walks down with him, each by the flag that says so: the run's end page draws them (client run/Over.tsx). */
export const WALKED_DOWN: readonly { readonly flag: FlagId; readonly who: PersonId; readonly name: string }[] = SLEEPERS.map((w) => ({ flag: home(w.id), who: w.who, name: w.name }));

const flags: readonly FlagDef[] = SLEEPERS.map((w) => ({ id: home(w.id), meaning: `${w.name} walked down the hill with you.` }));

export const incline: Fight = {
  kase: {
    id: CASE, name: "The Midnight Incline", act: 3, tier: "boss", street: false,
    mech: says(`The first ${A_LIFE * SLEEPERS.length} you deal him comes out of the sleepers, ${A_LIFE} each. Name one, and he loses that ${A_LIFE} instead.`, `Every ${A_LIFE} he loses is a sleeper`),
    place: { plate: "bg/case/the_midnight_incline", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: ASHWORTH }, says: "Keep your voice down, Mr. Sloane. They're asleep. They've had a long day." },
    people: SLEEPERS.map((w) => ({ who: w.who, at: along[w.id], until: sayName(w.id) })),
    enemies: [slot(CONDUCTOR), slot(ASHWORTH), later(LUND_WENT, LUND_MASKED), later(SAL_TAKEN, SAL_MASKED)],
    waves: [],
    scene: {
      name: "The Cable", at: { x: 0.9, lift: 0.3 },
      pattern: cycle(
        [action("the_cable_hums", "The Cable Hums", []), action("a_car_is_coming", "A Car Is Coming Up", [])],
        [action("a_car_comes_in", "A Car Comes In", [apply("grit", 2, allEnemies), summon(USHER, 1, USHERS)]), action("the_car_goes_down", "The Car Goes Down", [])],
      ),
    },
    beats: [
      together(first!, ...rest),
      together(step("his_own_name", "Read him his own name", [symbols(4, "lips", "book"), defeat(ASHWORTH)], { at: 0.34, pose: "book" })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  flags,
  leads: [],
  spot: { district: "crown_hill", spot: [0.62, 0.23] },
  story: {
    speaker: "augie", knows: [],
    cracked: ["There were five of them along that wall when I came up. Not all of us walked down."],
    swap: [
      { when: SLEEPERS.map((w) => ({ cond: "flag" as const, flag: home(w.id), set: true })), then: { cracked: ["There were five of them along that wall when I came up. Six of us walked down."] } },
      { when: SLEEPERS.map((w) => ({ cond: "flag" as const, flag: home(w.id), set: false })), then: { cracked: ["There were five of them along that wall when I came up. I walked down by myself."] } },
    ],
    hands: {},
  },
};
